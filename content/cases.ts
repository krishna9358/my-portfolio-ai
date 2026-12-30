/**
 * The case studies. Every number is from Krishna's resume, the repo's source or his own write-ups;
 * where something is only an illustration, the page says so.
 */
export type Block =
  | string
  | { list: string[] }
  | { code: string; cap?: string }
  /** boxes joined by arrows */
  | { flow: [string, string][]; cap?: string }
  | { table: string[][]; cap?: string }
  /** log-scale bars, for numbers a trillion apart */
  | { funnel: [string, number, string][]; cap?: string }
  | { demo: 'verifier' | 'kvcache' | 'mesh' | 'loop' | 'blocking' | 'stream' | 'rewrite' };
export type Case = {
  slug: string; area: 'work' | 'projects'; title: string; line: string; meta: [string, string][]; numbers?: [string, string][];
  links?: { label: string; href: string }[]; credit?: string; sections: [string, Block[]][];
};
const gh = (r: string) => ({ label: 'Code', href: `https://github.com/krishna9358/${r}` });

export const cases: Case[] = [
  {
    slug: 'amazon', area: 'work', title: 'Smart Media Studio', line: 'An image pipeline that checks its own work before a seller sees it.',
    meta: [['Role', 'Applied Scientist Intern'], ['Where', 'Amazon, Bengaluru'], ['When', 'Aug to Dec 2026'], ['Built on', 'PyTorch, SageMaker'], ['Area', 'Diffusion models, VLM verification, test-time compute']],
    numbers: [['Image quality, model-judged', '33% → 74%'], ['Mean latency', '120s → 28s'], ['Average generation cost, against the Gemini baselines tested', '−85%'], ['Production workflows', '8']],
    sections: [
      ['Overview', ['Sellers need product photos: a clean background, a different shape, a shirt on a model, a lamp in a living room. A generative model can make any of these. It can also quietly change the lamp.', 'I built an image generation and editing pipeline that handles eight kinds of request, runs on SageMaker, and has a vision-language model check each result before it goes back to the seller.']],
      ['The problem', ['A plausible image is easy to get and hard to trust. If the room looks great but the lamp has a new base, the photo is wrong, and the seller may not notice. So the target was never “looks good”. It was “still the same product, composed properly, ready to sell”.', 'Sampling more images improves the odds, but every extra round costs time and money. Most requests don’t need it. A few need a lot.']],
      ['What it does', [{ list: ['Background replacement and cleanup', 'Aspect ratio changes', 'Virtual try-on', 'Dimension images', 'Lifestyle scenes', 'Creatives', 'Infographics', 'A+ content'] }]],
      ['How it works', [
        { flow: [['Request', 'product + intent'], ['Generate', 'diffusion model'], ['Verify', 'VLM scores the edit'], ['Gate', 'pass or fail'], ['Return', 'or refine again']], cap: 'A failed check sends the image round again, inside a fixed budget.' },
        'I call the idea verifier-guided adaptive test-time scaling. The verifier judges product fidelity, composition and commercial readiness. A pass exits straight away. A fail goes into another round of refinement, with what the verifier found.', { demo: 'verifier' }]],
      ['Decisions and trade-offs', [
        'Spend compute on the hard cases. A fixed “always sample four” budget charges easy requests for the difficult ones. Stopping early is where most of the saving came from: mean latency fell from 120 to 28 seconds, or 76.7%.',
        'Measure the verifier too. Verification took 56% of each round’s runtime. That made the judge, not the generator, the first thing worth making faster.',
        'Use a gate, not a ranking. Picking the best of four still ships a bad image when all four are bad. A pass/fail check can say no.']],
      ['Where the judge stops', ['Quality here is judged by a model, so 74% is only as good as that judge. It’s useful for comparing versions of the pipeline. It’s not the same as asking buyers.', 'The numbers and design on this page are at the level of my resume. Internal details, prompts and data stay at Amazon.']],
    ],
  },
  {
    slug: 'mrmed', area: 'work', title: 'MrMed', line: 'A support assistant, two dashboards and an editor for an online pharmacy.',
    meta: [['Role', 'Software Developer Intern'], ['Where', 'MrMed.in, remote'], ['When', 'Oct 2024 to Jul 2026'], ['Built on', 'Next.js, FastAPI, Amazon Bedrock, Redis'], ['Area', 'RAG, product engineering, performance']],
    numbers: [['Fewer tokens per support answer', '~79%'], ['User engagement', '+20%'], ['Monthly CDN requests and serverless invocations', '19M'], ['Editor licence saved each month', '$145']],
    links: [{ label: 'mrmed.in', href: 'https://www.mrmed.in' }],
    sections: [
      ['Overview', ['I spent close to two years on the software behind an online pharmacy. I owned the customer and admin dashboards, helped build the support assistant, and wrote an AI editor for the content team.']],
      ['The support assistant', [
        'Two customers can ask the same question in completely different words. Answering both from scratch pays for the same thinking twice.',
        { flow: [['Question', ''], ['Semantic cache', 'Redis'], ['Retrieve', 'Bedrock Knowledge Bases'], ['Route', 'rules pick Haiku or Sonnet'], ['Answer', '']], cap: 'A close enough match in the cache skips everything after it.' },
        'The service is Python and FastAPI. Rules send simple questions to a small model and harder ones to a bigger model. With the cache, that cut token use by about 79%.']],
      ['Why rules, not a router model', ['A learned router is one more model to train, watch and pay for. The questions had obvious shapes, and rules can be read, argued with and fixed in a minute. The cost is upkeep: new kinds of question need someone to notice them.']],
      ['The dashboards', ['I moved the frontend from Next.js 14 to 16 and React 17 to 19.2, and connected it to the backend with Redux and TanStack Query. Lazy loading, code splitting, caching and rendering fixes added up to 20% higher engagement.', 'The platform handled 19 million CDN requests and serverless invocations a month, with under 0.1% errors.']],
      ['The editor', ['Writers wanted to shorten one paragraph without the rest of the page moving. I built a headless Tiptap editor with a LangGraph workflow that rewrites only what’s selected. The writer sees the suggestion in place and decides.', { demo: 'rewrite' }, 'It replaced a paid editor and saved $145 a month.']],
    ],
  },
  {
    slug: 'cpuinfer', area: 'projects', title: 'CPUInfer', line: 'A transformer forward pass in plain C++, so nothing is hidden.',
    meta: [['Role', 'Solo'], ['Built on', 'C++20, CMake, GGUF'], ['Runs on', 'ARM CPU'], ['Status', 'Baseline works, optimisation next'], ['Area', 'LLM inference']],
    numbers: [['Baseline speed', '0.267 tok/s'], ['Op kinds timed by the profiler', '10'], ['Precision', 'F32'], ['KV cache', 'Not yet']],
    links: [gh('inference-engine')], credit: 'Learned alongside Rivaan Ranawat’s inference engine tutorial, which the README links. Tokenizing and GGUF parsing lean on llama.cpp and ggml.',
    sections: [
      ['Overview', ['CPUInfer loads a GGUF model and generates text on a CPU. The transformer itself is written out by hand: embeddings, RMSNorm, rotary positions, grouped-query attention, SwiGLU and the residuals between them.', 'It’s deliberately slow. The first version is one scalar loop after another, so there’s a correct answer to compare every faster version against.']],
      ['How a token gets made', [
        { flow: [['mmap', 'weights, no copy'], ['Embed', ''], ['× layers', 'norm, attention, MLP'], ['Project', 'last position only'], ['argmax', 'greedy']] },
        { code: `for (int32_t layer = 0; layer < cfg.num_layers; ++layer) {
  // hidden += W_o * Attention(RMSNorm(hidden))
  ops.rmsnorm(...);  ops.linear(q, k, v);
  if (cfg.has_qk_norm) { ... }
  ops.rope(...);     ops.causal_attention(...);
  // hidden += W_down * SwiGLU(RMSNorm(hidden))
  ops.rmsnorm(...);  ops.swiglu(...);
}`, cap: 'The shape of Engine::Forward, shortened.' }]],
      ['Decisions and trade-offs', [
        'Backend operations sit behind a table of function pointers. The engine never knows whether RMSNorm is a scalar loop or NEON, so each kernel can be swapped and checked on its own.',
        'Rotary tables are computed in double and stored as float. Angles at late positions are large, and rounding them early shows up as drift.',
        'Every operation is wrapped in a scoped timer. Ten kinds of op, one report. Guessing which loop is slow is how you spend a weekend on the wrong one.']],
      ['What still hurts', ['There’s no key-value cache. To make each new token, the engine runs the whole sequence again. That’s the single biggest reason for a quarter of a token per second.', { demo: 'kvcache' }]],
      ['Next', [{ list: ['A key-value cache', 'NEON kernels for the matrix multiplies', 'Threads', 'Quantized weights'] }]],
    ],
  },
  {
    slug: 'torchfeather', area: 'projects', title: 'TorchFeather', line: 'One mixture-of-experts model, cut up along seven directions at once.',
    meta: [['Role', 'Solo'], ['Built on', 'PyTorch, DTensor, FSDP2'], ['Model', 'DeepSeek-MoE 16B config'], ['Runs with', 'torchrun or Slurm'], ['Area', 'Distributed training']],
    numbers: [['Ways to split the work', '7'], ['Transformer layers', '27'], ['Experts per layer', '64'], ['Experts each token visits', '6 + 2 shared']],
    links: [gh('distributed-training-framework')], credit: 'Built from Meta’s TorchTitan, stripped down so each idea can be read in one sitting.',
    sections: [
      ['Overview', ['A 16-billion-parameter mixture-of-experts model doesn’t fit comfortably on one GPU, and there are at least seven ways to divide it. TorchFeather is a small framework where all seven work together, with the reasoning written next to the code.']],
      ['Seven ways to split a model', [
        { table: [['Name', 'What gets divided'], ['dp_replicate', 'Batches, with a full copy each'], ['dp_shard', 'Batches and parameters (FSDP)'], ['cp', 'The sequence, with ring attention'], ['tp', 'Matrices inside a layer'], ['pp', 'Layers, across pipeline stages'], ['ep', 'Experts'], ['etp', 'Matrices inside each expert']] },
        'The number of GPUs has to equal dp_replicate × dp_shard × cp × tp × pp. Expert parallelism isn’t in that product. It borrows ranks from the others.', { demo: 'mesh' }]],
      ['Two meshes, same GPUs', ['Dense layers and expert layers want different groupings of the same machines. TorchFeather builds a dense mesh and a sparse mesh over the same ranks and checks that the two agree before training starts.', { code: `assert dp_replicate * dp_shard * cp * tp * pp == world_size
if ep > 1 and etp == 1:
    # EP borrows all of cp and tp, and some of dp_shard
    assert ep % (cp * tp) == 0
    assert (dp_shard * cp * tp) % ep == 0`, cap: 'From ParallelDims, tidied.' }]],
      ['Sending tokens to their experts', ['A token picks six of the 64 experts, and those may live on another GPU. Each rank counts how many tokens it has for each expert, swaps the counts, then swaps the tokens with an all-to-all of uneven sizes.', 'The counts come first because nobody knows how much is arriving. They’re also why load balance matters: in the worked example in the code, four ranks send 32 rows each and receive 31, 29, 35 and 33.']],
      ['Decisions and trade-offs', [
        'Interleaved 1F1B for pipelines. Splitting each stage into chunks shrinks the time GPUs sit waiting, at the price of a more complicated schedule.',
        'Checkpoint activations per operation, not per layer. Matrix multiplies are expensive to redo, so every second one is kept and cheap operations are recomputed.',
        'Save in the background. Asynchronous checkpoints go through their own Gloo process group, so writing to disk doesn’t block the training collectives.']],
      ['Start small', ['Before the framework there are minimal examples: GPipe, ring attention, a tensor-parallel SwiGLU and block matrix multiplication. Each runs in one file.', { code: 'uv run torchrun --standalone --nproc-per-node=4 ./minimal_examples/ring_attention.py' }]],
    ],
  },
  {
    slug: 'entity-resolution', area: 'projects', title: '17 Trillion Pairs', line: 'Which of ten million messy records are the same business?',
    meta: [['Event', 'Amazon ML Challenge 2026'], ['Result', 'Top 100'], ['Team', 'Softmax, four people'], ['Built with', 'Sanya Kumari Upadhyay, Praneet Dutta, Niharika Sharma'], ['Area', 'Entity resolution, retrieval, ranking']],
    numbers: [['Possible pairs', '17.3T'], ['Pairs we actually scored', '39.2M'], ['True pairs kept after blocking', '99.46%'], ['Final F0.5', '0.98955']],
    links: [{ label: 'LinkedIn', href: 'https://www.linkedin.com/in/krishna9358/' }],
    sections: [
      ['Overview', ['About ten million noisy records had to be matched to 1.73 million entities. Names were misspelt, addresses were half missing and languages were mixed. Compare everything with everything and you have 17.3 trillion pairs, which is a polite way of saying don’t.']],
      ['Throw away almost everything', [
        { funnel: [['Every possible pair', 17.3e12, '17.3T'], ['After blocking', 39.2e6, '39.2M'], ['Entities', 1.73e6, '1.73M']], cap: 'Each bar is on a log scale. On a normal one, the second would be invisible.' },
        'Blocking picks which pairs are worth a look. We indexed records by their tokens and weighted rare ones more: a shared “Ltd” means nothing, a shared odd surname means a lot. That left 22.63 candidates per entity and kept 99.46% of the true pairs.', { demo: 'blocking' }]],
      ['Then be careful with what’s left', [
        { flow: [['Blocking', 'rare tokens first'], ['Embeddings', 'multilingual-e5, tuned'], ['Cascade', '4 LightGBM stages'], ['Set decision', 'expected F0.5']] },
        'Four LightGBM stages score the candidates, growing from 81 to 128 features and ending in a bag of ten models. A fine-tuned multilingual-e5-large supplies the similarity features, with a smaller e5 for the French records.']],
      ['The house number trick', ['The hardest wrong matches were near-perfect copies with the house number shifted by a constant. Plain text similarity loves them. We added a feature for exactly that signature, and the model stopped falling for it.']],
      ['Decide per entity, not per pair', ['The metric was F0.5, which punishes false matches more than missed ones. A single score threshold treats every pair alone. We chose the set of matches for each entity that maximised its expected F0.5.']],
      ['How the score moved', [{ table: [['Step', 'F0.5'], ['First solid version', '0.976000'], ['', '0.985698'], ['', '0.988525'], ['', '0.988932'], ['Final', '0.989554']], cap: 'Five checkpoints from 16 submissions.' }, 'Most of the gain came early, from better candidates. The last tenth of a percent took most of the work.']],
      ['The year before', ['In the 2025 edition we predicted prices from 75,000 product listings. An LLM cleaned 10,000+ brand spellings down to 349, then Gemma and SigLIP embeddings went into the final model, for a SMAPE of 42.66. That one finished in the top 100 too.']],
    ],
  },
  {
    slug: 'inspectra', area: 'projects', title: 'Inspectra', line: 'Open a pull request, get a review before anyone’s had coffee.',
    meta: [['Role', 'Solo'], ['Built on', 'Next.js, Inngest, Pinecone, PostgreSQL'], ['Models', 'Gemini 2.5 Flash, text-embedding-004'], ['Status', 'Live'], ['Area', 'Developer tools, RAG']],
    links: [{ label: 'Visit', href: 'https://inspectra-sepia.vercel.app' }, gh('inspectra')],
    sections: [
      ['Overview', ['Inspectra listens for pull requests on GitHub. When one opens or changes, it reads the diff, asks a model for a review and posts the result as a comment.']],
      ['How it works', [{ flow: [['Webhook', 'opened, synchronize'], ['Fetch', 'title, diff'], ['Retrieve', 'Pinecone'], ['Review', 'Gemini'], ['Comment', 'then save']], cap: 'Everything after the webhook runs as an Inngest job.' }]],
      ['Decisions and trade-offs', [
        'Keep the webhook fast. GitHub expects a quick reply and a model review isn’t quick. The webhook only queues the job and returns.',
        'Make each step its own unit. If posting the comment fails, only that step runs again. The model isn’t asked, or paid, twice.',
        'Cap it at five reviews at a time. A busy repository shouldn’t be able to burn through the API limits for everyone else.']],
      ['Where the AI stops', ['It comments. It never approves, merges or pushes. A review you can ignore is a safe place for a model that’s sometimes wrong.']],
      ['What still hurts', ['Files are embedded whole and cut at 8,192 characters, so a long file is only known by its beginning. Splitting by function is the obvious next step, along with storing the code beside each vector so the reviewer can read what was retrieved.']],
    ],
  },
  {
    slug: 'softmax', area: 'projects', title: 'Softmax', line: 'A coding agent for the terminal, with no agent framework underneath.',
    meta: [['Role', 'Solo'], ['Built on', 'Python 3.11, any OpenAI-style API'], ['Extends with', 'MCP servers, hooks, custom tools'], ['Status', 'Works'], ['Area', 'AI agents']],
    numbers: [['Agent frameworks used', '0'], ['Context used before it summarises', '80%'], ['Recent tokens never pruned', '40,000'], ['Identical calls before it stops you', '3']],
    links: [gh('softmax')],
    sections: [
      ['Overview', ['Softmax reads files, runs commands, edits code and explains itself. The loop, the tool protocol, context management, approvals, hooks, subagents and checkpoints are all written in the repo, because hiding them in a library would hide the interesting part.']],
      ['The loop', [{ flow: [['Ask', 'model + tools'], ['Propose', 'a tool call'], ['Approve', 'policy or you'], ['Run', 'and record'], ['Repeat', 'until done']], cap: 'A tool call is a proposal. Something else decides if it runs.' }]],
      ['Decisions and trade-offs', [
        'Separate asking from doing. Approval policies run from “ask me” to “never ask”, and they sit between the model and the machine. You see an edit before it’s written.',
        'Prune before you summarise. Old tool output goes first, but only when it frees at least 20,000 tokens, and the latest 40,000 are never touched. At 80% of the window the conversation is summarised instead.',
        'Notice when it’s stuck. The agent keeps a signature of its last 20 actions and looks for three identical ones in a row, or a repeating cycle of two or three.']],
      ['Try the loop detector', [{ demo: 'loop' }]],
      ['What still hurts', ['Matching exact signatures misses a loop where one argument changes slightly each time. Catching those without stopping honest retries needs something fuzzier.']],
    ],
  },
  {
    slug: 'ping-me', area: 'projects', title: 'ping.me', line: 'Is the site up? Ask from somewhere else, every three minutes.',
    meta: [['Role', 'Solo'], ['Built on', 'TypeScript, Bun, Redis Streams, PostgreSQL'], ['Status', 'Live'], ['Area', 'Distributed systems']],
    numbers: [['Check interval', '3 min'], ['Jobs a worker takes at once', '20'], ['Request timeout', '10s']],
    links: [{ label: 'Visit', href: 'https://pingme-peach.vercel.app' }, gh('ping.me')],
    sections: [
      ['Overview', ['ping.me checks websites on a schedule, records how long they took and shows the history. The interesting part is what sits between “time to check” and “checked”.']],
      ['How it works', [{ flow: [['Pusher', 'every 3 minutes'], ['Redis Stream', 'one job per site'], ['Workers', 'grouped by region'], ['PostgreSQL', 'bulk insert'], ['Dashboard', 'reads history']] }, { demo: 'stream' }]],
      ['Decisions and trade-offs', [
        'Scheduling and checking are separate programs. A site that takes ten seconds to answer holds up one worker, not the schedule.',
        'One consumer group per region. Every region sees every job, and inside a region each job goes to one worker. Adding a worker needs no coordination.',
        'Write first, acknowledge second. Results go to the database in one insert, then the jobs are acknowledged. A crash in between means a check might be recorded twice, which is better than not at all.',
        'Acknowledge deleted sites too. A job for a site that no longer exists would otherwise sit in the queue forever.']],
      ['What still hurts', ['If a worker dies holding jobs, they stay pending until something claims them, and nothing does yet. Redis has XAUTOCLAIM for this. It’s next, and so is a Rust version of the worker.']],
    ],
  },
  {
    slug: 'genos', area: 'projects', title: 'Genos', line: 'Describe an app. Watch it install itself in your browser.',
    meta: [['Role', 'Solo'], ['Once called', 'CodeDock'], ['Built on', 'React, Express, WebContainers'], ['Model', 'Claude Haiku'], ['Area', 'AI developer tools']],
    links: [gh('CodeDock')],
    sections: [
      ['Overview', ['Genos turns a sentence into a project you can run and edit without leaving the tab. The files, the terminal and the dev server all live in the browser.']],
      ['How it works', [{ flow: [['Prompt', ''], ['Classify', 'React or Node?'], ['Generate', 'files and commands'], ['Mount', 'WebContainer'], ['Preview', 'when the server is ready']] }]],
      ['Decisions and trade-offs', [
        'Ask a tiny question first. One short model call returns a single word, “react” or “node”, and picks the starting template. The bigger call then builds on known files instead of inventing a project layout.',
        'Run it on the user’s machine. WebContainers execute Node inside the browser, so generated code never runs on my server. It needs a modern browser, and it can’t run everything a real machine can.',
        'Show the install log. A preview takes a while. A blank box looks broken; a scrolling npm install looks like progress.']],
      ['What still hurts', ['A reply is capped at 8,191 tokens and arrives in one piece. A big app can be cut off mid-file. Streaming files as they’re written, and continuing after the cap, would fix both.']],
    ],
  },
  {
    slug: 'autochain', area: 'projects', title: 'AutoChain', line: 'Workflows that know the difference between “try again” and “ask someone”.',
    meta: [['Event', 'ET GenAI Hackathon 2026'], ['Result', 'Semi-finalist'], ['Built on', 'Next.js, React Flow, Express, PostgreSQL'], ['Models', 'Any OpenAI-style API'], ['Area', 'Agents, workflow engines']],
    numbers: [['Node types', '30+'], ['Services to start', '3']],
    links: [gh('AutoChain')],
    sections: [
      ['Overview', ['AutoChain is a canvas for building processes out of steps, some done by a model, some by an API and some by a person. When a step fails, the workflow decides what to do about it.']],
      ['How it works', [{ flow: [['Draw', 'React Flow canvas'], ['Validate', 'check every node'], ['Execute', 'breadth-first'], ['Record', 'each decision'], ['Stream', 'over WebSocket']] }]],
      ['Decisions and trade-offs', [
        'Failure is part of the drawing. Retries, fallback routes and approval gates are nodes you place, so the recovery plan is visible before anything goes wrong.',
        'Write down why. Each model decision is stored with its input, output and reasoning. “The AI did it” isn’t an audit trail.',
        'Don’t marry a model. Anything that speaks the OpenAI format works, including one running on a laptop.']],
      ['Where the AI stops', ['At an approval gate. The run pauses, with a time limit, until a person says yes or no.']],
    ],
  },
  {
    slug: 'solbot', area: 'projects', title: 'SolBot', line: 'Seven steps of research, and one decision it won’t make for you.',
    meta: [['Event', '100xDevs Solana Mini Hackathon'], ['Result', 'Winner'], ['Team', 'Two people'], ['Built on', 'LangGraph, Python, React, Solana'], ['Area', 'Agents, crypto']],
    numbers: [['Steps in the graph', '7']],
    links: [{ label: 'Visit', href: 'https://sol-bot-eight.vercel.app' }, gh('SolBot')],
    sections: [
      ['Overview', ['Ask SolBot about a token and it works out which one you mean, fetches prices and news, analyses each and writes a report. Ask it to send something and it prepares the transaction, then hands it to your wallet.']],
      ['How it works', [
        { flow: [['Extract', 'which ticker?'], ['Prices', '+ price analyst'], ['News', '+ news analyst'], ['Report', 'combine both'], ['Answer', '']], cap: 'If there’s no known ticker in the question, it goes straight to the answer.' }]],
      ['Decisions and trade-offs', [
        'Keep the two analysts apart. Prices and news are read by separate steps, so you can see which source supports which claim before they’re combined.',
        'Skip work early. One conditional edge after the first step means a general question never triggers market lookups.']],
      ['Where the AI stops', ['At the signature. The wallet shows the transaction and you approve it in Phantom, or don’t. The agent never holds a key.', 'It’s a hackathon project, not financial advice.']],
    ],
  },
  {
    slug: 'freshness', area: 'projects', title: 'Smart Vision', line: 'Is that tomato still a good idea? A camera’s opinion.',
    meta: [['Event', 'Flipkart GRiD 6.0, Robotics'], ['Result', 'Semi-finalist, top 50'], ['Built on', 'YOLOv11, PaddleOCR, FastAPI, Next.js'], ['Hardware', 'A webcam'], ['Area', 'Computer vision']],
    links: [gh('flipkart-grid-robotics')],
    sections: [
      ['Overview', ['A warehouse shelf holds two kinds of thing. Fruit has no label, so you judge it by looking. Packets have a label, so you read it. Smart Vision does both from the same photo.']],
      ['How it works', [{ flow: [['Photo', ''], ['Queue', 'Kafka or Redis'], ['Detect', 'YOLOv11'], ['Judge or read', 'freshness, or OCR'], ['Stock', 'alert or reorder']] }]],
      ['Decisions and trade-offs', [
        'Use the right evidence. Produce goes to a detector trained on freshness. Packaged goods go to a text detector and PaddleOCR. One model for both would be mediocre at each.',
        'Three small models over one big one. Each has its own data and weights, so a bad freshness call can be fixed without touching the text reader.']],
      ['What still hurts', ['It works on uploaded photos. A real shelf needs live video, and lighting that a hackathon table doesn’t have.']],
    ],
  },
];
export const caseBy = (slug: string) => cases.find((c) => c.slug === slug)!;
