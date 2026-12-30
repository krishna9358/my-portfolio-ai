'use client';
import { useEffect, useRef } from 'react';
import { sfx } from '@/lib/sfx';
import { Metal } from './ui';
/**
 * The chrome ball's trip from the spoken lines to the dial. Where it is depends only on the scroll,
 * so it runs backwards too. It sets off once the lines have been read ([data-free] on the lyric's ball)
 * and lands on the needle as the dial locks into place, where the dial's own knob takes over.
 */
export default function Ball() {
  const ref = useRef<HTMLDivElement>(null), stars = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = ref.current!, sp = stars.current!, seed = document.querySelector<HTMLElement>('[data-ball]')!, knob = document.querySelector<HTMLElement>('[data-knob]')!, pin = document.querySelector<HTMLElement>('[data-dial-pin]')!;
    const lyr = seed.closest('section')!, dial = knob.closest('section')!; let raf = 0, was = -1, rest = { x: 0, y: 0 }, p = { x: 0, y: 0 }, on = false, last = 0, spin = 0;
    const show = (v: boolean) => { if (v === on) return; on = v; el.style.visibility = v ? 'visible' : 'hidden'; };
    const land = () => {
      sfx.land(); const o = { duration: 620, easing: 'ease-out' };
      knob.animate([{ transform: 'scale(1.5,.55)' }, { transform: 'scale(.82,1.25)', offset: 0.28 }, { transform: 'scale(1.14,.88)', offset: 0.52 }, { transform: 'none' }], o); pin.animate([{ transform: 'scaleY(.6)' }, { transform: 'scaleY(1.2)', offset: 0.35 }, { transform: 'none' }], o);
      const r = knob.getBoundingClientRect(); sp.style.transform = `translate(${r.left + r.width / 2}px,${r.top + r.height / 2}px)`;
      [...sp.children].forEach((c, i, a) => { const q = (i / a.length) * Math.PI * 2 - 1.3, d = 30 + (i % 3) * 13; c.animate([{ transform: 'translate(-50%,-50%) scale(0) rotate(0deg)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(q) * d * 0.75}px),calc(-50% + ${Math.sin(q) * d * 0.75}px)) scale(1) rotate(50deg)`, opacity: 1, offset: 0.4 }, { transform: `translate(calc(-50% + ${Math.cos(q) * d}px),calc(-50% + ${Math.sin(q) * d}px)) scale(0) rotate(130deg)`, opacity: 0 }], { duration: 620 + (i % 3) * 90, easing: 'cubic-bezier(.2,.7,.3,1)' }); });
    };
    const f = (ms: number) => {
      raf = requestAnimationFrame(f); const dt = Math.min((ms - last) / 1000, 1 / 30) || 1 / 60; last = ms; const free = seed.dataset.free === '1';
      const a = lyr.getBoundingClientRect().bottom - innerHeight, b = dial.getBoundingClientRect().top; // a: 0 as the lines let go; b: 0 as the dial locks
      if (a > innerHeight || b < -innerHeight) { if (!free) return; show(false); was = b <= 0 ? 1 : 0; knob.style.visibility = ''; return; }
      const t = free ? Math.min(1, Math.max(0, -a / (b - a || 1))) : -1;
      if (t <= 0) { const r = seed.getBoundingClientRect(); rest = { x: r.left + r.width / 2, y: r.top + r.height * 0.5 }; p = { ...rest }; show(false); seed.style.visibility = ''; knob.style.visibility = t < 0 ? '' : 'hidden'; was = Math.max(0, t); return; }
      const k = knob.getBoundingClientRect(), end = { x: k.left + k.width / 2, y: innerHeight * 0.193 - 15 };
      if (t >= 1) { show(false); seed.style.visibility = 'hidden'; knob.style.visibility = ''; if (was >= 0 && was < 1 && b > -innerHeight * 0.6) land(); was = 1; return; }
      if (was < 0) { const r = seed.getBoundingClientRect(); rest = { x: Math.min(innerWidth - 60, r.left + 32), y: innerHeight * 0.4 }; }
      // out to the right-hand edge, down in four shrinking bounces, then across and onto the needle
      const side = Math.min(innerWidth - (innerWidth < 640 ? 30 : 110), innerWidth * 0.9), u = t * t * (3 - 2 * t), x = (1 - u) ** 2 * rest.x + 2 * u * (1 - u) * (side * 1.25 - end.x * 0.25) + u * u * end.x;
      const q = t * 4, h = Math.abs(Math.sin(q * Math.PI)), floor = rest.y + (Math.min(innerHeight * 0.7, rest.y + 260) - rest.y) * Math.sin(Math.min(1, t * 1.35) * Math.PI) + (end.y - rest.y) * u, y = floor - h * innerHeight * 0.15 * (1 - t * 0.55);
      const e = 1 - Math.exp(-dt * 16), px = p.x; if (was >= 1 || was < 0) p = { x, y }; p.x += (x - p.x) * e; p.y += (y - p.y) * e; if (t > 0.97) { const m = (t - 0.97) / 0.03; p.x += (end.x - p.x) * m; p.y += (end.y - p.y) * m; }
      spin += (p.x - px) * 4; const sq = Math.max(0, 1 - h * 4.5) * (t > 0.06 && t < 0.95 ? 0.2 : 0);
      el.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) scale(${(1 + sq).toFixed(3)},${(1 - sq).toFixed(3)}) rotate(${spin.toFixed(0)}deg)`; show(true); seed.style.visibility = 'hidden'; knob.style.visibility = 'hidden'; was = t;
    };
    raf = requestAnimationFrame(f); return () => { cancelAnimationFrame(raf); knob.style.visibility = ''; };
  }, []);
  return (
    <div className="pointer-events-none fixed top-0 left-0 z-[45]" aria-hidden="true">
      <div ref={ref} className="absolute" style={{ visibility: 'hidden' }}><Metal shape={{ hw: 0.43, hh: 0.43, r: 0.43, wobble: 0, rep: 1.8 }} className="-mt-[13px] -ml-[13px] size-[26px] max-w-none" /></div>
      <div ref={stars} className="absolute">{Array.from({ length: 9 }, (_, i) => <svg key={i} className="absolute opacity-0" width={i % 3 ? 11 : 17} height={i % 3 ? 11 : 17} viewBox="0 0 20 20" fill={['#9aa3d8', '#ffc766', '#151517'][i % 3]}><path d="M10 0c.9 6 4 9.100 10 10-6 .9-9.100 4-10 10-.9-6-4-9.100-10-10 6-.9 9.100-4 10-10Z" /></svg>)}</div>
    </div>
  );
}
