import type { Metadata } from 'next';
import { closing, me } from '@/content/site';
import { MetalButton, ResumeButton, Seat, Words } from '@/components/ui';
import { Footer } from '@/components/Sections';
export const metadata: Metadata = { title: 'Contact — Krishna Mohan' };
export default function Contact() {
  return (<><main className="wrap flex min-h-[86svh] flex-col justify-center pt-28"><Seat id="contact" kind="" className="mb-6" /><h1><Words text={closing.title} /></h1><p className="mt-2 max-w-[36ch] text-muted">{closing.text}</p><div className="mt-6 flex flex-wrap items-center gap-3"><MetalButton href={`mailto:${me.email}?subject=Hello%20Krishna`}>Email me</MetalButton><ResumeButton /></div>
    <ul className="mt-12 grid max-w-md grid-cols-[1fr_auto] gap-y-3"><li className="contents"><span className="text-muted">Email</span><a href={`mailto:${me.email}`} className="text-right hover:underline">{me.email}</a></li>{me.links.map((l) => <li key={l.href} className="contents"><span className="text-muted">{l.label}</span><a href={l.href} target="_blank" rel="noopener" className="text-right hover:underline">{l.href.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, '')} ↗</a></li>)}</ul></main><Footer /></>);
}
