import React, { Suspense, lazy, useEffect, useState } from 'react';
import { ArrowLeft, ArrowUpRight, ChevronDown, ChevronUp, Github, Play, Square } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import RobotArmSimulation from '@/components/RobotArmSimulation';
import ResearchAssistantCaseDemo from '@/components/case-study/ResearchAssistantCaseDemo';
import FinancialAnalystCaseDemo from '@/components/case-study/FinancialAnalystCaseDemo';
import BilingualSlmCaseDemo from '@/components/case-study/BilingualSlmCaseDemo';
import { CASE_STUDIES } from '@/data/portfolio';
import { cn } from '@/lib/utils';
import { applyRouteSeo } from '@/lib/seo';

const GatewaySimulator = lazy(() => import('@/components/GatewaySimulator'));
const SlmAblationChart = lazy(() => import('@/components/SlmAblationChart'));

const CaseStudy: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const study = slug ? CASE_STUDIES[slug] : undefined;

  const [activeStageId, setActiveStageId] = useState<string>('');
  const [showTechArch, setShowTechArch] = useState(false);
  const [isPlayingTrace, setIsPlayingTrace] = useState(false);
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    architecture: true,
    decisions: true,
    evaluation: true,
    technical: false,
    improve: false,
  });

  useEffect(() => {
    window.scrollTo(0, 0);
    setShowTechArch(false);
    setIsPlayingTrace(false);
    if (!study) {
      return applyRouteSeo({
        title: 'Case Study Not Found — Rohan Datusalia',
        description: 'The requested engineering case study route was not found.',
        path: slug ? `/work/${slug}` : '/work',
        noindex: true,
      });
    }

    setActiveStageId(study.architectureSteps[0]?.id ?? '');
    return applyRouteSeo({
      title: `${study.title} — Rohan Datusalia`,
      description: study.tagline,
      path: `/work/${study.slug}`,
      type: 'article',
      structuredData: {
        '@type': 'SoftwareSourceCode',
        name: study.title,
        description: study.tagline,
        codeRepository: study.repoUrl,
        programmingLanguage: study.technologies.slice(0, 5),
        author: {
          '@type': 'Person',
          name: 'Rohan Datusalia',
          url: window.location.origin,
        },
      },
    });
  }, [study, slug]);

  useEffect(() => {
    if (!isPlayingTrace || !study) return;
    const steps = study.architectureSteps;
    if (steps.length === 0) return;

    const timer = window.setInterval(() => {
      setActiveStageId((curr) => {
        const idx = steps.findIndex((s) => s.id === curr);
        const nextIdx = idx + 1;
        if (nextIdx >= steps.length) {
          setIsPlayingTrace(false);
          return steps[0].id;
        }
        return steps[nextIdx].id;
      });
    }, 1450);

    return () => window.clearInterval(timer);
  }, [isPlayingTrace, study]);

  const handleBack = () => {
    const saved =
      sessionStorage.getItem('homeScrollY') ?? sessionStorage.getItem('lastHomeScrollY');
    if (saved && Number(saved) > 0) sessionStorage.setItem('homeScrollY', saved);
    navigate('/');
  };

  const toggleSection = (key: string) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  if (!study) {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col">
        <Navbar />
        <main className="flex-1 editorial-container py-24 space-y-4">
          <p className="font-mono text-xs text-primary">404</p>
          <h1 className="section-heading font-semibold">Case study not found</h1>
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline">
            <ArrowLeft className="h-4 w-4" />
            Return home
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const activeStage =
    study.architectureSteps.find((s) => s.id === activeStageId) ?? study.architectureSteps[0];

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Navbar />

      <main id="main-content" className="flex-1 py-10 sm:py-16">
        <div className="editorial-container max-w-4xl space-y-10">
          {/* Back Link */}
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to overview
          </button>

          {/* Header */}
          <header className="space-y-4">
            <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-muted-foreground">
              <span className="text-primary">{study.category}</span>
              <span>·</span>
              <span>{study.timeframe}</span>
            </div>

            <h1 className="section-heading font-semibold text-foreground">{study.title}</h1>
            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
              {study.tagline}
            </p>
            <p className="text-xs text-muted-foreground">{study.roleOrContext}</p>

            <div className="flex flex-wrap items-center gap-4 pt-2 text-sm">
              <a
                href={study.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-primary-foreground font-medium hover:opacity-90 transition-opacity"
              >
                <Github className="h-4 w-4" />
                Source on GitHub
              </a>

              {study.demoUrl && (
                <a
                  href={study.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-border text-foreground hover:border-primary/60 transition-colors"
                >
                  {study.demoLabel ?? 'Watch Demo'}
                  <ArrowUpRight className="h-4 w-4 text-primary" />
                </a>
              )}
            </div>
          </header>

          {/* 1. Strong Project Visual */}
          <section aria-label="Project visual demonstration">
            {study.slug === 'intent2motion' && <RobotArmSimulation />}
            {study.slug === 'inferencehub' && (
              <Suspense
                fallback={
                  <div className="rounded-xl border border-border bg-card p-6 text-xs text-muted-foreground">
                    Loading interactive gateway simulator...
                  </div>
                }
              >
                <GatewaySimulator />
              </Suspense>
            )}
            {study.slug === 'bilingual-slm' && (
              <div className="space-y-6">
                <BilingualSlmCaseDemo embedded />
                <Suspense
                  fallback={
                    <div className="rounded-xl border border-border bg-card p-6 text-xs text-muted-foreground">
                      Loading ablation chart...
                    </div>
                  }
                >
                  <SlmAblationChart />
                </Suspense>
              </div>
            )}
            {study.slug === 'irpa' && <ResearchAssistantCaseDemo embedded />}
            {study.slug === 'financial-analyst-mcp' && <FinancialAnalystCaseDemo embedded />}
          </section>

          {/* 2. Outcome, Problem & Motivation */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
            <div className="space-y-2">
              <h2 className="font-mono text-xs uppercase tracking-wider text-primary">Outcome</h2>
              <p className="text-sm sm:text-base text-foreground/95 leading-relaxed">
                {study.outcome}
              </p>
            </div>
            <div className="space-y-2">
              <h2 className="font-mono text-xs uppercase tracking-wider text-primary">Problem</h2>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                {study.problem}
              </p>
            </div>
          </div>

          <div className="rounded-lg border-l-2 border-primary/40 pl-4 py-1 space-y-1">
            <p className="font-mono text-[11px] uppercase tracking-wider text-primary">
              Why It Mattered
            </p>
            <p className="text-sm text-muted-foreground leading-relaxed">{study.motivation}</p>
          </div>

          <section className="space-y-3 pt-4 border-t border-border">
            <h2 className="font-mono text-xs uppercase tracking-wider text-primary">
              Individual Contribution
            </h2>
            <ul className="space-y-2.5 text-sm sm:text-base text-foreground/90">
              {study.contribution.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                  <span className="mt-2 h-1.5 w-1.5 rounded-full bg-primary flex-shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Progressive Disclosure Controls */}
          <div className="space-y-3 pt-2">
            {/* 5. Interactive Architecture Diagram */}
            <div className="rounded-xl border border-border bg-card overflow-hidden">
              <button
                type="button"
                onClick={() => toggleSection('architecture')}
                aria-expanded={openSections.architecture}
                className="w-full px-5 py-4 flex items-center justify-between text-left font-medium text-sm sm:text-base"
              >
                <span>Architecture &amp; Pipeline Diagram</span>
                {openSections.architecture ? (
                  <ChevronUp className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                )}
              </button>

              {openSections.architecture && (
                <div className="px-5 pb-5 space-y-4 border-t border-border pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm text-muted-foreground max-w-2xl">
                      {study.architectureSummary}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        if (isPlayingTrace) {
                          setIsPlayingTrace(false);
                        } else {
                          setActiveStageId(study.architectureSteps[0]?.id ?? '');
                          setIsPlayingTrace(true);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border border-primary/40 bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                    >
                      {isPlayingTrace ? (
                        <>
                          <Square className="w-3 h-3 fill-current" aria-hidden="true" />
                          <span>Stop trace</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                          <span>Trace sample request</span>
                        </>
                      )}
                    </button>
                  </div>

                  <p className="font-mono text-[11px] text-primary/90">{study.sampleTraceLabel}</p>

                  {/* Connected Visual Stage Selector */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {study.architectureSteps.map((step, i) => {
                      const active = step.id === activeStage?.id;
                      return (
                        <button
                          key={step.id}
                          type="button"
                          onClick={() => {
                            setIsPlayingTrace(false);
                            setActiveStageId(step.id);
                          }}
                          className={cn(
                            'p-3 rounded-lg border text-left transition-all',
                            active
                              ? 'border-primary bg-primary/10 shadow-sm'
                              : 'border-border bg-background/60 hover:border-primary/40'
                          )}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="font-mono text-[10px] text-primary">0{i + 1}</span>
                            {i < study.architectureSteps.length - 1 && (
                              <span
                                className="font-mono text-[11px] text-muted-foreground/60"
                                aria-hidden="true"
                              >
                                →
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-medium text-foreground leading-snug">
                            {showTechArch ? step.techLabel : step.plainLabel}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  {activeStage && (
                    <div className="rounded-lg border border-border bg-background/75 p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="font-mono text-xs text-primary">
                            {activeStage.techLabel} · {activeStage.module}
                          </p>
                          <p className="text-sm font-medium text-foreground mt-0.5">
                            {activeStage.plainLabel}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => setShowTechArch((prev) => !prev)}
                          className="text-xs font-medium text-primary hover:underline underline-offset-4"
                        >
                          {showTechArch ? 'Plain explanation' : 'Technical implementation'}
                        </button>
                      </div>

                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {showTechArch ? activeStage.techDetail : activeStage.plainDetail}
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-border/70 text-xs">
                        <div>
                          <span className="font-mono text-[10px] uppercase text-muted-foreground block">
                            Input
                          </span>
                          <span className="text-foreground/90 font-mono text-[11px]">
                            {activeStage.inputs}
                          </span>
                        </div>
                        <div>
                          <span className="font-mono text-[10px] uppercase text-muted-foreground block">
                            Output
                          </span>
                          <span className="text-foreground/90 font-mono text-[11px]">
                            {activeStage.outputs}
                          </span>
                        </div>
                      </div>

                      {activeStage.failureNote && (
                        <p className="text-xs text-amber-500/90 border-t border-border/60 pt-2">
                          <span className="font-mono uppercase text-[10px] mr-1.5">Edge / Failure:</span>
                          {activeStage.failureNote}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* 6. Design Decisions */}
            <div className="rounded-xl border border-border bg-card overflow-hidden">
              <button
                type="button"
                onClick={() => toggleSection('decisions')}
                aria-expanded={openSections.decisions}
                className="w-full px-5 py-4 flex items-center justify-between text-left font-medium text-sm sm:text-base"
              >
                <span>Design Decisions</span>
                {openSections.decisions ? (
                  <ChevronUp className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                )}
              </button>

              {openSections.decisions && (
                <div className="px-5 pb-5 space-y-4 border-t border-border pt-4">
                  {study.designDecisions.map((d) => (
                    <div key={d.title} className="space-y-1">
                      <h3 className="text-sm font-semibold text-foreground">{d.title}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">{d.detail}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 7. Evaluation */}
            <div className="rounded-xl border border-border bg-card overflow-hidden">
              <button
                type="button"
                onClick={() => toggleSection('evaluation')}
                aria-expanded={openSections.evaluation}
                className="w-full px-5 py-4 flex items-center justify-between text-left font-medium text-sm sm:text-base"
              >
                <span>Evidence &amp; Evaluation</span>
                {openSections.evaluation ? (
                  <ChevronUp className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                )}
              </button>

              {openSections.evaluation && (
                <div className="px-5 pb-5 space-y-4 border-t border-border pt-4">
                  <p className="text-sm text-muted-foreground">{study.evaluation.summary}</p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {study.evaluation.metrics.map((m) => (
                      <div key={m.label} className="rounded-lg border border-border bg-background/60 p-3">
                        <p className="font-mono text-base font-semibold text-foreground">{m.value}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{m.label}</p>
                        {m.note && (
                          <p className="text-[11px] text-muted-foreground/80 mt-1">{m.note}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* 8. Technical Details & Limitations */}
            <div className="rounded-xl border border-border bg-card overflow-hidden">
              <button
                type="button"
                onClick={() => toggleSection('technical')}
                aria-expanded={openSections.technical}
                className="w-full px-5 py-4 flex items-center justify-between text-left font-medium text-sm sm:text-base"
              >
                <span>Technical Details &amp; Limitations</span>
                {openSections.technical ? (
                  <ChevronUp className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                )}
              </button>

              {openSections.technical && (
                <div className="px-5 pb-5 space-y-4 border-t border-border pt-4">
                  <div className="flex flex-wrap gap-2">
                    {study.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="px-2.5 py-1 rounded-md border border-border bg-background text-xs font-mono text-foreground"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="space-y-1.5">
                    <p className="font-mono text-xs text-muted-foreground uppercase">Limitations</p>
                    <ul className="space-y-1 text-sm text-muted-foreground list-disc pl-5">
                      {study.limitations.map((lim, i) => (
                        <li key={i}>{lim}</li>
                      ))}
                    </ul>
                  </div>

                  {study.environmentNote && (
                    <p className="text-xs text-muted-foreground font-mono pt-1">
                      {study.environmentNote}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* 9. What I Would Improve */}
            <div className="rounded-xl border border-border bg-card overflow-hidden">
              <button
                type="button"
                onClick={() => toggleSection('improve')}
                aria-expanded={openSections.improve}
                className="w-full px-5 py-4 flex items-center justify-between text-left font-medium text-sm sm:text-base"
              >
                <span>What I Would Improve Next</span>
                {openSections.improve ? (
                  <ChevronUp className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                )}
              </button>

              {openSections.improve && (
                <div className="px-5 pb-5 border-t border-border pt-4">
                  <ul className="space-y-1.5 text-sm text-muted-foreground list-disc pl-5">
                    {study.improvements.map((imp, i) => (
                      <li key={i}>{imp}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default CaseStudy;
