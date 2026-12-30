'use client';
import { useEffect, useRef, type ReactNode } from 'react';
/** The row of logos. It idles along, runs when the page scrolls, turns round when you scroll back up, and waits under the mouse. */
export default function Train({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const b = box.current!, t = b.firstElementChild as HTMLElement; let raf = 0, last = 0, x = 0, v = 42, way = 1, y = scrollY, over = false, half = t.scrollWidth / 2;
    const f = (ms: number) => {
      raf = requestAnimationFrame(f); const dt = Math.min((ms - last) / 1000, 1 / 30) || 1 / 60; last = ms; const s = (scrollY - y) / dt; y = scrollY; if (Math.abs(s) > 40) way = Math.sign(s);
      const want = over && Math.abs(s) < 40 ? 0 : way * (42 + Math.min(900, Math.abs(s) * 0.45)); v += (want - v) * Math.min(1, dt * (Math.abs(want) > Math.abs(v) ? 9 : 2.6)); x = (((x + v * dt) % half) + half) % half; t.style.transform = `translate3d(${-x.toFixed(2)}px,0,0) skewX(${(-Math.max(-7, Math.min(7, (v - way * 42) * 0.011))).toFixed(2)}deg)`;
    };
    const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting) { y = scrollY; raf = requestAnimationFrame(f); } }, { rootMargin: '60px' }); io.observe(b);
    const ro = new ResizeObserver(() => { half = t.scrollWidth / 2; }); ro.observe(t); const enter = (e: PointerEvent) => { over = e.pointerType === 'mouse'; }, leave = () => { over = false; }; b.addEventListener('pointerenter', enter); b.addEventListener('pointerleave', leave);
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); b.removeEventListener('pointerenter', enter); b.removeEventListener('pointerleave', leave); };
  }, []);
  return <div ref={box} className="overflow-hidden"><p className="train items-center" aria-hidden="true">{children}</p></div>;
}
