
import React, { useState } from 'react';
import { challenges } from '@/data/challenges';
import ChallengeCard from './ChallengeCard';
import CodeEditor from './CodeEditor';
import { Tab, Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { motion } from 'framer-motion';
import { Tag } from 'lucide-react';

const ChallengesList = () => {
  const [selectedChallenge, setSelectedChallenge] = useState(challenges[0]);
  const [activeTab, setActiveTab] = useState('all');
  
  const filterChallenges = (difficulty: string) => {
    if (difficulty === 'all') return challenges;
    return challenges.filter(challenge => challenge.difficulty.toLowerCase() === difficulty.toLowerCase());
  };
  
  const filteredChallenges = filterChallenges(activeTab);
  
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-4 space-y-6">
        <Tabs defaultValue="all" onValueChange={setActiveTab}>
          <TabsList className="grid grid-cols-4 mb-6">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="easy">Easy</TabsTrigger>
            <TabsTrigger value="medium">Medium</TabsTrigger>
            <TabsTrigger value="hard">Hard</TabsTrigger>
          </TabsList>
        </Tabs>
        
        <div className="space-y-4 max-h-[600px] overflow-y-auto pr-4 custom-scrollbar">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ staggerChildren: 0.1 }}
            className="space-y-4"
          >
            {filteredChallenges.map((challenge, index) => (
              <motion.div
                key={challenge.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <ChallengeCard 
                  challenge={challenge} 
                  isSelected={selectedChallenge.id === challenge.id}
                  onClick={() => setSelectedChallenge(challenge)}
                />
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
      
      <div className="lg:col-span-8">
        <CodeEditor challenge={selectedChallenge} />
      </div>
    </div>
  );
};

export default ChallengesList;
