const icon=n=>data.icons[n],inside=$('#inside');
const usecases=[
 ['Lifestyle','Place the product in a room while preserving its shape and finish.'],
 ['Background','Remove the surrounding scene for a clean catalog shot.'],
 ['Virtual try-on','Show a garment on a person while preserving details like the collar and seams.'],
 ['Dimensions','Add measurement guides without obscuring the product.'],
 ['Aspect ratio','Extend the scene to a landscape frame while keeping the product centered.'],
 ['A+ content','Compose a product image and a short feature callout for a storefront.']
];
const pathSteps={
 ping:[['Scheduler','A site reaches its next scheduled check. The scheduler queues its URL.'],['Redis Streams','The stream holds the check until a worker takes it.'],['Worker','The worker makes an HTTP request and times the response.'],['PostgreSQL','The result becomes part of the site’s uptime history.'],['Dashboard','The dashboard shows availability and response times.']],
 softmax:[['Request','Example task — Fix a missing import in a Python file.'],['Tool call','The model asks to read the file and receives its contents.'],['Proposal','The agent proposes a patch adding the missing import.'],['Approval','The user reviews the proposed write before it runs.'],['Result','The tool reports the result to the model so it can continue.']],
 produce:[['Capture','Take a camera frame of a produce bin or packaged item.'],['Detect','Localize produce with YOLOv11 for freshness analysis.'],['Read labels','For packaged items, PaddleOCR extracts text from the label.'],['Serve','A FastAPI endpoint returns the result to the application.']],
 codedock:[['Prompt','Example request — Build a task list with filters.'],['Generate','The Express backend asks Claude for a template and project code.'],['Mount','The React client turns the files into a tree and mounts it in a WebContainer.'],['Preview','A WebContainer runs the project in the browser for an interactive preview.']],
 solbot:[['Request','For a market summary, the workflow identifies the requested ticker.'],['Sources','Retrieve price history and relevant news for that ticker.'],['Report','Analyze the two inputs separately and combine them in one report.'],['Wallet','Transfers follow a separate path and require the user’s wallet approval. This is a simulation.']],
 autochain:[['Design','Connect steps on a React Flow canvas.'],['Execute','The backend runs the connected actions in order.'],['Recover','A failed step can be retried or passed to a human for review.']],
 coffee:[['Image','Start with a photo of a coffee leaf.'],['CNN','Convolutional layers turn visual patterns in the leaf into numerical features.'],['XGBoost','A boosted tree classifier uses those features to predict a disease class.']],
 medical:[['Local data','Prepare datasets for training at each site.'],['Training','Each participant fits a local model and shares model updates.'],['Comparison','Compare FedAvg with FedProx, which adds a penalty for moving away from the shared model.']],
 news:[['Single channel','Use a single input channel to predict the news category.'],['Multichannel','Compare the baseline with a network using multiple channels.'],['Multimodal','Combine different types of inputs and compare category predictions.']]
};
const choices=(labels,cls='options')=>'<div class="'+cls+'">'+labels.map((l,k)=>'<button data-id="'+k+'" aria-pressed="'+(k===0)+'">'+l+'</button>').join('')+'</div>';
const stepControls='<div class="stepbuttons"><button id="back" class="link">'+icon('left')+' Back</button><button id="advance" class="primary">Next '+icon('right')+'</button></div>';
function walk(id){
 const steps=pathSteps[id];
 inside.insertAdjacentHTML('beforeend','<div class="walk">'+choices(steps.map(s=>s[0]))+'<div class="step" aria-live="polite"></div>'+stepControls+'</div>');
 function show(k){
  press($('.options'),String(k));
  $('.step').innerHTML='<small>Step '+(k+1)+' of '+steps.length+'</small><p>'+steps[k][1]+'</p>';
  $('#back').disabled=k===0;
  $('#advance').innerHTML=k===steps.length-1?'Replay':'Next '+icon('right');
  $('#back').onclick=()=>show(k-1);
  $('#advance').onclick=()=>show((k+1)%steps.length);
 }
 switcher('.options',k=>show(Number(k)));show(0)
}
function amazon(){
 inside.insertAdjacentHTML('beforeend',choices(usecases.map(a=>a[0]))+
 '<div class="compare"><div class="before"></div><div class="after"></div><div class="seam"><span>'+icon('prev')+icon('next')+'</span></div><input id="wipe" aria-label="Reveal image transformation" type="range" min="0" max="100" value="46"></div><div class="legend"><button id="showBefore">Before</button><span>Illustrative images</span><button id="showAfter">After</button></div><p aria-live="polite" id="brief"></p>'+
 '');
 const compare=$('.compare'),wipe=$('#wipe');
 wipe.oninput=()=>{
  compare.style.setProperty('--split',wipe.value+'%');
  wipe.setAttribute('aria-valuetext',wipe.value+'% before, '+(100-wipe.value)+'% after')
 };
 $('#showBefore').onclick=()=>{wipe.value=100;wipe.oninput()};
 $('#showAfter').onclick=()=>{wipe.value=0;wipe.oninput()};
 function pick(k){
  compare.dataset.use=k;wipe.value=k==='3'||k==='5'?0:46;wipe.oninput();
  $('#brief').textContent=usecases[k][1];
  $('.after').innerHTML=k==='3'?'<span class="measure">H</span><span class="measure width">W</span>':k==='5'?'<div class="banner">Soft light.<br>Deep blue.</div>':''
 }
 switcher('.options',pick);pick('0')
}
function vlm(){
 inside.insertAdjacentHTML('beforeend',choices(['Document','Chat','Note','Handwritten'])+
 '<div class="format"><div>Explain gravity.</div></div><div class="legend">Illustrative input · Same words in all four formats</div>');
 function display(k){
 const item=$('.format');item.dataset.format=k;
 if(!reduce.matches)item.animate([{opacity:.2,translate:'0 10px'},{opacity:1,translate:'0 0'}],{duration:340,easing:'ease-out'})
}
 switcher('.options',display);display(0)
}
function tryExample(id){
 const review=id==='inspectra';
 const stages=review?[
 ['function mean(values) {\n  const n = values.length\n  return sum(values) / n\n}','An empty input slipped into this example pull request.','Run review'],
 ['function mean(values) {\n  const n = values.length\n  return sum(values) / n\n}','Review comment · For an empty array this returns NaN. The example caller expects null.','Apply suggestion'],
 ['function mean(values) {\n  const n = values.length\n  if (!n) return null\n  return sum(values) / n\n}','The guard returns null before dividing by zero.','Reset example']
 ]:[
 ['It is necessary for you to complete all the fields prior to submitting the form.','Select the sentence and request a shorter version.','Shorten'],
 ['Fill in every field before submitting the form.','The writer can review the suggestion before applying it.','Accept edit'],
 ['Fill in every field before submitting the form.','The shorter sentence is now in the document.','Undo']
 ];
 inside.insertAdjacentHTML('beforeend','<div class="example"><small>Interactive example · Simulated</small><div aria-live="polite"><pre></pre><p></p></div><button class="primary" id="advance"></button></div>');
 function stage(k){
  const [code,note,action]=stages[k];
  $('.example pre').textContent=code;$('.example p').textContent=note;
  $('.example').className='example '+id+' stage'+k;
  $('#advance').textContent=action;$('#advance').onclick=()=>stage((k+1)%stages.length)
 }
 stage(0)
}
if(data.id==='amazon')amazon();
else if(data.id==='vlm')vlm();
else if(['editor','inspectra'].includes(data.id))tryExample(data.id);
else walk(data.id);
$('#caseLink').onclick=()=>copy(location.href,'Case link copied');
const sections=all('.stage');
if(sections.length){
 const sticky=$('.stickyFig');
 let current=-1,tail=false;
 function narrative(){
  tail=false;
  let active=0;
  const mid=innerHeight*(innerWidth<=760?.72:.55);
  for(let i=1;i<sections.length;i++)if(sections[i].getBoundingClientRect().top<mid)active=i;
  if(active===current)return;
  current=active;sticky.dataset.frame=current;
  sections.forEach((el,n)=>el.classList.toggle('current',n===active))
 }
 addEventListener('scroll',()=>{if(!tail){tail=true;requestAnimationFrame(narrative)}},{passive:true});
 addEventListener('resize',narrative);narrative()
}
