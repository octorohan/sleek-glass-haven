
import React from 'react';
import { TestCase } from '@/types/challenge';

interface TestCaseDisplayProps {
  testCases: TestCase[];
  maxDisplay?: number;
}

const TestCaseDisplay: React.FC<TestCaseDisplayProps> = ({
  testCases,
  maxDisplay = 2
}) => {
  return (
    <div className="bg-background rounded-md p-3 mb-3">
      <h4 className="text-sm font-medium mb-2">Examples:</h4>
      <div className="space-y-2">
        {testCases.slice(0, maxDisplay).map((test, idx) => (
          <div key={idx} className="text-xs font-mono">
            <div>Input: {test.input}</div>
            <div>Output: {test.output}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TestCaseDisplay;
