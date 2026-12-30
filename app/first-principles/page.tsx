import type { Metadata } from 'next';
import Link from 'next/link';
import data from '@/content/posts.json';
import { Seat, Words } from '@/components/ui';
import { Footer } from '@/components/Sections';

export const metadata: Metadata = {
  title: 'From first principles — Krishna Mohan',
  description: 'Interactive technical essays on language models, HTTP caching, authz, and JSON serialization.',
  alternates: { canonical: '/first-principles/' },
  openGraph: { url: '/first-principles/', title: 'From first principles — Krishna Mohan', description: 'Technical essays with interactive examples.', images: ['/og.jpg'] },
};

export default function Blog() {
  return (
    <>
      <main className="wrap pt-28 pb-16">
        <Seat id="blog" kind="" className="mb-6" />
        <h1 className="text-[2rem] font-semibold tracking-[-.035em] sm:text-[2.5rem]"><Words text="From first principles" /></h1>
        <p className="mt-2 max-w-[48ch] text-muted">Essays that take one idea apart until it makes sense. Each includes an interactive example you can experiment with.</p>
        <ul className="mt-12 grid gap-6 sm:grid-cols-2">
          {data.posts.map((p) => (
            <li key={p.slug}>
              <Link href={`/first-principles/${p.slug}/`} className="group flex h-full flex-col rounded-[1.5rem] border border-black/[.08] bg-white p-4 transition-colors hover:border-black/25">
                <div className="inkart" aria-hidden="true" dangerouslySetInnerHTML={{ __html: p.art }} />
                <div className="px-1 pt-4 pb-1">
                  <p className="font-mono text-[.75rem] text-muted">{p.kind} · {p.mins} · {p.date}</p>
                  <h2 className="mt-1.5 text-[1.25rem] font-semibold tracking-[-.025em] text-balance text-ink group-hover:text-flag">{p.title}</h2>
                  <p className="mt-1.5 max-w-[48ch] text-[.9375rem] text-muted">{p.line}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>

        <section className="case-row mt-20">
          <h2 className="text-[1rem] font-medium">Reading list</h2>
          <div className="case-body">
            <p className="text-muted">Papers and essays I keep going back to.</p>
            <ul>
              {data.reading.map((r) => (
                <li key={r.href}>
                  <a href={r.href} target="_blank" rel="noopener" className="group flex items-baseline gap-4 border-t border-black/[.08] py-3.5">
                    <span className="w-28 flex-none font-mono text-[.75rem] text-muted">{r.kind}</span>
                    <span className="flex-1 text-balance text-ink group-hover:text-flag">{r.title}</span>
                    <span className="text-muted transition-colors group-hover:text-ink">↗</span>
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
