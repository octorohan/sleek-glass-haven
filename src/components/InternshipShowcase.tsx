import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Play, RotateCw } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CASE_STUDIES } from '@/data/portfolio';
import {
  ArchEdge,
  ArchNode,
  ArchTooltip,
  type InspectableNodeMeta,
  type NodeSemanticState,
} from './diagrams/ArchDiagramPrimitives';

gsap.registerPlugin(ScrollTrigger);

type CommandScenarioId = 'wave' | 'pick' | 'ambiguous';

interface ScenarioSpec {
  id: CommandScenarioId;
  prompt: string;
  branchLabel: string;
  outcome: string;
  activeNodes: string[];
  successNodes: string[];
  warningNodes: string[];
  edges: {
    fast: NodeSemanticState;
    planner: NodeSemanticState;
    clarify: NodeSemanticState;
    feedbackReturn: NodeSemanticState;
    downstream: NodeSemanticState;
  };
}

const SCENARIOS: Record<CommandScenarioId, ScenarioSpec> = {
  wave: {
    id: 'wave',
    prompt: '"Wave hello"',
    branchLabel: 'Simple command — direct fast path',
    outcome: 'Simple command recognised. Executing the gesture.',
    activeNodes: ['voice', 'understand', 'skills', 'router', 'direct'],
    successNodes: ['validate', 'ros2', 'feedback'],
    warningNodes: [],
    edges: {
      fast: 'active',
      planner: 'muted',
      clarify: 'muted',
      feedbackReturn: 'muted',
      downstream: 'success',
    },
  },
  pick: {
    id: 'pick',
    prompt: '"Pick up the red cube"',
    branchLabel: 'Manipulation command — AI planning + validation',
    outcome: 'Object identified. Motion plan validated.',
    activeNodes: ['voice', 'understand', 'skills', 'router', 'planner'],
    successNodes: ['validate', 'ros2', 'feedback'],
    warningNodes: [],
    edges: {
      fast: 'muted',
      planner: 'active',
      clarify: 'muted',
      feedbackReturn: 'muted',
      downstream: 'success',
    },
  },
  ambiguous: {
    id: 'ambiguous',
    prompt: '"Pick it up"',
    branchLabel: 'Missing object context — Clarification branch',
    outcome: 'Which object should I pick up?',
    activeNodes: ['voice', 'understand', 'skills', 'router'],
    successNodes: [],
    warningNodes: ['clarify'],
    edges: {
      fast: 'muted',
      planner: 'muted',
      clarify: 'warning',
      feedbackReturn: 'warning',
      downstream: 'muted',
    },
  },
};

const NODE_META: Record<string, InspectableNodeMeta> = {
  voice: {
    id: 'voice',
    label: 'Spoken instruction',
    description: 'Captures natural speech or typed requests without fixed templates.',
    techTag: 'Whisper STT / CLI',
  },
  understand: {
    id: 'understand',
    label: 'Understand intent',
    description: 'Resolves references like "it" using multi-turn conversation memory.',
    techTag: 'PronounResolver + DialogueContext',
  },
  skills: {
    id: 'skills',
    label: 'Retrieve skills',
    description: 'Scores all six robot abilities across 44 everyday command variations.',
    techTag: 'Hybrid FAISS (0.7) + BM25 (0.3)',
  },
  router: {
    id: 'router',
    label: 'Confidence decision',
    description: 'Sends safe gestures straight through, complex tasks to AI planning, and unclear phrasing to clarification.',
    techTag: 'ConfidenceRouter thresholds',
  },
  direct: {
    id: 'direct',
    label: 'Direct execution',
    description: 'Skips heavy LLM reasoning for simple gestures with high retrieval certainty.',
    techTag: 'Fast Path (<50ms decision)',
  },
  planner: {
    id: 'planner',
    label: 'AI planning',
    description: 'Breaks object manipulation into structured steps grounded in visible scene objects.',
    techTag: 'Qwen 2.5 3B (Ollama) + Gemini fallback',
  },
  clarify: {
    id: 'clarify',
    label: 'Ask clarification',
    description: 'Stops and asks a short follow-up question instead of guessing when details are missing.',
    techTag: 'PendingDialogueManager',
  },
  validate: {
    id: 'validate',
    label: 'Validate action',
    description: 'Checks object existence, target zone, and gripper state before allowing robot motion.',
    techTag: 'PlanValidator (8 failure guards)',
  },
  ros2: {
    id: 'ros2',
    label: 'ROS 2 / Gazebo',
    description: 'Plans joint angles with inverse kinematics and drives the simulated 6-DOF arm.',
    techTag: 'ROS 2 Humble · robarm_sim',
  },
  feedback: {
    id: 'feedback',
    label: 'Motion feedback',
    description: 'Reports action completion aloud and updates conversation memory cleanly.',
    techTag: 'World state + TTS feedback',
  },
};

const InternshipShowcase: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const roleHeaderRef = useRef<HTMLDivElement>(null);
  const mediaPanelRef = useRef<HTMLDivElement>(null);
  const archSvgRef = useRef<SVGSVGElement>(null);
  const study = CASE_STUDIES.intent2motion;

  const [viewMode, setViewMode] = useState<'architecture' | 'video'>('architecture');
  const [playEmbed, setPlayEmbed] = useState(false);
  const [posterError, setPosterError] = useState(false);

  const [scenario, setScenario] = useState<CommandScenarioId>('pick');
  const [clarifiedObject, setClarifiedObject] = useState<string | null>(null);
  const [inspectedId, setInspectedId] = useState<string>('router');
  const [packetStep, setPacketStep] = useState<number>(1);
  const [isVisible, setIsVisible] = useState(false);

  // Scene 03: Coordinated GSAP section entrance
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const obs = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.18 }
    );
    obs.observe(section);

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      return () => obs.disconnect();
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 78%',
          once: true,
        },
        defaults: { ease: 'power3.out' },
      });

      tl.from('[data-intern-eyebrow]', { y: 12, opacity: 0, duration: 0.4 })
        .from('[data-intern-role]', { yPercent: 100, duration: 0.6 }, '-=0.25')
        .from('[data-intern-meta]', { y: 14, opacity: 0, duration: 0.45, stagger: 0.07 }, '-=0.35')
        .from(
          mediaPanelRef.current,
          { clipPath: 'inset(0 0 8% 0 round 12px)', y: 20, opacity: 0, duration: 0.65 },
          '-=0.5'
        )
        .from('[data-intern-stat]', { y: 14, opacity: 0, duration: 0.45, stagger: 0.08 }, '-=0.4');
    }, section);

    return () => {
      obs.disconnect();
      ctx.revert();
    };
  }, []);

  // Animate edge drawing cleanly when switching to "How it works"
  useEffect(() => {
    if (viewMode !== 'architecture' || !archSvgRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const paths = archSvgRef.current.querySelectorAll<SVGPathElement>('[data-arch-edge="true"]');
    const ctx = gsap.context(() => {
      paths.forEach((p) => {
        const len = typeof p.getTotalLength === 'function' ? p.getTotalLength() : 120;
        gsap.fromTo(
          p,
          { strokeDasharray: len, strokeDashoffset: len },
          { strokeDashoffset: 0, duration: 0.65, ease: 'power2.out', clearProps: 'strokeDasharray,strokeDashoffset' }
        );
      });
    }, archSvgRef);

    return () => ctx.revert();
  }, [viewMode]);

  // Subtle travelling packet pulse along active route when visible
  useEffect(() => {
    if (viewMode !== 'architecture' || !isVisible) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPacketStep(1);
      return;
    }

    let t = 0;
    const interval = window.setInterval(() => {
      if (document.hidden) return;
      t = (t + 0.03) % 1;
      setPacketStep(t);
    }, 35);

    return () => window.clearInterval(interval);
  }, [viewMode, isVisible, scenario, clarifiedObject]);

  // Active route resolution (handles clarification recovery cleanly!)
  const resolvedView = useMemo(() => {
    if (scenario === 'ambiguous' && clarifiedObject) {
      return {
        ...SCENARIOS.pick,
        branchLabel: `Clarified (${clarifiedObject}) → routed to AI planning`,
        outcome: `Context updated to "${clarifiedObject}". Plan validated in ROS 2.`,
      };
    }
    return SCENARIOS[scenario];
  }, [scenario, clarifiedObject]);

  const nodeState = (id: string): NodeSemanticState => {
    if (resolvedView.warningNodes.includes(id)) return 'warning';
    if (resolvedView.successNodes.includes(id)) return 'success';
    if (resolvedView.activeNodes.includes(id)) return 'active';
    return 'muted';
  };

  // Packet coord along the currently active branch
  const packetCoord = useMemo(() => {
    const t = packetStep;
    const midY =
      resolvedView.edges.fast !== 'muted'
        ? 44
        : resolvedView.edges.clarify !== 'muted'
        ? 228
        : 136;

    // Trunk stage: 158 -> 276 -> 276.. (simplified visual path across main stations)
    if (t < 0.35) {
      const u = t / 0.35;
      return { x: 64 + u * 165, y: 136 };
    }
    if (resolvedView.edges.clarify !== 'muted') {
      // Go down to Ask Clarification & back up slightly toward intent
      if (t < 0.72) {
        const u = (t - 0.35) / 0.37;
        return { x: 245 + u * 85, y: 136 + u * (228 - 136) };
      }
      const u = (t - 0.72) / 0.28;
      return { x: 330 - u * 165, y: 228 - u * 70 };
    }
    if (t < 0.68) {
      const u = (t - 0.35) / 0.33;
      return { x: 245 + u * 120, y: 136 + u * (midY - 136) };
    }
    const u = (t - 0.68) / 0.32;
    return { x: 365 + u * 185, y: midY + u * (136 - midY) };
  }, [packetStep, resolvedView]);

  return (
    <section
      id="experience"
      ref={sectionRef}
      aria-labelledby="internship-heading"
      className="py-12 sm:py-16 hairline-rule"
    >
      <div className="editorial-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column (~42% -> 5 cols): Role, Credentials & Plain Impact */}
          <div ref={roleHeaderRef} className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <div
                data-intern-eyebrow
                className="flex flex-wrap items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-primary"
              >
                <span>Professional Experience</span>
              </div>

              <div className="overflow-hidden">
                <h2
                  id="internship-heading"
                  data-intern-role
                  className="text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-foreground"
                >
                  AI &amp; Robotics Intern
                </h2>
              </div>

              <div data-intern-meta className="space-y-1 text-sm text-muted-foreground">
                <p className="font-medium text-foreground">
                  ChengshiLiHe Inc. · Shenzhen, China
                </p>
                <p className="font-mono text-xs">
                  May 2026 – July 2026 · Project: Intent2Motion
                </p>
                <p className="text-xs text-muted-foreground pt-0.5">
                  Research supervision involving the University of Oulu, Finland.
                </p>
              </div>
            </div>

            {/* Subtle Shenzhen <-> Oulu collaboration connector */}
            <div
              data-intern-meta
              className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-lg border border-border bg-secondary/70 text-xs text-muted-foreground"
            >
              <span className="inline-flex items-center gap-1.5 font-medium text-foreground/90">
                <span className="w-1.5 h-1.5 rounded-full bg-primary" aria-hidden="true" />
                Shenzhen, China
              </span>
              <span className="text-muted-foreground/60" aria-hidden="true">
                ───
              </span>
              <span>Oulu Research Supervision</span>
            </div>

            {/* Plain-English Value Story */}
            <div data-intern-meta className="space-y-2.5">
              <p className="text-lg sm:text-xl font-medium text-foreground leading-snug">
                I built a system that lets people control a robotic arm using everyday language.
              </p>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                Simple commands act immediately. Complex manipulation routes through an AI planner
                and safety validator, while ambiguous phrases trigger clarification first.
              </p>
            </div>

            {/* Concise Verified Evidence */}
            <div className="grid grid-cols-3 gap-4 pt-3 pb-2 border-y border-border">
              <div data-intern-stat>
                <p className="text-xl sm:text-2xl font-semibold text-foreground tabular-nums">6</p>
                <p className="text-xs font-medium text-foreground/90">robotic skills</p>
                <p className="text-[11px] text-muted-foreground">Actions the arm performs</p>
              </div>
              <div data-intern-stat>
                <p className="text-xl sm:text-2xl font-semibold text-foreground tabular-nums">44</p>
                <p className="text-xs font-medium text-foreground/90">command variants</p>
                <p className="text-[11px] text-muted-foreground">Ways people phrase tasks</p>
              </div>
              <div data-intern-stat>
                <p className="text-xl sm:text-2xl font-semibold text-foreground tabular-nums">8</p>
                <p className="text-xs font-medium text-foreground/90">failure modes</p>
                <p className="text-[11px] text-muted-foreground">Errors handled safely</p>
              </div>
            </div>

            {/* Direct Actions */}
            <div data-intern-meta className="flex flex-wrap items-center gap-x-5 gap-y-2.5 pt-1 text-sm">
              <a
                href={study.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1.5 font-medium text-primary hover:underline underline-offset-4"
              >
                Watch demo
                <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
              </a>

              <Link
                to="/work/intent2motion"
                onClick={() => sessionStorage.setItem('homeScrollY', String(window.scrollY))}
                className="group inline-flex items-center gap-1.5 font-medium text-foreground hover:text-primary transition-colors"
              >
                Explore the engineering
                <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
              </Link>

              <a
                href={study.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
              >
                GitHub
                <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Right Column (~58% -> 7 cols): Real Footage OR Interactive Branching Architecture */}
          <div ref={mediaPanelRef} className="lg:col-span-7 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div
                className="inline-flex rounded-lg border border-border bg-secondary/70 p-1"
                role="tablist"
                aria-label="Internship showcase view"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'architecture'}
                  onClick={() => {
                    setPlayEmbed(false);
                    setViewMode('architecture');
                  }}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    viewMode === 'architecture'
                      ? 'bg-card text-foreground shadow-sm border border-border'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  How it works
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'video'}
                  onClick={() => setViewMode('video')}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    viewMode === 'video'
                      ? 'bg-card text-foreground shadow-sm border border-border'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Watch it work
                </button>
              </div>

              <span className="font-mono text-[11px] text-muted-foreground">
                {viewMode === 'video'
                  ? 'Recorded ROS 2 + Gazebo simulation'
                  : 'Try commands or click nodes to inspect'}
              </span>
            </div>

            {viewMode === 'video' ? (
              <div className="rounded-xl border border-border stage-surface overflow-hidden">
                <div className="relative aspect-video bg-background">
                  {playEmbed ? (
                    <iframe
                      className="w-full h-full"
                      src="https://www.youtube-nocookie.com/embed/Nq-7zlZv7U4?autoplay=1&rel=0"
                      title="Intent2Motion ROS 2 and Gazebo robotic manipulation demo"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPlayEmbed(true)}
                      className="group relative w-full h-full block text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {!posterError ? (
                        <img
                          src="https://i.ytimg.com/vi/Nq-7zlZv7U4/hqdefault.jpg"
                          alt="Intent2Motion robotic arm operating inside Gazebo simulation"
                          width={480}
                          height={360}
                          loading="lazy"
                          onError={() => setPosterError(true)}
                          className="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-[1.01] transition-all duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-secondary/40 p-6 text-center">
                          <p className="font-mono text-xs text-primary mb-1">
                            Intent2Motion · Gazebo Demo
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Natural-language 6-DOF robotic arm execution in ROS 2 &amp; Gazebo
                          </p>
                        </div>
                      )}

                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/15" />

                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-primary text-primary-foreground shadow-lg group-hover:scale-105 transition-transform">
                          <Play className="w-6 h-6 fill-current ml-0.5" aria-hidden="true" />
                        </span>
                      </div>

                      <div className="absolute bottom-3.5 left-4 right-4 flex flex-wrap items-end justify-between gap-2 text-white">
                        <div>
                          <p className="font-mono text-[11px] uppercase tracking-wider text-white/80">
                            Actual Internship Footage
                          </p>
                          <p className="text-sm sm:text-base font-medium">
                            Voice command → Plan validation → Gazebo robot execution
                          </p>
                        </div>
                        <span className="font-mono text-xs px-2.5 py-1 rounded bg-black/60 border border-white/15">
                          Play video
                        </span>
                      </div>
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-t border-border text-xs text-muted-foreground bg-secondary/35">
                  <span>
                    Actual ROS 2 Humble &amp; Gazebo simulation built during summer 2026 in Shenzhen.
                  </span>
                  <button
                    type="button"
                    onClick={() => setViewMode('architecture')}
                    className="font-medium text-primary hover:underline underline-offset-4"
                  >
                    Inspect routing architecture →
                  </button>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-border stage-surface p-4 sm:p-5 space-y-3.5">
                {/* Three Verified Routing Scenarios */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Example spoken commands">
                    {(['wave', 'pick', 'ambiguous'] as CommandScenarioId[]).map((id) => {
                      const active = scenario === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => {
                            setScenario(id);
                            setClarifiedObject(null);
                            setInspectedId(id === 'wave' ? 'direct' : id === 'pick' ? 'planner' : 'clarify');
                          }}
                          className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                            active
                              ? 'border-primary bg-primary/12 text-foreground'
                              : 'border-border bg-background/70 text-muted-foreground hover:text-foreground'
                          }`}
                        >
                          {SCENARIOS[id].prompt}
                        </button>
                      );
                    })}
                  </div>

                  <span className="font-mono text-[10px] text-muted-foreground">
                    {resolvedView.branchLabel}
                  </span>
                </div>

                {/* Connected Branching SVG Architecture (replaces 6-card grid) */}
                <div className="relative w-full overflow-x-auto">
                  <svg
                    ref={archSvgRef}
                    viewBox="0 0 660 264"
                    className="w-full h-auto"
                    role="img"
                    aria-label="Intent2Motion confidence-based routing diagram showing Fast Path, AI Planning, and Clarification branches connecting to ROS 2 validation and execution"
                  >
                    {/* Main Spine Edges */}
                    <ArchEdge d="M 88 54 L 88 112" state="active" />
                    <ArchEdge d="M 88 160 L 88 188" state="active" />
                    <ArchEdge d="M 164 212 C 192 212, 192 136, 212 136" state="active" />

                    {/* Three Decision Branches from Confidence Decision (x=316, y=136) */}
                    {/* A. Fast Direct Path */}
                    <ArchEdge
                      d="M 316 122 C 338 122, 336 44, 362 44"
                      state={resolvedView.edges.fast}
                    />
                    <ArchEdge
                      d="M 480 44 C 498 44, 498 122, 514 122"
                      state={resolvedView.edges.fast === 'active' ? 'success' : 'muted'}
                    />

                    {/* B. AI Planning Path */}
                    <ArchEdge d="M 316 136 L 362 136" state={resolvedView.edges.planner} />
                    <ArchEdge
                      d="M 480 136 L 514 136"
                      state={resolvedView.edges.planner === 'active' ? 'success' : 'muted'}
                    />

                    {/* C. Clarification Path & Return Loop to Intent Understanding */}
                    <ArchEdge
                      d="M 264 160 C 264 195, 290 226, 362 226"
                      state={resolvedView.edges.clarify}
                      dashed
                    />
                    <ArchEdge
                      d="M 362 238 C 280 258, 175 256, 138 160"
                      state={resolvedView.edges.feedbackReturn}
                      dashed
                    />

                    {/* Downstream Execution */}
                    <ArchEdge d="M 581 160 L 581 196" state={resolvedView.edges.downstream} />

                    {/* Nodes */}
                    <ArchNode
                      id="voice"
                      x={10}
                      y={12}
                      w={158}
                      h={44}
                      label="Spoken input"
                      sublabel={SCENARIOS[scenario].prompt}
                      icon="voice"
                      state={nodeState('voice')}
                      selected={inspectedId === 'voice'}
                      onInspect={setInspectedId}
                    />
                    <ArchNode
                      id="understand"
                      x={10}
                      y={112}
                      w={154}
                      h={48}
                      label="Understand intent"
                      sublabel={clarifiedObject ? clarifiedObject : 'Resolve context'}
                      icon="text"
                      state={nodeState('understand')}
                      selected={inspectedId === 'understand'}
                      onInspect={setInspectedId}
                    />
                    <ArchNode
                      id="skills"
                      x={10}
                      y={188}
                      w={154}
                      h={48}
                      label="Retrieve skills"
                      sublabel="6 skills · 44 phrases"
                      icon="search"
                      state={nodeState('skills')}
                      selected={inspectedId === 'skills'}
                      onInspect={setInspectedId}
                    />
                    <ArchNode
                      id="router"
                      x={212}
                      y={112}
                      w={104}
                      h={48}
                      label="Confidence"
                      sublabel="3-way router"
                      icon="decision"
                      state={nodeState('router')}
                      selected={inspectedId === 'router'}
                      onInspect={setInspectedId}
                    />

                    {/* Three Branches */}
                    <ArchNode
                      id="direct"
                      x={362}
                      y={20}
                      w={118}
                      h={48}
                      label="Direct path"
                      sublabel="Fast gesture"
                      icon="gateway"
                      state={nodeState('direct')}
                      selected={inspectedId === 'direct'}
                      onInspect={setInspectedId}
                    />
                    <ArchNode
                      id="planner"
                      x={362}
                      y={112}
                      w={118}
                      h={48}
                      label="AI planning"
                      sublabel="Steps & target"
                      icon="neural"
                      state={nodeState('planner')}
                      selected={inspectedId === 'planner'}
                      onInspect={setInspectedId}
                    />
                    <ArchNode
                      id="clarify"
                      x={362}
                      y={202}
                      w={118}
                      h={48}
                      label="Clarification"
                      sublabel="Ask what object"
                      icon="user"
                      state={nodeState('clarify')}
                      selected={inspectedId === 'clarify'}
                      onInspect={setInspectedId}
                    />

                    {/* Validate & Execute Stack */}
                    <ArchNode
                      id="validate"
                      x={514}
                      y={112}
                      w={134}
                      h={48}
                      label="Validate safety"
                      sublabel="8 error guards"
                      icon="verify"
                      state={nodeState('validate')}
                      selected={inspectedId === 'validate'}
                      onInspect={setInspectedId}
                    />
                    <ArchNode
                      id="ros2"
                      x={514}
                      y={196}
                      w={134}
                      h={48}
                      label="ROS 2 / Gazebo"
                      sublabel="Move robot arm"
                      icon="robot"
                      state={nodeState('ros2')}
                      selected={inspectedId === 'ros2'}
                      onInspect={setInspectedId}
                    />

                    {/* Travelling Signal Pulse */}
                    <g transform={`translate(${packetCoord.x}, ${packetCoord.y})`}>
                      <circle
                        r="7"
                        fill={
                          resolvedView.edges.clarify !== 'muted' ? '#F59E0B' : 'var(--accent-color)'
                        }
                        fillOpacity="0.22"
                      />
                      <circle
                        r="3.5"
                        fill={
                          resolvedView.edges.clarify !== 'muted' ? '#F59E0B' : 'var(--accent-color)'
                        }
                      />
                    </g>
                  </svg>
                </div>

                {/* Clarification Follow-Up Prompt (only active on ambiguous branch without clarification yet) */}
                {scenario === 'ambiguous' && !clarifiedObject && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs">
                    <span className="font-medium text-foreground">
                      Which object should I pick up?
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setClarifiedObject('red cube');
                          setInspectedId('planner');
                        }}
                        className="px-2.5 py-1 rounded bg-background border border-border text-foreground hover:border-primary/60 transition-colors"
                      >
                        &ldquo;The red cube&rdquo;
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setClarifiedObject('blue block');
                          setInspectedId('planner');
                        }}
                        className="px-2.5 py-1 rounded bg-background border border-border text-foreground hover:border-primary/60 transition-colors"
                      >
                        &ldquo;The blue block&rdquo;
                      </button>
                    </div>
                  </div>
                )}

                {/* Outcome & Inspectable Node Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="inline-flex items-center gap-2 font-medium text-foreground" aria-live="polite">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        scenario === 'ambiguous' && !clarifiedObject
                          ? 'bg-amber-500'
                          : 'bg-emerald-500'
                      }`}
                    />
                    <span>{resolvedView.outcome}</span>
                  </div>

                  {clarifiedObject && (
                    <button
                      type="button"
                      onClick={() => {
                        setClarifiedObject(null);
                        setInspectedId('clarify');
                      }}
                      className="inline-flex items-center gap-1 font-mono text-[11px] text-primary hover:underline"
                    >
                      <RotateCw className="w-3 h-3" aria-hidden="true" />
                      Reset prompt
                    </button>
                  )}
                </div>

                <ArchTooltip node={NODE_META[inspectedId] ?? NODE_META.router} />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default InternshipShowcase;
