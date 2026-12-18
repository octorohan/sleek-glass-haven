import React, { useEffect, useState } from 'react';
import { Languages, RotateCw } from 'lucide-react';
import { ArchTooltip, type InspectableNodeMeta } from '../diagrams/ArchDiagramPrimitives';
import type { StackedProjectCardProps } from './InferenceHubCard';
import { ProjectCardShell } from './ProjectCardShell';

type LangMode = 'both' | 'en' | 'hi';

const SLM_META: Record<string, InspectableNodeMeta> = {
  tokens: {
    id: 'tokens',
    label: 'Bilingual tokenisation',
    description: 'Unigram splits English and Hindi into reusable subwords.',
    techTag: '8,192 vocab · byte fallback',
  },
  model: {
    id: 'model',
    label: 'Compact layers',
    description: '4 attention layers predict next tokens using 1.83M weights.',
    techTag: 'RoPE · RMSNorm · SwiGLU',
  },
  benchmark: {
    id: 'benchmark',
    label: 'Bits per byte',
    description: 'Measures how many bits predict each text byte (lower is better).',
    techTag: '2.3718 → 1.7067 bpb',
  },
};

const PRESETS = {
  en: {
    label: 'English',
    text: 'Hello world',
    // Verified tok_v8192 output
    tokens: ['H', 'el', 'lo', '▁world'],
  },
  hi: {
    label: 'हिन्दी (Hindi)',
    text: 'नमस्ते दुनिया',
    // Verified tok_v8192 output
    tokens: ['न', 'म', 'स्', 'ते', '▁दुनिया'],
  },
};

const STAGE_CAPTIONS = [
  'Stage 1/8 · English and Hindi sample sentences enter',
  'Stage 2/8 · Verified tokenizer splits both scripts cleanly',
  'Stage 3/8 · Tokens map to vector representations',
  'Stage 4/8 · Compact 1.83M neural layers process sequence',
  'Stage 5/8 · Byte baseline score: 2.3718 bits per byte',
  'Stage 6/8 · Improved CPU-trained model reaches 1.7067 bpb',
  'Stage 7/8 · Comparing prediction efficiency side by side',
  'Stage 8/8 · 28.04% lower bits per byte under 2,000 CPU steps',
];

export const BilingualSlmCard: React.FC<StackedProjectCardProps> = ({
  storyProgress,
  isActive,
  isCovered,
  reducedMotion = false,
  cardRef,
  zIndex,
}) => {
  const [langMode, setLangMode] = useState<LangMode>('both');
  const [manualOverride, setManualOverride] = useState(false);
  const [highlightMode, setHighlightMode] = useState<'both' | 'baseline' | 'improved'>('both');
  const [replayStage, setReplayStage] = useState<number | null>(null);
  const [inspected, setInspected] = useState<string>('benchmark');

  const scrollStage = Math.min(8, Math.max(1, Math.floor(storyProgress * 8) + 1));
  const effectiveStage = manualOverride
    ? 8
    : replayStage !== null
    ? replayStage
    : reducedMotion
    ? 8
    : scrollStage;

  useEffect(() => {
    if (replayStage === null) return;
    if (replayStage >= 8) {
      const doneT = window.setTimeout(() => setReplayStage(null), 900);
      return () => window.clearTimeout(doneT);
    }
    const nextT = window.setTimeout(() => {
      setReplayStage((s) => (s !== null ? s + 1 : null));
    }, 390);
    return () => window.clearTimeout(nextT);
  }, [replayStage]);

  const showSplit = manualOverride || effectiveStage >= 2;
  const activeLayers = manualOverride ? 4 : Math.max(0, Math.min(4, effectiveStage - 1));
  const showBaselineBar = manualOverride
    ? highlightMode !== 'improved'
    : effectiveStage >= 5 && highlightMode !== 'improved';
  const showImprovedBar = manualOverride
    ? highlightMode !== 'baseline'
    : effectiveStage >= 6 && highlightMode !== 'baseline';

  // Zero-based proportional scale (max 2.5 bpb -> Baseline 94.87%, Final 68.27%)
  const baselinePct = (2.3718 / 2.5) * 100;
  const improvedPct = (1.7067 / 2.5) * 100;

  const handleLangSwitch = (next: LangMode) => {
    setLangMode(next);
    setManualOverride(true);
    setReplayStage(null);
    setInspected('tokens');
  };

  const handleHighlightMode = (m: 'both' | 'baseline' | 'improved') => {
    setHighlightMode(m);
    setManualOverride(true);
    setReplayStage(null);
    setInspected('benchmark');
  };

  const handleReplay = () => {
    setManualOverride(false);
    setLangMode('both');
    setHighlightMode('both');
    setInspected('tokens');
    setReplayStage(1);
  };

  return (
    <ProjectCardShell
      projectNum="03"
      anchorId="bilingual-llm"
      slug="bilingual-slm"
      shortTitle="Bilingual Small Language Model"
      category="Machine Learning & Language Modelling"
      question="Can a language model learn English and Hindi using only a CPU?"
      explanation="I trained a compact English–Hindi language model under a limited computing budget."
      achievement="28.04% lower bits per byte (2.3718 → 1.7067 bpb · 1.83M params)"
      technologies={['PyTorch', 'SentencePiece', 'RoPE', 'SwiGLU']}
      isActive={isActive}
      isCovered={isCovered}
      cardRef={cardRef}
      zIndex={zIndex}
    >
      <div className="space-y-2">
        {/* Top Controls Row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Language toggle">
            {(
              [
                { id: 'both', label: 'Compare both' },
                { id: 'en', label: 'English' },
                { id: 'hi', label: 'Hindi' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleLangSwitch(opt.id)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                  langMode === opt.id
                    ? 'border-primary bg-primary/12 text-primary'
                    : 'border-border bg-secondary/40 text-muted-foreground hover:text-foreground'
                }`}
              >
                {opt.id === 'both' && <Languages className="w-3 h-3" aria-hidden="true" />}
                <span>{opt.label}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <div className="inline-flex rounded-md border border-border bg-secondary/50 p-0.5 text-[11px]" role="group" aria-label="Model comparison focus">
              {(
                [
                  { id: 'both', label: 'Both models' },
                  { id: 'baseline', label: 'Baseline' },
                  { id: 'improved', label: 'Improved' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => handleHighlightMode(m.id)}
                  className={`px-2 py-0.5 rounded font-medium transition-colors ${
                    highlightMode === m.id
                      ? 'bg-card text-foreground shadow-sm border border-border/80'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {m.label}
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

        {/* Distinct ML Experiment Layout: Bilingual Tokens -> Neural Layers -> Benchmark Bars */}
        <div className="rounded-xl border border-border bg-secondary/25 p-2 space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-[10px] font-mono text-muted-foreground">
            <span>
              {manualOverride ? 'Verified tok_v8192 output + RUNLOG.md benchmark' : STAGE_CAPTIONS[effectiveStage - 1]}
            </span>
            <span>CPU · 2,000 steps</span>
          </div>

          {/* 1. Bilingual Sentences & Verified Subword Split (Side-by-Side when Both) */}
          <div
            role="button"
            tabIndex={0}
            onClick={() => setInspected('tokens')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setInspected('tokens');
              }
            }}
            className={`rounded-lg border p-2 space-y-1.5 text-left transition-colors cursor-pointer ${
              inspected === 'tokens'
                ? 'border-primary bg-card'
                : 'border-border bg-card/85 hover:border-primary/40'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                Subword pieces (tok_v8192)
              </span>
            </div>

            <div className={`grid gap-2 ${langMode === 'both' ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'}`}>
              {(langMode === 'both' || langMode === 'en') && (
                <div className="space-y-1">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs font-semibold text-foreground">
                      {PRESETS.en.text}
                    </span>
                    <span className="font-mono text-[10px] text-primary">
                      {PRESETS.en.tokens.length} tokens
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {PRESETS.en.tokens.map((tok, i) => (
                      <span
                        key={tok + i}
                        className="px-1.5 py-0.5 rounded border border-primary/35 bg-primary/10 font-mono text-[10px] text-foreground transition-transform duration-300"
                        style={{
                          transform: showSplit ? 'translateX(0)' : `translateX(${-i * 4}px)`,
                        }}
                      >
                        {tok}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {(langMode === 'both' || langMode === 'hi') && (
                <div
                  className={`space-y-1 ${
                    langMode === 'both' ? 'sm:border-l sm:border-border/70 sm:pl-2' : ''
                  }`}
                >
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs font-semibold text-foreground">
                      {PRESETS.hi.text}
                    </span>
                    <span className="font-mono text-[10px] text-primary">
                      {PRESETS.hi.tokens.length} tokens
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {PRESETS.hi.tokens.map((tok, i) => (
                      <span
                        key={tok + i}
                        className="px-1.5 py-0.5 rounded border border-amber-500/35 bg-amber-500/12 font-mono text-[10px] text-foreground transition-transform duration-300"
                        style={{
                          transform: showSplit ? 'translateX(0)' : `translateX(${-i * 4}px)`,
                        }}
                      >
                        {tok}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 2. Compact 4-Layer Neural Stack Strip */}
          <div
            role="button"
            tabIndex={0}
            onClick={() => setInspected('model')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setInspected('model');
              }
            }}
            className={`rounded-lg border p-1.5 text-left transition-colors cursor-pointer ${
              inspected === 'model'
                ? 'border-primary bg-card'
                : 'border-border bg-card/85 hover:border-primary/40'
            }`}
          >
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {['1 · Embed + RoPE', '2 · Attention', '3 · SwiGLU MLP', '4 · Next token'].map(
                (lbl, idx) => {
                  const lit = activeLayers >= idx + 1;
                  return (
                    <div
                      key={lbl}
                      className={`px-1.5 py-1 rounded border text-[10px] font-mono truncate transition-colors duration-300 ${
                        lit
                          ? 'border-primary/50 bg-primary/14 text-foreground'
                          : 'border-border bg-secondary/40 text-muted-foreground'
                      }`}
                    >
                      {lbl}
                    </div>
                  );
                }
              )}
            </div>
          </div>

          {/* 3. Baseline vs Improved Bits Per Byte (Zero-Based Bars) */}
          <div
            role="button"
            tabIndex={0}
            onClick={() => setInspected('benchmark')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setInspected('benchmark');
              }
            }}
            className={`rounded-lg border p-2 space-y-1 text-left transition-colors cursor-pointer ${
              inspected === 'benchmark'
                ? 'border-primary bg-card'
                : 'border-border bg-card/85 hover:border-primary/40'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="font-medium text-foreground">
                Verified prediction score (bpb · lower is better)
              </span>
              <span className="font-mono text-[11px] font-semibold text-primary">
                28.04% improvement
              </span>
            </div>

            <div className="space-y-1">
              {highlightMode !== 'improved' && (
                <div className="space-y-0.5">
                  <div className="flex items-center justify-between text-[10.5px]">
                    <span className="text-muted-foreground">Baseline (byte tokenizer)</span>
                    <span className="font-mono font-medium text-foreground tabular-nums">
                      2.3718 bpb
                    </span>
                  </div>
                  <div className="h-2 w-full rounded bg-secondary overflow-hidden">
                    <div
                      className="h-full rounded bg-slate-500/80 dark:bg-zinc-500/85 transition-all duration-500"
                      style={{ width: showBaselineBar ? `${baselinePct}%` : '0%' }}
                    />
                  </div>
                </div>
              )}

              {highlightMode !== 'baseline' && (
                <div className="space-y-0.5">
                  <div className="flex items-center justify-between text-[10.5px]">
                    <span className="font-medium text-foreground">
                      Improved model (Unigram GPT, Plain Adam)
                    </span>
                    <span className="font-mono font-semibold text-primary tabular-nums">
                      1.7067 bpb
                    </span>
                  </div>
                  <div className="h-2 w-full rounded bg-secondary overflow-hidden">
                    <div
                      className="h-full rounded bg-primary transition-all duration-500"
                      style={{ width: showImprovedBar ? `${improvedPct}%` : '0%' }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <ArchTooltip
          node={SLM_META[inspected] ?? SLM_META.benchmark}
          className="py-1.5 px-2.5 text-[11px]"
        />
      </div>
    </ProjectCardShell>
  );
};
