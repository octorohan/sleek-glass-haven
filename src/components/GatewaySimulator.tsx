import React, { useMemo, useState } from 'react';
import { Activity, AlertOctagon, DatabaseZap, Layers, ShieldAlert } from 'lucide-react';
import { cn } from '@/lib/utils';

type RoutingHint = 'auto' | 'latency_sensitive' | 'balanced' | 'quality_sensitive' | 'cost_sensitive';
type ChaosMode = 'healthy' | 'small_down' | 'cache_hit';

interface ProfileWeights {
  quality: number;
  latency: number;
  cost: number;
  availability: number;
}

const PROFILES: Record<Exclude<RoutingHint, 'auto'>, ProfileWeights> = {
  latency_sensitive: { quality: 0.15, latency: 0.55, cost: 0.10, availability: 0.20 },
  balanced: { quality: 0.30, latency: 0.25, cost: 0.20, availability: 0.25 },
  quality_sensitive: { quality: 0.60, latency: 0.05, cost: 0.05, availability: 0.30 },
  cost_sensitive: { quality: 0.15, latency: 0.10, cost: 0.55, availability: 0.20 },
};

const TIERS = [
  { id: 'small', label: 'small (small-1 / small-2)', p95Ms: 130, costUsd: 0.001, quality: 0.58 },
  { id: 'local', label: 'local (Ollama-class)', p95Ms: 300, costUsd: 0.0, quality: 0.64 },
  { id: 'large', label: 'large (frontier)', p95Ms: 800, costUsd: 0.02, quality: 0.96 },
];

const SAMPLE_PROMPTS = [
  { label: 'Trivial Arithmetic', text: 'What is 2 + 2?' },
  { label: 'Short Translation', text: 'Translate "hello world" into Hindi.' },
  {
    label: 'Code Refactoring',
    text: 'Refactor this async FastAPI route to enforce a single request deadline:\n```python\nasync def handle(): pass\n```',
  },
  {
    label: 'Deep Derivation',
    text: 'Prove why Newton-Schulz orthogonalization converges in 5 steps and analyze stability vs Adam under small batches.',
  },
];

const REASONING_VERBS = ['prove', 'derive', 'refactor', 'analyze', 'architect', 'compare', 'optimize'];
const TRIVIAL_MARKERS = ['what is', 'translate', 'define', 'hello'];

const GatewaySimulator: React.FC = () => {
  const [prompt, setPrompt] = useState(SAMPLE_PROMPTS[0].text);
  const [hint, setHint] = useState<RoutingHint>('auto');
  const [chaos, setChaos] = useState<ChaosMode>('healthy');

  const simulation = useMemo(() => {
    const lower = prompt.toLowerCase();
    const tokenEstimate = Math.max(1, Math.round(prompt.length / 4));
    const lenSignal = Math.min(0.45, (tokenEstimate / 1500) * 0.45);
    const codeFenceSignal = prompt.includes('```') ? 0.15 : 0;
    const reasoningSignal = REASONING_VERBS.some((v) => lower.includes(v)) ? 0.2 : 0;
    const trivialSignal = TRIVIAL_MARKERS.some((v) => lower.includes(v)) ? -0.25 : 0;

    const rawComplexity = lenSignal + codeFenceSignal + reasoningSignal + trivialSignal;
    const complexity = Math.max(0, Math.min(1, Number(rawComplexity.toFixed(3))));

    const effectiveProfile: Exclude<RoutingHint, 'auto'> =
      hint !== 'auto'
        ? hint
        : complexity <= 0.25
        ? 'latency_sensitive'
        : complexity >= 0.6
        ? 'quality_sensitive'
        : 'balanced';

    const weights = PROFILES[effectiveProfile];

    const latValues = TIERS.map((t) => t.p95Ms);
    const minLat = Math.min(...latValues);
    const maxLat = Math.max(...latValues);

    const costValues = TIERS.map((t) => t.costUsd);
    const minCost = Math.min(...costValues);
    const maxCost = Math.max(...costValues);

    const scored = TIERS.map((tier) => {
      const latencyHeadroom = 1 - (tier.p95Ms - minLat) / (maxLat - minLat || 1);
      const costEfficiency = 1 - (tier.costUsd - minCost) / (maxCost - minCost || 1);
      const availability = chaos === 'small_down' && tier.id === 'small' ? 0.0 : 1.0;
      const breakerState = chaos === 'small_down' && tier.id === 'small' ? 'OPEN (5/5 fails)' : 'CLOSED';

      const score =
        weights.quality * tier.quality +
        weights.latency * latencyHeadroom +
        weights.cost * costEfficiency +
        weights.availability * availability;

      return {
        ...tier,
        availability,
        breakerState,
        score: Number(score.toFixed(3)),
        eligible: availability > 0,
      };
    }).sort((a, b) => {
      if (a.eligible !== b.eligible) return a.eligible ? -1 : 1;
      return b.score - a.score;
    });

    const primaryTier = scored[0];
    const fallbackChain = scored.filter((s) => s.eligible).map((s) => s.id);

    return {
      complexity,
      effectiveProfile,
      weights,
      scored,
      primaryTier,
      fallbackChain,
      signals: [
        { name: 'Prompt length', val: `+${lenSignal.toFixed(2)}` },
        { name: 'Code fences', val: `+${codeFenceSignal.toFixed(2)}` },
        { name: 'Reasoning verbs', val: `+${reasoningSignal.toFixed(2)}` },
        { name: 'Triviality marker', val: `${trivialSignal.toFixed(2)}` },
      ],
    };
  }, [prompt, hint, chaos]);

  return (
    <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-primary" />
            <h4 className="font-display font-semibold text-base text-foreground">
              Interactive Gateway Routing &amp; Resilience Simulator
            </h4>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Illustrative simulation of <code className="font-mono">InferenceHub</code>&apos;s deterministic complexity scorer, min-max normalized factor weights, and circuit-breaker fallback.
          </p>
        </div>
        <span className="font-mono text-[11px] px-2.5 py-1 rounded-md border border-border bg-secondary/70 text-muted-foreground">
          Illustrative Simulation
        </span>
      </div>

      {/* Prompt Presets + Input */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap gap-2">
          {SAMPLE_PROMPTS.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => setPrompt(item.text)}
              className={cn(
                'px-2.5 py-1 rounded-md text-xs font-medium border transition-colors',
                prompt === item.text
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-secondary/50 text-foreground border-border hover:border-primary/40'
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        <label htmlFor="gateway-prompt-input" className="sr-only">
          Test prompt for complexity scoring
        </label>
        <textarea
          id="gateway-prompt-input"
          rows={2}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-xs font-mono text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          placeholder="Type any prompt to inspect complexity signals..."
        />
      </div>

      {/* Controls: Hint & Chaos */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <p className="font-mono text-[11px] uppercase text-muted-foreground">
            Routing Hint Profile
          </p>
          <div className="flex flex-wrap gap-1.5">
            {(['auto', 'latency_sensitive', 'balanced', 'quality_sensitive', 'cost_sensitive'] as RoutingHint[]).map(
              (option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setHint(option)}
                  className={cn(
                    'px-2.5 py-1 rounded-md text-[11px] font-mono border transition-colors',
                    hint === option
                      ? 'bg-primary/15 border-primary text-primary font-semibold'
                      : 'bg-secondary/40 border-border text-muted-foreground hover:text-foreground'
                  )}
                >
                  {option}
                </button>
              )
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <p className="font-mono text-[11px] uppercase text-muted-foreground">
            Runtime Condition / Chaos Injection
          </p>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setChaos('healthy')}
              className={cn(
                'inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-mono border transition-colors',
                chaos === 'healthy'
                  ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-500 font-semibold'
                  : 'bg-secondary/40 border-border text-muted-foreground'
              )}
            >
              <Activity className="h-3 w-3" />
              All Healthy
            </button>
            <button
              type="button"
              onClick={() => setChaos('small_down')}
              className={cn(
                'inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-mono border transition-colors',
                chaos === 'small_down'
                  ? 'bg-amber-500/15 border-amber-500/50 text-amber-500 font-semibold'
                  : 'bg-secondary/40 border-border text-muted-foreground'
              )}
            >
              <ShieldAlert className="h-3 w-3" />
              Trip small Tier (5xx)
            </button>
            <button
              type="button"
              onClick={() => setChaos('cache_hit')}
              className={cn(
                'inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-mono border transition-colors',
                chaos === 'cache_hit'
                  ? 'bg-primary/15 border-primary text-primary font-semibold'
                  : 'bg-secondary/40 border-border text-muted-foreground'
              )}
            >
              <DatabaseZap className="h-3 w-3" />
              Redis Cache HIT
            </button>
          </div>
        </div>
      </div>

      {/* Live Output Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Complexity + Selected Profile */}
        <div className="lg:col-span-5 rounded-xl border border-border bg-background/70 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase text-muted-foreground">
              Complexity Score
            </span>
            <span className="font-mono text-sm font-bold text-primary">
              {simulation.complexity.toFixed(3)} / 1.000
            </span>
          </div>

          <div className="grid grid-cols-2 gap-1.5 text-[11px] font-mono">
            {simulation.signals.map((sig) => (
              <div key={sig.name} className="flex items-center justify-between px-2 py-1 rounded bg-secondary/40">
                <span className="text-muted-foreground">{sig.name}</span>
                <span className="text-foreground">{sig.val}</span>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-border/70 text-xs space-y-1">
            <p className="text-muted-foreground">
              Active profile:{' '}
              <span className="font-mono font-semibold text-foreground">
                {simulation.effectiveProfile}
              </span>
            </p>
            <p className="font-mono text-[11px] text-muted-foreground">
              w = [Q:{simulation.weights.quality}, L:{simulation.weights.latency}, C:{simulation.weights.cost}, A:{simulation.weights.availability}]
            </p>
          </div>
        </div>

        {/* Right: Tier Ranking & Execution Plan */}
        <div className="lg:col-span-7 rounded-xl border border-border bg-background/70 p-4 space-y-3">
          {chaos === 'cache_hit' ? (
            <div className="h-full flex flex-col justify-center gap-2 text-xs">
              <div className="inline-flex items-center gap-2 text-primary font-mono font-semibold">
                <DatabaseZap className="h-4 w-4" />
                CACHE HIT (temp &lt;= 0.2 · tenant-scoped SHA-256)
              </div>
              <p className="text-muted-foreground leading-relaxed">
                Rate-limit token bucket passed first inside Redis Lua; response served directly from Redis cache (~2–4ms) bypassing backend inference altogether.
              </p>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-mono text-[11px] uppercase text-muted-foreground">
                  Ranked Simulator Tiers (8s Budget · 3 Max Attempts)
                </span>
                <span className="font-mono text-[11px] text-emerald-500">
                  Selected: {simulation.primaryTier.id}
                </span>
              </div>

              <div className="space-y-2">
                {simulation.scored.map((tier, index) => (
                  <div
                    key={tier.id}
                    className={cn(
                      'flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg border text-xs',
                      index === 0 && tier.eligible
                        ? 'border-primary/50 bg-primary/10'
                        : !tier.eligible
                        ? 'border-amber-500/40 bg-amber-500/5 opacity-75'
                        : 'border-border bg-card'
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] text-muted-foreground">
                        #{index + 1}
                      </span>
                      <span className="font-medium text-foreground">{tier.label}</span>
                      {!tier.eligible && (
                        <span className="inline-flex items-center gap-1 font-mono text-[10px] text-amber-500">
                          <AlertOctagon className="h-3 w-3" />
                          {tier.breakerState}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-3 font-mono text-[11px] text-muted-foreground">
                      <span>p95 {tier.p95Ms}ms</span>
                      <span>${tier.costUsd}/1k</span>
                      <span className="font-semibold text-foreground">
                        score {tier.score.toFixed(3)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <p className="text-[11px] text-muted-foreground font-mono">
                Fallback ladder: {simulation.fallbackChain.join(' → ')} (1 attempt reserved for cross-tier fallback)
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default GatewaySimulator;
