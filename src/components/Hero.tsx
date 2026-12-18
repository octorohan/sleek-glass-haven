
import React, { useState, useEffect } from 'react';
import { ArrowDown, FileDown } from 'lucide-react';
import Button from './Button';
import AnimatedText from './AnimatedText';

const Hero: React.FC = () => {
  const [showPhoto, setShowPhoto] = useState(true);
  
  // Load preference from localStorage on component mount
  useEffect(() => {
    const savedPreference = localStorage.getItem('showPhoto');
    if (savedPreference !== null) {
      setShowPhoto(JSON.parse(savedPreference));
    }
  }, []);
  
  // Save preference to localStorage when it changes
  useEffect(() => {
    localStorage.setItem('showPhoto', JSON.stringify(showPhoto));
  }, [showPhoto]);
  
  const togglePhoto = () => {
    setShowPhoto(prev => !prev);
  };
  
  const scrollToProjects = () => {
    const projectsSection = document.getElementById('projects');
    if (projectsSection) {
      projectsSection.scrollIntoView({ behavior: 'smooth' });
    }
  };
  
  return (
    <section className="min-h-screen flex flex-col justify-center relative overflow-hidden">
      {/* Background gradient and noise */}
      <div className="absolute inset-0 bg-gradient-radial from-accent/20 via-background to-background -z-10"></div>
      <div className="absolute inset-0 opacity-[0.03] bg-noise mix-blend-overlay -z-10"></div>
      
      <div className="section-container">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-12">
          <div className="flex-1 text-center lg:text-left">
            <AnimatedText 
              text="Rohan" 
              className="heading-xl mb-4 text-white"
              delay={300}
              staggerDelay={60}
            />
            
            <div className="overflow-hidden mb-6">
              <p className="text-lg text-gray-300 animate-fade-in-up" style={{ animationDelay: '800ms' }}>
                Full-Stack Developer | AI & Web Enthusiast | Problem Solver
              </p>
            </div>
            
            <div className="space-y-8 animate-fade-in-up" style={{ animationDelay: '1000ms' }}>
              <p className="text-gray-400 max-w-xl">
                I craft elegant solutions for complex problems, with a focus on performance, 
                user experience, and cutting-edge technologies.
              </p>
              
              <div className="flex flex-wrap gap-4 justify-center lg:justify-start">
                <Button onClick={scrollToProjects} withIcon>
                  View My Projects <ArrowDown size={18} />
                </Button>
                <Button variant="outline" withIcon>
                  Download Resume <FileDown size={18} />
                </Button>
              </div>
            </div>
          </div>
          
          <div className="flex-1 flex justify-center lg:justify-end">
            <div 
              className="relative w-72 h-72 md:w-80 md:h-80 lg:w-96 lg:h-96 rounded-full overflow-hidden cursor-pointer glass"
              onClick={togglePhoto}
            >
              <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-accent/20 mix-blend-overlay"></div>
              
              <div className="absolute inset-0 transition-opacity duration-500" style={{ opacity: showPhoto ? 1 : 0 }}>
                <img 
                  src="https://images.unsplash.com/photo-1596075780750-81249df16d19?auto=format&fit=crop&q=80&w=987&ixlib=rb-4.0.3"
                  alt="Professional photo" 
                  className="w-full h-full object-cover"
                  loading="eager"
                />
              </div>
              
              <div className="absolute inset-0 transition-opacity duration-500" style={{ opacity: showPhoto ? 0 : 1 }}>
                <img 
                  src="https://images.unsplash.com/photo-1633332755192-727a05c4013d?auto=format&fit=crop&q=80&w=1000&ixlib=rb-4.0.3"
                  alt="Avatar" 
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Scroll indicator */}
      <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 flex flex-col items-center animate-pulse-slow">
        <span className="text-sm text-gray-400 mb-2">Scroll to explore</span>
        <ArrowDown size={20} className="text-gray-400" />
      </div>
    </section>
  );
};

export default Hero;
