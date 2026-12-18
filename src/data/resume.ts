
// Personal information
export const personalInfo = {
  name: 'Rohan Kumar',
  title: 'Full-Stack Developer',
  email: 'rohan@example.com',
  phone: '(123) 456-7890',
  location: 'San Francisco, CA',
  socials: [
    { name: 'GitHub', url: 'https://github.com/rohan' },
    { name: 'LinkedIn', url: 'https://linkedin.com/in/rohan' },
    { name: 'Portfolio', url: 'https://rohan.dev' }
  ]
};

// Skills categorized by type
export const skills = [
  {
    name: 'Frontend',
    items: [
      { id: 'html', name: 'HTML5' },
      { id: 'css', name: 'CSS3' },
      { id: 'javascript', name: 'JavaScript' },
      { id: 'typescript', name: 'TypeScript' },
      { id: 'react', name: 'React' },
      { id: 'next', name: 'Next.js' },
      { id: 'tailwind', name: 'Tailwind CSS' },
      { id: 'framer', name: 'Framer Motion' }
    ]
  },
  {
    name: 'Backend',
    items: [
      { id: 'node', name: 'Node.js' },
      { id: 'express', name: 'Express' },
      { id: 'python', name: 'Python' },
      { id: 'django', name: 'Django' },
      { id: 'fastapi', name: 'FastAPI' },
      { id: 'java', name: 'Java' },
      { id: 'spring', name: 'Spring Boot' },
      { id: 'golang', name: 'Go' }
    ]
  },
  {
    name: 'Database',
    items: [
      { id: 'mongodb', name: 'MongoDB' },
      { id: 'postgresql', name: 'PostgreSQL' },
      { id: 'mysql', name: 'MySQL' },
      { id: 'redis', name: 'Redis' },
      { id: 'firebase', name: 'Firebase' },
      { id: 'supabase', name: 'Supabase' }
    ]
  },
  {
    name: 'DevOps',
    items: [
      { id: 'git', name: 'Git' },
      { id: 'github', name: 'GitHub Actions' },
      { id: 'docker', name: 'Docker' },
      { id: 'kubernetes', name: 'Kubernetes' },
      { id: 'aws', name: 'AWS' },
      { id: 'gcp', name: 'Google Cloud' },
      { id: 'azure', name: 'Azure' },
      { id: 'vercel', name: 'Vercel' }
    ]
  },
  {
    name: 'Tools',
    items: [
      { id: 'vscode', name: 'VS Code' },
      { id: 'figma', name: 'Figma' },
      { id: 'jest', name: 'Jest' },
      { id: 'cypress', name: 'Cypress' },
      { id: 'postman', name: 'Postman' },
      { id: 'jira', name: 'Jira' }
    ]
  }
];

// Work experience
export const experiences = [
  {
    company: 'Tech Innovations Inc.',
    position: 'Senior Software Engineer',
    period: 'Jan 2021 - Present',
    responsibilities: [
      'Led the development of a microservices-based e-commerce platform using React, Node.js, and AWS',
      'Improved site performance by 40% through code optimization and implementing CDN solutions',
      'Mentored junior developers and conducted code reviews to ensure code quality',
      'Implemented CI/CD pipelines using GitHub Actions to streamline the deployment process'
    ]
  },
  {
    company: 'Digital Solutions LLC',
    position: 'Full-Stack Developer',
    period: 'Jun 2018 - Dec 2020',
    responsibilities: [
      'Developed and maintained multiple web applications using React, Redux, and Express.js',
      'Created RESTful APIs and integrated third-party services for enhanced functionality',
      'Collaborated with UX/UI designers to implement responsive and user-friendly interfaces',
      'Participated in Agile development processes, including daily stand-ups and sprint planning'
    ]
  },
  {
    company: 'Web Creators Co.',
    position: 'Junior Developer',
    period: 'Aug 2016 - May 2018',
    responsibilities: [
      'Built and maintained client websites using HTML, CSS, JavaScript, and WordPress',
      'Assisted in the development of custom WordPress plugins and themes',
      'Optimized website performance and SEO',
      'Provided technical support to clients and resolved website issues'
    ]
  }
];

// Projects
export const projects = [
  {
    id: 'kgpeers',
    title: 'KGPeers - P2P File Sharing Platform',
    description: 'A peer-to-peer file sharing platform designed for university students, facilitating resource sharing and collaboration.',
    technologies: ['React', 'Node.js', 'MongoDB', 'WebRTC', 'Socket.io'],
    url: 'https://kgpeers.com'
  },
  {
    id: 'aicompanion',
    title: 'AI Companion - Virtual Assistant',
    description: 'An AI-powered virtual assistant that helps users manage tasks, schedule appointments, and access information quickly.',
    technologies: ['React Native', 'Python', 'FastAPI', 'TensorFlow', 'OpenAI'],
    url: 'https://ai-companion-app.com'
  },
  {
    id: 'cryptodashboard',
    title: 'Crypto Dashboard - Real-time Analytics',
    description: 'A comprehensive dashboard for cryptocurrency investors, providing real-time data, analytics, and portfolio management.',
    technologies: ['Next.js', 'TypeScript', 'Redux', 'Tailwind CSS', 'CoinGecko API'],
    url: 'https://crypto-dashboard-demo.vercel.app'
  },
  {
    id: 'healthtracker',
    title: 'Health Tracker - Fitness & Nutrition App',
    description: 'A mobile app for tracking fitness activities, nutrition, and health metrics with personalized recommendations.',
    technologies: ['Flutter', 'Firebase', 'Node.js', 'Express', 'MongoDB'],
    url: 'https://health-tracker-app.dev'
  },
  {
    id: 'smartgardening',
    title: 'Smart Gardening - IoT Plant Care System',
    description: 'An IoT system for automated plant care, monitoring soil moisture, light, and temperature with a mobile app interface.',
    technologies: ['React', 'ESP32', 'MQTT', 'Node.js', 'MongoDB', 'AWS IoT'],
    url: 'https://smart-garden-iot.com'
  },
  {
    id: 'devcollab',
    title: 'DevCollab - Collaborative Coding Platform',
    description: 'A platform for real-time collaborative coding, featuring live code editing, video chat, and project management tools.',
    technologies: ['Vue.js', 'WebSockets', 'Express.js', 'MongoDB', 'Docker'],
    url: 'https://devcollab.io'
  }
];

// Education
export const education = [
  {
    institution: 'University of California, Berkeley',
    degree: 'Master of Science in Computer Science',
    period: '2014 - 2016',
    details: 'Specialized in Artificial Intelligence and Distributed Systems. GPA: 3.8/4.0'
  },
  {
    institution: 'Indian Institute of Technology, Kharagpur',
    degree: 'Bachelor of Technology in Computer Science',
    period: '2010 - 2014',
    details: 'Graduated with honors. GPA: 9.2/10.0'
  }
];
