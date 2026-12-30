import type { Metadata } from 'next';
import Link from 'next/link';
import { cases, type Block, type Case } from '@/content/cases';
import { me, projects } from '@/content/site';
import { Demo } from './Demos';
import { Footer } from './Sections';
import { Count, Seat, Words } from './ui';

const B = ({ b }: { b: Block }) => {
  if (typeof b === 'string') return <p className="text-ink/90">{b}</p>;
  if ('list' in b) return <ul className="case-list">{b.list.map((t) => <li key={t}>{t}</li>)}</ul>;
  if ('code' in b) return <figure><pre tabIndex={0} className="case-code"><code>{b.code}</code></pre>{b.cap && <figcaption>{b.cap}</figcaption>}</figure>;
  if ('flow' in b) return <figure><ol className="flow">{b.flow.map(([t, n], i) => <li key={t} style={{ '--i': i } as React.CSSProperties}><b>{t}</b>{n && <small>{n}</small>}</li>)}</ol>{b.cap && <figcaption>{b.cap}</figcaption>}</figure>;
  if ('table' in b) { const [h, ...rows] = b.table; return <figure><table className="case-table"><thead><tr>{h.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead><tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody></table>{b.cap && <figcaption>{b.cap}</figcaption>}</figure>; }
  if ('funnel' in b) { const top = Math.log10(b.funnel[0][1]); return <figure><div className="grid gap-3">{b.funnel.map(([t, v, s], i) => <div key={t} className="demo-bar"><span>{t}</span><i><b className="grow-in" style={{ width: `${(Math.log10(v) / top) * 100}%`, background: ['#9aa3d8', '#6d3bf5', '#0f6841'][i % 3] }} /></i><span className="tabular-nums">{s}</span></div>)}</div>{b.cap && <figcaption>{b.cap}</figcaption>}</figure>; }
  if ('bars' in b) { return <figure><div className="grid gap-3">{b.bars.map(([t, pct, s, hi]) => <div key={t} className="demo-bar"><span>{t}</span><i><b className="grow-in" style={{ width: `${pct}%`, background: hi ? 'var(--color-flag)' : 'var(--color-ink)' }} /></i><span className="tabular-nums">{s}</span></div>)}</div>{b.cap && <figcaption>{b.cap}</figcaption>}</figure>; }
  if ('figure' in b) { return <figure><img src={b.figure.src} alt={b.figure.alt} loading="lazy" className="w-full rounded-[1.25rem] border border-black/[.08] bg-white" />{b.figure.cap && <figcaption>{b.figure.cap}</figcaption>}</figure>; }
  return <Demo id={b.demo} />;
};

export const caseMeta = (c: Case): Metadata => {
  const url = `/${c.area}/${c.slug}/`;
  return {
    title: `${c.title} — ${me.name}`,
    description: c.line,
    alternates: { canonical: url },
    openGraph: { url, title: `${c.title} — ${me.name}`, description: c.line, images: ['/og.jpg'] },
  };
};

export default function CaseStudy({ c }: { c: Case }) {
  const all = cases.filter((x) => x.area === c.area);
  const i = all.indexOf(c);
  const prev = all[(i - 1 + all.length) % all.length];
  const next = all[(i + 1) % all.length];
  const base = `/${c.area}/`;
  const icon = projects.find((p) => p.slug === c.slug)?.icon ?? (c.slug === 'amazon' ? '/icons/amazon-loop.svg' : undefined);
  return (
    <>
      <main className="wrap pt-24 pb-16 sm:pt-28">
        <div className="flex items-center justify-between text-[.875rem] text-muted">
          <Link href={base} className="transition-colors hover:text-ink">← {c.area === 'work' ? 'Work' : 'Projects'}</Link>
          <span className="font-mono text-[.75rem] tabular-nums">{String(i + 1).padStart(2, '0')} / {String(all.length).padStart(2, '0')}</span>
        </div>
        <Seat id="case" kind="" className="mt-6 mb-4" />
        <header className="mt-8 grid items-end gap-x-12 gap-y-8 lg:grid-cols-[1fr_22rem]">
          <div>
            {icon && <img src={icon} alt="" width={64} height={64} className="mb-6 size-16 rounded-[1.1rem] ring-1 ring-black/[.06]" />}
            <h1 className="text-[1.875rem] font-semibold leading-tight tracking-[-.03em] text-balance sm:text-[2.375rem]"><Words text={c.title} /></h1>
            <p className="mt-3 max-w-[40ch] text-[1.125rem] text-pretty text-muted sm:text-[1.25rem]">{c.line}</p>
            {c.links && (
              <p className="mt-6 flex flex-wrap gap-2">
                {c.links.map((l) => (
                  <a key={l.href} href={l.href} target="_blank" rel="noopener" className="quietbtn">{l.label} ↗</a>
                ))}
              </p>
            )}
          </div>
          <dl className="grid grid-cols-[6.5rem_1fr] gap-x-6 gap-y-2 rounded-[1.25rem] border border-black/[.08] bg-white p-5 text-[.875rem]">
            {c.meta.map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="text-muted">{k}</dt>
                <dd className="text-ink">{v}</dd>
              </div>
            ))}
          </dl>
        </header>

        {c.numbers && (
          <dl className="numbers mt-12 border border-black/[.08] bg-white">
            {c.numbers.map(([k, v]) => (
              <div key={k}>
                <dd className="font-semibold"><Count v={v} /></dd>
                <dt>{k}</dt>
              </div>
            ))}
          </dl>
        )}

        <div className="mt-12">
          {c.sections.map(([h, bs]) => (
            <section key={h} className="case-row">
              <h2 className="text-[1rem] font-medium">{h}</h2>
              <div className="case-body">{bs.map((b, k) => <B key={k} b={b} />)}</div>
            </section>
          ))}
          {c.credit && (
            <section className="case-row">
              <h2 className="text-[1rem] font-medium">Credit</h2>
              <div className="case-body"><p className="text-muted">{c.credit}</p></div>
            </section>
          )}
        </div>

        {all.length > 1 && (
          <nav className="mt-16 grid gap-3 sm:grid-cols-2" aria-label="More case studies">
            {[[prev, '← Previous', ''], [next, 'Next →', 'sm:text-right']].filter(([x], k) => k || x !== next).map(([x, t, cl]) => (
              <Link key={t as string} href={`${base}${(x as Case).slug}/`} className={`nextcard border border-black/[.08] bg-white ${cl}`}>
                <small>{t as string}</small>
                <span className="font-medium">{(x as Case).title}</span>
              </Link>
            ))}
          </nav>
        )}
      </main>
      <Footer />
    </>
  );
}
