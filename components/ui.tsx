'use client';
import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import Link from 'next/link';
import { addMetal, type MetalShape } from '@/lib/metal';
import { lines, me } from '@/content/site';

/** Gentle intersection hook that never traps or hides content above the fold. */
export function useIn<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (es) => {
        const e = es[es.length - 1];
        if (e.isIntersecting) el.classList.add('in');
      },
      { rootMargin: '0px 0px -40px 0px', threshold: 0.05 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}

export function Words({ text, className = '', delay = 0, start = 0 }: { text: string; className?: string; delay?: number; start?: number }) {
  return (
    <span className={`words in ${className}`} style={{ '--d': `${delay}ms` } as CSSProperties}>
      {text.split(' ').flatMap((w, i) => [i ? ' ' : '', <span key={i} style={{ '--i': i + start } as CSSProperties}>{w}</span>])}
    </span>
  );
}

export function Rise({ children, i = 0, className = '', ...rest }: { children: ReactNode; i?: number; className?: string } & Record<string, unknown>) {
  const ref = useIn<HTMLDivElement>();
  return <div ref={ref} className={`rise in ${className}`} style={{ '--i': i } as CSSProperties} {...rest}>{children}</div>;
}

/** Static, crisp tabular figure (avoids mid-font width locks or NaN jumps). */
export function Count({ v }: { v: string }) {
  return <span className="inline-block tabular-nums">{v}</span>;
}

export function Metal({ shape, className = '', seed }: { shape?: Partial<MetalShape>; className?: string; seed?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const m = addMetal(ref.current!, shape, seed); return () => m.remove(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <canvas ref={ref} className={className} aria-hidden="true" />;
}

export function MetalButton({ href, children, className = '' }: { href: string; children: ReactNode; className?: string }) {
  const isInternal = href.startsWith('/') && !href.endsWith('.pdf');
  const cls = `inline-flex h-10 items-center justify-center rounded-full bg-ink px-5 text-[.875rem] font-medium text-white transition-colors hover:bg-ink/85 ${className}`;
  return isInternal ? <Link href={href} className={cls}>{children}</Link> : <a href={href} className={cls}>{children}</a>;
}

export const ResumeButton = ({ className = '' }: { className?: string }) => (
  <a href={me.resume} target="_blank" rel="noopener" className={`quietbtn ${className}`}>
    <span>CV / Resume</span>
    <svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 1.5v8M3.5 6.5 7 10l3.5-3.5M2 12.5h10" />
    </svg>
  </a>
);

/** Optional seat for Epoch when interactive mode is opted into. */
export function Seat({ id, kind = 'is-center', className = '', watch, wait, nudge }: { id: string; kind?: string; className?: string; watch?: string; wait?: boolean; nudge?: boolean }) {
  return (
    <div className={`seat ${kind} ${className} hidden-unless-epoch`} data-seat={id} data-watch={watch} data-wait={wait ? '1' : undefined} data-nudge={nudge ? '1' : undefined} aria-hidden="true">
      <span className="seat-spot" data-spot />
      <p className="seat-say say" data-say suppressHydrationWarning>{lines[id].say.split(' ').flatMap((w, i) => [i ? ' ' : '', <span key={i}>{w}</span>])}</p>
    </div>
  );
}

export const Pill = ({ n, children }: { n: string; children: ReactNode }) => (
  <span className="inline-flex items-center gap-2 font-mono text-[.75rem] tracking-[.04em] text-muted uppercase">
    <span className="rounded-full bg-chip px-2 py-0.5 text-ink tabular-nums">{n}</span>
    <span>{children}</span>
  </span>
);
