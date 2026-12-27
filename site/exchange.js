// The two hands are printed as an ordered screen of pixels.
// A moving band resamples the ink. Pointer and touch events send a ripple through it.
(()=>{
 const photo=$('#photons'),canvas=$('#hands'),ctx=canvas.getContext('2d');
 const control=$('#motion'),hero=$('.cover'),field=$('.handframe'),word=$('#roleword');
 const roleNames=['Applied Scientist','ML Engineer','Software Engineer'];
 const bayer=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
 let cols,rows,art=[],w,h,mobile,screen,overlay;
 let visible=true,paused=reduce.matches,raf=0,clock=0,prev=0,progress=0,resizeReq;
 let px=-500,py=-500,flash=-20,originX=0,originY=0;
 let current=0,changed=0,ready=false;
 const ground=['#31500b','#47670d','#61870e','#779c15','#56770e'];
 const bright=['#6f9813','#98c521','#a9dc21','#cef93f','#85ae12'];
 const clamp=(v)=>Math.max(0,Math.min(1,v));
 function sample(){
  const rect=canvas.getBoundingClientRect();
  w=rect.width;h=rect.height;
  if(!w||!h||!photo.naturalWidth)return;
  const d=Math.min(2.5,devicePixelRatio||1);
  canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
  mobile=innerWidth<=760;
  const step=mobile?2.25:Math.max(2.4,Math.min(3.2,w/510));
  cols=Math.floor(w/step);rows=Math.floor(h/step);
  screen=document.createElement('canvas');screen.width=cols;screen.height=rows;
  const sc=screen.getContext('2d',{willReadFrequently:true});
  sc.imageSmoothingQuality='high';
  // Each half gets its own margin for the blinking square in the middle.
  const gap=mobile?8:12;
  const half=(cols-gap)/2;
  sc.fillStyle='white';sc.fillRect(0,0,cols,rows);
  sc.drawImage(photo,0,0,1086,724,0,0,half,rows);
  sc.drawImage(photo,1086,0,1086,724,half+gap,0,half,rows);
  let source;
  try{source=sc.getImageData(0,0,cols,rows).data}
  catch{photo.style.opacity=1;return}
  const dx=canvas.width/cols,dy=canvas.height/rows;
  art=[];overlay=document.createElement('canvas');
  overlay.width=canvas.width;overlay.height=canvas.height;
  const ink=overlay.getContext('2d');
  for(let j=0;j<rows;j++){
   for(let i=0;i<cols;i++){
    const l=source[4*(i+j*cols)]/255;
    if(l>.965)continue;
    const noise=((Math.imul(i,3739)^Math.imul(j,1487))%257)/257;
    const m=(bayer[(i%4)+4*(j%4)]+.22+noise*.6)/16;
    const k=Math.min(1,Math.pow((1-l)*1.13,.95));
    if(m>k)continue;
    const x=Math.round(i*dx),y=Math.round(j*dy);
    const size=Math.max(.73,Math.min(1,k*.38+.68));
    const sx=Math.max(1,Math.round((i+size)*dx)-x),sy=Math.max(1,Math.round((j+size)*dy)-y);
    const tone=k>.72?0:k>.50?1:k>.27?4:k>.14?2:3;
    ink.fillStyle=ground[tone];ink.fillRect(x,y,sx,sy);
    art.push({x,y,sx,sy,i,j,noise,tone})
   }
  }
  ready=true;photo.style.opacity=0;
  draw();schedule()
 }
 function title(){
  const index=Math.floor(clock/4.6)%roleNames.length;
  if(index!==current){current=index;changed=clock;word.textContent=roleNames[index]}
  const f=(clock-changed)/.46;
  if(f<1){
   const name=roleNames[index];
   const cut=Math.floor(f*(name.length+4));let out='';
   const glyphs=':/?+*%×';
   for(let i=0;i<name.length;i++){
    out+=(i<cut||name[i]===' ')?name[i]:i<cut+3?glyphs[(i+Math.floor(clock*25))%glyphs.length]:''
   }
   word.textContent=out
  }else if(word.textContent!==roleNames[index])word.textContent=roleNames[index]
 }
 function draw(){
  const W=canvas.width,H=canvas.height;
  ctx.clearRect(0,0,W,H);
  const intro=paused?1:clamp(clock/.85);
  const dx=W/cols,dy=H/rows;
  const ripple=(clock-flash);
  const reach=mobile?24:36;
  const center=((clock*.13+.055)%1.3)*1.23-.23;
  const amount=paused?0:progress;
  if(intro===1&&amount===0)ctx.drawImage(overlay,0,0);
  if(paused)return;
  for(let i=0;i<art.length;i++){
   const p=art[i],X=p.i/cols;
   const band=(X-center)*11;
   const active=Math.abs(band)<1;
   let hot=0;
   if(Math.abs(px-p.i)<reach&&Math.abs(py-p.j)<reach)hot=clamp(1-Math.hypot(px-p.i,py-p.j)/reach);
   let ring=0;
   if(ripple>=0&&ripple<1.65)ring=clamp(1-Math.abs(Math.hypot(p.i-originX,p.j-originY)-ripple*cols*.57)/12)*(1-ripple/1.65);
   if(intro===1&&amount===0&&!active&&!hot&&!ring)continue;
   const f=active?(1-band*band):0;
   const h=clamp(f*.72+hot*1.6+ring*1.45);
   const start=clamp((intro*1.4-Math.min(X,1-X)*.72)*1.45);
   const dissolve=clamp(amount*(.63+p.noise*.7));
   if(start<p.noise*.55||p.noise<dissolve*.72)continue;
   const jitter=(1-start)**2*28+dissolve**2*29+hot**2*4+ring*3;
   if(intro===1&&amount===0&&jitter>.12)ctx.clearRect(p.x,p.y,p.sx,p.sy);
   const x=jitter?Math.round(p.x+dx*jitter*(p.noise-.5)*2):p.x;
   const y=jitter?Math.round(p.y+dy*jitter*Math.sin(p.noise*14+clock*2)):p.y;
   ctx.fillStyle=h>p.noise*.7+.17?bright[p.tone]:ground[p.tone];ctx.fillRect(x,y,p.sx,p.sy)
  }
 }
 function frame(now){
  raf=0;if(!visible||document.hidden||paused||!ready)return;
  if(now-prev>32){
   clock+=Math.min(.075,(now-prev)/1000);prev=now;
   title();draw()
  }
  schedule()
 }
 function schedule(){if(ready&&visible&&!document.hidden&&!paused&&!raf)raf=requestAnimationFrame(frame)}
 function sync(){
  control.setAttribute('aria-label',paused?'Play homepage animation':'Pause homepage animation');control.title=control.getAttribute('aria-label');
  hero.classList.toggle('freeze',paused);
  if(paused){word.textContent=roleNames[current];if(ready)draw()}else schedule()
 }
 function aim(e){
  const r=canvas.getBoundingClientRect();px=(e.clientX-r.left)*cols/r.width;py=(e.clientY-r.top)*rows/r.height
 }
 canvas.onpointermove=aim;canvas.onpointerdown=e=>{aim(e);originX=px;originY=py;flash=clock};
 canvas.onpointerleave=()=>{px=py=-500};
 canvas.onpointerup=e=>{if(e.pointerType!=='mouse')px=py=-500};
 control.onclick=()=>{paused=!paused;sync()};
 reduce.addEventListener('change',()=>{paused=reduce.matches;sync()});
 document.addEventListener('visibilitychange',schedule);
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;schedule()}).observe(hero);
 new ResizeObserver(()=>{cancelAnimationFrame(resizeReq);resizeReq=requestAnimationFrame(sample)}).observe(canvas);
 function update(){
  const r=field.getBoundingClientRect();
  progress=clamp((-r.y+r.height*.17)/(r.height*.97));
  const dark=$('#experiment').getBoundingClientRect();
  document.body.classList.toggle('onblack',dark.top<40&&dark.bottom>40)
 }
 window.addEventListener('scroll',update,{passive:true});
 update();sync();
 if(photo.complete)sample();else photo.onload=sample
})();
