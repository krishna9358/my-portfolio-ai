import type { Metadata } from 'next';
import { about, jobs, me } from '@/content/site';
import { ResumeButton, Rise, Seat, Words } from '@/components/ui';
import { Footer } from '@/components/Sections';
export const metadata: Metadata = { title: 'About — Krishna Mohan' };
export default function About() {
  return (<><main className="wrap pt-28"><Seat id="about" kind="" className="mb-8" /><div className="flex flex-col items-start gap-6 sm:flex-row sm:gap-8"><img src={me.photo} alt={`${me.name} asking a question at an event`} width={176} height={176} className="size-36 flex-none rounded-[2rem] object-cover sm:size-44" /><div className="max-w-[50ch]"><h1><Words text={about.intro} /></h1><p className="mt-3 text-muted">{about.body}</p><p className="mt-6 flex gap-2"><ResumeButton /></p></div></div>
    <div className="mt-16">
      <section className="case-row"><h2>Experience</h2><Rise className="case-body">{jobs.map((j) => <div key={j.slug}><p><a href={j.slug === 'papers' ? '/research/' : `/work/${j.slug}/`} className="linkline">{j.title}</a></p><p className="text-[.8125rem] text-muted">{j.meta}</p><p className="mt-2 text-muted">{j.text}</p></div>)}</Rise></section>
      <section className="case-row scroll-mt-20" id="events"><h2>Events &amp; recognition</h2><Rise className="case-body"><ul className="grid gap-x-10 gap-y-6 sm:grid-cols-2">{about.achievements.map((a) => <li key={a.t}><p>{a.t}</p><p className="text-muted">{a.d}</p></li>)}</ul></Rise></section>
      <section className="case-row"><h2>Education</h2><Rise className="case-body"><div><p>{about.education.school}</p><p className="text-muted">{about.education.degree}</p><p className="text-muted">{about.education.years}</p><p className="mt-3 max-w-[48ch] text-muted">{about.education.grade}</p></div></Rise></section></div></main><Footer /></>);
}
