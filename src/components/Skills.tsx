
import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { BrainCircuit, Code, Database, GitBranch, Globe, LayoutGrid, Server } from 'lucide-react';

interface SkillCategoryProps {
  title: string;
  skills: string[];
  className?: string;
  style?: React.CSSProperties;
  icon?: React.ReactNode;
}

const SkillCategory: React.FC<SkillCategoryProps> = ({ title, skills, className, style, icon }) => {
  const [hoveredSkill, setHoveredSkill] = useState<string | null>(null);
  
  return (
    <motion.div 
      className={cn("glass p-6 rounded-2xl relative overflow-hidden", className)} 
      style={style}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
    >
      {/* Background glow effect when hovered */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
      
      <div className="flex items-center mb-4 gap-2">
        {icon && <span className="text-primary/70">{icon}</span>}
        <h3 className="text-xl font-semibold">{title}</h3>
      </div>
      
      <div className="flex flex-wrap gap-3">
        {skills.map((skill, index) => (
          <motion.span 
            key={index} 
            className={cn(
              "px-3 py-1.5 bg-white/5 rounded-full text-sm transition-all duration-300",
              hoveredSkill === skill ? "bg-primary/20 shadow-lg shadow-primary/10 -translate-y-1" : "hover:bg-white/10 hover:-translate-y-1"
            )}
            whileHover={{ 
              scale: 1.05,
              transition: { duration: 0.2 }
            }}
            onMouseEnter={() => setHoveredSkill(skill)}
            onMouseLeave={() => setHoveredSkill(null)}
            // Staggered animation for each skill tag
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            {skill}
          </motion.span>
        ))}
      </div>
    </motion.div>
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
    'Data Preprocessing', 'Model Deployment', 'OpenAI API', 'LangChain'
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
        <motion.div 
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="heading-lg mb-4">Skills & Technologies</h2>
          <div className="w-20 h-1 bg-primary mx-auto rounded-full mb-6"></div>
          <p className="text-gray-400 max-w-2xl mx-auto">
            A comprehensive breakdown of my technical skillset, accumulated through 
            academic research, personal projects, and hands-on experience.
          </p>
        </motion.div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <SkillCategory 
            title="Frontend Development" 
            skills={frontendSkills} 
            className="md:col-span-2 group"
            style={{ animationDelay: '200ms' }}
            icon={<LayoutGrid size={22} />}
          />
          
          <SkillCategory 
            title="Backend Development" 
            skills={backendSkills} 
            className="group"
            style={{ animationDelay: '400ms' }}
            icon={<Server size={22} />}
          />
          
          <SkillCategory 
            title="Database & Storage" 
            skills={databaseSkills} 
            className="group"
            style={{ animationDelay: '600ms' }}
            icon={<Database size={22} />}
          />
          
          <SkillCategory 
            title="AI & Machine Learning" 
            skills={aiMlSkills} 
            className="group"
            style={{ animationDelay: '800ms' }}
            icon={<BrainCircuit size={22} />}
          />
          
          <SkillCategory 
            title="DevOps & Deployment" 
            skills={devOpsSkills} 
            className="group"
            style={{ animationDelay: '1000ms' }}
            icon={<GitBranch size={22} />}
          />
        </div>
      </div>
    </section>
  );
};

export default Skills;
