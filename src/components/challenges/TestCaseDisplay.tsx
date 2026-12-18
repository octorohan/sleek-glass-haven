
import React from 'react';
import { TestCase } from '@/types/challenge';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';

interface TestCaseDisplayProps {
  testCases: TestCase[];
  maxDisplay?: number;
  results?: {
    index: number;
    passed: boolean;
    input: string;
    expected: string;
    actual: string;
  }[];
}

const TestCaseDisplay: React.FC<TestCaseDisplayProps> = ({
  testCases,
  maxDisplay = 2,
  results = []
}) => {
  const displayCases = results.length > 0 ? results : testCases.slice(0, maxDisplay).map((test, idx) => ({
    index: idx,
    passed: false,
    input: test.input,
    expected: test.output,
    actual: ''
  }));

  return (
    <div className="bg-background rounded-md p-3 mb-3">
      <h4 className="text-sm font-medium mb-2">
        {results.length > 0 ? 'Test Results:' : 'Examples:'}
      </h4>
      <div className="space-y-3">
        {displayCases.map((test, idx) => (
          <motion.div 
            key={idx} 
            className={`text-xs font-mono p-2 rounded ${
              results.length > 0 
                ? (test.passed ? 'bg-green-500/10 border border-green-500/30' : 'bg-red-500/10 border border-red-500/30') 
                : 'bg-muted/50'
            }`}
            initial={results.length > 0 ? { opacity: 0, y: 10 } : false}
            animate={results.length > 0 ? { opacity: 1, y: 0 } : false}
            transition={{ duration: 0.3, delay: idx * 0.1 }}
          >
            {results.length > 0 && (
              <div className="flex justify-between items-center mb-1">
                <span>Test Case #{test.index + 1}</span>
                <Badge variant={test.passed ? "success" : "destructive"}>
                  {test.passed ? 'Passed' : 'Failed'}
                </Badge>
              </div>
            )}
            <div>
              <span className="text-muted-foreground">Input:</span> {test.input}
            </div>
            <div>
              <span className="text-muted-foreground">Expected:</span> {test.expected}
            </div>
            {results.length > 0 && test.actual && (
              <div>
                <span className="text-muted-foreground">Actual:</span> {test.actual}
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default TestCaseDisplay;
