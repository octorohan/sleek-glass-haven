
import React from 'react';
import ProjectCard from './ProjectCard';

const projects = [
  {
    id: 1,
    title: 'KGPeers',
    description: 'An ultra-low latency stranger chat application built for students to connect with peers anonymously. Features include real-time messaging, user matching algorithms, and end-to-end encryption.',
    image: 'https://images.unsplash.com/photo-1611926653458-09294b3142bf?auto=format&fit=crop&q=80&w=2670&ixlib=rb-4.0.3',
    technologies: ['React', 'Node.js', 'WebSockets', 'Redis', 'MongoDB'],
    liveUrl: '#',
    githubUrl: '#'
  },
  {
    id: 2,
    title: 'KGP Prime BAZZAR',
    description: 'A scalable marketplace platform for campus students to buy, sell, and trade items. Includes features like real-time notifications, secure payment integration, and an intelligent recommendation system.',
    image: 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?auto=format&fit=crop&q=80&w=2669&ixlib=rb-4.0.3',
    technologies: ['Next.js', 'Express', 'PostgreSQL', 'Redux', 'AWS S3'],
    liveUrl: '#',
    githubUrl: '#'
  },
  {
    id: 3,
    title: 'Chemical Engineering Learning Website',
    description: 'An interactive educational platform with visualization tools, simulation graphs, and learning resources for chemical engineering students. Includes complex formula calculations and dynamic charting.',
    image: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&q=80&w=2670&ixlib=rb-4.0.3',
    technologies: ['Vue.js', 'D3.js', 'Python', 'Flask', 'NumPy'],
    liveUrl: '#',
    githubUrl: '#'
  }
];

const Projects: React.FC = () => {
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
            and ability to build complex, user-focused applications.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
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
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Projects;
