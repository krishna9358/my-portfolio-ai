'use client';
import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { addMetal, type MetalShape } from '@/lib/metal';
import { lines, me } from '@/content/site';

/** `.in` while it is on screen, `.up` once it has left over the top: things arrive and leave in both directions. */
export function useIn<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver((es) => { const e = es[es.length - 1], over = !e.isIntersecting && e.boundingClientRect.bottom < innerHeight / 2; el.classList.toggle('in', e.isIntersecting); el.classList.toggle('up', over); }, { rootMargin: '-72px 0px 0px' });
    io.observe(el); return () => io.disconnect();
  }, []);
  return ref;
}
export function Words({ text, className = '', delay = 0, start = 0 }: { text: string; className?: string; delay?: number; start?: number }) {
  const ref = useIn<HTMLSpanElement>();
  return <span ref={ref} className={`words ${className}`} style={{ '--d': `${delay}ms` } as CSSProperties}>{text.split(' ').flatMap((w, i) => [i ? ' ' : '', <span key={i} style={{ '--i': i + start } as CSSProperties}>{w}</span>])}</span>;
}
export function Rise({ children, i = 0, className = '', ...rest }: { children: ReactNode; i?: number; className?: string } & Record<string, unknown>) {
  const ref = useIn<HTMLDivElement>();
  return <div ref={ref} className={`rise ${className}`} style={{ '--i': i } as CSSProperties} {...rest}>{children}</div>;
}
/** A figure that counts up when it comes into view ("25s → 3s" counts down to its second number). Its final width is kept, so nothing shifts. */
export function Count({ v }: { v: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current!; if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; const d = document.documentElement; if (/\d\.\d/.test(v) || (/\d\D+\d/.test(v) && !v.includes('→') && !/\d,\d/.test(v))) return;
    const nums = [...v.matchAll(/[\d,]+/g)], m = nums[nums.length - 1]; if (!m) return; const to = Number(m[0].replace(/,/g, '')), from = nums.length > 1 ? Number(nums[0][0]) : 0;
    const put = (n: number) => { el.textContent = v.slice(0, m.index) + Math.round(n).toLocaleString('en-US') + v.slice(m.index! + m[0].length); };
    let raf = 0, t0 = 0, seen = false; el.style.minWidth = `${el.offsetWidth}px`; put(from);
    const f = (t: number) => { if (d.classList.contains('intro-on')) { raf = requestAnimationFrame(f); return; } t0 ||= t + 250; const x = Math.min(1, Math.max(0, (t - t0) / 1500)); put(from + (to - from) * (1 - Math.pow(1 - x, 4))); raf = x < 1 ? requestAnimationFrame(f) : 0; };
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !seen) { seen = true; raf = requestAnimationFrame(f); io.disconnect(); } }); io.observe(el);
    return () => { cancelAnimationFrame(raf); io.disconnect(); el.textContent = v; };
  }, [v]);
  return <><span ref={ref} className="inline-block" aria-hidden="true">{v}</span><span className="sr-only">{v}</span></>;
}
export function Metal({ shape, className = '', seed }: { shape?: Partial<MetalShape>; className?: string; seed?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const m = addMetal(ref.current!, shape, seed); return () => m.remove(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
export function MetalButton({ href, children, className = '' }: { href: string; children: ReactNode; className?: string }) {
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = cv.current!; const m = addMetal(c, { rep: 3.4, wobble: 0.05 }, 4);
    const fit = () => { const w = c.clientWidth, h = c.clientHeight; if (h) { m.shape.hw = (w / h) * 0.5 - 4 / h; m.shape.hh = 0.5 - 4 / h; m.shape.r = 10 / h; } };
    fit(); const ro = new ResizeObserver(fit); ro.observe(c); return () => { ro.disconnect(); m.remove(); };
  }, []);
  return <a href={href} className={`metalbtn ${className}`}><canvas ref={cv} aria-hidden="true" />{children}</a>;
}
export const ResumeButton = ({ className = '' }: { className?: string }) => (
  <a href={me.resume} target="_blank" rel="noopener" className={`quietbtn ${className}`}><span>Resume</span><svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 1.5v8M3.5 6.5 7 10l3.5-3.5M2 12.5h10" /></svg></a>
);
/** A place on the page kept for Epoch, with what he says there. */
export function Seat({ id, kind = 'is-center', className = '', watch, wait, nudge }: { id: string; kind?: string; className?: string; watch?: string; wait?: boolean; nudge?: boolean }) {
  return (
    <div className={`seat ${kind} ${className}`} data-seat={id} data-watch={watch} data-wait={wait ? '1' : undefined} data-nudge={nudge ? '1' : undefined}>
      <span className="seat-spot" data-spot />
      <p className="seat-say say" data-say suppressHydrationWarning>{lines[id].say.split(' ').flatMap((w, i) => [i ? ' ' : '', <span key={i}>{w}</span>])}</p>
    </div>
  );
}
export const Pill = ({ n, children }: { n: string; children: ReactNode }) => (
  <span className="inline-flex items-center gap-2"><span className="rounded-full bg-chip px-2 py-1 tabular-nums">{n}</span><span>{children}</span></span>
);
