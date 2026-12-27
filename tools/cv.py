from reportlab.pdfgen.canvas import Canvas
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.colors import HexColor
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfbase.pdfmetrics import registerFont
from pathlib import Path
import sys
font_dir = Path(sys.argv[1]) if len(sys.argv)>1 else Path('/usr/share/fonts/truetype/artifacts')
for name,w in [('dm','400Regular'),('bold','700Bold')]:
 registerFont(TTFont(name,str(font_dir / 'dm-sans' / ('DMSans_'+w+'.ttf'))))
c=Canvas("site/Krishna-Mohan.pdf",pagesize=(595,842),invariant=1)
c.setTitle("Krishna Mohan | Software Engineering · ML · Applied Science")
c.setAuthor("Krishna Mohan")
dark='#151627'
ink='#313244'
accent='#204bdf'
muted='#5c5b6e'
def line(x,y,t,sz=10,face='dm',color=ink,right=False,url=None):
 c.setFillColor(HexColor(color));c.setFont(face,sz)
 (c.drawRightString if right else c.drawString)(x,y,t)
 if url:c.linkURL(url,(x,y-2,x+c.stringWidth(t,face,sz),y+sz),relative=0)
line(35,790,"Krishna Mohan",27,'bold',dark)
line(560,791,"Software Engineering · ML · Applied Science",10.8,"bold",accent,True)
line(35,768,'Jaipur, India',10)
for x,t,u in [(112,'krishnamohan935852@gmail.com','mailto:krishnamohan935852@gmail.com'),(308,'github.com/krishna9358','https://github.com/krishna9358'),(449,'linkedin.com/in/krishna9358','https://www.linkedin.com/in/krishna9358/')]:
 line(x,768,t,9,'dm',accent,url=u)
y=739
def head(t):
 global y
 line(35,y,t.upper(),10,'bold',accent)
 c.setStrokeColor(HexColor('#d5d3e1'));c.line(35,y-6,560,y-6);y-=25
def name(t,r='',url=None):
 global y
 line(35,y,t,11.3,'bold',dark,url=url);line(560,y,r,9.5,'dm',muted,True);y-=8
def body(t):
 global y
 p=Paragraph(t,ParagraphStyle('text',fontName='dm',fontSize=10.4,leading=13.7,textColor=HexColor(ink)))
 _,h=p.wrap(525,700);y-=h;p.drawOn(c,35,y);y-=5
head('Experience')
name('Amazon  /  Applied Scientist Intern','Bengaluru   ·   Aug – Dec 2026')
body('Built and deployed an image generation and editing pipeline on AWS SageMaker for six production workflows, including virtual try-on, lifestyle scenes, background changes, aspect ratios, dimensions and A+ infographics.')
body('Designed a verifier-guided diffusion loop with early stopping and iterative refinement. Identified vision-language verification as 56% of per-round runtime.')
body('Improved model-judged quality from 33% to 74% across fidelity, commercial readiness and composition. Cut mean end-to-end latency from 120s to 28s and average generation cost by ~85% versus tested Gemini baselines.')
y-=11
name('MrMed.in  /  Software Developer Intern','Remote   ·   Oct 2024 – Jul 2026')
body('Owned customer and admin dashboards. Migrated Next.js and React, integrated APIs and improved rendering, caching and loading performance, contributing to 20% higher engagement.')
body('Helped build a FastAPI support assistant with Bedrock retrieval, model routing and Redis semantic caching, reducing token usage by about 79%.')
body('Built a headless Tiptap editor with LangGraph workflows for contextual generation and rewriting, saving $145 per month in licensing costs.')
y-=11
head('Research & publications')
body('First author, under review  ·  Studied how visual presentation affects over-refusal and under-refusal in vision-language models when requests contain the same text.')
body('Coffee plant disease classification with a CNN–XGBoost composite model  ·  Springer, ComSys 2023<br/>Medical dataset privacy preservation with federated learning  ·  IEEE, ELEXCOM 2023<br/>Multimodal deep learning for news category tagging  ·  Springer, CVIP 2023')
y-=11
head('Selected projects')
for title,r,desc,repo in [('Inspectra','Next.js, Vercel AI SDK','Built an asynchronous review pipeline that queues webhook events, analyzes diffs with Gemini and posts feedback on GitHub pull requests.','inspectra'),('Genos (CodeDock)','React, TypeScript, Express, Claude','Built a prompt-to-code app with Claude and a WebContainer runtime for editing and previewing generated projects directly in the browser.','CodeDock'),('ping.me','TypeScript, Redis Streams, PostgreSQL','Built an uptime monitor with a scheduler, queue and background workers to run HTTP checks, store response times and show availability on a dashboard.','ping.me')]:
 name(title,r,'https://github.com/krishna9358/'+repo);body(desc);y-=7
y-=4
head('Technical skills')
body('Python, C++, TypeScript, JavaScript, SQL, PyTorch, scikit-learn, NumPy, Transformers, diffusion models, RAG, AWS (SageMaker, Lambda, S3, CDK), Docker, Linux, Git, PostgreSQL, MongoDB, Redis, Qdrant')
y-=11
head('Education & recognition')
name('JECRC University  /  B.Tech. Computer Science and Engineering','Jaipur   ·   2023 – 2027')
body('Amazon ML Challenge — two top-100 finishes   ·   Smart India Hackathon 2024 — national runner-up<br/>Flipkart GRiD 6.0 — top 50   ·   Amazon ML Summer School 2026   ·   Claude Global Hackathon — top 500')
print(y);c.save()
