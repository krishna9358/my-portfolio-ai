import Link from 'next/link';
import { hero, me } from '@/content/site';
import { MetalButton, ResumeButton } from './ui';

export default function Hero() {
  return (
    <section className="hero wrap pt-24 pb-16 sm:pt-28 sm:pb-20">
      <div className="grid items-end gap-10 lg:grid-cols-[1fr_24rem]">
        <div>
          <div className="flex items-center gap-4">
            <img
              src={me.photo}
              alt={me.name}
              width={72}
              height={72}
              className="size-16 flex-none rounded-full object-cover ring-1 ring-black/10 sm:size-18"
            />
            <div>
              <p className="font-mono text-[.75rem] tracking-[.04em] text-muted uppercase">
                Applied Science · ML Systems · Software Engineering
              </p>
              <h1 className="mt-1 text-[clamp(1.75rem,3.4vw,2.625rem)] leading-[1.12] font-semibold tracking-[-.035em] text-ink">
                {me.name}
              </h1>
            </div>
          </div>

          <p className="mt-6 max-w-[36ch] text-[clamp(1.15rem,2vw,1.4rem)] leading-[1.35] tracking-[-.02em] text-ink">
            {me.role}
          </p>
          <p className="mt-4 max-w-[60ch] text-[1rem] leading-relaxed text-muted">
            {hero.lead} {hero.more}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <MetalButton href="/contact/">Get in touch</MetalButton>
            <ResumeButton />
            {me.links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                target="_blank"
                rel="noopener"
                className="px-2 py-1 text-[.875rem] text-muted transition-colors hover:text-ink"
              >
                {l.label} ↗
              </a>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <LinkCard
            href={hero.card.href}
            title={hero.card.title}
            note={hero.card.note}
            art={
              <span
                className="grid aspect-[40/21] w-24 flex-none grid-cols-3 place-items-center rounded-[.75rem] bg-ink px-2 text-white"
                aria-hidden="true"
              >
                <b className="font-serif text-base font-normal">Aa</b>
                <b className="rounded bg-flag px-1.5 text-xs font-medium">Aa</b>
                <b className="-rotate-6 text-base font-normal" style={{ fontFamily: '"Bradley Hand", "Segoe Print", cursive' }}>Aa</b>
              </span>
            }
          />
          <dl className="grid grid-cols-2 gap-3 rounded-[1.25rem] border border-black/[.08] bg-white p-4">
            {hero.record.map((r) => (
              <div key={r.k} className="rounded-lg bg-wash p-3">
                <dd className="text-[1.125rem] font-semibold leading-tight tracking-[-.03em] text-ink tabular-nums">
                  {r.v}
                </dd>
                <dt className="mt-1 text-[.75rem] leading-snug text-muted">{r.k}</dt>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

export function LinkCard({
  href,
  title,
  note,
  art,
  className = '',
}: {
  href: string;
  title: string;
  note: string;
  art: React.ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`group block w-full overflow-hidden rounded-[1.25rem] border border-black/[.08] bg-white text-left transition-[border-color,box-shadow] duration-200 hover:border-black/25 hover:shadow-[0_10px_28px_-18px_rgb(0_0_0/.25)] ${className}`}
    >
      <span className="flex items-center gap-3.5 p-2.5 pr-4">
        <span className="overflow-hidden rounded-[.75rem]">{art}</span>
        <span className="min-w-0 leading-snug">
          <span className="block truncate font-medium text-ink">{title}</span>
          <span className="block truncate text-[.8125rem] text-muted transition-colors group-hover:text-ink">
            {note} →
          </span>
        </span>
      </span>
    </Link>
  );
}
