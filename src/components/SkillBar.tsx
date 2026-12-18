
import React, { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

interface SkillBarProps {
  name: string;
  percentage: number;
  color?: string;
  icon?: React.ReactNode;
  className?: string;
  delay?: number;
}

const SkillBar: React.FC<SkillBarProps> = ({
  name,
  percentage,
  color = 'bg-primary',
  icon,
  className,
  delay = 0
}) => {
  const [width, setWidth] = useState(0);
  
  useEffect(() => {
    const timer = setTimeout(() => {
      setWidth(percentage);
    }, delay);
    
    return () => clearTimeout(timer);
  }, [percentage, delay]);
  
  return (
    <div className={cn('mb-6', className)}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          {icon && <span className="text-gray-400">{icon}</span>}
          <span className="font-medium">{name}</span>
        </div>
        <span className="text-sm text-gray-400">{percentage}%</span>
      </div>
      
      <div className="h-2 bg-white/5 rounded-full overflow-hidden">
        <div 
          className={cn('h-full rounded-full transition-all duration-1000 ease-out', color)}
          style={{ width: `${width}%` }}
        ></div>
      </div>
    </div>
  );
};

export default SkillBar;
