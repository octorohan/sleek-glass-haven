import React, { useEffect, useState } from 'react';
import { FileCheck2, RotateCw } from 'lucide-react';
import {
  ArchEdge,
  ArchNode,
  ArchTooltip,
  type InspectableNodeMeta,
} from '../diagrams/ArchDiagramPrimitives';
import type { StackedProjectCardProps } from './InferenceHubCard';
import { ProjectCardShell } from './ProjectCardShell';

interface SampleDocQuery {
  id: string;
  question: string;
  shortQuestion: string;
  citedPage: string;
  citedLabel: string;
  answer: string;
  verdict: 'challenged' | 'supported' | 'insufficient';
  verdictBadge: string;
  verdictDetail: string;
}

const SAMPLE_QUERIES: SampleDocQuery[] = [
  {
    id: 'plugins',
    question: 'Are public community plugins pre-screened?',
    shortQuestion: '"Do open plugins get screened?"',
    citedPage: '[p.6]',
    citedLabel: 'p.6 Permission claim ★',
    answer: 'Report states community plugins execute with local tool trust.',
    verdict: 'challenged',
    verdictBadge: 'Challenged by newer evidence',
    verdictDetail: 'Follow-up security reports identified 341 malicious community packages.',
  },
  {
    id: 'rename',
    question: 'Why did the framework change its name?',
    shortQuestion: '"Why was it renamed twice?"',
    citedPage: '[p.2]',
    citedLabel: 'p.2 Trademark timeline ★',
    answer: 'Trademark notice led Clawdbot → Moltbot (Jan 27) → OpenClaw (Jan 30).',
    verdict: 'supported',
    verdictBadge: 'Supported by newer evidence',
    verdictDetail: 'Public release changelogs match the documented January 30 transition.',
  },
  {
    id: 'pricing',
    question: 'Does the study evaluate long-term cloud pricing?',
    shortQuestion: '"Any 2027 cloud pricing data?"',
    citedPage: '[p.9]',
    citedLabel: 'p.9 Scope limits ★',
    answer: 'Paper notes deployment on a self-hosted gateway without multi-year cost projection.',
    verdict: 'insufficient',
    verdictBadge: 'Insufficient evidence',
    verdictDetail: 'Neither original report nor follow-up releases contain long-term billing logs.',
  },
];

const IRPA_META: Record<string, InspectableNodeMeta> = {
  paper: {
    id: 'paper',
    label: 'Source research paper',
    description: 'Ingests academic reports cleanly and indexes relevant passages with page coordinates.',
    techTag: 'PyMuPDF + LangChain + Qdrant',
  },
  passages: {
    id: 'passages',
    label: 'Highlighted passages',
    description: 'Pinpoints only the relevant sections rather than stuffing entire PDFs into prompts.',
    techTag: '768-dim FastEmbed semantic search',
  },
  answer: {
    id: 'answer',
    label: 'Cited answer',
    description: 'Presents concise conclusions tethered directly to numbered source pages.',
    techTag: 'LangGraph Pydantic grader',
  },
  newer: {
    id: 'newer',
    label: 'Newer evidence source',
    description: 'Cross-checks older document claims against newer public literature or disclosures.',
    techTag: 'Tavily verification route',
  },
  verdict: {
    id: 'verdict',
    label: 'Verification outcome',
    description: 'Flags clearly when new evidence supports, challenges, or leaves a claim unproven.',
    techTag: 'Claim-vs-evidence comparison',
  },
};

const STAGE_LABELS = [
  'Stage 1/8 · Sample research document loads',
  'Stage 2/8 · Question enters retrieval stage',
  'Stage 3/8 · Relevant passage illuminates in paper',
  'Stage 4/8 · Evidence flows toward answer card',
  'Stage 5/8 · Grounded answer appears with citation',
  'Stage 6/8 · Newer research document enters for comparison',
  'Stage 7/8 · Original claim compared against newer evidence',
  'Stage 8/8 · Verification verdict highlighted',
];

export const ResearchAssistantCard: React.FC<StackedProjectCardProps> = ({
  storyProgress,
  isActive,
  isCovered,
  reducedMotion = false,
  cardRef,
  zIndex,
}) => {
  const [selectedQId, setSelectedQId] = useState<string>('plugins');
  const [manualOverride, setManualOverride] = useState(false);
  const [verifyOpen, setVerifyOpen] = useState(true);
  const [citationFlash, setCitationFlash] = useState(false);
  const [replayStage, setReplayStage] = useState<number | null>(null);
  const [inspected, setInspected] = useState<string>('passages');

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

  const activeQuery = SAMPLE_QUERIES.find((q) => q.id === selectedQId) ?? SAMPLE_QUERIES[0];
  const showQuestion = manualOverride || effectiveStage >= 2;
  const highlightPassage = manualOverride || effectiveStage >= 3;
  const showAnswer = manualOverride || effectiveStage >= 5;
  const showNewerDoc = manualOverride ? verifyOpen : effectiveStage >= 6;
  const showVerdict = manualOverride ? verifyOpen : effectiveStage >= 8;

  const verdictSemantic =
    activeQuery.verdict === 'supported'
      ? 'success'
      : activeQuery.verdict === 'challenged'
      ? 'warning'
      : 'idle';

  const handleSelectQuestion = (id: string) => {
    setSelectedQId(id);
    setManualOverride(true);
    setVerifyOpen(true);
    setReplayStage(null);
    setInspected('passages');
  };

  const handleCheckNewer = () => {
    setManualOverride(true);
    setReplayStage(null);
    setVerifyOpen((prev) => !prev);
    setInspected('newer');
  };

  const handleInspectCitation = () => {
    setManualOverride(true);
    setInspected('paper');
    setCitationFlash(true);
    window.setTimeout(() => setCitationFlash(false), 900);
  };

  const handleReplay = () => {
    setManualOverride(false);
    setVerifyOpen(true);
    setInspected('passages');
    setReplayStage(1);
  };

  return (
    <ProjectCardShell
      projectNum="02"
      anchorId="research-assistant"
      slug="irpa"
      shortTitle="Research Paper Assistant"
      category="Agentic AI & Document Intelligence"
      question="What if a research paper you are reading is already outdated?"
      explanation="I built an AI assistant that finds answers in research papers and checks their claims against newer evidence."
      achievement="0.981 faithfulness score across 10 DeepEval test examples"
      technologies={['LangGraph', 'Qdrant', 'Tavily', 'DeepEval']}
      isActive={isActive}
      isCovered={isCovered}
      cardRef={cardRef}
      zIndex={zIndex}
    >
      <div className="space-y-3">
        {/* Controls Row: Question selector + Check newer evidence + Replay */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Sample research questions">
            {SAMPLE_QUERIES.map((q) => (
              <button
                key={q.id}
                type="button"
                onClick={() => handleSelectQuestion(q.id)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                  selectedQId === q.id
                    ? 'border-primary bg-primary/12 text-foreground'
                    : 'border-border bg-secondary/40 text-muted-foreground hover:text-foreground'
                }`}
              >
                {q.id === 'plugins' ? 'Plugin audit' : q.id === 'rename' ? 'Name change' : 'Pricing scope'}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleCheckNewer}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium border transition-colors active:scale-[0.98] ${
                verifyOpen && showNewerDoc
                  ? 'border-amber-500/45 bg-amber-500/12 text-amber-700 dark:text-amber-300'
                  : 'border-primary/40 bg-primary/12 text-primary hover:bg-primary/20'
              }`}
            >
              <FileCheck2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{showNewerDoc ? 'Hide newer check' : 'Check newer evidence'}</span>
            </button>

            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex items-center gap-1 px-2 py-1.5 rounded-md text-xs font-medium border border-border bg-secondary/40 text-muted-foreground hover:text-foreground transition-colors"
              title="Replay retrieval sequence"
            >
              <RotateCw className="w-3 h-3" aria-hidden="true" />
              <span>Replay</span>
            </button>
          </div>
        </div>

        {/* Distinct Document + Evidence Verification SVG Canvas */}
        <div className="rounded-xl border border-border bg-secondary/25 p-2 sm:p-2.5">
          <div className="flex items-center justify-between gap-2 pb-1 text-[10px] font-mono text-muted-foreground">
            <span>
              {manualOverride ? 'Illustrative sample trace · Click citation or nodes' : STAGE_LABELS[effectiveStage - 1]}
            </span>
            <button
              type="button"
              onClick={handleInspectCitation}
              className="text-primary hover:underline underline-offset-2"
            >
              Inspect {activeQuery.citedPage}
            </button>
          </div>

          <svg
            viewBox="0 0 612 246"
            className="w-full max-h-[186px] xl:max-h-[202px] h-auto"
            role="img"
            aria-label="Document verification diagram showing highlighted paper passages, grounded cited answer, and comparison with newer evidence"
          >
            {/* Question Pill entering Passage Retrieval */}
            <g transform="translate(206, 6)" opacity={showQuestion ? 1 : 0.25} style={{ transition: 'opacity 250ms ease' }}>
              <rect
                x="0"
                y="0"
                width="246"
                height="28"
                rx="14"
                fill="var(--diagram-soft-accent)"
                stroke="var(--accent-color)"
                strokeWidth="1.2"
              />
              <text x="14" y="18" fill="var(--text-primary)" fontSize="10" fontWeight="500">
                {activeQuery.shortQuestion}
              </text>
            </g>

            {/* Edges */}
            <ArchEdge d="M 106 94 L 146 94" state={highlightPassage ? 'active' : 'idle'} />
            <ArchEdge d="M 278 34 L 278 58" state={showQuestion ? 'active' : 'muted'} />
            <ArchEdge d="M 326 94 L 380 94" state={showAnswer ? 'success' : effectiveStage >= 4 ? 'active' : 'idle'} />
            <ArchEdge
              d="M 484 126 C 484 152, 336 150, 336 174"
              state={showNewerDoc ? verdictSemantic : 'muted'}
              dashed
            />
            <ArchEdge
              d="M 402 204 L 444 204"
              state={showVerdict ? verdictSemantic : 'muted'}
            />

            {/* 1. Original Research Paper SVG (Left upper) */}
            <g
              transform="translate(10, 44)"
              tabIndex={0}
              role="button"
              aria-label="Inspect source research paper"
              onClick={() => setInspected('paper')}
              className="cursor-pointer focus:outline-none"
            >
              <path
                d="M0 6 A6 6 0 0 1 6 0 H76 L96 18 V92 A6 6 0 0 1 90 98 H6 A6 6 0 0 1 0 92 Z"
                fill="var(--bg-elevated)"
                stroke={citationFlash || inspected === 'paper' ? 'var(--accent-color)' : 'var(--border-color)'}
                strokeWidth={citationFlash || inspected === 'paper' ? 1.8 : 1.3}
              />
              <path d="M76 0 V18 H96" fill="none" stroke="var(--border-color)" strokeWidth="1.2" />
              <text x="10" y="16" fill="var(--text-secondary)" fontSize="9" className="font-mono">
                PAPER PDF
              </text>
              <line x1="10" y1="28" x2="72" y2="28" stroke="var(--diagram-line)" strokeWidth="2.4" strokeLinecap="round" />
              <rect
                x="8"
                y="38"
                width="80"
                height="20"
                rx="3.5"
                fill={highlightPassage ? 'var(--diagram-soft-accent)' : 'transparent'}
                stroke={highlightPassage ? 'var(--accent-color)' : 'var(--diagram-line)'}
                strokeWidth={citationFlash ? 1.8 : 1.1}
              />
              <text x="12" y="51" fill="var(--text-primary)" fontSize="9" fontWeight="600">
                Highlighted claim
              </text>
              <line x1="10" y1="70" x2="80" y2="70" stroke="var(--diagram-line)" strokeWidth="2.4" strokeLinecap="round" />
              <line x1="10" y1="81" x2="64" y2="81" stroke="var(--diagram-line)" strokeWidth="2.4" strokeLinecap="round" />
            </g>

            {/* 2. Extracted Key Passages (center-left) */}
            <g
              transform="translate(146, 56)"
              tabIndex={0}
              role="button"
              aria-label="Inspect passage retrieval"
              onClick={() => setInspected('passages')}
              className="cursor-pointer focus:outline-none"
            >
              <rect
                x="0"
                y="0"
                width="180"
                height="82"
                rx="9"
                fill="var(--bg-elevated)"
                stroke={inspected === 'passages' || highlightPassage ? 'var(--accent-color)' : 'var(--border-color)'}
                strokeWidth="1.4"
              />
              <text x="12" y="18" fill="var(--text-primary)" fontSize="11" fontWeight="600">
                Relevant evidence
              </text>
              <rect x="12" y="26" width="156" height="14" rx="3" fill="var(--bg-subtle)" />
              <text x="17" y="36" fill="var(--text-secondary)" fontSize="9" className="font-mono">
                p.2 History &amp; context
              </text>
              <rect
                x="12"
                y="43"
                width="156"
                height="16"
                rx="3"
                fill={highlightPassage ? 'var(--diagram-soft-accent)' : 'var(--bg-subtle)'}
                stroke={highlightPassage ? 'var(--accent-color)' : 'transparent'}
                strokeWidth="1"
              />
              <text x="17" y="54" fill="var(--text-primary)" fontSize="9" className="font-mono" fontWeight="600">
                {activeQuery.citedLabel}
              </text>
              <rect x="12" y="62" width="156" height="13" rx="3" fill="var(--bg-subtle)" />
              <text x="17" y="71" fill="var(--text-secondary)" fontSize="9" className="font-mono">
                p.9 Methodology limits
              </text>
            </g>

            {/* 3. Grounded Answer Card (upper right) */}
            <ArchNode
              id="answer"
              x={380}
              y={66}
              w={220}
              h={60}
              label="Cited answer"
              sublabel={showAnswer ? `Source ${activeQuery.citedPage} attached` : 'Synthesizing...'}
              icon="check"
              state={showAnswer ? 'success' : 'idle'}
              selected={inspected === 'answer'}
              onInspect={setInspected}
            />

            {/* 4. Newer Follow-Up Document + Verification Outcome (bottom row) */}
            <g
              transform="translate(146, 174)"
              opacity={showNewerDoc ? 1 : 0.48}
              tabIndex={0}
              role="button"
              aria-label="Inspect newer evidence document"
              onClick={() => setInspected('newer')}
              className="cursor-pointer focus:outline-none"
              style={{ transition: 'opacity 250ms ease' }}
            >
              <path
                d="M0 5 A5 5 0 0 1 5 0 H242 L256 14 V54 A5 5 0 0 1 251 59 H5 A5 5 0 0 1 0 54 Z"
                fill="var(--bg-elevated)"
                stroke={showNewerDoc ? '#F59E0B' : 'var(--border-color)'}
                strokeWidth={showNewerDoc ? 1.5 : 1.2}
              />
              <text x="12" y="18" fill="var(--text-primary)" fontSize="10.5" fontWeight="600">
                Newer follow-up source
              </text>
              <text x="12" y="34" fill="var(--text-secondary)" fontSize="9.5" className="font-mono">
                Illustrative cross-check record
              </text>
              <text x="12" y="48" fill="var(--accent-color)" fontSize="8.5" className="font-mono">
                Comparing original {activeQuery.citedPage} vs follow-up
              </text>
            </g>

            <ArchNode
              id="verdict"
              x={444}
              y={178}
              w={156}
              h={54}
              label="Claim check"
              sublabel={
                showVerdict
                  ? activeQuery.verdict === 'challenged'
                    ? 'Challenged'
                    : activeQuery.verdict === 'supported'
                    ? 'Supported'
                    : 'Insufficient'
                  : 'Waiting'
              }
              icon="verify"
              state={showVerdict ? verdictSemantic : 'muted'}
              selected={inspected === 'verdict'}
              onInspect={setInspected}
            />
          </svg>
        </div>

        {/* Highlighted Final Answer & Verification Banner */}
        <div
          className={`rounded-lg px-3 py-1.5 text-xs border space-y-0.5 ${
            showVerdict && activeQuery.verdict === 'challenged'
              ? 'border-amber-500/40 bg-amber-500/10 text-foreground'
              : 'border-border bg-secondary/40 text-foreground'
          }`}
          aria-live="polite"
        >
          <p className="font-medium">
            {showVerdict
              ? `${activeQuery.verdictBadge}: ${activeQuery.verdictDetail}`
              : `${activeQuery.citedPage} ${activeQuery.answer}`}
          </p>
        </div>

        <ArchTooltip
          node={IRPA_META[inspected] ?? IRPA_META.passages}
          className="py-1.5 px-2.5 text-[11px]"
        />
      </div>
    </ProjectCardShell>
  );
};
