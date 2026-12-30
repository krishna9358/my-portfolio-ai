import type { Metadata } from 'next';
import { projects } from '@/content/site';
import { caseBy } from '@/content/cases';
import { Rise, Seat, Words } from '@/components/ui';
import { Footer } from '@/components/Sections';
export const metadata: Metadata = { title: 'Pet projects — Krishna Mohan', description: 'Ten case studies: inference, distributed training, entity resolution, agents and the systems around them.' };
export default function Projects() {
  return (<><main className="wrap pt-28"><Seat id="projects" kind="" className="mb-8" /><h1><Words text="Pet projects" /></h1><p className="max-w-[44ch] text-muted">Things I built to find out how they work. Each one opens into a case study with the design, the trade-offs and what still hurts.</p>
    <ul className="mt-14 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{projects.map((p, i) => { const n = caseBy(p.slug).numbers?.[0]; return <li key={p.slug}><Rise i={i % 3} className="h-full"><a href={`/projects/${p.slug}/`} className="group flex h-full flex-col"><div className="mat"><img src={p.icon} alt="" loading="lazy" style={{ width: '38%', aspectRatio: 1, borderRadius: '23%', boxShadow: '0 18px 40px -18px rgb(0 0 0 / .4)' }} />{n && <span className="absolute right-3 bottom-3 w-auto rounded-full bg-white px-2.5 py-1 text-[.6875rem]" style={{ width: 'auto', aspectRatio: 'auto', borderRadius: 99 }}><b className="font-medium">{n[1]}</b> <span className="text-muted">{n[0].toLowerCase()}</span></span>}</div>
      <div className="flex flex-1 flex-col pt-4"><p>{p.title} <span className="text-muted">· {p.kind}</span></p><p className="mt-1 text-muted">{caseBy(p.slug).line}</p><span className="mt-4 flex flex-wrap gap-1.5">{p.tech.map((t) => <span key={t} className="rounded-full bg-wash px-2.5 py-1 text-[.75rem]">{t}</span>)}</span><span className="mt-auto pt-5 text-muted transition-colors group-hover:text-ink">Read the case study →</span></div></a></Rise></li>; })}</ul></main><Footer /></>);
}
