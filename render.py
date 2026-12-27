from pathlib import Path
import re,json
from html import escape
root=Path('site')
def load(name):return json.loads(Path(name+'.json').read_text())
data=load('cards')
extra=load('excerpts')
icons=load('graphics')
ic=lambda k: icons[k]
stories,tracks,routes,arts,projects,studies=[data[k] for k in ('stories','tracks','routes','art','projects','studies')]
soc=extra['soc']
swirl=(root/'mark.svg').read_text()
lab='/research/optimization/'
base='https://krishna-mohan-ai.vercel.app'
email='krishanmohank974@gmail.com'
github='https://github.com/krishna9358/'
def ext(url,label):return f'<a class="link" target="_blank" rel="noopener" href="{url}">{label} {ic("ne")}</a>'
def a(url,label,cls='link',i='right'):return f'<a class="{cls}" href="{url}">{label} {ic(i) if i else ""}</a>'
def jsondata(d):return json.dumps(d,ensure_ascii=False).replace('</','<\\/')
navs=['Research','Experience','Projects','Writing','About']
def nav(page):
 links=''
 for n in navs:
  u='/'+n.lower()+'/'
  current=' class="active" aria-current="page"' if page.startswith(u) else ''
  links+=f'<a href="{u}"{current}>{n}</a>'
 return f'''<header><div class="wrap head">
 <a class="brand" href="/" aria-label="Krishna Mohan, home">{swirl}<span>/krishna/</span></a>
 <span class="longline"></span><nav id="navigation" aria-label="Main">{links}</nav><span class="longline"></span>
 <a class="resume" href="/Krishna-Mohan.pdf" target="_blank" rel="noopener">[ Résumé {ic('ne')} ]</a>
 <button id="menu" aria-label="Open menu" aria-controls="navigation" aria-expanded="false"><span class="menu">[ Menu ]</span><span class="close">[ Close ]</span></button>
 </div><div id="progress"></div></header>'''
footer=f'''<footer class="wrap"><div><a class="mailme" href="mailto:{email}">{email} {ic('ne')}</a></div>
 <span class="longline"></span><div class="footerlinks"><a href="/about/#events">Events</a><a href="/writing/#reading">Reading list</a></div>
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
roles=tabs('roles','Choose focus',[('all','All'),('science','Applied science'),('mle','ML engineering'),('sde','Software')])
home=f'''<div class="cover"><section id="top" class="coverMain">
 <div class="wrap coverTitle"><div class="by">
 <a href="/about/" class="status">[ <span>Open to opportunities</span> ]</a>
 <h1>Krishna Mohan,<br><span class="changing" aria-hidden="true"><span id="roleword">Applied Scientist</span><i>.</i></span><span class="sr">Applied Scientist, ML Engineer and Software Engineer</span></h1>
 </div></div>
 <figure id="connect" class="exchange"><div class="handframe">
 <img id="photons" alt="" width="2172" height="724" src="/hands.webp" fetchpriority="high">
 <canvas id="hands" aria-label="A human hand and a robotic hand meeting in a field of pixels" role="img"></canvas>
 <span class="sparkCursor" aria-hidden="true"></span>
 <span class="factor human"><i></i>Human</span><span class="factor machine">Model<i></i></span>
 </div><button id="motion" aria-label="Pause homepage animation" title="Pause animation">{ic('pause')}{ic('play')}</button></figure>
 <div class="wrap coverNotes"><div class="overview">
 <p>I build <strong>multimodal AI systems</strong> and developer tools. At <a href="{routes['amazon']}">Amazon</a>, I cut average image generation time from 120s to 28s. At <a href="{routes['editor']}">MrMed</a>, I built an AI editor for writers.</p>
 <div class="links">{a('#highlights','Selected work','primary','down')}{a('mailto:'+email,'Get in touch','primary secondary','ne')}</div></div>
 <aside class="notice"><div><small><i></i> Research <b>·</b> <span>Under review</span></small><span class="longline"></span>{a('/research/','All research')}</div>
 <a class="featuredPaper" href="{routes['vlm']}"><span>Same words, <mark>different verdict?</mark></span>{ic('right')}</a></aside></div>
 </section>
 <div class="quick rolesline">{''.join(f'<a href="{link}" '+('data-route="'+key+'"' if key else '')+f'><span>0{index}</span>{label} {ic(icon)}</a>' for index,(link,key,label,icon) in enumerate([('/?focus=science#highlights','science','Applied science','down'),('/?focus=mle#highlights','mle','ML engineering','down'),('/?focus=sde#highlights','sde','Software','down'),('#experiment','','Interactive lab','down')],1))}</div></div>
 <section id="experiment" class="labpreview" aria-label="Optimization preview on a sample loss function"><div class="wrap">
 <div class="sectionline"><span>//01</span> Interactive lab <b></b><span>[ Optimization ]</span></div>
 <div class="labIntro"><h2>How does a model <br>find a minimum?</h2><p>Follow each step down a loss surface. Switch the optimizer to see how the same starting point can lead to a different valley.</p></div>
 <div class="labconsole"><div class="displayPane">{slot()}</div>
 <div class="monitor">
 <small>Optimizer</small>
 <div class="algos">{tabs('optchoice','Choose optimizer',[('gd','Gradient descent'),('momentum','Momentum'),('adam','Adam')])}</div>
 <div class="digits"><div><small>Step</small><strong id="runstep">00</strong></div><div><small>Loss</small><strong id="runloss">2.10</strong></div></div>
 <svg viewBox="0 0 308 94" aria-hidden="true" class="sparkline"><path d="M4 6h300M4 47h300M4 88h300" fill="none" stroke="#424739" stroke-dasharray="2 4"/><polyline id="projected" stroke="#55584e" stroke-width="1.4" fill="none"/><polyline id="actual" stroke="#d1fa42" stroke-width="2" fill="none"/><circle id="readhead" r="3.5" fill="#d1fa42"/></svg>
 <small class="rate">Demo · Rate 0.06 · 60 steps</small>{a(lab,'Open full lab','primary','ne')}
 </div></div>
 </div></section>
 <section class="wrap chapter" id="highlights"><div class="sectionline"><span>//02</span> Portfolio <b></b>{a('/projects/','Project archive')}</div><div class="heading"><h2>Selected work</h2>{roles}</div>
 <div class="featureGrid" aria-live="polite">{''.join(feature(k) for k in tracks['all'])}</div>
 <div class="focusLine" hidden><span id="focusInfo"></span><button id="copylink">{ic("link")} Copy view link</button></div>
 <div class="morework">{a('/research/','Research & papers')}{a('/experience/','Experience')}{a('/projects/','All projects')}</div></section>'''
state={'tracks':tracks,'routes':routes,'notes':data['notes'],'cards':{k:feature(k) for k in list(dict.fromkeys(['editor', 'medical', 'ping', 'inspectra', 'amazon', 'produce', 'coffee', 'vlm', 'softmax']+sum(tracks.values(),[])))}}
page('/','Krishna Mohan — Applied Science, ML & Software Engineering','Selected research and engineering by Krishna Mohan, from vision-language model evaluation to production image editing at Amazon.',home,'landscape',state,'home')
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
research+=labad
research+='<section class="chapter" id="publications"><div class="heading"><h2>Publications</h2><span class="sub">Peer-reviewed proceedings</span></div>'
for k,venue,t,desc,doi,repo in studies[1:]:
 research+=outline(routes[k],venue,t,desc,k,'Method','paperrow',refbuttons(k))
research+='</section>'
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
info=title('Experience','From editors to <em>image models.</em>','Two tools with a similar problem. How can a system suggest an edit while keeping the author’s intent intact?')
info+=outline(routes['amazon'],'Applied Scientist Intern · 2026 · Bengaluru','Amazon','I built six image editing workflows for sellers. A vision-language model checked each edit and decided whether another generation was worth the time.','amazon','Open case study',addition='<span class="metricnote">120s → 28s mean latency</span>')
info+=outline(routes['editor'],'Software Developer Intern · Oct 2024 – Jul 2026 · Remote','MrMed','I built customer and admin dashboards and a custom editor. Writers could rewrite a selected passage in place and decide which suggestions to keep.','editor','Open case study',addition='<span class="metricnote">$145 saved per month</span>')
page('/experience/','Experience','Explore the systems I built at Amazon and MrMed.',f'<div class="wrap experience">{info}</div>')
proj=title('Projects','Systems I’ve <em>built.</em>','Developer tools, computer vision and the infrastructure that keeps services running.')
proj+='<div class="featureGrid pick">'+''.join(feature(k) for k in ['inspectra','ping','softmax'])+'</div>'
filters=tabs('filters','Filter by category',[(c,c) for c in ['All','Software','Systems','AI tools','ML']])
proj+=f'''<section id="archive" class="chapter"><div class="heading"><h2>Project archive</h2>{ext(github,'GitHub')}</div><div class="tools"><label class="search">{ic("magnifier")}<input type="search" placeholder="Search projects or tech" aria-label="Search projects or technologies" id="search"></label>{filters}</div><div class="project-list">'''
for name,area,desc,tech,repo,k,*status in projects:
 note=f'<em>{status[0]}</em>' if status else ''
 code=ext(github+repo,'Code') if repo else ''
 details=a(routes[k],'Details','link','') if k else ''
 proj+=f'''<article class="project" data-area="{area}"><div><h3>{name}{note}</h3><p>{desc}</p></div><span class="tech">{tech}</span><div class="outputs">{details}{code}</div></article>\n'''
proj+='''<p class="empty" hidden>No matches. Try another technology or clear your search.</p></div><div class="listfoot"><span id="matches" role="status"></span><button class="link" id="moreprojects" hidden>View all projects</button></div></section>'''
page('/projects/','Projects','Explore interactive walk-throughs and search projects by name or technology.',f'<div class="wrap projects">{proj}</div>')
writing=title('Writing','From first <em>principles.</em>','My notes on the pieces of software and machine learning I wanted to understand from scratch.')
writing+=f'''<div class="shelf">{extra['blogs']}</div>
<section class="chapter" id="reading"><div class="heading"><h2>Reading list</h2><span class="sub">Papers and essays by other authors</span></div>{extra['read']}</section>'''
page('/writing/','Writing','Four articles by Krishna Mohan and a personal reading list.',f'<div class="wrap writing">{writing}</div>')
about=f'''<div class="wrap about"><div class="bio"><div>
{title('About','Hi, I’m <em>Krishna.</em>')}
<p>I’m a computer science student at JECRC University in Jaipur. I’m drawn to the point where a research question turns into an engineering decision.</p>
<p>At Amazon, that meant deciding when to trust an image edit and when to spend another round of inference. At MrMed, it meant giving writers control over each rewrite.</p>
<p>I’m interested in applied science, machine learning and software engineering roles.</p>
<div class="outputs">{a('mailto:'+email,'Get in touch','primary','mail')}{ext('/Krishna-Mohan.pdf','Résumé')}</div></div>
<figure class="portrait"><section><img src="/krishna.webp" alt="Krishna speaking into a microphone in a university auditorium" width="1500" height="1001"></section><figcaption>On campus</figcaption></figure></div>
<div class="education"><strong>JECRC University</strong><span>B.Tech. Computer Science &amp; Engineering</span><span>2023 – 2027</span><span>500+ LeetCode problems solved</span></div>
<section id="events" class="chapter"><div class="heading"><h2>Events &amp; recognition</h2>{extra['events']}</section>
</div>'''
page('/about/','About','Background, education, events and contact information.',about)
