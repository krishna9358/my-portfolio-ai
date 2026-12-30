'use client';
import { useEffect, useRef } from 'react';
import { sfx } from '@/lib/sfx';
/** The article as he wrote it, with its one working example switched on. */
export default function Post({ html, toc }: { html: string; toc: [string, string][] }) {
  const root = useRef<HTMLDivElement>(null), nav = useRef<HTMLElement>(null);
  useEffect(() => {
    const r = root.current!, $ = <T extends HTMLElement>(s: string) => r.querySelector<T>(s)!, off: (() => void)[] = [], listen = (el: EventTarget, e: string, f: () => void) => { el.addEventListener(e, f, { passive: true }); off.push(() => el.removeEventListener(e, f)); };
    const demo = $('[data-demo]')?.dataset.demo, pick: Record<string, string> = {};
    const inspect = () => {
      const raw = $<HTMLTextAreaElement>('#raw'), note = $('#jsonnote');
      try {
        const v = JSON.parse(raw.value); $('#roundtrip').textContent = JSON.stringify(v); raw.setAttribute('aria-invalid', 'false');
        note.textContent = typeof v?.id === 'number' && !Number.isSafeInteger(v.id) ? 'This ID is not a safe integer. Compare the last digit with the original.' : typeof v?.id === 'string' ? 'The ID is a string. Its digits are preserved.' : typeof v?.checkedAt === 'string' ? 'The timestamp is a string after parsing.' : `Valid JSON. The parsed value is ${v === null ? 'null' : Array.isArray(v) ? 'an array' : `of type ${typeof v}`}.`;
      } catch { $('#roundtrip').textContent = 'Invalid JSON'; raw.setAttribute('aria-invalid', 'true'); note.textContent = 'Check double quotes, brackets and commas. A trailing comma is invalid.'; }
    };
    const run: Record<string, () => void> = {
      http() { const tag = ({ same: 'v8', stale: 'v7' } as Record<string, string>)[pick.cache], l = ['GET /checks/42 HTTP/1.1', 'Host: monitor.example']; if (tag) l.push(`If-None-Match: "${tag}"`); l.push(''); if (tag === 'v8') l.push('HTTP/1.1 304 Not Modified', 'ETag: "v8"'); else l.push('HTTP/1.1 200 OK', 'ETag: "v8"', '', '{"id":42,"state":"up"}'); $('#wire').textContent = l.join('\n'); },
      access() {
        const { subject, resource, operation } = pick; let s = '403 Forbidden', w = 'This account is not a member of the requested team.';
        if (subject === 'guest') { s = '401 Unauthorized'; w = 'This dashboard requires a signed-in user.'; }
        else if (resource === 'same') { if (operation === 'read' || subject === 'editor') { s = '200 OK'; w = operation === 'read' ? 'Team members can read this dashboard.' : 'An editor on this team can rename its dashboard.'; } else w = 'A viewer can read the dashboard. Renaming it requires an editor role.'; }
        $('#verdict').textContent = s; $('#why').textContent = w; $('#verdict').dataset.ok = String(s.startsWith('200'));
      },
      json() { $<HTMLTextAreaElement>('#raw').value = ({ time: '{"checkedAt":"2026-05-28T10:00:00Z","ms":84}', large: '{"id":9007199254740993}', quoted: '{"id":"9007199254740993"}', broken: '{"ms":84,}' } as Record<string, string>)[pick.example]; inspect(); },
    };
    r.querySelectorAll<HTMLElement>('[data-choice]').forEach((g) => {
      const key = g.dataset.choice!, bs = [...g.querySelectorAll<HTMLButtonElement>('button')]; pick[key] = bs.find((b) => b.getAttribute('aria-pressed') === 'true')!.dataset.value!;
      bs.forEach((b) => listen(b, 'click', () => { sfx.tick(); pick[key] = b.dataset.value!; bs.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); run[demo!]?.(); }));
    });
    if (demo === 'json') listen($('#raw'), 'input', inspect);
    if (demo === 'tokens') {
      const names = ['README', 'license', 'bug', 'banana'], score = [3, 2, 1, -1], range = $<HTMLInputElement>('#temperature'); let n = 0;
      const dist = () => { const w = score.map((v) => Math.exp((v - 3) / Number(range.value))), t = w.reduce((a, b) => a + b); return w.map((x) => x / t); };
      $('#chances').replaceChildren(...names.map((t) => { const d = document.createElement('div'); d.className = 'demo-bar'; d.innerHTML = '<span></span><i><b></b></i><span></span>'; d.firstElementChild!.textContent = t; return d; }));
      const show = () => { $('#temp').textContent = Number(range.value).toFixed(1); dist().forEach((p, i) => { const row = $('#chances').children[i]; row.querySelector('b')!.style.width = `${100 * p}%`; row.lastElementChild!.textContent = p < 0.0005 ? '<0.1%' : `${(100 * p).toFixed(1)}%`; }); };
      listen(range, 'input', show); show();
      listen($('#sample'), 'click', () => { let d = Math.random(), i = 0; const p = dist(); while (i < 3 && d >= p[i]) d -= p[i++]; sfx.tick(); $('#completion').textContent = names[i]; $('#result').textContent = `Draw ${++n} · ${names[i]}`; });
    } else run[demo!]?.();
    const secs = [...r.querySelectorAll<HTMLElement>('section[id]')], links = [...nav.current!.querySelectorAll('a')];
    const here = () => { let k = 0; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * 0.35) k = i; }); links.forEach((a, i) => (i === k ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'))); };
    listen(window, 'scroll', here); here(); return () => off.forEach((f) => f());
  }, []);
  return <div className="post"><aside><nav ref={nav} aria-label="In this article"><p>In this article</p>{toc.map(([id, t]) => <a key={id} href={`#${id}`}>{t}</a>)}</nav></aside><div ref={root} className="prose" dangerouslySetInnerHTML={{ __html: html }} /></div>;
}
