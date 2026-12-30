import logos from '@/content/logos.json';
import { builds, closing, explore, me, papers, projects, tools } from '@/content/site';
import { JobRow, ProjectRow } from './GlassRow';
import Train from './Train';
import { Metal, MetalButton, Pill, ResumeButton, Rise, Seat, Words } from './ui';
const L = logos as Record<string, { path: string }>;

export const Builds = () => (
  <section className="moment py-12 sm:py-[clamp(4.5rem,11vh,8rem)]" id="projects">
    <div className="wrap flex flex-col items-center"><Seat id="builds" className="mb-6 sm:mb-8" nudge /><Rise className="spring"><Metal shape={{ hw: 0.42, hh: 0.42, r: 0.13, wobble: 0.12, rep: 2.1 }} seed={7} className="size-21 sm:size-24" /></Rise><Rise i={2} className="mt-4 sm:mt-8"><Pill n="01">{builds.title}</Pill></Rise></div>
    <ProjectRow />
    <div className="wrap mt-12 sm:mt-20"><div className="mx-auto max-w-[38ch] text-center text-balance"><p><Words text={builds.lead} /></p><Rise><p className="mt-4 text-muted">{builds.body}</p></Rise><Rise><p className="mt-4 text-muted">{builds.open} <a href="/projects/" className="linkline text-ink">All the case studies →</a></p></Rise><Rise className="mt-6"><span className="inline-block rounded-[1.4rem] bg-tint px-4 py-1 text-tint-ink">{builds.pill}</span></Rise></div></div>
  </section>
);
/** Technologies & Tools: small label, dotted rule, big outlined pills. */
export const Tools = () => (
  <section className="moment">
    <div className="wrap"><Seat id="tools" className="mb-10" /></div>
    <Train>{[0, 1].flatMap((k) => Object.entries(L).filter(([n]) => n !== 'GitHub').map(([n, l]) => <span key={n + k} className="flex shrink-0 items-center gap-2.5 pr-16 text-[1.0625rem] font-semibold tracking-tight opacity-70"><svg viewBox="0 0 24 24" className="size-[1.375rem]" fill="currentColor"><path d={l.path} /></svg>{n}</span>))}</Train>
    <div className="wrap mt-20"><h2 className="text-[1rem]">Technologies &amp; Tools</h2><div className="dots mt-7 -mr-[clamp(1.5rem,4vw,3.5rem)]" />
      <ul className="mt-12 flex flex-wrap gap-2 sm:gap-3">{tools.map((t, i) => <li key={t}><Rise i={(i % 9) * 0.5}><span className="tool block">{t}</span></Rise></li>)}</ul></div>
  </section>
);
export const Jobs = () => (<section className="moment"><div className="wrap flex flex-col items-center"><Seat id="jobs" className="mb-6" /><Rise><Pill n="02">Where I’ve worked</Pill></Rise></div><JobRow /></section>);
/** Papers, set like a reading list. */
export const Papers = () => (<section className="moment"><div className="wrap"><div className="flex flex-col items-center"><Seat id="papers" className="mb-6" /><Rise><Pill n="03">Selected research</Pill></Rise></div>
  <ol className="mx-auto mt-12 max-w-[56rem]">{papers.slice(0, 4).map((p, i) => <li key={p.id}><Rise i={i}><a href={`/research/#${p.id}`} className="group grid gap-x-8 gap-y-1 border-t border-black/[.08] py-6 transition-colors sm:grid-cols-[11rem_1fr_auto]"><span className="text-[.8125rem] text-muted">{p.venue}</span><span><span className="block text-balance transition-[translate] duration-500 ease-spring group-hover:translate-x-1">{p.title}</span><span className="mt-1 block text-muted">{p.note}</span></span><span className="text-muted transition-colors group-hover:text-ink max-sm:hidden">→</span></a></Rise></li>)}</ol></div></section>);
const Art = ({ a }: { a: string }) =>
  a === 'grid' ? <div className="grid grid-cols-5 place-content-center gap-[5%] bg-white p-[9%]">{projects.map((p) => <img key={p.slug} src={p.icon} alt="" loading="lazy" className="aspect-square w-full rounded-[24%]" />)}</div> :
  a === 'surface' ? <div className="bg-[#101a33]"><svg viewBox="0 0 160 100" className="size-full" fill="none">{[44, 36, 28, 21, 14, 8].map((r, i) => <ellipse key={r} cx={62 - i * 1.5} cy={56 - i} rx={r * 1.5} ry={r} stroke={`rgb(125 240 200 / ${0.18 + i * 0.13})`} transform={`rotate(${-18 + i * 4} 62 56)`} />)}{[30, 22, 14, 7].map((r, i) => <ellipse key={r} cx={128} cy={30} rx={r * 1.1} ry={r} stroke={`rgb(125 240 200 / ${0.16 + i * 0.14})`} />)}<path d="M112 88C104 70 96 76 88 66S70 62 56 51" stroke="#ff6f61" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="1 5" /><circle cx="55" cy="50.5" r="3.6" fill="#ff6f61" /></svg></div> :
  a === 'tokens' ? <div className="flex flex-col justify-center gap-[7%] bg-white p-[9%]"><p className="flex flex-wrap gap-1 text-[.8125rem]">{['The', 'repository', 'has', 'a'].map((t) => <span key={t} className="rounded bg-chip px-1.5">{t}</span>)}<span className="rounded bg-flag px-1.5 text-white">?</span></p>{[['README', 66], ['license', 24], ['bug', 9]].map(([t, v]) => <p key={t} className="flex items-center gap-2 text-[.6875rem]"><span className="w-12 text-muted">{t}</span><i className="block h-2 rounded-full bg-flag" style={{ width: `${v}%` }} /></p>)}</div> :
  <img src={me.photo} alt="" loading="lazy" style={{ objectPosition: '50% 30%' }} />;
export const Explore = () => (
  <section className="moment"><div className="wrap"><div className="flex flex-col items-center"><Seat id="explore" className="mb-6" /><Rise><Pill n="04">Explore</Pill></Rise></div>
    <p className="mx-auto mt-10 max-w-[38ch] text-center text-balance"><Words text="There’s more behind these." /> <span className="text-muted"><Words text="How things work, what broke, and why I’d do it differently." start={4} /></span></p>
    <ul className="mt-14 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">{explore.map((c, i) => <li key={c.name}><Rise i={i} className="h-full"><a href={c.href} className="group flex h-full flex-col" {...(c.href.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {})}><div className="mat"><Art a={c.art} /></div><div className="flex flex-1 flex-col pt-4"><p>{c.name} <span className="text-muted">· {c.note}</span></p><p className="mt-1 text-muted">{c.text}</p><span className="mt-4 flex flex-wrap gap-1.5">{c.tags.map((t) => <span key={t} className="rounded-full bg-wash px-2.5 py-1 text-[.75rem]">{t}</span>)}</span><span className="mt-auto pt-6 text-muted transition-colors group-hover:text-ink">{c.name} {c.href.startsWith('http') ? '↗' : '→'}</span></div></a></Rise></li>)}</ul></div></section>
);
export const Closing = () => (<section className="wrap pt-[clamp(6rem,14vh,11rem)] pb-[clamp(3rem,8vh,5rem)]"><Seat id="talk" kind="" className="mb-5" /><p><Words text={closing.title} /></p><Rise><p className="mt-2 max-w-[34ch] text-muted">{closing.text}</p></Rise><Rise i={1} className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center"><MetalButton href={`mailto:${me.email}?subject=Hello%20Krishna`} className="w-full sm:w-auto">Email me</MetalButton><ResumeButton className="w-full sm:w-auto" /></Rise></section>);
export const Footer = () => (
  <footer className="wrap flex flex-wrap items-center justify-between gap-4 py-10 max-sm:pb-20 text-[.8125rem] text-muted"><span>© 2026 {me.name} · Jaipur, India · Epoch’s voice by <a href="https://elevenlabs.io" target="_blank" rel="noopener" className="hover:text-ink">ElevenLabs</a></span><span className="flex items-center gap-5"><a href={me.links[0].href} target="_blank" rel="noopener" aria-label="GitHub" className="text-ink/70 hover:text-ink"><svg viewBox="0 0 24 24" className="size-[1.125rem]" fill="currentColor"><path d={L.GitHub.path} /></svg></a><a href="/" className="font-mono text-[.75rem] text-ink/70 hover:text-ink"><span className="text-faint">$ </span>torchrun krishna.py --epoch 2</a></span></footer>
);
