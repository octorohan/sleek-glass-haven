import React from 'react';

export type NodeSemanticState = 'idle' | 'active' | 'success' | 'warning' | 'error' | 'muted';

export interface InspectableNodeMeta {
  id: string;
  label: string;
  description: string;
  techTag?: string;
}

export type ArchIconType =
  | 'user'
  | 'gateway'
  | 'server'
  | 'cache'
  | 'doc'
  | 'search'
  | 'verify'
  | 'check'
  | 'text'
  | 'tokens'
  | 'neural'
  | 'chart'
  | 'tool'
  | 'voice'
  | 'robot'
  | 'decision';

export function getStateStroke(state: NodeSemanticState): string {
  switch (state) {
    case 'active':
      return 'var(--accent-color)';
    case 'success':
      return '#10B981';
    case 'warning':
      return '#F59E0B';
    case 'error':
      return '#EF4444';
    case 'muted':
      return 'var(--diagram-line)';
    default:
      return 'var(--border-color)';
  }
}

export function renderArchIconSvg(icon: ArchIconType, x: number, y: number, color: string) {
  switch (icon) {
    case 'voice':
      return (
        <g transform={`translate(${x}, ${y})`} stroke={color} strokeWidth="1.5" fill="none" strokeLinecap="round">
          <rect x="4" y="1" width="4" height="7" rx="2" />
          <path d="M2 6a4 4 0 0 0 8 0M6 10v2.5" />
        </g>
      );
    case 'robot':
      return (
        <g transform={`translate(${x}, ${y})`} stroke={color} strokeWidth="1.5" fill="none" strokeLinecap="round">
          <circle cx="3" cy="10" r="1.5" />
          <path d="M3 8.5L6.5 3.5L10.5 6" />
          <path d="M9.5 4.5l2 1M10.5 7l2-.5" />
        </g>
      );
    case 'decision':
      return (
        <g transform={`translate(${x}, ${y})`} stroke={color} strokeWidth="1.5" fill="none" strokeLinejoin="round">
          <polygon points="6,1 11,6 6,11 1,6" />
        </g>
      );
    case 'gateway':
      return (
        <g transform={`translate(${x}, ${y})`} stroke={color} strokeWidth="1.5" fill="none" strokeLinecap="round">
          <path d="M1 6h10M7.5 2.5L11 6l-3.5 3.5" />
          <circle cx="3" cy="2.5" r="1" fill={color} stroke="none" />
          <circle cx="3" cy="9.5" r="1" fill={color} stroke="none" />
        </g>
      );
    case 'server':
      return (
        <g transform={`translate(${x}, ${y})`} stroke={color} strokeWidth="1.5" fill="none">
          <rect x="1" y="1.5" width="10" height="4" rx="1" />
          <rect x="1" y="7" width="10" height="4" rx="1" />
        </g>
      );
    case 'cache':
      return (
        <g transform={`translate(${x}, ${y})`} stroke={color} strokeWidth="1.5" fill="none">
          <ellipse cx="6" cy="3" rx="4.5" ry="1.8" />
          <path d="M1.5 3v6c0 1 2 1.8 4.5 1.8s4.5-.8 4.5-1.8V3" />
        </g>
      );
    case 'doc':
      return (
        <g transform={`translate(${x}, ${y})`} stroke={color} strokeWidth="1.5" fill="none" strokeLinecap="round">
          <path d="M2 1.5h5.5L10 4v6.5a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1z" />
          <line x1="3.5" y1="6.5" x2="7.5" y2="6.5" />
          <line x1="3.5" y1="9" x2="6.5" y2="9" />
        </g>
      );
    case 'search':
      return (
        <g transform={`translate(${x}, ${y})`} stroke={color} strokeWidth="1.5" fill="none" strokeLinecap="round">
          <circle cx="5.2" cy="5.2" r="3.6" />
          <line x1="8" y1="8" x2="11" y2="11" />
        </g>
      );
    case 'verify':
      return (
        <g transform={`translate(${x}, ${y})`} stroke={color} strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 1L10.5 3v3.5c0 2.7-1.9 4.7-4.5 5.3C3.4 11.2 1.5 9.2 1.5 6.5V3L6 1z" />
          <path d="M4 6.5l1.4 1.4 2.7-2.7" />
        </g>
      );
    case 'check':
      return (
        <g transform={`translate(${x}, ${y})`} stroke={color} strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="6" cy="6" r="4.8" />
          <path d="M4 6.1l1.4 1.4L8.3 4.6" />
        </g>
      );
    case 'tokens':
      return (
        <g transform={`translate(${x}, ${y})`} stroke={color} strokeWidth="1.5" fill="none">
          <rect x="1" y="2" width="4" height="3.2" rx="0.8" />
          <rect x="6.8" y="2" width="4.2" height="3.2" rx="0.8" />
          <rect x="3" y="7" width="6" height="3.2" rx="0.8" />
        </g>
      );
    case 'neural':
      return (
        <g transform={`translate(${x}, ${y})`} stroke={color} strokeWidth="1.4" fill="none">
          <circle cx="2" cy="3" r="1.3" />
          <circle cx="2" cy="9" r="1.3" />
          <circle cx="10" cy="6" r="1.5" />
          <path d="M3.3 3.5l5.3 2M3.3 8.5l5.3-2" />
        </g>
      );
    case 'tool':
      return (
        <g transform={`translate(${x}, ${y})`} stroke={color} strokeWidth="1.5" fill="none" strokeLinecap="round">
          <path d="M3.5 3.5l5 5M7.5 2.5a2.5 2.5 0 0 1 2 4l-1.5-1.5M4.5 9.5a2.5 2.5 0 0 1-2-4l1.5 1.5" />
        </g>
      );
    case 'chart':
      return (
        <g transform={`translate(${x}, ${y})`} stroke={color} strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M1.5 10.5h9M2 8l2.8-2.8L7 7.4l3.5-4" />
        </g>
      );
    case 'user':
    case 'text':
    default:
      return (
        <g transform={`translate(${x}, ${y})`} stroke={color} strokeWidth="1.5" fill="none" strokeLinecap="round">
          <line x1="2" y1="3" x2="10" y2="3" />
          <line x1="2" y1="6.5" x2="9" y2="6.5" />
          <line x1="2" y1="10" x2="7" y2="10" />
        </g>
      );
  }
}

export interface ArchNodeProps {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  sublabel?: string;
  icon: ArchIconType;
  state?: NodeSemanticState;
  selected?: boolean;
  onInspect?: (id: string) => void;
  className?: string;
}

export const ArchNode: React.FC<ArchNodeProps> = ({
  id,
  x,
  y,
  w,
  h,
  label,
  sublabel,
  icon,
  state = 'idle',
  selected = false,
  onInspect,
  className = '',
}) => {
  const stroke = selected ? 'var(--accent-color)' : getStateStroke(state);
  const isMuted = state === 'muted';
  const strokeWidth = selected || state === 'active' || state === 'success' || state === 'error' ? 1.8 : 1.25;
  const iconColor =
    state === 'error'
      ? '#EF4444'
      : state === 'warning'
      ? '#F59E0B'
      : state === 'success'
      ? '#10B981'
      : state === 'active' || selected
      ? 'var(--accent-color)'
      : 'var(--text-secondary)';

  const handleKeyDown = (e: React.KeyboardEvent<SVGGElement>) => {
    if (!onInspect) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onInspect(id);
    }
  };

  return (
    <g
      data-arch-node={id}
      transform={`translate(${x}, ${y})`}
      opacity={isMuted ? 0.52 : 1}
      tabIndex={onInspect ? 0 : undefined}
      role={onInspect ? 'button' : undefined}
      aria-label={sublabel ? `${label}: ${sublabel}` : label}
      onClick={() => onInspect?.(id)}
      onMouseEnter={() => onInspect?.(id)}
      onFocus={() => onInspect?.(id)}
      onKeyDown={handleKeyDown}
      className={`${onInspect ? 'cursor-pointer focus:outline-none' : ''} ${className}`}
      style={{ transition: 'opacity 220ms ease' }}
    >
      <rect
        x="0"
        y="0"
        width={w}
        height={h}
        rx="9"
        fill={selected ? 'var(--diagram-soft-accent)' : 'var(--bg-elevated)'}
        stroke={stroke}
        strokeWidth={strokeWidth}
      />
      {renderArchIconSvg(icon, 11, sublabel ? 12 : Math.round(h / 2 - 6), iconColor)}

      {/* Semantic status badge (icon shape besides color) */}
      {state === 'error' && (
        <g transform={`translate(${w - 17}, 9)`} stroke="#EF4444" strokeWidth="1.6" strokeLinecap="round">
          <line x1="0" y1="0" x2="6" y2="6" />
          <line x1="6" y1="0" x2="0" y2="6" />
        </g>
      )}
      {state === 'success' && (
        <g transform={`translate(${w - 18}, 8)`} stroke="#10B981" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M0 3.5l2.2 2.2L6.5 1" />
        </g>
      )}
      {state === 'warning' && (
        <circle cx={w - 12} cy="12" r="3" fill="#F59E0B" />
      )}

      <text
        x="28"
        y={sublabel ? 22 : Math.round(h / 2 + 4)}
        fill="var(--text-primary)"
        fontSize="11.5"
        fontWeight="600"
        className="font-sans select-none"
      >
        {label}
      </text>

      {sublabel && (
        <text
          x="12"
          y={h - 11}
          fill={
            state === 'error'
              ? '#EF4444'
              : state === 'warning'
              ? '#D97706'
              : state === 'success'
              ? '#10B981'
              : state === 'active'
              ? 'var(--accent-color)'
              : 'var(--text-secondary)'
          }
          fontSize="9.5"
          className="font-mono select-none"
        >
          {sublabel}
        </text>
      )}
    </g>
  );
};

export interface ArchEdgeProps {
  d: string;
  state?: NodeSemanticState;
  dashed?: boolean;
  markerEnd?: string;
  className?: string;
}

export const ArchEdge: React.FC<ArchEdgeProps> = ({
  d,
  state = 'idle',
  dashed = false,
  markerEnd,
  className = '',
}) => {
  const stroke =
    state === 'error'
      ? '#EF4444'
      : state === 'warning'
      ? '#F59E0B'
      : state === 'success'
      ? '#10B981'
      : state === 'active'
      ? 'var(--accent-color)'
      : 'var(--diagram-line)';

  const opacity = state === 'muted' ? 0.3 : state === 'idle' ? 0.55 : 0.95;
  const strokeWidth = state === 'active' || state === 'success' || state === 'warning' ? 2.25 : 1.5;

  return (
    <path
      data-arch-edge="true"
      d={d}
      fill="none"
      stroke={stroke}
      strokeOpacity={opacity}
      strokeWidth={strokeWidth}
      strokeDasharray={dashed ? '5 4' : undefined}
      strokeLinecap="round"
      markerEnd={markerEnd}
      className={className}
      style={{ transition: 'stroke 240ms ease, stroke-opacity 240ms ease, stroke-width 240ms ease' }}
    />
  );
};

export const ArchTooltip: React.FC<{
  node: InspectableNodeMeta | null;
  className?: string;
}> = ({ node, className = '' }) => {
  if (!node) return null;
  return (
    <div
      className={`rounded-lg border border-border bg-background/95 px-3 py-2 text-xs shadow-sm flex flex-wrap items-center justify-between gap-2 ${className}`}
      role="status"
      aria-live="polite"
    >
      <div className="min-w-0">
        <span className="font-semibold text-foreground mr-2">{node.label}:</span>
        <span className="text-muted-foreground">{node.description}</span>
      </div>
      {node.techTag && (
        <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-secondary text-primary border border-border shrink-0">
          {node.techTag}
        </span>
      )}
    </div>
  );
};
