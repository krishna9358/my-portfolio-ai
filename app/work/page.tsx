import type { Metadata } from 'next';
import Link from 'next/link';
import { jobs } from '@/content/site';
import { caseBy } from '@/content/cases';
import { Seat, Words } from '@/components/ui';
import { Footer } from '@/components/Sections';

export const metadata: Metadata = {
  title: 'Work — Krishna Mohan',
  description: 'Applied Scientist Intern at Amazon (Aug–Dec 2026) and Software Developer Intern at MrMed (Oct 2024–Jul 2026).',
  alternates: { canonical: '/work/' },
  openGraph: { url: '/work/', title: 'Work — Krishna Mohan', description: 'Applied Scientist Intern at Amazon and Software Developer Intern at MrMed.', images: ['/og.jpg'] },
};

export default function Work() {
  return (
    <>
      <main className="wrap pt-28 pb-16">
        <Seat id="work" kind="" className="mb-6" />
        <h1 className="text-[2rem] font-semibold tracking-[-.035em] sm:text-[2.5rem]"><Words text="Work" /></h1>
        <p className="mt-2 max-w-[46ch] text-muted">Two production internships spanning generative model research, inference serving, RAG systems, and web performance.</p>
        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {jobs.filter((j) => j.slug !== 'papers').map((j) => (
            <Link
              key={j.slug}
              href={`/work/${j.slug}/`}
              className="group flex flex-col rounded-[1.5rem] border border-black/[.08] bg-white p-6 transition-[border-color,box-shadow] hover:border-black/25 hover:shadow-[0_12px_32px_-20px_rgb(0_0_0/.25)] sm:p-8"
            >
              <h2 className="text-[1.5rem] font-semibold tracking-[-.03em] text-ink">{j.title}</h2>
              <p className="mt-1 text-[.875rem] text-muted">{j.meta}</p>
              <p className="mt-4 text-[.9375rem] leading-relaxed text-ink/90">{j.text}</p>
              <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-black/[.06] pt-5">
                {caseBy(j.slug).numbers!.map(([k, v]) => (
                  <div key={k}>
                    <dd className="text-[1.375rem] font-semibold tracking-[-.035em] text-ink tabular-nums">{v}</dd>
                    <dt className="mt-0.5 text-[.75rem] text-muted">{k}</dt>
                  </div>
                ))}
              </dl>
              <p className="mt-auto pt-6 text-[.875rem] font-medium text-flag group-hover:underline">Read the case study →</p>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
