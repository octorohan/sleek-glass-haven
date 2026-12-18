
import React from 'react';
import { Github, Instagram, Linkedin, Mail, Twitter } from 'lucide-react';
import Button from './Button';

const ContactLink: React.FC<{
  href: string;
  icon: React.ReactNode;
  label: string;
}> = ({ href, icon, label }) => {
  return (
    <a 
      href={href} 
      target="_blank" 
      rel="noopener noreferrer"
      className="flex items-center gap-3 p-4 glass-card hover:bg-white/10 transition-all duration-300"
    >
      <span className="text-gray-400">
        {icon}
      </span>
      <span className="font-medium">{label}</span>
    </a>
  );
};

const Contact: React.FC = () => {
  return (
    <section id="contact" className="py-24 relative overflow-hidden">
      {/* Gradient background */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-background to-background/95 -z-10"></div>
      <div className="absolute inset-0 opacity-[0.03] bg-noise mix-blend-overlay -z-10"></div>
      
      <div className="section-container">
        <div className="text-center mb-16">
          <h2 className="heading-lg mb-4">Get In Touch</h2>
          <div className="w-20 h-1 bg-primary mx-auto rounded-full mb-6"></div>
          <p className="text-gray-400 max-w-2xl mx-auto">
            I'm currently available for freelance projects, collaborations, and job opportunities.
            Feel free to reach out if you'd like to work together!
          </p>
        </div>
        
        <div className="max-w-3xl mx-auto">
          <div className="glass p-8 rounded-2xl mb-12">
            <h3 className="heading-md mb-6 text-center">Contact Information</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ContactLink 
                href="mailto:hello@example.com" 
                icon={<Mail size={20} />} 
                label="hello@example.com" 
              />
              
              <ContactLink 
                href="https://github.com/" 
                icon={<Github size={20} />} 
                label="GitHub" 
              />
              
              <ContactLink 
                href="https://linkedin.com/in/" 
                icon={<Linkedin size={20} />} 
                label="LinkedIn" 
              />
              
              <ContactLink 
                href="https://twitter.com/" 
                icon={<Twitter size={20} />} 
                label="Twitter" 
              />
              
              <ContactLink 
                href="https://instagram.com/" 
                icon={<Instagram size={20} />} 
                label="Instagram" 
              />
            </div>
          </div>
          
          <div className="glass p-8 rounded-2xl">
            <h3 className="heading-md mb-6 text-center">Looking for a developer?</h3>
            
            <div className="text-center">
              <p className="text-gray-300 mb-6">
                I specialize in building modern web applications, AI-powered solutions, 
                and scalable systems. If you have a project in mind, I'd love to hear about it!
              </p>
              
              <Button withIcon className="mx-auto">
                <Mail size={18} /> Let's Discuss
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
