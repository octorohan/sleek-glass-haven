import React, { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Move, RotateCcw } from 'lucide-react';
import type { ArmStage, CubeLocation, RobotArmSceneCommand } from './RobotArm3D';

const LazyRobotArm3D = React.lazy(() => import('./RobotArm3D'));
const LazyRobotArm2DFallback = React.lazy(() => import('./RobotArmSimulation'));

const TABLE_PRESET_SPOTS = [
  { x: 0.48, z: 0.56, label: 'Center-right' },
  { x: 0.08, z: 0.66, label: 'Front-left' },
  { x: 0.88, z: 0.46, label: 'Far-right' },
];

class WebGLErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function detectWebGLSupport(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

const RobotArmPlaceholder: React.FC = () => (
  <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-center px-4">
    <div className="w-8 h-8 rounded-full border-2 border-primary/30 border-t-primary animate-spin" />
    <span className="font-mono text-[11px] text-muted-foreground">
      Initializing 3D workspace...
    </span>
  </div>
);

const RobotArmExperience: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  const [isVisible, setIsVisible] = useState(true);
  const [use3D, setUse3D] = useState(false);
  const [readyToMount3D, setReadyToMount3D] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const [cubeLocation, setCubeLocation] = useState<CubeLocation>('table');
  const [cubeTablePos, setCubeTablePos] = useState<{ x: number; z: number }>(TABLE_PRESET_SPOTS[0]);
  const [spotIndex, setSpotIndex] = useState(0);

  const [stage, setStage] = useState<ArmStage>('idle');
  const [statusText, setStatusText] = useState('Ready for a command');
  const [activePrompt, setActivePrompt] = useState<string | null>(null);
  const [pendingCommand, setPendingCommand] = useState<RobotArmSceneCommand | null>(null);

  const cmdIdRef = useRef(0);
  const autoDemoPhaseRef = useRef<'not_started' | 'step1_pick' | 'step2_place' | 'done' | 'cancelled'>(
    'not_started'
  );
  const autoTimerRef = useRef<number | null>(null);

  // Detect WebGL, reduced-motion, and viewport size (lightweight 2D arm on small phones & reduced-motion)
  useEffect(() => {
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mobileMq = window.matchMedia('(max-width: 767px)');

    const evaluateMode = () => {
      const isReduced = motionMq.matches;
      const isMobileView = mobileMq.matches;
      setReducedMotion(isReduced);
      if (isReduced) {
        autoDemoPhaseRef.current = 'cancelled';
      }
      setUse3D(!isReduced && !isMobileView && detectWebGLSupport());
    };

    evaluateMode();

    let idleHandle: number | null = null;
    let fallbackTimer: number | null = null;
    const winWithIdle = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof winWithIdle.requestIdleCallback === 'function') {
      idleHandle = winWithIdle.requestIdleCallback(() => setReadyToMount3D(true), {
        timeout: 400,
      });
    } else {
      fallbackTimer = window.setTimeout(() => setReadyToMount3D(true), 120);
    }

    motionMq.addEventListener('change', evaluateMode);
    mobileMq.addEventListener('change', evaluateMode);

    return () => {
      if (idleHandle !== null && typeof winWithIdle.cancelIdleCallback === 'function') {
        winWithIdle.cancelIdleCallback(idleHandle);
      }
      if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer);
      }
      motionMq.removeEventListener('change', evaluateMode);
      mobileMq.removeEventListener('change', evaluateMode);
    };
  }, []);

  // Track section visibility so 3D pauses completely when scrolled out of view
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const clearAutoDemo = useCallback(() => {
    if (autoTimerRef.current !== null) {
      window.clearTimeout(autoTimerRef.current);
      autoTimerRef.current = null;
    }
    if (autoDemoPhaseRef.current !== 'done') {
      autoDemoPhaseRef.current = 'cancelled';
    }
  }, []);

  const issueCommand = useCallback(
    (type: RobotArmSceneCommand['type'], promptLabel: string, isAuto = false) => {
      if (!isAuto) {
        clearAutoDemo();
      }
      cmdIdRef.current += 1;
      setActivePrompt(promptLabel);
      setPendingCommand({ id: cmdIdRef.current, type });
    },
    [clearAutoDemo]
  );

  // Automatic first-impression sequence once visible & 3D ready (interruptible anytime)
  useEffect(() => {
    if (!use3D || !readyToMount3D || !isVisible || reducedMotion) return;
    if (autoDemoPhaseRef.current !== 'not_started') return;

    autoTimerRef.current = window.setTimeout(() => {
      if (autoDemoPhaseRef.current !== 'not_started') return;
      autoDemoPhaseRef.current = 'step1_pick';
      issueCommand('pick', '"Pick up the red cube."', true);
    }, 650);

    return () => {
      if (autoTimerRef.current !== null) {
        window.clearTimeout(autoTimerRef.current);
      }
    };
  }, [use3D, readyToMount3D, isVisible, reducedMotion, issueCommand]);

  const handleCommandComplete = useCallback(
    (_cmdId: number, doneStatus: string) => {
      if (autoDemoPhaseRef.current === 'step1_pick') {
        autoTimerRef.current = window.setTimeout(() => {
          if (autoDemoPhaseRef.current !== 'step1_pick') return;
          autoDemoPhaseRef.current = 'step2_place';
          issueCommand('place', '"Place it on the shelf."', true);
        }, 420);
        return;
      }

      if (autoDemoPhaseRef.current === 'step2_place') {
        autoDemoPhaseRef.current = 'done';
        setStage('idle');
        setActivePrompt(null);
        setStatusText('Cube placed successfully · Try a command below');
        return;
      }

      setStage('idle');
      setActivePrompt(null);
      setStatusText(doneStatus);
    },
    [issueCommand]
  );

  const handleStageChange = useCallback((nextStage: ArmStage, nextStatus: string) => {
    setStage(nextStage);
    setStatusText(nextStatus);
  }, []);

  const handleMoveCubePreset = () => {
    clearAutoDemo();
    const nextIdx = (spotIndex + 1) % TABLE_PRESET_SPOTS.length;
    setSpotIndex(nextIdx);
    const nextSpot = TABLE_PRESET_SPOTS[nextIdx];
    setCubeTablePos({ x: nextSpot.x, z: nextSpot.z });
    if (cubeLocation !== 'table') {
      issueCommand('reset', 'Reset workspace');
      setCubeLocation('table');
    }
    setStage('idle');
    setStatusText('Cube moved on table — ready to pick up');
  };

  const handleReset = () => {
    clearAutoDemo();
    setSpotIndex(0);
    setCubeTablePos(TABLE_PRESET_SPOTS[0]);
    setCubeLocation('table');
    issueCommand('reset', 'Reset workspace');
  };

  // Fallback for reduced motion or browsers without WebGL
  if (readyToMount3D && !use3D) {
    return (
      <div ref={containerRef} className="w-full">
        <Suspense fallback={<RobotArmPlaceholder />}>
          <LazyRobotArm2DFallback />
        </Suspense>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="w-full rounded-xl border border-border bg-card/90 overflow-hidden shadow-sm"
    >
      {/* Top Studio Header */}
      <div className="flex items-center justify-between gap-2 px-3.5 sm:px-4 py-2 border-b border-border bg-secondary/35">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="w-2 h-2 rounded-full bg-primary shrink-0"
            aria-hidden="true"
          />
          <span className="font-mono text-[11px] text-foreground/90 truncate">
            Intent2Motion · Interactive simulation
          </span>
        </div>

        <Link
          to="/work/intent2motion"
          onClick={() => sessionStorage.setItem('homeScrollY', String(window.scrollY))}
          className="inline-flex items-center gap-1 font-mono text-[11px] text-primary hover:underline underline-offset-4 whitespace-nowrap shrink-0"
        >
          How it works
          <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
        </Link>
      </div>

      {/* 3D Viewport */}
      <div className="relative h-[220px] sm:h-[300px] lg:h-[320px] bg-gradient-to-b from-background/60 to-secondary/30">
        {readyToMount3D ? (
          <WebGLErrorBoundary
            fallback={
              <Suspense fallback={<RobotArmPlaceholder />}>
                <LazyRobotArm2DFallback />
              </Suspense>
            }
          >
            <Suspense fallback={<RobotArmPlaceholder />}>
              <LazyRobotArm3D
                cubeLocation={cubeLocation}
                cubeTablePos={cubeTablePos}
                pendingCommand={pendingCommand}
                onStageChange={handleStageChange}
                onCubeLocationChange={setCubeLocation}
                onCubeTablePosChange={(pos) => setCubeTablePos(pos)}
                onCommandComplete={handleCommandComplete}
                onUserInteract={clearAutoDemo}
                isVisible={isVisible}
              />
            </Suspense>
          </WebGLErrorBoundary>
        ) : (
          <RobotArmPlaceholder />
        )}

        {/* Active spoken-command speech badge */}
        {activePrompt && (
          <div className="pointer-events-none absolute top-3 left-3 max-w-[85%] rounded-md border border-primary/35 bg-background/90 px-2.5 py-1 text-xs font-medium text-foreground shadow-sm">
            {activePrompt}
          </div>
        )}

        {/* Minimal 3-stage pipeline indicator: Understand -> Plan -> Execute */}
        <div
          className="pointer-events-none absolute top-3 right-3 hidden sm:flex items-center gap-1 rounded-md border border-border bg-background/85 px-2.5 py-1 font-mono text-[11px]"
          aria-label="Execution stage"
        >
          {(['understand', 'plan', 'execute'] as const).map((s, idx) => {
            const active = stage === s;
            return (
              <React.Fragment key={s}>
                {idx > 0 && <span className="text-muted-foreground/50">→</span>}
                <span
                  className={
                    active
                      ? 'text-primary font-medium'
                      : 'text-muted-foreground'
                  }
                >
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </span>
              </React.Fragment>
            );
          })}
        </div>

        {/* Bottom feedback & subtle scene hint */}
        <div className="pointer-events-none absolute bottom-2.5 inset-x-3 flex items-center justify-between gap-2 text-[11px]">
          <span
            className="rounded-md border border-border bg-background/88 px-2.5 py-1 font-medium text-foreground truncate"
            aria-live="polite"
          >
            {statusText}
          </span>
          <span className="hidden sm:inline rounded-md bg-background/75 px-2 py-1 font-mono text-[10px] text-muted-foreground">
            Drag cube · Drag space to rotate
          </span>
        </div>
      </div>

      {/* Compact Command Controls */}
      <div className="px-3.5 py-3 border-t border-border bg-card space-y-2.5">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Robot commands">
          <button
            type="button"
            onClick={() => issueCommand('pick', '"Pick up the red cube."')}
            disabled={cubeLocation === 'held'}
            className="inline-flex items-center px-3 py-1.5 rounded-md text-xs font-medium border border-primary/40 bg-primary/10 text-primary hover:bg-primary/20 disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
          >
            Pick up the cube
          </button>

          {cubeLocation !== 'shelf' && (
            <button
              type="button"
              onClick={() => issueCommand('place', '"Place it on the shelf."')}
              className="inline-flex items-center px-3 py-1.5 rounded-md text-xs font-medium border border-border bg-secondary/60 text-foreground hover:border-primary/40 hover:text-primary transition-colors"
            >
              Place it on the shelf
            </button>
          )}

          {cubeLocation !== 'table' && (
            <button
              type="button"
              onClick={() => issueCommand('return', '"Return the cube to the table."')}
              className="inline-flex items-center px-3 py-1.5 rounded-md text-xs font-medium border border-border bg-secondary/60 text-foreground hover:border-primary/40 hover:text-primary transition-colors"
            >
              Return to table
            </button>
          )}

          <button
            type="button"
            onClick={() => issueCommand('wave', '"Wave hello."')}
            className="inline-flex items-center px-3 py-1.5 rounded-md text-xs font-medium border border-border bg-secondary/60 text-foreground hover:border-primary/40 hover:text-primary transition-colors"
          >
            Wave hello
          </button>

          {cubeLocation === 'table' && (
            <button
              type="button"
              onClick={handleMoveCubePreset}
              title="Reposition cube on table"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium border border-border bg-background text-muted-foreground hover:text-foreground hover:border-primary/40 transition-colors"
            >
              <Move className="w-3 h-3" aria-hidden="true" />
              <span>Move cube</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset scene"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium border border-border bg-background text-muted-foreground hover:text-foreground hover:border-primary/40 transition-colors ml-auto"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-muted-foreground">
          <span>Browser 3D kinematics demo — original runs in ROS 2 &amp; Gazebo</span>
          <a
            href="https://youtu.be/Nq-7zlZv7U4"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-foreground/90 hover:text-primary transition-colors"
          >
            Watch actual Gazebo demo
            <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
};

export default RobotArmExperience;
