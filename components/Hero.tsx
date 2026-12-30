import { hero, me } from '@/content/site';
import { Count, MetalButton, ResumeButton, Rise, Seat, Words } from './ui';
export default function Hero() {
  return (
    <section className="hero wrap relative sm:grid sm:min-h-[100svh] sm:grid-cols-[1fr_auto] sm:grid-rows-[auto_1fr_auto] sm:gap-x-10 sm:pt-20 sm:pb-10" data-hold style={{ transition: 'opacity .5s' }}>
      <div className="flex min-h-[100svh] flex-col pt-16 pb-16 sm:contents">
        <div className="flex items-start gap-3.5 sm:col-span-2" data-me>
          <img src={me.photo} alt={me.name} width={96} height={96} className="size-12 flex-none rounded-full object-cover ring-1 ring-black/5" />
          <div className="min-w-0 flex-1">
            <h1><Words text={`Hello, I’m ${me.first}.`} /><span className="block text-muted"><Words text={me.role} start={3} /></span></h1>
            <Seat id="hero" kind="is-inline" className="mt-7" nudge />
          </div>
        </div>
        <div className="flex-1 sm:col-span-2" />
        <div className="hero-rest max-w-[36ch] sm:self-end">
          <Rise><p>{hero.lead}</p></Rise>
          <Rise i={1}><p className="mt-4 text-muted">{hero.more}</p></Rise>
          <Rise i={2} className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-3 [&>a:last-child]:sm:ml-3"><MetalButton href="/contact/" className="w-full sm:w-auto">Contact</MetalButton><ResumeButton className="w-full sm:w-auto" /><a href="/projects/" className="text-muted transition-colors hover:text-ink">Pet projects →</a></Rise>
        </div>
      </div>
      <div className="hero-rest flex flex-col gap-5 pb-12 sm:w-[22rem] sm:self-end sm:pb-0">
        <Rise i={1}><LinkCard href={hero.card.href} title={hero.card.title} note={hero.card.note} art={<span className="grid aspect-[40/21] w-28 flex-none grid-cols-3 place-items-center rounded-[.875rem] bg-ink px-2 text-white" aria-hidden="true"><b className="font-serif text-lg font-normal">Aa</b><b className="rounded-md bg-flag px-1.5 text-sm font-medium">Aa</b><b className="-rotate-6 text-lg font-normal" style={{ fontFamily: '"Bradley Hand", "Segoe Print", cursive' }}>Aa</b></span>} /></Rise>
        <Rise i={2}><dl className="grid grid-cols-[1fr_auto] gap-x-10 gap-y-2 tabular-nums">{hero.record.map((r) => <div key={r.k} className="contents"><dt className="text-muted">{r.k}</dt><dd className="text-right"><Count v={r.v} /></dd></div>)}</dl></Rise>
      </div>
    </section>
  );
}
export function LinkCard({ href, title, note, art, className = '' }: { href: string; title: string; note: string; art: React.ReactNode; className?: string }) {
  return (
    <a href={href} className={`group block w-full overflow-hidden rounded-[1.25rem] border border-black/[.06] bg-white text-left transition-[border-color,scale] duration-200 hover:border-black/15 active:scale-[.99] ${className}`}>
      <span className="flex items-center gap-3.5 p-2.5 pr-4"><span className="overflow-hidden rounded-[.875rem] transition-[scale] duration-700 ease-spring group-hover:scale-[1.04]">{art}</span>
        <span className="min-w-0 leading-snug transition-[translate] duration-500 ease-spring group-hover:translate-x-1"><span className="block truncate">{title}</span><span className="block truncate text-muted transition-colors group-hover:text-ink">{note} →</span></span></span>
    </a>
  );
}
