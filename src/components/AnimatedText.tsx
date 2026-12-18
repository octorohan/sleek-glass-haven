
import React, { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

interface AnimatedTextProps {
  text: string;
  className?: string;
  delay?: number; // in milliseconds
  staggerDelay?: number; // in milliseconds between each letter
  direction?: 'up' | 'down';
}

const AnimatedText: React.FC<AnimatedTextProps> = ({
  text,
  className,
  delay = 0,
  staggerDelay = 30,
  direction = 'up'
}) => {
  const [isVisible, setIsVisible] = useState(false);
  
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, delay);
    
    return () => clearTimeout(timer);
  }, [delay]);
  
  const animationClass = direction === 'up' ? 'animate-fade-in-up' : 'animate-fade-in-down';
  
  return (
    <span className={cn('inline-block overflow-hidden', className)}>
      {text.split('').map((char, index) => (
        <span
          key={index}
          className={cn(
            'inline-block opacity-0 transition-all',
            isVisible && animationClass
          )}
          style={{
            animationDelay: `${delay + index * staggerDelay}ms`,
            animationFillMode: 'forwards'
          }}
        >
          {char === ' ' ? '\u00A0' : char}
        </span>
      ))}
    </span>
  );
};

export default AnimatedText;
