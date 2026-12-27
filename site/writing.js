// Each article contains one self-contained example. No input leaves the browser.
const demo=$('[data-demo]');
const choices={};
const simulations={
 http(){
  const tag={same:'v8',stale:'v7'}[choices.cache];
  const lines=['GET /checks/42 HTTP/1.1','Host: monitor.example'];
  if(tag)lines.push('If-None-Match: "'+tag+'"');
  lines.push('');
  if(tag==='v8')lines.push('HTTP/1.1 304 Not Modified','ETag: "v8"');
  else lines.push('HTTP/1.1 200 OK','ETag: "v8"','','{"id":42,"state":"up"}');
  $('#wire').textContent=lines.join('\n');
 },
 access(){
  const {subject,resource,operation}=choices;
  let status='403 Forbidden',message='This account is not a member of the requested team.';
  if(subject==='guest'){
   status='401 Unauthorized';message='This dashboard requires a signed-in user.';
  }else if(resource==='same'){
   if(operation==='read'||subject==='editor'){
    status='200 OK';
    message=operation==='read'?'Team members can read this dashboard.':'An editor on this team can rename its dashboard.';
   }else message='A viewer can read the dashboard. Renaming it requires an editor role.';
  }
  $('#verdict').textContent=status;
  $('#why').textContent=message;
 },
 json(){
  $('#raw').value={
   time:'{"checkedAt":"2026-05-28T10:00:00Z","ms":84}',
   large:'{"id":9007199254740993}',
   quoted:'{"id":"9007199254740993"}',
   broken:'{"ms":84,}'
  }[choices.example];
  inspectJSON();
 }
};
function inspectJSON(){
 const raw=$('#raw');
 const note=$('#jsonnote');
 try{
  const value=JSON.parse(raw.value);
  $('#roundtrip').textContent=JSON.stringify(value);
  raw.setAttribute('aria-invalid','false');
  if(typeof value?.id==='number'&&!Number.isSafeInteger(value.id))note.textContent='This ID is not a safe integer. Compare the last digit with the original.';
  else if(typeof value?.id==='string')note.textContent='The ID is a string. Its digits are preserved.';
  else if(typeof value?.checkedAt==='string')note.textContent='The timestamp is a string after parsing.';
  else note.textContent='Valid JSON. The parsed value is '+(value===null?'null':Array.isArray(value)?'an array':'of type '+typeof value)+'.';
 }catch{
  $('#roundtrip').textContent='Invalid JSON';
  raw.setAttribute('aria-invalid','true');
  note.textContent='Check double quotes, brackets and commas. A trailing comma is invalid.';
 }
}
for(const group of all('[data-choice]')){
 const key=group.dataset.choice;
 choices[key]=$('[aria-pressed="true"]',group).dataset.value;
 for(const b of all('button',group))b.onclick=()=>{
  choices[key]=b.dataset.value;
  all('button',group).forEach(el=>el.setAttribute('aria-pressed',el===b?'true':'false'));
  simulations[demo.dataset.demo]();
 };
}
if(demo.dataset.demo==='json')$('#raw').oninput=inspectJSON;
if(demo.dataset.demo==='tokens'){
 const names=['README','license','bug','banana'],scores=[3,2,1,-1];
 const range=$('#temperature');
 const dist=()=>{
  const weights=scores.map(v=>Math.exp((v-3)/Number(range.value)));
  const total=weights.reduce((a,b)=>a+b);
  return weights.map(w=>w/total);
 };
 $('#chances').innerHTML=names.map(t=>'<div><span>'+t+'</span><i><b></b></i><span></span></div>').join('');
 range.oninput=()=>{
  $('#temp').textContent=Number(range.value).toFixed(1);
  const probs=dist();
  all('#chances>div').forEach((row,i)=>{
   $('b',row).style.width=100*probs[i]+'%';
   $('span:last-of-type',row).textContent=probs[i]<.0005?'<0.1%':(100*probs[i]).toFixed(1)+'%';
  });
 };
 range.oninput();
 let samples=0;
 $('#sample').onclick=()=>{
  let draw=Math.random(),prob=dist(),index=0;
  while(index<3 && draw>=prob[index])draw-=prob[index++];
  $('#completion').textContent=names[index];
  $('#result').textContent='Draw '+(++samples)+' · '+names[index];
 };
}else simulations[demo.dataset.demo]();
$('#copyarticle').onclick=()=>copy(location.origin+location.pathname,'Article link copied');
const sections=all('.prose section[id]');
const links=all('.readingroom aside a');
function readingPosition(){
 let active=0;
 sections.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.32)active=i});
 links.forEach((el,i)=>{if(i===active)el.setAttribute('aria-current','location');else el.removeAttribute('aria-current')});
}
addEventListener('scroll',readingPosition,{passive:true});
readingPosition();
