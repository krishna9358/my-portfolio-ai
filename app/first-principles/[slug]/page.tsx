import type { Metadata } from 'next';
import data from '@/content/posts.json';
import { Seat, Words } from '@/components/ui';
import { Footer } from '@/components/Sections';
import Post from '@/components/Post';
type P = { params: Promise<{ slug: string }> };
const posts = data.posts, by = (s: string) => posts.find((p) => p.slug === s)!;
export const dynamicParams = false;
export const generateStaticParams = () => posts.map((p) => ({ slug: p.slug }));
export const generateMetadata = async ({ params }: P): Promise<Metadata> => { const p = by((await params).slug); return { title: `${p.title} — From first principles`, description: p.line, openGraph: { type: 'article', title: p.title, description: p.line, images: ['/og.jpg'] } }; };
export default async function Page({ params }: P) {
  const p = by((await params).slug), next = posts[(posts.indexOf(p) + 1) % posts.length];
  return (<><main className="wrap pt-24 sm:pt-28"><a href="/first-principles/" className="text-muted transition-colors hover:text-ink">← From first principles</a><Seat id="post" kind="" className="mt-8 mb-8" />
    <header className="grid items-center gap-10 lg:grid-cols-[1fr_24rem]"><div><p className="text-muted">{p.kind} · {p.mins}</p><h1 className="mt-3 max-w-[20ch] text-[1.75rem] leading-tight tracking-[-.03em] text-balance sm:text-[2.25rem]"><Words text={p.title} /></h1><p className="mt-3 max-w-[44ch] text-[1.125rem] text-pretty text-muted">{p.line}</p><p className="mt-6 text-[.8125rem] text-muted">Krishna Mohan · {p.date}</p></div><div className="inkart" aria-hidden="true" dangerouslySetInnerHTML={{ __html: p.art }} /></header>
    <Post html={p.html} toc={p.toc as [string, string][]} />
    <nav className="mt-16" aria-label="Next article"><a href={`/first-principles/${next.slug}/`} className="nextcard"><small>Read next →</small><span>{next.title}</span></a></nav></main><Footer /></>);
}
