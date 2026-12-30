import type { Metadata } from 'next';
import { cases, type Block, type Case } from '@/content/cases';
import { me, projects } from '@/content/site';
import { Demo } from './Demos';
import { Footer } from './Sections';
import { Count, Rise, Seat, Words } from './ui';

const B = ({ b }: { b: Block }) => {
  if (typeof b === 'string') { const m = b.match(/^([^.?!]{6,64}[.?!]) (.+)$/s); return <p>{m && b.length > 90 ? <><span>{m[1]}</span> <span className="text-muted">{m[2]}</span></> : <span className="text-muted">{b}</span>}</p>; }
  if ('list' in b) return <ul className="case-list">{b.list.map((t) => <li key={t}>{t}</li>)}</ul>;
  if ('code' in b) return <figure><pre tabIndex={0} className="case-code"><code>{b.code}</code></pre>{b.cap && <figcaption>{b.cap}</figcaption>}</figure>;
  if ('flow' in b) return <figure><ol className="flow">{b.flow.map(([t, n], i) => <li key={t} style={{ '--i': i } as React.CSSProperties}><b>{t}</b>{n && <small>{n}</small>}</li>)}</ol>{b.cap && <figcaption>{b.cap}</figcaption>}</figure>;
  if ('table' in b) { const [h, ...rows] = b.table; return <figure><table className="case-table"><thead><tr>{h.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead><tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody></table>{b.cap && <figcaption>{b.cap}</figcaption>}</figure>; }
  if ('funnel' in b) { const top = Math.log10(b.funnel[0][1]); return <figure><div className="grid gap-3">{b.funnel.map(([t, v, s], i) => <div key={t} className="demo-bar"><span>{t}</span><i><b className="grow-in" style={{ width: `${(Math.log10(v) / top) * 100}%`, background: ['#d5d0ea', '#6d3bf5', '#16a37b'][i % 3] }} /></i><span className="tabular-nums">{s}</span></div>)}</div>{b.cap && <figcaption>{b.cap}</figcaption>}</figure>; }
  if ('bars' in b) { return <figure><div className="grid gap-3">{b.bars.map(([t, pct, s, hi]) => <div key={t} className="demo-bar"><span>{t}</span><i><b className="grow-in" style={{ width: `${pct}%`, background: hi ? 'var(--color-flag)' : 'var(--color-ink)' }} /></i><span className="tabular-nums">{s}</span></div>)}</div>{b.cap && <figcaption>{b.cap}</figcaption>}</figure>; }
  if ('figure' in b) { return <figure><img src={b.figure.src} alt={b.figure.alt} loading="lazy" className="w-full rounded-[1.25rem] border border-black/[.06] bg-wash" />{b.figure.cap && <figcaption>{b.figure.cap}</figcaption>}</figure>; }
  return <Demo id={b.demo} />;
};
export const caseMeta = (c: Case): Metadata => ({ title: `${c.title} — ${me.name}`, description: c.line, openGraph: { title: c.title, description: c.line, images: ['/og.jpg'] } });

export default function CaseStudy({ c }: { c: Case }) {
  const all = cases.filter((x) => x.area === c.area), i = all.indexOf(c), prev = all[(i - 1 + all.length) % all.length], next = all[(i + 1) % all.length], base = `/${c.area}/`;
  const icon = projects.find((p) => p.slug === c.slug)?.icon ?? (c.slug === 'amazon' ? '/icons/amazon-loop.svg' : undefined);
  return (
    <><main className="wrap pt-24 sm:pt-28">
      <div className="flex items-center justify-between text-muted"><a href={base} className="transition-colors hover:text-ink">← {c.area === 'work' ? 'Work' : 'Pet projects'}</a><span className="tabular-nums max-sm:mr-6">{String(i + 1).padStart(2, '0')} / {String(all.length).padStart(2, '0')}</span></div>
      <Seat id="case" kind="" className="mt-8 mb-8" />
      <header className="grid items-end gap-x-12 gap-y-8 lg:grid-cols-[1fr_22rem]">
        <div>{icon && <img src={icon} alt="" width={64} height={64} className="mb-6 size-16 rounded-[1.1rem]" />}<h1 className="text-[1.75rem] leading-tight tracking-[-.03em] text-balance sm:text-[2.25rem]"><Words text={c.title} /></h1><p className="mt-3 max-w-[34ch] text-[1.125rem] text-pretty text-muted sm:text-[1.25rem]">{c.line}</p>
          {c.links && <p className="mt-6 flex flex-wrap gap-2">{c.links.map((l) => <a key={l.href} href={l.href} target="_blank" rel="noopener" className="quietbtn">{l.label} ↗</a>)}</p>}</div>
        <dl className="grid grid-cols-[6.5rem_1fr] gap-x-6 gap-y-2 text-[.875rem]">{c.meta.map(([k, v]) => <div key={k} className="contents"><dt className="text-muted">{k}</dt><dd>{v}</dd></div>)}</dl>
      </header>
      {c.numbers && <Rise className="mt-14"><dl className="numbers">{c.numbers.map(([k, v]) => <div key={k}><dd><Count v={v} /></dd><dt>{k}</dt></div>)}</dl></Rise>}
      <div className="mt-14">{c.sections.map(([h, bs]) => <section key={h} className="case-row"><h2>{h}</h2><Rise className="case-body">{bs.map((b, k) => <B key={k} b={b} />)}</Rise></section>)}
        {c.credit && <section className="case-row"><h2>Credit</h2><div className="case-body"><p className="text-muted">{c.credit}</p></div></section>}</div>
      {all.length > 1 && <nav className="mt-16 grid gap-3 sm:grid-cols-2" aria-label="More case studies">{[[prev, '← Previous', ''], [next, 'Next →', 'sm:text-right']].filter(([x], k) => k || x !== next).map(([x, t, cl]) => <a key={t as string} href={`${base}${(x as Case).slug}/`} className={`nextcard ${cl}`}><small>{t as string}</small><span>{(x as Case).title}</span></a>)}</nav>}
    </main><Footer /></>
  );
}
