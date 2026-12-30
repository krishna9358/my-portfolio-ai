/** Cards painted on canvas: the dial's code cards, and one drawing per job. */
import logos from '@/content/logos.json';
import { stack } from '@/content/site';
import type { Painter } from './glass';
const L = logos as Record<string, { path: string; hex: string }>;

function darkenHex(hex: string, factor = 0.72) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * factor);
  const g = Math.round(((n >> 8) & 255) * factor);
  const b = Math.round((n & 255) * factor);
  return `rgb(${r},${g},${b})`;
}

export const codeCard = (s: (typeof stack)[number]): Painter => (c, w, h) => {
  const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, s.bg); g.addColorStop(1, darkenHex(s.bg, 0.72)); c.fillStyle = g; c.fillRect(0, 0, w, h);
  const logo = L[s.name]; const k = (h * 0.42) / 24;
  if (logo) { c.save(); c.translate(w * 0.09, h * 0.29); c.scale(k, k); c.fillStyle = '#fff'; c.fill(new Path2D(logo.path)); c.restore(); }
  else { c.fillStyle = '#fff'; c.font = `700 ${h * 0.24}px -apple-system, Inter, sans-serif`; c.textBaseline = 'middle'; c.fillText(s.name.toLowerCase(), w * 0.08, h * 0.5); }
  const x = w * 0.42, bw = w * 0.52, bh = h * 0.6, y = h * 0.2; c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.roundRect(x, y, bw, bh, 22); c.fill();
  const fs = h * 0.066; c.font = `500 ${fs}px ui-monospace, Menlo, monospace`; c.textBaseline = 'middle';
  s.code.forEach((t, i) => { const ty = y + bh / 2 + (i - (s.code.length - 1) / 2) * fs * 1.6; c.fillStyle = 'rgba(255,255,255,.35)'; c.fillText(String(i + 1), x + fs * 0.7, ty); c.fillStyle = '#fff'; c.fillText(t, x + fs * 2, ty, bw - fs * 2.6); });
};
const font = (c: CanvasRenderingContext2D, px: number, wt = 600) => { c.font = `${wt} ${px}px -apple-system, "SF Pro Display", Inter, sans-serif`; };
/** The generate, verify, refine loop. */
const amazonCard: Painter = (c, w, h) => {
  const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#2b394b'); g.addColorStop(1, '#121b27'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  const x = w * 0.5, y = h * 0.43, r = h * 0.26; c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = h * 0.03; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
  c.strokeStyle = '#ff9f1a'; c.beginPath(); c.arc(x, y, r, -Math.PI * 0.5, Math.PI * 0.98); c.stroke();
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; font(c, h * 0.13, 700); c.fillText('74%', x, y - h * 0.01); font(c, h * 0.038, 500); c.fillStyle = 'rgba(255,255,255,.6)'; c.fillText('up from 33%', x, y + h * 0.085);
  ([['Generate', 0, -1], ['Verify', 1, 0], ['Gate', 0, 1], ['Refine', -1, 0]] as const).forEach(([t, dx, dy]) => { const X = x + dx * r, Y = y + dy * r, W = h * 0.235, H = h * 0.084; c.fillStyle = '#fff'; c.beginPath(); c.roundRect(X - W / 2, Y - H / 2, W, H, H / 2); c.fill(); c.fillStyle = '#17202c'; font(c, h * 0.043, 600); c.fillText(t, X, Y + 1); });
  font(c, h * 0.052, 600); c.fillStyle = '#fff'; c.fillText('Smart Media Studio', x, h * 0.88); c.textAlign = 'left';
};
/** Tokens before and after the cache. */
const mrmedCard: Painter = (c, w, h) => {
  const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#12a594'); g.addColorStop(1, '#07554f'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.textBaseline = 'middle';
  font(c, h * 0.2, 700); c.fillStyle = '#fff'; c.fillText('−79%', w * 0.09, h * 0.24); font(c, h * 0.05, 500); c.fillStyle = 'rgba(255,255,255,.75)'; c.fillText('tokens per support answer', w * 0.095, h * 0.385);
  ([['before', 1, 'rgba(255,255,255,.3)'], ['after', 0.21, '#d9ff7a']] as const).forEach(([t, k, col], i) => { const y = h * (0.57 + i * 0.16); font(c, h * 0.045, 500); c.fillStyle = '#fff'; c.fillText(t, w * 0.095, y); c.fillStyle = col; c.beginPath(); c.roundRect(w * 0.24, y - h * 0.045, w * 0.66 * k, h * 0.09, h * 0.02); c.fill(); });
  font(c, h * 0.052, 600); c.fillStyle = '#fff'; c.fillText('MrMed', w * 0.095, h * 0.89);
};
/** A small stack of papers. */
const papersCard: Painter = (c, w, h) => {
  c.fillStyle = '#efe7da'; c.fillRect(0, 0, w, h); c.textBaseline = 'middle';
  ([['#fff', -0.16, -0.24, 'CVIP 2023', 'News tagging'], ['#fff', 0.13, 0.25, 'ELEXCOM 2023', 'Federated learning'], ['#fff', -0.03, 0, 'ComSys 2023', 'Coffee leaf disease']] as const).forEach(([bg, a, dx, v, t]) => {
    c.save(); c.translate(w * (0.5 + dx), h * 0.53); c.rotate(a); const W = h * 0.56, H = h * 0.74; c.shadowColor = 'rgba(70,50,20,.25)'; c.shadowBlur = 40; c.shadowOffsetY = 16; c.fillStyle = bg; c.beginPath(); c.roundRect(-W / 2, -H / 2, W, H, 10); c.fill(); c.shadowColor = 'transparent';
    c.fillStyle = '#9b8f7c'; font(c, h * 0.03, 600); c.fillText(v, -W * 0.4, -H * 0.4); c.fillStyle = '#1d2a5b'; font(c, h * 0.052, 700); t.split(' ').forEach((k, i) => c.fillText(k, -W * 0.4, -H * 0.27 + i * h * 0.06));
    for (let i = 0; i < 8; i++) { c.fillStyle = '#e7e1d6'; c.fillRect(-W * 0.4, H * (0.03 + i * 0.055), W * (i % 4 === 3 ? 0.5 : 0.8), h * 0.012); } c.restore(); });
};
export const jobCards: Painter[] = [amazonCard, mrmedCard, papersCard];
