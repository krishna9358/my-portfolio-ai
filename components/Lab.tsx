'use client';
import { useEffect, useRef, useState } from 'react';

/** One loss surface, three optimizers. The gradient is exact; nothing here is recorded. */
const T = [[1.28, -0.91, -0.42, 0.34, 0.43], [1.57, 0.29, -0.83, 0.45, 0.32], [0.83, 1.11, 0.6, 0.4, 0.39], [0.47, -1.28, 0.99, 0.32, 0.56], [-0.64, 0.19, 0.38, 0.49, 0.37], [-0.27, -0.28, -0.5, 0.33, 0.35]];
const bump = (t: number[], x: number, z: number) => t[0] * Math.exp(-0.5 * (((x - t[1]) / t[3]) ** 2 + ((z - t[2]) / t[4]) ** 2));
const loss = (x: number, z: number) => T.reduce((y, t) => y + bump(t, x, z), 0.64 + 0.088 * (x * x + z * z));
const grad = (x: number, z: number) => T.reduce(([a, b], t) => { const e = bump(t, x, z); return [a - (e * (x - t[1])) / t[3] ** 2, b - (e * (z - t[2])) / t[4] ** 2]; }, [0.176 * x, 0.176 * z]);
const N = 60, clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v));
type M = 'gd' | 'momentum' | 'adam';
const solve = (m: M, lr: number) => {
  let x = 0.475, z = -0.76, dx = 0, dz = 0, vx = 0, vz = 0; const out: [number, number, number][] = [];
  for (let i = 1; i <= N + 1; i++) {
    out.push([x, z, loss(x, z)]); let [a, b] = grad(x, z);
    if (m === 'momentum') { dx = 0.82 * dx + a; dz = 0.82 * dz + b; a = dx; b = dz; }
    if (m === 'adam') { dx = 0.9 * dx + 0.1 * a; dz = 0.9 * dz + 0.1 * b; vx = 0.999 * vx + 0.001 * a * a; vz = 0.999 * vz + 0.001 * b * b; const k = Math.sqrt(1 - 0.999 ** i) / (1 - 0.9 ** i); a = (k * dx) / (Math.sqrt(vx) + 1e-8); b = (k * dz) / (Math.sqrt(vz) + 1e-8); }
    x = clamp(x - lr * a, 1.72); z = clamp(z - lr * b, 1.52);
  }
  return out;
};
const NAMES: Record<M, [string, string, string]> = { gd: ['Gradient descent', '#ff5a3c', 'Step against the slope. That’s the whole idea.'], momentum: ['Momentum', '#7a5cff', 'Keep some of the last step, so it rolls through small dips.'], adam: ['Adam', '#0f9d74', 'Give each direction its own step size.'] };
const GX = 62, GZ = 54;
export default function Lab() {
  const cv = useRef<HTMLCanvasElement>(null), [m, setM] = useState<M>('gd'), [lr, setLr] = useState(0.06), [step, setStep] = useState(N), [play, setPlay] = useState(false);
  const track = solve(m, lr), st = useRef({ yaw: -0.5, pitch: 0.62 }), view = useRef({ m, track, step }), paint = useRef(() => {}); view.current = { m, track, step };
  useEffect(() => { paint.current(); });
  useEffect(() => { if (!play) return; const t = setInterval(() => setStep((s) => { if (s >= N) { setPlay(false); return N; } return s + 1; }), 55); return () => clearInterval(t); }, [play]);
  useEffect(() => {
    const c = cv.current!, x = c.getContext('2d')!; let W = 0, H = 0, raf = 0;
    const grid = Array.from({ length: GZ + 1 }, (_, j) => Array.from({ length: GX + 1 }, (_, i) => { const X = (i / GX - 0.5) * 3.44, Z = (j / GZ - 0.5) * 3.04, [a, b] = grad(X, Z); return { X, Z, y: loss(X, Z), l: Math.max(0, Math.min(1, 0.62 + (-0.5 * a - 0.62 * b) / Math.hypot(a, b, 1.1) * 0.36)) }; }));
    const draw = () => {
      raf = 0; if (!W) return; const { yaw, pitch } = st.current, { m, track, step } = view.current, cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), s = Math.min(W / 4.7, H / 3.5);
      const P = (X: number, Z: number, y: number) => [W / 2 + s * (X * cy + Z * sy), H * 0.56 + s * ((Z * cy - X * sy) * sp - (y - 1) * cp * 1.05)] as const, depth = (X: number, Z: number) => Z * cy - X * sy;
      x.clearRect(0, 0, W, H); const quads: [number, number, number][] = [];
      for (let j = 0; j < GZ; j++) for (let i = 0; i < GX; i++) { const q = grid[j][i]; quads.push([depth(q.X, q.Z), i, j]); } quads.sort((a, b) => a[0] - b[0]);
      x.lineJoin = 'round';
      for (const [, i, j] of quads) {
        const a = grid[j][i], b = grid[j][i + 1], d = grid[j + 1][i + 1], e = grid[j + 1][i], t = Math.max(0, Math.min(1, (a.y - 0) / 2.3)); // valleys indigo, peaks cream
        const L = 0.72 + a.l * 0.4, col = [40 + 213 * t, 58 + 172 * t, 140 + 70 * t].map((v) => Math.min(255, Math.round(v * L)));
        x.beginPath(); [a, b, d, e].forEach((q, k) => { const [u, v] = P(q.X, q.Z, q.y); if (k) x.lineTo(u, v); else x.moveTo(u, v); }); x.closePath(); x.fillStyle = `rgb(${col})`; x.fill(); x.strokeStyle = `rgba(255,255,255,${0.1 + 0.14 * (1 - t)})`; x.lineWidth = 0.6; x.stroke();
      }
      const pts = track.slice(0, step + 1).map(([a, b, y]) => P(a, b, y + 0.03)); const line = (w: number, c: string) => { x.beginPath(); pts.forEach(([u, v], k) => (k ? x.lineTo(u, v) : x.moveTo(u, v))); x.lineWidth = w; x.strokeStyle = c; x.lineCap = 'round'; x.stroke(); };
      line(7, '#fff'); line(3.4, NAMES[m][1]); const dot = ([u, v]: readonly [number, number], r: number, c: string) => { x.beginPath(); x.arc(u, v, r + 2.4, 0, 7); x.fillStyle = '#fff'; x.fill(); x.beginPath(); x.arc(u, v, r, 0, 7); x.fillStyle = c; x.fill(); };
      dot(pts[0], 4, '#151517'); dot(pts[pts.length - 1], 7, NAMES[m][1]);
    };
    paint.current = () => { raf ||= requestAnimationFrame(draw); };
    const fit = () => { const r = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio); W = c.clientWidth || r.width; H = c.clientHeight || r.height; c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); paint.current(); };
    const ro = new ResizeObserver(fit); ro.observe(c); let on = false, px = 0, py = 0;
    const down = (e: PointerEvent) => { on = true; px = e.clientX; py = e.clientY; c.setPointerCapture(e.pointerId); }, up = () => { on = false; };
    const move = (e: PointerEvent) => { if (!on) return; st.current.yaw += (e.clientX - px) * 0.008; if (e.pointerType === 'mouse') st.current.pitch = Math.max(0.25, Math.min(1.35, st.current.pitch + (e.clientY - py) * 0.006)); px = e.clientX; py = e.clientY; paint.current(); };
    c.addEventListener('pointerdown', down); c.addEventListener('pointermove', move); c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    return () => { ro.disconnect(); cancelAnimationFrame(raf); c.removeEventListener('pointerdown', down); c.removeEventListener('pointermove', move); c.removeEventListener('pointerup', up); c.removeEventListener('pointercancel', up); };
  }, []);
  return (
    <div className="lab">
      <div className="lab-plot"><canvas ref={cv} role="img" aria-label={`A loss surface with the path of ${NAMES[m][0].toLowerCase()} across it`} /><span>Drag to turn</span></div>
      <div className="lab-side">
        <div className="choice" role="group" aria-label="Optimizer">{(Object.keys(NAMES) as M[]).map((k) => <button key={k} type="button" aria-pressed={m === k} onClick={() => setM(k)}>{NAMES[k][0]}</button>)}</div>
        <p className="mt-3 text-muted">{NAMES[m][2]}</p>
        <label className="demo-slide mt-6"><span>Learning rate<output>{lr.toFixed(2)}</output></span><input type="range" min={0.01} max={0.2} step={0.01} value={lr} onChange={(e) => setLr(Number(e.target.value))} /></label>
        <label className="demo-slide mt-4"><span>Step<output>{step}</output></span><input type="range" min={0} max={N} value={step} onChange={(e) => { setPlay(false); setStep(Number(e.target.value)); }} /></label>
        <div className="mt-6 flex items-end justify-between"><p><span className="block text-[.8125rem] text-muted">Loss</span><b data-loss className="text-[2rem] leading-none font-normal tracking-[-.04em] tabular-nums">{track[step][2].toFixed(2)}</b></p><button type="button" className="quietbtn" onClick={() => { setStep(0); setPlay(true); }}>Run it</button></div>
      </div>
    </div>
  );
}
