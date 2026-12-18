import React, { useEffect, useMemo, useState } from 'react';
import { BarChart3, RotateCw } from 'lucide-react';
import { ArchTooltip, type InspectableNodeMeta } from '../diagrams/ArchDiagramPrimitives';
import type { StackedProjectCardProps } from './InferenceHubCard';
import { ProjectCardShell } from './ProjectCardShell';

type PairKey = 'aapl_msft' | 'nvda_amd';
type MetricMode = 'returns' | 'volatility';

const SAMPLE_SERIES: Record<
  PairKey,
  {
    label: string;
    a: { ticker: string; name: string; color: string; prices: number[] };
    b: { ticker: string; name: string; color: string; prices: number[] };
  }
> = {
  aapl_msft: {
    label: 'AAPL vs MSFT',
    a: {
      ticker: 'AAPL',
      name: 'Apple',
      color: 'var(--accent-color)',
      prices: [182, 185, 179, 194, 211, 229],
    },
    b: {
      ticker: 'MSFT',
      name: 'Microsoft',
      color: '#F59E0B',
      prices: [388, 396, 404, 412, 426, 442],
    },
  },
  nvda_amd: {
    label: 'NVDA vs AMD',
    a: {
      ticker: 'NVDA',
      name: 'NVIDIA',
      color: 'var(--accent-color)',
      prices: [82, 92, 86, 114, 127, 141],
    },
    b: {
      ticker: 'AMD',
      name: 'AMD',
      color: '#F59E0B',
      prices: [152, 159, 144, 154, 139, 143],
    },
  },
};

const FIN_META: Record<string, InspectableNodeMeta> = {
  planner: {
    id: 'planner',
    label: 'AI planner',
    description: 'Reads the natural-language question, identifies the stocks, and selects the required tool without doing math.',
    techTag: 'Pydantic AnalysisRequest + symbol parser',
  },
  tools: {
    id: 'tools',
    label: 'Python financial tools',
    description: 'Executes exact pandas & NumPy formulas for total return, cumulative growth curves, or volatility.',
    techTag: 'FastMCP stdio server (98 unit/integration tests)',
  },
  chart: {
    id: 'chart',
    label: 'Deterministic output chart',
    description: 'Plots calculated curves directly from Python tool outputs so answers are reproducible.',
    techTag: 'Client setup cut 3.9s → 2.3ms (99.94%)',
  },
};

const STAGE_CAPTIONS = [
  'Stage 1/7 · Natural-language financial question appears',
  'Stage 2/7 · AI identifies companies and requested calculation',
  'Stage 3/7 · Matching Python calculation tool activates',
  'Stage 4/7 · Deterministic Python math computes series',
  'Stage 5/7 · Calculated values stream into comparison chart',
  'Stage 6/7 · Chart lines progressively draw left to right',
  'Stage 7/7 · Verified numerical answer highlighted beneath chart',
];

function computeStats(prices: number[]) {
  const base = prices[0];
  const indexed = prices.map((p) => (p / base) * 100);
  const totalReturnPct = ((prices[prices.length - 1] - base) / base) * 100;

  const monthlyMoves: number[] = [];
  for (let i = 1; i < prices.length; i++) {
    monthlyMoves.push(((prices[i] - prices[i - 1]) / prices[i - 1]) * 100);
  }
  const mean = monthlyMoves.reduce((a, b) => a + b, 0) / monthlyMoves.length;
  const variance =
    monthlyMoves.reduce((a, b) => a + (b - mean) ** 2, 0) / Math.max(monthlyMoves.length - 1, 1);
  const annualizedVolPct = Math.sqrt(variance) * Math.sqrt(12);

  return { indexed, monthlyMoves, totalReturnPct, annualizedVolPct };
}

function buildPolyline(vals: number[], minV: number, maxV: number, width: number, height: number) {
  const padX = 34;
  const padY = 16;
  const w = width - padX - 16;
  const h = height - padY * 2;
  const span = Math.max(maxV - minV, 1);
  return vals
    .map((v, i) => {
      const x = padX + (i / Math.max(vals.length - 1, 1)) * w;
      const y = padY + (1 - (v - minV) / span) * h;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

export const FinancialAnalystCard: React.FC<StackedProjectCardProps> = ({
  storyProgress,
  isActive,
  isCovered,
  reducedMotion = false,
  cardRef,
  zIndex,
}) => {
  const [pairKey, setPairKey] = useState<PairKey>('aapl_msft');
  const [metric, setMetric] = useState<MetricMode>('returns');
  const [manualOverride, setManualOverride] = useState(false);
  const [replayStage, setReplayStage] = useState<number | null>(null);
  const [inspected, setInspected] = useState<string>('tools');

  const scrollStage = Math.min(7, Math.max(1, Math.floor(storyProgress * 7) + 1));
  const effectiveStage = manualOverride
    ? 7
    : replayStage !== null
    ? replayStage
    : reducedMotion
    ? 7
    : scrollStage;

  useEffect(() => {
    if (replayStage === null) return;
    if (replayStage >= 7) {
      const doneT = window.setTimeout(() => setReplayStage(null), 900);
      return () => window.clearTimeout(doneT);
    }
    const nextT = window.setTimeout(() => {
      setReplayStage((s) => (s !== null ? s + 1 : null));
    }, 410);
    return () => window.clearTimeout(nextT);
  }, [replayStage]);

  const computed = useMemo(() => {
    const pair = SAMPLE_SERIES[pairKey];
    const statsA = computeStats(pair.a.prices);
    const statsB = computeStats(pair.b.prices);

    // Returns view plots indexed growth (Base 100); Volatility view plots month-to-month % swings
    const seriesA = metric === 'returns' ? statsA.indexed : statsA.monthlyMoves;
    const seriesB = metric === 'returns' ? statsB.indexed : statsB.monthlyMoves;

    const all = [...seriesA, ...seriesB];
    const minV = Math.floor(Math.min(...all) - (metric === 'returns' ? 4 : 2));
    const maxV = Math.ceil(Math.max(...all) + (metric === 'returns' ? 4 : 2));

    const W = 470;
    const H = 148;
    const pointsA = buildPolyline(seriesA, minV, maxV, W, H);
    const pointsB = buildPolyline(seriesB, minV, maxV, W, H);

    const aRet = statsA.totalReturnPct;
    const bRet = statsB.totalReturnPct;
    const diffPts = Math.abs(aRet - bRet);
    const leader = aRet >= bRet ? pair.a : pair.b;

    const moreVol = statsA.annualizedVolPct >= statsB.annualizedVolPct ? pair.a : pair.b;
    const higherVol = Math.max(statsA.annualizedVolPct, statsB.annualizedVolPct);
    const lowerVol = Math.min(statsA.annualizedVolPct, statsB.annualizedVolPct);

    const conclusion =
      metric === 'returns'
        ? `${leader.name} (${leader.ticker}) outperformed by ${diffPts.toFixed(1)} percentage points on this sample period.`
        : `${moreVol.name} (${moreVol.ticker}) showed wider price swings (${higherVol.toFixed(1)}% vs ${lowerVol.toFixed(1)}% annualized volatility).`;

    return { pair, statsA, statsB, minV, maxV, W, H, pointsA, pointsB, conclusion };
  }, [pairKey, metric]);

  // Progressive chart drawing driven by stages 5 -> 6 -> 7
  const chartDrawFraction =
    manualOverride || reducedMotion
      ? 1
      : effectiveStage < 5
      ? 0.08
      : effectiveStage === 5
      ? 0.48
      : effectiveStage === 6
      ? 0.85
      : 1;

  const dashTotal = 520;
  const dashOffset = dashTotal * (1 - chartDrawFraction);

  const handleModeChange = (next: MetricMode) => {
    setMetric(next);
    setManualOverride(true);
    setReplayStage(null);
    setInspected('tools');
  };

  const handlePairChange = (p: PairKey) => {
    setPairKey(p);
    setManualOverride(true);
    setReplayStage(null);
    setInspected('chart');
  };

  const handleReplay = () => {
    setManualOverride(false);
    setMetric('returns');
    setInspected('planner');
    setReplayStage(1);
  };

  return (
    <ProjectCardShell
      projectNum="04"
      anchorId="financial-analyst"
      slug="financial-analyst-mcp"
      shortTitle="AI Financial Analyst"
      category="AI Agents & Tool Calling"
      question="Would you trust a language model to calculate investment returns?"
      explanation="I built an AI analyst that understands financial questions and uses Python tools to perform calculations."
      achievement="Client setup cut from 3.9s to 2.3ms (99.94%) · 98 tests"
      technologies={['MCP', 'FastAPI', 'Pydantic', 'pandas']}
      isActive={isActive}
      isCovered={isCovered}
      cardRef={cardRef}
      zIndex={zIndex}
    >
      <div className="space-y-2">
        {/* Controls Row: Calculation Mode + Sample Company Pair + Replay */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Financial analysis question">
            <button
              type="button"
              onClick={() => handleModeChange('returns')}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                metric === 'returns'
                  ? 'border-primary bg-primary/12 text-primary'
                  : 'border-border bg-secondary/40 text-muted-foreground hover:text-foreground'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Compare returns</span>
            </button>

            <button
              type="button"
              onClick={() => handleModeChange('volatility')}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                metric === 'volatility'
                  ? 'border-primary bg-primary/12 text-primary'
                  : 'border-border bg-secondary/40 text-muted-foreground hover:text-foreground'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Compare volatility</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <div className="inline-flex rounded-md border border-border bg-secondary/50 p-0.5 text-[11px]" role="group" aria-label="Sample company pair">
              {(Object.keys(SAMPLE_SERIES) as PairKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => handlePairChange(key)}
                  className={`px-2 py-0.5 rounded font-medium transition-colors ${
                    pairKey === key
                      ? 'bg-card text-foreground shadow-sm border border-border/80'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {SAMPLE_SERIES[key].label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium border border-border bg-secondary/40 text-muted-foreground hover:text-foreground transition-colors"
            >
              <RotateCw className="w-3 h-3" aria-hidden="true" />
              <span>Replay</span>
            </button>
          </div>
        </div>

        {/* Distinct Workflow Strip Leading Straight into Hero Financial Chart */}
        <div className="rounded-xl border border-border bg-secondary/25 p-2.5 space-y-2">
          <div className="flex items-center justify-between gap-2 text-[10px] font-mono text-muted-foreground">
            <span>
              {manualOverride
                ? 'Illustrative sample data · Not live market prices'
                : STAGE_CAPTIONS[effectiveStage - 1]}
            </span>
            <span>Sample window: 6 months</span>
          </div>

          {/* Compact 3-Step Deterministic Tool Pipeline Strip */}
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => setInspected('planner')}
              className={`px-2 py-1.5 rounded-lg border text-left transition-colors ${
                inspected === 'planner' || effectiveStage === 2
                  ? 'border-primary bg-card'
                  : 'border-border bg-card/80 hover:border-primary/40'
              }`}
            >
              <p className="font-mono text-[10px] text-primary">1 · Question</p>
              <p className="text-[11px] font-medium text-foreground truncate">
                {metric === 'returns' ? 'Compare returns' : 'Check volatility'} ({computed.pair.label})
              </p>
            </button>

            <button
              type="button"
              onClick={() => setInspected('tools')}
              className={`px-2 py-1.5 rounded-lg border text-left transition-colors ${
                inspected === 'tools' || effectiveStage === 3 || effectiveStage === 4
                  ? 'border-primary bg-card'
                  : 'border-border bg-card/80 hover:border-primary/40'
              }`}
            >
              <p className="font-mono text-[10px] text-primary">2 · Python Tool</p>
              <p className="text-[11px] font-medium text-foreground truncate">
                {metric === 'returns' ? 'calculate_returns()' : 'annualized_volatility()'}
              </p>
            </button>

            <button
              type="button"
              onClick={() => setInspected('chart')}
              className={`px-2 py-1.5 rounded-lg border text-left transition-colors ${
                inspected === 'chart' || effectiveStage >= 5
                  ? 'border-emerald-500/70 bg-card'
                  : 'border-border bg-card/80 hover:border-primary/40'
              }`}
            >
              <p className="font-mono text-[10px] text-emerald-500">3 · Verified Output</p>
              <p className="text-[11px] font-medium text-foreground truncate">
                Zero LLM arithmetic
              </p>
            </button>
          </div>

          {/* Hero Financial Output Chart (draws progressively left-to-right) */}
          <div className="rounded-lg border border-border bg-card p-2.5 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: computed.pair.a.color }}
                  />
                  {computed.pair.a.ticker}:{' '}
                  {metric === 'returns'
                    ? `+${computed.statsA.totalReturnPct.toFixed(1)}%`
                    : `${computed.statsA.annualizedVolPct.toFixed(1)}% vol`}
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: computed.pair.b.color }}
                  />
                  {computed.pair.b.ticker}:{' '}
                  {metric === 'returns'
                    ? `${computed.statsB.totalReturnPct >= 0 ? '+' : ''}${computed.statsB.totalReturnPct.toFixed(1)}%`
                    : `${computed.statsB.annualizedVolPct.toFixed(1)}% vol`}
                </span>
              </div>
              <span className="font-mono text-[10px] text-muted-foreground">
                {metric === 'returns' ? 'Indexed returns (Base = 100)' : 'Monthly % moves'}
              </span>
            </div>

            <svg
              viewBox={`0 0 ${computed.W} ${computed.H}`}
              className="w-full max-h-[108px] xl:max-h-[120px] h-auto"
              role="img"
              aria-label={`Animated sample financial chart for ${computed.pair.label} comparing ${metric}`}
            >
              {[0, 0.5, 1].map((f) => {
                const y = 16 + f * (computed.H - 32);
                const labelVal = computed.maxV - f * (computed.maxV - computed.minV);
                return (
                  <g key={f}>
                    <line
                      x1="34"
                      y1={y}
                      x2={computed.W - 16}
                      y2={y}
                      stroke="var(--diagram-line)"
                      strokeOpacity="0.28"
                      strokeDasharray="3 3"
                    />
                    <text x="28" y={y + 3} textAnchor="end" fill="var(--text-secondary)" fontSize="10" className="font-mono">
                      {metric === 'returns' ? Math.round(labelVal) : `${Math.round(labelVal)}%`}
                    </text>
                  </g>
                );
              })}

              {/* Line B */}
              <polyline
                fill="none"
                stroke={computed.pair.b.color}
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={computed.pointsB}
                strokeDasharray={dashTotal}
                strokeDashoffset={dashOffset}
                style={{ transition: 'stroke-dashoffset 450ms ease' }}
              />

              {/* Line A */}
              <polyline
                fill="none"
                stroke={computed.pair.a.color}
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={computed.pointsA}
                strokeDasharray={dashTotal}
                strokeDashoffset={dashOffset}
                style={{ transition: 'stroke-dashoffset 450ms ease' }}
              />

              <text x="34" y={computed.H - 2} fill="var(--text-secondary)" fontSize="10" className="font-mono">
                Month 1
              </text>
              <text x={computed.W / 2} y={computed.H - 2} textAnchor="middle" fill="var(--text-secondary)" fontSize="10" className="font-mono">
                Month 3
              </text>
              <text x={computed.W - 16} y={computed.H - 2} textAnchor="end" fill="var(--text-secondary)" fontSize="10" className="font-mono">
                Month 6
              </text>
            </svg>
          </div>
        </div>

        {/* Highlighted Final Answer */}
        <div
          className="rounded-lg px-3 py-1.5 text-xs font-medium border border-border bg-secondary/40 text-foreground flex items-center gap-2"
          aria-live="polite"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" aria-hidden="true" />
          <span>{computed.conclusion}</span>
        </div>

        <ArchTooltip
          node={FIN_META[inspected] ?? FIN_META.tools}
          className="py-1.5 px-2.5 text-[11px]"
        />
      </div>
    </ProjectCardShell>
  );
};
