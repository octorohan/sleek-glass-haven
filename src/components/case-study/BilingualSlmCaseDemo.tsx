import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { CASE_STUDIES } from '@/data/portfolio';

interface TokenPreset {
  id: string;
  lang: 'English' | 'हिन्दी';
  text: string;
  tokens: string[];
}

// Verified exact outputs from tok_v8192.vocab (SentencePiece Unigram)
const TOKEN_PRESETS: TokenPreset[] = [
  {
    id: 'hello',
    lang: 'English',
    text: 'Hello world',
    tokens: ['H', 'el', 'lo', '▁world'],
  },
  {
    id: 'namaste',
    lang: 'हिन्दी',
    text: 'नमस्ते दुनिया',
    tokens: ['न', 'म', 'स्', 'ते', '▁दुनिया'],
  },
  {
    id: 'ml-en',
    lang: 'English',
    text: 'Machine learning',
    tokens: ['M', 'ach', 'ine', '▁learn', 'ing'],
  },
  {
    id: 'ml-hi',
    lang: 'हिन्दी',
    text: 'मशीन लर्निंग',
    tokens: ['म', 'शी', 'न', '▁ल', 'र्न', 'िंग'],
  },
];

const TOKEN_COLORS = [
  'bg-primary/15 text-primary border-primary/35',
  'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/35',
  'bg-sky-500/15 text-sky-600 dark:text-sky-300 border-sky-500/35',
  'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/35',
];

function illustrativeTokenSplit(text: string): string[] {
  const cleaned = text.trim();
  if (!cleaned) return [];
  const words = cleaned.split(/\s+/);
  const out: string[] = [];
  words.forEach((word, wIdx) => {
    const prefix = wIdx === 0 ? '' : '▁';
    // Break longer words into simple 2-4 char segments purely as an illustrative demo
    const chars = Array.from(word);
    if (chars.length <= 4) {
      out.push(prefix + word);
    } else {
      for (let i = 0; i < chars.length; i += 3) {
        out.push((i === 0 ? prefix : '') + chars.slice(i, i + 3).join(''));
      }
    }
  });
  return out;
}

const BilingualSlmCaseDemo: React.FC<{ embedded?: boolean }> = ({ embedded = false }) => {
  const rootRef = useRef<HTMLElement>(null);
  const study = CASE_STUDIES['bilingual-slm'];

  const [selectedPresetId, setSelectedPresetId] = useState<string>('namaste');
  const [customInput, setCustomInput] = useState<string>('');
  const [compareView, setCompareView] = useState<'both' | 'baseline' | 'improved'>('both');
  const [hasAnimatedBars, setHasAnimatedBars] = useState(false);

  const hasAutoPlayedRef = useRef(false);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    let switchTimer: number | null = null;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAutoPlayedRef.current) {
          hasAutoPlayedRef.current = true;
          setHasAnimatedBars(true);
          const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          if (!reduced) {
            setSelectedPresetId('hello');
            switchTimer = window.setTimeout(() => {
              setSelectedPresetId('namaste');
            }, 1350);
          }
        }
      },
      { threshold: 0.45 }
    );
    obs.observe(el);

    return () => {
      obs.disconnect();
      if (switchTimer) window.clearTimeout(switchTimer);
    };
  }, []);

  const activePreset = TOKEN_PRESETS.find((p) => p.id === selectedPresetId) ?? TOKEN_PRESETS[0];

  const { displayTokens, isIllustrativeCustom } = useMemo(() => {
    if (customInput.trim().length > 0) {
      return {
        displayTokens: illustrativeTokenSplit(customInput),
        isIllustrativeCustom: true,
      };
    }
    return {
      displayTokens: activePreset.tokens,
      isIllustrativeCustom: false,
    };
  }, [customInput, activePreset]);

  const handleOpenStudy = () => {
    sessionStorage.setItem('homeScrollY', String(window.scrollY));
  };

  // Zero-based proportional scale (max 2.5 bpb)
  const baselinePct = (2.3718 / 2.5) * 100;
  const improvedPct = (1.7067 / 2.5) * 100;

  return (
    <article
      ref={rootRef}
      aria-labelledby="project-slm-title"
      className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5 sm:p-6 hover:border-primary/40 transition-colors"
    >
      <div className="space-y-5">
        {/* 1 & 2. Name + Question + Explanation */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3
              id="project-slm-title"
              className="text-xl sm:text-2xl font-semibold text-foreground tracking-tight"
            >
              Bilingual Small Language Model
            </h3>
            <span className="font-mono text-[11px] uppercase tracking-wider text-primary">
              Language Modeling
            </span>
          </div>
          <p className="text-base font-medium text-foreground">
            Can a language model learn English and Hindi using only a CPU?
          </p>
          <p className="text-sm text-muted-foreground leading-relaxed">
            I trained a bilingual language model with fewer than two million parameters and a fixed
            training budget.
          </p>
        </div>

        {/* 3. Bilingual Typographic Specimen & Chart (no outer nested cards) */}
        <div className="pt-1 space-y-4">
          {/* Interaction 1: Explore Tokenisation */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-foreground">
                How text splits into pieces
              </span>
              <span className="font-mono text-[10px] text-muted-foreground">
                {isIllustrativeCustom ? 'Illustrative preview' : 'Verified SentencePiece output'}
              </span>
            </div>

            {/* Bilingual Phrase Selectors */}
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Sample English and Hindi phrases">
              {TOKEN_PRESETS.map((preset) => {
                const active = preset.id === selectedPresetId && customInput.trim().length === 0;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      hasAutoPlayedRef.current = true;
                      setCustomInput('');
                      setSelectedPresetId(preset.id);
                    }}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                      active
                        ? 'border-primary bg-primary/12 text-foreground'
                        : 'border-border/80 bg-transparent text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {preset.text}
                  </button>
                );
              })}
            </div>

            {/* Large Typographic Specimen & Color-Coded Token Boundary Strip */}
            <div className="py-2.5 border-y border-border/60 space-y-2.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-xl sm:text-2xl font-semibold text-foreground tracking-tight">
                  {customInput.trim().length > 0 ? customInput : activePreset.text}
                </span>
                <span className="font-mono text-[11px] text-primary">
                  {displayTokens.length} {displayTokens.length === 1 ? 'token' : 'tokens'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 min-h-[34px]">
                {displayTokens.map((tok, idx) => (
                  <span
                    key={`${tok}-${idx}`}
                    className={`inline-flex items-center px-2 py-1 rounded border text-xs sm:text-sm font-mono ${
                      TOKEN_COLORS[idx % TOKEN_COLORS.length]
                    }`}
                  >
                    {tok}
                  </span>
                ))}
              </div>
              <p className="text-[11px] text-muted-foreground">
                Language models process text as smaller pieces called tokens.
              </p>
            </div>

            {/* Optional Custom Text Probe */}
            <div className="flex items-center gap-2">
              <label htmlFor="slm-custom-phrase" className="sr-only">
                Try custom English or Hindi text
              </label>
              <input
                id="slm-custom-phrase"
                type="text"
                maxLength={36}
                value={customInput}
                onChange={(e) => {
                  hasAutoPlayedRef.current = true;
                  setCustomInput(e.target.value);
                }}
                placeholder="Type short English or Hindi text to test..."
                className="w-full rounded-md border border-border/80 bg-background/60 px-2.5 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
          </div>

          {/* Interaction 2: Performance Comparison Bar Chart (Zero-based scale) */}
          <div className="pt-2 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-foreground">
                Prediction efficiency (bits per byte)
              </span>
              <div className="inline-flex rounded-md border border-border bg-background/80 p-0.5 text-[11px]">
                {(
                  [
                    { id: 'both', label: 'Compare both' },
                    { id: 'baseline', label: 'Baseline' },
                    { id: 'improved', label: 'Improved' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      hasAutoPlayedRef.current = true;
                      setCompareView(opt.id);
                    }}
                    className={`px-2 py-0.5 rounded font-medium transition-colors ${
                      compareView === opt.id
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              {(compareView === 'both' || compareView === 'baseline') && (
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Baseline model</span>
                    <span className="font-mono font-medium text-foreground tabular-nums">
                      2.3718 bpb
                    </span>
                  </div>
                  <div className="h-3 w-full rounded bg-secondary overflow-hidden">
                    <div
                      className="h-full rounded bg-slate-500/75 dark:bg-zinc-500/80 transition-all duration-700"
                      style={{ width: hasAnimatedBars ? `${baselinePct}%` : `${baselinePct}%` }}
                    />
                  </div>
                </div>
              )}

              {(compareView === 'both' || compareView === 'improved') && (
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-foreground font-medium">
                      Improved model (Best run · Plain Adam)
                    </span>
                    <span className="font-mono font-semibold text-primary tabular-nums">
                      1.7067 bpb (-28.04%)
                    </span>
                  </div>
                  <div className="h-3 w-full rounded bg-secondary overflow-hidden">
                    <div
                      className="h-full rounded bg-primary transition-all duration-700"
                      style={{ width: hasAnimatedBars ? `${improvedPct}%` : '4%' }}
                    />
                  </div>
                </div>
              )}
            </div>

            <p className="text-[11px] text-muted-foreground">
              A lower score means the model predicts the text more efficiently.
            </p>
          </div>
        </div>

        {/* 4. Clear Outcome */}
        <p className="text-xs sm:text-sm text-foreground/90">
          Subword compression and modernized transformer blocks cut prediction cost by 28.04% on CPU.
        </p>
      </div>

      {/* 5 & 6. Verified Evidence + Case Study / GitHub */}
      <div className="pt-5 mt-5 border-t border-border flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-muted-foreground">
          <span className="font-mono font-medium text-foreground">1.83M parameters</span>
          <span className="mx-1.5">·</span>
          <span>CPU-only · 2,000 steps</span>
        </div>

        {!embedded && (
          <div className="flex items-center gap-4 text-xs sm:text-sm">
            <Link
              to="/work/bilingual-slm"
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

export default BilingualSlmCaseDemo;
