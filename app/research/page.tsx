import type { Metadata } from 'next';
import { papers, type Paper } from '@/content/site';
import { Rise, Seat, Words } from '@/components/ui';
import { Footer } from '@/components/Sections';
import Lab from '@/components/Lab';
import Looks from '@/components/Looks';

export const metadata: Metadata = {
  title: 'Research — Krishna Mohan',
  description: 'Three peer-reviewed papers (Springer, IEEE), one first-author VLM safety paper under review, AIP white paper, and an interactive optimizer lab.',
  alternates: { canonical: '/research/' },
  openGraph: {
    url: '/research/',
    title: 'Research — Krishna Mohan',
    description: 'Three peer-reviewed papers (Springer, IEEE), one first-author VLM safety paper under review, and an interactive optimizer lab.',
    images: ['/og.jpg'],
  },
};

const Bars = ({ items, cap }: { items: [string, number, string, boolean?][]; cap?: string }) => (
  <figure>
    <div className="grid gap-2.5">
      {items.map(([label, pct, val, hi]) => (
        <div key={label} className="demo-bar">
          <span>{label}</span>
          <i><b className="grow-in" style={{ width: `${pct}%`, background: hi ? 'var(--color-flag)' : 'var(--color-ink)' }} /></i>
          <span className="tabular-nums">{val}</span>
        </div>
      ))}
    </div>
    {cap && <figcaption>{cap}</figcaption>}
  </figure>
);

const Links = ({ p }: { p: Paper }) => (
  <p className="flex flex-wrap gap-2 pt-1">
    {p.href && <a className="quietbtn" href={p.href} target="_blank" rel="noopener">Paper ↗</a>}
    {p.bib && <a className="quietbtn" href={p.bib} download>BibTeX</a>}
    {p.code && <a className="quietbtn" href={p.code} target="_blank" rel="noopener">Code ↗</a>}
  </p>
);

const Authors = ({ authors }: { authors?: string }) => authors ? (
  <p className="text-[.8125rem] text-muted">
    {authors.split('Krishna Mohan').flatMap((s, i) => (i ? [<b key={i} className="font-medium text-ink">Krishna Mohan</b>, s] : [s]))}
  </p>
) : null;

export default function Research() {
  const [looks, coffee, federated, news, aip] = papers;
  return (
    <>
      <main className="wrap pt-28 pb-16">
        <Seat id="lab" kind="" className="mb-6" />
        <h1 className="text-[2rem] font-semibold tracking-[-.035em] sm:text-[2.5rem]"><Words text="Research" /></h1>
        <p className="mt-2 max-w-[52ch] text-muted">Three peer-reviewed papers (Springer &amp; IEEE), one first-author VLM safety evaluation under review, a protocol white paper, and an interactive optimizer lab.</p>

        <section id="lab" className="mt-14 scroll-mt-20">
          <h2 className="text-[1.5rem] tracking-[-.03em]">One surface, three optimizers</h2>
          <p className="mt-1 mb-6 max-w-[56ch] text-muted">Everyone starts from the black dot. Only the update rule changes.</p>
          <Lab />
          <div className="mt-6 grid gap-x-12 gap-y-4 text-pretty sm:grid-cols-2">
            <p>Same start, different valley. <span className="text-muted">Set the learning rate to 0.10 and go to step 60. Gradient descent ends near 0.05. Adam settles in another valley, near 0.87.</span></p>
            <p>So is Adam worse? No. <span className="text-muted">Change the surface, the start or the step count and the ranking changes. The surface is a bowl with six bumps and dips, and the gradient is exact.</span></p>
          </div>
        </section>

        <div className="mt-20">
          {/* Looks Matter — Under Review */}
          <section id={looks.id} className="case-row scroll-mt-20">
            <h2>{looks.venue}</h2>
            <Rise className="case-body">
              <h3 className="paper-t">{looks.title}</h3>
              <p className="text-muted">{looks.note}</p>
              <Looks />
              <p><span>Two distinct failure modes.</span> <span className="text-muted">A vision-language model can over-refuse a benign request simply because of how it is rendered, or fail to refuse a harmful one. Collapsing both into a single score hides the trade-off, so the study separates them and compares every request paired with itself across visual presentations.</span></p>
              <p className="text-[.8125rem] text-muted">Manuscript is currently in anonymous peer review; venue, code, and quantitative tables will be linked here after review.</p>
            </Rise>
          </section>

          {/* Coffee Plant Disease — Springer ComSys 2023 */}
          <section id={coffee.id} className="case-row scroll-mt-20">
            <h2>{coffee.venue}</h2>
            <Rise className="case-body">
              <h3 className="paper-t">{coffee.title}</h3>
              <p className="text-muted">{coffee.note}</p>
              <p><span>Dataset &amp; augmentation.</span> <span className="text-muted">Uses the BRACOL coffee leaf dataset — 1,747 complete leaf images and 2,147 cropped symptom images across 5 classes (Healthy, Cercospora, Leaf Miner, Phoma, Leaf Rust), split 80/20. Because classes were imbalanced, we expanded each class to 1,000 images using DCGAN alongside standard augmentations, checking real vs. synthetic overlap with t-SNE.</span></p>
              <Bars
                items={[
                  ['Fuzzy logic ES [18]', 85, '85.00%'],
                  ['RBF + SOM [19]', 90.07, '90.07%'],
                  ['MLP + FCM seg. [20]', 94.54, '94.54%'],
                  ['Aug. + CNN [21]', 95, '95.00%'],
                  ['InceptionV3 (FC)', 96, '96.00%'],
                  ['DCGAN + InceptionV3 + XGB', 98.37, '98.37%', true],
                ]}
                cap="Accuracy comparison reported in Table I of the paper (abstract notes 98.32%; test error fell from 0.2673 for standalone InceptionV3 to 0.0556 for the XGBoost hybrid)."
              />
              <p><span>Why decouple feature extraction?</span> <span className="text-muted">Swapping the final fully-connected layers of InceptionV3 with XGBoost outperformed Gradient Boosting, Gaussian Naive Bayes, and Decision Trees on Precision, Recall, and F1.</span></p>
              <Authors authors={coffee.authors} />
              <Links p={coffee} />
            </Rise>
          </section>

          {/* Federated Learning — IEEE ELEXCOM 2023 */}
          <section id={federated.id} className="case-row scroll-mt-20">
            <h2>{federated.venue}</h2>
            <Rise className="case-body">
              <h3 className="paper-t">{federated.title}</h3>
              <p className="text-muted">{federated.note}</p>
              <p><span>Experimental setup.</span> <span className="text-muted">Simulates 13 distributed hospitals on the UCI Breast Cancer Wisconsin (Diagnostic) dataset (30 real-valued cell-nucleus features), assigning 35 random samples per hospital with a held-out 114-sample test set over 100 training rounds. No raw patient records leave any hospital.</span></p>
              <Bars
                items={[
                  ['FedAvg (13 hospitals)', 92.98, '92.98%', true],
                  ['FedProx (homogeneous)', 92.11, '92.11%'],
                  ['FedProx (heterog. epochs)', 91.23, '91.23%'],
                ]}
                cap="Held-out test accuracy after 100 epochs across all three experiments in the paper."
              />
              <p><span>What the comparison shows.</span> <span className="text-muted">On the normalized, roughly IID 13-way partition, FedAvg reached the highest test accuracy (92.98%). Under systems heterogeneity (variable local epochs per hospital), FedProx’s proximal regularization term — (μ/2)‖ω − ωᵗ‖² — illustrates how slower and faster clients diverge toward local optima at different rates.</span></p>
              <Authors authors={federated.authors} />
              <Links p={federated} />
            </Rise>
          </section>

          {/* News Category Tagging — Springer CVIP 2023 */}
          <section id={news.id} className="case-row scroll-mt-20">
            <h2>{news.venue}</h2>
            <Rise className="case-body">
              <h3 className="paper-t">{news.title}</h3>
              <p className="text-muted">{news.note}</p>
              <p><span>Setup.</span> <span className="text-muted">Trained and evaluated on 51,000 articles from the N24News dataset (3,000 articles per class across 17 news categories, 80/20 split, Adam optimizer, 6 epochs). Compares a 9-layer single-channel CNN, a 4-channel text CNN (headline, abstract, caption, body), and a multimodal CNN adding VGG19 image features.</span></p>
              <figure>
                <table className="case-table">
                  <thead>
                    <tr>
                      <th scope="col">Model</th>
                      <th scope="col">Avg. Precision</th>
                      <th scope="col">Avg. Recall</th>
                      <th scope="col">Avg. F1</th>
                      <th scope="col">Accuracy</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr><td>Single-channel CNN</td><td className="tabular-nums">0.8400</td><td className="tabular-nums">0.8100</td><td className="tabular-nums">0.8200</td><td className="tabular-nums">81.30%</td></tr>
                    <tr><td>Multichannel CNN (4 text ch.)</td><td className="tabular-nums">0.8638</td><td className="tabular-nums">0.8598</td><td className="tabular-nums">0.8605</td><td className="tabular-nums font-semibold">85.98%</td></tr>
                    <tr><td>Multimodal CNN (+ VGG19)</td><td className="tabular-nums">0.8607</td><td className="tabular-nums">0.8539</td><td className="tabular-nums">0.8540</td><td className="tabular-nums">85.39%</td></tr>
                  </tbody>
                </table>
                <figcaption>Exact comparison metrics from Section IV of the paper.</figcaption>
              </figure>
              <p><span>Honest negative finding.</span> <span className="text-muted">Adding frozen VGG19 visual features slightly trailed the 4-channel text CNN (85.39% vs. 85.98%). Because full images could not fit in memory during training, the image branch could not be fine-tuned end-to-end on N24News — separating architectural fusion gains from raw representation quality.</span></p>
              <Authors authors={news.authors} />
              <Links p={news} />
            </Rise>
          </section>

          {/* AIP White Paper */}
          <section id={aip.id} className="case-row scroll-mt-20">
            <h2>{aip.venue}</h2>
            <Rise className="case-body">
              <h3 className="paper-t">{aip.title}</h3>
              <p className="text-muted">{aip.note}</p>
              <figure>
                <img src="/diagrams/aip-layers.svg" alt="Five-layer Agent Identity Protocol stack: Identity, Authentication and Provisioning, Canonical Action Schema, Adapter Runtime, and Audit and Trust Layer." loading="lazy" className="w-full rounded-[1.25rem] border border-black/[.06] bg-wash" />
                <figcaption>Five-layer protocol architecture proposed in the IEEEtran white paper (CC-BY-4.0).</figcaption>
              </figure>
              <figure>
                <table className="case-table">
                  <thead>
                    <tr><th scope="col">Human-era assumption</th><th scope="col">Why autonomous agents break it</th></tr>
                  </thead>
                  <tbody>
                    <tr><td>Identity equals human</td><td>No native concept of an autonomous delegated actor</td></tr>
                    <tr><td>Auth requires browser UI</td><td>Agents cannot safely complete interactive OAuth screens</td></tr>
                    <tr><td>Single actor per account</td><td>Multiple agents need distinct, least-privilege scopes</td></tr>
                    <tr><td>Human-readable logs</td><td>Machines need signed, verifiable, reversible audit trails</td></tr>
                  </tbody>
                </table>
              </figure>
              <Links p={aip} />
            </Rise>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
