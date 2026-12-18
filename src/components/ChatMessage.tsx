
import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Bot, User } from 'lucide-react';

export interface ChatMessageProps {
  content: string;
  isUser: boolean;
  timestamp: Date;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ content, isUser, timestamp }) => {
  return (
    <motion.div
      className={cn(
        'flex gap-3 mb-4',
        isUser ? 'justify-end' : 'justify-start'
      )}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {!isUser && (
        <div className="flex-shrink-0 w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
          <Bot size={16} className="text-primary" />
        </div>
      )}
      
      <div
        className={cn(
          'max-w-[75%] rounded-2xl p-3',
          isUser ? 'bg-primary/90 text-white' : 'bg-white/10 backdrop-blur-md border border-white/10'
        )}
      >
        <p className="text-sm whitespace-pre-wrap">{content}</p>
        <p className={cn(
          'text-xs mt-1',
          isUser ? 'text-white/70' : 'text-gray-400'
        )}>
          {timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </p>
      </div>
      
      {isUser && (
        <div className="flex-shrink-0 w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
          <User size={16} className="text-primary" />
        </div>
      )}
    </motion.div>
  );
};

export default ChatMessage;
