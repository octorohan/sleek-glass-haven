export type ProjectCategory =
  | 'Generative AI'
  | 'AI Infrastructure'
  | 'Machine Learning'
  | 'Robotics'
  | 'Data Science'
  | 'Software Engineering';

export interface CaseStudyArchitectureNode {
  id: string;
  plainLabel: string;
  techLabel: string;
  module: string;
  plainDetail: string;
  techDetail: string;
  inputs: string;
  outputs: string;
  failureNote?: string;
}

export interface CaseStudyData {
  slug: string;
  title: string;
  tagline: string;
  roleOrContext: string;
  timeframe: string;
  category: ProjectCategory;
  outcome: string;
  problem: string;
  motivation: string;
  contribution: string[];
  architectureSummary: string;
  sampleTraceLabel: string;
  architectureSteps: CaseStudyArchitectureNode[];
  designDecisions: { title: string; detail: string }[];
  evaluation: {
    summary: string;
    metrics: { label: string; value: string; note?: string }[];
  };
  limitations: string[];
  improvements: string[];
  technologies: string[];
  repoUrl: string;
  demoUrl?: string;
  demoLabel?: string;
  environmentNote?: string;
}

export interface ArchiveProject {
  id: string;
  title: string;
  subtitle: string;
  category: ProjectCategory;
  categories: ProjectCategory[];
  duration: string;
  outcome: string;
  technologies: string[];
  repoUrl?: string;
  caseStudySlug?: string;
}

export const SLM_ABLATION_DATA = [
  {
    config: 'Byte + Adam (Baseline)',
    shortLabel: 'Baseline',
    bpb: 2.3718,
    params: '1.34M',
    note: 'Default byte-level tokenizer & standard GPT baseline',
  },
  {
    config: '+ Unigram (8,192 vocab)',
    shortLabel: '+Unigram',
    bpb: 1.9326,
    params: '1.83M',
    note: 'Lossless Devanagari + English subword compression (~4.6 bytes/token)',
  },
  {
    config: '+ RoPE/SwiGLU + Muon',
    shortLabel: '+Arch+Muon',
    bpb: 1.7210,
    params: '1.83M',
    note: 'Modern GPT block + 5-step Newton-Schulz Muon on hidden matrices',
  },
  {
    config: '+ Ablated → Plain Adam',
    shortLabel: 'Final (Adam)',
    bpb: 1.7067,
    params: '1.83M',
    note: '28.04% reduction vs. baseline under identical 2,000-step CPU cap',
  },
];

export const SITE_CONFIG = {
  name: 'Rohan',
  fullName: 'Rohan Datusalia',
  email: 'rohanforprogramming@gmail.com',
  githubUrl: 'https://github.com/octorohan',
  githubHandle: 'octorohan',
  linkedinUrl: 'https://www.linkedin.com/in/rohan-datusalia-553ba02a2',
  resumePath: '/Rohan_Resume.pdf',
  portraitPath: '/images/rohan-portrait.webp',
  internshipVideoUrl: 'https://youtu.be/Nq-7zlZv7U4',
  internshipVideoId: 'Nq-7zlZv7U4',
  internshipRepoUrl: 'https://github.com/octorohan/intent2Motion',
} as const;

/* PRESERVED EXACTLY AS APPROVED IN V2 FOR "TOOLS I WORK WITH" */
export const TOOL_GROUPS = [
  {
    label: 'AI & ML',
    items: [
      { id: 'python', name: 'Python', accent: '#3776AB' },
      { id: 'pytorch', name: 'PyTorch', accent: '#EE4C2C' },
      { id: 'huggingface', name: 'Hugging Face', accent: '#FFD21E' },
      { id: 'langgraph', name: 'LangGraph', accent: '#58E6D9' },
      { id: 'qdrant', name: 'Qdrant', accent: '#DC244C' },
      { id: 'faiss', name: 'FAISS', accent: '#0467DF' },
      { id: 'langchain', name: 'LangChain', accent: '#1C8D73' },
      { id: 'scikitlearn', name: 'Scikit-learn', accent: '#F7931E' },
    ],
  },
  {
    label: 'Backend & Infrastructure',
    items: [
      { id: 'fastapi', name: 'FastAPI', accent: '#009688' },
      { id: 'sqlite', name: 'SQLite', accent: '#44A8E0' },
      { id: 'redis', name: 'Redis', accent: '#DC382D' },
      { id: 'docker', name: 'Docker', accent: '#2496ED' },
      { id: 'aws', name: 'AWS', accent: '#FF9900' },
      { id: 'nginx', name: 'Nginx', accent: '#009639' },
      { id: 'pydantic', name: 'Pydantic', accent: '#E92063' },
      { id: 'prometheus', name: 'Prometheus', accent: '#E6522C' },
    ],
  },
  {
    label: 'Robotics & Development',
    items: [
      { id: 'ros2', name: 'ROS 2', accent: '#7C8DF6' },
      { id: 'gazebo', name: 'Gazebo', accent: '#F58113' },
      { id: 'git', name: 'Git', accent: '#F05032' },
      { id: 'cpp', name: 'C++', accent: '#00599C' },
      { id: 'linux', name: 'Linux', accent: '#FCC624' },
      { id: 'typescript', name: 'TypeScript', accent: '#3178C6' },
      { id: 'whisper', name: 'Whisper', accent: '#58E6D9' },
      { id: 'opencv', name: 'OpenCV', accent: '#5C3EE8' },
    ],
  },
] as const;

export const CASE_STUDIES: Record<string, CaseStudyData> = {
  intent2motion: {
    slug: 'intent2motion',
    title: 'Intent2Motion — Voice-to-Robot Manipulation',
    tagline:
      'A system that translates everyday spoken commands into validated robotic arm movements in ROS 2 and Gazebo.',
    roleOrContext:
      'AI & Robotics Intern · ChengshiLiHe Inc., Shenzhen, China (Research supervision involving University of Oulu, Finland)',
    timeframe: 'May 2026 – July 2026',
    category: 'Robotics',
    outcome:
      'Delivered an end-to-end voice-to-Gazebo manipulation prototype spanning 6 robotic skills, 44 command variants, 9 subsystems, and 8 handled failure modes.',
    problem:
      'Sending raw spoken sentences directly to a large language model for robot control introduces multi-second latency on trivial gestures, risks hallucinating nonexistent objects, and executes unsafe motions when a command is ambiguous.',
    motivation:
      'During my internship in Shenzhen, the goal was to build a control layer that feels conversational to an operator while enforcing deterministic preconditions before any simulated joint moves.',
    contribution: [
      'Built hybrid semantic and lexical skill retrieval using FAISS (IndexFlatIP, 0.7 weight, all-MiniLM-L6-v2) paired with BM25Okapi (0.3 weight) across 6 skills and 44 command aliases.',
      'Implemented confidence-gated routing separating low-risk gestures (Fast Path), semantic planning via local Qwen 2.5 3B on Ollama with Gemini fallback (LLM Path), and interactive Clarification.',
      'Engineered multi-turn dialogue memory, pronoun resolution ("place it on the shelf"), visible-object and region grounding, and holding-conflict detection before ROS 2 execution.',
      'Integrated Whisper speech transcription, TTS spoken responses, PlanValidator, inverse kinematics, and Gazebo simulation (robarm_sim), verified across 21 repository test scripts.',
    ],
    architectureSummary:
      'Eight-stage control pipeline guarding every motion trajectory with retrieval confidence checks, pronoun resolution, and physical world-state validation.',
    sampleTraceLabel: 'Sample trace: "Place it on the shelf"',
    architectureSteps: [
      {
        id: 'input',
        plainLabel: 'Hear the instruction',
        techLabel: 'Whisper STT / CLI Loop',
        module: 'voice/voice_loop.py & transcriber.py',
        plainDetail: 'Captures the operator’s spoken request or typed command.',
        techDetail: 'Local Whisper speech-to-text transcribes audio frames into clean text strings without cloud dependency.',
        inputs: 'Microphone audio / text command',
        outputs: 'Normalized utterance string',
        failureNote: 'Falls back to typed terminal input if microphone permissions or audio capture fail.',
      },
      {
        id: 'context',
        plainLabel: 'Resolve "it" from memory',
        techLabel: 'PronounResolver & DialogueContext',
        module: 'dialogue/pronoun_resolver.py & context.py',
        plainDetail: 'Remembers which object the robot recently picked up so pronouns make sense.',
        techDetail: 'Rewrites pronouns using DialogueContext.last_object and holding_object prior to retrieval.',
        inputs: '"Place it on the shelf" + context={holding: "red cube"}',
        outputs: '"Place red cube on the shelf"',
        failureNote: 'If no prior object is in context, downstream validator asks what object the user means.',
      },
      {
        id: 'retrieval',
        plainLabel: 'Find matching robot skills',
        techLabel: 'Hybrid FAISS + BM25 RAGStore',
        module: 'rag/rag_store.py',
        plainDetail: 'Matches phrasing against the robot’s 6 known capabilities and 44 command variants.',
        techDetail: 'Combines normalized inner-product vector scores (0.7, all-MiniLM-L6-v2) with BM25Okapi lexical scores (0.3).',
        inputs: 'Resolved utterance string',
        outputs: 'Ranked top-3 skills with score & margin',
        failureNote: 'Empty store or low similarity triggers clarification rather than guessing.',
      },
      {
        id: 'router',
        plainLabel: 'Decide fast path vs. planning',
        techLabel: 'ConfidenceRouter',
        module: 'rag/router.py',
        plainDetail: 'Simple safe gestures run right away; manipulation or unclear requests route carefully.',
        techDetail: 'Low-risk skills >=0.60 with >=0.05 margin take Fast Path; pick/place or 0.45–0.60 take LLM Path; <0.45 asks Clarification.',
        inputs: 'Top skill score, margin, risk class',
        outputs: 'FAST_PATH | LLM_PATH | CLARIFICATION',
        failureNote: 'Multi-step phrases ("and", "then") always escalate to structured planning.',
      },
      {
        id: 'planner',
        plainLabel: 'Structure the steps',
        techLabel: 'Qwen 2.5 3B (Ollama) + Gemini Fallback',
        module: 'planning/local_planner.py & gemini_parser.py',
        plainDetail: 'Turns the request into a step-by-step action plan or asks a follow-up question.',
        techDetail: 'Local Qwen 2.5 3B emits strict JSON steps; GeminiParser takes over if Ollama is unreachable.',
        inputs: 'Utterance + visible world_state',
        outputs: 'Structured Plan(steps=[...]) or missing_arg prompt',
        failureNote: 'If both local Ollama and Gemini fallback are unreachable, returns safe fallback_unavailable guidance.',
      },
      {
        id: 'validation',
        plainLabel: 'Check safety & conflicts',
        techLabel: 'PlanValidator & PendingDialogueManager',
        module: 'validation/validator.py & perception/world_model.py',
        plainDetail: 'Verifies the object exists, the destination is valid, and the gripper is not already full.',
        techDetail: 'Checks WorldModel objects, valid regions (shelf, desk, table), and holding conflicts.',
        inputs: 'Candidate Plan + WorldModel state',
        outputs: 'Validated Plan or safe clarification dialogue',
        failureNote: 'Picking a second object while holding "red cube" pauses execution and asks where to place the held object first.',
      },
      {
        id: 'execution',
        plainLabel: 'Move the simulated arm',
        techLabel: 'PlanExecutor & ROS 2 / Gazebo',
        module: 'planning/executor.py & ros_interface.py',
        plainDetail: 'Sends smooth joint movements to the simulated robotic arm and gripper.',
        techDetail: 'Dispatches inverse-kinematics trajectories to joint_state_broadcaster and arm_controller inside robarm_sim.',
        inputs: 'Validated Plan steps',
        outputs: 'Executed Gazebo trajectories & skill status',
        failureNote: 'Fails fast if ROS controllers are offline without corrupting context memory.',
      },
      {
        id: 'feedback',
        plainLabel: 'Confirm & update memory',
        techLabel: 'TTS Speaker & Context Update',
        module: 'voice/speaker.py',
        plainDetail: 'Speaks the outcome back to the user and records the new scene state.',
        techDetail: 'Updates DialogueContext.holding_object / last_object on success and emits TTS audio.',
        inputs: 'Execution result dict',
        outputs: 'Spoken response + updated DialogueContext',
      },
    ],
    designDecisions: [
      {
        title: 'Why use retrieval before calling an LLM?',
        detail:
          'Safe gestures like "wave hello" or "go home" do not need 1–3 seconds of LLM JSON generation. Hybrid FAISS + BM25 retrieval identifies low-risk matches directly in milliseconds while reserving LLM planning for parameterized manipulation.',
      },
      {
        title: 'When should the robot ask for clarification?',
        detail:
          'Whenever confidence drops below 0.45, a required argument like object_query or region_id is missing or unseen in WorldModel, or the user asks to pick a new item while the gripper is already holding one.',
      },
      {
        title: 'Why validate plans before execution?',
        detail:
          'LLM output is untrusted text until verified against physical constraints. PlanValidator and holding-conflict checks catch nonexistent targets ("pick pizza") and conflicting actions before any trajectory reaches ROS 2 controllers.',
      },
      {
        title: 'Local Qwen 2.5 3B primary with cloud fallback',
        detail:
          'Running Qwen 2.5 3B through Ollama keeps standard operation offline and low-latency while GeminiParser preserves availability if local Ollama is stopped.',
      },
    ],
    evaluation: {
      summary:
        'Verified across 21 repository test scripts covering acceptance, multi-turn clarification, context reset, pronoun resolution, validation, world model, and Gazebo arm motion.',
      metrics: [
        { label: 'Robotic Skills', value: '6', note: 'wave, home, dance, pick, place, pick_and_place' },
        { label: 'Command Aliases', value: '44', note: 'Indexed across FAISS + BM25' },
        { label: 'Subsystems', value: '9', note: 'Voice, context, RAG, planner, validator, ROS 2, Gazebo' },
        { label: 'Failure Modes Handled', value: '8', note: 'Ambiguity, unknown object, LLM outage, conflicts' },
      ],
    },
    limitations: [
      'Validated end-to-end inside ROS 2 Humble and Gazebo simulation (robarm_sim) rather than physical robot hardware.',
      'Object perception queries structured WorldModel scene descriptors rather than live RGB-D camera segmentation.',
    ],
    improvements: [
      'Connect RGB-D camera object detection directly into WorldModel pose updates.',
      'Integrate MoveIt 2 dynamic obstacle avoidance around table and shelf collision meshes.',
    ],
    technologies: [
      'Python',
      'ROS 2 Humble',
      'Gazebo',
      'FAISS',
      'BM25',
      'Sentence Transformers',
      'Ollama (Qwen 2.5 3B)',
      'Whisper',
      'Inverse Kinematics',
    ],
    repoUrl: 'https://github.com/octorohan/intent2Motion',
    demoUrl: 'https://youtu.be/Nq-7zlZv7U4',
    demoLabel: 'Watch Gazebo Demo',
    environmentNote:
      'Supervisors: Ameer Hamza Khan (Research Scientist, Shenzhen Chengshilihe Automation Co., Ltd.) & Prof. Shuai Li (University of Oulu). Validated in ROS 2 / Gazebo simulation.',
  },
  inferencehub: {
    slug: 'inferencehub',
    title: 'InferenceHub — Scalable LLM API Gateway',
    tagline:
      'A distributed API gateway that routes AI requests across model tiers, enforces shared rate limits, and recovers automatically when backends fail.',
    roleOrContext: 'Independent Distributed Systems & AI Infrastructure Project',
    timeframe: 'Feb 2026 – Mar 2026',
    category: 'AI Infrastructure',
    outcome:
      'Validated across 165 automated tests (71 unit, 74 component, 20 integration) and deterministic chaos simulations.',
    problem:
      'Applications calling a single LLM backend fail immediately during provider outages, overspend on frontier models for trivial questions, and suffer race conditions when stateless API replicas enforce rate limits locally.',
    motivation:
      'Wanted to prove backend reliability patterns—single request deadlines, bounded retries, per-instance circuit breakers, and atomic Redis limits—across a realistic multi-container topology.',
    contribution: [
      'Built an 8-container Docker Compose stack: Nginx proxy, 2 FastAPI gateway replicas, Redis shared state, and 4 parameterized simulator backends across 3 tiers (small-1, small-2, local, large).',
      'Implemented deterministic 6-signal prompt complexity scoring mapped to 4 routing profiles using min-max normalized latency and cost terms.',
      'Designed a single request Deadline budget (8s total, 3s per attempt) reserving 1 of 3 total attempts for cross-tier fallback alongside per-instance 5-failure circuit breakers.',
      'Added atomic Redis Lua token-bucket rate limiting before cache reads, tenant-scoped SSE/JSON caching, and 18+ cardinality-bounded Prometheus metrics.',
    ],
    architectureSummary:
      'OpenAI-compatible POST /v1/chat/completions pipeline decoupling deterministic routing and resilience logic from network transport.',
    sampleTraceLabel: 'Sample trace: "What is 2 + 2?" (with small-1 chaos failure)',
    architectureSteps: [
      {
        id: 'nginx',
        plainLabel: 'Receive user request',
        techLabel: 'Nginx Proxy (:8080)',
        module: 'nginx/nginx.conf',
        plainDetail: 'Distributes incoming requests evenly across two redundant gateway servers.',
        techDetail: 'Round-robins HTTP and Server-Sent Events streams across gateway-1 and gateway-2 replicas.',
        inputs: 'POST /v1/chat/completions',
        outputs: 'Forwarded request to healthy replica',
      },
      {
        id: 'redis-limit',
        plainLabel: 'Check usage quota & cache',
        techLabel: 'Redis Lua Rate Limiter & Cache',
        module: 'store/rate_limiter.py & cache.py',
        plainDetail: 'Enforces fair rate limits first, then returns an instant cached answer if an identical low-temperature request ran recently.',
        techDetail: 'Single atomic Lua token bucket prevents cross-replica races; tenant-scoped SHA-256 cache skips responses above temperature 0.2.',
        inputs: 'API key principal + normalized prompt hash',
        outputs: '429 Retry-After | Cache Hit | Proceed to route',
        failureNote: 'If Redis goes down, rate limiter fails open with X-RateLimit-Degraded: true so cache outage never becomes service outage.',
      },
      {
        id: 'router',
        plainLabel: 'Choose the best model tier',
        techLabel: 'Complexity & Policy Scorer',
        module: 'routing/complexity.py & policy.py',
        plainDetail: 'Scores whether the prompt is simple or complex and ranks fast, cheap, or high-quality models accordingly.',
        techDetail: 'Combines 6 prompt signals and min-max normalizes rolling p95 latency and cost across eligible tiers.',
        inputs: 'Prompt signals + routing_hint + remaining budget',
        outputs: 'Ordered candidate tier list [small, local, large]',
      },
      {
        id: 'executor',
        plainLabel: 'Try primary & recover via backup',
        techLabel: 'Deadline Executor & Circuit Breaker',
        module: 'resilience/executor.py & breaker.py',
        plainDetail: 'Sends the request within one strict time budget and switches to a backup model automatically if a server errors or hangs.',
        techDetail: 'Per-instance CLOSED/OPEN/HALF_OPEN breaker trips after 5 failures; reserves 1 attempt of MAX_TOTAL_ATTEMPTS=3 for cross-tier fallback.',
        inputs: 'Ordered tier list + 8,000ms Deadline',
        outputs: 'Model response + attempts & fallback_used metadata',
        failureNote: '429 responses move directly to next instance without incrementing circuit failure counts.',
      },
      {
        id: 'backends',
        plainLabel: 'Generate & measure response',
        techLabel: '3-Tier Simulators & Prometheus',
        module: 'backends/model_service.py & observability/metrics.py',
        plainDetail: 'Completes the reply and records latency, cost, cache hits, and fallback telemetry.',
        techDetail: 'Four parameterized FastAPI containers expose /admin/chaos (fail, slow, saturate, hang) alongside Prometheus /metrics.',
        inputs: 'Selected backend instance request',
        outputs: 'JSON or SSE stream + Prometheus series',
      },
    ],
    designDecisions: [
      {
        title: 'Why use shared Redis state?',
        detail:
          'Running two gateway replicas means in-memory rate limits or caches would drift per server. An atomic Redis Lua token bucket enforces exact per-key limits across replicas without race conditions, while tenant-scoped cache keys prevent cross-tenant leaks.',
      },
      {
        title: 'What happens when a backend fails?',
        detail:
          'Failures are classified: 5xx/timeouts retry and count toward a per-instance 5-failure circuit breaker, backend 429s move immediately to the next healthy instance without tripping the breaker, and malformed 4xx client errors surface directly.',
      },
      {
        title: 'How are retries bounded?',
        detail:
          'A single Deadline object governs the entire request (8,000ms default) instead of compounding per-attempt timeouts. One of the 3 total allowed attempts is explicitly reserved for a backup tier so a dead primary tier never exhausts retries before fallback can run.',
      },
      {
        title: 'Why keep circuit-breaker state in-process rather than Redis?',
        detail:
          'Keeping breaker state per replica avoids adding a Redis round-trip to every routing decision and guarantees the gateway can still route traffic if Redis becomes unreachable.',
      },
    ],
    evaluation: {
      summary:
        'Tested across unit logic, fakeredis component suites, and real 8-container integration tests using an injected Clock (no sleep-based flakiness).',
      metrics: [
        { label: 'Automated Tests', value: '165', note: '71 unit · 74 component · 20 integration' },
        { label: 'Containers', value: '8', note: 'Nginx, 2 gateways, Redis, 4 backends' },
        { label: 'Complexity Signals', value: '6', note: 'Length, turns, code, reasoning, tokens, triviality' },
        { label: 'Hardened Failure Modes', value: '8', note: 'Timeout, 5xx, 429, connect err, open breaker' },
      ],
    },
    limitations: [
      'Model backends are parameterized Docker simulators designed for deterministic chaos testing rather than live paid LLM provider APIs.',
    ],
    improvements: [
      'Add a concrete OpenAI / vLLM BackendClient adapter implementing streaming token usage accounting.',
    ],
    technologies: [
      'Python',
      'FastAPI',
      'Nginx',
      'Redis',
      'Lua',
      'Docker Compose',
      'Prometheus',
      'Pydantic',
      'pytest',
    ],
    repoUrl: 'https://github.com/octorohan/InferenceHub',
    environmentNote:
      'All latency, throughput, and chaos scenarios were measured against the repository’s parameterized Docker simulator backends.',
  },
  irpa: {
    slug: 'irpa',
    title: 'Intelligent Research Paper Assistant',
    tagline:
      'An AI research workspace that answers questions directly from uploaded papers and verifies whether newer literature challenges those claims.',
    roleOrContext: 'Course & Independent Agentic RAG System',
    timeframe: 'Mar 2026 – Apr 2026',
    category: 'Generative AI',
    outcome:
      'Achieved 0.981 faithfulness and 1.000 contextual recall across 10 DeepEval test prompts, while identifying a 0.576 contextual relevancy retrieval bottleneck.',
    problem:
      'Conventional PDF question-answering tools retrieve static passages once—they break when initial passages are off-target and cannot tell whether a paper’s conclusion has since been overturned.',
    motivation:
      'Treating "is this claim still true?" as a core workflow alongside grounded reading makes literature review substantially safer for engineering teams.',
    contribution: [
      'Built a 7-node cyclical LangGraph agent routing user questions across grounded document retrieval, direct answers, and Tavily claim verification.',
      'Implemented multi-source ingestion (PDF, Markdown, TXT, web URLs, arXiv IDs) using PyMuPDF and LangChain with blake2b disk-cached 768-dim embeddings in Qdrant Cloud.',
      'Added Pydantic-validated relevance grading, automated query rewriting across up to 3 attempts, SQLite checkpoints, and an isolated /btw side channel.',
      'Evaluated end-to-end quality with a 5-metric DeepEval suite and deployed via Docker on AWS EC2.',
    ],
    architectureSummary:
      'Seven-node cyclical LangGraph workflow with isolated per-session vector collections and SQLite checkpointing.',
    sampleTraceLabel: 'Sample trace: Verify credential storage claim against security findings',
    architectureSteps: [
      {
        id: 'ingest',
        plainLabel: 'Read & index documents',
        techLabel: 'Multi-Format Loader & Qdrant',
        module: 'backend/paper_loader.py & vector_store.py',
        plainDetail: 'Extracts text from uploaded PDFs, Markdown, URLs, or arXiv papers into a private session search index.',
        techDetail: 'Embeds 768-dim vectors via Gemini embeddings with blake2b local disk cache into isolated Qdrant collections.',
        inputs: 'PDF / Markdown / TXT / URL / arXiv ID',
        outputs: 'Session-isolated Qdrant vector collection',
      },
      {
        id: 'router',
        plainLabel: 'Route the question',
        techLabel: 'Structured LangGraph Router',
        module: 'backend/rag_graph.py (router_node)',
        plainDetail: 'Decides whether the question needs the paper, live claim checking, or general knowledge.',
        techDetail: 'LLM emits Pydantic RouterDecision: retrieve | verify_claim | direct_answer.',
        inputs: 'User question',
        outputs: 'Route decision enum',
      },
      {
        id: 'retrieve',
        plainLabel: 'Search relevant passages',
        techLabel: 'Bounded Agent & Tool Loop',
        module: 'agent_node ↔ retrieval',
        plainDetail: 'Pulls the most relevant paragraphs from the paper or web search.',
        techDetail: 'Executes Qdrant similarity search and Tavily web search tools up to MAX_RETRIEVAL_ATTEMPTS = 3.',
        inputs: 'Query + session_id',
        outputs: 'Retrieved passages + ToolMessages',
      },
      {
        id: 'grade',
        plainLabel: 'Check passage relevance & retry',
        techLabel: 'Relevancy Grader & Query Rewrite',
        module: 'relevancy_check → query_rewrite',
        plainDetail: 'If retrieved passages miss the point, automatically rephrases the search and tries again.',
        techDetail: 'Pydantic RelevancyDecision triggers query_rewrite_node (max 1 rewrite) before answering.',
        inputs: 'Retrieved docs + question',
        outputs: 'Pass to answer | Rewrite query',
        failureNote: 'Caps retrieval attempts at 3 so agent loops always terminate safely.',
      },
      {
        id: 'verify',
        plainLabel: 'Check newer evidence & save',
        techLabel: 'Claim Verification & SQLite Saver',
        module: 'verify_claim_node & SqliteSaver',
        plainDetail: 'Searches recent literature to flag superseded claims and saves session history.',
        techDetail: 'Tavily web verification emits ClaimVerificationResult verdict + superseding links; SQLite persists checkpoints.',
        inputs: 'Claim / grounded context',
        outputs: 'Cited answer or Claim Verification verdict',
      },
    ],
    designDecisions: [
      {
        title: 'Why rewrite unsuccessful queries?',
        detail:
          'Users often phrase questions differently from academic terminology in a PDF. When relevancy_check marks retrieved chunks as low-signal, rewriting the query once improves recall without human intervention.',
      },
      {
        title: 'How does the system determine relevance?',
        detail:
          'A dedicated relevancy_check node evaluates retrieved passages against the original user question using structured Pydantic output (RelevancyDecision) before allowing answer synthesis.',
      },
      {
        title: 'How are hallucinations evaluated?',
        detail:
          'A 5-metric DeepEval harness (eval_results.json) scores Contextual Precision, Contextual Recall, Contextual Relevancy, Answer Relevancy, and Faithfulness against 10 multi-part golden questions.',
      },
      {
        title: 'Completing tool calls before exiting loops',
        detail:
          'agent_routing enforces executing pending tool calls before branching to generate_answer so unmatched tool_calls never corrupt SQLite checkpoint history across turns.',
      },
    ],
    evaluation: {
      summary:
        'Measured on 10 multi-aspect evaluation examples (eval_results.json). Groundedness and recall scored above 0.978, while fixed chunking reduced contextual relevancy to 0.576.',
      metrics: [
        { label: 'Contextual Recall', value: '1.000', note: '10-example DeepEval mean' },
        { label: 'Answer Relevancy', value: '0.991', note: '10-example DeepEval mean' },
        { label: 'Faithfulness', value: '0.981', note: '10-example DeepEval mean' },
        { label: 'Contextual Precision', value: '0.978', note: 'Relevancy bottleneck: 0.576' },
      ],
    },
    limitations: [
      'Contextual relevancy scored 0.576 because larger fixed chunks carried neighboring background sentences alongside target facts.',
      'Live AWS EC2 Streamlit app serves over plain HTTP IP without a TLS domain.',
    ],
    improvements: [
      'Introduce cross-encoder reranking and sentence-level context pruning to lift contextual relevancy.',
      'Place the Docker container behind an HTTPS reverse proxy.',
    ],
    technologies: [
      'Python',
      'LangGraph',
      'LangChain',
      'Qdrant',
      'Tavily',
      'DeepEval',
      'Pydantic',
      'SQLite',
      'Streamlit',
      'Docker',
      'AWS EC2',
    ],
    repoUrl: 'https://github.com/octorohan/Intelligent-Research-Paper-Assistant',
    demoUrl: 'http://13.61.235.217:8501/',
    demoLabel: 'Open EC2 App (HTTP)',
  },
  'bilingual-slm': {
    slug: 'bilingual-slm',
    title: 'Efficient Bilingual Small Language Model',
    tagline:
      'An English–Hindi GPT trained from scratch on CPU under strict 2,000-step and 2M-parameter constraints, cutting dev bits-per-byte by 28.04%.',
    roleOrContext: 'Language Modeling & Optimization Study',
    timeframe: 'Aug 2026 – Sep 2026',
    category: 'Machine Learning',
    outcome:
      'Reduced dev bits-per-byte from 2.3718 (byte baseline) to 1.7067 at 1,827,968 parameters on CPU.',
    problem:
      'Byte-level baselines require roughly three bytes per Devanagari character, wasting limited context window and training steps when model size and compute are strictly capped.',
    motivation:
      'Understand language model internals from first principles—tokenizer losslessness, transformer block efficiency, and optimizer convergence—without relying on GPU scaling.',
    contribution: [
      'Trained an 8,192-piece SentencePiece Unigram tokenizer (tok_v8192) with byte fallback and identity normalization, passing lossless UTF-8 round-trip QA (~4.6 bytes/token).',
      'Modernized the GPT block under 1.83M parameters with RoPE, RMSNorm, SwiGLU, tied input/output embeddings, and scaled residual initialization.',
      'Implemented the Muon optimizer from scratch in PyTorch (5-step Newton-Schulz orthogonalization, Nesterov momentum, 0.02 LR) and benchmarked it against plain Adam.',
      'Recorded a transparent negative ablation in RUNLOG.md showing plain Adam (1.7067 bpb) beat Muon+AdamW (1.7210 bpb) in the batch-size-8, 2,000-step CPU regime.',
    ],
    architectureSummary:
      'Lossless bilingual subword compression feeding a 1.83M-parameter RoPE/SwiGLU GPT trained under fixed CPU steps.',
    sampleTraceLabel: 'Sample trace: Bilingual text → tok_v8192 pieces → Transformer → BPB eval',
    architectureSteps: [
      {
        id: 'tok',
        plainLabel: 'Split English & Hindi into pieces',
        techLabel: 'SentencePiece Unigram (tok_v8192)',
        module: 'starter/train_unigram.py',
        plainDetail: 'Compresses common English and Hindi subwords so each training step sees ~4.6x more text than raw bytes.',
        techDetail: '8,192 vocab pieces with byte_fallback=True, normalization_rule_name="identity", and add_dummy_prefix=False.',
        inputs: 'Raw UTF-8 English + Hindi text',
        outputs: 'Lossless token ID sequence (~4.6 bytes/token)',
        failureNote: 'Default SentencePiece NFKC normalization breaks Devanagari matra round-trip checks unless disabled.',
      },
      {
        id: 'arch',
        plainLabel: 'Modern lightweight transformer',
        techLabel: 'RoPE + RMSNorm + SwiGLU GPT',
        module: 'starter/model.py',
        plainDetail: 'Replaces older position embeddings and activations with tighter modern building blocks under 2M parameters.',
        techDetail: '1,827,968 parameters using rotary embeddings, RMSNorm, SwiGLU MLP, weight tying, and scaled residual init.',
        inputs: 'Token ID batch (batch=8)',
        outputs: 'Next-token logits',
      },
      {
        id: 'opt',
        plainLabel: 'Compare training optimizers',
        techLabel: 'Muon (Newton-Schulz) vs. Plain Adam',
        module: 'starter/muon.py & train.py & RUNLOG.md',
        plainDetail: 'Tested a specialized matrix optimizer from scratch against standard Adam on identical CPU compute.',
        techDetail: '5-step Newton-Schulz orthogonalization with Nesterov momentum (0.02 LR) vs. all-Adam (3e-3 LR) over 2,000 steps.',
        inputs: 'Parameter gradients per step',
        outputs: 'Updated weights (plain Adam shipped as best)',
      },
      {
        id: 'eval',
        plainLabel: 'Measure prediction efficiency',
        techLabel: 'Bits-Per-Byte (BPB) Evaluator',
        module: 'starter/evaluate.py',
        plainDetail: 'Scores held-out text regardless of tokenizer vocabulary size so models can be compared fairly.',
        techDetail: 'Normalizes cross-entropy loss over UTF-8 byte count across 37,272 evaluation tokens.',
        inputs: 'Held-out dev_eval.txt',
        outputs: '1.7067 dev bpb (-28.04% vs 2.3718 baseline)',
      },
    ],
    designDecisions: [
      {
        title: 'Why optimise bits per byte?',
        detail:
          'Token-level perplexity changes artificially whenever you change tokenizer vocabulary size. Bits per byte normalizes loss by raw UTF-8 bytes so a 256-byte baseline and an 8,192-piece Unigram model compare on equal footing.',
      },
      {
        title: 'Why use a bilingual tokenizer?',
        detail:
          'Byte tokenizers split Devanagari characters into ~3 UTF-8 bytes each, shrinking effective sequence context. Disabling NFKC normalization and dummy spaces kept Unigram encoding 100% lossless while boosting bytes-per-token to ~4.6.',
      },
      {
        title: 'What did optimiser experiments reveal?',
        detail:
          'Despite Muon’s promise on large-batch pretraining, our controlled ablation showed plain Adam produced lower validation loss at every checkpoint from step 100 onward (1.7067 vs. 1.7210 bpb) in the noisy batch-8, 2,000-step regime.',
      },
    ],
    evaluation: {
      summary:
        'Verified dev-set results from starter/RUNLOG.md under fixed corpus, CPU hardware, 2,000-step cap, and <2M parameter limit.',
      metrics: [
        { label: 'Byte Baseline', value: '2.3718 bpb', note: '1,339,840 params' },
        { label: '+ Unigram Swap', value: '1.9326 bpb', note: '1,829,520 params' },
        { label: '+ Arch + Muon/AdamW', value: '1.7210 bpb', note: '1,827,968 params' },
        { label: 'Final Plain Adam', value: '1.7067 bpb', note: '28.04% lower BPB' },
      ],
    },
    limitations: [
      'Optimizer comparison used single learning rates (3e-3 Adam, 0.02 Muon) rather than exhaustive LR sweeps.',
      'Dataset corpus files are excluded from the public repository.',
    ],
    improvements: [
      'Run learning-rate and batch-size scaling sweeps to measure where Muon overtakes Adam.',
    ],
    technologies: ['Python', 'PyTorch', 'SentencePiece', 'RoPE', 'RMSNorm', 'SwiGLU', 'Newton-Schulz'],
    repoUrl: 'https://github.com/octorohan/Efficient-Multilingual-SLM',
  },
  'financial-analyst-mcp': {
    slug: 'financial-analyst-mcp',
    title: 'AI Financial Analyst (MCP & Multi-Agent)',
    tagline:
      'An AI analyst that extracts structured intent from plain-English questions and delegates every stock calculation to deterministic Python tools.',
    roleOrContext: 'Multi-Agent Systems & Protocol Engineering Project',
    timeframe: 'Nov 2025 – Dec 2025',
    category: 'Generative AI',
    outcome:
      'Achieved 96.0% field-level extraction accuracy across 23 eval prompts, cut tool-server setup overhead from 3.9s to 2.3ms (99.94%) via process reuse, and passed 98 tests.',
    problem:
      'Asking language models to calculate investment returns directly or execute arbitrary generated Python risks arithmetic hallucinations, arbitrary code execution vulnerabilities, and multi-second subprocess startup latency.',
    motivation:
      'Separate language understanding from deterministic pandas/NumPy finance tools behind an interoperable Model Context Protocol (MCP) server.',
    contribution: [
      'Built a standalone FastMCP stdio server exposing 4 typed deterministic tools (fetch_stock_data, calculate_returns, compute_comparison, plot_comparison) backed by yfinance, pandas, NumPy, and Matplotlib.',
      'Designed a 2-stage Planner + optional Critic extraction pipeline enforcing Pydantic AnalysisRequest schemas and deterministic calendar date resolution.',
      'Implemented a persistent asyncio lock-serialized MCPClient reusing one live server subprocess across requests (cutting measured setup overhead from 3.9s to 2.3ms).',
      'Authored a 98-test suite verifying planner extraction, numerical pipelines, error handling, and MCP contracts.',
    ],
    architectureSummary:
      'FastAPI orchestrator + Planner/Critic LLM + persistent stdio MCP client calling deterministic Python financial tools.',
    sampleTraceLabel: 'Sample trace: "Compare Apple and Microsoft over the last 6 months"',
    architectureSteps: [
      {
        id: 'planner',
        plainLabel: 'Understand companies & metric',
        techLabel: 'Planner Agent (LLM)',
        module: 'backend/planner.py',
        plainDetail: 'Reads the plain-English question and identifies company tickers and requested time period.',
        techDetail: 'Emits JSON matching AnalysisRequest with symbolic timeframe_pattern (e.g., last_6_months), never raw date arithmetic.',
        inputs: '"Compare Apple and Microsoft over the last 6 months"',
        outputs: 'tickers=["AAPL","MSFT"], timeframe="last_6_months"',
        failureNote: 'Ambiguous queries ("Compare some tech stocks") return needs_clarification=true without guessing.',
      },
      {
        id: 'critic',
        plainLabel: 'Verify schema & dates',
        techLabel: 'Pydantic + Optional Critic + date_utils',
        module: 'backend/schemas.py & critic.py & date_utils.py',
        plainDetail: 'Double-checks the extracted companies and turns "last 6 months" into exact calendar dates.',
        techDetail: 'Validates schema types, converts symbolic patterns deterministically in Python, and optionally runs a Critic check.',
        inputs: 'Raw planner JSON + user prompt',
        outputs: 'Validated AnalysisRequest(start_date, end_date)',
        failureNote: 'Invalid LLM JSON gracefully degrades to needs_clarification rather than crashing.',
      },
      {
        id: 'client',
        plainLabel: 'Reuse warm tool connection',
        techLabel: 'Persistent Lock-Serialized MCPClient',
        module: 'backend/orchestrator.py',
        plainDetail: 'Keeps the Python calculation server warm between questions so requests do not wait ~4 seconds to boot.',
        techDetail: 'Maintains persistent stdio MCP session under an asyncio lock, reducing measured setup overhead from 3.9s to 2.3ms.',
        inputs: 'Tool name + JSON arguments',
        outputs: 'Typed MCP call over stdio',
      },
      {
        id: 'tools',
        plainLabel: 'Calculate returns & chart',
        techLabel: 'FastMCP Deterministic Tools',
        module: 'backend/mcp_server.py & tools/analysis.py',
        plainDetail: 'Fetches historical prices and computes exact return, volatility, drawdown, and comparison charts in Python.',
        techDetail: 'Computes normalized_prices, cumulative_returns, annualized_volatility, and max_drawdown in pandas/NumPy.',
        inputs: 'Validated tickers & date bounds',
        outputs: 'Aligned return series, metrics, & PNG chart',
      },
    ],
    designDecisions: [
      {
        title: 'Why use deterministic numerical tools?',
        detail:
          'Language models approximate arithmetic poorly and hallucinate market numbers. Computing normalized prices, volatility, and drawdowns exclusively inside tested pandas/NumPy functions ensures identical inputs always yield exact, reproducible outputs.',
      },
      {
        title: 'What does MCP contribute?',
        detail:
          'Exposing the 4 finance functions through a standalone FastMCP server makes the exact same validated tool surface reusable by this FastAPI app, Claude Desktop, or any MCP-compatible host without rewriting backend logic.',
      },
      {
        title: 'How are invalid tool arguments handled?',
        detail:
          'Ticker syntax errors, missing date overlaps, and unrecognized timeframe phrases are caught via Pydantic validators and typed ToolError subclasses (InvalidTickerError, NoDataError) so users receive actionable feedback instead of stack traces.',
      },
      {
        title: 'Persistent stdio client reuse',
        detail:
          'Spawning a fresh Python MCP subprocess on every API call measured 3.9s of startup overhead. Reusing one lock-serialized session cut that specific setup latency to 2.3ms (99.94% reduction), independent of external yfinance network time.',
      },
    ],
    evaluation: {
      summary:
        'Benchmarked across 23 graded extraction prompts (eval_prompts.json, including deliberate clarification and mock-dictionary edge cases), persistent client timing tests, and 98 unit/integration tests.',
      metrics: [
        { label: 'Setup Latency Cut', value: '99.94%', note: '3.9s → 2.3ms tool-server reuse only' },
        { label: 'Field-Level Accuracy', value: '96.0%', note: 'Across 23 graded eval prompts' },
        { label: 'Automated Tests', value: '98', note: 'Planning, math, contracts, MCP' },
        { label: 'Deterministic Tools', value: '4', note: 'Exposed via FastMCP stdio' },
      ],
    },
    limitations: [
      'Offline mock mode uses a fixed dictionary of ~13 company names (case #23 in eval_prompts.json explicitly tests this boundary; live OpenAI/Anthropic keys handle arbitrary names).',
      'Supports the 4 typed comparison/return tools rather than arbitrary custom formulas.',
    ],
    improvements: [
      'Add fundamental valuation ratios and benchmark index comparison tools to FastMCP.',
    ],
    technologies: ['Python', 'Model Context Protocol', 'FastAPI', 'Pydantic', 'yfinance', 'pandas', 'NumPy', 'Matplotlib'],
    repoUrl: 'https://github.com/octorohan/financial-analyst-mcp',
  },
};

export const ARCHIVE_PROJECTS: ArchiveProject[] = [
  {
    id: 'geozoom',
    title: 'GeoZoom — Satellite Super-Resolution GAN',
    subtitle: 'Conditional GAN (Residual U-Net + PatchGAN) with NDVI spectral consistency and ONNX export.',
    category: 'Machine Learning',
    categories: ['Machine Learning', 'Data Science'],
    duration: 'Dec 2025',
    outcome: 'Paired Sentinel-2 → NAIP super-resolution evaluated on PSNR, SSIM, LPIPS, and NDVI RMSE.',
    technologies: ['PyTorch', 'Conditional GAN', 'ONNX', 'OpenCV'],
    repoUrl: 'https://github.com/octorohan/geozoom',
  },
  {
    id: 'legacysys',
    title: 'LegacySys — Mainframe COBOL & JCL RAG',
    subtitle: 'CodeBERT + FAISS HNSW semantic assistant for COBOL logic explanation and abend triage.',
    category: 'Generative AI',
    categories: ['Generative AI', 'Software Engineering'],
    duration: 'Dec 2025',
    outcome: 'Indexes COBOL/JCL workloads with CodeBERT and generates unified-diff patch suggestions.',
    technologies: ['Python', 'FAISS', 'CodeBERT', 'Gemini', 'Docker'],
    repoUrl: 'https://github.com/octorohan/legacysys',
  },
  {
    id: 'ecommerce-mmm',
    title: 'E-Commerce Marketing Mix Modeling',
    subtitle: 'General Championship (IIT Kharagpur) — Michaelis–Menten saturation MMM & LP budget optimizer.',
    category: 'Data Science',
    categories: ['Data Science', 'Machine Learning'],
    duration: 'Mar – Apr 2025',
    outcome: 'Modeled diminishing returns (mean R² = 0.82) with ~18% estimated marketing ROI lift via LP.',
    technologies: ['Python', 'Marketing Mix Modeling', 'Linear Programming', 'pandas'],
  },
  {
    id: 'sentiment-pipeline',
    title: 'Customer Sentiment & Insights Pipeline',
    subtitle: 'Kshitij AI Hackathon — fine-tuned DistilBERT classifier + Llama 3.3 70B batch synthesis.',
    category: 'Machine Learning',
    categories: ['Machine Learning', 'Generative AI'],
    duration: 'Jan – Feb 2025',
    outcome: 'Processed 5,000+ reviews with TensorFlow DistilBERT and 200-row LangChain/Groq batches.',
    technologies: ['TensorFlow', 'DistilBERT', 'NLTK', 'LangChain'],
  },
  {
    id: 'promolens',
    title: 'PromoLens — Screenplay Promo Discovery',
    subtitle: 'TPM-paced LLM pipeline extracting 20–60s continuous promo clips from timestamped screenplays.',
    category: 'Generative AI',
    categories: ['Generative AI', 'Software Engineering'],
    duration: 'Dec 2026',
    outcome: 'Validated across unit tests and 50-episode Groq processing with Retry-After pacing.',
    technologies: ['Python', 'Structured Outputs', 'LLM Evaluation'],
    repoUrl: 'https://github.com/octorohan/kuku_assignment',
  },
  {
    id: 'htl-biooil',
    title: 'HTL Bio-Oil Yield Prediction Framework',
    subtitle: 'Modular regression benchmark & SHAP explainability across 2,284 hydrothermal liquefaction samples.',
    category: 'Data Science',
    categories: ['Data Science', 'Machine Learning'],
    duration: 'Aug 2026',
    outcome: 'Tuned XGBoost reached Test R² = 0.8689 (MAE 4.2589) with full SHAP/PDP attribution.',
    technologies: ['Python', 'XGBoost', 'Scikit-learn', 'SHAP'],
    repoUrl: 'https://github.com/octorohan/HTL_BioOil_Prediction',
  },
  {
    id: 'perovskite-ml',
    title: 'Perovskite Photocatalysis ML Reproduction',
    subtitle: 'Domain-aware chemical imputation and SHAP ablation reproducing peer-reviewed CO₂ reduction results.',
    category: 'Data Science',
    categories: ['Data Science', 'Machine Learning'],
    duration: 'Jan 2026',
    outcome: 'Harmonized heterogeneous catalysis units and stabilized log1p target skew with physical rules.',
    technologies: ['Python', 'Scikit-learn', 'SHAP', 'pandas'],
    repoUrl: 'https://github.com/octorohan/perovskite_photocatalysis',
  },
  {
    id: 'echo',
    title: 'Echo — E2E Encrypted WebRTC Video Chat',
    subtitle: 'TypeScript monorepo with WebSocket signaling, Redis mood matching, and WebWorker checks.',
    category: 'Software Engineering',
    categories: ['Software Engineering'],
    duration: 'Jul 2026',
    outcome: 'DTLS-SRTP media and data-channel chat with zero persistent cookies or server frame inspection.',
    technologies: ['TypeScript', 'React', 'WebRTC', 'Redis'],
    repoUrl: 'https://github.com/octorohan/echo',
  },
  {
    id: 'quantstorm',
    title: 'QuantStorm — Realized Volatility Forecaster',
    subtitle: 'Windowed PyTorch LSTM time-series pipeline on 1-minute OHLC data with Plotly visualization.',
    category: 'Machine Learning',
    categories: ['Machine Learning', 'Data Science'],
    duration: 'Dec 2025',
    outcome: 'Leak-free windowed loader and baseline-compared volatility inference app.',
    technologies: ['PyTorch', 'Time Series', 'Plotly', 'Streamlit'],
    repoUrl: 'https://github.com/octorohan/Quantstorm',
  },
  {
    id: 'workflow-engine',
    title: 'Configurable Workflow State-Machine API',
    subtitle: '.NET 8 REST API for defining states, validated transitions, and instance history.',
    category: 'Software Engineering',
    categories: ['Software Engineering'],
    duration: 'Jul 2025',
    outcome: 'Enforces explicit state-machine transition rules across runtime workflow instances.',
    technologies: ['C#', '.NET 8', 'REST APIs'],
    repoUrl: 'https://github.com/octorohan/Configurable-Workflow-Engine',
  },
  {
    id: 'sql-langchain',
    title: 'SQL LangChain CLI Agent',
    subtitle: 'Natural-language-to-SQLite query agent built with LangChain and Gemini.',
    category: 'Generative AI',
    categories: ['Generative AI', 'Software Engineering'],
    duration: 'Mar 2026',
    outcome: 'Schema-grounded natural language querying over local SQLite tables.',
    technologies: ['Python', 'LangChain', 'SQLite'],
    repoUrl: 'https://github.com/octorohan/sql-langchain-event',
  },
];
