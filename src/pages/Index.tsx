
import React, { useEffect, useState } from 'react';
import Hero from '@/components/Hero';
import About from '@/components/About';
import Projects from '@/components/Projects';
import Skills from '@/components/Skills';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';
import ChatbotButton from '@/components/ChatbotButton';
import Chatbot from '@/components/Chatbot';

const Index = () => {
  const [isChatOpen, setIsChatOpen] = useState(false);
  
  useEffect(() => {
    // This is where we can add any page-level effects or analytics
    document.title = "Rohan | Full-Stack Developer";
  }, []);

  const toggleChat = () => {
    setIsChatOpen(prev => !prev);
  };

  return (
    <div className="min-h-screen bg-background text-foreground relative">
      {/* Main content */}
      <Hero />
      <About />
      <Projects />
      <Skills />
      <Contact />
      <Footer />
      
      {/* AI Chatbot */}
      <ChatbotButton isOpen={isChatOpen} onClick={toggleChat} />
      <Chatbot isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
    </div>
  );
};

export default Index;
