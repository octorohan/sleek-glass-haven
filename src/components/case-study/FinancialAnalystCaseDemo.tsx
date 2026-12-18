import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Calculator } from 'lucide-react';
import { CASE_STUDIES } from '@/data/portfolio';

type PairKey = 'aapl_msft' | 'nvda_amd';
type HorizonKey = '6m' | '1y';
type QuestionKey = 'better' | 'returns' | 'volatility';

interface StockSeries {
  ticker: string;
  name: string;
  color: string;
  // Monthly sample closing indices (explicitly labeled illustrative historical series, not live quotes)
  prices12m: number[];
}

const PAIRS: Record<
  PairKey,
  {
    label: string;
    a: StockSeries;
    b: StockSeries;
    months12: string[];
  }
> = {
  aapl_msft: {
    label: 'Apple vs Microsoft',
    a: {
      ticker: 'AAPL',
      name: 'Apple',
      color: '#58E6D9',
      prices12m: [182, 185, 179, 188, 196, 204, 212, 209, 218, 224, 221, 229],
    },
    b: {
      ticker: 'MSFT',
      name: 'Microsoft',
      color: '#F59E0B',
      prices12m: [388, 396, 404, 398, 412, 421, 416, 426, 419, 428, 434, 442],
    },
    months12: ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8', 'M9', 'M10', 'M11', 'M12'],
  },
  nvda_amd: {
    label: 'NVIDIA vs AMD',
    a: {
      ticker: 'NVDA',
      name: 'NVIDIA',
      color: '#58E6D9',
      prices12m: [82, 88, 84, 96, 108, 114, 106, 119, 127, 122, 134, 141],
    },
    b: {
      ticker: 'AMD',
      name: 'AMD',
      color: '#F59E0B',
      prices12m: [152, 158, 149, 142, 150, 156, 144, 139, 146, 141, 136, 143],
    },
    months12: ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8', 'M9', 'M10', 'M11', 'M12'],
  },
};

const QUESTIONS: Array<{ id: QuestionKey; label: string }> = [
  { id: 'better', label: 'Which performed better?' },
  { id: 'returns', label: 'Compare their returns.' },
  { id: 'volatility', label: 'Which was more volatile?' },
];

// Deterministic Python-equivalent helpers matching financial-analyst-mcp/backend/tools/analysis.py
function computeMetrics(prices: number[]) {
  const base = prices[0];
  const normalized = prices.map((p) => (p / base) * 100);
  const totalReturnPct = ((prices[prices.length - 1] - base) / base) * 100;

  const monthlyReturns: number[] = [];
  for (let i = 1; i < prices.length; i++) {
    monthlyReturns.push((prices[i] - prices[i - 1]) / prices[i - 1]);
  }
  const mean =
    monthlyReturns.reduce((acc, r) => acc + r, 0) / Math.max(monthlyReturns.length, 1);
  const variance =
    monthlyReturns.reduce((acc, r) => acc + (r - mean) ** 2, 0) /
    Math.max(monthlyReturns.length - 1, 1);
  const annualizedVolPct = Math.sqrt(variance) * Math.sqrt(12) * 100;

  let peak = prices[0];
  let maxDd = 0;
  for (const p of prices) {
    if (p > peak) peak = p;
    const dd = (p - peak) / peak;
    if (dd < maxDd) maxDd = dd;
  }

  return {
    normalized,
    totalReturnPct,
    annualizedVolPct,
    maxDrawdownPct: maxDd * 100,
  };
}

function buildSvgPolyline(values: number[], minVal: number, maxVal: number, width: number, height: number) {
  const padX = 36;
  const padY = 18;
  const usableW = width - padX - 16;
  const usableH = height - padY * 2;
  const span = Math.max(maxVal - minVal, 1);

  return values
    .map((val, idx) => {
      const x = padX + (idx / Math.max(values.length - 1, 1)) * usableW;
      const y = padY + (1 - (val - minVal) / span) * usableH;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

const FinancialAnalystVisual: React.FC<{ embedded?: boolean }> = ({ embedded = false }) => {
  const rootRef = useRef<HTMLElement>(null);
  const study = CASE_STUDIES['financial-analyst-mcp'];

  const [pairKey, setPairKey] = useState<PairKey>('nvda_amd');
  const [horizon, setHorizon] = useState<HorizonKey>('6m');
  const [question, setQuestion] = useState<QuestionKey>('better');
  const [showCalc, setShowCalc] = useState(false);

  const hasAutoPlayedRef = useRef(false);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    let timer: number | null = null;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAutoPlayedRef.current) {
          hasAutoPlayedRef.current = true;
          const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          if (!reduced) {
            timer = window.setTimeout(() => {
              setHorizon('1y');
              setShowCalc(true);
            }, 950);
          } else {
            setShowCalc(true);
          }
        }
      },
      { threshold: 0.45 }
    );
    obs.observe(el);

    return () => {
      obs.disconnect();
      if (timer) window.clearTimeout(timer);
    };
  }, []);

  const computed = useMemo(() => {
    const pair = PAIRS[pairKey];
    const sliceStart = horizon === '6m' ? 6 : 0;
    const pricesA = pair.a.prices12m.slice(sliceStart);
    const pricesB = pair.b.prices12m.slice(sliceStart);
    const labels = pair.months12.slice(sliceStart);

    const metricsA = computeMetrics(pricesA);
    const metricsB = computeMetrics(pricesB);

    const allNorm = [...metricsA.normalized, ...metricsB.normalized];
    const minVal = Math.floor(Math.min(...allNorm) - 4);
    const maxVal = Math.ceil(Math.max(...allNorm) + 4);

    const W = 460;
    const H = 175;
    const pointsA = buildSvgPolyline(metricsA.normalized, minVal, maxVal, W, H);
    const pointsB = buildSvgPolyline(metricsB.normalized, minVal, maxVal, W, H);

    const winner = metricsA.totalReturnPct >= metricsB.totalReturnPct ? pair.a : pair.b;
    const winnerRet = Math.max(metricsA.totalReturnPct, metricsB.totalReturnPct);
    const runnerUpRet = Math.min(metricsA.totalReturnPct, metricsB.totalReturnPct);
    const spread = Math.abs(metricsA.totalReturnPct - metricsB.totalReturnPct);

    const moreVol = metricsA.annualizedVolPct >= metricsB.annualizedVolPct ? pair.a : pair.b;
    const higherVol = Math.max(metricsA.annualizedVolPct, metricsB.annualizedVolPct);

    let answerLine = '';
    if (question === 'better') {
      answerLine = `${winner.name} (${winner.ticker}) outperformed by ${spread.toFixed(1)} percentage points over this sample window.`;
    } else if (question === 'returns') {
      answerLine = `${pair.a.ticker}: ${metricsA.totalReturnPct >= 0 ? '+' : ''}${metricsA.totalReturnPct.toFixed(1)}% vs ${pair.b.ticker}: ${metricsB.totalReturnPct >= 0 ? '+' : ''}${metricsB.totalReturnPct.toFixed(1)}%.`;
    } else {
      answerLine = `${moreVol.name} (${moreVol.ticker}) swung more sharply, at ${higherVol.toFixed(1)}% annualized volatility.`;
    }

    return {
      pair,
      labels,
      metricsA,
      metricsB,
      minVal,
      maxVal,
      W,
      H,
      pointsA,
      pointsB,
      answerLine,
      winnerRet,
      runnerUpRet,
    };
  }, [pairKey, horizon, question]);

  const handleOpenStudy = () => {
    sessionStorage.setItem('homeScrollY', String(window.scrollY));
  };

  return (
    <article
      ref={rootRef}
      aria-labelledby="project-fin-title"
      className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5 sm:p-6 hover:border-primary/40 transition-colors"
    >
      <div className="space-y-5">
        {/* 1 & 2. Name + Question + Explanation */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3
              id="project-fin-title"
              className="text-xl sm:text-2xl font-semibold text-foreground tracking-tight"
            >
              AI Financial Analyst
            </h3>
            <span className="font-mono text-[11px] uppercase tracking-wider text-primary">
              Multi-Agent · Tool Calling
            </span>
          </div>
          <p className="text-base font-medium text-foreground">
            Would you trust a language model to calculate investment returns?
          </p>
          <p className="text-sm text-muted-foreground leading-relaxed">
            I built an AI analyst that understands the question and lets Python perform the
            calculations.
          </p>
        </div>

        {/* 3. Open Financial Comparison Ledger (no nested boxed dashboard frames) */}
        <div className="pt-1 space-y-3.5">
          {/* Controls Bar: Sample Pair + Horizon */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Sample company pair">
              {(Object.keys(PAIRS) as PairKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    hasAutoPlayedRef.current = true;
                    setPairKey(key);
                  }}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                    pairKey === key
                      ? 'border-primary bg-primary/12 text-primary'
                      : 'border-border/80 bg-transparent text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {PAIRS[key].label}
                </button>
              ))}
            </div>

            <div className="inline-flex rounded-md border border-border bg-background/80 p-0.5 text-[11px]">
              {(
                [
                  { id: '6m', label: '6 months' },
                  { id: '1y', label: '1 year' },
                ] as const
              ).map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => {
                    hasAutoPlayedRef.current = true;
                    setHorizon(h.id);
                  }}
                  className={`px-2.5 py-0.5 rounded font-medium transition-colors ${
                    horizon === h.id
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {h.label}
                </button>
              ))}
            </div>
          </div>

          {/* Question Prompts */}
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Financial questions">
            {QUESTIONS.map((q) => (
              <button
                key={q.id}
                type="button"
                onClick={() => {
                  hasAutoPlayedRef.current = true;
                  setQuestion(q.id);
                }}
                className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                  question === q.id
                    ? 'border-foreground/40 bg-secondary/70 text-foreground'
                    : 'border-border/70 bg-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                {q.label}
              </button>
            ))}
          </div>

          {/* Flush Tear-Sheet Line Chart */}
          <div className="py-2.5 border-y border-border/60 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: computed.pair.a.color }}
                  />
                  {computed.pair.a.ticker} (
                  {computed.metricsA.totalReturnPct >= 0 ? '+' : ''}
                  {computed.metricsA.totalReturnPct.toFixed(1)}%)
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: computed.pair.b.color }}
                  />
                  {computed.pair.b.ticker} (
                  {computed.metricsB.totalReturnPct >= 0 ? '+' : ''}
                  {computed.metricsB.totalReturnPct.toFixed(1)}%)
                </span>
              </div>
              <span className="font-mono text-[10px] text-muted-foreground">
                Illustrative sample series · Base = 100
              </span>
            </div>

            <svg
              viewBox={`0 0 ${computed.W} ${computed.H}`}
              className="w-full h-auto"
              role="img"
              aria-label={`Normalized price comparison chart for ${computed.pair.label} over ${horizon}`}
            >
              {/* Horizontal reference gridlines & Y-axis ticks */}
              {[0, 0.5, 1].map((frac) => {
                const yPos = 18 + frac * (computed.H - 36);
                const val = computed.maxVal - frac * (computed.maxVal - computed.minVal);
                return (
                  <g key={frac}>
                    <line
                      x1="36"
                      y1={yPos}
                      x2={computed.W - 16}
                      y2={yPos}
                      stroke="currentColor"
                      strokeOpacity="0.12"
                      strokeDasharray="3 3"
                    />
                    <text
                      x="30"
                      y={yPos + 3}
                      textAnchor="end"
                      className="fill-muted-foreground text-[9px] font-mono"
                    >
                      {Math.round(val)}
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
              />

              {/* Line A */}
              <polyline
                fill="none"
                stroke={computed.pair.a.color}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={computed.pointsA}
              />

              {/* X-axis Start / Mid / End labels */}
              <text x="36" y={computed.H - 2} className="fill-muted-foreground text-[9px] font-mono">
                {computed.labels[0]}
              </text>
              <text
                x={computed.W / 2}
                y={computed.H - 2}
                textAnchor="middle"
                className="fill-muted-foreground text-[9px] font-mono"
              >
                {computed.labels[Math.floor(computed.labels.length / 2)]}
              </text>
              <text
                x={computed.W - 16}
                y={computed.H - 2}
                textAnchor="end"
                className="fill-muted-foreground text-[9px] font-mono"
              >
                {computed.labels[computed.labels.length - 1]}
              </text>
            </svg>
          </div>

          {/* Interaction 2: See the Calculation */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                hasAutoPlayedRef.current = true;
                setShowCalc((prev) => !prev);
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border border-border bg-secondary/45 text-foreground hover:border-primary/50 hover:text-primary transition-colors"
            >
              <Calculator className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
              <span>{showCalc ? 'Hide calculation' : 'See the calculation'}</span>
            </button>

            <span className="font-mono text-[10px] text-muted-foreground">
              Math computed deterministically in code
            </span>
          </div>

          {showCalc && (
            <div className="border-l-2 border-primary/50 pl-3 py-1 space-y-1.5 text-xs">
              <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px] text-primary">
                <span>Understand question</span>
                <span className="text-muted-foreground">→</span>
                <span>Identify companies &amp; dates</span>
                <span className="text-muted-foreground">→</span>
                <span>Run Python calculation</span>
                <span className="text-muted-foreground">→</span>
                <span>Return answer</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px] text-muted-foreground">
                <div>
                  <span className="font-medium text-foreground">{computed.pair.a.ticker}:</span>{' '}
                  Vol {computed.metricsA.annualizedVolPct.toFixed(1)}% · Max DD{' '}
                  {computed.metricsA.maxDrawdownPct.toFixed(1)}%
                </div>
                <div>
                  <span className="font-medium text-foreground">{computed.pair.b.ticker}:</span>{' '}
                  Vol {computed.metricsB.annualizedVolPct.toFixed(1)}% · Max DD{' '}
                  {computed.metricsB.maxDrawdownPct.toFixed(1)}%
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 4. Clear Plain-English Outcome */}
        <p className="text-xs sm:text-sm text-foreground/90" aria-live="polite">
          {computed.answerLine}
        </p>
      </div>

      {/* 5 & 6. Verified Evidence + Case Study / GitHub */}
      <div className="pt-5 mt-5 border-t border-border flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-muted-foreground">
          <span className="font-mono font-medium text-foreground">
            99.94% faster tool session setup (3.9s → 2.3ms)
          </span>
          <span className="mx-1.5">·</span>
          <span>98 automated tests</span>
        </div>

        {!embedded && (
          <div className="flex items-center gap-4 text-xs sm:text-sm">
            <Link
              to="/work/financial-analyst-mcp"
              onClick={handleOpenStudy}
              className="inline-flex items-center gap-1 font-medium text-primary hover:underline underline-offset-4"
            >
              Read case study
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
            <a
              href={study.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
            >
              GitHub
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        )}
      </div>
    </article>
  );
};

export default FinancialAnalystVisual;
