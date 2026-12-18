import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUpRight,
  FileText,
  Languages,
  Network,
  TrendingUp,
} from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { InferenceHubCard } from './projects/InferenceHubCard';
import { ResearchAssistantCard } from './projects/ResearchAssistantCard';
import { BilingualSlmCard } from './projects/BilingualSlmCard';
import { FinancialAnalystCard } from './projects/FinancialAnalystCard';

gsap.registerPlugin(ScrollTrigger);

interface ProjectNavMeta {
  index: number;
  num: string;
  anchorId: string;
  aliasAnchorId?: string;
  shortNavName: string;
  icon: 'network' | 'doc' | 'lang' | 'chart';
}

const PROJECTS_META: ProjectNavMeta[] = [
  {
    index: 0,
    num: '01',
    anchorId: 'inferencehub',
    shortNavName: 'InferenceHub',
    icon: 'network',
  },
  {
    index: 1,
    num: '02',
    anchorId: 'research-assistant',
    shortNavName: 'Research Assistant',
    icon: 'doc',
  },
  {
    index: 2,
    num: '03',
    anchorId: 'bilingual-llm',
    aliasAnchorId: 'bilingual-slm',
    shortNavName: 'Bilingual LLM',
    icon: 'lang',
  },
  {
    index: 3,
    num: '04',
    anchorId: 'financial-analyst',
    shortNavName: 'Financial Analyst',
    icon: 'chart',
  },
];

// Master timeline units (total = 100)
const T0_END = 19; // Card 0 internal story (0..19)
const T0_TRANS_END = 27; // Transition 0 -> 1 (19..27)
const T1_END = 46; // Card 1 internal story (27..46)
const T1_TRANS_END = 54; // Transition 1 -> 2 (46..54)
const T2_END = 73; // Card 2 internal story (54..73)
const T2_TRANS_END = 81; // Transition 2 -> 3 (73..81)
const T3_END = 97; // Card 3 internal story (81..97), then 97..100 brief settle before unpin

// Direct jump normalized stops (lands each clicked project near its rich completed story state)
const DIRECT_STOPS = [0.16, 0.43, 0.70, 0.94];

function computeStateAtTimelineUnit(t: number): {
  activeIndex: number;
  coveredUpTo: number;
  stories: [number, number, number, number];
} {
  const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
  const quantize = (v: number) => Math.round(clamp01(v) * 40) / 40;

  const s0 = quantize(t / T0_END);
  const s1 = quantize((t - T0_TRANS_END) / (T1_END - T0_TRANS_END));
  const s2 = quantize((t - T1_TRANS_END) / (T2_END - T1_TRANS_END));
  const s3 = quantize((t - T2_TRANS_END) / (T3_END - T2_TRANS_END));

  let activeIndex = 0;
  if (t >= 77) activeIndex = 3;
  else if (t >= 50) activeIndex = 2;
  else if (t >= 23) activeIndex = 1;

  let coveredUpTo = -1;
  if (t >= 80) coveredUpTo = 2;
  else if (t >= 53) coveredUpTo = 1;
  else if (t >= 26) coveredUpTo = 0;

  return {
    activeIndex,
    coveredUpTo,
    stories: [s0, s1, s2, s3],
  };
}

function renderNavIcon(icon: ProjectNavMeta['icon'], active: boolean) {
  const cls = `w-3.5 h-3.5 shrink-0 transition-colors duration-200 ${
    active ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground'
  }`;
  switch (icon) {
    case 'network':
      return <Network className={cls} aria-hidden="true" />;
    case 'doc':
      return <FileText className={cls} aria-hidden="true" />;
    case 'lang':
      return <Languages className={cls} aria-hidden="true" />;
    case 'chart':
      return <TrendingUp className={cls} aria-hidden="true" />;
  }
}

function getIsPinnedEligible(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
    window.innerWidth >= 1024 &&
    window.innerHeight >= 600
  );
}

function getIsReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

const SelectedWork: React.FC = () => {
  const location = useLocation();
  const pinStageRef = useRef<HTMLDivElement>(null);
  const deckStageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([null, null, null, null]);
  const masterTlRef = useRef<gsap.core.Timeline | null>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
  const initialHashGraceRef = useRef<number>(Date.now());
  const isDirectJumpingRef = useRef<boolean>(false);

  const [usePinnedMode, setUsePinnedMode] = useState<boolean>(getIsPinnedEligible);
  const [reducedMotion, setReducedMotion] = useState<boolean>(getIsReducedMotion);
  const [activeIndex, setActiveIndex] = useState(0);
  const [coveredUpTo, setCoveredUpTo] = useState(-1);
  const [storyProgress, setStoryProgress] = useState<[number, number, number, number]>([
    0, 0, 0, 0,
  ]);
  const [cardHeight, setCardHeight] = useState<number>(460);
  const [deckFade, setDeckFade] = useState(false);

  // Desktop pinned eligibility: >= 1024px wide, >= 600px tall, normal motion preference
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const check = () => {
      const reduced = mq.matches;
      const wideEnough = window.innerWidth >= 1024;
      const tallEnough = window.innerHeight >= 600;
      setReducedMotion(reduced);
      setUsePinnedMode(!reduced && wideEnough && tallEnough);
    };

    check();
    window.addEventListener('resize', check, { passive: true });
    mq.addEventListener('change', check);
    return () => {
      window.removeEventListener('resize', check);
      mq.removeEventListener('change', check);
    };
  }, []);

  // Measure tallest intrinsic card grid so all 4 stacked cards share one uniform compact height
  useLayoutEffect(() => {
    if (!usePinnedMode) return;

    const measure = () => {
      const heights = cardRefs.current.map((el) => {
        const innerGrid = el?.firstElementChild as HTMLElement | null;
        return innerGrid ? innerGrid.offsetHeight : 0;
      });
      const maxH = Math.max(430, ...heights);
      setCardHeight((prev) => {
        if (Math.abs(prev - maxH) <= 2) return prev;
        requestAnimationFrame(() => ScrollTrigger.refresh());
        return maxH;
      });
    };

    measure();
    const ro = new ResizeObserver(measure);
    cardRefs.current.forEach((el) => {
      const innerGrid = el?.firstElementChild as HTMLElement | null;
      if (innerGrid) ro.observe(innerGrid);
    });
    window.addEventListener('resize', measure, { passive: true });

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [usePinnedMode]);

  // Master GSAP ScrollTrigger pinned timeline + nested chapter storytelling & physical card transitions
  useEffect(() => {
    if (!usePinnedMode || !pinStageRef.current) return;

    const stage = pinStageRef.current;
    const cards = cardRefs.current;
    if (!cards[0] || !cards[1] || !cards[2] || !cards[3]) return;

    const ctx = gsap.context(() => {
      const getOffstageY = () => Math.max(540, (deckStageRef.current?.offsetHeight ?? 500) + 40);

      // Initial rested deck state: Card 0 seated cleanly, Cards 1..3 held strictly below the deck clip edge
      gsap.set(cards, { transformOrigin: '50% 0%' });
      gsap.set(cards[0], { y: 0, scale: 1, opacity: 1 });
      gsap.set([cards[1], cards[2], cards[3]], { y: getOffstageY, scale: 1, opacity: 1 });

      const proxy = { s0: 0, s1: 0, s2: 0, s3: 0 };

      // Nested story timelines (pure chapter logic, coordinated by masterTl)
      const story0Tl = gsap.timeline().to(proxy, { s0: 1, duration: T0_END, ease: 'none' });
      const story1Tl = gsap
        .timeline()
        .to(proxy, { s1: 1, duration: T1_END - T0_TRANS_END, ease: 'none' });
      const story2Tl = gsap
        .timeline()
        .to(proxy, { s2: 1, duration: T2_END - T1_TRANS_END, ease: 'none' });
      const story3Tl = gsap
        .timeline()
        .to(proxy, { s3: 1, duration: T3_END - T2_TRANS_END, ease: 'none' });

      const tl = gsap.timeline({
        defaults: { overwrite: 'auto' },
        scrollTrigger: {
          trigger: stage,
          start: 'top 64px',
          end: () => '+=' + Math.round(window.innerHeight * 2.55),
          pin: true,
          pinSpacing: true,
          scrub: 0.45,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const t = self.progress * 100;
            const computed = computeStateAtTimelineUnit(t);

            setActiveIndex((prev) => (prev === computed.activeIndex ? prev : computed.activeIndex));
            setCoveredUpTo((prev) => (prev === computed.coveredUpTo ? prev : computed.coveredUpTo));
            setStoryProgress((prev) => {
              if (
                prev[0] === computed.stories[0] &&
                prev[1] === computed.stories[1] &&
                prev[2] === computed.stories[2] &&
                prev[3] === computed.stories[3]
              ) {
                return prev;
              }
              return computed.stories;
            });

            // Keep URL hash cleanly synced to active stacked card while scrolled inside showcase
            const scrollLockUntil =
              (window as unknown as { __portfolioScrollLockUntil?: number }).__portfolioScrollLockUntil ?? 0;
            if (
              self.isActive &&
              !isDirectJumpingRef.current &&
              Date.now() > scrollLockUntil &&
              Date.now() - initialHashGraceRef.current > 650
            ) {
              const targetHash = `#${PROJECTS_META[computed.activeIndex].anchorId}`;
              if (window.location.hash !== targetHash) {
                window.history.replaceState(null, '', targetHash);
              }
            }
          },
        },
      });

      masterTlRef.current = tl;
      scrollTriggerRef.current = tl.scrollTrigger ?? null;

      // Chapter 0 (0 .. 19)
      tl.addLabel('project-0', 0);
      tl.add(story0Tl, 0);

      // Transition 0 -> 1 (19 .. 27)
      tl.addLabel('transition-0-1', T0_END);
      tl.to(
        cards[0],
        {
          scale: 0.945,
          y: -9,
          opacity: 0.44,
          duration: T0_TRANS_END - T0_END,
          ease: 'power1.inOut',
        },
        T0_END
      );
      tl.fromTo(
        cards[1],
        { y: getOffstageY, scale: 1, opacity: 1 },
        { y: 0, scale: 1, opacity: 1, duration: T0_TRANS_END - T0_END, ease: 'power2.out' },
        T0_END
      );

      // Chapter 1 (27 .. 46)
      tl.addLabel('project-1', T0_TRANS_END);
      tl.add(story1Tl, T0_TRANS_END);

      // Transition 1 -> 2 (46 .. 54)
      tl.addLabel('transition-1-2', T1_END);
      tl.to(cards[0], { opacity: 0, duration: 2, ease: 'none' }, T1_END);
      tl.to(
        cards[1],
        {
          scale: 0.945,
          y: -9,
          opacity: 0.44,
          duration: T1_TRANS_END - T1_END,
          ease: 'power1.inOut',
        },
        T1_END
      );
      tl.fromTo(
        cards[2],
        { y: getOffstageY, scale: 1, opacity: 1 },
        { y: 0, scale: 1, opacity: 1, duration: T1_TRANS_END - T1_END, ease: 'power2.out' },
        T1_END
      );

      // Chapter 2 (54 .. 73)
      tl.addLabel('project-2', T1_TRANS_END);
      tl.add(story2Tl, T1_TRANS_END);

      // Transition 2 -> 3 (73 .. 81)
      tl.addLabel('transition-2-3', T2_END);
      tl.to(cards[1], { opacity: 0, duration: 2, ease: 'none' }, T2_END);
      tl.to(
        cards[2],
        {
          scale: 0.945,
          y: -9,
          opacity: 0.44,
          duration: T2_TRANS_END - T2_END,
          ease: 'power1.inOut',
        },
        T2_END
      );
      tl.fromTo(
        cards[3],
        { y: getOffstageY, scale: 1, opacity: 1 },
        { y: 0, scale: 1, opacity: 1, duration: T2_TRANS_END - T2_END, ease: 'power2.out' },
        T2_END
      );

      // Chapter 3 (81 .. 97) + 3-unit settle before release
      tl.addLabel('project-3', T2_TRANS_END);
      tl.add(story3Tl, T2_TRANS_END);
      tl.to({}, { duration: 100 - T3_END }, T3_END);
    }, stage);

    // Ensure downstream sections (About, Contact) recalculate cleanly with the new pinSpacer
    ScrollTrigger.refresh();

    // If returning from a case study with a saved homeScrollY, restore after pinSpacer lays out so browser never clamps to unpinned height
    const pendingRestore = (window as unknown as { __restoreScrollY?: number }).__restoreScrollY;
    let r1: number | null = null;
    let r2: number | null = null;
    if (pendingRestore && pendingRestore > 0 && scrollTriggerRef.current && masterTlRef.current) {
      delete (window as unknown as { __restoreScrollY?: number }).__restoreScrollY;
      const st = scrollTriggerRef.current;
      const tl = masterTlRef.current;

      const applyRestore = () => {
        ScrollTrigger.refresh();
        window.scrollTo({ top: pendingRestore, behavior: 'auto' });
        st.update();
        const restoredProg = Math.max(
          0,
          Math.min(1, (pendingRestore - st.start) / Math.max(1, st.end - st.start))
        );
        st.getTween()?.progress(1);
        tl.progress(restoredProg, true);
        const snap = computeStateAtTimelineUnit(restoredProg * 100);
        setActiveIndex(snap.activeIndex);
        setCoveredUpTo(snap.coveredUpTo);
        setStoryProgress(snap.stories);
        if (pendingRestore >= st.start && pendingRestore <= st.end) {
          const targetHash = `#${PROJECTS_META[snap.activeIndex].anchorId}`;
          if (window.location.hash !== targetHash) {
            window.history.replaceState(null, '', targetHash);
          }
        }
      };

      r1 = requestAnimationFrame(() => {
        applyRestore();
        r2 = requestAnimationFrame(applyRestore);
      });
    }

    return () => {
      if (r1 !== null) cancelAnimationFrame(r1);
      if (r2 !== null) cancelAnimationFrame(r2);
      masterTlRef.current = null;
      scrollTriggerRef.current = null;
      ctx.revert();
    };
  }, [usePinnedMode]);

  // Subtle mobile / reduced-motion entrance animations without pinning
  useEffect(() => {
    if (usePinnedMode || reducedMotion || !pinStageRef.current) return;
    const items = pinStageRef.current.querySelectorAll<HTMLElement>('[data-fallback-card]');
    const ctx = gsap.context(() => {
      items.forEach((item) => {
        gsap.from(item, {
          y: 18,
          opacity: 0,
          duration: 0.45,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: item,
            start: 'top 88%',
            once: true,
          },
        });
      });
    }, pinStageRef.current);
    return () => ctx.revert();
  }, [usePinnedMode, reducedMotion]);

  // Direct navigator jump: synchronizes scroll + timeline without flashing intermediate cards
  const jumpToProject = useCallback(
    (idx: number) => {
      const targetMeta = PROJECTS_META[idx];
      if (!targetMeta) return;

      if (!usePinnedMode) {
        const el = document.getElementById(targetMeta.anchorId);
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY - 76;
          window.scrollTo({ top: Math.max(0, top), behavior: reducedMotion ? 'auto' : 'smooth' });
        }
        return;
      }

      const st = scrollTriggerRef.current;
      const tl = masterTlRef.current;
      if (!st || !tl) return;

      const stop = DIRECT_STOPS[idx] ?? 0.16;
      const targetY = st.start + stop * (st.end - st.start);

      isDirectJumpingRef.current = true;
      setDeckFade(true);
      window.history.replaceState(null, '', `#${targetMeta.anchorId}`);
      window.scrollTo({ top: targetY, behavior: 'auto' });

      // Flush ScrollTrigger & force scrub tween immediately to destination so intermediate cards don't sweep across
      st.update();
      const scrubTween = st.getTween();
      if (scrubTween) {
        scrubTween.progress(1);
      }
      tl.progress(stop, true);

      const snapState = computeStateAtTimelineUnit(stop * 100);
      setActiveIndex(snapState.activeIndex);
      setCoveredUpTo(snapState.coveredUpTo);
      setStoryProgress(snapState.stories);

      window.setTimeout(() => {
        setDeckFade(false);
        isDirectJumpingRef.current = false;
      }, 160);
    },
    [usePinnedMode, reducedMotion]
  );

  // Sync URL hashes (#inferencehub, #research-assistant, #bilingual-llm, #bilingual-slm, #financial-analyst)
  useEffect(() => {
    const hash = location.hash.replace('#', '');
    if (!hash) return;
    const match = PROJECTS_META.find(
      (p) => p.anchorId === hash || p.aliasAnchorId === hash
    );
    if (!match) return;

    initialHashGraceRef.current = Date.now();
    const timer = window.setTimeout(() => {
      jumpToProject(match.index);
    }, 90);
    return () => window.clearTimeout(timer);
  }, [location.hash, jumpToProject]);

  const handleSkipToTools = () => {
    const toolsHeading = document.getElementById('tools-heading');
    if (toolsHeading) {
      const targetY = toolsHeading.getBoundingClientRect().top + window.scrollY - 84;
      (window as unknown as { __portfolioScrollLockUntil?: number }).__portfolioScrollLockUntil =
        Date.now() + (reducedMotion ? 250 : 1200);
      window.history.replaceState(null, '', '#tools-heading');
      window.scrollTo({ top: Math.max(0, targetY), behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  };

  return (
    <section
      id="projects"
      aria-labelledby="selected-work-heading"
      className="hairline-rule relative scroll-mt-16"
    >
      <div id="work" className="sr-only" aria-hidden="true" />

      {usePinnedMode ? (
        <div
          ref={pinStageRef}
          className="editorial-container pt-2 pb-2 xl:pt-3 xl:pb-3"
        >
          {/* Compact Top Row */}
          <div className="flex items-center justify-between gap-4 pb-1.5">
            <div className="flex items-baseline gap-3">
              <h2
                id="selected-work-heading"
                className="text-lg sm:text-xl font-semibold tracking-tight text-foreground"
              >
                Selected Work
              </h2>
              <span className="font-mono text-xs text-primary font-medium tabular-nums">
                0{activeIndex + 1} / 04
              </span>
              <span className="hidden xl:inline-block h-3 w-px bg-border" aria-hidden="true" />
              <Link
                to="/projects"
                onClick={() => sessionStorage.setItem('homeScrollY', String(window.scrollY))}
                className="hidden sm:inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-primary transition-colors"
              >
                Full archive
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>

            <button
              type="button"
              onClick={handleSkipToTools}
              className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground hover:text-foreground transition-colors"
            >
              Skip to tools
              <ArrowDown className="w-3 h-3" aria-hidden="true" />
            </button>
          </div>

          {/* Compact Single-Row Horizontal Project Navigator */}
          <nav aria-label="Selected projects navigator" className="relative mb-1">
            <div className="grid grid-cols-4 gap-1.5 sm:gap-2 pb-1.5 border-b border-border/80">
              {PROJECTS_META.map((item) => {
                const isActive = activeIndex === item.index;
                return (
                  <button
                    key={item.anchorId}
                    type="button"
                    onClick={() => jumpToProject(item.index)}
                    aria-current={isActive ? 'step' : undefined}
                    className={`group flex items-center justify-between gap-2 px-2.5 py-1 rounded-md text-left transition-colors ${
                      isActive
                        ? 'bg-primary/10 text-foreground'
                        : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span
                        className={`font-mono text-[11px] shrink-0 ${
                          isActive ? 'text-primary font-semibold' : 'text-muted-foreground/80'
                        }`}
                      >
                        {item.num}
                      </span>
                      {renderNavIcon(item.icon, isActive)}
                      <span
                        className={`text-xs sm:text-[13px] truncate ${
                          isActive ? 'font-semibold text-foreground' : 'font-medium'
                        }`}
                      >
                        {item.shortNavName}
                      </span>
                    </span>

                    <span
                      className={`hidden xl:inline font-mono text-[10px] tabular-nums shrink-0 ${
                        isActive ? 'text-primary' : 'text-transparent'
                      }`}
                      aria-hidden="true"
                    >
                      {Math.round(storyProgress[item.index] * 100)}%
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Smooth sliding indicator bar */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 left-0 h-[2px] w-1/4 bg-primary transition-transform duration-300 ease-out"
              style={{ transform: `translateX(${activeIndex * 100}%)` }}
            />
          </nav>

          {/* Clipped Physical Stacked-Card Deck Stage */}
          <div
            ref={deckStageRef}
            className={`relative overflow-hidden px-3 -mx-3 transition-opacity duration-150 ${
              deckFade ? 'opacity-85' : 'opacity-100'
            }`}
            style={{ height: `${cardHeight + 20}px` }}
          >
            {/* Card 01 — InferenceHub (pointer-events-none wrapper prevents invisible click capture) */}
            <div className="pointer-events-none absolute inset-x-3 top-2.5" style={{ zIndex: 10, height: `${cardHeight}px` }}>
              <InferenceHubCard
                cardRef={(el) => {
                  cardRefs.current[0] = el;
                }}
                zIndex={10}
                storyProgress={storyProgress[0]}
                isActive={activeIndex === 0}
                isCovered={coveredUpTo >= 0}
                reducedMotion={reducedMotion}
              />
            </div>

            {/* Card 02 — Research Paper Assistant */}
            <div className="pointer-events-none absolute inset-x-3 top-2.5" style={{ zIndex: 20, height: `${cardHeight}px` }}>
              <ResearchAssistantCard
                cardRef={(el) => {
                  cardRefs.current[1] = el;
                }}
                zIndex={20}
                storyProgress={storyProgress[1]}
                isActive={activeIndex === 1}
                isCovered={coveredUpTo >= 1}
                reducedMotion={reducedMotion}
              />
            </div>

            {/* Card 03 — Bilingual Small Language Model (includes #bilingual-slm alias) */}
            <div id="bilingual-slm" className="sr-only" aria-hidden="true" />
            <div className="pointer-events-none absolute inset-x-3 top-2.5" style={{ zIndex: 30, height: `${cardHeight}px` }}>
              <BilingualSlmCard
                cardRef={(el) => {
                  cardRefs.current[2] = el;
                }}
                zIndex={30}
                storyProgress={storyProgress[2]}
                isActive={activeIndex === 2}
                isCovered={coveredUpTo >= 2}
                reducedMotion={reducedMotion}
              />
            </div>

            {/* Card 04 — AI Financial Analyst */}
            <div className="pointer-events-none absolute inset-x-3 top-2.5" style={{ zIndex: 40, height: `${cardHeight}px` }}>
              <FinancialAnalystCard
                cardRef={(el) => {
                  cardRefs.current[3] = el;
                }}
                zIndex={40}
                storyProgress={storyProgress[3]}
                isActive={activeIndex === 3}
                isCovered={false}
                reducedMotion={reducedMotion}
              />
            </div>
          </div>
        </div>
      ) : (
        /* Tablet / Mobile / Reduced-Motion Clean Independent Card Stack */
        <div ref={pinStageRef} className="editorial-container py-12 sm:py-16 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1">
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-primary">
                Selected Work
              </p>
              <h2
                id="selected-work-heading"
                className="section-heading font-semibold text-foreground"
              >
                Four shipped AI systems.
              </h2>
            </div>

            <Link
              to="/projects"
              onClick={() => sessionStorage.setItem('homeScrollY', String(window.scrollY))}
              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline underline-offset-4"
            >
              View full archive
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="flex flex-wrap gap-2" aria-label="Jump to project">
            {PROJECTS_META.map((item) => (
              <button
                key={item.anchorId}
                type="button"
                onClick={() => jumpToProject(item.index)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-border bg-card text-xs font-medium text-muted-foreground hover:text-primary hover:border-primary/40 transition-colors"
              >
                <span className="font-mono text-[10px] text-primary">{item.num}</span>
                <span>{item.shortNavName}</span>
              </button>
            ))}
          </div>

          <div className="space-y-8">
            <div data-fallback-card>
              <InferenceHubCard
                storyProgress={1}
                isActive={true}
                isCovered={false}
                reducedMotion={reducedMotion}
              />
            </div>
            <div data-fallback-card>
              <ResearchAssistantCard
                storyProgress={1}
                isActive={true}
                isCovered={false}
                reducedMotion={reducedMotion}
              />
            </div>
            <div id="bilingual-slm" data-fallback-card>
              <BilingualSlmCard
                storyProgress={1}
                isActive={true}
                isCovered={false}
                reducedMotion={reducedMotion}
              />
            </div>
            <div data-fallback-card>
              <FinancialAnalystCard
                storyProgress={1}
                isActive={true}
                isCovered={false}
                reducedMotion={reducedMotion}
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default SelectedWork;
