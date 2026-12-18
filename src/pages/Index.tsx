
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
import { Code } from 'lucide-react';
import { motion } from 'framer-motion';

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
      
      {/* Quick access button */}
      <motion.div 
        className="fixed left-6 bottom-6 z-50"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Link
          to="/challenges"
          className="flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-secondary text-secondary-foreground shadow-lg shadow-secondary/20 hover:shadow-xl hover:shadow-secondary/30 transition-all duration-300"
        >
          <Code size={18} />
          <span>Try Coding Challenges</span>
        </Link>
      </motion.div>
    </div>
  );
};

export default Index;
