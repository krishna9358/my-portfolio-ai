const $=(s,r=document)=>r.querySelector(s),all=(s,r=document)=>Array.from(r.querySelectorAll(s));
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const data=JSON.parse($('#data').textContent),route=new URL(location.href);
const nav=$('nav'),menu=$('#menu');
function menuOpen(open){
 nav.classList.toggle('open',open);menu.setAttribute('aria-expanded',open);
 menu.setAttribute('aria-label',open?'Close menu':'Open menu');
 if(open)nav.firstElementChild.focus({preventScroll:true})
}
menu.onclick=()=>menuOpen(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target)&&nav.classList.contains('open'))menuOpen(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){menuOpen(false);menu.focus()}});
document.addEventListener('focusin',e=>{if(!e.target.closest('header')&&nav.classList.contains('open'))menuOpen(false)});
let ticking=false;
function onscrollpage(){
 ticking=false;
 const dist=document.documentElement.scrollHeight-innerHeight;
 $('#progress').style.transform='scaleX('+(dist?Math.min(1,Math.max(0,scrollY/dist)):0)+')';
}
window.addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(onscrollpage)}},{passive:true});
new ResizeObserver(onscrollpage).observe(document.body);
function press(group,key){all('button',group).forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===key))}
function switcher(sel,action){
 const group=$(sel);if(!group)return;
 all('button',group).forEach(b=>b.onclick=()=>{press(group,b.dataset.id);action(b.dataset.id)})
}
let timeout;
async function copy(value,message){
 try{await navigator.clipboard.writeText(value);$('.toast').textContent=message;clearTimeout(timeout);timeout=setTimeout(()=>$('.toast').textContent='',2200)}
 catch{window.prompt('Copy link',value)}
}
if($('.roles')){
 const key=route.searchParams.get('case');
 const old={research:'/research/',writing:'/writing/',projects:'/projects/',experience:'/experience/',events:'/about/#events',reading:'/writing/#reading'};
 if(Object.hasOwn(data.routes,key))location.replace(data.routes[key]);
 else if(Object.hasOwn(old,location.hash.slice(1)))location.replace(old[location.hash.slice(1)]);
 function select(key,save){
  const mode=Object.hasOwn(data.tracks,key)?key:'all';
  if(save){
   const url=new URL(location.href);
   if(mode==='all')url.searchParams.delete('focus');else url.searchParams.set('focus',mode);
   url.hash='highlights';history.replaceState(null,'',url)
  }
  press($('.roles'),mode);
  $('.featureGrid').innerHTML=data.tracks[mode].map(k=>data.cards[k]).join('');
  $('.focusLine').hidden=mode==='all';$('#focusInfo').textContent=data.notes[mode]||'';
 }
 switcher('.roles',k=>select(k,true));
 all('[data-route]').forEach(a=>a.onclick=e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();select(a.dataset.route,true);$('#highlights').scrollIntoView();$('.roles [aria-pressed=true]').focus({preventScroll:true})
 });
 $('#copylink').onclick=()=>copy(location.href,'View link copied');
 if(route.searchParams.has('focus'))select(route.searchParams.get('focus'),false);
}
switcher('.eventswitch',key=>all('.eventgrid article').forEach(el=>el.hidden=key!=='all'&&el.dataset.type!==key));
if($('.project-list')){
 let cat='All',expanded=false;
 const projects=all('.project');
 function renderProjects(){
  const value=$('#search').value.trim().toLowerCase();
  const filtered=projects.filter(p=>(cat==='All'||cat===p.dataset.area)&&value.split(/\s+/).every(word=>(p.dataset.area+' '+p.textContent).toLowerCase().includes(word)));
  const shown=expanded||value||cat!=='All'?filtered:filtered.slice(0,8);
  projects.forEach(p=>p.hidden=!shown.includes(p));
  $('.empty').hidden=!!filtered.length;
  $('#matches').textContent=shown.length+(shown.length===filtered.length?'':' of '+filtered.length)+(filtered.length===1?' project':' projects');
  $('#moreprojects').hidden=!!value||filtered.length<=8||cat!=='All';
  $('#moreprojects').textContent=expanded?'Show fewer':'Show all '+filtered.length+' projects ↓';
 }
 switcher('.filters',key=>{cat=key;expanded=false;renderProjects()});
 $('#search').oninput=()=>{expanded=false;renderProjects()};
 $('#moreprojects').onclick=()=>{expanded=!expanded;renderProjects();if(!expanded)$('#archive').scrollIntoView()};
 renderProjects()
}
const reveal=new IntersectionObserver(entries=>{
 for(let item of entries)if(item.isIntersecting){item.target.classList.add('in');reveal.unobserve(item.target)}
},{rootMargin:'0px 0px 3% 0px'});
all('.reveal').forEach(el=>reveal.observe(el));
document.addEventListener('pointermove',e=>{
 if(reduce.matches||e.pointerType!=='mouse')return;
 const target=e.target.closest('.picture');
 if(!target)return;
 const r=target.getBoundingClientRect();
 target.style.setProperty('--ry',(e.clientX-r.left-r.width/2)*12/r.width+'deg');
 target.style.setProperty('--rx',-(e.clientY-r.top-r.height/2)*13/r.height+'deg');
},{passive:true});
