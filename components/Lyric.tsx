'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { lyric } from '@/content/site';
import { LinkCard } from './Hero';
import { Seat } from './ui';

/**
 * Pull-quote band with passive scroll progress (no scroll locking, no wheel interception,
 * no lenis.stop() or forced scrollTo).
 */
export default function Lyric() {
  const sec = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(1);

  useEffect(() => {
    const el = sec.current;
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const total = innerHeight + r.height;
      const p = Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (total * 0.55)));
      setProgress(p);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', onScroll);
    };
  }, []);

  const allWords = lyric.rows.flatMap((row, r) => row.split(' ').map((word) => ({ word, r })));
  const activeCount = Math.max(1, Math.ceil(progress * allWords.length));
  let offset = 0;

  return (
    <section ref={sec} className="wrap py-20 sm:py-28">
      <div className="mx-auto max-w-[44rem] text-center text-balance">
        <div className="space-y-2 text-[clamp(1.25rem,2.4vw,1.75rem)] leading-snug tracking-[-.025em]">
          {lyric.rows.map((row, k) => {
            const words = row.split(' ');
            const start = offset;
            offset += words.length;
            return (
              <p key={k}>
                {words.map((w, i) => {
                  const lit = start + i < activeCount;
                  return (
                    <span
                      key={i}
                      className="transition-colors duration-300"
                      style={{ color: lit ? 'var(--color-ink)' : 'var(--color-faint)' }}
                    >
                      {i ? ' ' : ''}{w}
                    </span>
                  );
                })}
              </p>
            );
          })}
        </div>
        <div className="mx-auto mt-10 w-[min(24rem,92vw)]">
          <LinkCard
            href={lyric.card.href}
            title={lyric.card.title}
            note={lyric.card.note}
            art={<img src={lyric.card.icon} alt="" className="size-16" />}
          />
        </div>
        <div className="sr-only"><Link href={lyric.card.href}>{lyric.card.title}</Link></div>
        <Seat id="lyric" className="mt-8" />
      </div>
    </section>
  );
}
