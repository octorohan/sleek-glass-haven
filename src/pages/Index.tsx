
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Hero from '@/components/Hero';
import About from '@/components/About';
import Projects from '@/components/Projects';
import Skills from '@/components/Skills';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';
import ChatbotButton from '@/components/ChatbotButton';
import Chatbot from '@/components/Chatbot';
import ResumeGenerator from '@/components/resume/ResumeGenerator';
import { Code, FileText } from 'lucide-react';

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
      
      {/* Quick access buttons */}
      <div className="fixed left-6 bottom-6 z-50 flex flex-col gap-4">
        <Link
          to="/challenges"
          className="flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-secondary text-secondary-foreground shadow-lg shadow-secondary/20 hover:shadow-xl hover:shadow-secondary/30 transition-all duration-300"
        >
          <Code size={18} />
          <span>Try Coding Challenges</span>
        </Link>
        
        <div className="flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all duration-300">
          <ResumeGenerator />
        </div>
      </div>
    </div>
  );
};

export default Index;
