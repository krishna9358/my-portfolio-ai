/** Buttons lean a tenth of the way toward the mouse and spring back when it leaves (stiffness 300, damping 20). */
const WHAT = '.metalbtn, .quietbtn, .pillbtn, .roundbtn, .tool, [data-magnet]';
export function magnets() {
  if (!matchMedia('(pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  type M = { el: HTMLElement; x: number; y: number; vx: number; vy: number; tx: number; ty: number };
  const live = new Map<HTMLElement, M>(); let over: M | null = null, raf = 0, last = 0;
  const step = (t: number) => {
    const dt = Math.min((t - last) / 1000, 1 / 30) || 1 / 60; last = t;
    for (const m of live.values()) {
      m.vx += ((m.tx - m.x) * 300 - m.vx * 20) * dt; m.vy += ((m.ty - m.y) * 300 - m.vy * 20) * dt; m.x += m.vx * dt; m.y += m.vy * dt;
      if (m !== over && Math.abs(m.x) + Math.abs(m.y) + Math.abs(m.vx) + Math.abs(m.vy) < 0.1) { m.el.style.translate = ''; live.delete(m.el); } else m.el.style.translate = `${m.x.toFixed(2)}px ${m.y.toFixed(2)}px`;
    }
    raf = live.size ? requestAnimationFrame(step) : 0;
  };
  const move = (e: PointerEvent) => {
    const el = (e.target as Element | null)?.closest?.<HTMLElement>(WHAT) ?? null;
    if (over && over.el !== el) { over.tx = over.ty = 0; over = null; }
    if (!el) return;
    over = live.get(el) ?? { el, x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 }; live.set(el, over);
    const r = el.getBoundingClientRect(); over.tx = Math.max(-9, Math.min(9, (e.clientX - r.left + over.x - r.width / 2) * 0.1)); over.ty = Math.max(-6, Math.min(6, (e.clientY - r.top + over.y - r.height / 2) * 0.1));
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); }
  };
  const out = () => { if (over) { over.tx = over.ty = 0; over = null; } };
  addEventListener('pointermove', move, { passive: true }); document.addEventListener('pointerleave', out);
  return () => { cancelAnimationFrame(raf); removeEventListener('pointermove', move); document.removeEventListener('pointerleave', out); };
}
