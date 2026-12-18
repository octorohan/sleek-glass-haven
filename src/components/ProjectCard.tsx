
import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { ExternalLink, Github } from 'lucide-react';

interface ProjectCardProps {
  title: string;
  description: string;
  image: string;
  technologies: string[];
  liveUrl?: string;
  githubUrl?: string;
  className?: string;
  onDemoClick?: () => boolean;
}

const ProjectCard: React.FC<ProjectCardProps> = ({
  title,
  description,
  image,
  technologies,
  liveUrl,
  githubUrl,
  className,
  onDemoClick
}) => {
  const [isHovered, setIsHovered] = useState(false);
  
  const handleDemoClick = (e: React.MouseEvent) => {
    if (onDemoClick && !onDemoClick()) {
      e.preventDefault();
    }
  };
  
  return (
    <div 
      className={cn(
        'group glass-card overflow-hidden relative h-[420px]',
        className
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/60 z-10"></div>
      
      <div className="relative h-full w-full">
        <div 
          className="absolute inset-0 bg-cover bg-center transition-all duration-700"
          style={{ 
            backgroundImage: `url(${image})`,
            transform: isHovered ? 'scale(1.05)' : 'scale(1)'
          }}
        />
        
        <div className="absolute bottom-0 left-0 right-0 p-6 z-20 transform transition-all duration-500">
          <h3 className="text-xl font-bold mb-2">{title}</h3>
          
          <p className={cn(
            "text-sm text-gray-300 opacity-0 max-h-0 overflow-hidden transition-all duration-500",
            isHovered && "opacity-100 max-h-24 mb-4"
          )}>
            {description}
          </p>
          
          <div className={cn(
            "flex flex-wrap gap-2 mb-4 opacity-0 transition-all duration-500 delay-100",
            isHovered && "opacity-100"
          )}>
            {technologies.map((tech, index) => (
              <span key={index} className="text-xs px-2 py-1 bg-white/10 backdrop-blur-sm rounded-full">
                {tech}
              </span>
            ))}
          </div>
          
          <div className={cn(
            "flex gap-3 opacity-0 transform translate-y-4 transition-all duration-500 delay-200",
            isHovered && "opacity-100 transform translate-y-0"
          )}>
            {liveUrl && (
              <a 
                href={liveUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-sm font-medium px-3 py-2 bg-primary/90 hover:bg-primary rounded-lg transition-colors"
                onClick={handleDemoClick}
              >
                <ExternalLink size={16} />
                Live Demo
              </a>
            )}
            
            {githubUrl && (
              <a 
                href={githubUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-sm font-medium px-3 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
              >
                <Github size={16} />
                GitHub
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectCard;
