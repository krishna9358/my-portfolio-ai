'use client';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';
import { Guide, setGuide, getGuide } from '@/lib/guide';
import { magnets } from '@/lib/magnet';
import { me } from '@/content/site';

const pages = [['/', 'Home'], ['/projects/', 'Pet projects'], ['/work/', 'Work'], ['/research/', 'Research'], ['/first-principles/', 'From first principles'], ['/about/', 'About'], ['/contact/', 'Contact']];
declare global { interface Window { __lenis?: Lenis } }

export default function Shell() {
  const bot = useRef<HTMLDivElement>(null); const path = usePathname();
  const [open, setOpen] = useState(false); const [voice, setVoice] = useState(true); const [shown, setShown] = useState(false); const [ask, setAsk] = useState(false);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const g = new Guide(bot.current!); setGuide(g); setVoice(g.voice);
    const v = (e: Event) => { const d = (e as CustomEvent).detail; setVoice(d.on); setAsk(d.ask); setShown(g.live); }; addEventListener('epoch:voice', v);
    let lenis: Lenis | null = null;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches && matchMedia('(pointer: fine)').matches) { lenis = new Lenis({ lerp: 0.12, autoRaf: true, anchors: true }); window.__lenis = lenis; if (document.documentElement.classList.contains('intro-on')) lenis.stop(); }
    const scrolled = () => document.documentElement.toggleAttribute('data-scrolled', scrollY > 90); addEventListener('scroll', scrolled, { passive: true });
    const loose = magnets(); document.documentElement.classList.add('ready');
    return () => { loose(); removeEventListener('scroll', scrolled); removeEventListener('epoch:voice', v); lenis?.destroy(); window.__lenis = undefined; setGuide(null); g.destroy(); };
  }, []);
  useEffect(() => { setOpen(false); const g = getGuide(); if (!g) return; g.refresh(); if (!document.documentElement.classList.contains('intro-on') && !g.live) g.begin(); }, [path]);
  useEffect(() => {
    const g = getGuide(); if (g) g.menuOpen = open; document.documentElement.toggleAttribute('data-menu-open', open);
    if (open) window.__lenis?.stop(); else if (!document.documentElement.classList.contains('intro-on')) window.__lenis?.start();
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) panel.current?.animate([{ clipPath: 'inset(0 42% 94% 42% round 28px)', opacity: 0.4 }, { clipPath: 'inset(0 0 0 0 round 28px)', opacity: 1 }], { duration: 620, easing: getComputedStyle(document.documentElement).getPropertyValue('--ease-spring') || 'ease-out' });
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false); addEventListener('keydown', esc); return () => removeEventListener('keydown', esc);
  }, [open]);

  const next = () => {
    dispatchEvent(new Event('epoch:skip'));
    const y = getGuide()?.nextStop() ?? innerHeight; const far = Math.abs(y - scrollY);
    if (window.__lenis) window.__lenis.scrollTo(y, { duration: Math.min(4.5, 0.9 + far / 1400) }); else scrollTo({ top: y, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-[65] flex items-center justify-center gap-2 px-4 pt-3" data-hold style={{ transition: 'opacity .6s' }}>
        <a href="/" aria-label="Home" className="pillbtn w-10" onClick={(e) => { if (path === '/') { e.preventDefault(); window.__lenis ? window.__lenis.scrollTo(0) : scrollTo({ top: 0, behavior: 'smooth' }); setOpen(false); } }}>
          <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"><path d="M1.5 7.2 8 1.8l6.5 5.4M3.2 6v8h9.6V6M6.4 14v-4.2h3.2V14" /></svg>
        </a>
        {shown && <button type="button" className={`pillbtn ${ask ? 'gap-2 px-3.5 text-[.8125rem] whitespace-nowrap' : 'w-10'}`} aria-label={ask ? 'Tap for sound' : voice ? 'Mute Epoch' : 'Turn on Epoch’s voice'} onClick={() => { const g = getGuide(); if (!ask) g?.setVoice(!voice); if (ask || !voice) g?.greet(); }}><Speaker on={voice} />{ask && 'Tap for sound'}</button>}
        <button type="button" className="pillbtn w-14" aria-expanded={open} aria-controls="menu" aria-label="Menu" onClick={() => setOpen(!open)}>
          <span className="relative block h-[7px] w-[18px]"><span className="absolute inset-x-0 top-0 h-[1.5px] rounded bg-ink transition-transform duration-300" style={open ? { transform: 'translateY(2.75px) rotate(45deg)' } : undefined} /><span className="absolute inset-x-0 bottom-0 h-[1.5px] rounded bg-ink transition-transform duration-300" style={open ? { transform: 'translateY(-2.75px) rotate(-45deg)' } : undefined} /></span>
        </button>
        <span className="perch block" data-perch aria-hidden="true" />
        <p className="say perch-say" data-perch-say />
      </header>

      <div id="menu" className="fixed inset-0 z-[62] bg-ink/10" hidden={!open} onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
        <div ref={panel} className="absolute inset-3 overflow-auto rounded-[1.75rem] bg-white shadow-[0_30px_80px_-24px_rgb(0_0_0/.35)] sm:inset-4" data-lenis-prevent>
          <nav className="mx-auto menu-nav flex min-h-full w-fit flex-col justify-between px-6 pt-28 pb-8" aria-label="Menu">
            <div>
              <div className="mb-4 flex items-center gap-3"><span className="relative block size-24" data-menu-spot /><p className="say" data-menu-say /></div>
              <ul>{pages.map(([h, t], i) => <li key={h}><a href={h} aria-current={path === h || (h !== '/' && path?.startsWith(h)) ? 'page' : undefined} className="group inline-flex items-baseline gap-3 py-1 text-[1.25rem] leading-tight text-muted transition-colors hover:text-ink aria-[current=page]:text-ink sm:py-1.5 sm:text-[1.625rem]"><span className="text-[.8125rem] text-faint tabular-nums">0{i + 1}</span>{t}</a></li>)}</ul>
            </div>
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-muted">{me.links.map((l) => <li key={l.href}><a href={l.href} target="_blank" rel="noopener" className="transition-colors hover:text-ink">{l.label} ↗</a></li>)}</ul>
          </nav>
        </div>
      </div>

      <div className="epoch-home"><div ref={bot} className="epoch" hidden><button type="button" aria-label="Epoch, the site’s guide. Tap for a new outfit." /><canvas width={280} height={280} aria-hidden="true" /></div></div>
      <button type="button" className="cue" data-cue data-state="off" aria-label="Go to the next part" onClick={next}>
        <span className="cue-icon" aria-hidden="true"><span className="cue-bars"><i /><i /><i /></span><svg className="cue-arrow" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M7 1.5v11M2.5 8 7 12.5 11.5 8" /></svg></span>
        <span data-cue-text aria-hidden="true">Scroll</span>
      </button>
      <a href="/contact/" className="ribbon" aria-label="Open to work: applied science, ML and software roles"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M3 10.5 8 15.5 17 5" /></svg><span>Open to work</span></a>
    </>
  );
}
export const Speaker = ({ on }: { on?: boolean }) => <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2 6v4h2.4L8 13V3L4.4 6z" fill="currentColor" />{on ? <path d="M10.6 5.7a3.3 3.3 0 0 1 0 4.6M12.6 3.7a6 6 0 0 1 0 8.6" /> : <path d="m11 6 4 4m0-4-4 4" />}</svg>;
