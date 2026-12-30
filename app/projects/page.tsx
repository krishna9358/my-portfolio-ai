import type { Metadata } from 'next';
import ProjectGrid from '@/components/ProjectGrid';
import { Seat, Words } from '@/components/ui';
import { Footer } from '@/components/Sections';

export const metadata: Metadata = {
  title: 'Projects — Krishna Mohan',
  description: 'Selected ML systems, inference, distributed training, research competitions, AI agents, and full-stack case studies.',
  alternates: { canonical: '/projects/' },
  openGraph: { url: '/projects/', title: 'Projects — Krishna Mohan', description: 'Selected systems & engineering case studies.', images: ['/og.jpg'] },
};

const moreRepos = [
  { name: 'neuron', lang: 'TypeScript', desc: 'A CLI-based AI agent built from scratch, including hand-written provider abstractions instead of LangChain.', href: 'https://github.com/krishna9358/neuron' },
  { name: 'ping.me (Rust)', lang: 'Rust · Poem · Tokio', desc: 'Companion Rust workspace rewrite of the uptime monitor backend using Poem, Tokio async runtime, and PostgreSQL.', href: 'https://github.com/krishna9358/ping.me---rust' },
  { name: '@krishna9358/rich-text-editor', lang: 'TypeScript · TipTap v3', desc: 'Published npm/React rich-text editor package built from scratch with tables, links, images, embeds, find/replace, and typed HTML/JSON callbacks.', href: 'https://github.com/krishna9358/rich-text-editor-package' },
  { name: 'Endpoint', lang: 'Next.js 15 · Prisma', desc: 'Open-source API testing client (Postman alternative) with Dockerized PostgreSQL, Better Auth, and Tailwind v4.', href: 'https://github.com/krishna9358/endpoint' },
  { name: 'Job Radar', lang: 'Python stdlib · Actions', desc: 'Zero-dependency aggregator polling 54 company hiring APIs (Greenhouse, Ashby, Lever, Workday, custom) every 6 hours.', href: 'https://github.com/krishna9358/job-radar' },
  { name: 'nanograd', lang: 'Python', desc: 'A tiny educational autograd and neural-network framework built from scratch to verify backpropagation fundamentals.', href: 'https://github.com/krishna9358/nanograd' },
];

export default function Projects() {
  return (
    <>
      <main className="wrap pt-28 pb-16">
        <Seat id="projects" kind="" className="mb-6" />
        <h1 className="text-[2rem] font-semibold tracking-[-.035em] sm:text-[2.5rem]"><Words text="Selected Systems & Projects" /></h1>
        <p className="mt-2 max-w-[52ch] text-muted">Things I built from the ground up to understand every layer. Filter by focus area or open any case study for design trade-offs and known limitations.</p>

        <div className="mt-10">
          <ProjectGrid />
        </div>

        <section className="case-row mt-20">
          <h2 className="text-[1rem] font-medium">More systems &amp; open source</h2>
          <div className="case-body">
            <p className="text-muted">Additional repositories and packages from GitHub across Rust, agents, developer tooling, and fundamentals.</p>
            <ul>
              {moreRepos.map((r) => (
                <li key={r.href}>
                  <a href={r.href} target="_blank" rel="noopener" className="group grid gap-x-6 gap-y-1 border-t border-black/[.08] py-4 sm:grid-cols-[13rem_1fr_auto]">
                    <span className="font-medium text-ink">
                      {r.name}
                      <span className="block text-[.75rem] font-normal text-muted">{r.lang}</span>
                    </span>
                    <span className="text-muted">{r.desc}</span>
                    <span className="text-muted transition-colors group-hover:text-ink max-sm:hidden">↗</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
