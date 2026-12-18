import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, RotateCcw } from 'lucide-react';
import { SITE_CONFIG } from '@/data/portfolio';
import { cn } from '@/lib/utils';

type CubeState = 'table' | 'gripper' | 'shelf';

interface Pose {
  shoulder: number; // degrees from vertical up (- left, + right)
  elbow: number; // degrees relative to upper arm
  wrist: number; // degrees relative to forearm
  jawGap: number; // half-gap px (4 = closed on cube, 14 = open)
}

const POSES = {
  home: { shoulder: -8, elbow: 52, wrist: 42, jawGap: 13 },
  aboveTable: { shoulder: -44, elbow: 42, wrist: 74, jawGap: 14 },
  atTable: { shoulder: -54, elbow: 62, wrist: 72, jawGap: 14 },
  atTableGrabbed: { shoulder: -54, elbow: 62, wrist: 72, jawGap: 6 },
  lift: { shoulder: -18, elbow: 48, wrist: 50, jawGap: 6 },
  aboveShelf: { shoulder: 26, elbow: 24, wrist: 46, jawGap: 6 },
  atShelf: { shoulder: 36, elbow: 38, wrist: 40, jawGap: 6 },
  atShelfReleased: { shoulder: 36, elbow: 38, wrist: 40, jawGap: 14 },
  waveCenter: { shoulder: 10, elbow: 28, wrist: 12, jawGap: 13 },
  waveLeft: { shoulder: 6, elbow: 24, wrist: -16, jawGap: 13 },
  waveRight: { shoulder: 14, elbow: 32, wrist: 28, jawGap: 13 },
} satisfies Record<string, Pose>;

// Studio SVG geometry (viewBox 0 0 600 420)
const BASE_X = 280;
const BASE_Y = 330;
const COL_H = 54;
const SHOULDER_X = BASE_X;
const SHOULDER_Y = BASE_Y - COL_H; // 276
const L2 = 104; // upper arm (URDF 0.15m scaled)
const L3 = 86; // forearm (URDF 0.12m scaled)
const L4 = 52; // wrist + flange (URDF 0.10m+0.08m scaled)

const TABLE_X = 128;
const TABLE_Y = 342;
const SHELF_X = 456;
const SHELF_Y = 236;
const CUBE_SIZE = 24;

function degToRad(deg: number) {
  return (deg * Math.PI) / 180;
}

function forwardKinematics(pose: Pose) {
  // Angle 0 points straight up (0, -1); positive rotates clockwise toward right
  const a1 = degToRad(pose.shoulder);
  const elbowX = SHOULDER_X + L2 * Math.sin(a1);
  const elbowY = SHOULDER_Y - L2 * Math.cos(a1);

  const a2 = degToRad(pose.shoulder + pose.elbow);
  const wristX = elbowX + L3 * Math.sin(a2);
  const wristY = elbowY - L3 * Math.cos(a2);

  const a3 = degToRad(pose.shoulder + pose.elbow + pose.wrist);
  const tipX = wristX + L4 * Math.sin(a3);
  const tipY = wristY - L4 * Math.cos(a3);

  return { elbowX, elbowY, wristX, wristY, tipX, tipY, a1, a2, a3 };
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function easeInOut(t: number) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

interface Keyframe {
  pose: Pose;
  durationMs: number;
  cubeState?: CubeState;
  status?: string;
}

const RobotArmSimulation: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [pose, setPose] = useState<Pose>(POSES.home);
  const [cubeState, setCubeState] = useState<CubeState>('table');
  const [statusLine, setStatusLine] = useState<string>('Ready');
  const [clarification, setClarification] = useState<string | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [activeCommand, setActiveCommand] = useState<string | null>(null);
  const [trajectoryPoints, setTrajectoryPoints] = useState<string>('');

  const poseRef = useRef<Pose>(POSES.home);
  const rafRef = useRef<number | null>(null);
  const cancelledRef = useRef(false);
  const isVisibleRef = useRef(true);
  const isTabHiddenRef = useRef(false);

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const stopAnimation = useCallback(() => {
    cancelledRef.current = true;
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setIsAnimating(false);
  }, []);

  useEffect(() => {
    const onVis = () => {
      isTabHiddenRef.current = document.hidden;
    };
    document.addEventListener('visibilitychange', onVis);

    const el = containerRef.current;
    let observer: IntersectionObserver | null = null;
    if (el && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        ([entry]) => {
          isVisibleRef.current = entry.isIntersecting;
        },
        { threshold: 0.05 }
      );
      observer.observe(el);
    }

    return () => {
      document.removeEventListener('visibilitychange', onVis);
      observer?.disconnect();
      stopAnimation();
    };
  }, [stopAnimation]);

  const runSequence = useCallback(
    (commandLabel: string, keyframes: Keyframe[]) => {
      stopAnimation();
      setClarification(null);
      setActiveCommand(commandLabel);

      // Compute clean trajectory preview from keyframes
      const pts = [poseRef.current, ...keyframes.map((k) => k.pose)]
        .map((p) => {
          const fk = forwardKinematics(p);
          return `${fk.tipX.toFixed(1)},${fk.tipY.toFixed(1)}`;
        })
        .join(' ');
      setTrajectoryPoints(pts);

      if (prefersReducedMotion) {
        const last = keyframes[keyframes.length - 1];
        poseRef.current = last.pose;
        setPose(last.pose);
        if (last.cubeState) setCubeState(last.cubeState);
        if (last.status) setStatusLine(last.status);
        setIsAnimating(false);
        return;
      }

      cancelledRef.current = false;
      setIsAnimating(true);

      let stepIdx = 0;
      let startPose = { ...poseRef.current };
      let stepElapsed = 0;
      let lastTime = performance.now();

      if (keyframes[0]?.status) setStatusLine(keyframes[0].status);

      const tick = (now: number) => {
        if (cancelledRef.current) return;
        const dt = now - lastTime;
        lastTime = now;

        // Pause frame advancement if hidden or offscreen
        if (isVisibleRef.current && !isTabHiddenRef.current) {
          stepElapsed += Math.min(dt, 50);
        }

        const current = keyframes[stepIdx];
        if (!current) {
          setIsAnimating(false);
          setTrajectoryPoints('');
          return;
        }

        const progress = Math.min(1, stepElapsed / current.durationMs);
        const eased = easeInOut(progress);

        const nextPose: Pose = {
          shoulder: lerp(startPose.shoulder, current.pose.shoulder, eased),
          elbow: lerp(startPose.elbow, current.pose.elbow, eased),
          wrist: lerp(startPose.wrist, current.pose.wrist, eased),
          jawGap: lerp(startPose.jawGap, current.pose.jawGap, eased),
        };

        poseRef.current = nextPose;
        setPose(nextPose);

        if (progress >= 1) {
          if (current.cubeState) setCubeState(current.cubeState);
          stepIdx += 1;
          stepElapsed = 0;
          startPose = { ...current.pose };
          if (keyframes[stepIdx]?.status) {
            setStatusLine(keyframes[stepIdx].status!);
          }
        }

        if (stepIdx < keyframes.length) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          setIsAnimating(false);
          setTrajectoryPoints('');
        }
      };

      rafRef.current = requestAnimationFrame(tick);
    },
    [prefersReducedMotion, stopAnimation]
  );

  const handlePick = () => {
    if (cubeState === 'gripper') {
      setClarification('Already holding the red cube — select "Place it on the shelf".');
      return;
    }
    if (cubeState === 'shelf') {
      // Gently reset to table then pick, or prompt reset
      setClarification('Cube is already on the shelf — press Reset to pick again.');
      return;
    }
    runSequence('pick', [
      { pose: POSES.aboveTable, durationMs: 520, status: 'Intent: pick(red_cube) → Approaching' },
      { pose: POSES.atTable, durationMs: 380, status: 'Aligning parallel gripper' },
      {
        pose: POSES.atTableGrabbed,
        durationMs: 260,
        cubeState: 'gripper',
        status: 'Gripper closed · Object attached',
      },
      { pose: POSES.lift, durationMs: 480, status: 'Holding red cube · Ready' },
    ]);
  };

  const handlePlace = () => {
    if (cubeState === 'shelf') {
      setClarification('The red cube is already placed on the shelf.');
      return;
    }
    if (cubeState === 'table') {
      setClarification('Gripper is empty — pick up the red cube before placing it.');
      setStatusLine('Validation guard: holding_object == null');
      return;
    }
    runSequence('place', [
      { pose: POSES.aboveShelf, durationMs: 560, status: 'Intent: place(shelf) → Moving to region' },
      { pose: POSES.atShelf, durationMs: 360, status: 'Lowering onto shelf target' },
      {
        pose: POSES.atShelfReleased,
        durationMs: 250,
        cubeState: 'shelf',
        status: 'Gripper opened · Placed on shelf',
      },
      { pose: POSES.home, durationMs: 500, status: 'Returned to home pose' },
    ]);
  };

  const handleWave = () => {
    const keepGap = cubeState === 'gripper' ? 6 : 13;
    const wCenter = { ...POSES.waveCenter, jawGap: keepGap };
    const wLeft = { ...POSES.waveLeft, jawGap: keepGap };
    const wRight = { ...POSES.waveRight, jawGap: keepGap };
    runSequence('wave', [
      { pose: wCenter, durationMs: 360, status: 'Fast path: wave(3x) · Direct execution' },
      { pose: wLeft, durationMs: 240 },
      { pose: wRight, durationMs: 260 },
      { pose: wLeft, durationMs: 240 },
      { pose: wRight, durationMs: 260 },
      { pose: POSES.home, durationMs: 380, status: 'Wave complete · Idle' },
    ]);
  };

  const handleReset = () => {
    stopAnimation();
    setClarification(null);
    setActiveCommand(null);
    setTrajectoryPoints('');
    setCubeState('table');
    setStatusLine('Ready for a command');
    poseRef.current = POSES.home;
    setPose(POSES.home);
  };

  const fk = forwardKinematics(pose);
  const gripperAngleDeg = pose.shoulder + pose.elbow + pose.wrist;

  // Determine cube coordinates cleanly
  let cubeX = TABLE_X - CUBE_SIZE / 2;
  let cubeY = TABLE_Y - CUBE_SIZE;
  let cubeRotate = 0;

  if (cubeState === 'gripper') {
    const gripOffset = 14;
    const cx = fk.tipX + gripOffset * Math.sin(fk.a3);
    const cy = fk.tipY - gripOffset * Math.cos(fk.a3);
    cubeX = cx - CUBE_SIZE / 2;
    cubeY = cy - CUBE_SIZE / 2;
    cubeRotate = gripperAngleDeg;
  } else if (cubeState === 'shelf') {
    cubeX = SHELF_X - CUBE_SIZE / 2;
    cubeY = SHELF_Y - CUBE_SIZE;
  }

  return (
    <div ref={containerRef} className="space-y-3">
      {/* Studio Technical Viewport */}
      <div className="relative rounded-2xl border border-border bg-card overflow-hidden" data-diagram="true">
        {/* Top Minimal Telemetry Strip */}
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-border text-[11px] font-mono text-muted-foreground">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className={cn(
                'h-1.5 w-1.5 rounded-full flex-shrink-0',
                isAnimating ? 'bg-primary' : 'bg-emerald-500'
              )}
              aria-hidden="true"
            />
            <span className="truncate text-foreground/90">{statusLine}</span>
          </div>
          <span className="hidden sm:inline text-muted-foreground flex-shrink-0">
            {cubeState === 'gripper'
              ? 'Holding the cube'
              : cubeState === 'shelf'
              ? 'Cube on shelf'
              : 'Cube on table'}
          </span>
        </div>

        {/* SVG Scene */}
        <div className="relative aspect-[16/11] w-full">
          <svg
            viewBox="0 0 600 410"
            className="w-full h-full block select-none"
            role="img"
            aria-label="Interactive simulation of a 6-axis articulated robotic arm picking up and placing a red cube onto a shelf"
          >
            <defs>
              <radialGradient id="studio-glow" cx="50%" cy="42%" r="55%">
                <stop offset="0%" stopColor="var(--accent-color)" stopOpacity="0.11" />
                <stop offset="100%" stopColor="var(--accent-color)" stopOpacity="0" />
              </radialGradient>
              <pattern id="tech-grid" width="32" height="32" patternUnits="userSpaceOnUse">
                <path
                  d="M 32 0 L 0 0 0 32"
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity="0.05"
                  strokeWidth="1"
                />
              </pattern>
            </defs>

            {/* Studio Lighting & Subtle Technical Grid */}
            <rect width="600" height="410" fill="url(#tech-grid)" className="text-foreground" />
            <rect width="600" height="410" fill="url(#studio-glow)" />

            {/* Ground Plane */}
            <line
              x1="44"
              y1="358"
              x2="556"
              y2="358"
              stroke="var(--border-color)"
              strokeWidth="1.5"
            />

            {/* Grounding Shadows */}
            <ellipse cx={BASE_X} cy="358" rx="64" ry="7" fill="black" fillOpacity="0.28" />
            <ellipse cx={TABLE_X} cy="358" rx="44" ry="6" fill="black" fillOpacity="0.24" />

            {/* Table Pedestal (Pick Region) */}
            <g>
              <rect
                x={TABLE_X - 38}
                y={TABLE_Y}
                width="76"
                height="16"
                rx="3"
                fill="var(--bg-subtle)"
                stroke="var(--border-color)"
              />
              <text
                x={TABLE_X}
                y={TABLE_Y + 34}
                textAnchor="middle"
                className="fill-muted-foreground font-mono text-[10px]"
              >
                TABLE
              </text>
            </g>

            {/* Target Shelf (Place Region) */}
            <g>
              <rect
                x={SHELF_X - 52}
                y={SHELF_Y}
                width="104"
                height="12"
                rx="3"
                fill="var(--bg-subtle)"
                stroke="var(--border-color)"
              />
              <line
                x1={SHELF_X + 36}
                y1={SHELF_Y + 12}
                x2={SHELF_X + 36}
                y2="358"
                stroke="var(--border-color)"
                strokeWidth="3"
              />
              <rect
                x={SHELF_X - 18}
                y={SHELF_Y - 2}
                width="36"
                height="2"
                fill="var(--accent-color)"
                fillOpacity="0.55"
              />
              <text
                x={SHELF_X}
                y={SHELF_Y + 28}
                textAnchor="middle"
                className="fill-muted-foreground font-mono text-[10px]"
              >
                SHELF
              </text>
            </g>

            {/* Cyan Planned Trajectory Preview */}
            {trajectoryPoints && (
              <polyline
                points={trajectoryPoints}
                fill="none"
                stroke="var(--accent-color)"
                strokeWidth="1.5"
                strokeDasharray="5 5"
                strokeOpacity="0.7"
              />
            )}

            {/* Robot Base & Vertical Column (URDF base_link + link1) */}
            <g>
              <rect
                x={BASE_X - 38}
                y={BASE_Y}
                width="76"
                height="28"
                rx="5"
                fill="#1F242D"
                stroke="rgba(255,255,255,0.14)"
              />
              <rect
                x={BASE_X - 18}
                y={SHOULDER_Y}
                width="36"
                height={COL_H}
                rx="4"
                fill="#272D38"
                stroke="rgba(255,255,255,0.14)"
              />
            </g>

            {/* Upper Arm (URDF link2) */}
            <g transform={`translate(${SHOULDER_X}, ${SHOULDER_Y}) rotate(${pose.shoulder})`}>
              <rect
                x="-11"
                y={-L2}
                width="22"
                height={L2}
                rx="6"
                fill="#2E3644"
                stroke="rgba(255,255,255,0.16)"
              />
              <line x1="0" y1="-16" x2="0" y2={-L2 + 16} stroke="var(--accent-color)" strokeOpacity="0.35" strokeWidth="1.5" />
            </g>

            {/* Forearm (URDF link3) */}
            <g
              transform={`translate(${fk.elbowX}, ${fk.elbowY}) rotate(${
                pose.shoulder + pose.elbow
              })`}
            >
              <rect
                x="-9"
                y={-L3}
                width="18"
                height={L3}
                rx="5"
                fill="#353E4E"
                stroke="rgba(255,255,255,0.16)"
              />
            </g>

            {/* Wrist Assembly (URDF link4 + link5 subtle orange-amber collar + link6 flange) */}
            <g
              transform={`translate(${fk.wristX}, ${fk.wristY}) rotate(${gripperAngleDeg})`}
            >
              <rect
                x="-7"
                y={-L4}
                width="14"
                height={L4}
                rx="4"
                fill="#2A313D"
                stroke="rgba(255,255,255,0.16)"
              />
              {/* Subtle mechanical collar nod to URDF wrist */}
              <rect x="-7" y={-L4 + 12} width="14" height="8" fill="#D97706" fillOpacity="0.8" />
              {/* Parallel Gripper Base + Jaws */}
              <rect
                x="-16"
                y={-L4 - 5}
                width="32"
                height="6"
                rx="2"
                fill="#475569"
              />
              <rect
                x={-pose.jawGap - 4}
                y={-L4 - 22}
                width="4"
                height="18"
                rx="1.5"
                fill="#CBD5E1"
              />
              <rect
                x={pose.jawGap}
                y={-L4 - 22}
                width="4"
                height="18"
                rx="1.5"
                fill="#CBD5E1"
              />
            </g>

            {/* Machined Joint Circles */}
            {[
              { x: SHOULDER_X, y: SHOULDER_Y, r: 13 },
              { x: fk.elbowX, y: fk.elbowY, r: 11 },
              { x: fk.wristX, y: fk.wristY, r: 8.5 },
            ].map((j, i) => (
              <g key={i}>
                <circle
                  cx={j.x}
                  cy={j.y}
                  r={j.r}
                  fill="#181C24"
                  stroke="rgba(255,255,255,0.28)"
                  strokeWidth="1.5"
                />
                <circle cx={j.x} cy={j.y} r={j.r * 0.4} fill="var(--accent-color)" />
              </g>
            ))}

            {/* Red Cube */}
            <g
              transform={`translate(${cubeX + CUBE_SIZE / 2}, ${
                cubeY + CUBE_SIZE / 2
              }) rotate(${cubeRotate})`}
            >
              <rect
                x={-CUBE_SIZE / 2}
                y={-CUBE_SIZE / 2}
                width={CUBE_SIZE}
                height={CUBE_SIZE}
                rx="3"
                fill="#DC2626"
                stroke="#FCA5A5"
                strokeOpacity="0.45"
                strokeWidth="1"
              />
              <rect
                x={-CUBE_SIZE / 2 + 3}
                y={-CUBE_SIZE / 2 + 3}
                width={CUBE_SIZE - 6}
                height="4"
                rx="1"
                fill="white"
                fillOpacity="0.2"
              />
            </g>
          </svg>

          {/* Inline Clarification Banner for Invalid Sequence */}
          {clarification && (
            <div
              role="status"
              className="absolute bottom-3 left-3 right-3 rounded-lg border border-primary/40 bg-background/95 backdrop-blur-sm px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs"
            >
              <span className="text-foreground">{clarification}</span>
              {cubeState === 'table' && (
                <button
                  type="button"
                  onClick={handlePick}
                  className="font-mono text-primary hover:underline font-medium"
                >
                  Pick red cube now →
                </button>
              )}
            </div>
          )}
        </div>

        {/* Three Compact Selectable Commands + Reset */}
        <div className="p-3 border-t border-border bg-surface-subtle/50 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePick}
              disabled={isAnimating}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50',
                activeCommand === 'pick'
                  ? 'border-primary bg-primary/15 text-foreground'
                  : 'border-border bg-card text-foreground hover:border-primary/50'
              )}
            >
              &ldquo;Pick up the red cube&rdquo;
            </button>

            <button
              type="button"
              onClick={handlePlace}
              disabled={isAnimating}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50',
                activeCommand === 'place'
                  ? 'border-primary bg-primary/15 text-foreground'
                  : 'border-border bg-card text-foreground hover:border-primary/50'
              )}
            >
              &ldquo;Place it on the shelf&rdquo;
            </button>

            <button
              type="button"
              onClick={handleWave}
              disabled={isAnimating}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50',
                activeCommand === 'wave'
                  ? 'border-primary bg-primary/15 text-foreground'
                  : 'border-border bg-card text-foreground hover:border-primary/50'
              )}
            >
              &ldquo;Wave hello&rdquo;
            </button>
          </div>

          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset robotic arm simulation"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs text-muted-foreground hover:text-foreground border border-transparent hover:border-border transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Caption & Actual Gazebo Video Link */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground px-0.5">
        <span className="font-mono">Intent2Motion · Interactive simulation</span>
        <a
          href={SITE_CONFIG.internshipVideoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-foreground hover:text-primary transition-colors font-medium"
        >
          Watch actual Gazebo demo
          <ArrowUpRight className="h-3.5 w-3.5 text-primary" />
        </a>
      </div>
    </div>
  );
};

export default RobotArmSimulation;
