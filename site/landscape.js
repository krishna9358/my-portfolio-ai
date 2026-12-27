// A fixed test function with three peaks and two valleys.
const terms=[
 [1.28,-.91,-.42,.34,.43],[1.57,.29,-.83,.45,.32],
 [.83,1.11,.60,.40,.39],[.47,-1.28,.99,.32,.56],
 [-.64,.19,.38,.49,.37],[-.27,-.28,-.5,.33,.35]
];
function loss(x,z){
 let y=.64+.088*(x*x+z*z);
 for(const [a,u,v,r,t] of terms)y+=a*Math.exp(-.5*(((x-u)/r)**2+((z-v)/t)**2));
 return y
}
function grad(x,z){
 let dx=.176*x,dz=.176*z;
 for(const [a,u,v,r,t] of terms){
  const e=a*Math.exp(-.5*(((x-u)/r)**2+((z-v)/t)**2));
  dx-=e*(x-u)/r**2;dz-=e*(z-v)/t**2
 }
 return [dx,dz]
}
function solve(method,lr){
 let x=.475,z=-.76,dx=0,dz=0,vx=0,vz=0;
 const points=[];
 for(let i=1;i<=61;i++){
  points.push([x,z,loss(x,z)]);
  let [a,b]=grad(x,z);
  if(method==='momentum'){dx=.82*dx+a;dz=.82*dz+b;a=dx;b=dz}
  if(method==='adam'){
   dx=.9*dx+.1*a;dz=.9*dz+.1*b;
   vx=.999*vx+.001*a*a;vz=.999*vz+.001*b*b;
   const alpha=Math.sqrt(1-.999**i)/(1-.9**i);
   a=alpha*dx/(Math.sqrt(vx)+1e-8);b=alpha*dz/(Math.sqrt(vz)+1e-8)
  }
  x=Math.max(-1.72,Math.min(1.72,x-lr*a));
  z=Math.max(-1.52,Math.min(1.52,z-lr*b))
 }
 return points
}

;(()=>{
const canvas=document.querySelector('#landscape');
if(!canvas)return;
const ctx=canvas.getContext('2d'), $=s=>document.querySelector(s);
const lab=!!$('#iterations'),pref=matchMedia('(prefers-reduced-motion:reduce)');
const count=60;
let fidelity=1,slow=0;
const palette=Array.from({length:101},(_,i)=>{
 const mix=i/100;
 return 'rgb('+Math.round(17+120*mix)+','+Math.round(23+153*mix)+','+Math.round(16+26*mix)+')' 
});
let width,height,mesh,visible=false,frame=0,last=0,t=0,paused=pref.matches,angle=-.44,pitch=.55;
let start=null,velocity=0,offset=0,scrollTurn=0,method='gd',lr=.06;
let track=solve(method,lr),sample=paused?60:0;
let mx=0,my=0;
const cap=(v,l,h)=>Math.max(l,Math.min(h,v));
const sin=Math.sin,cos=Math.cos;
function prepare(){
 const mobile=width<450,n=Math.round((mobile?92:135)*fidelity),m=Math.round((mobile?68:101)*fidelity);
 // Heights and local slope are fixed while the camera moves.
 mesh={n,m,rows:[]};
 for(let j=0;j<=m;j++){
  const row=[];
  for(let i=0;i<=n;i++){
   const x=(i/n-.5)*3.44,z=(j/m-.5)*3.04;
   const [dx,dz]=grad(x,z),y=loss(x,z);
   const light=cap((-.45*dx-.75*dz+.53)/Math.hypot(dx,dz,1),-1,1);
   row.push({x,z,y,light,X:0,Y:0})
  }
  mesh.rows.push(row)
 }
}
function resize(){
 const r=canvas.getBoundingClientRect();
 width=r.width;height=r.height;
 if(width<1||height<1)return;
 const d=Math.min(devicePixelRatio||1,fidelity===1?2:1.45);
 canvas.width=width*d;canvas.height=height*d;
 ctx.setTransform(d,0,0,d,0,0);prepare();render()
}
function line(x1,y1,x2,y2,color,l=1){
 ctx.strokeStyle=color;ctx.lineWidth=l;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()
}
function dot(x,y,r,c){
 ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill()
}
function render(){
 if(!mesh)return;
 ctx.clearRect(0,0,width,height);
 const {rows,n,m}=mesh;
 const yaw=angle+scrollTurn+offset+mx,phi=pitch+my;
 const cy=cos(yaw),sy=sin(yaw),cp=cos(phi),sp=sin(phi);
 const scale=Math.min(width/4.97,height/3.92);
 const xp=width*.50,yp=height*.545;
 const X=(x,z)=>xp+scale*(x*cy+z*sy);
 const Y=(x,z,h)=>yp+scale*((z*cy-x*sy)*sp-(h-1.0)*cp*1.17);
 for(let j=0;j<=m;j++){
  const a=rows[j];
  for(let i=0;i<=n;i++){
   const p=a[i];p.X=X(p.x,p.z);p.Y=Y(p.x,p.z,p.y)
  }
 }
 const swap=Math.abs(cy)<Math.abs(sy),forward=swap?sy<0:cy>0;
 const J=swap?n:m,I=swap?m:n;
 const point=(j,i)=>swap?rows[i][j]:rows[j][i];
 const r=cap(width/570,.75,1.35);
 // Draw strips from back to front, so a ridge hides lower slopes behind it.
 for(let strip=0;strip<=J;strip++){
  let j=forward?strip:J-strip,k=forward?j-1:j+1;
  let f=point(j,0);
  if(strip){
   ctx.beginPath();ctx.moveTo(f.X,f.Y);
   for(let i=1;i<=I;i++){const p=point(j,i);ctx.lineTo(p.X,p.Y)}
   for(let i=I;i>=0;i--){const p=point(k,i);ctx.lineTo(p.X,p.Y)}
   ctx.closePath();
   const end=point(j,I);
   const fill=ctx.createLinearGradient(f.X,f.Y,end.X,end.Y);
   for(let a=0;a<=10;a++){
    const p=point(j,Math.round(I*a/10));
    const tone=cap(.08+(1-p.light)*.29+(p.y-.90)*.38,.04,.96);
    fill.addColorStop(a/10,palette[Math.round(tone*100)])
   }
   ctx.fillStyle=fill;ctx.fill();
  }
  ctx.beginPath();ctx.moveTo(f.X,f.Y);
  for(let i=1;i<=I;i++){const p=point(j,i);ctx.lineTo(p.X,p.Y)}
  ctx.strokeStyle=j%5?'#c1ea4985':'#defd7dbb';ctx.lineWidth=r*(j%5?.48:.84);ctx.stroke();
  if(strip){
   ctx.beginPath();
   for(let i=0;i<=I;i+=2){
    const p=point(j,i),q=point(k,i);
    ctx.moveTo(p.X,p.Y);ctx.lineTo(q.X,q.Y)
   }
   ctx.lineWidth=r*.48;ctx.strokeStyle='#bfea3c78';ctx.stroke()
  }
  ctx.fillStyle='#ddfc70';
  for(let i=0;i<=I;i++){
   const p=point(j,i),s=r*cap(1.4+(p.y-1)*.55-p.light*.43,.75,2.1);
   ctx.fillRect(p.X-s/2,p.Y-s/2,s,s)
  }
 }
 // The orange path interpolates the actual discrete optimizer updates.
 const end=lab?sample:pref.matches||paused?sample:Math.min(count,sample);
 function at(x,z){return [X(x,z),Y(x,z,loss(x,z))-2*r]}
 const route=[];
 for(let i=0;i<Math.min(count,Math.ceil(end));i++){
  let a=track[i],b=track[i+1];
  for(let u=0;u<=8;u++){
   const q=Math.min(end-i,u/8);
   route.push(at(a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q))
  }
 }
 const first=at(...track[0]),moving=route.at(-1)||first;
 ctx.lineJoin='round';ctx.lineCap='round';
 function drawPath(w,c){
  ctx.beginPath();ctx.moveTo(...first);for(let p of route)ctx.lineTo(...p);
  ctx.strokeStyle=c;ctx.lineWidth=w*r;ctx.stroke()
 }
 drawPath(5.6,'#091409');drawPath(2.9,'#ffffff');
 for(let i=0;i<=Math.floor(end);i+=lab?1:3){
  const p=at(...track[i]);
  dot(...p,3.45*r,'white');dot(...p,2.18*r,'#d2fd32')
 }
 dot(...moving,11*r,'#d3ff755a');dot(...moving,7*r,'white');dot(...moving,5.25*r,'#070807');
 if(!lab){
  preview();
  const tx=Math.min(width-41,first[0]+scale*.56),ty=Math.max(18,first[1]-scale*.3);
  ctx.lineCap='butt';ctx.setLineDash([3,3]);line(first[0]+3,first[1]-2,tx-6,ty,'#ccde8d',1);ctx.setLineDash([]);
  ctx.fillStyle='#e4edcb';ctx.font='italic '+(width<420?14:17)+'px Georgia,serif';ctx.fillText('θ₀',tx,ty+4);
 }else stats()
}
// The matrix display renders the same numbers as the accessible text nodes.
const typeface=[
 [14,17,19,21,25,17,14],[4,12,4,4,4,4,14],[14,17,1,2,4,8,31],
 [30,1,1,14,1,1,30],[2,6,10,18,31,2,2],[31,16,16,30,1,1,30],
 [6,8,16,30,17,17,14],[31,1,2,4,8,8,8],[14,17,17,14,17,17,14],[14,17,17,15,1,2,12]
];
const glyphCache=new Map();
function renderCounter(id,value){
 const el=document.getElementById(id);
 if(el.textContent===value&&el.querySelector('svg'))return;
 if(!glyphCache.has(value)){
  let x=0,path='';
  for(const ch of value){
   if(ch==='.'){path+='M'+x+' 6h.78v.78h-.78z';x+=2;continue}
   typeface[Number(ch)].forEach((bits,y)=>{
    for(let k=0;k<5;k++)if(bits & 1<<(4-k))path+='M'+(x+k)+' '+y+'h.78v.78h-.78z'
   });
   x+=6
  }
  const svg='<svg viewBox="0 0 '+(x-1)+' 7" aria-hidden="true" width="'+(x-1)+'" height="7"><path fill="currentColor" d="'+path+'"/></svg>';
  glyphCache.set(value,svg)
 }
 el.innerHTML='<span class="sr">'+value+'</span>'+glyphCache.get(value)
}
let path=[],prior=-1;
function graph(){
 path=track.map(([x,z,h],i)=>[4+i*5,88-h*82/2.4]);prior=-1;
 $('#projected').setAttribute('points',path.join(' '));
}
function preview(){
 const i=Math.round(sample);
 if(!path.length)graph();
 if(i===prior)return;
 prior=i;
 renderCounter('runstep',String(i).padStart(2,'0'));
 renderCounter('runloss',track[i][2].toFixed(3));
 $('#actual').setAttribute('points',path.slice(0,i+1).join(' '));
 $('#readhead').setAttribute('cx',path[i][0]);
 $('#readhead').setAttribute('cy',path[i][1])
}
function stats(){
 const i=Math.round(sample),y=track[i][2];
 $('#stepnumber').textContent=i;
 $('#lossvalue').textContent=y.toFixed(3);
 $('#iterations').value=i;
 const xy=(k,v)=>[4+k*5,96-v*88/Math.max(2.32,...track.map(p=>p[2]))];
 const points=track.map(([x,z,h],k)=>xy(k,h).join(','));
 $('#lossline').setAttribute('points',points.join(' '));
 $('#trace').setAttribute('points',points.slice(0,i+1).join(' '));
 const [cx,cy]=xy(i,y);$('#pin').setAttribute('cx',cx);$('#pin').setAttribute('cy',cy)
}
function drawFrame(now){
 frame=0;
 if(!visible||document.hidden)return;
 if(now-last>29||paused){
  // Reduce mesh density on devices that miss consecutive frame targets.
  if(!paused&&fidelity===1&&now-last<220){
   slow=Math.max(0,slow+(now-last>45?1:-.45));
   if(slow>=7){fidelity=.68;resize()}
  }
  const dt=Math.min(.075,(now-last)/1000);last=now;
  if(!paused){
   t+=dt;
   if(lab){sample=Math.min(count,sample+dt*5);if(sample>=count){paused=true;state()}}
   else{sample=Math.min(60,(t*5.5)%71);offset=.23*sin(t*.63)}
  }
  if(!start){angle+=velocity;velocity*=.90}
  render()
 }
 if(!paused||Math.abs(velocity)>.0002)frame=requestAnimationFrame(drawFrame)
}
function schedule(){
 if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(drawFrame)
}
function state(){
 const button=$('#playSurface');
 button.classList.toggle('stopped',paused);
 button.setAttribute('aria-label',paused?'Play animation':'Pause animation');
 button.title=button.getAttribute('aria-label');
 if(lab)$('#playLabel').textContent=paused?(sample>=count?'Replay':'Play'):'Pause';
 schedule()
}
$('#playSurface').onclick=()=>{
 if(lab&&sample>=count)sample=0;
 paused=!paused;state()
};
$('#resetSurface').onclick=()=>{
 angle=-.44;pitch=.55;scrollTurn=offset=mx=my=velocity=t=0;sample=0;
 if(!pref.matches)paused=false;
 state()
};
canvas.onpointerdown=e=>{
 start=[e.clientX,e.clientY];velocity=0;canvas.setPointerCapture(e.pointerId);
 canvas.classList.add('grabbing')
};
canvas.onpointermove=e=>{
 if(!start){
  if(e.pointerType==='mouse'&&!paused){
   const r=canvas.getBoundingClientRect();
   mx=((e.clientX-r.left)/width-.5)*.15;my=((e.clientY-r.top)/height-.5)*.1;schedule()
  }
  return
 }
 const dx=(e.clientX-start[0])/width,dy=(e.clientY-start[1])/height;
 angle+=dx*4.5;pitch=cap(pitch+dy*1.75,.23,1.28);
 velocity=paused?0:cap(dx*1.75,-.05,.05);
 start=[e.clientX,e.clientY];schedule()
};
canvas.onpointerleave=()=>{mx=my=0;schedule()};
canvas.onlostpointercapture=()=>{start=null;canvas.classList.remove('grabbing');schedule()};
canvas.onkeydown=e=>{
 if(!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key))return;
 e.preventDefault();
 angle+=e.key==='ArrowRight'?.15:e.key==='ArrowLeft'?-.15:0;
 pitch=cap(pitch+(e.key==='ArrowUp'?.10:e.key==='ArrowDown'?-.10:0),.23,1.28);schedule()
};
if(lab){
 function change(){
  lr=Number($('#rate').value);$('#rateNumber').textContent=lr.toFixed(2);
  method=$('#optimizer').value;
  $('#rule').textContent={gd:'Move against the gradient at the current point.',momentum:'Carry 82% of the previous update into the next step.',adam:'Scale each coordinate using moving averages of the gradient and its square.'}[method];
  track=solve(method,lr);
  if(!paused)sample=0;else if(sample===0)sample=60;
  state()
 }
 $('#optimizer').onchange=change;
 $('#rate').oninput=change;
 $('#iterations').oninput=()=>{paused=true;sample=Number($('#iterations').value);state()}
 change()
}else{
 switcher('.optchoice',key=>{
  method=key;
  track=solve(key,lr);sample=paused?60:0;t=0;graph();state()
 });
 window.addEventListener('scroll',()=>{if(!paused&&!pref.matches){scrollTurn=cap((innerHeight*.5-canvas.getBoundingClientRect().y)/height,-.5,.9)*.48;schedule()}},{passive:true})
}
pref.addEventListener('change',()=>{paused=pref.matches;if(paused)sample=60;state()});
new ResizeObserver(resize).observe(canvas);
new IntersectionObserver(([e])=>{visible=e.isIntersecting;schedule()}).observe(canvas);
document.addEventListener('visibilitychange',schedule);
state();resize()
})();
