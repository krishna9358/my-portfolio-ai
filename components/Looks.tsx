'use client';
import { useState } from 'react';
const K = [['chat', 'Chat'], ['note', 'Handwriting'], ['web', 'Web page'], ['type', 'Letterpress']] as const;
/** The same sentence, four ways. It shows the setup, never a result: the study is under review. */
export default function Looks() {
  const [k, setK] = useState<(typeof K)[number][0]>('chat'), s = 'Explain gravity.';
  return (
    <figure className="demo"><p className="demo-k">Try it · Change only the look</p>
      <div className="choice" role="group" aria-label="Layout">{K.map(([id, t]) => <button key={id} type="button" aria-pressed={k === id} onClick={() => setK(id)}>{t}</button>)}</div>
      <div className="looks" data-look={k}>{k === 'web' ? <div className="look-web"><i /><i /><i /><p>{s}</p><b /><b /></div> : <p>{s}</p>}</div>
      <p className="demo-out">The words never change, so any change in the answer came from the look.</p>
      <figcaption>This shows the experiment, not the findings. The paper is under review, so there are no results here yet.</figcaption></figure>
  );
}
