'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';

/** Small working models of the ideas in the case studies. Everything is computed in the page. */
const Box = ({ title, note, children }: { title: string; note: string; children: ReactNode }) => <figure className="demo"><p className="demo-k">Try it · {title}</p>{children}<figcaption>{note}</figcaption></figure>;
const Slide = ({ label, value, show, min, max, step = 1, on }: { label: string; value: number; show: string; min: number; max: number; step?: number; on: (v: number) => void }) => <label className="demo-slide"><span>{label}<output>{show}</output></span><input type="range" min={min} max={max} step={step} value={value} onChange={(e) => on(Number(e.target.value))} /></label>;
const Pick = ({ label, options, value, on }: { label: string; options: [string, string][]; value: string; on: (v: string) => void }) => <div className="choice" role="group" aria-label={label}>{options.map(([k, t]) => <button key={k} type="button" aria-pressed={value === k} onClick={() => on(k)}>{t}</button>)}</div>;
const Bar = ({ label, v, max, show, c = 'var(--color-ink)' }: { label: string; v: number; max: number; show: string; c?: string }) => <div className="demo-bar"><span>{label}</span><i><b style={{ width: `${Math.max(0.6, (v / max) * 100)}%`, background: c }} /></i><span className="tabular-nums">{show}</span></div>;

function Verifier() {
  const [p, setP] = useState(0.4), [n, setN] = useState(4); const pass = 1 - (1 - p) ** n, rounds = pass / p;
  return (
    <Box title="Stop as soon as it’s good" note="Plain probability with independent rounds. These are not Amazon’s figures; they show why stopping early pays.">
      <div className="grid gap-4 sm:grid-cols-2"><Slide label="Chance one round passes" value={p} show={`${Math.round(p * 100)}%`} min={0.1} max={0.9} step={0.05} on={setP} /><Slide label="Most rounds allowed" value={n} show={String(n)} min={1} max={8} on={setN} /></div>
      <Bar label="Always use them all" v={n} max={8} show={`${n.toFixed(1)} rounds`} c="#c9c9cf" /><Bar label="Stop on a pass" v={rounds} max={8} show={`${rounds.toFixed(1)} rounds`} c="#ff9f1a" />
      <p className="demo-out">Both end with a passing image <b>{(pass * 100).toFixed(1)}%</b> of the time. Stopping early does <b>{Math.round((1 - rounds / n) * 100)}%</b> less work.</p>
    </Box>
  );
}
function KvCache() {
  const [n, setN] = useState(60); const prompt = 20, without = n * prompt + (n * (n - 1)) / 2, with_ = prompt + n - 1;
  return (
    <Box title="What a cache would save" note="Counts token positions pushed through the model for a 20-token prompt. Real speed also depends on memory and matrix sizes.">
      <Slide label="Tokens to generate" value={n} show={String(n)} min={1} max={200} on={setN} />
      <Bar label="Today: redo everything" v={without} max={without} show={without.toLocaleString('en-US')} c="#1b4fd8" /><Bar label="With a KV cache" v={with_} max={without} show={with_.toLocaleString('en-US')} c="#7df0c8" />
      <p className="demo-out">That’s <b>{(without / with_).toFixed(1)}×</b> the work, and it grows with every word.</p>
    </Box>
  );
}
const MESH: Record<string, { group: (r: number) => number; text: string }> = {
  tp: { group: (r) => r >> 1, text: 'Pairs share every matrix: each holds half, and they swap results inside the layer.' },
  fsdp: { group: (r) => r % 2, text: 'Four GPUs see different batches and each keeps a quarter of the parameters.' },
  ep: { group: (r) => r >> 2, text: 'Four GPUs split the experts. Tokens travel to wherever their expert lives.' },
  efsdp: { group: (r) => r % 4, text: 'The same experts exist in both halves, so those pairs share their expert parameters.' },
};
function Mesh() {
  const [k, setK] = useState('tp'), [r, setR] = useState(0); const m = MESH[k], C = ['#ff7a45', '#7a5cff', '#16a37b', '#e0a100'];
  return (
    <Box title="Eight GPUs, four groupings" note="dp_shard = 4, tp = 2, ep = 4: the worked example from the code. Click a GPU to see who it talks to.">
      <Pick label="Mesh" options={[['tp', 'Tensor'], ['fsdp', 'FSDP'], ['ep', 'Expert'], ['efsdp', 'Expert FSDP']]} value={k} on={setK} />
      <div className="mt-5 grid grid-cols-4 gap-2 sm:gap-3">{Array.from({ length: 8 }, (_, i) => { const same = m.group(i) === m.group(r); return <button key={i} type="button" aria-pressed={i === r} aria-label={`GPU ${i}, group ${m.group(i)}`} onClick={() => setR(i)} className="gpu" style={{ background: C[m.group(i)], opacity: same ? 1 : 0.28, outline: i === r ? '2px solid var(--color-ink)' : undefined }}><small>GPU</small>{i}</button>; })}</div>
      <p className="demo-out">{m.text} GPU {r} is in a group with <b>{Array.from({ length: 8 }, (_, i) => i).filter((i) => i !== r && m.group(i) === m.group(r)).join(', ')}</b>.</p>
    </Box>
  );
}
const CALLS = ['read_file(app.py)', 'edit(app.py)', 'shell(pytest)'];
/** The same checks as LoopDetector.check_for_loop. */
const loopIn = (h: string[]) => {
  if (h.length >= 3 && new Set(h.slice(-3)).size === 1) return 'Same action repeated 3 times';
  if (h.length >= 6) for (const n of [2, 3]) { const r = h.slice(-n * 2); if (r.slice(0, n).join() === r.slice(n).join()) return `Repeating cycle of length ${n}`; }
  return '';
};
function Loop() {
  const [h, setH] = useState<string[]>([]); const hit = loopIn(h);
  return (
    <Box title="Get the agent stuck" note="The same rules as the repo: three identical calls, or a cycle of two or three once there are six calls to look at.">
      <div className="choice">{CALLS.map((c) => <button key={c} type="button" className="font-mono" disabled={!!hit} onClick={() => setH([...h, c].slice(-20))}>{c}</button>)}<button type="button" onClick={() => setH([])}>Clear</button></div>
      <ol className="mt-4 flex min-h-9 flex-wrap gap-1.5 font-mono text-[.75rem]" aria-live="polite">{h.length ? h.map((c, i) => <li key={i} className="rounded-md px-2 py-1" style={{ background: ['#e4ecff', '#ffeede', '#e2f6ec'][CALLS.indexOf(c)] }}>{c}</li>) : <li className="py-1 text-muted">No calls yet. Pick one.</li>}</ol>
      <p className="demo-out" role="status">{hit ? <><b className="text-[#c4341c]">Stopped.</b> {hit}. The agent is told to try something else.</> : 'Carrying on.'}</p>
    </Box>
  );
}
const RECS = ['Sharma Bakery Ltd Jaipur', 'Sharma Bakrey Jaipur', 'Verma Traders Ltd Jaipur', 'Verma Trading Jaipur', 'Lumiere Optics Ltd Paris', 'Lumiere Optique Paris', 'Kapoor Foods Ltd Delhi', 'Jaipur Foods Ltd']; const TRUE = ['0-1', '2-3', '4-5'];
const DF = RECS.flatMap((r) => [...new Set(r.split(' '))]).reduce<Record<string, number>>((m, t) => ({ ...m, [t]: (m[t] ?? 0) + 1 }), {});
function Blocking() {
  const [k, setK] = useState(5); const pairs: { id: string; a: number; b: number; via: string[] }[] = [];
  for (let a = 0; a < RECS.length; a++) for (let b = a + 1; b < RECS.length; b++) { const B = RECS[b].split(' '), via = RECS[a].split(' ').filter((t) => B.includes(t) && DF[t] <= k); if (via.length) pairs.push({ id: `${a}-${b}`, a, b, via }); }
  const kept = TRUE.filter((t) => pairs.some((p) => p.id === t)).length;
  return (
    <Box title="Only compare what shares a rare word" note="Eight made-up records, three real matches. The full system weights words by rarity instead of cutting them off.">
      <Slide label="Ignore words found in more than" value={k} show={`${k} record${k > 1 ? 's' : ''}`} min={1} max={5} on={setK} />
      <Bar label="Pairs to check" v={pairs.length} max={28} show={`${pairs.length} of 28`} c="#6d3bf5" /><Bar label="Real matches kept" v={kept} max={3} show={`${kept} of 3`} c="#16a37b" />
      <ul className="mt-4 grid gap-1 text-[.8125rem]">{pairs.slice(0, 6).map((p) => <li key={p.id} className="flex flex-wrap gap-x-2"><span>{RECS[p.a]}</span><span className="text-muted">↔ {RECS[p.b]}</span><span className="ml-auto font-mono text-[.6875rem] text-muted">{p.via.join(', ')}</span></li>)}{pairs.length > 6 && <li className="text-muted">and {pairs.length - 6} more</li>}{!pairs.length && <li className="text-muted">Nothing left. Too strict.</li>}</ul>
    </Box>
  );
}
type Job = { id: number; site: string; slow: boolean; w: number; left: number };
function Stream() {
  const [s, set] = useState<{ q: Job[]; done: number; n: number }>({ q: [], done: 0, n: 0 }); const box = useRef<HTMLDivElement>(null);
  useEffect(() => { const t = setInterval(() => set((s) => {
    if (!s.q.length) return s; let done = s.done; const q = s.q.map((j) => (j.w ? { ...j, left: j.left - 1 } : j)).filter((j) => { if (j.w && j.left <= 0) { done++; return false; } return true; });
    for (const w of [1, 2]) if (!q.some((j) => j.w === w)) { const j = q.find((x) => !x.w); if (j) j.w = w; } return { ...s, q: [...q], done };
  }), 250); return () => clearInterval(t); }, []);
  const push = (slow: boolean, k: number) => set((s) => ({ ...s, n: s.n + k, q: [...s.q, ...Array.from({ length: k }, (_, i) => ({ id: s.n + i, site: `site-${s.n + i + 1}`, slow, w: 0, left: slow ? 18 : 3 }))].slice(0, 40) }));
  const wait = s.q.filter((j) => !j.w);
  return (
    <Box title="Block a worker" note="A toy queue with two workers. A slow site takes 4.5 seconds here; the real timeout is ten.">
      <div className="choice"><button type="button" onClick={() => push(false, 5)}>Add 5 sites</button><button type="button" onClick={() => push(true, 1)}>Add a slow one</button></div>
      <div ref={box} className="mt-5 grid gap-3 font-mono text-[.75rem] sm:grid-cols-[1fr_1fr]"><div className="rounded-xl bg-white p-3"><p className="mb-2 text-muted">stream · {wait.length} waiting</p><div className="flex min-h-7 flex-wrap gap-1">{wait.map((j) => <i key={j.id} className="block size-5 rounded" style={{ background: j.slow ? '#ff7a45' : '#7a5cff' }} />)}</div></div>
        <div className="grid gap-2">{[1, 2].map((w) => { const j = s.q.find((x) => x.w === w); return <p key={w} className="flex justify-between rounded-xl bg-white p-3"><span className="text-muted">worker-{w}</span><span>{j ? `${j.site}${j.slow ? ' (slow)' : ''}` : 'idle'}</span></p>; })}</div></div>
      <p className="demo-out" role="status"><b>{s.done}</b> checked. One slow site ties up one worker. The other keeps going.</p>
    </Box>
  );
}
function Rewrite() {
  const [k, setK] = useState<'idle' | 'ask' | 'done'>('idle'); const old = 'This medicine should be stored in a place that is cool and dry and also kept away from direct sunlight at all times.', now = 'Store it somewhere cool and dry, away from direct sunlight.';
  return (
    <Box title="Rewrite just this sentence" note="A fixed example. The point is the order: the model suggests, the writer decides, and nothing else moves.">
      <p className="rounded-xl bg-white p-4 leading-relaxed">Keep the box, as the leaflet is inside. {k === 'done' ? <span>{now}</span> : <><mark className={k === 'ask' ? 'line-through opacity-50' : ''}>{old}</mark>{k === 'ask' && <ins> {now}</ins>}</>} Ask your pharmacist if you’re unsure.</p>
      <div className="choice mt-4">{k === 'idle' && <button type="button" onClick={() => setK('ask')}>Shorten it</button>}{k === 'ask' && <><button type="button" onClick={() => setK('done')}>Accept</button><button type="button" onClick={() => setK('idle')}>Reject</button></>}{k === 'done' && <button type="button" onClick={() => setK('idle')}>Undo</button>}</div>
    </Box>
  );
}
export const demos = { verifier: Verifier, kvcache: KvCache, mesh: Mesh, loop: Loop, blocking: Blocking, stream: Stream, rewrite: Rewrite };
export const Demo = ({ id }: { id: keyof typeof demos }) => { const D = demos[id]; return <D />; };
