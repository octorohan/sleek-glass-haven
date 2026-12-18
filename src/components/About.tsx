import React, { useEffect, useRef, useState } from 'react';
import { Clapperboard } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SITE_CONFIG } from '@/data/portfolio';

gsap.registerPlugin(ScrollTrigger);

const About: React.FC = () => {
  const [slateMode, setSlateMode] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const portraitWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 90%',
          once: true,
        },
        defaults: { ease: 'power3.out' },
      });

      tl.from(portraitWrapRef.current, {
        clipPath: 'inset(10% 0 10% 0 round 16px)',
        scale: 1.04,
        opacity: 0,
        duration: 0.7,
      }).from(
        '[data-about-stagger]',
        { y: 16, opacity: 0, duration: 0.5, stagger: 0.08 },
        '-=0.45'
      );
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section id="about" ref={sectionRef} className="py-12 sm:py-16 hairline-rule">
      <div className="editorial-container">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Authentic Portrait */}
          <div className="md:col-span-4 space-y-2.5">
            <div
              ref={portraitWrapRef}
              className="relative aspect-square max-w-[260px] rounded-2xl overflow-hidden border border-border bg-card group stage-surface"
            >
              <img
                src={SITE_CONFIG.portraitPath}
                alt="Rohan Datusalia"
                width={600}
                height={600}
                loading="lazy"
                decoding="async"
                className={`w-full h-full object-cover object-top transition-transform duration-500 ${
                  slateMode ? 'scale-[1.03]' : ''
                }`}
              />
              {slateMode && (
                <div
                  className="pointer-events-none absolute inset-3 border border-primary/50 rounded-lg flex items-end justify-between p-2"
                  aria-hidden="true"
                >
                  <span className="font-mono text-[9px] uppercase tracking-wider bg-black/70 text-white px-1.5 py-0.5 rounded">
                    24fps
                  </span>
                  <span className="font-mono text-[9px] uppercase tracking-wider bg-black/70 text-white px-1.5 py-0.5 rounded">
                    IIT KGP · Director&apos;s Cut
                  </span>
                </div>
              )}
            </div>

            {/* Subtle Filmmaking-Inspired Interaction */}
            <button
              type="button"
              onClick={() => setSlateMode((s) => !s)}
              className="inline-flex items-center gap-2 text-xs font-mono text-muted-foreground hover:text-primary transition-colors"
            >
              <Clapperboard className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {slateMode ? '24fps · Scriptwriting & Short Films (2024–2026)' : 'Take 04 · Behind the systems'}
              </span>
            </button>
          </div>

          {/* Editorial Bio + Education + Concise Achievements */}
          <div className="md:col-span-8 space-y-6 max-w-2xl">
            <h2 data-about-stagger className="section-heading font-semibold text-foreground">
              About
            </h2>

            <p data-about-stagger className="text-base sm:text-lg text-foreground/90 leading-relaxed">
              I&apos;m Rohan, a final-year undergraduate at IIT Kharagpur who enjoys building AI
              systems and understanding how they work underneath. Last summer, I built a
              language-driven robotics system in Shenzhen. Outside engineering, I write scripts and
              make short films.
            </p>

            <p data-about-stagger className="font-mono text-xs sm:text-sm text-muted-foreground">
              IIT Kharagpur · B.Tech Chemical Engineering · Computer Science minor · 2027
            </p>

            <ul data-about-stagger className="space-y-2 pt-2 border-t border-border text-sm text-muted-foreground">
              <li className="text-foreground/90">Third place — Open IIT Data Analytics</li>
              <li className="text-foreground/90">
                Three consecutive years of filmmaking podium finishes, including scriptwriting
                recognition
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
