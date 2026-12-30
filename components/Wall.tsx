'use client';
import { useEffect, useRef } from 'react';
import { Seat } from './ui';
const T = ({ at, id, bg, children }: { at: string; id: string; bg?: string; children: React.ReactNode }) => <div className="tile" data-tile={id} style={{ gridArea: at, background: bg }}>{children}</div>;
const Shot = ({ s, d = 0 }: { s: string; d?: number }) => <img className="pan" src={`/shots/${s}.jpg`} alt="" style={{ animationDelay: `-${d}s` }} />;
const LOOP = ['M160 36a54 54 0 0 1 54 54', 'M214 90a54 54 0 0 1-54 54', 'M160 144a54 54 0 0 1-54-54', 'M106 90a54 54 0 0 1 54-54'];
/** Everything he has built, on one wall, with a camera that never settles. */
export default function Wall() {
  const box = useRef<HTMLDivElement>(null), wall = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const b = box.current!, w = wall.current!; let a: Animation | null = null, seen = false; const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const build = () => {
      const p = a?.currentTime ?? 0; a?.cancel(); if (still) return; const W = b.clientWidth, H = b.clientHeight;
      const on = (id: string, z: number, dx = 0, dy = 0) => { const t = w.querySelector<HTMLElement>(`[data-tile="${id}"]`)!; const k = Math.min(W / t.offsetWidth, H / t.offsetHeight) * z; return `translate(${W / 2 - (t.offsetLeft + t.offsetWidth * (0.5 + dx)) * k}px,${H / 2 - (t.offsetTop + t.offsetHeight * (0.5 + dy)) * k}px) scale(${k})`; };
      const wide = (z: number, x: number, y: number) => `translate(${W / 2 - W * x * z}px,${H / 2 - H * y * z}px) scale(${z})`;
      // [drift from, drift to, seconds]; a hard cut between shots, a glide inside each
      const shots: [string, string, number][] = [[wide(1.02, 0.5, 0.5), wide(1.3, 0.56, 0.44), 2.6], [on('inspectra', 0.92, 0.04), on('inspectra', 1.02, -0.02, 0.03), 1.5], [on('latency', 0.86, -0.06), on('latency', 0.95), 1.6], [on('gpus', 0.86), on('gpus', 1.0, 0.03, -0.04), 1.5], [wide(2, 0.7, 0.3), wide(2, 0.42, 0.62), 1.8], [on('verify', 0.84), on('verify', 0.98), 1.6], [on('attn', 0.9), on('attn', 1.02), 1.3], [on('pingme', 1.02, -0.05), on('pingme', 0.92, 0.05), 1.4], [on('run', 0.84), on('run', 0.92, 0.03), 1.8], [on('softmax', 0.8), on('softmax', 0.96), 1.3], [on('solbot', 0.96, 0.05), on('solbot', 1.06), 1.4], [on('rank', 0.8), on('rank', 0.92), 1.4], [wide(1.5, 0.4, 0.6), wide(1.02, 0.5, 0.5), 2.2]];
      const total = shots.reduce((s, x) => s + x[2], 0); let t = 0; const kf: Keyframe[] = [];
      for (const [f, to, d] of shots) { kf.push({ transform: f, offset: t / total, easing: 'cubic-bezier(.3,.1,.3,1)' }); t += d; kf.push({ transform: to, offset: Math.min(1, t / total), easing: 'steps(1, end)' }); }
      a = w.animate(kf, { duration: total * 1000, iterations: Infinity }); a.currentTime = p; if (!seen) a.pause();
    };
    build(); const ro = new ResizeObserver(build); ro.observe(b);
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; b.classList.toggle('live', seen); seen ? a?.play() : a?.pause(); }, { threshold: 0.1 }); io.observe(b);
    return () => { ro.disconnect(); io.disconnect(); a?.cancel(); };
  }, []);
  return (
    <section className="pt-6">
      <div ref={box} className="wallbox relative aspect-video w-full overflow-hidden bg-white" role="img" aria-label="A moving wall of work: Inspectra, ping.me, SolBot, CPUInfer, TorchFeather and the image pipeline at Amazon">
        <div ref={wall} className="wall" aria-hidden="true">
          <T at="1/1/3/3" id="inspectra" bg="#faf9f5"><Shot s="inspectra" /></T>
          <T at="1/3/3/5" id="latency"><div className="w-[78cqw]"><p className="text-[7cqh] text-muted">seconds per image, at Amazon</p>{[['before', '100%', '120s', '#d8d8dc'], ['after', '23%', '28s', '#ff9f1a']].map(([k, w, v, c]) => <div key={k} className="mt-[5cqh] flex items-center gap-[2cqw] text-[7cqh]"><span className="w-[12cqw]">{k}</span><span className="h-[13cqh] flex-1"><span className="block h-full origin-left rounded-[2cqh]" style={{ width: w, background: c, animation: 'grow 3.2s linear .2s infinite both' }} /></span><b className="w-[11cqw] tabular-nums">{v}</b></div>)}</div></T>
          <T at="1/5/2/6" id="ic1" bg="#fff1ea"><img src="/icons/torchfeather.svg" alt="" className="h-[62cqh] rounded-[14cqh]" /></T>
          <T at="1/6/3/7" id="gpus" bg="#101a33"><div className="w-[74cqw]"><div className="grid grid-cols-2 gap-[5cqw]">{Array.from({ length: 8 }, (_, k) => <span key={k} className="grid aspect-[1.7] place-items-center rounded-[4cqw] font-mono text-[7cqw] text-white" style={{ background: ['#ff7a45', '#7a5cff', '#16a37b', '#ffb01f'][k >> 1], animation: `hopin 4s ease ${(k % 2) * 0.35 + (k >> 1) * 0.2}s infinite both` }}>{k}</span>)}</div><p className="mt-[7cqw] text-center font-mono text-[6.4cqw] text-white/60">dp 4 × tp 2</p></div></T>
          <T at="2/5/3/6" id="papers"><div className="text-center"><b className="block text-[34cqh] leading-none tracking-tighter">3</b><span className="text-[11cqh] text-muted">papers, 1 in review</span></div></T>
          <T at="3/1/5/2" id="attn" bg="#f3f0ff"><div className="grid w-[80cqw] grid-cols-6 gap-[2.4cqw]">{Array.from({ length: 36 }, (_, k) => { const i = Math.floor(k / 6), j = k % 6; return <i key={k} className="block aspect-square rounded-[2cqw]" style={{ background: j > i ? '#e4dff5' : `rgb(109 59 245 / ${(0.28 + ((i * 7 + j * 5) % 6) * 0.13).toFixed(2)})`, animation: j > i ? undefined : `hopin 5s ease ${(i * 0.28 + j * 0.05).toFixed(2)}s infinite both` }} />; })}</div></T>
          <T at="3/2/5/4" id="pingme" bg="#121212"><Shot s="pingme" d={3} /></T>
          <T at="3/4/5/6" id="verify" bg="#f5f3ee"><svg viewBox="0 0 320 180" className="size-full"><g fill="none" stroke="#d8d2c4" strokeWidth="9">{LOOP.map((d) => <path key={d} d={d} />)}</g><g fill="none" stroke="#ff9f1a" strokeWidth="9" strokeLinecap="round" strokeDasharray="16 44">{LOOP.map((d, k) => <path key={d} d={d} style={{ animation: 'dash 3.2s linear infinite', animationDelay: `${k * -0.3}s` }} />)}</g>{[[160, 36, 'generate'], [214, 90, 'verify'], [160, 144, 'gate'], [106, 90, 'refine']].map(([x, y, t]) => <g key={t as string}><rect x={(x as number) - 34} y={(y as number) - 13} width="68" height="26" rx="13" fill="#232f3e" /><text x={x as number} y={(y as number) + 4} fontSize="11" textAnchor="middle" fill="#fff">{t}</text></g>)}<text x="160" y="95" fontSize="15" fontWeight="700" textAnchor="middle" fill="#232f3e">74%</text></svg></T>
          <T at="3/6/4/7" id="ic2" bg="#e9efff"><img src="/icons/cpuinfer.svg" alt="" className="h-[62cqh] rounded-[14cqh]" /></T>
          <T at="4/6/5/7" id="ic3" bg="#17171a"><div className="flex h-[46cqh] items-center gap-[4cqh]">{[0, 1, 2, 3, 4, 5].map((k) => <i key={k} className="block h-full w-[6cqh] rounded-full bg-[#7df0c8]" style={{ animation: `bars ${0.7 + (k % 3) * 0.17}s ease-in-out ${k * 0.09}s infinite` }} />)}</div></T>
          <T at="5/1/7/3" id="run" bg="#17171a"><div className="w-[84cqw] font-mono text-[6.6cqh] leading-[1.75] text-white">{[['$', './cpuinfer model.gguf', '#ffb03a'], ['mmap', 'weights, no copy', '#3fe8b4'], ['rope', 'cos and sin tables', '#47a3ff'], ['attn', 'causal, grouped query', '#47a3ff'], ['mlp', 'SwiGLU', '#47a3ff'], ['→', '0.267 tok/s (patience)', '#ffe14d']].map(([k, v, c], n) => <p key={n} style={{ animation: `hopin 4.2s ease ${n * 0.28}s infinite both` }}><span className="inline-block w-[14cqw]" style={{ color: c }}>{k}</span>{v}</p>)}</div></T>
          <T at="5/3/7/4" id="softmax" bg="#0c0d10"><div className="flex h-[54%] w-[66%] items-end gap-[6%]">{[32, 100, 58, 20].map((h, k) => <i key={h} className="block flex-1 origin-bottom rounded-[5cqw]" style={{ height: `${h}%`, background: k === 1 ? '#7df0c8' : '#3a3f52', animation: `bars ${2.2 + k * 0.5}s ease-in-out infinite` }} />)}</div></T>
          <T at="5/4/7/6" id="solbot" bg="#05060f"><Shot s="solbot" d={5} /></T>
          <T at="5/6/7/7" id="rank" bg="#1f5eff"><div className="text-center text-white"><b className="block text-[19cqh] leading-none tracking-tighter">Top 100</b><span className="mt-[3cqh] block text-[7cqh]">Amazon ML, twice</span></div></T>
        </div>
      </div>
      <div className="wrap max-sm:px-0"><Seat id="reel" kind="is-chat" /></div>
    </section>
  );
}
