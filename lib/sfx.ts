/** Small synthesised sounds. Silent until the visitor's first tap, and whenever the voice is off. */
let ac: AudioContext | null = null, out: GainNode, hiss: AudioBuffer;
const on = () => { try { return localStorage.getItem('epoch-voice') !== '0'; } catch { return true; } };
const ready = () => (ac && ac.state === 'running' && on() ? ac : null);
/** One soft note: frequency, where it slides to, length, loudness. */
const blip = (f: number, to: number, len: number, vol: number, type: OscillatorType = 'sine', at = 0) => {
  const c = ready(); if (!c) return; const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(f, t); if (to !== f) o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + 0.02);
};
/** A puff of air through a filter that slides. */
const air = (from: number, to: number, len: number, vol: number, at = 0, q = 1.1) => {
  const c = ready(); if (!c) return; const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + at; s.buffer = hiss; s.loop = true;
  b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(from, t); b.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + len * 0.45); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(b).connect(g).connect(out); s.start(t, Math.random() * 0.4); s.stop(t + len + 0.02);
};
const D = [293.66, 369.99, 440, 493.88, 587.33, 739.99, 880, 987.77, 1174.66]; // D major, no wrong notes
export const sfx = {
  unlock() {
    try {
      if (!ac) { ac = new AudioContext(); out = ac.createGain(); out.connect(ac.destination); hiss = ac.createBuffer(1, ac.sampleRate / 2, ac.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      void ac.resume();
    } catch {}
  },
  tick() { blip(1500, 900, 0.035, 0.03); }, key() { blip(900 + Math.random() * 500, 600, 0.02, 0.018, 'square'); }, pop() { blip(320, 880, 0.13, 0.07); }, run() { blip(220, 660, 0.22, 0.05); },
  /** The terminal's lines climb a scale. */
  note(i: number) { const f = D[Math.min(i, D.length - 1)]; blip(f, f, 0.3, 0.05, 'triangle'); blip(f * 2, f * 2, 0.16, 0.014); },
  whoosh(s = 0.9) { air(260, 2300, s, 0.11); blip(110, 300, s * 0.8, 0.035); },
  hover() { blip(2100, 1750, 0.028, 0.011); },
  jingle() { [4, 5, 6, 8].forEach((k, i) => { blip(D[k], D[k], 0.26, 0.05, 'triangle', i * 0.075); blip(D[k] * 2, D[k] * 2, 0.2, 0.014, 'sine', i * 0.075); }); },
  land() { blip(520, 170, 0.16, 0.09); [6, 8].forEach((k, i) => blip(D[k] * 2, D[k] * 2, 0.3, 0.02, 'sine', 0.05 + i * 0.06)); },
  sip() { air(900, 2600, 0.42, 0.035, 0, 5); blip(700, 480, 0.09, 0.03, 'sine', 0.55); },
  shutter() { air(3200, 2400, 0.05, 0.09); air(2400, 3400, 0.06, 0.07, 0.09); },
  page() { air(1500, 3600, 0.2, 0.03); },
  /** Four bars he can dance to. */
  groove() { [0, 2, 4, 2, 3, 5, 6, 4].forEach((k, i) => { blip(D[k], D[k], 0.2, 0.036, 'triangle', i * 0.25); if (i % 2 === 0) blip(120, 55, 0.12, 0.09, 'sine', i * 0.25); else air(5000, 7000, 0.04, 0.03, i * 0.25); }); },
};
/** A light tap in the hand, on phones that can. */
export const buzz = (ms = 8) => { try { if (navigator.userActivation?.hasBeenActive && matchMedia('(pointer: coarse)').matches) navigator.vibrate?.(ms); } catch {} };
/** A faint tick as the mouse comes to rest on something you can press. */
export function hoverTicks() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return () => {};
  let was: Element | null = null, at = 0;
  const f = (e: PointerEvent) => { const el = (e.target as Element | null)?.closest?.('a, button') ?? null; if (el === was) return; was = el; if (el && !el.closest('.epoch') && e.timeStamp - at > 55) { at = e.timeStamp; sfx.hover(); } };
  addEventListener('pointerover', f, { passive: true }); return () => removeEventListener('pointerover', f);
}
