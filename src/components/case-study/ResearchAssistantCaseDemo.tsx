import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, CheckCircle2, FileSearch, AlertTriangle } from 'lucide-react';
import { CASE_STUDIES } from '@/data/portfolio';

interface PaperQuestion {
  id: string;
  question: string;
  citationLabel: string;
  passageId: 'timeline' | 'security';
  answer: string;
  claimText: string;
  verificationOutcome: {
    status: 'supported' | 'challenged';
    badgeText: string;
    sourceNote: string;
    detail: string;
  };
}

const QUESTIONS: PaperQuestion[] = [
  {
    id: 'rename',
    question: 'Why was Moltbot renamed to OpenClaw?',
    citationLabel: 'Page 2 · Evolution',
    passageId: 'timeline',
    answer:
      'Following a trademark notice on January 27, 2026, Clawdbot was briefly named Moltbot before adopting the OpenClaw name on January 30, 2026.',
    claimText: 'Clawdbot became Moltbot on Jan 27 and OpenClaw on Jan 30, 2026.',
    verificationOutcome: {
      status: 'supported',
      badgeText: 'Supported by newer evidence',
      sourceNote: 'Cross-checked against live release announcements',
      detail: 'Subsequent project changelogs confirm the January 30 rename to OpenClaw.',
    },
  },
  {
    id: 'skills-risk',
    question: 'Are community agent skills safe to run?',
    citationLabel: 'Page 6 · Ecosystem Risks',
    passageId: 'security',
    answer:
      'The report cautions that third-party community skills operate with local tool permissions inside active agent environments.',
    claimText: 'Initial community skill directory relied on user trust before sandboxing.',
    verificationOutcome: {
      status: 'challenged',
      badgeText: 'Newer evidence challenges this claim',
      sourceNote: 'Follow-up security disclosures (Illustrative trace from Tavily check)',
      detail:
        'Follow-up incident reports identified 341 malicious community skills, requiring mandatory permission audits.',
    },
  },
];

const ResearchAssistantVisual: React.FC<{ embedded?: boolean }> = ({ embedded = false }) => {
  const rootRef = useRef<HTMLElement>(null);
  const study = CASE_STUDIES.irpa;

  const [selectedId, setSelectedId] = useState<string>(QUESTIONS[1].id);
  const [pulsePassage, setPulsePassage] = useState(false);
  const [verifyOpen, setVerifyOpen] = useState(false);

  const hasAutoPlayedRef = useRef(false);

  const currentQ = QUESTIONS.find((q) => q.id === selectedId) ?? QUESTIONS[0];

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    let t1: number | null = null;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAutoPlayedRef.current) {
          hasAutoPlayedRef.current = true;
          const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          if (!reduced) {
            setPulsePassage(true);
            t1 = window.setTimeout(() => {
              setPulsePassage(false);
              setVerifyOpen(true);
            }, 900);
          } else {
            setVerifyOpen(true);
          }
        }
      },
      { threshold: 0.45 }
    );
    obs.observe(el);

    return () => {
      obs.disconnect();
      if (t1) window.clearTimeout(t1);
    };
  }, []);

  const handleSelectQuestion = (id: string) => {
    hasAutoPlayedRef.current = true;
    setSelectedId(id);
    setVerifyOpen(false);
    setPulsePassage(true);
    window.setTimeout(() => setPulsePassage(false), 650);
  };

  const handleHighlightSource = () => {
    hasAutoPlayedRef.current = true;
    setPulsePassage(true);
    window.setTimeout(() => setPulsePassage(false), 900);
  };

  const handleOpenStudy = () => {
    sessionStorage.setItem('homeScrollY', String(window.scrollY));
  };

  return (
    <article
      ref={rootRef}
      aria-labelledby="project-irpa-title"
      className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5 sm:p-6 hover:border-primary/40 transition-colors"
    >
      <div className="space-y-5">
        {/* 1 & 2. Name + Question + Explanation */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3
              id="project-irpa-title"
              className="text-xl sm:text-2xl font-semibold text-foreground tracking-tight"
            >
              Research Paper Assistant
            </h3>
            <span className="font-mono text-[11px] uppercase tracking-wider text-primary">
              Document Intelligence
            </span>
          </div>
          <p className="text-base font-medium text-foreground">
            Is this research claim still accurate?
          </p>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Find answers inside research papers and check them against newer evidence.
          </p>
        </div>

        {/* 3. Academic Document Folio (editorial sheet feel, no nested cards) */}
        <div className="pt-1 space-y-3.5">
          {/* Question Selector */}
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Sample paper questions">
            {QUESTIONS.map((q) => {
              const active = q.id === selectedId;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => handleSelectQuestion(q.id)}
                  className={`text-left px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                    active
                      ? 'border-primary bg-primary/12 text-foreground'
                      : 'border-border/80 bg-transparent text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {q.question}
                </button>
              );
            })}
          </div>

          {/* Research Document Sheet */}
          <div className="border-l-2 border-primary/40 pl-3.5 py-1 space-y-2">
            <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-muted-foreground">
              <span className="inline-flex items-center gap-1.5 text-foreground/85 font-medium">
                <FileSearch className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                OpenClaw Research Report (PDF)
              </span>
              <span>Excerpt</span>
            </div>

            <div className="space-y-1.5 text-xs leading-relaxed text-muted-foreground font-serif sm:font-sans">
              <p
                className={`rounded px-2 py-1 transition-all duration-300 ${
                  currentQ.passageId === 'timeline'
                    ? pulsePassage
                      ? 'bg-primary/25 text-foreground ring-1 ring-primary'
                      : 'bg-primary/12 text-foreground'
                    : 'text-muted-foreground'
                }`}
              >
                <span className="font-mono text-[10px] text-primary mr-1.5">[p.2]</span>
                Rapid adoption prompted a trademark rename from Clawdbot to Moltbot on Jan 27,
                2026, followed by OpenClaw on Jan 30, 2026.
              </p>

              <p
                className={`rounded px-2 py-1 transition-all duration-300 ${
                  currentQ.passageId === 'security'
                    ? pulsePassage
                      ? 'bg-primary/25 text-foreground ring-1 ring-primary'
                      : 'bg-primary/12 text-foreground'
                    : 'text-muted-foreground'
                }`}
              >
                <span className="font-mono text-[10px] text-primary mr-1.5">[p.6]</span>
                Community-contributed agent skills run inside local tool sessions where host
                permissions matter carefully.
              </p>
            </div>
          </div>

          {/* Grounded Answer + Interactive Citation */}
          <div className="pt-2.5 border-t border-border/60 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-wider text-primary">
                Grounded Answer
              </span>
              <button
                type="button"
                onClick={handleHighlightSource}
                className="font-mono text-[11px] px-2 py-0.5 rounded border border-primary/35 bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                title="Highlight the supporting passage above"
              >
                {currentQ.citationLabel}
              </button>
            </div>

            <p className="text-xs sm:text-sm text-foreground leading-relaxed">{currentQ.answer}</p>

            {/* Interaction 2: Claim Verification */}
            <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  hasAutoPlayedRef.current = true;
                  setVerifyOpen((prev) => !prev);
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border border-border bg-secondary/50 text-foreground hover:border-primary/50 hover:text-primary transition-colors"
              >
                {verifyOpen ? 'Hide live check' : 'Check newer evidence'}
              </button>

              {verifyOpen && (
                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                    currentQ.verificationOutcome.status === 'supported'
                      ? 'text-emerald-500'
                      : 'text-amber-500'
                  }`}
                >
                  {currentQ.verificationOutcome.status === 'supported' ? (
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  {currentQ.verificationOutcome.badgeText}
                </span>
              )}
            </div>

            {verifyOpen && (
              <div className="border-l-2 border-amber-500/60 pl-3 py-1 text-xs text-muted-foreground space-y-0.5">
                <p className="text-foreground font-medium">
                  {currentQ.verificationOutcome.detail}
                </p>
                <p className="font-mono text-[10px]">
                  {currentQ.verificationOutcome.sourceNote}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* 4. Clear Outcome */}
        <p className="text-xs sm:text-sm text-foreground/90">
          Every answer cites its source passage and flags when newer evidence updates a claim.
        </p>
      </div>

      {/* 5 & 6. Verified Metric + Links */}
      <div className="pt-5 mt-5 border-t border-border flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-muted-foreground">
          <span className="font-mono font-medium text-foreground">0.981 faithfulness score</span>
          <span className="mx-1.5">·</span>
          <span>10-example evaluation</span>
        </div>

        {!embedded && (
          <div className="flex items-center gap-4 text-xs sm:text-sm">
            <Link
              to="/work/irpa"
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

export default ResearchAssistantVisual;
