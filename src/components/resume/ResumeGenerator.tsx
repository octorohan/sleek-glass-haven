
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, FileText, X, Check, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { personalInfo, skills, experiences, projects, education } from '@/data/resume';

interface SkillSelection {
  [key: string]: boolean;
}

interface ProjectSelection {
  [key: string]: boolean;
}

const ResumeGenerator = () => {
  const [selectedSkills, setSelectedSkills] = useState<SkillSelection>({});
  const [selectedProjects, setSelectedProjects] = useState<ProjectSelection>({});
  const [resumeStyle, setResumeStyle] = useState<string>('modern');
  const [previewMode, setPreviewMode] = useState<boolean>(false);
  
  // Initialize selections
  React.useEffect(() => {
    const initialSkills: SkillSelection = {};
    skills.forEach(category => {
      category.items.forEach(skill => {
        initialSkills[skill.id] = false;
      });
    });
    setSelectedSkills(initialSkills);
    
    const initialProjects: ProjectSelection = {};
    projects.forEach(project => {
      initialProjects[project.id] = false;
    });
    setSelectedProjects(initialProjects);
  }, []);
  
  const toggleSkill = (skillId: string) => {
    setSelectedSkills(prev => ({
      ...prev,
      [skillId]: !prev[skillId]
    }));
  };
  
  const toggleProject = (projectId: string) => {
    setSelectedProjects(prev => ({
      ...prev,
      [projectId]: !prev[projectId]
    }));
  };
  
  const selectAllSkills = () => {
    const newSelection = { ...selectedSkills };
    Object.keys(newSelection).forEach(key => {
      newSelection[key] = true;
    });
    setSelectedSkills(newSelection);
  };
  
  const deselectAllSkills = () => {
    const newSelection = { ...selectedSkills };
    Object.keys(newSelection).forEach(key => {
      newSelection[key] = false;
    });
    setSelectedSkills(newSelection);
  };
  
  const selectAllProjects = () => {
    const newSelection = { ...selectedProjects };
    Object.keys(newSelection).forEach(key => {
      newSelection[key] = true;
    });
    setSelectedProjects(newSelection);
  };
  
  const deselectAllProjects = () => {
    const newSelection = { ...selectedProjects };
    Object.keys(newSelection).forEach(key => {
      newSelection[key] = false;
    });
    setSelectedProjects(newSelection);
  };
  
  const generatePDF = () => {
    // In a real implementation, this would generate a PDF using jsPDF or react-pdf
    alert('In a real implementation, this would generate a customized PDF with your selected skills and projects.');
  };
  
  const filteredSkills = () => {
    return skills.map(category => ({
      ...category,
      items: category.items.filter(skill => selectedSkills[skill.id])
    })).filter(category => category.items.length > 0);
  };
  
  const filteredProjects = () => {
    return projects.filter(project => selectedProjects[project.id]);
  };
  
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button className="flex items-center gap-2">
          <FileText size={18} />
          <span>Customize Resume</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Customize Your Resume</DialogTitle>
        </DialogHeader>
        
        <Tabs defaultValue="customize" className="mt-6">
          <TabsList className="grid grid-cols-2 w-full">
            <TabsTrigger value="customize" onClick={() => setPreviewMode(false)}>Customize</TabsTrigger>
            <TabsTrigger value="preview" onClick={() => setPreviewMode(true)}>Preview</TabsTrigger>
          </TabsList>
          
          <TabsContent value="customize" className="space-y-6 py-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Resume Style</h3>
              </div>
              <div className="grid grid-cols-3 gap-4">
                {['modern', 'classic', 'technical'].map(style => (
                  <motion.div
                    key={style}
                    className={`border rounded-lg p-4 cursor-pointer ${resumeStyle === style ? 'border-primary bg-primary/10' : 'border-border'}`}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setResumeStyle(style)}
                  >
                    <div className="flex justify-between items-center">
                      <span className="capitalize">{style}</span>
                      {resumeStyle === style && <Check size={18} className="text-primary" />}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Select Skills</h3>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={selectAllSkills}>Select All</Button>
                  <Button variant="outline" size="sm" onClick={deselectAllSkills}>Deselect All</Button>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {skills.map(category => (
                  <div key={category.name} className="border rounded-lg p-4">
                    <h4 className="font-medium mb-2">{category.name}</h4>
                    <div className="space-y-2">
                      {category.items.map(skill => (
                        <div key={skill.id} className="flex items-center space-x-2">
                          <Checkbox 
                            id={`skill-${skill.id}`}
                            checked={selectedSkills[skill.id] || false}
                            onCheckedChange={() => toggleSkill(skill.id)}
                          />
                          <label 
                            htmlFor={`skill-${skill.id}`}
                            className="text-sm cursor-pointer"
                          >
                            {skill.name}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Select Projects</h3>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={selectAllProjects}>Select All</Button>
                  <Button variant="outline" size="sm" onClick={deselectAllProjects}>Deselect All</Button>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {projects.map(project => (
                  <div key={project.id} className="border rounded-lg p-4">
                    <div className="flex items-start space-x-2">
                      <Checkbox 
                        id={`project-${project.id}`}
                        checked={selectedProjects[project.id] || false}
                        onCheckedChange={() => toggleProject(project.id)}
                        className="mt-1"
                      />
                      <div>
                        <label 
                          htmlFor={`project-${project.id}`}
                          className="font-medium cursor-pointer"
                        >
                          {project.title}
                        </label>
                        <p className="text-sm text-muted-foreground mt-1">{project.description}</p>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {project.technologies.map((tech, idx) => (
                            <span 
                              key={idx} 
                              className="text-xs bg-secondary text-secondary-foreground px-2 py-1 rounded"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="preview" className="py-4">
            <div className="bg-white text-black p-6 rounded-lg shadow-lg max-w-4xl mx-auto border">
              <div className={`resume-${resumeStyle}`}>
                {/* Resume Header */}
                <div className="text-center mb-6">
                  <h1 className="text-2xl font-bold">{personalInfo.name}</h1>
                  <p className="text-muted-foreground">{personalInfo.title}</p>
                  <div className="flex justify-center gap-2 mt-2 text-sm">
                    <span>{personalInfo.email}</span>
                    <span>•</span>
                    <span>{personalInfo.phone}</span>
                    <span>•</span>
                    <span>{personalInfo.location}</span>
                  </div>
                  <div className="flex justify-center gap-3 mt-2">
                    {personalInfo.socials.map((social, idx) => (
                      <a 
                        key={idx} 
                        href={social.url} 
                        className="text-sm text-primary hover:underline"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {social.name}
                      </a>
                    ))}
                  </div>
                </div>
                
                {/* Skills Section */}
                {filteredSkills().length > 0 && (
                  <div className="mb-6">
                    <h2 className="text-lg font-bold mb-2 border-b pb-1">Skills</h2>
                    {filteredSkills().map(category => (
                      <div key={category.name} className="mb-3">
                        <h3 className="font-medium text-sm">{category.name}</h3>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {category.items.map(skill => (
                            <span 
                              key={skill.id} 
                              className="bg-muted px-2 py-1 rounded text-xs"
                            >
                              {skill.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                
                {/* Experience Section */}
                <div className="mb-6">
                  <h2 className="text-lg font-bold mb-2 border-b pb-1">Experience</h2>
                  <div className="space-y-4">
                    {experiences.map((exp, idx) => (
                      <div key={idx}>
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-medium">{exp.position}</h3>
                            <p className="text-sm">{exp.company}</p>
                          </div>
                          <p className="text-sm text-muted-foreground">{exp.period}</p>
                        </div>
                        <ul className="list-disc list-inside mt-2 text-sm space-y-1">
                          {exp.responsibilities.map((resp, respIdx) => (
                            <li key={respIdx}>{resp}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
                
                {/* Projects Section */}
                {filteredProjects().length > 0 && (
                  <div className="mb-6">
                    <h2 className="text-lg font-bold mb-2 border-b pb-1">Projects</h2>
                    <div className="space-y-4">
                      {filteredProjects().map((project) => (
                        <div key={project.id}>
                          <div className="flex justify-between items-start">
                            <h3 className="font-medium">{project.title}</h3>
                            {project.url && (
                              <a 
                                href={project.url} 
                                className="text-sm text-primary hover:underline"
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                View Project
                              </a>
                            )}
                          </div>
                          <p className="text-sm mt-1">{project.description}</p>
                          <div className="flex flex-wrap gap-1 mt-2">
                            {project.technologies.map((tech, techIdx) => (
                              <span 
                                key={techIdx} 
                                className="text-xs bg-muted px-2 py-1 rounded"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {/* Education Section */}
                <div>
                  <h2 className="text-lg font-bold mb-2 border-b pb-1">Education</h2>
                  <div className="space-y-4">
                    {education.map((edu, idx) => (
                      <div key={idx}>
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-medium">{edu.degree}</h3>
                            <p className="text-sm">{edu.institution}</p>
                          </div>
                          <p className="text-sm text-muted-foreground">{edu.period}</p>
                        </div>
                        {edu.details && <p className="text-sm mt-1">{edu.details}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            
            <div className="mt-6 flex justify-center">
              <Button onClick={generatePDF} className="gap-2">
                <Download size={18} />
                Download PDF Resume
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

export default ResumeGenerator;
