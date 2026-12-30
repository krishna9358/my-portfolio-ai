'use client';
import { useEffect, useRef, useState } from 'react';
import { terminal, lines } from '@/content/site';
import { addMetal } from '@/lib/metal';
import { whenGuide, type Guide } from '@/lib/guide';
import { sfx } from '@/lib/sfx';
import { Speaker } from './Shell';

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
/** The front door: a chrome terminal that types a command, then melts into Epoch. */
export default function Intro() {
  const root = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null), stageSay = useRef<HTMLParagraphElement>(null), ribSay = useRef<HTMLParagraphElement>(null);
  const [voice, setVoice] = useState(true); const go = useRef<() => void>(() => {}); const skip = useRef<() => void>(() => {});

  useEffect(() => {
    const d = document.documentElement; let dead = false, over = false, early = false, g: Guide | null = null; skip.current = () => { early = true; }; // tapped before Epoch is ready
    const finish = () => { if (over) return; over = true; g?.hush(); d.classList.remove('intro-on', 'show-ribbon', 'show-me'); window.__lenis?.start(); stageSay.current?.classList.remove('on'); ribSay.current?.classList.remove('on'); g?.begin(); m?.remove(); removeEventListener('keydown', key); };
    let m: ReturnType<typeof addMetal> | null = null;
    const key = (e: KeyboardEvent) => { if (e.key === 'Enter') { e.preventDefault(); go.current(); } if (e.key === 'Escape') skip.current(); };
    whenGuide().then(async (guide) => {
      if (dead) return; g = guide; setVoice(guide.voice);
      if (!d.classList.contains('intro-on')) { guide.begin(); return; }
      scrollTo(0, 0); window.__lenis?.stop(); skip.current = finish; if (early) { finish(); return; }
      const s = { hw: 0.36, hh: 0.36, r: 0.07, wobble: 0.55, rep: 1.7, speed: 1.1, dark: 1 }; m = addMetal(cv.current!, s, 3.1); const shape = m.shape;
      cv.current!.animate([{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 900, easing: 'cubic-bezier(.16,1,.3,1)' });
      const q = <T extends Element>(k: string) => root.current!.querySelector<HTMLElement>(k)! as unknown as T & HTMLElement;
      const typed = q('[data-typed]'), bar = q('.runbar'), term = q('.term');
      const run = new Promise<void>((r) => { go.current = () => { go.current = () => {}; r(); }; }); addEventListener('keydown', key);
      let ran = false; run.then(() => { ran = true; });
      await wait(550); for (const c of terminal.cmd) { if (dead || over) return; if (ran) break; typed.textContent += c; sfx.key(); await wait(38 + Math.random() * 40); }
      typed.textContent = terminal.cmd; bar.classList.add('on'); await run; if (dead || over) return;
      bar.classList.remove('on'); sfx.run(); let step = 0; q('.caret').style.display = 'none';
      for (const li of term.querySelectorAll('li')) { if (dead || over) return; li.classList.add('on'); if (li.dataset.fast) sfx.key(); else sfx.note(step++); await wait(li.dataset.fast ? 90 : 190); }
      await wait(650); if (dead || over) return; term.style.opacity = '0'; q('[data-foot]').style.opacity = '0';
      // the window draws itself in to the size and shape of a head
      sfx.whoosh(); const from = { ...shape }, W = root.current!.querySelector('.intro-stage')!.getBoundingClientRect(); const size = Math.min(innerWidth * 0.34, 208); const k = size / W.width / 2;
      const to = { hw: k * 1.0, hh: k * 0.92, r: k * 0.72, wobble: 0.15, rep: 2.4 }; const t0 = performance.now();
      await new Promise<void>((r) => { const f = (n: number) => { const x = Math.min(1, (n - t0) / 950), e = 1 - Math.pow(1 - x, 4), b = Math.sin(x * Math.PI) * 0.7; shape.hw = from.hw + (to.hw - from.hw) * e; shape.hh = from.hh + (to.hh - from.hh) * e; shape.r = from.r + (to.r - from.r) * e; shape.wobble = from.wobble + (to.wobble - from.wobble) * e + b; shape.rep = from.rep + (to.rep - from.rep) * e; shape.dark = 1 - Math.min(1, x * 3); x < 1 && !dead ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); });
      if (dead || over) return;
      const c = { x: W.left + W.width / 2, y: W.top + W.height / 2 }; let place = 'born';
      const small = innerWidth < 640; const rib = document.querySelector('.ribbon')!;
      guide.stage = () => { if (place === 'ribbon') { const r = rib.getBoundingClientRect(); const s2 = small ? 116 : 158; return small ? { key: 'ribbon', x: innerWidth - s2 * 0.5 - 4, y: r.bottom + s2 * 0.5 + 4, s: s2 } : { key: 'ribbon', x: innerWidth - 53 - s2 * 0.48, y: innerHeight / 2, s: s2 }; } return { key: 'born', ...c, s: size * 1.62 }; };
      const el = document.querySelector<HTMLElement>('.epoch')!; el.style.zIndex = '90'; el.style.opacity = '0'; guide.show(); await wait(90);
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 340 }); el.style.opacity = '1'; cv.current!.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, fill: 'forwards' });
      const alive = () => !dead && !over; sfx.pop(); guide.head.express('surprised', 1300); guide.head.hop(3); guide.head.wave();
      try {
        await wait(600); if (!alive()) return; guide.head.lookToward(-0.9, 0, 380); await wait(380); guide.head.lookToward(0.9, 0, 380); await wait(420); if (!alive()) return;
        if (!(await guide.say(lines.born, stageSay.current)) || !alive()) return; d.classList.add('show-ribbon'); guide.head.lookToward(1, 0, 800); await wait(650); if (!alive()) return;
        stageSay.current!.classList.remove('on'); place = 'ribbon'; await wait(850); if (!alive()) return;
        const r = ribSay.current!; if (small) { r.style.right = '7.2rem'; r.style.top = `${rib.getBoundingClientRect().bottom + 56}px`; } else { r.style.right = `${53 + 136}px`; r.style.top = '50%'; }
        if (!(await guide.say(lines.ribbon, r)) || !alive()) return; await wait(450); r.classList.remove('on'); place = 'born'; await wait(800); if (!alive()) return;
        // "that's Krishna": the photo and the hello arrive where they will stay, and Epoch keeps his eyes on them
        const me = document.querySelector('[data-me] img')!.getBoundingClientRect(), aim = (v: number) => Math.max(-1, Math.min(1, v / 320));
        guide.head.lookToward(aim(me.left + me.width / 2 - c.x), aim(me.top + me.height / 2 - c.y), 12000); setTimeout(() => { if (alive()) { d.classList.add('show-me'); sfx.pop(); } }, 350);
        if (!(await guide.say(lines.present, stageSay.current)) || !alive()) return; await wait(700); finish();
      } finally { guide.head.lookToward(0, 0, 200); el.style.zIndex = ''; }
    });
    return () => { dead = true; m?.remove(); removeEventListener('keydown', key); };
  }, []);
  const pick = (on: boolean) => { setVoice(on); whenGuide().then((g) => g.setVoice(on)); };
  return (
    <>
      <div className="intro" ref={root} role="dialog" aria-label="Intro">
        <div className="intro-stage">
          <canvas ref={cv} aria-hidden="true" />
          <div className="term font-mono">
            <div className="mb-3 flex gap-2" aria-hidden="true">{[0, 1, 2].map((i) => <i key={i} className="size-2 rounded-full bg-white/45" />)}</div>
            <p className="opacity-60">{terminal.prompt}</p><p className="mt-1 opacity-60">{terminal.hint}</p>
            <p><span className="opacity-50">~ $ </span><span data-typed /><span className="caret" /></p>
            <ol>{terminal.out.map(([k, v], i) => <li key={i} data-fast={k ? undefined : '1'}>{k ? <>✔ <b>{k}</b>{v}</> : <span className="opacity-60">{v}</span>}</li>)}</ol>
          </div>
          <div className="runbar"><span className="text-muted"><span className="hidden pointer-fine:inline">Press <kbd className="rounded-md bg-chip px-2 py-1 font-mono text-ink">return ⏎</kbd> to run</span><span className="pointer-fine:hidden">Tap to run</span></span><button type="button" data-run className="rounded-[.6rem] bg-ink px-4 py-2 text-white transition-[scale] active:scale-95" onClick={() => go.current()}>Run ⏎</button></div>
        </div>
        <div data-foot className="absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-0.5 rounded-full border border-black/5 bg-white p-1 text-[.8125rem] shadow-[0_8px_24px_-12px_rgb(0_0_0/.18)] transition-opacity" role="group" aria-label="Sound">
          <span className="flex items-center gap-1.5 pr-2 pl-2.5 text-muted"><Speaker on={voice} />Sound</span>
          {[true, false].map((v) => <button key={String(v)} type="button" aria-pressed={voice === v} onClick={() => pick(v)} className="rounded-full px-3.5 py-1.5 text-muted transition-colors aria-pressed:bg-ink aria-pressed:text-white">{v ? 'On' : 'Off'}</button>)}
        </div>
        <button type="button" data-skip className="absolute right-6 bottom-8 text-[.8125rem] text-muted hover:underline max-sm:bottom-20" onClick={() => skip.current()}>Skip intro</button>
      </div>
      <p ref={stageSay} className="stage-say say" aria-live="polite" /><p ref={ribSay} className="ribbon-say say" aria-live="polite" />
    </>
  );
}
