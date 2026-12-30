import type { Metadata } from 'next';
import data from '@/content/posts.json';
import { Rise, Seat, Words } from '@/components/ui';
import { Footer } from '@/components/Sections';
export const metadata: Metadata = { title: 'From first principles — Krishna Mohan', description: 'Essays that take one idea apart: language models, HTTP, sign-in and JSON.' };
export default function Blog() {
  return (<><main className="wrap pt-28"><Seat id="blog" kind="" className="mb-8" /><h1><Words text="From first principles" /></h1><p className="max-w-[44ch] text-muted">Essays that take one idea apart until it makes sense. Each has something to play with.</p>
    <ul className="mt-14 grid gap-x-6 gap-y-12 sm:grid-cols-2">{data.posts.map((p, i) => <li key={p.slug}><Rise i={i % 2}><a href={`/first-principles/${p.slug}/`} className="group block"><div className="inkart" aria-hidden="true" dangerouslySetInnerHTML={{ __html: p.art }} /><p className="mt-4 text-[.8125rem] text-muted">{p.kind} · {p.mins} · {p.date}</p><h2 className="mt-1 text-[1.25rem] tracking-[-.025em] text-balance">{p.title}</h2><p className="mt-1 max-w-[46ch] text-muted">{p.line}</p></a></Rise></li>)}</ul>
    <section className="case-row mt-20"><h2>Reading list</h2><Rise className="case-body"><p className="text-muted">Things other people wrote that I keep going back to.</p><ul>{data.reading.map((r) => <li key={r.href}><a href={r.href} target="_blank" rel="noopener" className="group flex items-baseline gap-4 border-t border-black/[.08] py-3.5"><span className="w-28 flex-none text-[.8125rem] text-muted">{r.kind}</span><span className="flex-1 text-balance">{r.title}</span><span className="text-muted transition-colors group-hover:text-ink">↗</span></a></li>)}</ul></Rise></section></main><Footer /></>);
}
