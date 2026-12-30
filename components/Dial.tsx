'use client';
import { useEffect, useRef, useState } from 'react';
import logos from '@/content/logos.json';
import { stack } from '@/content/site';
import { mountGlass } from '@/lib/glass';
import { codeCard } from '@/lib/cards';
import { buzz, sfx } from '@/lib/sfx';
import { Metal, Seat } from './ui';
const L = logos as Record<string, { path: string; hex: string }>; const N = stack.length, DEG = 360 / N;
/** A dial the size of the screen, turned by scrolling. */
export default function Dial() {
  const sec = useRef<HTMLElement>(null), row = useRef<HTMLDivElement>(null), dial = useRef<HTMLDivElement>(null); const [i, setI] = useState(0);
  useEffect(() => {
    const s = sec.current!, d = dial.current!; let raf = 0, cur = 0, now = 0, r0 = 0, shout = 0;
    const g = mountGlass(row.current!, { painters: stack.map(codeCard), aspect: 1.8, radius: 0.09, grow: true, cardH: () => Math.min(row.current!.clientHeight * 0.92, row.current!.clientWidth * 0.68 / 1.8), gap: () => 46, clear: 0.5, drag: false });
    document.fonts.ready.then(() => g.repaint());
    const layout = () => { r0 = innerHeight * 0.77; d.style.setProperty('--r', `${r0}px`); };
    const f = () => {
      raf = requestAnimationFrame(f); const r = s.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
      const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))) * (N - 1); const n = Math.round(p); const settled = n + Math.sign(p - n) * Math.pow(Math.abs(p - n) * 2, 1.7) / 2; // rests a little on each name
      cur += (settled - cur) * 0.14; d.style.transform = `rotate(${-cur * DEG}deg)`; g.set(cur);
      if (n !== now) { now = n; setI(n); sfx.tick(); buzz(); clearTimeout(shout); shout = window.setTimeout(() => dispatchEvent(new CustomEvent('epoch:shout', { detail: stack[n].name })), 160); }
    };
    layout(); addEventListener('resize', layout); raf = requestAnimationFrame(f);
    return () => { cancelAnimationFrame(raf); clearTimeout(shout); removeEventListener('resize', layout); g.destroy(); };
  }, []);
  const it = stack[i];
  return (
    <section ref={sec} className="relative" style={{ height: '240svh' }} aria-labelledby="dial-title">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div ref={dial} className="absolute left-1/2 size-0" style={{ top: '96.3svh' }} aria-hidden="true">
          <div className="absolute rounded-full bg-wash" style={{ inset: 'calc(var(--r) * -1)' }} />
          {Array.from({ length: N * 12 }, (_, k) => <i key={k} className="absolute block origin-top-left" style={{ transform: `rotate(${(k * DEG) / 12}deg) translateY(calc(var(--r) * -1 + 12px))`, width: k % 12 ? 1 : 1.5, height: k % 12 ? 7 : 18, background: k % 12 ? 'var(--color-faint)' : 'var(--color-muted)' }} />)}
          {stack.map((s, k) => <span key={s.name} className="absolute origin-top-left text-[.8125rem] whitespace-nowrap transition-colors duration-300" style={{ transform: `rotate(${k * DEG}deg) translate(-50%, calc(var(--r) * -1 + 50px))`, color: k === i ? 'var(--color-ink)' : 'var(--color-faint)' }}>{s.name}</span>)}
        </div>
        <div data-dial-pin className="absolute left-1/2 h-6 w-px -translate-x-1/2 bg-ink" style={{ top: 'calc(19.3svh - 9px)' }} />
        <div className="absolute left-1/2 size-6 -translate-x-1/2" style={{ top: 'calc(19.3svh - 27px)' }} data-knob><Metal shape={{ hw: 0.42, hh: 0.42, r: 0.42, wobble: 0, rep: 1.8 }} className="size-full" /></div>
        <div className="dial-seat absolute inset-x-0 z-10 px-4" style={{ top: '31.2svh' }}><Seat id="dial" watch="[data-knob]" /></div>
        <div ref={row} className="absolute left-1/2 w-[min(49.5vw,60rem)] -translate-x-1/2 max-sm:w-[calc(100vw-2rem)]" style={{ top: '46svh', height: '34svh', mixBlendMode: 'multiply' }} aria-hidden="true" />
        <div className="absolute inset-x-0 top-[78svh] text-center sm:top-[80.5svh]">
          <p id="dial-title" className="text-muted">The stack I reach for</p>
          <div className="mt-3 flex h-11 items-center justify-center gap-2.5 text-[1.375rem] font-semibold tracking-tight">{L[it.name] && <svg viewBox="0 0 24 24" className="size-7" fill="currentColor" aria-hidden="true"><path d={L[it.name].path} /></svg>}{it.name}</div>
          <p className="mt-2 text-[.8125rem] text-muted">{it.where}</p>
        </div>
      </div>
      <ul className="sr-only">{stack.map((s) => <li key={s.name}>{s.name}: {s.where}</li>)}</ul>
    </section>
  );
}
