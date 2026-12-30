'use client';
import { useState } from 'react';
import Link from 'next/link';
import { projects } from '@/content/site';
import { caseBy } from '@/content/cases';

type Category = 'All' | 'ML Systems' | 'Research' | 'Agents' | 'Full-Stack';

const CATEGORIES: Category[] = ['All', 'ML Systems', 'Research', 'Agents', 'Full-Stack'];

const CATEGORY_MAP: Record<string, Exclude<Category, 'All'>> = {
  cpuinfer: 'ML Systems',
  torchfeather: 'ML Systems',
  'entity-resolution': 'Research',
  freshness: 'Research',
  softmax: 'Agents',
  autochain: 'Agents',
  solbot: 'Agents',
  inspectra: 'Full-Stack',
  'ping-me': 'Full-Stack',
  genos: 'Full-Stack',
};

export default function ProjectGrid({ showAllLink = false }: { showAllLink?: boolean }) {
  const [active, setActive] = useState<Category>('All');
  const visible = active === 'All' ? projects : projects.filter((p) => CATEGORY_MAP[p.slug] === active);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="choice" role="tablist" aria-label="Filter projects by focus area">
          {CATEGORIES.map((cat) => {
            const count = cat === 'All' ? projects.length : projects.filter((p) => CATEGORY_MAP[p.slug] === cat).length;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active === cat}
                aria-pressed={active === cat}
                onClick={() => setActive(cat)}
              >
                {cat} <span className="ml-1 opacity-60 tabular-nums">{count}</span>
              </button>
            );
          })}
        </div>
        {showAllLink && (
          <Link href="/projects/" className="text-[.875rem] text-muted transition-colors hover:text-ink">
            All projects &amp; open source →
          </Link>
        )}
      </div>

      <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((p) => {
          const c = caseBy(p.slug);
          const metric = c.numbers?.[0];
          const group = CATEGORY_MAP[p.slug];
          return (
            <li key={p.slug} className="group flex flex-col rounded-[1.25rem] border border-black/[.08] bg-white p-5 transition-[border-color,box-shadow] duration-200 hover:border-black/25 hover:shadow-[0_12px_32px_-20px_rgb(0_0_0/.25)]">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img src={p.icon} alt="" width={40} height={40} className="size-10 flex-none rounded-[.7rem] ring-1 ring-black/[.06]" />
                  <div>
                    <h3 className="text-[1.0625rem] font-semibold leading-tight tracking-[-.02em] text-ink">
                      <Link href={`/projects/${p.slug}/`} className="hover:underline">
                        {p.title}
                      </Link>
                    </h3>
                    <p className="text-[.75rem] text-muted">{group} · {p.year}</p>
                  </div>
                </div>
                {metric && (
                  <span className="rounded-full bg-wash px-2.5 py-1 text-right text-[.75rem] font-medium whitespace-nowrap text-ink tabular-nums" title={metric[0]}>
                    {metric[1]}
                  </span>
                )}
              </div>

              <p className="mt-3.5 text-[.9375rem] leading-relaxed text-muted">{p.summary}</p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {p.tech.slice(0, 4).map((t) => (
                  <span key={t} className="rounded-full bg-wash px-2 py-0.5 font-mono text-[.7rem] text-muted">
                    {t}
                  </span>
                ))}
              </div>

              <div className="mt-auto flex items-center justify-between gap-3 border-t border-black/[.06] pt-4 text-[.8125rem] mt-5">
                <Link href={`/projects/${p.slug}/`} className="font-medium text-ink transition-colors hover:text-flag">
                  Case study →
                </Link>
                <div className="flex items-center gap-3 text-muted">
                  {p.repo && (
                    <a href={p.repo} target="_blank" rel="noopener" className="hover:text-ink">
                      Code ↗
                    </a>
                  )}
                  {p.live && (
                    <a href={p.live} target="_blank" rel="noopener" className="hover:text-ink">
                      Live ↗
                    </a>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
