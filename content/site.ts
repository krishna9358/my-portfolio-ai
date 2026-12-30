/**
 * Every word on the home page and everything the guide says. Facts come from the resume,
 * the GitHub repos and Krishna's own LinkedIn write-ups. Epoch's lines are recorded, so
 * changing one also means recording it again: see scripts/make-voice.py.
 */
export type Look = 'idle' | 'happy' | 'wink' | 'smug' | 'starry' | 'dizzy' | 'surprised' | 'shy' | 'sleepy';
/** `say` is what the page shows. `read` is what the voice is given: tags for tone, spelling for sound. */
export type Line = { id: string; say: string; aloud?: string; read?: string; look?: Look };

export const me = {
  name: 'Krishna Mohan',
  first: 'Krishna',
  role: 'I train models, then build what runs them.',
  photo: '/me.jpg',
  email: 'krishnamohan935852@gmail.com',
  /** The resume with the phone number taken out. */
  resume: '/krishna-mohan-resume.pdf',
  links: [
    { label: 'GitHub', href: 'https://github.com/krishna9358' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/krishna9358/' },
    { label: 'X', href: 'https://x.com/krshxxna' },
  ],
};

export const hero = {
  lead: 'Applied Scientist Intern at Amazon (Aug – Dec 2026), building diffusion pipelines, VLM verifiers, and adaptive test-time compute.',
  more: 'Previously Software Developer Intern at MrMed (Oct 2024 – Jul 2026): a RAG assistant cutting token use by ~79%, and dashboards serving 19M monthly requests. Three published papers, one first-author under review. Final-year B.Tech CSE at JECRC University (2023 – 2027).',
  card: { title: 'Looks Matter', note: 'First author, under review', href: '/research/#looks-matter' },
  record: [
    { k: 'Image quality, model-judged', v: '33% → 74%' },
    { k: 'Mean latency per image', v: '120s → 28s' },
    { k: 'MrMed RAG token usage', v: '−79%' },
    { k: 'Published papers', v: '3' },
  ],
};

export const terminal = {
  prompt: 'krishna@jaipur ~ zsh',
  hint: '# best with sound on',
  cmd: 'torchrun krishna.py --epoch 1',
  out: [
    ['', 'Loading checkpoint 2026.12.30'],
    ['', '  world_size=1  (just the one of him)'],
    ['', ' '],
    ['role', 'applied science · ML · software'],
    ['amazon', 'quality 33% → 74%'],
    ['latency', '120s → 28s'],
    ['papers', '3 published · 1 in review'],
    ['status', 'open to work'],
    ['epoch', 'your guide'],
  ] as [string, string][],
};

/** Epoch reads these rows aloud while the ball lands on each word. */
export const lyric = {
  rows: ['A beautiful photo of the wrong product is still wrong.', 'So I built a pipeline that checks its own work, and stops once it’s good enough.', 'Two minutes became twenty-eight seconds.'],
  card: { title: 'Smart Media Studio at Amazon', note: 'Read the case study', icon: '/icons/amazon-loop.svg', href: '/work/amazon/' },
};

const L = (id: string, look: Look, say: string, read: string): Line => ({ id, look, say, read });
/** The guide. One line per seat on the page, keyed by the seat's id. */
export const lines: Record<string, Line> = {
  born: L('born', 'surprised', 'Oh, hey. I’m Epoch. You just ran a script off the internet. Bold.', '[surprised] Oh, hey. I\'m Epoch. [amused] You just ran a script off the internet. [deadpan] Bold.'),
  ribbon: L('ribbon', 'smug', 'That sign? It says he’s open to work. Subtle, I know.', '[whispers] That sign? It says he\'s open to work. [sarcastic] Subtle, I know.'),
  present: L('present', 'happy', 'And that’s Krishna. He trains models. I was one of the easier ones.', '[warmly] And that\'s Krishna. He trains models. [chuckles] I was one of the easier ones.'),
  hero: L('hero', 'wink', 'Scientist, ML engineer, software engineer. He couldn’t pick a loss function, so he’s optimising all three.', '[playfully] Scientist, M.L. engineer, software engineer. He couldn\'t pick a loss function, [deadpan] so he\'s optimising all three.'),
  builds: L('builds', 'smug', 'Meet the pet projects. No fur, no walks. Just segfaults and joy.', '[cheerfully] Meet the pet projects. No fur, no walks. [deadpan] Just seg faults and joy.'),
  lyric: { id: 'lyric', look: 'smug', aloud: lyric.rows.join(' '), say: 'His words, not mine. I’d have opened with the robot.', read: '[thoughtful] A beautiful photo of the wrong product is still wrong. So I built a pipeline that checks its own work, and stops once it\'s good enough. [proudly] Two minutes became twenty-eight seconds. [long pause] [deadpan] His words, not mine. I\'d have opened with the robot.' },
  reel: L('reel', 'starry', 'His greatest hits, on loop. I’ve seen it nine hundred times. Still converging.', '[proudly] His greatest hits, on loop. I\'ve seen it nine hundred times. [flatly] Still converging.'),
  dial: L('dial', 'dizzy', 'Keep scrolling, it spins. This is what counts as fun around here.', '[excited] Keep scrolling, it spins! [deadpan] This is what counts as fun around here.'),
  tools: L('tools', 'smug', 'Every tool he uses. He’s read all the docs. Well. Some of the docs.', '[confidently] Every tool he uses. He\'s read all the docs. [hesitates] Well. Some of the docs.'),
  jobs: L('jobs', 'happy', 'Amazon and MrMed. Real companies, with real users. I checked.', '[confidently] Amazon and Mister Med. Real companies, with real users. [whispers] I checked.'),
  papers: L('papers', 'shy', 'Three papers published, one under review. Reviewer two, if you’re here: be nice.', '[proudly] Three papers published, one under review. [nervously] Reviewer two, if you\'re here: be nice.'),
  explore: L('explore', 'wink', 'Pick a door. They’re all good. I’m hard-coded to say that.', '[cheerfully] Pick a door. They\'re all good. [deadpan] I\'m hard coded to say that.'),
  talk: L('talk', 'happy', 'And that’s the full run. Hire him, and I’ll finally stop talking. Probably.', '[warmly] And that\'s the full run. Hire him, and I\'ll finally stop talking. [mischievously] Probably.'),
  menu: L('menu', 'happy', 'Alright. Where to?', '[casually] Alright. Where to?'),
  work: L('work', 'smug', 'The day jobs. With diagrams. You did ask for technical.', '[cheerfully] The day jobs. With diagrams. [smugly] You did ask for technical.'),
  projects: L('projects', 'wink', 'The pet projects, up close. He says he has no favourites. He’s lying.', '[playfully] The pet projects, up close. He says he has no favourites. [whispers] He\'s lying.'),
  case: L('case', 'happy', 'Case study time. How it works, why it’s built that way, and what still hurts.', '[confidently] Case study time. How it works, why it\'s built that way, [sighs] and what still hurts.'),
  lab: L('lab', 'starry', 'Welcome to the lab. Please don’t touch the gradients. Okay, fine. Touch them.', '[excited] Welcome to the lab. Please don\'t touch the gradients. [laughs] Okay, fine. Touch them.'),
  blog: L('blog', 'smug', 'He explains things from scratch, because “just import it” wasn’t a good enough answer.', '[amused] He explains things from scratch, because "just import it" wasn\'t a good enough answer.'),
  post: L('post', 'idle', 'Get comfortable. There’s something to poke about halfway down.', '[softly] Get comfortable. [mischievously] There\'s something to poke about halfway down.'),
  about: L('about', 'happy', 'The origin story. Spoiler: it’s mostly debugging.', '[dramatically] The origin story. [deadpan] Spoiler: it\'s mostly debugging.'),
  contact: L('contact', 'wink', 'Write to him. He replies faster than his first inference engine. Low bar, honestly.', '[warmly] Write to him. He replies faster than his first inference engine. [chuckles] Low bar, honestly.'),
  // changing clothes
  poke1: L('poke1', 'starry', 'Gold. Finally, a reward signal I respect.', '[impressed] Gold. Finally, a reward signal I respect.'),
  poke2: L('poke2', 'smug', 'Dark mode. Now I look like I know Vim.', '[mysteriously] Dark mode. Now I look like I know Vim.'),
  poke3: L('poke3', 'happy', 'And back to baseline. Every experiment needs one.', '[relieved] And back to baseline. Every experiment needs one.'),
  goggles: L('goggles', 'smug', 'Safety goggles. We’re about to divide by zero.', '[seriously] Safety goggles. We\'re about to divide by zero.'),
  grad: L('grad', 'happy', 'Class of 2027. I audited. Loudly.', '[proudly] Class of twenty twenty-seven. I audited. [whispers] Loudly.'),
  dj: L('dj', 'idle', 'Headphones on. Do not disturb. Model’s training.', '[coolly] Headphones on. Do not disturb. Model\'s training.'),
  // nobody is scrolling
  idle: L('idle', 'happy', 'Take your time. I have, like, infinite context.', '[softly] Take your time. I have, like, infinite context.'),
  idle2: L('idle2', 'wink', 'Psst. There’s more below. No spoilers.', '[whispers] Psst. There\'s more below. No spoilers.'),
  idle3: L('idle3', 'shy', 'Still there? Same. I live here.', '[playfully] Still there? [sighs] Same. I live here.'),
  chai: L('chai', 'happy', 'Chai break. It’s a synchronisation barrier.', '[contentedly] Chai break. It\'s a synchronisation barrier.'),
  selfie: L('selfie', 'wink', 'Selfie. For the validation set.', '[cheerfully] Selfie! For the validation set.'),
  docs: L('docs', 'idle', 'Reading a paper. Skipped straight to the results.', '[whispers] Reading a paper. Skipped straight to the results.'),
  wake: L('wake', 'surprised', 'I wasn’t asleep. I was in a local minimum.', '[startled] Huh? I wasn\'t asleep. I was in a local minimum.'),
  sound: L('sound', 'starry', 'Oh good, sound. I’ve been monologuing to no one.', '[relieved] Oh good, sound! I\'ve been monologuing to no one.'),
  // picking up a line that was cut off
  resume1: L('resume1', 'happy', 'Right. Where was I?', '[clears throat] Right. Where was I?'),
  resume2: L('resume2', 'shy', 'Restoring from checkpoint. Anyway.', '[embarrassed] Restoring from checkpoint. Anyway.'),
};

export type Project = { slug: string; title: string; summary: string; icon: string; kind: string; year: string; tech: string[]; repo?: string; live?: string; shot?: string };
/** The carousel and the index. The case studies themselves are in content/cases.tsx, by slug. */
export const projects: Project[] = [
  { slug: 'cpuinfer', title: 'CPUInfer', icon: '/icons/cpuinfer.svg', kind: 'Inference', year: '2026', summary: 'An LLM forward pass in plain C++, on an ARM CPU.', tech: ['C++20', 'ARM', 'GGUF', 'CMake'], repo: 'https://github.com/krishna9358/inference-engine' },
  { slug: 'torchfeather', title: 'TorchFeather', icon: '/icons/torchfeather.svg', kind: 'Training', year: '2026', summary: 'One mixture-of-experts model, split across many GPUs.', tech: ['PyTorch', 'FSDP', 'DTensor', 'CUDA'], repo: 'https://github.com/krishna9358/distributed-training-framework' },
  { slug: 'entity-resolution', title: '17 Trillion Pairs', icon: '/icons/pairs.svg', kind: 'Competition', year: '2026', summary: 'Matching 10 million messy records for the Amazon ML Challenge.', tech: ['LightGBM', 'multilingual-e5', 'Python'] },
  { slug: 'inspectra', title: 'Inspectra', icon: '/icons/inspectra.svg', kind: 'AI product', year: '2026', summary: 'Opens your pull request before your teammates do.', tech: ['Next.js', 'Inngest', 'Pinecone', 'Gemini'], repo: 'https://github.com/krishna9358/inspectra', live: 'https://inspectra-sepia.vercel.app' },
  { slug: 'softmax', title: 'Softmax', icon: '/icons/softmax.svg', kind: 'Agents', year: '2026', summary: 'A terminal coding agent with no agent framework.', tech: ['Python', 'MCP', 'tiktoken'], repo: 'https://github.com/krishna9358/softmax' },
  { slug: 'ping-me', title: 'ping.me', icon: '/icons/pingme.svg', kind: 'Systems', year: '2026', summary: 'Uptime checks on Redis Streams.', tech: ['TypeScript', 'Bun', 'Redis Streams', 'PostgreSQL'], repo: 'https://github.com/krishna9358/ping.me', live: 'https://pingme-peach.vercel.app' },
  { slug: 'genos', title: 'Genos', icon: '/icons/genos.svg', kind: 'AI product', year: '2026', summary: 'A sentence in, a running app out, all in the browser.', tech: ['React', 'Express', 'Claude', 'WebContainers'], repo: 'https://github.com/krishna9358/CodeDock' },
  { slug: 'autochain', title: 'AutoChain', icon: '/icons/autochain.svg', kind: 'Agents', year: '2026', summary: 'Workflows that retry, or ask a human.', tech: ['React Flow', 'Express', 'PostgreSQL', 'WebSocket'], repo: 'https://github.com/krishna9358/AutoChain' },
  { slug: 'solbot', title: 'SolBot', icon: '/icons/solbot.svg', kind: 'Agents', year: '2025', summary: 'Reads the Solana market. You still press approve.', tech: ['LangGraph', 'Python', 'Solana'], repo: 'https://github.com/krishna9358/SolBot', live: 'https://sol-bot-eight.vercel.app' },
  { slug: 'freshness', title: 'Smart Vision', icon: '/icons/freshness.svg', kind: 'Vision', year: '2024', summary: 'Tells fresh fruit from sad fruit.', tech: ['YOLOv11', 'PaddleOCR', 'FastAPI'], repo: 'https://github.com/krishna9358/flipkart-grid-robotics' },
];

export const builds = {
  title: 'Pet projects',
  lead: 'I like knowing what happens under the import statement.',
  body: 'So I rebuild things: an inference engine, a training framework, a coding agent. Each one has a case study with the design, the trade-offs and what’s still wrong with it.',
  open: 'I’m open to applied science, ML and software engineering roles.',
  pill: 'Amazon ML Challenge: Rank 51 (80K+ participants) & Rank 90 (40K+ teams)',
};

/** The dial. `code` is drawn on each card; `where` names real uses. */
export const stack = [
  { name: 'PyTorch', where: 'TorchFeather and the Amazon image pipeline', code: ['fully_shard(', '  model,', '  mesh=mesh["fsdp"],', ')'], bg: '#d9452b' },
  { name: 'Python', where: 'Softmax, research code, MrMed’s RAG service', code: ['while not verified:', '  image = refine(image)', '  if budget.spent():', '    break'], bg: '#2f5f92' },
  { name: 'C++', where: 'CPUInfer', code: ['for (k < in_dim)', '  acc += act_row[k]', '       * w_row[k];'], bg: '#0b4c86' },
  { name: 'scikit-learn', where: 'Competitions and baselines', code: ['clf.fit(X, y)', 'cross_val_score(', '  clf, X, y, cv=5)'], bg: '#d9832b' },
  { name: 'LangGraph', where: 'MrMed’s editor, SolBot', code: ['g.add_edge(', '  "retrieve",', '  "rewrite")'], bg: '#1c3c3c' },
  { name: 'AWS', where: 'SageMaker at Amazon, Bedrock at MrMed', code: ['sagemaker.invoke(', '  endpoint,', '  payload)'], bg: '#232f3e' },
  { name: 'Redis', where: 'ping.me streams, MrMed’s semantic cache', code: ['XREADGROUP GROUP', '  region worker-1', '  STREAMS checks >'], bg: '#d23b30' },
  { name: 'TypeScript', where: 'Inspectra, ping.me, AutoChain', code: ['type Tick = {', '  status: "Up" | "Down";', '  ms: number;', '};'], bg: '#2f6fc4' },
  { name: 'Next.js', where: 'Inspectra and MrMed’s dashboards', code: ['export async function', '  POST(req) {', '  await queue(req);', '}'], bg: '#0c0c0c' },
  { name: 'Docker', where: 'ping.me and AutoChain', code: ['services:', '  postgres:', '  backend:', '  frontend:'], bg: '#1c63b8' },
];

export const tools = ['Python', 'C++', 'TypeScript', 'JavaScript', 'SQL', 'PyTorch', 'scikit-learn', 'Transformers', 'Diffusion Models', 'LLMs', 'VLMs', 'Model Evaluation', 'RAG', 'LangGraph', 'React', 'Next.js', 'Node.js', 'Express.js', 'Redux', 'TanStack Query', 'System Design', 'AWS', 'Docker', 'Linux', 'Git', 'CI/CD', 'PostgreSQL', 'MongoDB', 'Redis', 'Qdrant'];

export const jobs = [
  { title: 'Amazon', slug: 'amazon', meta: 'Applied Scientist Intern, Bengaluru · Aug to Dec 2026',
    text: 'Built and owned an end-to-end image generation and editing pipeline across eight seller workflows on AWS SageMaker. Designed verifier-guided adaptive test-time scaling: 33% → 74% LLM-judged quality, 120s → 28s mean latency (−76.7%), and ~85% lower average cost vs. evaluated Gemini baselines.' },
  { title: 'MrMed', slug: 'mrmed', meta: 'Software Developer Intern, remote · Oct 2024 to Jul 2026',
    text: 'Built a FastAPI RAG assistant (AWS Bedrock Knowledge Bases, rule-based Haiku/Sonnet routing, Redis semantic cache) cutting token use by ~79%. Owned dashboards serving 19M monthly CDN/serverless requests (<0.1% errors), lifted engagement by 20%, and saved $145/mo replacing a paid rich-text editor.' },
  { title: 'Published research', slug: 'papers', meta: 'Springer and IEEE · 2023 to now',
    text: 'Three peer-reviewed papers on vision (98.37% composite accuracy), federated learning (13-hospital FedAvg vs. FedProx), and multimodal news tagging (51K N24News articles), plus a first-author VLM safety study under review.' },
];

export type Paper = { id: string; title: string; venue: string; note: string; href?: string; bib?: string; code?: string; authors?: string };
export const papers: Paper[] = [
  { id: 'looks-matter', title: 'Looks Matter: Measuring Presentation Sensitivity in VLM Safety Evaluation', venue: 'First author · Under review', note: 'Hold the underlying request text fixed and vary only its visual presentation. Does a vision-language model preserve the same safety decision, or flip between over-refusal and unsafe compliance?' },
  { id: 'coffee', title: 'Detection and Classification of Diseases in Coffee Plant Using CNN-XGBoost Composite Model', venue: 'ComSys 2023 · Springer', note: 'DCGAN-balanced BRACOL dataset (1,000 images/class across 5 classes). InceptionV3 features + XGBoost reached 98.37% accuracy in Table I (98.32% in abstract), cutting test error from 0.2673 to 0.0556.', href: 'https://link.springer.com/chapter/10.1007/978-981-97-2614-1_43', bib: '/coffee.bib', code: 'https://github.com/krishna9358/Classification-of-Diseases-in-Coffee-Plant-using-CNN-XGBoost-composite-model', authors: 'Prakhar Shukla, Bagesh Kumar, Krishna Mohan, Avni, Aryan Gupta, Pratiksh Kumar, Tanay Falor' },
  { id: 'federated', title: 'Medical Dataset Preparation and Privacy Preservation for Improving the Healthcare Facilities Using Federated Learning Approach', venue: 'ELEXCOM 2023 · IEEE', note: 'Simulates 13 hospitals on the UCI Breast Cancer Wisconsin dataset (30 features, 100 rounds). Compares FedAvg (92.98%), FedProx (92.11%), and heterogeneous-epoch FedProx (91.23%) without centralizing patient data.', href: 'https://ieeexplore.ieee.org/abstract/document/10370601', bib: '/medical.bib', code: 'https://github.com/krishna9358/Decentralized-model-training-and-medical-applications', authors: 'Bagesh Kumar, Prakhar Shukla, Krishna Mohan, Akash Bharadwaj, Yuvraj Shivam, Chandan Kumar' },
  { id: 'news', title: 'A Natural Language Processing-Based Multimodal Deep Learning Approach for News Category Tagging', venue: 'CVIP 2023 · Springer', note: 'Evaluates 51,000 N24News articles (17 classes). 4-channel text CNN reached 85.98% accuracy (+4.68 pts over single-channel 81.30%), slightly ahead of frozen-VGG19 multimodal fusion (85.39%).', href: 'https://link.springer.com/chapter/10.1007/978-3-031-58535-7_33', bib: '/news.bib', authors: 'Bagesh Kumar, Alankar Singh, Vaidik Sharma, Yuvraj Shivam, Krishna Mohan, Prakhar Shukla, Tanay Falor, Abhishek Kumar' },
  { id: 'aip', title: 'AIP: Agent Identity Protocol', venue: 'White paper · Draft', note: 'A five-layer open protocol proposal giving autonomous AI agents cryptographically verifiable identities, scoped delegated tokens, canonical action schemas, adapter runtimes, and signed audit trails.', href: 'https://doi.org/10.5281/zenodo.20412275', code: 'https://github.com/krishna9358/Agentic-Identity-Protocol' },
];

export const explore = [
  { href: '/projects/', name: 'Pet projects', note: '10 case studies', text: 'Inference, training, agents and the systems around them.', tags: ['CPUInfer', 'TorchFeather', 'Inspectra'], art: 'grid' },
  { href: '/research/', name: 'Research', note: '3 papers, 1 in review', text: 'What I study, and an optimizer lab you can play with.', tags: ['VLM safety', 'Vision', 'Federated learning'], art: 'surface' },
  { href: '/first-principles/', name: 'From first principles', note: '4 articles', text: 'Machine learning and the web, explained from the bottom up.', tags: ['Next tokens', 'HTTP', 'JSON'], art: 'tokens' },
  { href: '/about/', name: 'About', note: 'Study & wins', text: 'JECRC University, hackathons and how I ended up here.', tags: ['B.Tech CSE', '2027', 'Jaipur'], art: 'face' },
];

export const closing = { title: 'Let’s work on something hard.', text: 'I’m open to applied science, ML and software engineering roles. Tell me what you’re building and which part is too slow, too costly or too often wrong.' };

export const about = {
  intro: 'I’m Krishna. I’m drawn to the point where a research question turns into an engineering decision.',
  body: 'At Amazon, that meant deciding when to trust an image edit and when to spend another round of inference. At MrMed, it was how a support assistant could reuse answers to similar questions, and how writers could stay in control of AI edits.',
  education: { school: 'JECRC University, Jaipur', degree: 'B.Tech, Computer Science and Engineering', years: '2023 to 2027', grade: 'Machine Learning, Deep Learning, Algorithms, Probability and Statistics, Operating Systems, Databases' },
  achievements: [
    { t: 'Amazon ML Challenge (two editions)', d: 'Rank 51 (80K+ participants) and Rank 90 of 40K+ teams.' },
    { t: 'Smart India Hackathon 2024', d: 'National runner-up.' },
    { t: 'Flipkart GRiD 6.0', d: 'Semi-finalist, top 50.' },
    { t: 'Anthropic Claude Global Hackathon', d: 'Selected in the top 500 worldwide.' },
    { t: 'Amazon ML Summer School 2026', d: 'Selected in the top 3,000.' },
    { t: '100xDevs Solana Mini Hackathon', d: 'Winner, with SolBot.' },
    { t: 'ET GenAI Hackathon 2026', d: 'Semi-finalist, with AutoChain.' },
    { t: 'DevFest Hackathon', d: '3rd place.' },
    { t: 'LeetCode', d: '500+ problems solved.' },
  ],
};

/** What Epoch says when a visitor stops on a project: the first joke, then the second, and round again. */
export const quips: Record<string, Line> = {
  'cpuinfer': L('quip-cpuinfer', 'sleepy', 'An LLM engine in plain C++. A quarter of a token per second. Go make tea.', '[proudly] An L.L.M. engine in plain C plus plus. [deadpan] A quarter of a token per second. Go make tea.'),
  'torchfeather': L('quip-torchfeather', 'smug', 'One model, many GPUs. Like a group project, except everyone does the work.', '[cheerfully] One model, many G.P.U.s. Like a group project, [sarcastic] except everyone does the work.'),
  'entity-resolution': L('quip-entity-resolution', 'starry', 'Seventeen trillion possible pairs. He checked thirty-nine million. Lazy. In a brilliant way.', '[amazed] Seventeen trillion possible pairs. He checked thirty-nine million. [amused] Lazy. In a brilliant way.'),
  'inspectra': L('quip-inspectra', 'wink', 'It reads your whole pull request. Which makes one of us.', '[cheerfully] It reads your whole pull request. [deadpan] Which makes one of us.'),
  'softmax': L('quip-softmax', 'smug', 'A coding agent that asks before it deletes things. Raised well.', '[warmly] A coding agent that asks before it deletes things. [smugly] Raised well.'),
  'ping-me': L('quip-ping-me', 'shy', 'Checks on your website every three minutes. Clingy? Yes. Useful? Also yes.', '[playfully] Checks on your website every three minutes. Clingy? Yes. Useful? Also yes.'),
  'genos': L('quip-genos', 'happy', 'Type a sentence, get an app. It can’t fix your taste, though.', '[excited] Type a sentence, get an app. [flatly] It can\'t fix your taste, though.'),
  'autochain': L('quip-autochain', 'idle', 'When a step fails, it retries, or asks a human. Very mature, honestly.', '[thoughtful] When a step fails, it retries, or asks a human. [impressed] Very mature, honestly.'),
  'solbot': L('quip-solbot', 'starry', 'This one won a hackathon. It’s been insufferable ever since.', '[proudly] This one won a hackathon. [sighs] It\'s been insufferable ever since.'),
  'freshness': L('quip-freshness', 'happy', 'It judges fruit for a living. And honestly? Same.', '[amused] It judges fruit for a living. [deadpan] And honestly? Same.'),
};
export const quips2: Record<string, Line> = {
  'cpuinfer': L('quip-cpuinfer-2', 'smug', 'It recomputes everything, for every token. He calls it a baseline. I call it cardio.', '[amused] It recomputes everything, for every token. He calls it a baseline. [deadpan] I call it cardio.'),
  'torchfeather': L('quip-torchfeather-2', 'wink', 'Sixty-four experts, and only six get asked. I’ve been in that meeting.', '[thoughtful] Sixty-four experts, and only six get asked. [sighs] I\'ve been in that meeting.'),
  'entity-resolution': L('quip-entity-resolution-2', 'happy', 'Ten million records, tidied up. My bookmarks could never.', '[impressed] Ten million records, tidied up. [ashamed] My bookmarks could never.'),
  'inspectra': L('quip-inspectra-2', 'smug', 'Feedback on your code, minus the passive aggression.', '[cheerfully] Feedback on your code, minus the passive aggression.'),
  'softmax': L('quip-softmax-2', 'dizzy', 'Repeat yourself three times and it stops you. I know people who need that.', '[seriously] Repeat yourself three times and it stops you. [whispers] I know people who need that.'),
  'ping-me': L('quip-ping-me-2', 'surprised', 'If your site goes down, it knows before you do. Rude, but fair.', '[dramatically] If your site goes down, it knows before you do. [amused] Rude, but fair.'),
  'genos': L('quip-genos-2', 'starry', 'It writes the app and runs it too. Overachiever.', '[impressed] It writes the app and runs it too. [jealous] Overachiever.'),
  'autochain': L('quip-autochain-2', 'shy', 'It knows when to stop and ask for help. I’m taking notes.', '[sincerely] It knows when to stop and ask for help. I\'m taking notes.'),
  'solbot': L('quip-solbot-2', 'smug', 'Seven nodes, two opinions, zero financial advice.', '[confidently] Seven nodes, two opinions, [quickly] zero financial advice.'),
  'freshness': L('quip-freshness-2', 'smug', 'Top fifty at Flipkart GRiD. The bananas were robbed.', '[proudly] Top fifty at Flipkart Grid. [outraged] The bananas were robbed.'),
};
/** Epoch calls out each name on the dial. */
export const shouts: Record<string, Line> = Object.fromEntries(([
  ['PyTorch', 'Autograd!', '[excited] PyTorch! Autograd!'],
  ['Python', 'Indent!', '[excited] Python! Indent!'],
  ['C++', 'Segfault!', '[excited] C plus plus! Segfault!'],
  ['scikit-learn', 'Fit!', '[excited] Sigh-kit learn! Fit!'],
  ['LangGraph', 'Nodes!', '[excited] LangGraph! Nodes!'],
  ['AWS', 'Ka-ching!', '[excited] A.W.S.! Ka-ching!'],
  ['Redis', 'Zoom!', '[excited] Reddis! Zoom!'],
  ['TypeScript', 'Strict!', '[excited] TypeScript! Strict!'],
  ['Next.js', 'Next!', '[excited] Next J.S.! Next!'],
  ['Docker', 'Whale!', '[excited] Docker! Whale!'],
] as const).map(([n, bit, read]) => [n, { id: 'shout-' + n.toLowerCase().replace(/\+/g, 'p').replace(/[^a-z]/g, ''), say: `${n}! ${bit}`, read }]));
export const spoken: Line[] = [...Object.values(lines), ...Object.values(quips), ...Object.values(quips2), ...Object.values(shouts)];
