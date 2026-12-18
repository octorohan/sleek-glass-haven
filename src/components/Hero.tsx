import React, { useEffect, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import RobotArmExperience from './RobotArmExperience';

gsap.registerPlugin(ScrollTrigger);

const Hero: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const textColRef = useRef<HTMLDivElement>(null);
  const robotColRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const ctx = gsap.context(() => {
      // Scene 01: Masked Hero Entrance (~800ms total)
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.from('[data-hero-name]', { y: 14, opacity: 0, duration: 0.45 }, 0.05)
        .from(
          '[data-hero-line]',
          { yPercent: 105, duration: 0.65, stagger: 0.08 },
          0.12
        )
        .from(
          '[data-hero-stagger]',
          { y: 16, opacity: 0, duration: 0.5, stagger: 0.08 },
          0.28
        )
        .from(
          robotColRef.current,
          { y: 18, opacity: 0, scale: 0.985, duration: 0.7 },
          0.2
        );

      // Scene 02: Leaving the Hero subtle depth & scale scrub (preserves interactive robot controls)
      gsap.to(textColRef.current, {
        y: -36,
        opacity: 0.85,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.35,
        },
      });

      gsap.to(robotColRef.current, {
        y: -18,
        scale: 0.975,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.35,
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} id="hero" className="pt-3 pb-7 sm:pt-6 sm:pb-10 lg:pt-7 lg:pb-12">
      <div className="editorial-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
          {/* Left Side (~45% -> 5 cols) */}
          <div ref={textColRef} className="lg:col-span-5 space-y-5 will-change-transform">
            <div className="space-y-3.5">
              <p
                data-hero-name
                className="font-mono text-sm sm:text-[15px] font-medium tracking-[0.2em] uppercase text-primary"
              >
                Rohan Datusalia
              </p>

              <h1 className="hero-display font-semibold text-foreground">
                <span className="block overflow-hidden">
                  <span data-hero-line className="block">
                    I build AI
                  </span>
                </span>
                <span className="block overflow-hidden">
                  <span data-hero-line className="block">
                    systems
                  </span>
                </span>
                <span className="block overflow-hidden">
                  <span data-hero-line className="block">
                    that act.
                  </span>
                </span>
              </h1>

              <p
                data-hero-stagger
                className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-md"
              >
                AI Engineer building intelligent applications, language models and the infrastructure
                behind them.
              </p>
              <p data-hero-stagger className="text-sm text-muted-foreground">
                IIT Kharagpur (IIT KGP) &apos;27 · Previously AI &amp; Robotics Intern in Shenzhen,
                China.
              </p>
            </div>

            <div data-hero-stagger className="flex flex-wrap items-center gap-3.5 pt-0.5">
              <a
                href="#projects"
                className="group inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-95 active:scale-[0.98] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Explore my work
                <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </a>

              <a
                href="#contact"
                className="inline-flex items-center px-4 py-2.5 rounded-lg border border-border bg-background/60 text-foreground text-sm font-medium hover:border-primary/60 hover:text-primary active:scale-[0.98] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Get in touch
              </a>
            </div>

            <div data-hero-stagger className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="h-2 w-2 rounded-full bg-emerald-500 flex-shrink-0" aria-hidden="true" />
              <span>Open to 2027 full-time roles and selected freelance projects.</span>
            </div>
          </div>

          {/* Right Side (~55% -> 7 cols): Signature Interactive Robotic Arm */}
          <div ref={robotColRef} className="lg:col-span-7 will-change-transform">
            <RobotArmExperience />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
