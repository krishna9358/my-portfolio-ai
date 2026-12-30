"""Cuts the ElevenLabs recordings in voice-src/ into one clip per line.

voice-src/batches.json  which lines are in each batch, and the text that was pasted in
voice-src/<n>a.mp3, b   two takes of batch n: "Mark - Natural Conversations", Eleven v4
voice-src/<n>a.json, b  when each word is said, from the Mac's own transcriber:
                        swiftc -parse-as-library scripts/stt.swift -o stt; ./stt in.wav out.json

Writes public/voice/<id>.mp3 and manifest.json: clip length, when each word on the page
starts, and how loud the voice is 25 times a second (moves the mouth). If a line changes
in content/site.ts, record it again as a new batch and add it to the end of batches.json.
"""
import json, re, subprocess, os
import numpy as np
from difflib import SequenceMatcher
from concurrent.futures import ThreadPoolExecutor
RATE, FPS, HOP = 44100, 25, 441
BEST = {0: 'a', 1: 'b', 2: 'a'}
BEST_LINE = json.load(open('voice-src/best.json')) if os.path.exists('voice-src/best.json') else {}
lines = {l['id']: l for l in json.loads(subprocess.run(['node', '--input-type=module', '-e', "const m = await import('./content/site.ts'); console.log(JSON.stringify(m.spoken))"], capture_output=True, text=True, check=True).stdout)}
clean = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())
untag = lambda s: re.sub(r'\[[^\]]*\]', ' ', s)


def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-af', 'highpass=f=70,loudnorm=I=-17:TP=-1.5:LRA=9', '-ac', '1', '-ar', str(RATE), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def match(a, b):
    """For every letter of a, where it is in b. Letters with no match are spread between their neighbours."""
    at = np.full(len(a) + 1, np.nan)
    for i, j, n in SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        at[i:i + n] = np.arange(j, j + n)
    at[-1] = len(b)
    if np.isnan(at[0]): at[0] = 0
    known = ~np.isnan(at); k = np.flatnonzero(known)
    return np.interp(np.arange(len(a) + 1), k, at[k]), known


def cut(take, batch):
    x = load(f'voice-src/{take}.mp3'); heard = json.load(open(f'voice-src/{take}.json'))
    rms = np.array([np.sqrt(np.mean(x[i:i + HOP] ** 2)) for i in range(0, len(x), HOP)]); on = rms > .006
    # a clock that only runs while somebody is talking
    talk = np.concatenate([[0], np.cumsum(on)]).astype(float)
    frame = lambda t: np.interp(t * RATE / HOP, np.arange(len(talk)), talk)
    H, T = '', []
    for w in heard:
        c = clean(w['text'])
        if c: H += c; T += list(np.linspace(frame(w['start']), frame(w['end']), len(c), endpoint=False))
    T.append(talk[-1])
    script = [clean(untag(lines[i]['read'])) for i in batch]; full = ''.join(script)
    at, hit = match(full, H)
    # a letter the transcriber missed (a whisper) sits in the talking between its neighbours
    known = np.flatnonzero(hit); t = np.interp(np.arange(len(full) + 1), known, np.interp(at[known], np.arange(len(T)), T))
    first = np.maximum(0, np.searchsorted(talk, t + .5) - 1)
    spans, n = [], 0
    for s in script: spans.append((n, n + len(s))); n += len(s)
    cuts = [0]
    for k, ((a, b), (c, _)) in enumerate(zip(spans, spans[1:])):
        last = len(clean(untag(lines[batch[k]]['read'])[-14:].split()[-1]))
        lo, hi = int(first[b - last]) + 8, int(first[min(c + 2, len(full))]) + 45; best, run = (0, lo), 0
        for f in range(lo, min(hi + 1, len(on))):
            run = 0 if on[f] else run + 1
            if run > best[0]: best = (run, f)
        cuts.append(best[1] - best[0] // 2)
        if best[0] < 25: print(f'  {take}: only {best[0] * 10} ms of pause after', batch[k])
    cuts.append(len(on)); out = {}
    for id, (a, b), f0, f1 in zip(batch, spans, cuts, cuts[1:]):
        live = np.flatnonzero(on[f0:f1]) + f0; p, q = max(f0, live[0] - 5), min(f1, live[-1] + 28)
        page = ' '.join(filter(None, [lines[id].get('aloud'), lines[id]['say']])).split(' ')
        back, _ = match(''.join(map(clean, page)), full[a:b]); n, words = 0, []
        for w in page:
            words.append(max(0, round((float(np.interp(a + back[n], np.arange(len(first)), first)) - p) * 10))); n += len(clean(w))
        out[id] = (x[p * HOP:q * HOP], [int(v) for v in np.maximum.accumulate(words)])
    return out


def lift(x):
    """Brings whispers up towards the rest of the line, and leaves silence alone."""
    n = RATE // 50; e = np.array([np.sqrt(np.mean(x[i:i + n] ** 2)) for i in range(0, len(x), n)]); on = e > .006
    k = np.ones(15); env = np.sqrt(np.convolve(e ** 2 * on, k, 'same') / np.maximum(1, np.convolve(on, k, 'same')))
    gain = np.where(np.convolve(on, k, 'same') > 0, np.clip((.085 / np.maximum(env, .006)) ** .7, 1, 4), 1); gain = np.convolve(np.pad(gain, 4, 'edge'), np.ones(9) / 9, 'valid')
    return np.clip(x * np.interp(np.arange(len(x)), np.arange(len(gain)) * n + n / 2, gain), -.95, .95)


def save(id, x, words):
    x = lift(x)
    f = int(RATE * .012); x = x.copy(); x[:f] *= np.linspace(0, 1, f); x[-f * 6:] *= np.linspace(1, 0, f * 6)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(RATE), '-ac', '1', '-i', '-', '-b:a', '80k', f'public/voice/{id}.mp3'], input=x.astype(np.float32).tobytes(), check=True)
    n = RATE // FPS; rms = np.array([np.sqrt(np.mean(x[i:i + n] ** 2)) for i in range(0, len(x), n)])
    return {'ms': round(len(x) / RATE * 1000), 'words': words, 'level': ''.join(str(int(round(v))) for v in np.clip((rms / .16) ** .7, 0, 1) * 9)}


batches = [b['ids'] for b in json.load(open('voice-src/batches.json'))]
os.makedirs('public/voice', exist_ok=True)
with ThreadPoolExecutor(6) as p:
    takes = {(n, t): p.submit(cut, f'{n}{t}', ids) for n, ids in enumerate(batches) for t in 'ab' if os.path.exists(f'voice-src/{n}{t}.json')}
    jobs = {id: takes[(n, BEST_LINE.get(id, BEST.get(n, 'a')))].result()[id] for n, ids in enumerate(batches) for id in ids if id in lines}
    missing = set(lines) - set(jobs); assert not missing, missing
    out = dict(zip(jobs, p.map(lambda k: save(k, *jobs[k]), jobs)))
json.dump(out, open('public/voice/manifest.json', 'w'), separators=(',', ':'))
print(len(out), 'clips,', round(sum(c['ms'] for c in out.values()) / 1000, 1), 'seconds')
