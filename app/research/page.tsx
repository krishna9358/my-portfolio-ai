import type { Metadata } from 'next';
import { papers, type Paper } from '@/content/site';
import { Rise, Seat, Words } from '@/components/ui';
import { Footer } from '@/components/Sections';
import Lab from '@/components/Lab';
import Looks from '@/components/Looks';
export const metadata: Metadata = { title: 'Research — Krishna Mohan', description: 'Three published papers, one under review, and an optimizer lab you can play with.' };
const more: Record<string, string[]> = {
  coffee: ['Why two models? The CNN turns a leaf into a list of features. XGBoost uses the list to pick the disease. Keeping them apart makes the classifier a choice you can test.', 'What I’d do next: keep the images and the features fixed and swap only the classifier. Then you know how much the decision rule matters.'],
  federated: ['What changes between the two? FedAvg averages the models each hospital trains. If one hospital’s patients look very different, its update can drag the average away.', 'FedProx adds a penalty for drifting too far from the shared model while training locally. Same sharing, calmer updates.'],
  news: ['Two choices that get mixed up. A multichannel model processes the same input in parallel. A multimodal model sees more kinds of input.', 'So when a score goes up, ask which one did it: a better way to combine features, or simply more information?'],
  aip: ['A website can’t tell your agent from a scraper. This draft gives agents an identity, ties it to a person and limits what each one may do.'],
};
const Links = ({ p }: { p: Paper }) => <p className="flex flex-wrap gap-2 pt-1">{p.href && <a className="quietbtn" href={p.href} target="_blank" rel="noopener">Paper ↗</a>}{p.bib && <a className="quietbtn" href={p.bib} download>BibTeX</a>}{p.code && <a className="quietbtn" href={p.code} target="_blank" rel="noopener">Code ↗</a>}</p>;
export default function Research() {
  const [looks, ...rest] = papers;
  return (<><main className="wrap pt-28"><Seat id="lab" kind="" className="mb-8" /><h1><Words text="Research" /></h1><p className="max-w-[44ch] text-muted">Papers on when models change their minds, and a small lab for watching optimizers get lost.</p>
    <section id="lab" className="mt-14 scroll-mt-20"><h2 className="text-[1.5rem] tracking-[-.03em]">One surface, three optimizers</h2><p className="mt-1 mb-6 max-w-[56ch] text-muted">Everyone starts from the black dot. Only the update rule changes.</p><Lab />
      <div className="mt-6 grid gap-x-12 gap-y-4 text-pretty sm:grid-cols-2"><p>Same start, different valley. <span className="text-muted">Set the learning rate to 0.10 and go to step 60. Gradient descent ends near 0.05. Adam settles in another valley, near 0.87.</span></p><p>So is Adam worse? No. <span className="text-muted">Change the surface, the start or the step count and the ranking changes. The surface is a bowl with six bumps and dips, and the gradient is exact.</span></p></div></section>
    <div className="mt-20">
      <section id={looks.id} className="case-row scroll-mt-20"><h2>{looks.venue}</h2><Rise className="case-body"><h3 className="paper-t">{looks.title}</h3><p className="text-muted">{looks.note}</p><Looks />
        <p><span>There are two ways to be wrong.</span> <span className="text-muted">A model can refuse something harmless, or help with something harmful. One combined score can hide both, so the study counts them apart and compares every request with itself across layouts.</span></p></Rise></section>
      {rest.map((p) => <section key={p.id} id={p.id} className="case-row scroll-mt-20"><h2>{p.venue}</h2><Rise className="case-body"><h3 className="paper-t">{p.title}</h3><p className="text-muted">{p.note}</p>{more[p.id].map((t) => { const i = t.search(/[.?:] /) + 1; return <p key={t}>{t.slice(0, i)} <span className="text-muted">{t.slice(i + 1)}</span></p>; })}{p.authors && <p className="text-[.8125rem] text-muted">{p.authors.split('Krishna Mohan').flatMap((s, i) => (i ? [<b key={i} className="font-medium text-ink">Krishna Mohan</b>, s] : [s]))}</p>}<Links p={p} /></Rise></section>)}</div>
  </main><Footer /></>);
}
