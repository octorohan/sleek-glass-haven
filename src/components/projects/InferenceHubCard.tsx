import React, { useEffect, useState } from 'react';
import { RotateCw, ServerCrash, ShieldCheck } from 'lucide-react';
import {
  ArchEdge,
  ArchNode,
  ArchTooltip,
  type InspectableNodeMeta,
} from '../diagrams/ArchDiagramPrimitives';
import { ProjectCardShell } from './ProjectCardShell';

type PriorityMode = 'fastest' | 'cheapest' | 'balanced';

const INFERENCE_META: Record<string, InspectableNodeMeta> = {
  user: {
    id: 'user',
    label: 'User request',
    description: 'Receives an application chat request formatted for standard OpenAI endpoints.',
    techTag: 'POST /v1/chat/completions',
  },
  gateway: {
    id: 'gateway',
    label: 'Gateway router',
    description: 'Scores request complexity, enforces shared rate limits, and routes across tiers.',
    techTag: '2 FastAPI replicas · 6 signals',
  },
  cache: {
    id: 'cache',
    label: 'Shared Redis',
    description: 'Coordinates token-bucket rate limits and response caching across API replicas.',
    techTag: 'Redis Lua + response cache',
  },
  fast: {
    id: 'fast',
    label: 'Fast server',
    description: 'Serves lightweight queries quickly with low inference cost when healthy.',
    techTag: 'Tier 1 small-1 / small-2',
  },
  local: {
    id: 'local',
    label: 'Local server',
    description: 'Self-hosted fallback tier that steps in automatically during provider failures.',
    techTag: 'Tier 2 Ollama-class backend',
  },
  advanced: {
    id: 'advanced',
    label: 'Advanced model',
    description: 'Handled by balanced/quality profiles for deep reasoning or fallback redundancy.',
    techTag: 'Tier 3 frontier backend',
  },
  reply: {
    id: 'reply',
    label: 'Completed answer',
    description: 'Delivers the response safely inside an 8s deadline with 3-attempt bounded retries.',
    techTag: '5-failure circuit breaker',
  },
};

const STAGE_CAPTIONS = [
  'Stage 1/7 · User request arrives at gateway',
  'Stage 2/7 · Gateway checks Redis & server health',
  'Stage 3/7 · Preferred fast route active',
  'Stage 4/7 · Fast server goes unavailable',
  'Stage 5/7 · Gateway automatically selects backup server',
  'Stage 6/7 · Request completes through backup route',
  'Stage 7/7 · Request completed through a backup server.',
];

export interface StackedProjectCardProps {
  storyProgress: number; // 0..1 continuous scroll progress inside this project chapter
  isActive: boolean;
  isCovered: boolean;
  reducedMotion?: boolean;
  cardRef?: React.Ref<HTMLElement>;
  zIndex?: number;
}

export const InferenceHubCard: React.FC<StackedProjectCardProps> = ({
  storyProgress,
  isActive,
  isCovered,
  reducedMotion = false,
  cardRef,
  zIndex,
}) => {
  const [manualOverride, setManualOverride] = useState(false);
  const [manualFail, setManualFail] = useState(true);
  const [priority, setPriority] = useState<PriorityMode>('fastest');
  const [replayStage, setReplayStage] = useState<number | null>(null);
  const [inspected, setInspected] = useState<string>('gateway');

  // Map scroll progress (0..1) into 7 meaningful engineering stages (1..7)
  const scrollStage = Math.min(7, Math.max(1, Math.floor(storyProgress * 7) + 1));
  const effectiveStage = manualOverride
    ? 7
    : replayStage !== null
    ? replayStage
    : reducedMotion
    ? 7
    : scrollStage;

  // Replay animation runner (completely isolated from scroll)
  useEffect(() => {
    if (replayStage === null) return;
    if (replayStage >= 7) {
      const doneT = window.setTimeout(() => setReplayStage(null), 900);
      return () => window.clearTimeout(doneT);
    }
    const nextT = window.setTimeout(() => {
      setReplayStage((s) => (s !== null ? s + 1 : null));
    }, 430);
    return () => window.clearTimeout(nextT);
  }, [replayStage]);

  const primaryTier: 'fast' | 'local' | 'advanced' =
    priority === 'fastest' ? 'fast' : priority === 'cheapest' ? 'local' : 'advanced';

  // Determines outage + backup state from either scroll stage (4..7) or manual simulation
  const isFailed = manualOverride ? manualFail : effectiveStage >= 4;
  const activeBackup: 'fast' | 'local' | 'advanced' =
    primaryTier === 'fast' ? 'local' : primaryTier === 'local' ? 'fast' : 'local';

  const currentServer = isFailed ? activeBackup : primaryTier;
  const responseDelivered = manualOverride ? true : effectiveStage >= 6;

  // Pulse position matching stage
  const packetCoord = (() => {
    if (!manualOverride && replayStage === null) {
      if (effectiveStage === 1) return { x: 150, y: 120 };
      if (effectiveStage === 2) return { x: 242, y: 120 };
      if (effectiveStage === 3) return { x: 350, y: primaryTier === 'fast' ? 54 : primaryTier === 'local' ? 120 : 184 };
      if (effectiveStage === 4) return { x: 280, y: 120 };
      if (effectiveStage === 5) return { x: 355, y: currentServer === 'fast' ? 54 : 120 };
      return { x: 525, y: 120 };
    }
    return responseDelivered ? { x: 525, y: 120 } : { x: 242, y: 120 };
  })();

  const handleToggleFailure = () => {
    setManualOverride(true);
    setReplayStage(null);
    setManualFail((prev) => {
      const next = !prev;
      setInspected(next ? activeBackup : primaryTier);
      return next;
    });
  };

  const handlePriority = (p: PriorityMode) => {
    setPriority(p);
    setManualOverride(true);
    setManualFail(false);
    setReplayStage(null);
    setInspected('gateway');
  };

  const handleReplay = () => {
    setManualOverride(false);
    setManualFail(true);
    setPriority('fastest');
    setInspected('gateway');
    setReplayStage(1);
  };

  return (
    <ProjectCardShell
      projectNum="01"
      anchorId="inferencehub"
      slug="inferencehub"
      shortTitle="InferenceHub"
      category="AI Infrastructure"
      question="What happens when an AI provider stops responding?"
      explanation="I built a gateway that automatically reroutes requests when an AI server fails."
      achievement="165 automated tests · 8 failure modes recovered seamlessly"
      technologies={['FastAPI', 'Redis', 'Nginx', 'Docker']}
      isActive={isActive}
      isCovered={isCovered}
      cardRef={cardRef}
      zIndex={zIndex}
    >
      <div className="space-y-2">
        {/* Controls Row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleToggleFailure}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors active:scale-[0.98] ${
                isFailed
                  ? 'border-primary/45 bg-primary/12 text-primary hover:bg-primary/20'
                  : 'border-red-500/35 bg-red-500/12 text-red-700 dark:text-red-300 hover:bg-red-500/20'
              }`}
            >
              {isFailed ? (
                <>
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Restore server</span>
                </>
              ) : (
                <>
                  <ServerCrash className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Take a server offline</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium border border-border bg-secondary/40 text-muted-foreground hover:text-foreground transition-colors"
            >
              <RotateCw className="w-3 h-3" aria-hidden="true" />
              <span>Replay</span>
            </button>
          </div>

          {/* Priority Pill Switch */}
          <div className="inline-flex rounded-md border border-border bg-secondary/50 p-0.5 text-[11px]" role="group" aria-label="Routing priority">
            {(
              [
                { id: 'fastest', label: 'Fastest' },
                { id: 'cheapest', label: 'Lowest cost' },
                { id: 'balanced', label: 'Balanced' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handlePriority(opt.id)}
                className={`px-2 py-0.5 rounded font-medium transition-colors ${
                  priority === opt.id
                    ? 'bg-card text-foreground shadow-sm border border-border/80'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Network Topology SVG */}
        <div className="rounded-xl border border-border bg-secondary/25 p-2 sm:p-2.5">
          <div className="flex items-center justify-between gap-2 pb-1 text-[10.5px] font-mono text-muted-foreground">
            <span>
              {manualOverride
                ? `Manual simulation · Priority: ${priority}`
                : STAGE_CAPTIONS[effectiveStage - 1]}
            </span>
            <span>Interactive simulation</span>
          </div>

          <svg
            viewBox="0 0 610 246"
            className="w-full max-h-[186px] xl:max-h-[202px] h-auto"
            role="img"
            aria-label="InferenceHub network diagram showing automatic server failover and backup completion"
          >
            {/* Entrance & Cache */}
            <ArchEdge d="M 124 120 L 180 120" state={effectiveStage >= 1 ? 'active' : 'idle'} />
            <ArchEdge d="M 242 150 L 242 182" state={effectiveStage === 2 ? 'active' : 'muted'} dashed />

            {/* Server 1: Fast */}
            <ArchEdge
              d="M 304 110 C 334 110, 340 48, 370 48"
              state={
                isFailed && primaryTier === 'fast'
                  ? 'error'
                  : currentServer === 'fast' && effectiveStage >= 3
                  ? 'active'
                  : 'muted'
              }
              dashed={isFailed && primaryTier === 'fast'}
            />
            <ArchEdge
              d="M 500 48 C 516 48, 518 110, 534 110"
              state={currentServer === 'fast' && responseDelivered ? 'success' : 'muted'}
            />

            {/* Server 2: Local */}
            <ArchEdge
              d="M 304 120 L 370 120"
              state={
                isFailed && primaryTier === 'local'
                  ? 'error'
                  : currentServer === 'local' && effectiveStage >= 3
                  ? 'active'
                  : 'muted'
              }
              dashed={isFailed && primaryTier === 'local'}
            />
            <ArchEdge
              d="M 500 120 L 534 120"
              state={currentServer === 'local' && responseDelivered ? 'success' : 'muted'}
            />

            {/* Server 3: Advanced */}
            <ArchEdge
              d="M 304 130 C 334 130, 340 192, 370 192"
              state={
                isFailed && primaryTier === 'advanced'
                  ? 'error'
                  : currentServer === 'advanced' && effectiveStage >= 3
                  ? 'active'
                  : 'muted'
              }
              dashed={isFailed && primaryTier === 'advanced'}
            />
            <ArchEdge
              d="M 500 192 C 516 192, 518 130, 534 130"
              state={currentServer === 'advanced' && responseDelivered ? 'success' : 'muted'}
            />

            {/* Nodes */}
            <ArchNode
              id="user"
              x={8}
              y={94}
              w={116}
              h={52}
              label="User request"
              sublabel='"Summarise notes"'
              icon="user"
              state={effectiveStage >= 1 ? 'active' : 'idle'}
              selected={inspected === 'user'}
              onInspect={setInspected}
            />

            <ArchNode
              id="gateway"
              x={180}
              y={92}
              w={124}
              h={56}
              label="Gateway"
              sublabel={isFailed ? 'Rerouting...' : effectiveStage >= 2 ? 'Evaluating' : 'Ready'}
              icon="gateway"
              state={isFailed ? 'warning' : effectiveStage >= 2 ? 'active' : 'idle'}
              selected={inspected === 'gateway'}
              onInspect={setInspected}
            />

            <ArchNode
              id="cache"
              x={180}
              y={182}
              w={124}
              h={50}
              label="Redis cache"
              sublabel="Shared state"
              icon="cache"
              state={effectiveStage === 2 ? 'active' : 'idle'}
              selected={inspected === 'cache'}
              onInspect={setInspected}
            />

            <ArchNode
              id="fast"
              x={370}
              y={22}
              w={130}
              h={52}
              label="Fast server"
              sublabel={
                isFailed && primaryTier === 'fast'
                  ? 'Unavailable'
                  : currentServer === 'fast'
                  ? isFailed
                    ? 'Backup active'
                    : 'Primary route'
                  : 'Standby'
              }
              icon="server"
              state={
                isFailed && primaryTier === 'fast'
                  ? 'error'
                  : currentServer === 'fast' && responseDelivered
                  ? 'success'
                  : currentServer === 'fast' && effectiveStage >= 3
                  ? 'active'
                  : 'idle'
              }
              selected={inspected === 'fast'}
              onInspect={setInspected}
            />

            <ArchNode
              id="local"
              x={370}
              y={94}
              w={130}
              h={52}
              label="Local server"
              sublabel={
                isFailed && primaryTier === 'local'
                  ? 'Unavailable'
                  : currentServer === 'local'
                  ? isFailed
                    ? 'Backup active'
                    : 'Primary route'
                  : 'Standby'
              }
              icon="server"
              state={
                isFailed && primaryTier === 'local'
                  ? 'error'
                  : currentServer === 'local' && responseDelivered
                  ? 'success'
                  : currentServer === 'local' && effectiveStage >= 3
                  ? 'active'
                  : 'idle'
              }
              selected={inspected === 'local'}
              onInspect={setInspected}
            />

            <ArchNode
              id="advanced"
              x={370}
              y={166}
              w={130}
              h={52}
              label="Advanced model"
              sublabel={
                isFailed && primaryTier === 'advanced'
                  ? 'Unavailable'
                  : currentServer === 'advanced'
                  ? 'Primary route'
                  : 'Deep tasks'
              }
              icon="server"
              state={
                isFailed && primaryTier === 'advanced'
                  ? 'error'
                  : currentServer === 'advanced' && responseDelivered
                  ? 'success'
                  : currentServer === 'advanced' && effectiveStage >= 3
                  ? 'active'
                  : 'muted'
              }
              selected={inspected === 'advanced'}
              onInspect={setInspected}
            />

            <ArchNode
              id="reply"
              x={534}
              y={94}
              w={68}
              h={52}
              label="Done"
              sublabel={responseDelivered ? '200 OK' : 'Waiting'}
              icon="check"
              state={responseDelivered ? 'success' : 'idle'}
              selected={inspected === 'reply'}
              onInspect={setInspected}
            />

            {/* Travelling Request Pulse */}
            {!reducedMotion && (
              <g
                transform={`translate(${packetCoord.x}, ${packetCoord.y})`}
                style={{ transition: 'transform 360ms ease' }}
              >
                <circle r="7" fill="var(--accent-color)" fillOpacity="0.22" />
                <circle r="3.6" fill="var(--accent-color)" />
              </g>
            )}
          </svg>
        </div>

        {/* Highlighted Final Outcome + Node Inspection */}
        <div
          className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
            effectiveStage >= 7 || manualOverride
              ? 'border-primary/35 bg-primary/8 text-foreground'
              : 'border-border bg-secondary/35 text-muted-foreground'
          }`}
          aria-live="polite"
        >
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${
              isFailed ? 'bg-amber-500' : 'bg-emerald-500'
            }`}
            aria-hidden="true"
          />
          <span>
            {isFailed && responseDelivered
              ? 'Request completed through a backup server.'
              : isFailed
              ? 'Primary server unavailable — failing over to healthy backup...'
              : `Request completed cleanly through ${primaryTier} server.`}
          </span>
        </div>

        <ArchTooltip
          node={INFERENCE_META[inspected] ?? INFERENCE_META.gateway}
          className="py-1.5 px-2.5 text-[11px]"
        />
      </div>
    </ProjectCardShell>
  );
};
