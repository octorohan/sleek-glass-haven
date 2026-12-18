
import React from 'react';
import { cn } from '@/lib/utils';

interface SkillCategoryProps {
  title: string;
  skills: string[];
  className?: string;
  style?: React.CSSProperties; // Add this line to include style prop in the interface
}

const SkillCategory: React.FC<SkillCategoryProps> = ({ title, skills, className, style }) => {
  return (
    <div className={cn("glass p-6 rounded-2xl", className)} style={style}>
      <h3 className="text-xl font-semibold mb-4">{title}</h3>
      <div className="flex flex-wrap gap-3">
        {skills.map((skill, index) => (
          <span 
            key={index} 
            className="px-3 py-1.5 bg-white/5 hover:bg-white/10 rounded-full text-sm transition-all duration-300 hover:-translate-y-1"
          >
            {skill}
          </span>
        ))}
      </div>
    </div>
  );
};

const Skills: React.FC = () => {
  const frontendSkills = [
    'React', 'Next.js', 'TypeScript', 'Redux', 'HTML5', 'CSS3', 'Tailwind CSS', 
    'React Query', 'Framer Motion', 'D3.js', 'WebSockets', 'Responsive Design'
  ];
  
  const backendSkills = [
    'Node.js', 'Express', 'Django', 'Flask', 'GraphQL', 'REST APIs', 
    'Firebase', 'WebSockets', 'Microservices', 'Authentication'
  ];
  
  const databaseSkills = [
    'MongoDB', 'PostgreSQL', 'MySQL', 'Redis', 'Firebase', 'Prisma', 
    'SQL', 'NoSQL', 'Data Modeling'
  ];
  
  const aiMlSkills = [
    'TensorFlow', 'PyTorch', 'Scikit-learn', 'NLP', 'Computer Vision', 
    'Data Preprocessing', 'Model Deployment'
  ];
  
  const devOpsSkills = [
    'Docker', 'Git', 'CI/CD', 'AWS', 'Heroku', 'Vercel', 'Netlify', 
    'Linux', 'Shell Scripting'
  ];
  
  return (
    <section id="skills" className="py-24 relative overflow-hidden">
      {/* Gradient background */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-background to-background/95 -z-10"></div>
      <div className="absolute inset-0 opacity-[0.03] bg-noise mix-blend-overlay -z-10"></div>
      
      <div className="section-container">
        <div className="text-center mb-16">
          <h2 className="heading-lg mb-4">Skills & Technologies</h2>
          <div className="w-20 h-1 bg-primary mx-auto rounded-full mb-6"></div>
          <p className="text-gray-400 max-w-2xl mx-auto">
            A comprehensive breakdown of my technical skillset, accumulated through 
            academic research, personal projects, and hands-on experience.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <SkillCategory 
            title="Frontend Development" 
            skills={frontendSkills} 
            className="md:col-span-2 animate-fade-in-up"
            style={{ animationDelay: '200ms' }}
          />
          
          <SkillCategory 
            title="Backend Development" 
            skills={backendSkills} 
            className="animate-fade-in-up"
            style={{ animationDelay: '400ms' }}
          />
          
          <SkillCategory 
            title="Database & Storage" 
            skills={databaseSkills} 
            className="animate-fade-in-up"
            style={{ animationDelay: '600ms' }}
          />
          
          <SkillCategory 
            title="AI & Machine Learning" 
            skills={aiMlSkills} 
            className="animate-fade-in-up"
            style={{ animationDelay: '800ms' }}
          />
          
          <SkillCategory 
            title="DevOps & Deployment" 
            skills={devOpsSkills} 
            className="animate-fade-in-up"
            style={{ animationDelay: '1000ms' }}
          />
        </div>
      </div>
    </section>
  );
};

export default Skills;
