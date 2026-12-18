import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Github, Linkedin, Menu, Moon, Sun, X } from 'lucide-react';
import { useTheme } from 'next-themes';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { SITE_CONFIG } from '@/data/portfolio';
import { cn } from '@/lib/utils';

type SectionKey = 'experience' | 'projects' | 'about' | 'contact' | '';

const NAV_ITEMS: Array<{ key: Exclude<SectionKey, ''>; label: string; hash: string }> = [
  { key: 'experience', label: 'Professional Experience', hash: '#experience' },
  { key: 'projects', label: 'Projects', hash: '#projects' },
  { key: 'about', label: 'About', hash: '#about' },
  { key: 'contact', label: 'Contact', hash: '#contact' },
];

const Navbar: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionKey>('');
  const { resolvedTheme, setTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === '/';

  useEffect(() => {
    setMounted(true);
    const mountTime = Date.now();
    const hasInitialHash = Boolean(window.location.hash);

    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 12);
      if (!isHome) return;

      const allowPassiveHash =
        (!hasInitialHash || Date.now() - mountTime > 700) &&
        Date.now() > ((window as unknown as { __portfolioScrollLockUntil?: number }).__portfolioScrollLockUntil ?? 0);

      const midY = y + window.innerHeight * 0.35;
      const ordered: Array<{ key: Exclude<SectionKey, ''>; el: HTMLElement | null }> = [
        { key: 'experience', el: document.getElementById('experience') },
        { key: 'projects', el: document.getElementById('projects') },
        { key: 'about', el: document.getElementById('about') },
        { key: 'contact', el: document.getElementById('contact') },
      ];

      if (y < 180) {
        setActiveSection('');
        if (allowPassiveHash && y < 120 && window.location.hash) {
          window.history.replaceState(null, '', window.location.pathname + window.location.search);
        }
        return;
      }

      let current: SectionKey = '';
      for (const item of ordered) {
        if (!item.el) continue;
        const rect = item.el.getBoundingClientRect();
        const top = rect.top + y;
        const bottom = top + item.el.offsetHeight;
        if (midY >= top && midY < bottom) {
          current = item.key;
        }
      }
      if (current) {
        setActiveSection(current);
        if (allowPassiveHash && current !== 'projects') {
          const targetHash = `#${current}`;
          if (window.location.hash !== targetHash) {
            window.history.replaceState(null, '', targetHash);
          }
        }
      }
    };

    const rafId = requestAnimationFrame(onScroll);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, [isHome]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, hash: string) => {
    setMobileOpen(false);
    if (!isHome) {
      e.preventDefault();
      navigate(`/${hash}`);
      return;
    }

    const targetId = hash.replace('#', '');
    const target = document.getElementById(targetId);
    if (!target) return;

    e.preventDefault();
    const headerOffset = hash === '#projects' ? 64 : 72;
    const targetTop = Math.max(0, target.getBoundingClientRect().top + window.scrollY - headerOffset);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    (window as unknown as { __portfolioScrollLockUntil?: number }).__portfolioScrollLockUntil =
      Date.now() + (reduced ? 250 : 1200);
    window.history.replaceState(null, '', hash);
    window.scrollTo({ top: targetTop, behavior: reduced ? 'auto' : 'smooth' });
  };

  const navHref = (hash: string) => (isHome ? hash : `/${hash}`);

  return (
    <header
      className={cn(
        'sticky top-0 z-40 w-full transition-colors duration-200',
        scrolled
          ? 'bg-background/90 backdrop-blur-md border-b border-border shadow-sm dark:shadow-none'
          : 'bg-background/80 backdrop-blur-sm border-b border-transparent'
      )}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-3.5 focus:py-2 focus:rounded-md focus:bg-primary focus:text-primary-foreground focus:text-sm focus:font-medium"
      >
        Skip to content
      </a>

      <div className="editorial-container h-16 flex items-center justify-between gap-4">
        <Link
          to="/"
          onClick={() => {
            if (isHome) window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="font-semibold tracking-tight text-foreground hover:text-primary transition-colors text-base focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm shrink-0"
        >
          {SITE_CONFIG.name}
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-6 text-sm">
          {NAV_ITEMS.map((item) => {
            const active = activeSection === item.key;
            return (
              <a
                key={item.key}
                href={navHref(item.hash)}
                onClick={(e) => handleNavClick(e, item.hash)}
                className={cn(
                  'relative py-1.5 transition-colors duration-200 whitespace-nowrap',
                  active
                    ? 'text-foreground font-medium'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-primary transition-transform duration-200 origin-left',
                    active ? 'scale-x-100' : 'scale-x-0'
                  )}
                />
              </a>
            );
          })}

          <a
            href={SITE_CONFIG.resumePath}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-1 text-foreground hover:text-primary transition-colors font-medium whitespace-nowrap"
          >
            Resume
            <ArrowUpRight className="h-3.5 w-3.5 text-primary transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </nav>

        {/* Tablet Condensed Nav */}
        <nav aria-label="Compact navigation" className="hidden md:flex lg:hidden items-center gap-5 text-sm">
          <a
            href={navHref('#experience')}
            onClick={(e) => handleNavClick(e, '#experience')}
            className={cn(
              'py-1 transition-colors',
              activeSection === 'experience' ? 'text-primary font-medium' : 'text-muted-foreground hover:text-foreground'
            )}
          >
            Experience
          </a>
          <a
            href={navHref('#projects')}
            onClick={(e) => handleNavClick(e, '#projects')}
            className={cn(
              'py-1 transition-colors',
              activeSection === 'projects' ? 'text-primary font-medium' : 'text-muted-foreground hover:text-foreground'
            )}
          >
            Projects
          </a>
          <a
            href={navHref('#about')}
            onClick={(e) => handleNavClick(e, '#about')}
            className={cn(
              'py-1 transition-colors',
              activeSection === 'about' ? 'text-primary font-medium' : 'text-muted-foreground hover:text-foreground'
            )}
          >
            About
          </a>
          <a
            href={navHref('#contact')}
            onClick={(e) => handleNavClick(e, '#contact')}
            className={cn(
              'py-1 transition-colors',
              activeSection === 'contact' ? 'text-primary font-medium' : 'text-muted-foreground hover:text-foreground'
            )}
          >
            Contact
          </a>
          <a
            href={SITE_CONFIG.resumePath}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-foreground hover:text-primary font-medium"
          >
            Resume
            <ArrowUpRight className="h-3.5 w-3.5 text-primary" />
          </a>
        </nav>

        {/* Understated Social + Theme Controls */}
        <div className="flex items-center gap-2.5">
          <a
            href={SITE_CONFIG.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            className="hidden sm:inline-flex p-1.5 text-muted-foreground hover:text-foreground transition-colors"
          >
            <Github className="h-4 w-4" />
          </a>
          <a
            href={SITE_CONFIG.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            className="hidden sm:inline-flex p-1.5 text-muted-foreground hover:text-foreground transition-colors"
          >
            <Linkedin className="h-4 w-4" />
          </a>
          <button
            type="button"
            onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
            aria-label={
              mounted && resolvedTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
            }
            className="p-1.5 text-muted-foreground hover:text-foreground transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
          >
            {mounted && resolvedTheme === 'dark' ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="md:hidden p-1.5 text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-border bg-background/95 backdrop-blur-md px-5 py-4 space-y-1.5 text-sm"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.key}
              href={navHref(item.hash)}
              onClick={(e) => handleNavClick(e, item.hash)}
              className={cn(
                'block py-2 transition-colors',
                activeSection === item.key ? 'text-primary font-medium' : 'text-foreground hover:text-primary'
              )}
            >
              {item.label}
            </a>
          ))}
          <a
            href={SITE_CONFIG.resumePath}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMobileOpen(false)}
            className="flex items-center justify-between py-2 text-foreground hover:text-primary font-medium"
          >
            <span>Resume</span>
            <ArrowUpRight className="h-4 w-4 text-primary" />
          </a>
          <div className="flex items-center gap-5 pt-3 border-t border-border text-muted-foreground">
            <a
              href={SITE_CONFIG.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground"
            >
              GitHub
            </a>
            <a
              href={SITE_CONFIG.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground"
            >
              LinkedIn
            </a>
          </div>
        </nav>
      )}
    </header>
  );
};

export default Navbar;
