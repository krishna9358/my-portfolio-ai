'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Guide, setGuide, getGuide } from '@/lib/guide';
import { me } from '@/content/site';

const navLinks = [
  ['/work/', 'Work'],
  ['/research/', 'Research'],
  ['/projects/', 'Projects'],
  ['/first-principles/', 'Writing'],
  ['/about/', 'About'],
] as const;

const allPages = [['/', 'Home'], ...navLinks, ['/contact/', 'Contact']] as const;

export default function Shell() {
  const bot = useRef<HTMLDivElement>(null);
  const path = usePathname() || '/';
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [epochOn, setEpochOn] = useState(false);
  const [voice, setVoice] = useState(false);

  // Mount Epoch guide ONLY when opted in (e.g., ?epoch=1 or user clicks "Interactive mode").
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('epoch') === '1' || params.get('intro') === '1') setEpochOn(true);
    const onOptIn = () => setEpochOn(true);
    addEventListener('epoch:toggle', onOptIn);
    addEventListener('epoch:intro', onOptIn);
    const onScroll = () => setScrolled(scrollY > 24);
    onScroll();
    addEventListener('scroll', onScroll, { passive: true });
    document.documentElement.classList.add('ready');
    return () => {
      removeEventListener('epoch:toggle', onOptIn);
      removeEventListener('epoch:intro', onOptIn);
      removeEventListener('scroll', onScroll);
    };
  }, []);

  useEffect(() => {
    document.documentElement.toggleAttribute('data-epoch-on', epochOn);
    if (!epochOn || !bot.current) return;
    const g = new Guide(bot.current);
    g.setVoice(voice);
    setGuide(g);
    g.begin();
    const onVoice = (e: Event) => {
      const d = (e as CustomEvent).detail;
      setVoice(d.on);
    };
    addEventListener('epoch:voice', onVoice);
    return () => {
      removeEventListener('epoch:voice', onVoice);
      setGuide(null);
      g.destroy();
    };
  }, [epochOn]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    setOpen(false);
    const g = getGuide();
    if (g) g.refresh();
  }, [path]);

  useEffect(() => {
    const g = getGuide();
    if (g) g.menuOpen = open;
    document.documentElement.toggleAttribute('data-menu-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    addEventListener('keydown', esc);
    return () => {
      document.body.style.overflow = '';
      removeEventListener('keydown', esc);
    };
  }, [open]);

  const isActive = (href: string) => (href === '/' ? path === '/' : path.startsWith(href));

  return (
    <>
      <header
        data-hold
        className={`fixed inset-x-0 top-0 z-[65] transition-[background-color,border-color,backdrop-filter] duration-200 ${
          scrolled || open
            ? 'border-b border-black/[.08] bg-[#fafaf8]/90 backdrop-blur-md'
            : 'border-b border-transparent bg-transparent'
        }`}
      >
        <div className="wrap flex h-14 items-center justify-between gap-4">
          <Link href="/" className="inline-flex items-center gap-2.5 text-[.9375rem] font-semibold tracking-tight text-ink">
            <img src={me.photo} alt="" width={24} height={24} className="size-6 rounded-full object-cover ring-1 ring-black/10" />
            <span>{me.name}</span>
          </Link>

          <nav className="hidden items-center gap-6 md:flex" aria-label="Primary">
            {navLinks.map(([href, label]) => (
              <Link
                key={href}
                href={href}
                aria-current={isActive(href) ? 'page' : undefined}
                className="text-[.875rem] text-muted transition-colors hover:text-ink aria-[current=page]:font-medium aria-[current=page]:text-ink"
              >
                {label}
              </Link>
            ))}
            <a
              href={me.resume}
              target="_blank"
              rel="noopener"
              className="rounded-full border border-black/[.12] bg-white px-3 py-1 text-[.8125rem] font-medium text-ink transition-colors hover:border-black/35"
            >
              CV ↗
            </a>
          </nav>

          <div className="flex items-center gap-2 md:hidden">
            <a
              href={me.resume}
              target="_blank"
              rel="noopener"
              className="rounded-full border border-black/[.12] bg-white px-2.5 py-1 text-[.75rem] font-medium text-ink"
            >
              CV ↗
            </a>
            <button
              type="button"
              className="grid size-9 place-items-center rounded-full border border-black/[.1] bg-white"
              aria-expanded={open}
              aria-controls="menu"
              aria-label="Toggle menu"
              onClick={() => setOpen((v) => !v)}
            >
              <span className="relative block h-[7px] w-[16px]">
                <span className="absolute inset-x-0 top-0 h-[1.5px] rounded bg-ink transition-transform duration-200" style={open ? { transform: 'translateY(2.75px) rotate(45deg)' } : undefined} />
                <span className="absolute inset-x-0 bottom-0 h-[1.5px] rounded bg-ink transition-transform duration-200" style={open ? { transform: 'translateY(-2.75px) rotate(-45deg)' } : undefined} />
              </span>
            </button>
          </div>
        </div>
      </header>

      <div id="menu" className="fixed inset-0 z-[62] bg-ink/15 md:hidden" hidden={!open} onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
        <div className="absolute inset-x-3 top-16 rounded-[1.25rem] border border-black/[.08] bg-[#fafaf8] p-6 shadow-[0_24px_60px_-20px_rgb(0_0_0/.28)]">
          <nav aria-label="Mobile menu">
            <ul className="divide-y divide-black/[.06]">
              {allPages.map(([h, t]) => (
                <li key={h}>
                  <Link
                    href={h}
                    aria-current={isActive(h) ? 'page' : undefined}
                    onClick={() => setOpen(false)}
                    className="block py-3 text-[1.0625rem] text-muted transition-colors hover:text-ink aria-[current=page]:font-medium aria-[current=page]:text-ink"
                  >
                    {t}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[.875rem] text-muted">
              {me.links.map((l) => (
                <a key={l.href} href={l.href} target="_blank" rel="noopener" className="hover:text-ink">
                  {l.label} ↗
                </a>
              ))}
            </div>
          </nav>
        </div>
      </div>

      {epochOn && (
        <>
          <div className="epoch-home">
            <div ref={bot} className="epoch" hidden>
              <button type="button" aria-label="Epoch, the optional site guide. Tap for a new outfit." />
              <canvas width={280} height={280} aria-hidden="true" />
            </div>
          </div>
          <div className="fixed right-4 bottom-4 z-[66] flex items-center gap-1.5 rounded-full border border-black/10 bg-white/95 p-1 text-[.75rem] shadow-lg backdrop-blur">
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-ink hover:bg-chip"
              onClick={() => {
                const next = !voice;
                setVoice(next);
                getGuide()?.setVoice(next);
                if (next) getGuide()?.greet();
              }}
            >
              <Speaker on={voice} />
              <span>{voice ? 'Mute' : 'Voice'}</span>
            </button>
            <button
              type="button"
              className="rounded-full px-2.5 py-1 text-muted hover:bg-chip hover:text-ink"
              onClick={() => setEpochOn(false)}
              aria-label="Close interactive mode"
            >
              Exit
            </button>
          </div>
        </>
      )}
    </>
  );
}

export const Speaker = ({ on }: { on?: boolean }) => (
  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 6v4h2.4L8 13V3L4.4 6z" fill="currentColor" />
    {on ? <path d="M10.6 5.7a3.3 3.3 0 0 1 0 4.6M12.6 3.7a6 6 0 0 1 0 8.6" /> : <path d="m11 6 4 4m0-4-4 4" />}
  </svg>
);
