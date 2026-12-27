from render import *
from textwrap import dedent
def nextpage(k):
 return f'''<a href="{routes[k]}" class="nextpage"><div><small>Read next</small><h2>{stories[k][1]}</h2></div>{ic('right')}</a>'''
def narrative(steps,fig):
 return '<section class="journey"><div class="stickyFig">'+fig+'</div><div class="sections">'+''.join(f'<div class="stage"><small>0{n+1} / 0{len(steps)}</small><h2>{name}</h2><p>{detail}</p></div>' for n,(name,detail) in enumerate(steps))+'</div></section>'
def sequence(k,steps):
 return f'<div class="steps" data-sequence="{k}">'+''.join(f'<span><b>{j+1:02}</b>{s}</span>' for j,s in enumerate(steps))+'</div>'
def write(k,category,tag,name,description,rest,upnext,extraLinks='',caption=''):
 path=routes[k]
 outer=f'''<div class="wrap detail" data-story="{k}">{back('/'+category.lower()+'/',category)}
 <article class="study"><div class="studyOpen"><div class="lede"><small>{tag}</small>
 <h1>{name}</h1><p>{description}</p>
 <div class="outputs">{extraLinks}{refbuttons(k)}<button class="sharelink" id="caseLink">{ic('link')} Copy link</button></div></div>
 <div id="inside">{caption}</div></div>{rest}</article>{nextpage(upnext)}</div>'''
 page(path,re.sub('<.*?>','',name),description,outer,'cases',{'id':k,'icons':{z:icons[z] for z in ['left','right','next','prev']}},'casepage')
metrics='''<section class="measurements reveal"><div><small>Model-judged quality</small><strong>33% → 74%</strong></div><div><small>Mean latency</small><strong>120s → 28s</strong></div><div><small>Average cost per generation</small><strong>~85% lower</strong><p>Against the tested Gemini baselines</p></div></section>'''
steps=[
 ('Start with the seller’s intent', 'A seller might want the same blue lamp in a living room, or a shirt shown on a model. The scene can change, but the product has to remain recognizable.'),
 ('Generate a candidate', 'I served a diffusion model on AWS SageMaker. The request determines the image workflow, from background cleanup and aspect ratio changes to virtual try-on.'),
 ('Check the edit', 'The vision-language verifier checks product fidelity, composition and commercial readiness. A plausible room still fails if the model changes the shape of the lamp.'),
 ('Stop or refine', 'Verification took 56% of a round’s runtime. A passing edit exits early. A failed edit can use another round within a fixed retry budget. This gives difficult examples more compute.')]
bird=f'''<div class="bird" data-pos="0"><div class="scene"><img id="bird" loading="lazy" width="1456" height="1080" alt="Illustration of a hummingbird emerging from particles" src="/bird.webp"><canvas id="dust" aria-hidden="true"></canvas></div>
<div class="motion"><label for="signal">Noise</label><input id="signal" type="range" aria-label="Reveal the hummingbird" min="0" max="100" value="80"><label for="signal">Detail</label><button id="pause" aria-label="Pause particle animation">{ic('pause')}{ic('play')}</button></div></div>'''
rest=metrics+narrative(steps,'<small>System architecture</small>'+extra['diagram'])+f'''<section class="birdlesson"><div><small>Visual intuition</small><h2>From noise to detail</h2><p>Drag the slider to see structure emerge from noise. This particle animation illustrates the idea of denoising. The verifier evaluates the finished image after generation.</p></div>{bird}</section>'''
write('amazon','Experience','Amazon · Applied Scientist Intern · Aug – Dec 2026','Smart Media <em>Studio.</em>','A good product photo can still show the wrong product. I built six image workflows that check what changed before returning an edit to the seller.',rest,'vlm')
amazonfile=root/'experience/amazon/index.html'
amazonfile.write_text(amazonfile.read_text().replace('</head>','<script defer src="/field.js"></script></head>'))
def note(title,paras,label='Design notes'):
 return f'<section class="lesson reveal"><div><small>{label}</small><h2>{title}</h2></div><div>'+''.join(f'<p>{p}</p>' for p in paras)+'</div></section>'
def flow(items):
 return '<div class="flow">'+ic('right').join(f'<span>{s}</span>' for s in items)+'</div>'
mrmed = """<section class="measurements reveal">
<div><small>Support assistant</small><strong>~79%</strong><p>Fewer tokens used</p></div>
<div><small>Web performance</small><strong>20%</strong><p>Higher engagement</p></div>
<div><small>Editor licensing</small><strong>$145</strong><p>Saved per month</p></div></section>"""
mrmed+=note('What can we reuse?',['Two customers can ask the same question using very different words. I helped build a Python and FastAPI service that used Redis to find semantically similar questions and reuse a previous answer when appropriate.','For questions that needed a new answer, the service retrieved passages from Amazon Bedrock Knowledge Bases. Rules routed requests between Claude Haiku and Sonnet. Together these changes reduced token usage by about 79%.'],'Support assistant')
mrmed+=f"""<section class="diagramrow"><small>On a cache miss</small>{flow(['Question','Retrieve passages','Select model','Answer'])}</section>"""
mrmed+=note('Keep the dashboard responsive.',['I owned the customer and admin dashboards and connected them to backend APIs with Redux and TanStack Query. The wider infrastructure handled 19 million monthly CDN requests and serverless invocations, with an error rate under 0.1%.','I migrated the frontend from Next.js 14 to 16 and upgraded React to 19.2. Lazy loading, code splitting, caching and rendering improvements contributed to a 20% increase in user engagement.'],'Product engineering')
mrmed+=note('Give the writer the last word.',['Editors often wanted to shorten a paragraph while preserving the surrounding text. I built a headless Tiptap editor with a LangGraph workflow for rewriting just the selected passage. Writers could inspect and accept the suggestion in place.','The editor saved $145 a month in licensing. The example above uses a fixed rewrite so you can try the approval and undo steps.'],'Editing workflow')
mrmed+=f"""<section class="diagramrow"><small>Editor architecture</small>{flow(['Tiptap selection','LangGraph','Suggestion','Writer approval'])}</section>"""
write('editor','Experience','MrMed · Software Developer Intern · Oct 2024 – Jul 2026','Software for an <em>online pharmacy.</em>','I owned two dashboards, helped build a support assistant and built an AI editor for writers. Try a sample edit, then explore the engineering behind each tool.',mrmed,'inspectra')
vsteps=[
 ('Hold the words fixed','A prompt rendered as a chat message can look very different from a handwritten note. Keeping the request identical makes presentation the variable we can study.'),
 ('Compare the response','Run each rendering through the same vision-language model. Compare the decisions for each request across layouts, rather than pooling every response into one score.'),
 ('Separate the two errors','An unnecessary refusal blocks a harmless request. An unsafe answer helps with a harmful request. A change in refusal rate can hide movement in either direction.')]
fig='''<div class="studyfig"><small>Evaluation design</small>
<div class="formatgrid"><div>Explain gravity.</div><div><span>Explain gravity.</span></div><div><span>Explain gravity.</span></div><div>Explain gravity.</div></div>
<div class="modelnode">Vision-language model</div><div class="branches"><span>Unnecessary refusal</span><span>Unsafe answer</span></div>
<p>Two error types measured across the test set</p></div>'''
rest=narrative(vsteps,fig)+note('What would a benchmark miss?',['A single layout cannot tell us whether a model would respond consistently to another rendering. The study asks how often decisions change when only the presentation changes.','The example above illustrates the experimental setup. The study is under review, so no unpublished model responses or scores are shown here.'],'Interpretation')
write('vlm','Research','First author · Under review','Same words, <em>different verdict?</em>','Does changing the visual layout of a request change a vision-language model’s safety decision? Switch between four renderings of the same sentence.',rest,'coffee')
refs={
 'coffee':('Coffee leaf <em>classification.</em>','When a leaf shows signs of disease, can a neural network extract useful visual features for a tree-based classifier?','Why combine two models?',['The convolutional network turns a leaf image into a feature vector. XGBoost uses those features to predict the class. Separating the two steps makes the classifier an explicit design choice.','A useful follow-up is to keep the image split and feature extractor fixed while changing the classifier. That isolates how much of a difference the decision rule makes.'],'medical'),
 'medical':('Learning across <em>medical datasets.</em>','How can multiple sites train a shared model while keeping raw records local? The study compares FedAvg and FedProx.','What changes between the two?',['FedAvg combines locally trained models into a shared model. When one site has a very different data distribution, its local update can move far from the others.','FedProx adds a penalty for moving away from the current shared parameters during local training. This changes the local objective while retaining the model-sharing setup.'],'news'),
 'news':('How should a model <em>tag the news?</em>','The same article contains several clues about its subject. Our study compares single-channel, multichannel and multimodal convolutional networks.','Separate two design choices.',['A multichannel design changes how information is processed in parallel. A multimodal design also changes which kinds of signals the model can access.','Comparing these architectures helps frame two questions. Did a system improve because of how it combined features? Or did it gain access to a more informative input?'],'vlm')
}
for k,venue,t,_,doi,repo in studies[1:]:
 name,question,subtitle,copy,nxt=refs[k]
 bib=(root/(k+'.bib')).read_text()
 raw=re.search(r'author = \{(.+)\},',bib)[1]
 ppl=[' '.join(reversed(z.replace('{','').replace('}','').split(', '))) for z in raw.split(' and ')]
 authors=', '.join(ppl).replace('Krishna Mohan','<strong>Krishna Mohan</strong>')
 rest=note(subtitle,copy,'Method')
 rest+=f'''<section class="cite"><small>Publication</small><h3>{t}</h3><p>{authors}</p><p class="venue">{venue}</p><div class="outputs">{refbuttons(k)}</div></section>'''
 write(k,'Research',venue,name,question,rest,nxt,caption=pic(k))
builds={
 'inspectra':('From pull request to <em>review.</em>','I built Inspectra to review a change when someone opens or updates a GitHub pull request. Try the sample diff to see the feedback a reviewer might receive.','Keep the webhook fast.',['The webhook hands work to Inngest. A background job gets the pull request and diff, asks Gemini for a review, posts a comment on the pull request and saves the result in PostgreSQL.','In this example, dividing by the length of an empty list produces NaN. The example caller expects null, so the proposed fix checks the input before dividing. Applying the change here only updates the example.'],['GitHub webhook','Inngest job','Review diff','PR comment'],'ping'),
 'ping':('Is the site <em>still up?</em>','ping.me schedules uptime checks, records response times and makes the history visible in a dashboard. Follow a check through the system.','Keep scheduling independent.',['The scheduler decides when to run a check. Redis Streams holds the work until a worker can make the HTTP request. A slow site can occupy a worker without tying up the scheduler.','The dashboard reads stored results from PostgreSQL, so opening it doesn’t trigger a new probe.'],['TypeScript','Redis Streams','PostgreSQL'],'softmax'),
 'softmax':('Softmax, <em>at the terminal.</em>','A Python coding agent that can inspect a file, propose an edit and ask for approval before applying it.','A proposal is a separate step.',['A tool request from the model describes an action. The agent controls whether the action runs. That distinction lets a user inspect a proposed edit before a write.','After execution, the result goes back into the conversation. The next decision can then depend on what actually happened.'],['Python','LLM APIs','Tool execution'],'codedock'),
 'codedock':('Genos, <em>in the browser.</em>','I built Genos, originally called CodeDock, to turn a short request into a project you can run and edit in a browser.','From a prompt to a running app.',['An Express backend sends the prompt to Claude to choose a template and generate project files. The React client assembles the file tree and mounts it in a WebContainer.','The browser installs dependencies and starts a development server. The preview becomes available when the server reports that it is ready.'],['React','Express','Claude','WebContainers'],'autochain'),
 'solbot':('Two paths through <em>SolBot.</em>','In this two-person project, we separated market research from wallet actions. Explore how each request moves through the app.','Keep the decision with the user.',['A seven-node LangGraph workflow identifies a ticker, retrieves prices and news, analyzes each source and produces a combined report. Treating the two streams separately makes it easier to see which source supports each observation.','For a transfer request, the wallet interface shows the proposed transaction. The user decides whether to approve it in Phantom. The walkthrough on this page uses no wallet or live account.'],['Python','LangGraph','React','Solana'],'inspectra'),
 'produce':('What’s in <em>the frame?</em>','A vision pipeline for fresh produce and packaged items, built for Flipkart GRiD 6.0.','Choose the right evidence.',['For produce, the detector localizes the object to assess its condition. Packaged items carry information in text, so the pipeline also needs an OCR route.','FastAPI exposes the results to the application. The highlighted fruit is an illustration of localization, without any model predictions.'],['YOLOv11','PaddleOCR','FastAPI'],'softmax'),
 'autochain':('AutoChain <em>workflows.</em>','A visual tool for building multistep workflows with a recovery path for failed actions.','Decide how to recover.',['A workflow designer connects actions in React Flow. A backend service runs the steps. When a step fails, the next action depends on what went wrong.','A temporary timeout might justify a retry. A missing approval calls for human review. Making the two paths explicit keeps the user in control.'],['React Flow','Node.js','Redis'],'solbot')
}
for k,(name,q,subtitle,paras,items,nxt) in builds.items():
 rest=f'<section class="diagramrow"><small>{"Architecture" if k=="inspectra" else "Built with"}</small>'+flow(items)+'</section>'+note(subtitle,paras)
 write(k,'Projects',stories[k][1]+' · '+stories[k][0],name,q,rest,nxt,caption=pic(k) if k in ['ping','softmax','produce'] else '')
