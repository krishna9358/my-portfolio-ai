// A particle illustration of noise resolving into detail, not model output.
(() => {
 const bird=document.querySelector('#bird'), canvas=document.querySelector('#dust');
 const ctx=canvas.getContext('2d'), range=document.querySelector('#signal'), pause=document.querySelector('#pause');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let running=!reduce.matches, visible=true, last=0, frame=0, time=0, signal=reduce.matches?90:60, particles=[], mx=0, my=0;
 let state=447;
 function rnd(){state=(state*16807)%2147483647;return state/2147483647}
 function sample(){
  const buffer=document.createElement('canvas');
  buffer.width=340;buffer.height=252;
  const src=buffer.getContext('2d',{willReadFrequently:true});
  src.drawImage(bird,0,0,340,252);
  let rgba;
  try{rgba=src.getImageData(0,0,340,252).data}
  catch{ // Some browsers restrict sampling in a local file preview.
   rgba=new Uint8ClampedArray(340*252*4).fill(255);
   for(let i=0;i<12500;i++){
    const x=90+Math.floor(rnd()*240),y=Math.floor(90+(rnd()-.5)*120+55*Math.sin(x/58));
    if(y>=0)rgba[4*(y*340+x)]=60
   }
  }
  for(let y=0;y<252;y++)for(let x=0;x<340;x++){
   const ink=1-rgba[(y*340+x)*4]/255;
   if(ink<.08||rnd()>.37)continue;
   const X=x/340*720,Y=y/252*534;
   particles.push({x:X,y:Y,dx:(rnd()-.46)*860,dy:(rnd()-.5)*610,size:.65+2.3*rnd()**2,phase:rnd()*6.28,ink,
    // A few points always remain in motion around the edge of the reconstruction.
    free:rnd()<(.023+.079*(X/720)**3),ttl:2+rnd()*3})
  }
  resize()
 }
 function draw(){
  let f=signal/100, edge=-85+f*884;
  ctx.clearRect(-72,-64,915,662);
  const percent=edge/7.2;
  bird.style.maskImage='linear-gradient(90deg,black '+(percent-8)+'%,transparent '+(percent+8)+'%)';
  range.value=Math.round(signal);
  range.style.setProperty('--signal',signal+'%');
  ctx.fillStyle='#1649eb';
  for(const p of particles){
   const scatter=Math.max(0,Math.min(1,(p.x-edge+72)/146));
   if(!p.free&&!scatter)continue;
   const drift=(time/p.ttl+p.phase)%1;
   const t=p.free?Math.max(scatter,drift):scatter;
   const s=p.size*(1+t*.8);
   const x=p.x+(p.dx*(1-f)*.9+40+mx*32+Math.sin(p.phase+time*1.3)*46)*t+(p.free?drift*56:0);
   const y=p.y+(p.dy*(.15+(1-f)*.84)+my*23+Math.cos(time+p.phase)*31)*t;
   let a=p.ink*(p.free?Math.sin(drift*Math.PI):Math.min(1,scatter*2.6))*(1-t*.42);
   a*=Math.min(1,(844-x)/75,(x+70)/80,(y+64)/60,(595-y)/75);
   if(a<=.03)continue;
   ctx.globalAlpha=a;ctx.fillRect(x-s*.5,y-s*.5,s,s)
  }
  ctx.globalAlpha=1
 }
 function resize(){
  const d=Math.min(2,devicePixelRatio);
  canvas.width=canvas.clientWidth*d;canvas.height=canvas.clientHeight*d;
  ctx.setTransform(canvas.width/914.4,0,0,canvas.height/662.16,canvas.width/12.7,canvas.height*.12/1.24);
  draw();
 }
 let angle=-.75;
 function animation(now){
  const diff=(now-last)/1000;
  if(diff>=.027){
   let dt=Math.min(.08,diff);last=now;time+=dt;
   angle+=dt*.88;
   const goal=80+19*Math.sin(angle);
   signal+=(goal-signal)*Math.min(1,dt*5);draw()
  }
  frame=requestAnimationFrame(animation)
 }
 function sync(){
  cancelAnimationFrame(frame);
  pause.classList.toggle('paused',!running);
  pause.setAttribute('aria-label',running?'Pause particle animation':'Play particle animation');
  if(running&&visible&&document.querySelector('.bird').dataset.pos==='0'&&!document.hidden){last=performance.now();frame=requestAnimationFrame(animation)}
  else draw()
 }
 range.addEventListener('input',()=>{running=false;signal=Number(range.value);sync()});
 pause.onclick=()=>{running=!running;if(running)angle=Math.asin(Math.min(1,Math.max(-1,(signal-80)/19)));sync()};
 reduce.addEventListener('change',()=>{running=!reduce.matches;if(!running)signal=90;sync()});
 document.addEventListener('visibilitychange',sync);
 document.addEventListener('gallerychange',sync);
 document.querySelector('.scene').addEventListener('pointermove',event=>{
  if(!running)return;
  const r=canvas.getBoundingClientRect();
  mx=(event.clientX-r.x)/r.width*2-1;my=(event.clientY-r.y)/r.height*2-1;
 });
 new ResizeObserver(resize).observe(canvas);
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(canvas);
 if(bird.complete&&bird.naturalWidth)sample();else bird.onload=sample;
 sync()
})();
