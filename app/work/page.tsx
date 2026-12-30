import type { Metadata } from 'next';
import { jobs } from '@/content/site';
import { caseBy } from '@/content/cases';
import { Rise, Seat, Words } from '@/components/ui';
import { Footer } from '@/components/Sections';
export const metadata: Metadata = { title: 'Work — Krishna Mohan', description: 'Applied Scientist Intern at Amazon and Software Developer Intern at MrMed.' };
export default function Work() {
  return (<><main className="wrap pt-28"><Seat id="work" kind="" className="mb-8" /><h1><Words text="Work" /></h1><p className="max-w-[42ch] text-muted">Two internships: one on generative models, one on the software around them.</p>
    <div className="mt-14 space-y-6">{jobs.filter((j) => j.slug !== 'papers').map((j) => <Rise key={j.slug}><a href={`/work/${j.slug}/`} className="group grid gap-x-12 gap-y-6 rounded-[1.75rem] bg-wash p-6 transition-colors hover:bg-chip sm:p-10 lg:grid-cols-[1fr_1fr]">
      <div><h2 className="text-[1.5rem] tracking-[-.03em]">{j.title}</h2><p className="text-muted">{j.meta}</p><p className="mt-5 max-w-[48ch]">{j.text}</p><p className="mt-6 text-muted transition-colors group-hover:text-ink">Read the case study →</p></div>
      <dl className="grid grid-cols-2 content-center gap-x-6 gap-y-7">{caseBy(j.slug).numbers!.map(([k, v]) => <div key={k} className="flex flex-col-reverse justify-end"><dt className="mt-1 text-[.8125rem] text-muted">{k}</dt><dd className="text-[1.5rem] tracking-[-.04em] tabular-nums sm:text-[1.75rem]">{v}</dd></div>)}</dl></a></Rise>)}</div></main><Footer /></>);
}
