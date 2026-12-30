/**
 * The case studies. Every number is from Krishna's resume, the repo's source, published papers
 * or his own write-ups; where something is only an illustration, the page says so.
 * Amazon details are intentionally kept at a public-safe / NDA-safe architecture level.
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
  /** horizontal comparison bars: [label, widthPct (0..100), valueLabel, highlight?] */
  | { bars: [string, number, string, boolean?][]; cap?: string }
  /** static diagram or figure */
  | { figure: { src: string; alt: string; cap: string } }
  | { demo: 'verifier' | 'kvcache' | 'mesh' | 'loop' | 'blocking' | 'stream' | 'rewrite' };
export type Case = {
  slug: string; area: 'work' | 'projects'; title: string; line: string; meta: [string, string][]; numbers?: [string, string][];
  links?: { label: string; href: string }[]; credit?: string; sections: [string, Block[]][];
};
const gh = (r: string) => ({ label: 'Code', href: `https://github.com/krishna9358/${r}` });

export const cases: Case[] = [
  {
    slug: 'amazon', area: 'work', title: 'Smart Media Studio', line: 'An image pipeline that checks its own work before a seller sees it.',
    meta: [['Role', 'Applied Scientist Intern'], ['Where', 'Amazon, Bengaluru'], ['When', 'Aug to Dec 2026'], ['Built on', 'PyTorch, Diffusion Models, VLMs, AWS SageMaker'], ['Area', 'Diffusion inference, VLM verification, test-time compute']],
    numbers: [['Image quality, model-judged', '33% → 74%'], ['Mean latency', '120s → 28s'], ['Avg. cost vs. Gemini/Nano Banana baselines', '−85%'], ['Production workflows', '8']],
    sections: [
      ['Overview', [
        'Sellers need product photos: a clean background, a different aspect ratio, a garment on a model, a lamp in a living room, or a full infographic. A generative model can produce any of these — and can also quietly alter the product.',
        'I built and owned the end-to-end image generation and editing pipeline from scratch, spanning model research, inference serving, integration, and deployment on AWS SageMaker across eight production workflows. A vision-language model (VLM) verifies every edit before it returns to the seller.',
      ]],
      ['The problem', [
        'A plausible image is easy to get and hard to trust. If the room looks great but the lamp has a different base, the photo is wrong, and the seller may not notice. So the target was never “looks good” — it was “still the same product, composed properly, ready to sell.”',
        'Sampling more candidates improves the odds, but every extra round costs GPU time, verifier tokens, and user-facing latency. Most requests pass quickly; a small tail needs extra compute.',
      ]],
      ['Eight production workflows', [
        { table: [
          ['Workflow', 'Design choice'],
          ['Background enhancement', 'Two paths: for clean product cutouts, generate the background and composite the original product back on top for exact preservation; otherwise run full-image regeneration.'],
          ['Virtual try-on (VTO)', 'Multi-view (front, side, back) bounded adaptive loop with per-request cached analysis and refinement, VLM quality gating, and fallback handling.'],
          ['Aspect-ratio adjustment', 'Masked outpainting preserves the original visible product content and synthesizes only the newly expanded border region.'],
          ['Global restyling', 'Transforms lighting, mood, season, or overall visual style while keeping the product recognizable and commercially usable.'],
          ['Attribute & color edits', 'Changes a requested attribute (color, material, finish) while aiming to keep shape, branding, text, and background fixed.'],
          ['Multi-edit orchestration', 'Chains requested edits sequentially so each step passes its output image into the next tool in order.'],
          ['Dimensions, lifestyle & creatives', 'Guided scene generation and structured product visuals across catalog needs.'],
          ['Infographics & A+ content', 'Layout-driven commercial assets combining product imagery with clean structured callouts.'],
        ], cap: 'Overview of the eight workflows supported across the pipeline.' },
      ]],
      ['Adaptive test-time scaling', [
        'I call the core VTO strategy verifier-guided adaptive test-time scaling: prepare once per request, then allocate diffusion compute dynamically inside a bounded retry budget.',
        { figure: {
          src: '/diagrams/amazon-adaptive-vto.svg',
          alt: 'High-level diagram of the adaptive test-time scaling pipeline showing cached Analyse, Refine, Compose, Ladder stages feeding a bounded Generate-Verify-Gate loop with early exit and fallback.',
          cap: 'High-level architecture of the adaptive generation and verification loop (public-safe schematic).',
        } },
        { table: [
          ['Stage', 'Role'],
          ['1. Analyse', 'Extracts structured facts about the input images once per request; cached facts avoid redundant VLM calls across views.'],
          ['2. Refine', 'Cleans up the seller’s natural-language instruction once on cache miss, falling back to the original wording on failure.'],
          ['3. Compose', 'Deterministically combines image facts, preservation rules, and refined instructions with zero model calls.'],
          ['4. Ladder', 'Builds a bounded, ordered candidate schedule (capped at 5 candidates per view across rounds of 2, 2, and 1).'],
          ['5. Loop', 'Generates up to 2 candidates concurrently, runs VLM quality gating, exits early on the first passing round, or falls back when exhausted.'],
        ] },
        { demo: 'verifier' },
      ]],
      ['Serving & infra trade-offs', [
        'Evaluating where to host diffusion endpoints meant weighing unit compute cost against operational overhead (KTLO), cold-start latency, and scaling reliability.',
        { table: [
          ['Option', 'Cost profile', 'Operational trade-off'],
          ['Managed SageMaker real-time endpoint (chosen)', 'Modest compute premium over raw EC2', 'Managed routing, health replacement, IaC deployments, and autoscaling reduced operational risk for Phase 1.'],
          ['Direct GPU EC2', 'Lowest raw hourly rate', 'Requires owning the full serving stack: loading, routing, health recovery, rollouts, and idle-host waste at low traffic.'],
          ['ECS on GPU EC2', 'EC2 rate + supporting infra', 'Two-layer scaling (tasks vs. GPU hosts) adds complexity without an existing shared GPU cluster.'],
          ['Third-party hosted APIs', 'Pay-per-image (good at very low volume)', 'Higher per-image cost under sustained load, plus external availability, vendor, and data-handling dependencies.'],
        ], cap: 'Qualitative hosting trade-offs evaluated for real-time diffusion inference.' },
        'Autoscaling was designed around p90 CPU, host-memory, and GPU utilization — scaling out when any metric runs hot, and scaling in only when all three stay cool over a longer window. Model weights remain pinned via infrastructure-as-code with OpenTelemetry telemetry for latency, errors, throttling, cold-starts, and fallback rate.',
      ]],
      ['Key engineering decisions', [
        'Spend compute on the hard cases. A fixed “always sample four” budget charges easy requests for difficult ones. Early exit on passing checks drove most of the latency drop: 120s → 28s mean (−76.7%).',
        'Measure the verifier too. Profiling showed VLM verification consumed 56% of each round’s runtime — making the judge, not just the generator, the primary optimization target.',
        'Use a gate, not a ranking. Best-of-N still ships a broken image when all N candidates fail. A pass/fail verifier gate can reject the round, refine, or trigger a bounded fallback.',
        'Cap retries and fan-out. Bounded transient retries (max one per invocation) and a hard concurrency ceiling prevent runaway tail latency during burst traffic while keeping fallback rate explicitly observable.',
      ]],
      ['Evaluation & NDA boundary', [
        'Validation uses fixed before-and-after benchmarks comparing quality pass rate, generation success rate, availability, p50/p90/p99 latency, failure counts, and fallback rate across diverse product examples.',
        'Quality here (33% → 74%) is LLM/VLM-judged across product fidelity, commercial readiness, and composition. It is a strong regression signal for iterating on pipelines, though not a substitute for human buyer studies.',
        'All numbers and architecture notes on this page are kept strictly at a resume- and public-safe level. Internal documents, service names, pricing sheets, prompts, and seller imagery stay at Amazon.',
      ]],
    ],
  },
  {
    slug: 'mrmed', area: 'work', title: 'MrMed', line: 'A support assistant, two dashboards and an editor for an online pharmacy.',
    meta: [['Role', 'Software Developer Intern'], ['Where', 'MrMed.in, remote'], ['When', 'Oct 2024 to Jul 2026'], ['Built on', 'Next.js 16, React 19.2, FastAPI, AWS Bedrock, Redis'], ['Area', 'RAG, cost optimization, product engineering']],
    numbers: [['Fewer tokens per support answer', '~79%'], ['User engagement lift', '+20%'], ['Monthly CDN & serverless requests', '19M'], ['Editor licence saved / month', '$145']],
    links: [
      { label: 'mrmed.in', href: 'https://www.mrmed.in' },
      { label: 'Rich-text editor pkg', href: 'https://github.com/krishna9358/rich-text-editor-package' },
    ],
    sections: [
      ['Overview', [
        'Over 21 months as a Software Developer Intern at an online specialty pharmacy, I worked across both AI infrastructure and core web engineering: building a production RAG support assistant, owning the customer and admin dashboards, and replacing a paid rich-text editor with an AI-assisted headless editor.',
      ]],
      ['Production RAG support assistant', [
        'Two customers can ask the exact same medicine or order question in completely different phrasing. Answering every query from scratch wastes both latency and LLM tokens.',
        { figure: {
          src: '/diagrams/mrmed-rag.svg',
          alt: 'Diagram of the MrMed RAG support assistant showing Redis semantic cache hit path bypassing Bedrock Knowledge Base retrieval and Haiku/Sonnet routing.',
          cap: 'Cache-first RAG architecture with deterministic rule-based model routing.',
        } },
        'The Python/FastAPI service checks a Redis semantic cache before calling Amazon Bedrock Knowledge Bases. On a miss, deterministic routing rules send straightforward queries to Claude Haiku and multi-step or nuanced queries to Claude Sonnet. Combined with caching, this cut average token usage by roughly 79%.',
      ]],
      ['Why rules, not a router model', [
        'A learned router is another model to train, monitor, pay for, and debug when it misroutes. Support queries followed clear structural patterns; explicit rules can be inspected, reviewed with domain owners, and patched in minutes. The trade-off is maintenance: genuinely new query classes require someone to add or adjust a rule.',
      ]],
      ['Dashboards & web performance', [
        'On infrastructure serving 19M monthly CDN requests and serverless invocations with under 0.1% error rate, I owned the customer and admin dashboards and interactive product pages.',
        { list: [
          'Migrated the frontend from Next.js 14 → 16 and React 17 → 19.2',
          'Integrated backend APIs cleanly with Redux and TanStack Query',
          'Improved performance via lazy loading, code splitting, caching, and render optimization',
          'Contributed to a 20% increase in user engagement',
        ] },
      ]],
      ['AI-assisted rich-text editor', [
        'The content team needed contextual generation and rewriting without letting an LLM overwrite the rest of an article. I built a headless Tiptap (ProseMirror) editor paired with LangGraph-orchestrated workflows scoped to the writer’s selected text, rendering suggested edits inline for review before applying.',
        { demo: 'rewrite' },
        'The custom editor replaced a paid licensing subscription, saving $145/month. I also open-sourced a standalone production-ready TipTap v3 React package (@krishna9358/rich-text-editor) with tables, links, images, embeds, find/replace, and typed HTML/JSON callbacks.',
      ]],
    ],
  },
  {
    slug: 'cpuinfer', area: 'projects', title: 'CPUInfer', line: 'A transformer forward pass in plain C++, so nothing is hidden.',
    meta: [['Role', 'Solo'], ['Built on', 'C++20, CMake, GGUF'], ['Runs on', 'ARM CPU'], ['Status', 'Correct scalar baseline; optimization next'], ['Area', 'LLM inference, systems']],
    numbers: [['Baseline speed', '0.267 tok/s'], ['Profiled op kinds', '10'], ['Precision', 'F32'], ['KV cache', 'Not yet']],
    links: [gh('inference-engine')], credit: 'Built alongside Rivaan Ranawat’s LLM inference engine series, linked in the repo README. Tokenizing and GGUF parsing lean on llama.cpp and ggml.',
    sections: [
      ['Overview', [
        'CPUInfer loads a GGUF model via zero-copy mmap and runs greedy autoregressive generation on an ARM CPU. Every transformer block is written out explicitly in C++20: embeddings, RMSNorm, optional QK-norm, rotary position embeddings (RoPE), grouped-query causal attention, SwiGLU MLP, and residual connections.',
        'It is intentionally unoptimized first: a clean scalar F32 reference implementation verified against Python reference tooling (tools/reference.py and tools/compare.py) so every future SIMD, threading, or KV-cache change has a trusted numerical baseline.',
      ]],
      ['Codebase layout', [
        { table: [
          ['File', 'Responsibility'],
          ['include/cpuinfer/gguf.hpp & src/gguf.cpp', 'GGUF metadata and tensor loading backed by memory-mapped bytes (mapped_bytes.hpp).'],
          ['include/cpuinfer/backend.hpp', 'Function-pointer vtable (BackendOps) decoupling model execution from kernel implementation.'],
          ['src/backend_scalar.cpp', 'Plain scalar F32 kernels: embed_lookup, rmsnorm, rope, linear, swiglu, causal_attention.'],
          ['src/engine.cpp', 'Transformer forward pass, RopeTable precomputation, and greedy argmax decoding.'],
          ['include/cpuinfer/profiler.hpp', 'Steady-clock per-op timing across 10 OpKind buckets plus peak RSS via getrusage().'],
          ['bench/hw_probe.cpp & tools/compare.py', 'Hardware probing and layer-by-layer parity checks against reference.py.'],
        ] },
      ]],
      ['How a token gets made', [
        { flow: [['mmap', 'zero-copy weights'], ['Embed', 'lookup'], ['× layers', 'norm, GQA, SwiGLU'], ['LM head', 'last position'], ['argmax', 'greedy token']] },
        { code: `struct BackendOps {
  const char *name = "scalar_f32";
  void (*rmsnorm)(...);
  void (*rope)(...);
  void (*linear)(...);
  void (*swiglu)(...);
  void (*embed_lookup)(...);
  void (*causal_attention)(...);
};`, cap: 'From include/cpuinfer/backend.hpp — swapping scalar loops for NEON kernels never touches Engine.' },
      ]],
      ['Profiling across 10 op kinds', [
        'Every forward pass records exact wall time and call counts across ten named profiler buckets — embed, rmsnorm, qkv_proj, qk_norm, rope, attention, o_proj, mlp_gate_up_swiglu, mlp_down, and lm_head — alongside peak RSS in MB reported from getrusage(RUSAGE_SELF).',
        'Guessing which loop dominates latency wastes weekends. Instrumenting first guarantees optimization starts with the real bottleneck.',
      ]],
      ['What still hurts', [
        'There is no key-value cache yet, so generating token N recomputes keys and values for all 1..N−1 tokens. Combined with scalar F32 single-threaded loops, that produces the 0.267 tok/s baseline.',
        { demo: 'kvcache' },
      ]],
      ['Next', [{ list: ['KV cache to turn decode from O(N²) to O(N) work', 'ARM NEON SIMD kernels behind BackendOps', 'Multi-threaded matmul dispatch', 'Quantized weight formats (Q4/Q8)'] }]],
    ],
  },
  {
    slug: 'torchfeather', area: 'projects', title: 'TorchFeather', line: 'One mixture-of-experts model, cut up along seven directions at once.',
    meta: [['Role', 'Solo'], ['Built on', 'PyTorch, DTensor, FSDP2'], ['Target config', 'DeepSeek-MoE 16B (27 layers, 64 experts)'], ['Runs with', 'torchrun or Slurm'], ['Area', 'Distributed training']],
    numbers: [['Parallelism axes', '7'], ['Transformer layers', '27'], ['Routed experts / layer', '64'], ['Active / token', '6 + 2 shared']],
    links: [gh('distributed-training-framework')], credit: 'Derived from Meta’s TorchTitan, stripped down and reorganized so each parallelism mechanism can be read and tested clearly.',
    sections: [
      ['Overview', [
        'A 16-billion-parameter mixture-of-experts (MoE) model does not fit comfortably on a single GPU, and training it efficiently combines multiple orthogonal sharding strategies. TorchFeather implements all seven axes cleanly over PyTorch DeviceMesh and DTensor, configured by default for DeepSeek-MoE 16B.',
      ]],
      ['Seven ways to split a model', [
        { table: [['Name', 'What gets divided'], ['dp_replicate', 'Batches, with full replicated model copies (DDP / HSDP outer)'], ['dp_shard', 'Batches and parameters sharded across ranks (FSDP2)'], ['cp', 'Sequence length, using ring attention'], ['tp', 'Matrices inside dense attention & MLP layers'], ['pp', 'Transformer layers across pipeline stages'], ['ep', 'MoE experts distributed across ranks'], ['etp', 'Matrices inside each routed expert']] },
        'Dense ranks must satisfy dp_replicate × dp_shard × cp × tp × pp == world_size. Expert parallelism borrows ranks from cp, tp, and dp_shard rather than multiplying the world size.',
        { demo: 'mesh' },
      ]],
      ['Two meshes, same GPUs', [
        'Dense and sparse layers require different groupings of the same physical devices. ParallelDims constructs and validates both meshes before a single training step runs:',
        { code: `assert dp_replicate * dp_shard * cp * tp * pp == world_size
if ep > 1:
    assert etp == tp or etp == 1
    if etp == tp:
        assert ep % cp == 0 and (dp_shard * cp) % ep == 0
    elif etp == 1:
        assert ep % (cp * tp) == 0 and (dp_shard * cp * tp) % ep == 0`, cap: 'Exact validation logic from torchfeather/distributed/parallel_dims.py.' },
      ]],
      ['Routing tokens to remote experts', [
        'Each token selects 6 of 64 routed experts (plus 2 shared experts), which may reside on different GPUs. Ranks first exchange token-count metadata, then perform uneven all-to-all dispatch to send tokens to owning ranks and combine results back.',
        'The metadata exchange comes first because receiving buffer sizes are data-dependent — which is also why load balancing matters directly for tail communication latency.',
      ]],
      ['Memory & checkpointing design', [
        'Interleaved 1F1B pipeline scheduling cuts idle pipeline bubble time compared to naive GPipe at the cost of extra bookkeeping.',
        'Op-level selective activation checkpointing keeps expensive matmul outputs while recomputing cheaper ops, balancing memory headroom against recompute FLOPs.',
        'Asynchronous distributed checkpointing (dcp_async_save) offloads writes to disk via PyTorch DCP so training collectives do not stall on storage I/O.',
      ]],
      ['Standalone minimal examples', [
        'Alongside the full trainer (launch.sh and trainer.slurm), minimal_examples/ isolates six core primitives into single-file scripts you can study in one sitting:',
        { list: [
          'block_matrix_multiply.py — tiled matmul fundamentals',
          'pp_gpipe.py — GPipe pipeline parallelism',
          'ring_attention.py & ring_attention_intro.ipynb — sequence-parallel attention',
          'tp_attention.py — tensor-parallel multi-head attention',
          'tp_swiglu.py — tensor-parallel SwiGLU feed-forward layer',
        ] },
        { code: 'uv run torchrun --standalone --nproc-per-node=4 ./minimal_examples/ring_attention.py' },
      ]],
    ],
  },
  {
    slug: 'entity-resolution', area: 'projects', title: '17 Trillion Pairs', line: 'Which of ten million messy records are the same business?',
    meta: [['Event', 'Amazon ML Challenge (two editions)'], ['Results', 'Rank 51 (80K+ participants) & Rank 90 (40K+ teams)'], ['Team', 'Softmax (4 people)'], ['Teammates', 'Sanya Kumari Upadhyay, Praneet Dutta, Niharika Sharma'], ['Area', 'Entity resolution, retrieval, ranking']],
    numbers: [['Possible pairs', '17.3T'], ['Pairs actually scored', '39.2M'], ['True-pair recall after blocking', '99.46%'], ['Final F0.5', '0.98955']],
    links: [{ label: 'LinkedIn', href: 'https://www.linkedin.com/in/krishna9358/' }],
    sections: [
      ['Overview', [
        'In the entity-resolution edition of the Amazon ML Challenge, ~10 million noisy records had to be matched to 1.73 million canonical entities across misspelled names, partial addresses, and mixed languages. Naive pairwise comparison means 17.3 trillion pairs — intractable before a single model runs.',
      ]],
      ['Throw away 99.9998% of pairs safely', [
        { funnel: [['Every possible pair', 17.3e12, '17.3T'], ['After blocking', 39.2e6, '39.2M'], ['Canonical entities', 1.73e6, '1.73M']], cap: 'Log-scale reduction: blocking cuts candidates by >440,000× while retaining 99.46% recall.' },
        'We built an inverted token index weighted by rarity: generic tokens like “Ltd” contribute little signal, while rare tokens narrow candidates aggressively — averaging 22.63 candidates per entity while retaining 99.46% of true matches.',
        { demo: 'blocking' },
      ]],
      ['Four-stage ranking cascade', [
        { flow: [['Blocking', 'rare tokens first'], ['Embeddings', 'tuned multilingual-e5'], ['Cascade', '4 LightGBM stages'], ['Set decision', 'expected F0.5']] },
        'A fine-tuned multilingual-e5-large (paired with a smaller e5 model for French records) generated semantic similarity features. Four cascading LightGBM stages scaled from 81 to 128 engineered features, finishing with a 10-model bagged ensemble.',
      ]],
      ['The house-number signature', [
        'Error analysis surfaced the hardest false positives: near-identical business strings whose street/house numbers differed by a constant offset. Generic string and embedding similarity scores ranked them artificially high. Engineering an explicit numeric-shift feature eliminated that error class.',
      ]],
      ['Optimize the actual metric', [
        'The evaluation metric was F0.5, which penalizes false positives far more heavily than false negatives. Instead of applying one global pairwise probability threshold, we selected the per-entity match set maximizing expected F0.5.',
      ]],
      ['Iterative progression', [
        { bars: [
          ['Baseline', 60, '0.976000'],
          ['Iter 2', 78, '0.985698'],
          ['Iter 3', 89, '0.988525'],
          ['Iter 4', 94, '0.988932'],
          ['Final', 100, '0.989554', true],
        ], cap: 'Zoomed progression across 5 key checkpoints from 16 submissions (scale zoomed to highlight tail gains).' },
        'Large early gains came from blocking recall and embedding quality; squeezing out the final 0.001 took feature forensics and expected-F0.5 set decoding.',
      ]],
      ['Two-edition record', [
        'Across two editions of the Amazon ML Challenge, our team placed Rank 51 (80K+ participants) and Rank 90 (40K+ teams). In the 2025 pricing challenge (75,000 product listings), an LLM normalized 10,000+ messy brand spellings into 349 canonical brands, combined with Gemma and SigLIP embeddings to reach 42.66 SMAPE.',
      ]],
    ],
  },
  {
    slug: 'inspectra', area: 'projects', title: 'Inspectra', line: 'Open a pull request, get a review before anyone’s had coffee.',
    meta: [['Role', 'Solo'], ['Built on', 'Next.js 16, React 19, Inngest, Pinecone, Prisma, PostgreSQL'], ['Models', 'Gemini 2.5 Flash, text-embedding-004 (+ OpenRouter adapter)'], ['Auth & Git', 'Better Auth (GitHub OAuth), Octokit, Webhooks'], ['Area', 'Developer tools, async RAG']],
    links: [{ label: 'Visit', href: 'https://inspectra-sepia.vercel.app' }, gh('inspectra')],
    sections: [
      ['Overview', [
        'Inspectra connects to GitHub repositories via OAuth, indexes source files into Pinecone vector embeddings, and automatically posts context-aware inline code reviews whenever a pull request opens or updates — plus a dashboard with repository statistics, commit trends, and GitHub-style contribution calendars.',
      ]],
      ['End-to-end architecture', [
        { flow: [['Webhook', 'opened / sync'], ['Inngest job', 'async queue'], ['Pinecone RAG', 'repo context'], ['Gemini 2.5 Flash', 'diff review'], ['Octokit', 'comment + DB']] },
        'The frontend uses Next.js 16 App Router, React 19, TanStack Query, Recharts, and shadcn/ui. Data persists in PostgreSQL via Prisma ORM, and background indexing/review workflows run reliably inside Inngest.',
      ]],
      ['Decisions and trade-offs', [
        'Acknowledge webhooks immediately. GitHub enforces short webhook timeouts; the handler verifies the event, enqueues an Inngest workflow, and returns immediately.',
        'Isolate every step. Fetching diffs, retrieving Pinecone context, calling the LLM, posting the comment, and persisting the review are separate durable steps — retrying a failed GitHub API call never re-pays for LLM inference.',
        'Bound concurrency at five reviews. Prevents a burst of commits on one busy repository from exhausting shared API quotas.',
        'Read-only reviewer stance. Inspectra comments; it never approves, merges, or pushes commits, keeping humans firmly in the loop.',
      ]],
      ['What still hurts', [
        'Files are embedded whole and truncated at 8,192 characters, losing visibility into the tail of large modules. AST/function-level chunking and storing source snippets alongside vectors for exact citation are the clearest next upgrades.',
      ]],
    ],
  },
  {
    slug: 'softmax', area: 'projects', title: 'Softmax', line: 'A coding agent for the terminal, with no agent framework underneath.',
    meta: [['Role', 'Solo'], ['Built on', 'Python 3.11, OpenAI-compatible HTTP API'], ['Extends with', 'MCP (fastmcp), custom Python tools, lifecycle hooks'], ['Config', '3-layer TOML + AGENT.MD'], ['Area', 'AI agents, harnesses']],
    numbers: [['Agent frameworks used', '0'], ['Built-in tools', '11'], ['Approval policies', '4'], ['Recent tokens never pruned', '40,000']],
    links: [gh('softmax')],
    sections: [
      ['Overview', [
        'No LangChain, no LlamaIndex, no CrewAI. Softmax implements the entire terminal coding agent harness directly from the raw model API up: turn management, streaming response parsing, tool schemas and dispatch, context accounting/pruning/compaction, loop detection, approval policies, lifecycle hooks, sub-agents, and session persistence.',
      ]],
      ['Written from scratch vs. delegated', [
        { table: [
          ['Written from scratch', 'Thin single-purpose library'],
          ['Agentic loop & turn management (agent/agent.py)', 'openai — HTTP transport only'],
          ['Tool ABC, schemas, registry, discovery (tools/)', 'pydantic — parameter validation'],
          ['Context pruning & compaction (context/manager.py)', 'tiktoken — token counting'],
          ['Loop & cycle detection (context/loop_detector.py)', 'rich — terminal UI rendering'],
          ['Approval policies & shell checks (safety/approval.py)', 'click — CLI parsing'],
          ['Hooks, subagents, persistence, checkpoints', 'fastmcp — MCP stdio/SSE wire format'],
        ], cap: 'Every architectural decision lives inside the repo rather than behind a framework abstraction.' },
      ]],
      ['The loop & safety model', [
        { flow: [['Prompt + tools', 'AGENT.MD + TOML'], ['Model proposes', 'tool call JSON'], ['Approval gate', '4 policies'], ['Execute & hook', 'after_tool'], ['Record & loop', 'detect cycles']] },
        'Four explicit approval policies sit between the model and the filesystem/shell: on-request (default: prompt on mutations), auto (allow inside cwd, prompt outside), never (deny all mutating calls), and yolo (bypass checks).',
        'Eleven built-in tools cover the coding loop: read_file, write_file, edit_file, list_dir, grep, glob, shell, web_search, web_fetch, memory, and todo — extensible via .ai-agent/tools/*.py or MCP servers.',
      ]],
      ['Context management & loop detection', [
        'Old tool outputs are pruned first — only when freeing at least 20,000 tokens — while the latest 40,000 tokens are never touched. At 80% of the context window, older turns are compacted via summarization.',
        'The loop detector inspects signatures of the last 20 actions to catch three identical calls in a row or repeating 2-/3-step cycles before tokens burn away.',
        { demo: 'loop' },
      ]],
      ['What still hurts', [
        'Exact action-signature matching misses near-duplicate loops where a single argument drifts slightly (e.g., tweaking flags repeatedly). Fuzzy similarity detection without blocking legitimate retries is the main open gap.',
      ]],
    ],
  },
  {
    slug: 'ping-me', area: 'projects', title: 'ping.me', line: 'Is the site up? Ask from somewhere else, every three minutes.',
    meta: [['Role', 'Solo'], ['Built on', 'TypeScript, Bun, Redis Streams, PostgreSQL'], ['Companion repo', 'Rust rewrite (Poem, Tokio, PostgreSQL)'], ['Status', 'Live'], ['Area', 'Distributed systems, reliability']],
    numbers: [['Check interval', '3 min'], ['Jobs / worker batch', '20'], ['Request timeout', '10s']],
    links: [
      { label: 'Visit', href: 'https://pingme-peach.vercel.app' },
      gh('ping.me'),
      { label: 'Rust rewrite', href: 'https://github.com/krishna9358/ping.me---rust' },
    ],
    sections: [
      ['Overview', [
        'ping.me is a Bun/TypeScript monorepo for scheduled uptime monitoring: a REST API, React dashboard, PostgreSQL history store, and decoupled scheduling/checking services communicating over Redis Streams. There is also a companion Rust workspace rewrite exploring the same API and storage model with Poem and Tokio.',
      ]],
      ['Pipeline architecture', [
        { flow: [['Pusher', 'every 3 min (XADD pipeline)'], ['Redis Stream', 'regional consumer groups'], ['Workers', 'XREADGROUP + HTTP probe'], ['PostgreSQL', 'bulk createMany'], ['Dashboard', 'reads ticks']] },
        { demo: 'stream' },
      ]],
      ['Decisions and trade-offs', [
        'Decouple scheduling from probing. A target timing out after 10 seconds ties up one worker slot, never the scheduler loop.',
        'Pipeline enqueue & bulk insert. The pusher enqueues URLs with pipelined XADD calls, and workers flush results via single createMany bulk inserts to minimize database and Redis round-trips.',
        'One consumer group per region. Every region receives every URL, while workers inside a region load-balance checks without central coordination.',
        'Write first, acknowledge second. At-least-once semantics mean a crash between DB write and XACK may duplicate a tick rather than silently losing downtime alerts.',
        'Acknowledge deleted monitors. Prevents orphaned queue entries from clogging pending lists forever.',
      ]],
      ['What still hurts', [
        'Crashed workers leave unacknowledged messages stuck in the pending entries list (PEL). Adding periodic XAUTOCLAIM recovery — and finishing the Tokio worker in the Rust rewrite (ping.me---rust) — are the next milestones.',
      ]],
    ],
  },
  {
    slug: 'genos', area: 'projects', title: 'Genos', line: 'Describe an app. Watch it install itself in your browser.',
    meta: [['Role', 'Solo'], ['Previously', 'CodeDock'], ['Built on', 'React, Express, WebContainers, Claude'], ['Area', 'AI developer tools, sandboxing']],
    links: [gh('CodeDock')],
    sections: [
      ['Overview', [
        'Genos turns a natural-language prompt into an editable, runnable project directly inside a browser tab — file tree, terminal, npm install logs, and live dev-server preview all execute client-side via WebContainers.',
      ]],
      ['How it works', [{ flow: [['Prompt', 'user request'], ['Classify', 'React vs. Node'], ['Generate', 'structured file tree'], ['Mount', 'WebContainer'], ['Preview', 'in-tab dev server']] }]],
      ['Decisions and trade-offs', [
        'Classify before generating. A cheap first call returns “react” or “node” to load a clean base template, keeping the larger generation call focused on application code rather than boilerplate scaffolding.',
        'Zero server-side code execution. Running generated Node workloads inside WebContainers isolates untrusted code inside the visitor’s browser tab.',
        'Stream install visibility. Booting a container and installing dependencies takes time; live terminal output keeps the UX legible instead of showing a frozen spinner.',
      ]],
      ['What still hurts', [
        'Responses arrive in one payload capped at 8,191 tokens, so larger multi-file apps can truncate mid-file. Streaming individual file writes and auto-continuing after truncation would resolve both.',
      ]],
    ],
  },
  {
    slug: 'autochain', area: 'projects', title: 'AutoChain', line: 'Workflows that know the difference between “try again” and “ask someone”.',
    meta: [['Event', 'ET GenAI Hackathon 2026'], ['Result', 'Semi-finalist'], ['Built on', 'Next.js 14, React Flow, Express, PostgreSQL 16'], ['Models', 'Any OpenAI-compatible API (Groq, OpenAI, OpenRouter, Ollama)'], ['Area', 'Agents, workflow orchestration']],
    numbers: [['Node types', '30+'], ['Core services', '3']],
    links: [gh('AutoChain')],
    sections: [
      ['Overview', [
        'AutoChain is a visual multi-agent workflow automation platform built for the ET GenAI Hackathon 2026. Users assemble processes on a React Flow canvas — mixing LLM reasoning nodes, API calls, retry policies, fallback routes, and human-in-the-loop approval gates — with real-time execution streaming over WebSockets.',
      ]],
      ['Execution architecture', [{ flow: [['Canvas', 'React Flow (30+ nodes)'], ['Validate', 'graph & schema'], ['BFS engine', 'retries + fallbacks'], ['Audit log', 'PostgreSQL 16'], ['Stream', 'WebSocket UI']] }]],
      ['Key capabilities', [
        { list: [
          'Self-healing retry policies and explicit fallback routing',
          'Full decision audit trail storing input, output, reasoning, and timestamps',
          'Human-in-the-loop approval gates with configurable timeouts',
          'Per-node SLA tracking with breach detection',
          'Natural-language prompt → visual workflow generation',
          'Workspace isolation, RBAC, scoped API keys, and AES-256 encrypted secrets',
        ] },
      ]],
      ['Provider flexibility', [
        'Any OpenAI-compatible endpoint works (Groq, OpenAI, OpenRouter, or local Ollama), keeping workflow definitions decoupled from a single model vendor.',
      ]],
    ],
  },
  {
    slug: 'solbot', area: 'projects', title: 'SolBot', line: 'Seven steps of research, and one decision it won’t make for you.',
    meta: [['Event', '100xDevs Solana Mini Hackathon'], ['Result', 'Winner'], ['Team', 'Two people'], ['Built on', 'LangGraph, Python, React, TypeScript, Solana'], ['Area', 'Multi-agent systems']],
    numbers: [['Graph nodes', '7']],
    links: [{ label: 'Visit', href: 'https://sol-bot-eight.vercel.app' }, gh('SolBot')],
    sections: [
      ['Overview', [
        'SolBot separates market research from transaction execution. Ask about a token and a seven-node LangGraph workflow pulls prices and news through parallel analysts to synthesize a report; ask to execute a transfer and it prepares the unsigned transaction for manual wallet approval.',
      ]],
      ['How it works', [{ flow: [['Extract', 'ticker / intent'], ['Prices', 'price analyst'], ['News', 'news analyst'], ['Synthesize', 'combined report'], ['Sign', 'user via Phantom']] , cap: 'Conditional routing skips market lookups entirely for general questions.' }]],
      ['Decisions and trade-offs', [
        'Separate analysts for provenance. Keeping price and news analysis in distinct graph nodes makes it obvious which source backs each claim.',
        'Non-custodial boundary. The agent prepares instructions; it never holds private keys. Every transaction requires explicit approval in the user’s Phantom wallet.',
        'Hackathon demonstration, not financial advice.',
      ]],
    ],
  },
  {
    slug: 'freshness', area: 'projects', title: 'Smart Vision', line: 'Is that tomato still a good idea? A camera’s opinion.',
    meta: [['Event', 'Flipkart GRiD 6.0, Robotics'], ['Result', 'Semi-finalist, top 50'], ['Built on', 'YOLOv11, PaddleOCR, FastAPI, Next.js'], ['Area', 'Computer vision, retail automation']],
    links: [gh('flipkart-grid-robotics')],
    sections: [
      ['Overview', [
        'A warehouse shelf holds two distinct categories of items: unlabeled fresh produce (judged visually) and packaged goods (identified via printed labels). Smart Vision routes both from the same image through specialized inference paths.',
      ]],
      ['How it works', [{ flow: [['Image', 'shelf capture'], ['Queue', 'Kafka / Redis'], ['YOLOv11', 'detect & localize'], ['Branch', 'freshness or PaddleOCR'], ['Inventory', 'alert / reorder']] }]],
      ['Decisions and trade-offs', [
        'Match the model to the evidence. Visual quality estimation handles produce while text detection + PaddleOCR handles packaged SKUs — avoiding a mediocre one-size-fits-all network.',
        'Modular weights over a monolith. Updating the freshness classifier never forces retraining or risking regressions in OCR.',
      ]],
      ['What still hurts', [
        'Evaluated on uploaded photos rather than continuous warehouse video streams under harsh lighting, occlusion, and conveyor motion.',
      ]],
    ],
  },
];
export const caseBy = (slug: string) => cases.find((c) => c.slug === slug)!;
