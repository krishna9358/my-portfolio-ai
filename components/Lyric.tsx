'use client';
import { useEffect, useRef } from 'react';
import { lyric } from '@/content/site';
import { getGuide } from '@/lib/guide';
import { LinkCard } from './Hero';
import { addMetal } from '@/lib/metal';
import { Seat } from './ui';

const DROP = 560;
/** One bounce and a half, 0 to 1. */
const bounce = (t: number) => (t < 0.55 ? (t / 0.55) ** 2 : t < 0.85 ? 1 - 0.16 * (1 - ((t - 0.7) / 0.15) ** 2) : 1 - 0.03 * Math.sin(((t - 0.85) / 0.15) * Math.PI));

/**
 * Epoch reads three lines aloud while a chrome ball lands on each word as he says it.
 * The page holds still for it, once. The pill, any key, scrolling back up, or twenty seconds lets go.
 */
export default function Lyric() {
  const sec = useRef<HTMLElement>(null);
  useEffect(() => {
    const s = sec.current!, q = <T extends HTMLElement>(x: string) => s.querySelector<T>(x)!; const ball = q('[data-ball]'), box = q('[data-box]'), card = q('[data-card]'), seat = q('[data-seat]');
    const ws = [...s.querySelectorAll<HTMLElement>('[data-w]')], rows = [...s.querySelectorAll<HTMLElement>('[data-row]')], rowOf = ws.map((w) => Number(w.dataset.w));
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { ws.forEach((w) => { w.style.color = 'var(--color-ink)'; }); card.classList.add('in'); seat.dataset.wait = '0'; return; }
    const TILE = { hw: 0.4, hh: 0.4, r: 0.12, rep: 2.1 }, ROUND = { hw: 0.175, hh: 0.175, r: 0.175, rep: 1.8 }, metal = addMetal(ball.querySelector('canvas')!, { ...ROUND, wobble: 0 });
    /** 0: the square tile from the section above. 1: a ball. */
    const melt = (u: number) => { const e = u * u * (3 - 2 * u), m = metal.shape; for (const k of ['hw', 'hh', 'r', 'rep'] as const) m[k] = TILE[k] + (ROUND[k] - TILE[k]) * e; m.wobble = Math.sin(u * Math.PI) * 0.5; };
    let raf = 0, out = 74, pts: { x: number; y: number }[] = [], was = -2, prevTop = 1, heldOnce = false, held: null | { y: number; up: number; touch: number | null; timer: number } = null;
    let dropAt = 0, read: null | { from: number; at: number[] } = null, over = 0;
    const measure = () => { const b = box.getBoundingClientRect(); pts = ws.map((w) => { const r = w.getBoundingClientRect(); return { x: r.left + r.width / 2 - b.left, y: r.top - b.top - 12 }; });
      // where he drops the ball at the end: clear of the longest row, if the screen has room
      const end = Math.max(...rows.map((r) => { const g = document.createRange(); g.selectNodeContents(r); return g.getBoundingClientRect().right; })) + 28; out = end + 30 < innerWidth ? end - b.left - pts[pts.length - 1].x : 74; };

    // ── holding the page ──
    const away = (e: Event) => { if (e.cancelable) e.preventDefault(); e.stopPropagation(); getGuide()?.offerSkip(); };
    const wheel = (e: WheelEvent) => { if (!held) return; if (e.deltaY < 0) { held.up -= e.deltaY; if (held.up > 160) return letGo(); } away(e); };
    const down = (e: TouchEvent) => { if (held) held.touch = e.touches[0].clientY; };
    const move = (e: TouchEvent) => { if (!held) return; held.touch ??= e.touches[0].clientY; if (e.touches[0].clientY - held.touch > 70) return letGo(); away(e); };
    const key = (e: KeyboardEvent) => { if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' ', 'Tab', 'Escape'].includes(e.key)) letGo(); };
    const hold = (y: number) => {
      heldOnce = true; held = { y, up: 0, touch: null, timer: window.setTimeout(() => letGo(), 20000) }; window.__lenis?.stop(); scrollTo({ top: y, behavior: 'instant' });
      addEventListener('wheel', wheel, { passive: false, capture: true }); addEventListener('touchstart', down, { passive: true }); addEventListener('touchmove', move, { passive: false, capture: true }); addEventListener('keydown', key, true);
    };
    const letGo = () => {
      if (!held) return; clearTimeout(held.timer); held = null;
      removeEventListener('wheel', wheel, true); removeEventListener('touchstart', down); removeEventListener('touchmove', move, true); removeEventListener('keydown', key, true);
      if (!document.documentElement.hasAttribute('data-menu-open')) window.__lenis?.start();
    };

    // ── the words ──
    const light = (n: number) => { // n = the word being said; ws.length = all said
      if (n === was) return; was = n; const row = rowOf[Math.max(0, n)] ?? -1;
      ws.forEach((w, i) => { w.style.color = n >= ws.length || (i <= n && rowOf[i] === row) ? 'var(--color-ink)' : i < n ? 'var(--color-muted)' : 'var(--color-faint)'; });
    };
    const showRow = (k: number) => rows.forEach((r, i) => { r.style.opacity = i <= k ? '1' : '0'; });
    const finish = () => { if (over) return; over = performance.now(); light(ws.length); showRow(99); card.classList.add('in'); delete seat.dataset.watch; ball.dataset.free = '1'; melt(1); letGo(); };
    const place = (x: number, y: number, sq = 0, o = 1) => { ball.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${(1 + sq).toFixed(3)},${(1 - sq).toFixed(3)})`; ball.style.opacity = String(o); };
    const start = () => { dropAt = performance.now(); over = 0; read = null; measure(); light(-1); showRow(0); seat.dataset.wait = '0'; seat.dataset.watch = '[data-ball]'; delete ball.dataset.free; };
    /** Left before the end: stop reading, and be ready to read it again next time. */
    const leave = () => { letGo(); if (dropAt && !over) { getGuide()?.hush(); finish(); } };
    const heard = (e: Event) => {
      const d = (e as CustomEvent).detail as typeof read; if (!d) { if (dropAt) finish(); read = null; return; }
      if (over) { over = 0; delete ball.dataset.free; dropAt = d.from - DROP; seat.dataset.watch = '[data-ball]'; } read = d; measure(); light(-1); showRow(0);
    };
    const f = (now: number) => {
      raf = requestAnimationFrame(f); const r = s.getBoundingClientRect(); if (held && Math.abs(scrollY - held.y) > 1) scrollTo({ top: held.y, behavior: 'instant' });
      if (!dropAt && r.top <= 0 && r.bottom > innerHeight * 0.8) { if (prevTop > 0 && !heldOnce) hold(Math.ceil(scrollY + r.top)); start(); }
      prevTop = r.top; if (!dropAt || r.bottom < -50 || r.top > innerHeight + 50) return;
      if (read && !over) { const b = box.getBoundingClientRect(); if (b.bottom < 50 || b.top > innerHeight - 50) { leave(); dropAt = 0; seat.dataset.wait = '1'; return; } }
      const p0 = pts[0], last = pts[pts.length - 1];
      if (over) { const u = Math.min(1, (now - over) / 620); const land = now - over - 620; place(last.x + out * u, last.y - Math.sin(Math.PI * u) * (30 + out * 0.2) + 17 * u, land > 0 ? 0.24 * Math.exp(-land / 90) * Math.cos(land / 60) : 0); return; }
      if (!read) { const u = Math.min(1, (now - dropAt) / DROP); melt(Math.min(1, Math.max(0, (u - 0.12) / 0.4))); place(p0.x, p0.y - 190 * (1 - bounce(u)), u > 0.5 && u < 0.62 ? 0.2 : 0, Math.min(1, u * 5)); if (now - dropAt > 4500) finish(); return; }
      const t = now - read.from, at = read.at; let n = -1; while (n + 1 < at.length && at[n + 1] <= t) n++;
      light(n); if (n + 1 < at.length && at[n + 1] - t < 320) showRow(rowOf[n + 1]);
      if (n === at.length - 1 && t - at[n] > 560) { finish(); return; }
      const a = pts[Math.max(0, n)], b = pts[n + 1], gap = n < 0 ? 1e9 : at[n + 1] - at[n], dur = Math.min(520, gap), u = b && n >= 0 ? (t - (at[n + 1] - dur)) / dur : 0;
      if (u > 0) { const far = Math.abs(a.y - b.y) > 4; place(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u - Math.sin(Math.PI * u) * (far ? 44 : Math.min(32, 9 + dur * 0.05)), u < 0.12 ? 0.16 * (1 - u / 0.12) : -0.07 * Math.sin(Math.PI * u)); }
      else { const age = t - (at[n] ?? 0); place(a.x, a.y, n < 0 ? 0 : 0.24 * Math.exp(-age / 90) * Math.cos(age / 60)); }
    };
    measure(); showRow(0); document.fonts.ready.then(measure); addEventListener('resize', measure); addEventListener('epoch:read', heard); addEventListener('epoch:skip', leave); raf = requestAnimationFrame(f);
    return () => { cancelAnimationFrame(raf); letGo(); metal.remove(); removeEventListener('resize', measure); removeEventListener('epoch:read', heard); removeEventListener('epoch:skip', leave); };
  }, []);
  return (
    <section ref={sec} className="relative h-[135svh] motion-reduce:h-auto">
      <div className="sticky top-0 grid min-h-[100svh] place-items-center px-6">
        <div className="relative w-full pt-16">
          <p className="sr-only">{lyric.rows.join(' ')}</p>
          <div data-box className="relative mx-auto flex max-w-[min(90vw,40rem)] flex-col items-center text-center text-balance" aria-hidden="true">
            <div data-ball className="pointer-events-none absolute top-0 left-0 -mt-[37px] -ml-[32px] size-16 opacity-0" style={{ transformOrigin: '50% 66%' }}><canvas className="size-full" /></div>
            {lyric.rows.map((r, k) => <p key={k} data-row className="transition-opacity duration-500">{r.split(' ').flatMap((w, i) => [i ? ' ' : '', <span key={i} data-w={k} className="transition-colors duration-150" style={{ color: 'var(--color-faint)' }}>{w}</span>])}</p>)}
          </div>
          <div data-card className="rise mx-auto mt-10 w-[min(22rem,88vw)]"><LinkCard href={lyric.card.href} title={lyric.card.title} note={lyric.card.note} art={<img src={lyric.card.icon} alt="" className="size-16" />} /></div>
          <Seat id="lyric" className="mt-10" watch="[data-ball]" wait />
        </div>
      </div>
    </section>
  );
}
