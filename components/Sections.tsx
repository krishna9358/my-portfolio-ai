'use client';
import Link from 'next/link';
import logos from '@/content/logos.json';
import { about, closing, jobs, me, papers } from '@/content/site';
import { caseBy } from '@/content/cases';
import data from '@/content/posts.json';
import Lab from './Lab';
import ProjectGrid from './ProjectGrid';
import { MetalButton, Pill, ResumeButton } from './ui';

const L = logos as Record<string, { path: string }>;

/** Section 1: Experience — Amazon & MrMed side-by-side, no carousel. */
export const ExperienceSection = () => {
  const workJobs = jobs.filter((j) => j.slug !== 'papers');
  const flows: Record<string, [string, string][]> = {
    amazon: [
      ['Analyse', 'VLM facts'],
      ['Generate', 'Diffusion'],
      ['Verify', 'Gate (56%)'],
      ['Exit / Refine', 'Bounded'],
    ],
    mrmed: [
      ['Query', 'FastAPI'],
      ['Cache', 'Redis'],
      ['Retrieve', 'Bedrock KB'],
      ['Route', 'Haiku / Sonnet'],
    ],
  };

  return (
    <section id="experience" className="wrap border-t border-black/[.08] py-16 sm:py-20 scroll-mt-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Pill n="01">Experience</Pill>
          <h2 className="mt-3 text-[clamp(1.5rem,2.6vw,2rem)] font-semibold tracking-[-.03em]">
            Production ML &amp; software engineering
          </h2>
        </div>
        <Link href="/work/" className="text-[.875rem] text-muted transition-colors hover:text-ink">
          View all work →
        </Link>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        {workJobs.map((j) => {
          const c = caseBy(j.slug);
          return (
            <article
              key={j.slug}
              className="flex flex-col rounded-[1.5rem] border border-black/[.08] bg-white p-6 sm:p-8"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-[1.375rem] font-semibold tracking-[-.03em] text-ink">{j.title}</h3>
                <span className="font-mono text-[.75rem] text-muted">{j.meta.split('·')[1]?.trim()}</span>
              </div>
              <p className="mt-1 text-[.875rem] text-muted">{j.meta.split('·')[0]?.trim()}</p>
              <p className="mt-4 text-[.9375rem] leading-relaxed text-ink/90">{j.text}</p>

              {/* Compact architecture strip */}
              <ol className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label={`${j.title} architecture flow`}>
                {flows[j.slug]?.map(([step, note], idx) => (
                  <li key={step} className="rounded-xl bg-wash px-3 py-2.5">
                    <span className="block font-mono text-[.6875rem] text-muted">0{idx + 1}</span>
                    <span className="block text-[.8125rem] font-medium text-ink">{step}</span>
                    <span className="block text-[.75rem] text-muted">{note}</span>
                  </li>
                ))}
              </ol>

              {/* Key metrics */}
              <dl className="mt-6 grid grid-cols-2 gap-3 border-t border-black/[.06] pt-5">
                {c.numbers?.map(([k, v]) => (
                  <div key={k}>
                    <dd className="text-[1.1875rem] font-semibold tracking-[-.03em] text-ink tabular-nums">{v}</dd>
                    <dt className="mt-0.5 text-[.75rem] leading-snug text-muted">{k}</dt>
                  </div>
                ))}
              </dl>

              <div className="mt-auto pt-6">
                <Link
                  href={`/work/${j.slug}/`}
                  className="inline-flex items-center text-[.875rem] font-medium text-flag hover:underline"
                >
                  Read full {j.title} case study →
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};

/** Section 2: Publications & Research + interactive Optimizer Lab (Fig. 1). */
export const ResearchSection = () => (
  <section id="research" className="wrap border-t border-black/[.08] py-16 sm:py-20 scroll-mt-16">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <Pill n="02">Publications &amp; Research</Pill>
        <h2 className="mt-3 text-[clamp(1.5rem,2.6vw,2rem)] font-semibold tracking-[-.03em]">
          Peer-reviewed papers &amp; interactive lab
        </h2>
      </div>
      <Link href="/research/" className="text-[.875rem] text-muted transition-colors hover:text-ink">
        Full research notes &amp; charts →
      </Link>
    </div>

    <ol className="mt-10 divide-y divide-black/[.08] rounded-[1.5rem] border border-black/[.08] bg-white px-6 sm:px-8">
      {papers.map((p) => (
        <li key={p.id} className="grid gap-x-8 gap-y-3 py-6 lg:grid-cols-[12rem_1fr]">
          <div>
            <span className="inline-block rounded-full bg-wash px-2.5 py-1 font-mono text-[.7rem] font-medium text-ink">
              {p.venue}
            </span>
          </div>
          <div>
            <h3 className="text-[1.0625rem] font-semibold leading-snug tracking-[-.02em] text-ink">
              <Link href={`/research/#${p.id}`} className="hover:underline">
                {p.title}
              </Link>
            </h3>
            <p className="mt-1.5 text-[.9375rem] leading-relaxed text-muted">{p.note}</p>
            {p.authors && (
              <p className="mt-2 text-[.8125rem] text-muted">
                {p.authors.split('Krishna Mohan').flatMap((s, i) =>
                  i ? [<strong key={i} className="font-semibold text-ink">Krishna Mohan</strong>, s] : [s],
                )}
              </p>
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              <Link href={`/research/#${p.id}`} className="rounded-full bg-wash px-3 py-1 text-[.75rem] font-medium text-ink hover:bg-chip">
                Summary →
              </Link>
              {p.href && (
                <a href={p.href} target="_blank" rel="noopener" className="rounded-full border border-black/[.12] bg-white px-3 py-1 text-[.75rem] text-ink hover:border-black/35">
                  Paper ↗
                </a>
              )}
              {p.bib && (
                <a href={p.bib} download className="rounded-full border border-black/[.12] bg-white px-3 py-1 text-[.75rem] text-ink hover:border-black/35">
                  BibTeX
                </a>
              )}
              {p.code && (
                <a href={p.code} target="_blank" rel="noopener" className="rounded-full border border-black/[.12] bg-white px-3 py-1 text-[.75rem] text-ink hover:border-black/35">
                  Code ↗
                </a>
              )}
            </div>
          </div>
        </li>
      ))}
    </ol>

    <figure className="mt-10">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-mono text-[.75rem] tracking-[.04em] text-muted uppercase">
          Fig. 1 — Interactive Optimizer Lab
        </p>
        <p className="text-[.8125rem] text-muted">
          Exact analytical gradients across a multimodal surface. Compare GD, Momentum &amp; Adam.
        </p>
      </div>
      <Lab />
    </figure>
  </section>
);

/** Section 3: Selected Systems & Projects — filterable grid. */
export const ProjectsSection = () => (
  <section id="projects" className="wrap border-t border-black/[.08] py-16 sm:py-20 scroll-mt-16">
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <Pill n="03">Selected Systems &amp; Projects</Pill>
        <h2 className="mt-3 text-[clamp(1.5rem,2.6vw,2rem)] font-semibold tracking-[-.03em]">
          Inference, distributed training, agents &amp; infrastructure
        </h2>
      </div>
    </div>
    <ProjectGrid showAllLink />
  </section>
);

/** Section 4: From First Principles — essays + reading list. */
export const WritingSection = () => (
  <section id="writing" className="wrap border-t border-black/[.08] py-16 sm:py-20 scroll-mt-16">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <Pill n="04">From First Principles</Pill>
        <h2 className="mt-3 text-[clamp(1.5rem,2.6vw,2rem)] font-semibold tracking-[-.03em]">
          Technical essays &amp; reading list
        </h2>
      </div>
      <Link href="/first-principles/" className="text-[.875rem] text-muted transition-colors hover:text-ink">
        All essays →
      </Link>
    </div>

    <div className="mt-10 grid gap-8 lg:grid-cols-[1.5fr_1fr]">
      <ul className="grid gap-5 sm:grid-cols-2">
        {data.posts.map((p) => (
          <li key={p.slug}>
            <Link
              href={`/first-principles/${p.slug}/`}
              className="group flex h-full flex-col rounded-[1.25rem] border border-black/[.08] bg-white p-5 transition-colors hover:border-black/25"
            >
              <span className="font-mono text-[.7rem] text-muted">{p.kind} · {p.mins}</span>
              <h3 className="mt-2 text-[1.0625rem] font-semibold leading-snug tracking-[-.02em] text-ink group-hover:text-flag">
                {p.title}
              </h3>
              <p className="mt-2 text-[.875rem] leading-relaxed text-muted">{p.line}</p>
              <span className="mt-auto pt-4 text-[.8125rem] font-medium text-ink">Read essay →</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="rounded-[1.25rem] border border-black/[.08] bg-white p-6">
        <p className="font-mono text-[.75rem] tracking-[.04em] text-muted uppercase">Reading list</p>
        <p className="mt-1 text-[.875rem] text-muted">Papers and essays I keep returning to.</p>
        <ul className="mt-4 divide-y divide-black/[.06]">
          {data.reading.map((r) => (
            <li key={r.href}>
              <a
                href={r.href}
                target="_blank"
                rel="noopener"
                className="group flex items-baseline justify-between gap-3 py-3 text-[.875rem]"
              >
                <span className="text-ink transition-colors group-hover:text-flag">{r.title}</span>
                <span className="flex-none font-mono text-[.7rem] text-muted">{r.kind} ↗</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  </section>
);

/** Section 5: Honors & Education — compact two-column table. */
export const HonorsEducationSection = () => (
  <section id="honors" className="wrap border-t border-black/[.08] py-16 sm:py-20 scroll-mt-16">
    <Pill n="05">Honors &amp; Education</Pill>
    <div className="mt-8 grid gap-10 lg:grid-cols-[1.25fr_1fr]">
      <div>
        <h2 className="text-[1.125rem] font-semibold tracking-[-.02em] text-ink">Recognition &amp; competitions</h2>
        <dl className="mt-4 divide-y divide-black/[.08] rounded-[1.25rem] border border-black/[.08] bg-white px-5">
          {about.achievements.map((a) => (
            <div key={a.t} className="grid gap-x-6 gap-y-0.5 py-3.5 sm:grid-cols-[1fr_auto] sm:items-baseline">
              <dt className="text-[.9375rem] font-medium text-ink">{a.t}</dt>
              <dd className="text-[.875rem] text-muted sm:text-right">{a.d}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div>
        <h2 className="text-[1.125rem] font-semibold tracking-[-.02em] text-ink">Education</h2>
        <div className="mt-4 rounded-[1.25rem] border border-black/[.08] bg-white p-6">
          <p className="text-[1.0625rem] font-semibold tracking-[-.02em] text-ink">{about.education.school}</p>
          <p className="mt-1 text-[.9375rem] text-ink">{about.education.degree}</p>
          <p className="mt-1 font-mono text-[.75rem] text-muted">{about.education.years}</p>
          <p className="mt-4 border-t border-black/[.06] pt-4 text-[.875rem] leading-relaxed text-muted">
            <strong className="font-medium text-ink">Coursework:</strong> {about.education.grade}
          </p>
        </div>

        <div className="mt-5 rounded-[1.25rem] border border-black/[.08] bg-white p-6">
          <h3 className="text-[1rem] font-semibold tracking-[-.02em] text-ink">{closing.title}</h3>
          <p className="mt-2 text-[.875rem] leading-relaxed text-muted">{closing.text}</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <MetalButton href={`mailto:${me.email}?subject=Hello%20Krishna`}>Email me</MetalButton>
            <ResumeButton />
          </div>
        </div>
      </div>
    </div>
  </section>
);

export const Footer = () => (
  <footer className="wrap border-t border-black/[.08] py-10 text-[.8125rem] text-muted">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className="font-medium text-ink">© 2026 {me.name}</span>
        <span>Jaipur, India</span>
        <a href={`mailto:${me.email}`} className="hover:text-ink">{me.email}</a>
      </div>

      <div className="flex flex-wrap items-center gap-5">
        <a href={me.resume} target="_blank" rel="noopener" className="hover:text-ink">CV / Resume ↗</a>
        <a href={me.links[0].href} target="_blank" rel="noopener" aria-label="GitHub" className="inline-flex items-center gap-1.5 hover:text-ink">
          <svg viewBox="0 0 24 24" className="size-4" fill="currentColor"><path d={L.GitHub.path} /></svg>
          GitHub
        </a>
        <a href={me.links[1].href} target="_blank" rel="noopener" className="hover:text-ink">LinkedIn ↗</a>
        <button
          type="button"
          onClick={() => dispatchEvent(new Event('epoch:toggle'))}
          className="font-mono text-[.75rem] text-muted underline-offset-4 hover:text-ink hover:underline"
          title="Enable optional interactive Epoch mascot mode"
        >
          Interactive mode (Epoch)
        </button>
      </div>
    </div>
  </footer>
);
