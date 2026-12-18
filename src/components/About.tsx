
import React, { useRef } from 'react';
import SkillBar from './SkillBar';
import { 
  BrainCircuit, 
  CodeXml, 
  Database, 
  GitBranch, 
  Globe,
  LayoutGrid, 
  Server 
} from 'lucide-react';

const About: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  
  return (
    <section id="about" ref={sectionRef} className="py-24 relative overflow-hidden">
      {/* Gradient background */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-background to-background/95 -z-10"></div>
      <div className="absolute inset-0 opacity-[0.03] bg-noise mix-blend-overlay -z-10"></div>
      
      <div className="section-container">
        <div className="text-center mb-16">
          <h2 className="heading-lg mb-4">About Me</h2>
          <div className="w-20 h-1 bg-primary mx-auto rounded-full mb-6"></div>
          <p className="text-gray-400 max-w-2xl mx-auto">
            A passionate frontend developer with a keen interest in building responsive web applications 
            and continuously learning new technologies.
          </p>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          <div className="glass p-8 rounded-2xl">
            <h3 className="heading-md mb-6">Who I Am</h3>
            
            <div className="space-y-4 text-gray-300">
              <p>
                I'm a dedicated frontend developer with a strong foundation in modern web technologies. 
                As an IIT Kharagpur student, I'm continuously honing my skills in solving complex problems 
                and building efficient, user-friendly interfaces.
              </p>
              
              <p>
                My passion lies in creating responsive and interactive web applications. 
                I enjoy working with React and modern CSS frameworks to build interfaces that
                not only function well but also provide exceptional user experiences.
              </p>
              
              <p className="font-semibold text-white">
                Looking to collaborate on challenging projects that will help me grow as a developer
                and expand my skill set in the web development ecosystem.
              </p>
            </div>
          </div>
          
          <div className="glass p-8 rounded-2xl">
            <h3 className="heading-md mb-6">Technical Expertise</h3>
            
            <div className="space-y-6">
              <SkillBar 
                name="Frontend Development" 
                percentage={90} 
                color="bg-blue-500" 
                icon={<LayoutGrid size={18} />}
                delay={300}
              />
              
              <SkillBar 
                name="Backend & API Development" 
                percentage={40} 
                color="bg-green-500" 
                icon={<Server size={18} />}
                delay={500}
                note="Currently learning"
              />
              
              <SkillBar 
                name="AI & Machine Learning" 
                percentage={30} 
                color="bg-purple-500" 
                icon={<BrainCircuit size={18} />}
                delay={700}
                note="Beginner level"
              />
              
              <SkillBar 
                name="Database Design" 
                percentage={45} 
                color="bg-yellow-500" 
                icon={<Database size={18} />}
                delay={900}
                note="Currently learning"
              />
              
              <SkillBar 
                name="Web Sockets & Real-time Apps" 
                percentage={35} 
                color="bg-pink-500" 
                icon={<Globe size={18} />}
                delay={1100}
                note="Beginner level"
              />
              
              <SkillBar 
                name="DevOps & CI/CD" 
                percentage={25} 
                color="bg-teal-500" 
                icon={<GitBranch size={18} />}
                delay={1300}
                note="Currently exploring"
              />
              
              <SkillBar 
                name="System Architecture" 
                percentage={30} 
                color="bg-orange-500" 
                icon={<CodeXml size={18} />}
                delay={1500}
                note="Actively learning"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
