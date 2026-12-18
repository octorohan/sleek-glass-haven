
import React, { useEffect } from 'react';
import Hero from '@/components/Hero';
import About from '@/components/About';
import Projects from '@/components/Projects';
import Skills from '@/components/Skills';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';

const Index = () => {
  useEffect(() => {
    // This is where we can add any page-level effects or analytics
    document.title = "Rohan | Full-Stack Developer";
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground relative">
      {/* Main content */}
      <Hero />
      <About />
      <Projects />
      <Skills />
      <Contact />
      <Footer />
    </div>
  );
};

export default Index;
