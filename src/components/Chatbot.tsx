
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SendHorizontal, X } from 'lucide-react';
import ChatMessage, { ChatMessageProps } from './ChatMessage';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface ChatbotProps {
  isOpen: boolean;
  onClose: () => void;
}

const INITIAL_MESSAGES: ChatMessageProps[] = [
  {
    content: "👋 Hi there! I'm Rohan's AI assistant. Feel free to ask me anything about Rohan's projects, skills, or experience!",
    isUser: false,
    timestamp: new Date()
  }
];

const Chatbot: React.FC<ChatbotProps> = ({ isOpen, onClose }) => {
  const [messages, setMessages] = useState<ChatMessageProps[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to the bottom when new messages are added
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 300);
    }
  }, [isOpen]);

  const handleSendMessage = async () => {
    if (input.trim() === '') return;
    
    const userMessage: ChatMessageProps = {
      content: input,
      isUser: true,
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);
    
    try {
      // In a real implementation, you'd call the OpenAI API here
      // For now, we'll simulate a response
      const botResponse = await simulateAIResponse(input);
      
      setTimeout(() => {
        const botMessage: ChatMessageProps = {
          content: botResponse,
          isUser: false,
          timestamp: new Date()
        };
        
        setMessages(prev => [...prev, botMessage]);
        setIsTyping(false);
      }, 1000 + Math.random() * 1000); // Random delay to simulate thinking
      
    } catch (error) {
      console.error('Error getting AI response:', error);
      setIsTyping(false);
      
      // Add error message
      const errorMessage: ChatMessageProps = {
        content: "Sorry, I'm having trouble connecting right now. Please try again later.",
        isUser: false,
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, errorMessage]);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed bottom-24 right-6 w-80 sm:w-96 h-[500px] bg-black/80 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl z-40 flex flex-col overflow-hidden"
          initial={{ opacity: 0, y: 20, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.9 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
        >
          {/* Chat header */}
          <div className="flex items-center justify-between p-4 border-b border-white/10">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
                <span className="text-primary text-xl">R</span>
              </div>
              <div>
                <h3 className="font-medium">Rohan's Assistant</h3>
                <p className="text-xs text-gray-400">Ask me anything about Rohan</p>
              </div>
            </div>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={onClose}
              className="hover:bg-white/10"
            >
              <X size={18} />
            </Button>
          </div>
          
          {/* Chat messages */}
          <div className="flex-1 p-4 overflow-y-auto scrollbar-none">
            {messages.map((message, index) => (
              <ChatMessage 
                key={index} 
                content={message.content} 
                isUser={message.isUser} 
                timestamp={message.timestamp} 
              />
            ))}
            
            {isTyping && (
              <div className="flex gap-3 mb-4">
                <div className="flex-shrink-0 w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
                  <span className="text-primary text-sm">R</span>
                </div>
                <div className="max-w-[75%] rounded-2xl p-3 bg-white/10 backdrop-blur-md border border-white/10">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '300ms' }}></div>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>
          
          {/* Chat input */}
          <div className="p-4 border-t border-white/10">
            <div className="flex items-center gap-2">
              <input
                ref={inputRef}
                type="text"
                placeholder="Ask something about Rohan..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyPress}
                className="flex-1 bg-white/5 border border-white/10 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <Button 
                onClick={handleSendMessage} 
                disabled={isTyping || input.trim() === ''}
                size="icon"
                className={cn(
                  "rounded-full",
                  isTyping && "opacity-50 cursor-not-allowed"
                )}
              >
                <SendHorizontal size={16} />
              </Button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// Function to simulate AI responses (to be replaced with real OpenAI API calls)
const simulateAIResponse = async (input: string): Promise<string> => {
  // Convert input to lowercase for easier matching
  const query = input.toLowerCase();
  
  // Simple pattern matching for demo purposes
  if (query.includes('kgpeers')) {
    return "KGPeers is an ultra-low latency stranger chat application built by Rohan. It features real-time messaging, user matching algorithms, and end-to-end encryption. It was built using React, Node.js, WebSockets, Redis, and MongoDB.";
  } 
  else if (query.includes('bazzar') || query.includes('prime')) {
    return "KGP Prime BAZZAR is a scalable marketplace platform for campus students to buy, sell, and trade items. Rohan built it using Next.js, Express, PostgreSQL, Redux, and AWS S3. It includes features like real-time notifications, secure payment integration, and an intelligent recommendation system.";
  }
  else if (query.includes('chemical') || query.includes('engineering')) {
    return "The Chemical Engineering Learning Website is an interactive educational platform with visualization tools, simulation graphs, and learning resources for chemical engineering students. Rohan built it using Vue.js, D3.js, Python, Flask, and NumPy. It includes complex formula calculations and dynamic charting.";
  }
  else if (query.includes('tech stack') || query.includes('technologies')) {
    return "Rohan's primary tech stack includes:\n• Frontend: React, Next.js, Tailwind CSS, Framer Motion\n• Backend: Node.js, Express, Django, Flask\n• Databases: MongoDB, PostgreSQL, Redis\n• AI/ML: TensorFlow, PyTorch, LangChain, OpenAI API\n• DevOps: Docker, Git, AWS";
  }
  else if (query.includes('contact') || query.includes('hire') || query.includes('email')) {
    return "You can contact Rohan via email at hello@example.com or connect with him on LinkedIn, GitHub, or Instagram. He's currently available for freelance projects and job opportunities!";
  }
  else if (query.includes('skills')) {
    return "Rohan's key skills include:\n• Full-stack web development\n• Scalable system architecture\n• AI & Machine Learning\n• Real-time applications\n• UI/UX design\n• Problem-solving";
  }
  else if (query.includes('iit') || query.includes('education')) {
    return "Rohan is a student at IIT Kharagpur, one of the premier technical institutes in India. He's pursuing his degree in Computer Science and Engineering with a focus on AI and Machine Learning.";
  }
  else if (query.includes('hello') || query.includes('hi') || query.includes('hey')) {
    return "Hello there! 👋 I'm Rohan's AI assistant. How can I help you today? You can ask me about his projects, skills, education, or anything else you'd like to know!";
  }
  else {
    return "Thanks for your question! Rohan is a full-stack developer and AI enthusiast with expertise in building scalable web applications and interactive systems. If you're looking for specific information, feel free to ask about his projects (KGPeers, KGP Prime BAZZAR, Chemical Engineering Website), skills, or education!";
  }
};

export default Chatbot;
