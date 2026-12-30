import type { Metadata } from 'next';
import Link from 'next/link';
import { about, jobs, me } from '@/content/site';
import { ResumeButton, Seat, Words } from '@/components/ui';
import { Footer } from '@/components/Sections';

export const metadata: Metadata = {
  title: 'About — Krishna Mohan',
  description: 'Education, experience, hackathon wins, and competitive ML rankings.',
  alternates: { canonical: '/about/' },
  openGraph: { url: '/about/', title: 'About — Krishna Mohan', description: 'Background, experience, honors, and education.', images: ['/og.jpg'] },
};

export default function About() {
  return (
    <>
      <main className="wrap pt-28 pb-16">
        <Seat id="about" kind="" className="mb-6" />
        <div className="flex flex-col items-start gap-6 sm:flex-row sm:gap-8">
          <img src={me.photo} alt={`${me.name} asking a question at an event`} width={176} height={176} className="size-36 flex-none rounded-[1.5rem] object-cover ring-1 ring-black/[.08] sm:size-44" />
          <div className="max-w-[54ch]">
            <h1 className="text-[1.75rem] font-semibold leading-tight tracking-[-.03em] sm:text-[2.25rem]"><Words text={about.intro} /></h1>
            <p className="mt-4 leading-relaxed text-muted">{about.body}</p>
            <p className="mt-6 flex flex-wrap gap-3"><ResumeButton /></p>
          </div>
        </div>

        <div className="mt-14">
          <section className="case-row">
            <h2 className="text-[1rem] font-medium">Experience</h2>
            <div className="case-body">
              {jobs.map((j) => (
                <div key={j.slug} className="rounded-[1.25rem] border border-black/[.08] bg-white p-5">
                  <p className="font-semibold text-ink">
                    <Link href={j.slug === 'papers' ? '/research/' : `/work/${j.slug}/`} className="linkline">{j.title}</Link>
                  </p>
                  <p className="mt-0.5 font-mono text-[.75rem] text-muted">{j.meta}</p>
                  <p className="mt-2.5 text-[.9375rem] leading-relaxed text-ink/90">{j.text}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="case-row scroll-mt-20" id="events">
            <h2 className="text-[1rem] font-medium">Events &amp; recognition</h2>
            <div className="case-body">
              <ul className="grid gap-4 sm:grid-cols-2">
                {about.achievements.map((a) => (
                  <li key={a.t} className="rounded-xl border border-black/[.08] bg-white p-4">
                    <p className="font-medium text-ink">{a.t}</p>
                    <p className="mt-0.5 text-[.875rem] text-muted">{a.d}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="case-row">
            <h2 className="text-[1rem] font-medium">Education</h2>
            <div className="case-body">
              <div className="rounded-[1.25rem] border border-black/[.08] bg-white p-6">
                <p className="font-semibold text-ink">{about.education.school}</p>
                <p className="mt-1 text-ink">{about.education.degree}</p>
                <p className="mt-1 font-mono text-[.75rem] text-muted">{about.education.years}</p>
                <p className="mt-3 text-[.875rem] leading-relaxed text-muted">{about.education.grade}</p>
              </div>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
