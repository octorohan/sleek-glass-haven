import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SITE_CONFIG } from '@/data/portfolio';

gsap.registerPlugin(ScrollTrigger);

const Contact: React.FC = () => {
  const [copied, setCopied] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.from('[data-contact-stagger]', {
        y: 16,
        opacity: 0,
        duration: 0.5,
        stagger: 0.07,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 84%',
          once: true,
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${SITE_CONFIG.email}`;
    }
  };

  return (
    <section id="contact" ref={sectionRef} className="py-12 sm:py-16 hairline-rule">
      <div className="editorial-container">
        <div className="max-w-2xl space-y-6">
          <h2 data-contact-stagger className="section-heading font-semibold text-foreground">
            Have something interesting to build?
          </h2>

          <p data-contact-stagger className="text-base sm:text-lg text-muted-foreground leading-relaxed">
            I&apos;m open to full-time AI engineering roles starting in 2027 and selected freelance
            projects.
          </p>

          <p data-contact-stagger className="font-mono text-xs sm:text-sm text-muted-foreground">
            AI prototypes · Document intelligence · Workflow automation · LLM APIs
          </p>

          <div data-contact-stagger className="flex flex-wrap items-center gap-3.5 pt-2">
            <a
              href={`mailto:${SITE_CONFIG.email}?subject=AI%20Engineering%20Opportunity%20%E2%80%94%20Rohan`}
              className="group inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-95 active:scale-[0.98] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Hire me
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
            </a>

            <a
              href={`mailto:${SITE_CONFIG.email}?subject=Project%20Enquiry%20%E2%80%94%20AI%20Engineering`}
              className="group inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-border bg-card/70 text-foreground text-sm font-medium hover:border-primary/60 hover:text-primary active:scale-[0.98] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Discuss a project
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={handleCopy}
              title="Copy email address"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-border bg-card/70 text-sm font-mono text-foreground hover:border-primary/60 active:scale-[0.98] transition-all"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
              )}
              <span>{copied ? 'Email copied' : SITE_CONFIG.email}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-3 text-sm text-muted-foreground">
            <a
              href={SITE_CONFIG.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
            >
              GitHub <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <a
              href={SITE_CONFIG.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
            >
              LinkedIn <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <a
              href={SITE_CONFIG.resumePath}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
            >
              Resume <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
