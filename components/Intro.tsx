'use client';
import { useEffect, useRef, useState } from 'react';
import { terminal, lines } from '@/content/site';
import { addMetal } from '@/lib/metal';
import { whenGuide, type Guide } from '@/lib/guide';
import { sfx } from '@/lib/sfx';
import { Speaker } from './Shell';

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Opt-in front-door terminal intro (runs only with ?intro=1 or epoch:intro event). */
export default function Intro() {
  const root = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const stageSay = useRef<HTMLParagraphElement>(null);
  const ribSay = useRef<HTMLParagraphElement>(null);
  const [voice, setVoice] = useState(true);
  const go = useRef<() => void>(() => {});
  const skip = useRef<() => void>(() => {});

  useEffect(() => {
    const d = document.documentElement;
    if (!d.classList.contains('intro-on')) return;
    let dead = false, over = false, early = false, g: Guide | null = null;
    skip.current = () => { early = true; };
    const finish = () => {
      if (over) return;
      over = true;
      g?.hush();
      d.classList.remove('intro-on', 'show-ribbon', 'show-me');
      stageSay.current?.classList.remove('on');
      ribSay.current?.classList.remove('on');
      g?.begin();
      m?.remove();
      removeEventListener('keydown', key);
    };
    let m: ReturnType<typeof addMetal> | null = null;
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Enter') { e.preventDefault(); go.current(); }
      if (e.key === 'Escape') skip.current();
    };
    whenGuide().then(async (guide) => {
      if (dead) return;
      g = guide;
      setVoice(guide.voice);
      skip.current = finish;
      if (early) { finish(); return; }
      const s = { hw: 0.36, hh: 0.36, r: 0.07, wobble: 0.55, rep: 1.7, speed: 1.1, dark: 1 };
      m = addMetal(cv.current!, s, 3.1);
      const q = <T extends Element>(k: string) => root.current!.querySelector<HTMLElement>(k)! as unknown as T & HTMLElement;
      const typed = q('[data-typed]'), bar = q('.runbar'), term = q('.term');
      const run = new Promise<void>((r) => { go.current = () => { go.current = () => {}; r(); }; });
      addEventListener('keydown', key);
      let ran = false;
      run.then(() => { ran = true; });
      await wait(450);
      for (const c of terminal.cmd) { if (dead || over) return; if (ran) break; typed.textContent += c; sfx.key(); await wait(34 + Math.random() * 32); }
      typed.textContent = terminal.cmd;
      bar.classList.add('on');
      await run;
      if (dead || over) return;
      bar.classList.remove('on');
      sfx.run();
      let step = 0;
      q('.caret').style.display = 'none';
      for (const li of term.querySelectorAll('li')) { if (dead || over) return; li.classList.add('on'); if (li.dataset.fast) sfx.key(); else sfx.note(step++); await wait(li.dataset.fast ? 80 : 160); }
      await wait(550);
      if (dead || over) return;
      await guide.say(lines.born, stageSay.current);
      finish();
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
            <p className="opacity-60">{terminal.prompt}</p>
            <p className="mt-1 opacity-60">{terminal.hint}</p>
            <p><span className="opacity-50">~ $ </span><span data-typed /><span className="caret" /></p>
            <ol>{terminal.out.map(([k, v], i) => <li key={i} data-fast={k ? undefined : '1'}>{k ? <>✔ <b>{k}</b>{v}</> : <span className="opacity-60">{v}</span>}</li>)}</ol>
          </div>
          <div className="runbar">
            <span className="text-muted">Press <kbd className="rounded-md bg-chip px-2 py-1 font-mono text-ink">return ⏎</kbd> to run</span>
            <button type="button" data-run className="rounded-[.6rem] bg-ink px-4 py-2 text-white" onClick={() => go.current()}>Run ⏎</button>
          </div>
        </div>
        <div data-foot className="absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-0.5 rounded-full border border-black/5 bg-white p-1 text-[.8125rem] shadow-[0_8px_24px_-12px_rgb(0_0_0/.18)]" role="group" aria-label="Sound">
          <span className="flex items-center gap-1.5 pr-2 pl-2.5 text-muted"><Speaker on={voice} />Sound</span>
          {[true, false].map((v) => <button key={String(v)} type="button" aria-pressed={voice === v} onClick={() => pick(v)} className="rounded-full px-3.5 py-1.5 text-muted aria-pressed:bg-ink aria-pressed:text-white">{v ? 'On' : 'Off'}</button>)}
        </div>
        <button type="button" data-skip className="absolute right-6 bottom-8 text-[.8125rem] text-muted hover:underline max-sm:bottom-20" onClick={() => skip.current()}>Skip intro</button>
      </div>
      <p ref={stageSay} className="stage-say say" aria-live="polite" />
      <p ref={ribSay} className="ribbon-say say" aria-live="polite" />
    </>
  );
}
