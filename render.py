from pathlib import Path
import re,json
from html import escape
root=Path('site')
def load(name):return json.loads(Path(name+'.json').read_text())
data=load('cards')
extra=load('excerpts')
icons=load('graphics')
ic=lambda k: icons[k]
stories,routes,arts,projects,studies=[data[k] for k in ('stories','routes','art','projects','studies')]
soc=extra['soc']
swirl=(root/'mark.svg').read_text()
lab='/research/optimization/'
base='https://krishna-mohan-ai.vercel.app'
email='krishnamohan935852@gmail.com'
resume_url='https://docs.google.com/document/d/1DLg7MkG599zgqKfkJx55YPeAhq14P2DB4vtIW_yyoBE/edit?usp=sharing'
github='https://github.com/krishna9358/'
def ext(url,label):return f'<a class="link" target="_blank" rel="noopener" href="{url}">{label} {ic("ne")}</a>'
def a(url,label,cls='link',i='right'):return f'<a class="{cls}" href="{url}">{label} {ic(i) if i else ""}</a>'
def jsondata(d):return json.dumps(d,ensure_ascii=False).replace('</','<\\/')
navs=['Experience','Research','Projects','Writing','About']
def nav(page):
 links=''
 for n in navs:
  u='/'+n.lower()+'/'
  current=' class="active" aria-current="page"' if page.startswith(u) else ''
  links+=f'<a href="{u}"{current}>{n}</a>'
 return f'''<header><div class="wrap head">
 <a class="brand" href="/" aria-label="Krishna Mohan, home">{swirl}<span>/krishna/</span></a>
 <span class="longline"></span><nav id="navigation" aria-label="Main">{links}</nav><span class="longline"></span>
 <a class="resume" href="{resume_url}" target="_blank" rel="noopener">[ Résumé {ic('ne')} ]</a>
 <button id="menu" aria-label="Open menu" aria-controls="navigation" aria-expanded="false"><span class="menu">[ Menu ]</span><span class="close">[ Close ]</span></button>
 </div><div id="progress"></div></header>'''
footer=f'''<footer class="wrap"><div><a class="mailme" href="mailto:{email}">{email} {ic('ne')}</a></div>
 <span class="longline"></span><div class="footerlinks"><a href="/about/#events">Events</a><a href="/writing/">Writing</a></div>
 {soc}<a href="#page" class="upward" aria-label="Back to top">{ic('up')}</a></footer>'''
def page(url,title,desc,main,script='',state={},body=''):
 out=root/url[1:]
 out.mkdir(parents=True,exist_ok=True)
 title=title+' · Krishna Mohan' if url!='/' else title
 html=f'''<!doctype html>
<html lang="en" id="page"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{escape(title)}</title>
<meta name="description" content="{escape(desc)}">
<meta name="theme-color" content="#f1f0ec">
<meta property="og:title" content="{escape(title)}"><meta property="og:description" content="{escape(desc)}">
<meta property="og:image" content="{base}/krishna.webp"><link rel="canonical" href="{base}{url}">
<link rel="icon" href="/mark.svg"><link rel="preload" href="/fonts/sans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/style.css">
{'<link rel="stylesheet" href="/home.css">' if url=='/' else ''}
{'<link rel="stylesheet" href="/writing.css">' if url.startswith('/writing/') else ''}
<script defer src="/app.js"></script>
{'<script defer src="/exchange.js"></script>' if url=='/' else ''}
{f'<script defer src="/{script}.js"></script>' if script else ''}
</head><body class="{body}"><a class="skip" href="#main">Skip to content</a>
{nav(url)}
<main id="main">{main}</main>
{footer}
<div class="toast" role="status"></div>
<script type="application/json" id="data">{jsondata(state)}</script>
</body></html>'''
 (out/'index.html').write_text(html)
def tabs(cls,label,options,on=None):
 if on==None:on=options[0][0]
 return f'<div class="{cls}" role="group" aria-label="{label}">'+''.join(f'<button data-id="{k}" aria-pressed="{str(k==on).lower()}">{v}</button>' for k,v in options)+'</div>'
def title(eyebrow,h,desc='',cl=''):
 return f'<div class="titleblock {cl}"><small>{eyebrow}</small><h1>{h}</h1>'+(f'<p>{desc}</p>' if desc else '')+'</div>'
def pic(k,css=''):
 return f'<div class="picture {css}">{arts[k]}</div>'
def feature(k):
 topic,t,desc,act=stories[k]
 return f'''<a href="{routes[k]}" class="feature" data-idkey="{k}">
 {pic(k)}<div class="fc"><small>{topic}</small><h3 class="featureTitle">{t}</h3><span class="description">{desc}</span></div>
 <span class="link">{act} {ic('right')}</span></a>'''
def slot(laboratory=False):
 name='Interactive loss surface. Drag or use arrow keys to rotate the view.'
 hint=f'<span class="hint">{ic("rotate")} Drag to rotate</span>'
 c=f'<canvas id="landscape" width="650" height="445" tabindex="0" role="img" aria-label="{name}">A 3D plot of a demonstration loss function with a gradient descent path.</canvas>'
 fig=f'<a class="figlink" href="{lab}">Loss landscape {ic("ne")}</a>' if not laboratory else '<span class="minigraph">Two-parameter loss</span>'
 buttons=f'''<div class="animbuttons"><button id="playSurface" aria-label="Pause animation">{ic('pause')}{ic('play')}{'<span id="playLabel">Pause</span>' if laboratory else ''}</button><button id="resetSurface" title="Restart and reset camera" aria-label="Restart and reset camera">{ic('reset')}</button></div>'''
 return f'''<figure class="surface"><div class="view3d">{c}</div><figcaption>{fig}{hint}{buttons}</figcaption></figure>'''
home=f'''<div class="cover"><section id="top" class="coverMain">
 <div class="wrap coverTitle"><div class="by">
 <a href="/about/" class="status">[ <span>Open to opportunities · Class of 2027</span> ]</a>
 <h1>Krishna Mohan<span>.</span></h1>
<p class="fieldline">Software engineering <b>·</b> Machine learning <b>·</b> Applied science</p>
</div></div>
<figure id="connect" class="exchange"><div class="handframe">
 <img id="photons" alt="" width="2172" height="724" src="/hands.webp" fetchpriority="high">
 <canvas id="hands" aria-label="A human hand and a robotic hand meeting in a field of pixels" role="img"></canvas>
 <span class="sparkCursor" aria-hidden="true"></span>
 <span class="factor human"><i></i>Human</span><span class="factor machine">Model<i></i></span>
 </div><button id="motion" aria-label="Pause homepage animation" title="Pause animation">{ic('pause')}{ic('play')}</button></figure>

<div class="wrap coverNotes"><div class="overview">
<p>As an Applied Scientist Intern at <a href="/experience/amazon/">Amazon</a>, I cut average product image generation time from <strong>120s to 28s</strong>. At <a href="/experience/mrmed/">MrMed</a>, I built dashboards and helped ship an AI support assistant.</p>
<div class="links"><a class="primary" href="#experience">Experience {ic('down')}</a><a class="primary secondary" href="mailto:{email}">Get in touch {ic('ne')}</a></div></div>
<div class="proof">
<a href="#research"><strong>3 published papers</strong><span>IEEE &amp; Springer {ic('down')}</span></a>
<a href="#recognition"><strong>2 top-100 finishes</strong><span>Amazon ML Challenge {ic('down')}</span></a>
</div></div></section></div>
<section class="blk" id="experience" aria-label="Work experience"><div class="wrap">
<div class="rule"><span>// 01</span><h2>Experience</h2><i class="longline"></i><a class="jump" href="/experience/">Both case studies {ic('ne')}</a></div>
<div class="work">
<a href="/experience/amazon/"><div class="roleline"><span>Applied Scientist Intern</span><time>Aug – Dec 2026</time></div><h3>Amazon {ic('ne')}</h3>
<p>I built and deployed six image editing workflows for sellers on AWS SageMaker. A vision model checks whether each edit preserves the product and flags failures for another try.</p>
<div class="trace"><i>Generate</i><em>→</em><i>Verify</i><em>→</em><i>Return or retry</i></div>
<div class="outcome"><strong>33% → 74%</strong><span>Model-judged<br>image quality</span></div></a>
<a href="/experience/mrmed/"><div class="roleline"><span>Software Developer Intern</span><time>Oct 2024 – Jul 2026</time></div><h3>MrMed {ic('ne')}</h3>
<p>I owned the customer and admin dashboards. I also helped build a support assistant that reuses answers to similar questions and routes new requests between models.</p>
<div class="trace"><i>Redis cache</i><i>Bedrock</i><i>Model routing</i></div>
<div class="outcome"><strong>~79%</strong><span>Fewer tokens used by<br>the support assistant</span></div></a>
</div></div></section>
<section id="research" class="lit"><div class="wrap">
<div class="rule"><span>// 02</span><h2>Research</h2><i class="longline"></i><a class="jump" href="/research/">All research {ic('ne')}</a></div>
<a class="studyline reveal" href="/research/presentation-sensitivity/">
<div><small>First author &nbsp; / &nbsp; Under review</small>
<h3>Would a model refuse the same request in handwriting?</h3>
<p>I vary how the same request looks and measure two errors in vision-language models — refusing a harmless request and answering an unsafe one.</p>
<span class="look">Explore the study {ic('ne')}</span></div>
{arts['vlm']}</a>
<div class="paperlinks">
<a href="/research/coffee-leaves/"><small>Springer · Computer vision</small>Coffee leaf disease classification {ic('ne')}</a>
<a href="/research/federated-learning/"><small>IEEE · Federated learning</small>Medical data privacy {ic('ne')}</a>
<a href="/research/news-tagging/"><small>Springer · Multimodal NLP</small>News category tagging {ic('ne')}</a>
</div>
</div></section>
<section class="lit picks" id="projects"><div class="wrap">
<div class="rule"><span>// 03</span><h2>Selected projects</h2><i class="longline"></i><a class="jump" href="/projects/">All projects {ic('ne')}</a></div>
<div class="projectline"><div><small>Developer tools</small><h3><a href="/projects/inspectra/">Inspectra {ic('ne')}</a></h3></div><p>A GitHub webhook queues a review. A background job reads the diff and posts an AI review on the pull request.</p><a class="jump" href="https://github.com/krishna9358/inspectra">Code {ic('ne')}</a></div><div class="projectline"><div><small>Backend systems</small><h3><a href="/projects/ping-me/">ping.me {ic('ne')}</a></h3></div><p>Workers read scheduled checks from Redis Streams, measure response times and write results to PostgreSQL.</p><a class="jump" href="https://github.com/krishna9358/ping.me">Code {ic('ne')}</a></div><div class="projectline"><div><small>Applied AI</small><h3><a href="/projects/codedock/">Genos (CodeDock) {ic('ne')}</a></h3></div><p>Generate a project from a prompt and run it in a browser sandbox with WebContainers.</p><a class="jump" href="https://github.com/krishna9358/CodeDock">Code {ic('ne')}</a></div><details><summary><span>More projects</span><small>Softmax · AutoChain · SolBot</small></summary><div class="projectline"><div><small>Agent tooling</small><h3><a href="/projects/softmax/">Softmax {ic('ne')}</a></h3></div><p>A Python coding agent that asks before running tools, detects repeated actions and saves sessions.</p><a class="jump" href="https://github.com/krishna9358/softmax">Code {ic('ne')}</a></div><div class="projectline"><div><small>Workflow automation</small><h3><a href="/projects/autochain/">AutoChain {ic('ne')}</a></h3></div><p>Build a workflow that can retry failed steps, pause for human approval and track decisions.</p><a class="jump" href="https://github.com/krishna9358/AutoChain">Code {ic('ne')}</a></div><div class="projectline"><div><small>Team project</small><h3><a href="/projects/solbot/">SolBot {ic('ne')}</a></h3></div><p>A seven-node LangGraph workflow combines price and news analysis in one report. Users approve transfers in their wallets.</p><a class="jump" href="https://github.com/krishna9358/SolBot">Code {ic('ne')}</a></div></details></div></section>
<section class="lit last" id="recognition" aria-label="Recognition"><div class="wrap">
<div class="rule"><span>// 04</span><h2>Recognition</h2><i class="longline"></i><a class="jump" href="/about/#events">All events {ic('ne')}</a></div>
<div class="prizes">
<div><strong>Top 100 twice</strong>Amazon ML Challenge</div>
<div><strong>National runner-up</strong>Smart India Hackathon 2024</div>
<a href="/projects/freshness/"><strong>Top 50 {ic('ne')}</strong>Flipkart GRiD 6.0</a>
</div></div></section>'''
page('/','Krishna Mohan — Applied Science, ML & Software Engineering','I built production image workflows at Amazon and software at MrMed. Explore my published work, engineering projects and technical writing.',home,state={'routes':routes},body='home')
# Publication list, lab and the individual study pages
def back(url,label):
 return f'<a href="{url}" class="back">{ic("left")}{label}</a>'
def refbuttons(k):
 if k in ['coffee','medical','news']:
  paper=next(x for x in studies if x[0]==k)
  return ext(paper[4],'Paper')+f'<a class="link" download href="/{k}.bib">BibTeX {ic("down")}</a>'+(ext(github+paper[5],'Code') if paper[5] else '')
 repo=next((p[4] for p in projects if p[5]==k),None)
 return ext(github+repo,'View code') if repo else ''
def outline(url,tag,t,desc,key,cta,cl='panel',addition=''):
 return f'''<article class="{cl} reveal"><div><small>{tag}</small><h2><a href="{url}">{t}</a></h2><p>{desc}</p>
 <div class="outputs">{a(url,cta)}{addition}</div></div>
 <a href="{url}" class="visual" aria-label="{escape(t)}">{pic(key)}</a></article>'''
labad=f'''<a class="labad" href="{lab}"><span class="waveicon"><svg viewBox="0 0 30 28" fill="none" stroke="white" stroke-width="2" aria-hidden="true"><path d="M2 3H28L15 26Z"/></svg></span><div><small>Interactive lab</small><h3>How do optimizers find a minimum?</h3></div><span class="link">Run experiment {ic("right")}</span></a>'''
research=title('Research','How do vision models <em>decide?</em>','I study how presentation affects model behavior and how to evaluate the images that models produce.')
research+=outline(routes['vlm'],'First author · Under review','Same words, different verdict?','Keep the prompt fixed. Change the layout from a document to a chat bubble or handwritten note. Does the model still make the same safety decision?','vlm','Explore the study')
research+='<section class="chapter" id="publications"><div class="heading"><h2>Publications</h2><span class="sub">Peer-reviewed proceedings</span></div>'
for k,venue,t,desc,doi,repo in studies[1:]:
 research+=outline(routes[k],venue,t,desc,k,'Method','paperrow',refbuttons(k))
research+='</section>'+labad
page('/research/','Research','Vision-language model safety, computer vision, federated learning, and an interactive optimization lab.',f'<div class="wrap">{research}</div>')
lead=title(back('/research/','Research'),'One surface, <em>three optimizers.</em>','Start from the same point. Change the update rule or learning rate, then follow the orange path.')
laboratory=f'''<div class="wrap lab">{lead}
<div class="labwrap">{slot(True)}
<div class="instruments">
<label for="optimizer">Optimizer</label><select id="optimizer">
<option value="gd">Gradient descent</option><option value="momentum">Momentum</option><option value="adam">Adam</option></select>
<p id="rule">Move against the gradient at the current point.</p>
<label for="rate">Learning rate <output id="rateNumber">0.06</output></label>
<input id="rate" type="range" min=".01" max=".2" step=".01" value=".06">
<label for="iterations">Step <output id="stepnumber">0</output></label>
<input id="iterations" type="range" min="0" max="60" step="1" value="0">
<div class="plotLabel">Loss <output id="lossvalue"></output></div>
<svg viewBox="-5 -5 318 106" class="lossplot" role="img" aria-label="Loss across 60 steps. Blue shows the path up to the selected step.">
<path d="M4 8h300M4 51h300M4 96h300" stroke="#c9d5ef" fill="none" stroke-dasharray="3 3"/>
<g stroke-width="2.2" fill="none" stroke-linejoin="round"><polyline id="lossline" stroke="#b5c5f7"/><polyline id="trace" stroke="#1645e6"/></g><circle id="pin" fill="#fa5d14" r="4"/></svg></div></div>
<section class="lesson"><div><small>Try this</small><h2>Same start. Different valley.</h2></div>
<div><p>Set the learning rate to 0.10 and move the step slider to 60. Gradient descent ends near a loss of 0.05. Switch to Adam. Its coordinate-wise updates lead to a different valley, around 0.87.</p>
<p>Now lower Adam’s learning rate to 0.06. Watch where the path turns. The comparison depends on this surface, this starting point and the number of steps.</p>
<details><summary>How the experiment works {ic('plus')}</summary><p>This interactive example uses a quadratic bowl with six Gaussian bumps and dips. The browser computes the exact gradient at each update. Parameters stay within the edges of the plot. All three runs start at (0.475, −0.76). Momentum uses 0.82. Adam uses 0.9 and 0.999 with bias correction.</p><a class="link" href="/landscape.js" target="_blank" rel="noopener">See the implementation {ic('ne')}</a></details>
</div></section></div>'''
page(lab,'Optimization lab','Compare three optimizers on an interactive 3D surface with a live loss curve.',laboratory,'landscape',body='labpage')
info=title('Experience','Software and <em>applied AI.</em>','At Amazon I worked on the quality and cost of image generation. At MrMed I built software for customers, support teams and writers.')
info+=outline(routes['amazon'],'Applied Scientist Intern · Aug – Dec 2026 · Bengaluru','Amazon','I built six image editing workflows for sellers. A vision-language model checked each edit and decided whether another generation was worth the time.','amazon','Open case study',addition='<span class="metricnote">120s → 28s mean latency</span>')
info+=outline(routes['editor'],'Software Developer Intern · Oct 2024 – Jul 2026 · Remote','MrMed','I owned customer and admin dashboards, built a rich text editor and helped ship a support assistant using retrieval, model routing and a semantic cache.','editor','Open case study',addition='<span class="metricnote">~79% fewer tokens for support</span>')
page('/experience/','Experience','Explore the systems I built at Amazon and MrMed.',f'<div class="wrap experience">{info}</div>')
proj=title('Projects','Systems I’ve <em>built.</em>','Developer tools, computer vision and the infrastructure that keeps services running.')
proj+='<div class="featureGrid pick">'+''.join(feature(k) for k in ['inspectra','ping','codedock'])+'</div>'
filters=tabs('filters','Filter by category',[(c,c) for c in ['All','Software','Systems','AI tools','ML']])
proj+=f'''<section id="archive" class="chapter"><div class="heading"><h2>Project archive</h2>{ext(github,'GitHub')}</div><div class="tools"><label class="search">{ic("magnifier")}<input type="search" placeholder="Search projects or tech" aria-label="Search projects or technologies" id="search"></label>{filters}</div><div class="project-list">'''
for name,area,desc,tech,repo,k,*status in projects:
 note=f'<em>{status[0]}</em>' if status else ''
 code=ext(github+repo,'Code') if repo else ''
 details=a(routes[k],'Details','link','') if k else ''
 proj+=f'''<article class="project" data-area="{area}"><div><h3>{name}{note}</h3><p>{desc}</p></div><span class="tech">{tech}</span><div class="outputs">{details}{code}</div></article>\n'''
proj+='''<p class="empty" hidden>No matches. Try another technology or clear your search.</p></div><div class="listfoot"><span id="matches" role="status"></span><button class="link" id="moreprojects" hidden>View all projects</button></div></section>'''
page('/projects/','Projects','Explore interactive walk-throughs and search projects by name or technology.',f'<div class="wrap projects">{proj}</div>')
from articles import publish
publish(page,extra['read'],ic,back)
about=f'''<div class="wrap about"><div class="bio"><div>
{title('About','Hi, I’m <em>Krishna.</em>')}
<p>I’m a computer science student at JECRC University in Jaipur. I’m drawn to the point where a research question turns into an engineering decision.</p>
<p>At Amazon, that meant deciding when to trust an image edit and when to spend another round of inference. At MrMed, I worked on how a support assistant could reuse answers to similar questions, and how writers could stay in control of AI edits.</p>
<p>I’m interested in applied science, machine learning and software engineering roles.</p>
<div class="outputs">{a('mailto:'+email,'Get in touch','primary','mail')}{ext(resume_url,'Résumé')}</div></div>
<figure class="portrait"><section><img src="/krishna.webp" alt="Krishna speaking into a microphone in a university auditorium" width="1500" height="1001"></section><figcaption>On campus</figcaption></figure></div>
<div class="education"><strong>JECRC University</strong><span>B.Tech. Computer Science &amp; Engineering</span><span>2023 – 2027</span><span>500+ LeetCode problems solved</span></div>
<section id="events" class="chapter"><div class="heading"><h2>Events &amp; recognition</h2>{extra['events']}</section>
</div>'''
page('/about/','About','Background, education, events and contact information.',about)
