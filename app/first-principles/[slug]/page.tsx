import type { Metadata } from 'next';
import Link from 'next/link';
import data from '@/content/posts.json';
import { Seat, Words } from '@/components/ui';
import { Footer } from '@/components/Sections';
import Post from '@/components/Post';

type P = { params: Promise<{ slug: string }> };
const posts = data.posts;
const by = (s: string) => posts.find((p) => p.slug === s)!;

export const dynamicParams = false;
export const generateStaticParams = () => posts.map((p) => ({ slug: p.slug }));

export const generateMetadata = async ({ params }: P): Promise<Metadata> => {
  const p = by((await params).slug);
  const url = `/first-principles/${p.slug}/`;
  return {
    title: `${p.title} — From first principles`,
    description: p.line,
    alternates: { canonical: url },
    openGraph: { type: 'article', url, title: p.title, description: p.line, images: ['/og.jpg'] },
  };
};

export default async function Page({ params }: P) {
  const p = by((await params).slug);
  const next = posts[(posts.indexOf(p) + 1) % posts.length];
  return (
    <>
      <main className="wrap pt-24 pb-16 sm:pt-28">
        <Link href="/first-principles/" className="text-[.875rem] text-muted transition-colors hover:text-ink">
          ← From first principles
        </Link>
        <Seat id="post" kind="" className="mt-6 mb-4" />
        <header className="mt-8 grid items-center gap-10 lg:grid-cols-[1fr_24rem]">
          <div>
            <p className="font-mono text-[.75rem] text-muted">{p.kind} · {p.mins}</p>
            <h1 className="mt-3 max-w-[22ch] text-[1.875rem] font-semibold leading-tight tracking-[-.03em] text-balance sm:text-[2.375rem]">
              <Words text={p.title} />
            </h1>
            <p className="mt-3 max-w-[46ch] text-[1.125rem] text-pretty text-muted">{p.line}</p>
            <p className="mt-5 font-mono text-[.75rem] text-muted">Krishna Mohan · {p.date}</p>
          </div>
          <div className="inkart border border-black/[.06]" aria-hidden="true" dangerouslySetInnerHTML={{ __html: p.art }} />
        </header>
        <Post html={p.html} toc={p.toc as [string, string][]} />
        <nav className="mt-16" aria-label="Next article">
          <Link href={`/first-principles/${next.slug}/`} className="nextcard border border-black/[.08] bg-white">
            <small>Read next →</small>
            <span className="font-medium">{next.title}</span>
          </Link>
        </nav>
      </main>
      <Footer />
    </>
  );
}
