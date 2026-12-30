import type { Metadata } from 'next';
import { closing, me } from '@/content/site';
import { MetalButton, ResumeButton, Seat, Words } from '@/components/ui';
import { Footer } from '@/components/Sections';

export const metadata: Metadata = {
  title: 'Contact — Krishna Mohan',
  description: 'Open to applied science, ML engineering, and software engineering roles.',
  alternates: { canonical: '/contact/' },
  openGraph: { url: '/contact/', title: 'Contact — Krishna Mohan', description: closing.text, images: ['/og.jpg'] },
};

export default function Contact() {
  return (
    <>
      <main className="wrap flex min-h-[80svh] flex-col justify-center pt-28 pb-16">
        <Seat id="contact" kind="" className="mb-6" />
        <h1 className="text-[2rem] font-semibold tracking-[-.035em] sm:text-[2.5rem]"><Words text={closing.title} /></h1>
        <p className="mt-3 max-w-[44ch] text-[1.0625rem] leading-relaxed text-muted">{closing.text}</p>
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <MetalButton href={`mailto:${me.email}?subject=Hello%20Krishna`}>Email me</MetalButton>
          <ResumeButton />
        </div>
        <ul className="mt-12 grid max-w-md grid-cols-[1fr_auto] gap-y-3 rounded-[1.25rem] border border-black/[.08] bg-white p-6 text-[.9375rem]">
          <li className="contents">
            <span className="text-muted">Email</span>
            <a href={`mailto:${me.email}`} className="text-right font-medium text-ink hover:underline">{me.email}</a>
          </li>
          {me.links.map((l) => (
            <li key={l.href} className="contents">
              <span className="text-muted">{l.label}</span>
              <a href={l.href} target="_blank" rel="noopener" className="text-right text-ink hover:underline">
                {l.href.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, '')} ↗
              </a>
            </li>
          ))}
        </ul>
      </main>
      <Footer />
    </>
  );
}
