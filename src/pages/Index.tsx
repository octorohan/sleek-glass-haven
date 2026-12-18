import React, { useEffect, useLayoutEffect } from 'react';
import { NavigationType, useLocation, useNavigationType } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import InternshipShowcase from '@/components/InternshipShowcase';
import SelectedWork from '@/components/SelectedWork';
import TechTools from '@/components/TechTools';
import About from '@/components/About';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';
import { applyRouteSeo } from '@/lib/seo';

gsap.registerPlugin(ScrollTrigger);

const SECTION_HASHES = new Set(['experience', 'projects', 'work', 'about', 'contact']);

const Index: React.FC = () => {
  const location = useLocation();
  const navType = useNavigationType();

  useEffect(() => {
    return applyRouteSeo({
      title: 'Rohan Datusalia — AI Engineer | Agentic Systems, ML Infrastructure & Robotics',
      description:
        "Rohan Datusalia — AI Engineer from IIT Kharagpur ('27), building agentic AI systems, LLM inference infrastructure, small language models, and ROS 2 robotics.",
      path: '/',
      type: 'website',
    });
  }, []);

  // Pass saved scroll target before SelectedWork builds its ScrollTrigger pinSpacer
  useLayoutEffect(() => {
    const saved =
      sessionStorage.getItem('homeScrollY') ??
      (navType === NavigationType.Pop && !location.hash
        ? sessionStorage.getItem('lastHomeScrollY')
        : null);
    if (saved) {
      sessionStorage.removeItem('homeScrollY');
      const y = Number(saved);
      if (!Number.isNaN(y) && y > 0) {
        (window as unknown as { __restoreScrollY?: number }).__restoreScrollY = y;
        (window as unknown as { __portfolioScrollLockUntil?: number }).__portfolioScrollLockUntil =
          Date.now() + 650;
      }
    }
  }, [navType, location.hash]);

  // Honor section hash navigation and keep scroll position saved across views
  useEffect(() => {
    let hashTimer: number | null = null;
    const pendingY = (window as unknown as { __restoreScrollY?: number }).__restoreScrollY;
    if (pendingY && pendingY > 0) {
      delete (window as unknown as { __restoreScrollY?: number }).__restoreScrollY;
      requestAnimationFrame(() => {
        window.scrollTo({ top: pendingY, behavior: 'auto' });
        ScrollTrigger.refresh();
        ScrollTrigger.getAll().forEach((st) => {
          st.update();
          const tw = st.getTween();
          if (tw) tw.progress(1);
          st.animation?.progress(st.progress, true);
        });
      });
    } else if (location.hash) {
      const id = location.hash.replace('#', '');
      if (SECTION_HASHES.has(id)) {
        const headerOffset = id === 'projects' || id === 'work' ? 64 : 72;
        hashTimer = window.setTimeout(() => {
          const el = document.getElementById(id);
          if (el) {
            const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - headerOffset);
            window.scrollTo({ top, behavior: 'auto' });
          }
        }, 80);
      }
    }

    const onScroll = () => {
      if (window.location.pathname === '/') {
        sessionStorage.setItem('lastHomeScrollY', String(window.scrollY));
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (hashTimer !== null) window.clearTimeout(hashTimer);
      window.removeEventListener('scroll', onScroll);
    };
  }, [location.hash]);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Navbar />
      <main id="main-content" className="flex-1">
        <Hero />
        <InternshipShowcase />
        <SelectedWork />
        <TechTools />
        <About />
        <Contact />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
