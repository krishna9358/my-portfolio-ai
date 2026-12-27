const pp=require('puppeteer-core');
const assert=require('node:assert/strict');
(async()=>{
 const chrom=process.env.CHROME_BIN ? null : (await import('@sparticuz/chromium')).default;
 const b=await pp.launch({executablePath:process.env.CHROME_BIN || await chrom.executablePath(),args:[...(chrom?.args || []),'--disable-gpu'],headless:true});
 const page=await b.newPage();
 const errors=[];
 page.on('pageerror',err=>{errors.push(err.message);console.log('ERROR',err.message)});
 page.on('console',m=>{if(m.type()==='error'){console.log('CONSOLE',m.text());errors.push(m.text())}});
 let base=process.argv[2]||'http://127.0.0.1:8000/';
 const wait=(ms=135)=>new Promise(f=>setTimeout(f,ms));
 const size=async (width,height=840)=>{await page.setViewport({width,height});await wait(46)};
 const go=async url=>{const r=await page.goto(base+url);if(r&&![200,304].includes(r.status()))throw new Error(r.status()+' '+url);await page.evaluate(()=>document.fonts.ready);await wait(90)};
 const click=async s=>{await page.click(s);await wait(80)};
 const run=async f=>page.evaluate(f);
 const val=async s=>page.$eval(s,e=>e.textContent.trim());
 const slider=async(s,v)=>page.$eval(s,(e,n)=>{e.value=n;e.dispatchEvent(new Event('input',{bubbles:true}))},v);
 const count=async s=>page.$$eval(s,els=>els.length);
 const follow=async s=>{await Promise.all([page.waitForNavigation({waitUntil:'load'}),page.click(s)]);await wait(255)};
 const check=async tag=>{let p=await run(()=>[document.documentElement.scrollWidth-innerWidth,Array.from(document.querySelectorAll('body *')).filter(e=>e.getBoundingClientRect().right>innerWidth+1&&!e.closest('svg,.picture,.avatar,.art,.compare,.scene,template')).map(e=>e.tagName+'.'+e.className).slice(0,4)]);
 if(p[0]>0){console.log('overflow',tag,p);errors.push('overflow '+tag)}};
 await size(1400,940);await go('');
 await wait(1000);
 const scroll=async sel=>{await page.$eval(sel,e=>e.scrollIntoView({behavior:'instant'}));await wait(220)};
 const stamp=async sel=>page.$eval(sel,e=>{let b=e.getContext('2d').getImageData(0,0,e.width,e.height).data;
 let n=0;for(let i=0;i<b.length;i+=28)n=(n*31+b[i]+b[i+1]*2+b[i+3])|0;return n});
 let hands=await stamp('#hands');assert(hands!==0,'hands ready');
 await wait(720);assert.notEqual(hands,await stamp('#hands'),'pixel animation');
 await click('#motion');await wait(120);hands=await stamp('#hands');await wait(280);assert.equal(hands,await stamp('#hands'),'pause hands');await click('#motion');
 assert.equal(await count('#landscape'),0);
 assert.equal(await count('#experience .work>a'),2);
 assert.equal(await count('#projects>.wrap>.projectline'),3);
 await click('#projects summary');assert.equal(await count('#projects details[open] .projectline'),3);
 await go('research/optimization/');
 await scroll('#landscape');
 let c=()=>stamp('#landscape');
 let a=await c();await wait(800);assert.notEqual((await c())===a,true,'animated canvas');
 await click('#playSurface');await wait(350);a=await c();await wait(300);assert.equal((await c())===a,true,'pause canvas');
 let r=await page.$eval('#landscape',e=>e.getBoundingClientRect().toJSON());
 await page.mouse.move(r.x+r.width/2,r.y+r.height/2);await page.mouse.down();await page.mouse.move(r.x+r.width*.78,r.y+r.height*.6,{steps:10});await page.mouse.up();await wait(230);
 assert.notEqual((await c())===a,true,'rotate surface');
 console.log('PASS animated hands, pause, experience, expanded projects, standalone lab');
 await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);await wait(200);
 await slider('#iterations',60);await slider('#rate',.10);await wait(180);console.log('gradient descent',await val('#lossvalue'));assert((+await val('#lossvalue'))<.06);
 await page.select('#optimizer','adam');await wait(180);assert((+await val('#lossvalue'))>.85);
 await slider('#rate',.06);await wait(170);assert((+await val('#lossvalue'))<.17);
 await page.select('#optimizer','momentum');await click('#playSurface');await wait(380);assert((+await val('#stepnumber'))<15);
 await click('#playSurface');await click('#resetSurface');await wait(100);
 assert.equal(await val('#stepnumber'),'0');
 console.log('PASS 3D animation, pause, drag, lab, 3 methods, step, restart');
 await go('');
 for(const [mode,key] of Object.entries({sde:'projects',science:'research',mle:'experience'})){
  await go('?focus='+mode+'#highlights');
  assert.equal(new URL(page.url()).hash,'#'+key);
 }
 await go('experience/mrmed/');
 await click('#advance');await click('#advance');assert.equal(await val('#advance'),'Undo');
 await go('projects/');
 await click('#moreprojects');assert.equal(await count('.project:not([hidden])'),17);
 await click('.filters [data-id="Systems"]');await page.type('#search','redis');assert.equal(await count('.project:not([hidden])'),1);
 await follow('.project:not([hidden]) a.link');await click('#advance');assert.equal(await val('.step small'),'Step 2 of 5');
 await go('research/');assert.equal(await count('a[download]'),3);await follow('.panel a.link');
 for(let k=0;k<4;k++){await click('.options [data-id="'+k+'"]');assert.equal(await run(()=>document.querySelector('.format').dataset.format),String(k))}
 await go('experience/');assert.equal(await count('.panel'),2);await follow('.panel a.link');
 for(let k=0;k<6;k++){await click('.options [data-id="'+k+'"]');assert.equal(await run(()=>document.querySelector('.compare').dataset.use),String(k));await click('#showBefore');assert.equal(await run(()=>document.querySelector('#wipe').value),'100');await click('#showAfter')}
 await slider('#signal',48);await page.$eval('.stage:last-child',e=>e.scrollIntoView({block:'center'}));await wait(200);
 assert.equal(await run(()=>document.querySelector('.stickyFig').dataset.frame),'3');
 await go('about/');await click('[data-id="ml"]');assert.equal(await count('.eventgrid article:not([hidden])'),3);
 console.log('PASS role links, editor, projects, research, experience, 6 image use cases, scroll, events');
 await size(375);await go('');assert.equal(await run(()=>getComputedStyle(document.querySelector('nav')).display),'none');await click('#menu');assert.equal(await run(()=>getComputedStyle(document.querySelector('#menu .close')).display),'block');await click('#menu');await click('#menu');await follow('nav a');assert(page.url().includes('/experience'));
 await go('writing/');assert.equal(await count('a.postcard[href^="/writing/"]'),4);
 await follow('.postcard');
 assert.equal(await val('#temp'),'1.0');assert(!(await val('#chances')).includes('NaN'));
 await slider('#temperature',.2);assert.equal(await val('#chances>div span:last-child'),'99.3%');
 assert.equal(await val('#temp'),'0.2');await click('#sample');assert((await val('#result')).includes('Draw 1'));
 await follow('.nextpage');await click('[data-value="same"]');assert((await val('#wire')).includes('304 Not Modified'));
 await click('[data-value="stale"]');assert((await val('#wire')).includes('200 OK'));
 await follow('.nextpage');assert((await val('#verdict')).startsWith('401'));
 await click('[data-value="viewer"]');assert.equal(await val('#verdict'),'200 OK');
 await click('[data-value="edit"]');assert((await val('#verdict')).startsWith('403'));
 await click('[data-value="editor"]');assert.equal(await val('#verdict'),'200 OK');
 await click('[data-value="other"]');assert((await val('#verdict')).startsWith('403'));
 await follow('.nextpage');await click('[data-value="large"]');assert((await val('#roundtrip')).includes('9007199254740992'));
 await click('[data-value="quoted"]');assert((await val('#roundtrip')).includes('9007199254740993'));
 await click('[data-value="broken"]');assert.equal(await val('#roundtrip'),'Invalid JSON');
 await slider('#raw','{"ms":10}');assert.equal(await val('#roundtrip'),'{"ms":10}');
 await follow('.nextpage');assert.equal(await count('#temperature'),1);
 console.log('PASS all 4 native articles, interactive figures and the next-article loop');
 const files=require('child_process').execSync("find site -name index.html").toString().trim().split('\n').map(f=>f.slice(5,-10));
 for(let f of files){
  await go(f);
  assert.equal(await count('h1'),1,f);
  assert.equal(await run(()=>new Set([...document.querySelectorAll('[id]')].map(e=>e.id)).size),await count('[id]'),f+' duplicate id');
  for(let w of (process.argv[2]?[390,1440]:[320,360,390,768,1024,1440])){
   await size(w);await check(w+f)
  }
 }
 console.log('tested',files.length,'routes');
 await go('');let routes=await run(()=>JSON.parse(document.querySelector('#data').textContent).routes);
 for(let s of ['events','writing','reading','experiment']){
  await page.goto(base+'?from=old'+s+'#'+s,{waitUntil:'domcontentloaded'}).catch(()=>{});await wait(320);
  assert(page.url().includes('/'+({events:'about',reading:'writing',experiment:'research/optimization',writing:'writing'})[s]))
 }
 for(const k of ['amazon','vlm','inspectra']){
  await page.goto(base+'?case='+k,{waitUntil:'domcontentloaded'}).catch(()=>{});await wait(400);
  assert(page.url().includes(routes[k].slice(0,-1)),'redirect '+k+' '+page.url())
 }
 assert.equal(errors.length,0,JSON.stringify(errors));console.log('PASS mobile navigation, old study links, responsive layout and browser logs');await b.close();
})().catch(e=>{console.error('ASSERT',e.message.slice(0,300),e.stack.split('\n').slice(-3));process.exit(1)})
