import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Github } from 'lucide-react';
import { CASE_STUDIES } from '@/data/portfolio';

export interface ProjectCardShellProps {
  projectNum: string;
  anchorId: string;
  slug: keyof typeof CASE_STUDIES;
  shortTitle: string;
  category: string;
  question: string;
  explanation: string;
  achievement: string;
  technologies: string[];
  isCovered?: boolean;
  isActive?: boolean;
  cardRef?: React.Ref<HTMLElement>;
  zIndex?: number;
  children: React.ReactNode;
}

export const ProjectCardShell: React.FC<ProjectCardShellProps> = ({
  projectNum,
  anchorId,
  slug,
  shortTitle,
  category,
  question,
  explanation,
  achievement,
  technologies,
  isCovered = false,
  isActive = true,
  cardRef,
  zIndex = 10,
  children,
}) => {
  const study = CASE_STUDIES[slug];
  const localRef = useRef<HTMLElement | null>(null);
  const interactive = isActive && !isCovered;

  useEffect(() => {
    const el = localRef.current;
    if (!el) return;
    if (!interactive) {
      el.setAttribute('inert', '');
    } else {
      el.removeAttribute('inert');
    }
  }, [interactive]);

  const setCombinedRef = (node: HTMLElement | null) => {
    localRef.current = node;
    if (typeof cardRef === 'function') {
      cardRef(node);
    } else if (cardRef && 'current' in cardRef) {
      (cardRef as React.MutableRefObject<HTMLElement | null>).current = node;
    }
  };

  return (
    <article
      ref={setCombinedRef}
      id={anchorId}
      aria-hidden={!interactive || undefined}
      style={{ zIndex }}
      className={`w-full lg:h-full lg:flex lg:items-center rounded-2xl border bg-card text-card-foreground transition-shadow duration-300 ${
        interactive
          ? 'border-border shadow-[0_-10px_28px_-12px_rgba(11,13,16,0.16),0_20px_50px_-15px_rgba(11,13,16,0.22)] dark:shadow-[0_-14px_32px_-12px_rgba(0,0,0,0.75),0_24px_60px_-16px_rgba(0,0,0,0.85)] ring-1 ring-black/[0.04] dark:ring-white/[0.05] pointer-events-auto'
          : 'border-border/80 shadow-md brightness-[0.97] dark:brightness-90 pointer-events-none select-none'
      } will-change-transform`}
    >
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 p-4 lg:p-4 xl:p-5 items-center">
        {/* LEFT COLUMN (~38% -> 5 cols): Independent Project Story & Proof */}
        <div className="lg:col-span-5 space-y-2.5 xl:space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-primary font-medium">
              Project {projectNum} / 04
            </span>
            <span className="font-mono text-[11px] text-muted-foreground">{category}</span>
          </div>

          <h3 className="text-xl sm:text-2xl xl:text-[1.75rem] font-semibold tracking-tight text-foreground leading-tight">
            {shortTitle}
          </h3>

          <p className="text-sm sm:text-base font-medium text-foreground leading-snug">
            {question}
          </p>

          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            {explanation}
          </p>

          {/* Single verified engineering achievement */}
          <div className="border-l-2 border-primary/70 pl-3 py-0.5">
            <p className="font-mono text-xs font-medium text-primary leading-snug">
              {achievement}
            </p>
          </div>

          {/* 3-4 concise technologies */}
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {technologies.slice(0, 4).map((tech) => (
              <span
                key={tech}
                className="px-2 py-0.5 rounded border border-border bg-secondary/70 font-mono text-[10px] text-muted-foreground"
              >
                {tech}
              </span>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1.5">
            <Link
              to={`/work/${study.slug}`}
              onClick={() => {
                const y = String(window.scrollY);
                sessionStorage.setItem('homeScrollY', y);
                sessionStorage.setItem('lastHomeScrollY', y);
              }}
              className="group inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-primary/14 border border-primary/45 text-primary text-xs sm:text-[13px] font-medium hover:bg-primary hover:text-primary-foreground active:scale-[0.98] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span>Read case study</span>
              <ArrowUpRight
                className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </Link>

            <a
              href={study.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border bg-secondary/45 text-foreground/90 text-xs sm:text-[13px] font-medium hover:border-primary/50 hover:bg-secondary/80 hover:text-foreground active:scale-[0.98] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Github className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>GitHub</span>
              <ArrowUpRight
                className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </a>
          </div>
        </div>

        {/* RIGHT COLUMN (~62% -> 7 cols): Dedicated Interactive Visual Story */}
        <div className="lg:col-span-7 min-w-0">{children}</div>
      </div>
    </article>
  );
};
