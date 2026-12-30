'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { mountGlass, imagePainter } from '@/lib/glass';
import { jobCards } from '@/lib/cards';
import { jobs, projects } from '@/content/site';

type Api = ReturnType<typeof mountGlass>;
/** Turns the row on its own while it is on screen; stops for good once someone takes over. */
function useRow(count: number, every: number, make: (el: HTMLElement, set: (i: number) => void, repaint: () => void) => Api) {
  const host = useRef<HTMLDivElement>(null), api = useRef<Api | null>(null), touched = useRef(false); const [i, setI] = useState(0);
  useEffect(() => {
    let a: Api | null = null; a = make(host.current!, setI, () => a?.repaint()); api.current = a; let seen = false;
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: 0.5 }); io.observe(host.current!);
    const t = setInterval(() => { if (seen && !touched.current && !document.hidden && !matchMedia('(prefers-reduced-motion: reduce)').matches) a!.go(1); }, every);
    return () => { clearInterval(t); io.disconnect(); a!.destroy(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const touch = () => { touched.current = true; };
  return { host, i, touch, go: (d: number) => { touch(); api.current?.go(d); }, count };
}
export function ProjectRow() {
  const router = useRouter();
  const quip = useRef<number>(0); const cur = useRef(0); const swiped = useRef(() => {});
  const r = useRow(projects.length, 3500, (el, set, repaint) => mountGlass(el, {
    painters: projects.map((p) => imagePainter(p.icon, '#eee', () => repaint())), aspect: 1, radius: 0.21,
    cardH: () => (innerWidth < 640 ? 146 : Math.min(el.clientHeight * 0.78, 380)), gap: () => (innerWidth < 640 ? 56 : 138), clear: 0.8, grow: true, onSwipe: () => swiped.current(),
    onChange: (i) => { set(i); cur.current = i; }, onOpen: (i) => { router.push(`/projects/${projects[i].slug}/`); },
  }));
  const p = projects[r.i];
  const said = () => { r.touch(); clearTimeout(quip.current); quip.current = window.setTimeout(() => dispatchEvent(new CustomEvent('epoch:quip', { detail: projects[cur.current].slug })), 850); }; swiped.current = said;
  return (
    <div className="mt-8 flex h-[20.75rem] flex-col sm:mt-16 sm:h-[min(74vh,46rem)]" onPointerUp={said} onKeyUp={said}>
      <div className="wrap flex flex-col items-center gap-1 pb-6 text-center text-[.8125rem]" aria-live="polite"><p className="flex items-center gap-2">{p.title}<span className="rounded-full bg-chip px-2 text-[.6875rem] leading-[1.15rem] text-muted">{p.kind}</span></p><p className="h-10 text-muted">{p.summary}</p></div>
      <div ref={r.host} className="relative min-h-0 flex-1" aria-hidden="true" />
      <div className="wrap flex items-center justify-center gap-4 pt-6">
        <button type="button" className="roundbtn" onClick={() => r.go(-1)} aria-label="Previous project">←</button>
        <Link href={`/projects/${p.slug}/`} aria-label={`Read the ${p.title} case study`} className="grid size-12 place-items-center rounded-full bg-chip shadow-[inset_0_0_0_5px_white]"><span className="grid size-6 place-items-center rounded-full border border-ink/70"><span className="size-2 rounded-full bg-ink" /></span></Link>
        <button type="button" className="roundbtn" onClick={() => r.go(1)} aria-label="Next project">→</button>
      </div>
    </div>
  );
}
const jobHref = (s: string) => (s === 'papers' ? '/research/' : `/work/${s}/`);
export function JobRow() {
  const router = useRouter();
  const swiped = useRef(() => {});
  const r = useRow(jobs.length, 7000, (el, set) => mountGlass(el, {
    painters: jobCards, aspect: 1.32, radius: 0.17,
    cardH: () => Math.min(el.clientHeight * 0.92, innerWidth < 640 ? 210 : 390), gap: () => (innerWidth < 640 ? 40 : 120), clear: 0.68, grow: true, onSwipe: () => swiped.current(), onChange: set, onOpen: (i) => { router.push(jobHref(jobs[i].slug)); },
  }));
  swiped.current = r.touch;
  return (
    <div className="mt-10 flex h-[min(80vh,33rem)] flex-col sm:h-[min(84vh,46rem)]" onPointerUp={r.touch}>
      <div ref={r.host} className="relative min-h-0 flex-1" aria-hidden="true" />
      <div className="wrap grid justify-items-center pt-8 text-center">{jobs.map((j, i) => <figure key={j.title} aria-hidden={i !== r.i} className={`max-w-[52ch] transition-opacity duration-300 [grid-area:1/1] ${i === r.i ? '' : 'pointer-events-none opacity-0'}`}><p className="text-balance">{j.text}</p><figcaption className="mt-4 text-muted">{j.title} · {j.meta}<br /><Link href={jobHref(j.slug)} tabIndex={i === r.i ? 0 : -1} className="linkline mt-2 inline-block text-ink">{j.slug === 'papers' ? 'See the research' : 'Read the case study'} →</Link></figcaption></figure>)}</div>
      <div className="flex items-center justify-center gap-4 pt-8"><button type="button" className="roundbtn" onClick={() => r.go(-1)} aria-label="Previous job">←</button><span className="w-12 text-center text-muted tabular-nums">{r.i + 1} / {jobs.length}</span><button type="button" className="roundbtn" onClick={() => r.go(1)} aria-label="Next job">→</button></div>
    </div>
  );
}
