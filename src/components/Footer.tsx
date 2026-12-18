
import React from 'react';
import { Github, Heart, Instagram, Linkedin, Twitter } from 'lucide-react';

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="py-12 relative overflow-hidden">
      {/* Gradient background */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent -z-10"></div>
      
      <div className="section-container">
        <div className="text-center mb-6">
          <p className="text-xl font-light text-gray-300">
            Let's build something amazing together.
          </p>
        </div>
        
        <div className="flex justify-center space-x-6 mb-8">
          <a href="https://github.com/octorohan" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors">
            <Github size={20} />
          </a>
          <a href="https://linkedin.com/in/rohan-datusalia-553ba02a2" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors">
            <Linkedin size={20} />
          </a>
          <a href="https://twitter.com/" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors">
            <Twitter size={20} />
          </a>
          <a href="https://www.instagram.com/rohan_datusalia/" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors">
            <Instagram size={20} />
          </a>
        </div>
        
        <div className="text-center text-sm text-gray-500">
          <p>© {currentYear} Rohan. All rights reserved.</p>
          <p className="mt-2 flex items-center justify-center gap-1">
            Made with <Heart size={14} className="text-red-500" /> and precision
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
