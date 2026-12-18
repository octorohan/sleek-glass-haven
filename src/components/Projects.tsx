
import React from 'react';
import ProjectCard from './ProjectCard';
import { useToast } from '@/hooks/use-toast';

const Projects: React.FC = () => {
  const { toast } = useToast();
  
  const projects = [
    {
      id: 1,
      title: 'KGPeers',
      description: 'An ultra-low latency stranger chat application built for students to connect with peers anonymously. Features include real-time messaging, user matching algorithms, and end-to-end encryption.',
      image: 'https://images.unsplash.com/photo-1611926653458-09294b3142bf?auto=format&fit=crop&q=80&w=2670&ixlib=rb-4.0.3',
      technologies: ['React', 'Node.js', 'WebSockets', 'Redis', 'MongoDB'],
      liveUrl: '#',
      githubUrl: 'https://github.com/octorohan/kgpeers-chat-connect.git',
      customDemo: true
    },
    {
      id: 2,
      title: 'KGP Prime BAZZAR',
      description: 'A scalable marketplace platform for campus students to buy, sell, and trade items. Includes features like real-time notifications, secure payment integration, and an intelligent recommendation system.',
      image: 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?auto=format&fit=crop&q=80&w=2669&ixlib=rb-4.0.3',
      technologies: ['Next.js', 'Express', 'PostgreSQL', 'Redux', 'AWS S3'],
      liveUrl: 'https://kharagpur-marketplace.vercel.app/',
      githubUrl: 'https://github.com/octorohan/kharagpur-marketplace.git',
      customDemo: false
    }
  ];

  const handleProjectClick = (project) => {
    if (project.customDemo) {
      toast({
        title: "KGPeers",
        description: "Coming soon 🚧",
        duration: 3000
      });
      return false;
    }
    return true;
  };

  return (
    <section id="projects" className="py-24 relative overflow-hidden">
      {/* Gradient background */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-background to-background/95 -z-10"></div>
      <div className="absolute inset-0 opacity-[0.03] bg-noise mix-blend-overlay -z-10"></div>
      
      <div className="section-container">
        <div className="text-center mb-16">
          <h2 className="heading-lg mb-4">Featured Projects</h2>
          <div className="w-20 h-1 bg-primary mx-auto rounded-full mb-6"></div>
          <p className="text-gray-400 max-w-2xl mx-auto">
            A showcase of my recent work, highlighting my technical skills 
            and ability to build user-focused applications.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {projects.map((project, index) => (
            <ProjectCard
              key={project.id}
              title={project.title}
              description={project.description}
              image={project.image}
              technologies={project.technologies}
              liveUrl={project.liveUrl}
              githubUrl={project.githubUrl}
              className={`transform transition-all duration-700 delay-${index * 200}`}
              onDemoClick={() => handleProjectClick(project)}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Projects;
