
import React from 'react';
import { Github, Instagram, Linkedin, Mail } from 'lucide-react';
import Button from './Button';
import { useToast } from '@/hooks/use-toast';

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
  const { toast } = useToast();
  
  const handleContactClick = () => {
    // Open email client
    window.location.href = "mailto:rohanofficialpurpose@gmail.com?subject=Let's%20Discuss%20a%20Project&body=Hi%20Rohan,%0A%0AI'd%20like%20to%20discuss%20a%20project%20with%20you.%0A%0ABest%20regards,";
    
    // Show toast notification
    toast({
      title: "Email Client Opened",
      description: "Sending an email to rohanofficialpurpose@gmail.com",
      duration: 3000,
    });
  };
  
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
                href="mailto:rohanofficialpurpose@gmail.com" 
                icon={<Mail size={20} />} 
                label="rohanofficialpurpose@gmail.com" 
              />
              
              <ContactLink 
                href="https://github.com/octorohan" 
                icon={<Github size={20} />} 
                label="GitHub" 
              />
              
              <ContactLink 
                href="https://linkedin.com/in/rohan-datusalia-553ba02a2" 
                icon={<Linkedin size={20} />} 
                label="LinkedIn" 
              />
              
              <ContactLink 
                href="https://www.instagram.com/rohan_datusalia/" 
                icon={<Instagram size={20} />} 
                label="Instagram" 
              />
            </div>
          </div>
          
          <div className="glass p-8 rounded-2xl">
            <h3 className="heading-md mb-6 text-center">Looking for a developer?</h3>
            
            <div className="text-center">
              <p className="text-gray-300 mb-6">
                I specialize in building modern web applications with a focus on frontend development. 
                If you have a project in mind that needs clean, user-friendly interfaces, I'd love to hear about it!
              </p>
              
              <Button onClick={handleContactClick} withIcon className="mx-auto">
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
