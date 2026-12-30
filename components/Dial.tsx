'use client';
import { useState } from 'react';
import logos from '@/content/logos.json';
import { stack } from '@/content/site';
import { Seat } from './ui';

const L = logos as Record<string, { path: string; hex: string }>;

/**
 * Compact, zero-pin interactive stack explorer (replaces the 400svh sticky WebGL dial).
 */
export default function Dial() {
  const [i, setI] = useState(0);
  const it = stack[i];

  return (
    <section className="wrap py-16 sm:py-20" aria-labelledby="dial-title">
      <div className="flex flex-wrap items-end justify-between gap-4 border-t border-black/[.08] pt-12">
        <div>
          <h2 id="dial-title" className="text-[1.25rem] font-medium tracking-[-.025em]">Stack &amp; tooling</h2>
          <p className="mt-1 text-muted">Select a tool to see where it is used in production or research code.</p>
        </div>
        <Seat id="dial" kind="is-inline" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_24rem]">
        <div className="choice content-start" role="tablist" aria-label="Core stack">
          {stack.map((s, k) => (
            <button
              key={s.name}
              type="button"
              role="tab"
              aria-selected={k === i}
              aria-pressed={k === i}
              onClick={() => setI(k)}
              className="inline-flex items-center gap-2"
            >
              {L[s.name] && (
                <svg viewBox="0 0 24 24" className="size-3.5" fill="currentColor" aria-hidden="true">
                  <path d={L[s.name].path} />
                </svg>
              )}
              {s.name}
            </button>
          ))}
        </div>

        <div className="rounded-[1.25rem] border border-black/[.06] bg-[#17171a] p-5 text-white" role="tabpanel">
          <div className="flex items-center gap-2.5">
            {L[it.name] && (
              <svg viewBox="0 0 24 24" className="size-5 text-white" fill="currentColor" aria-hidden="true">
                <path d={L[it.name].path} />
              </svg>
            )}
            <p className="font-semibold tracking-tight">{it.name}</p>
          </div>
          <p className="mt-1 text-[.8125rem] text-white/75">{it.where}</p>
          <pre className="mt-4 overflow-x-auto rounded-lg bg-black/30 p-3 font-mono text-[.75rem] leading-relaxed text-[#ececf1]">
            <code>{it.code.join('\n')}</code>
          </pre>
        </div>
      </div>
    </section>
  );
}
