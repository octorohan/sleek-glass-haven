
import React from 'react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { Tag, Check, AlertCircle } from 'lucide-react';
import { Challenge } from '@/types/challenge';

interface ChallengeCardProps {
  challenge: Challenge;
  isSelected: boolean;
  onClick: () => void;
}

const ChallengeCard: React.FC<ChallengeCardProps> = ({ challenge, isSelected, onClick }) => {
  const difficultyColor = {
    easy: 'bg-green-500/10 text-green-500 border-green-500/20',
    medium: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
    hard: 'bg-red-500/10 text-red-500 border-red-500/20',
  }[challenge.difficulty.toLowerCase()];
  
  return (
    <motion.div
      className={cn(
        'p-4 rounded-lg border cursor-pointer transition-all duration-300',
        isSelected 
          ? 'border-primary/50 bg-primary/5 shadow-md shadow-primary/10' 
          : 'border-border bg-card hover:border-primary/30 hover:bg-primary/5'
      )}
      onClick={onClick}
      whileHover={{ scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
    >
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-medium text-lg">{challenge.title}</h3>
        <span className={cn('px-2 py-1 text-xs font-medium rounded-full border', difficultyColor)}>
          {challenge.difficulty}
        </span>
      </div>
      
      <p className="text-muted-foreground text-sm mb-3 line-clamp-2">
        {challenge.description.substring(0, 100)}...
      </p>
      
      <div className="flex items-center text-xs text-muted-foreground">
        <Tag size={14} className="mr-1.5" />
        <span>{challenge.tags.join(', ')}</span>
      </div>
    </motion.div>
  );
};

export default ChallengeCard;
