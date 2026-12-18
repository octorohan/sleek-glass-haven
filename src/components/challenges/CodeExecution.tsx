
import React from 'react';
import { Play, Check, X, Code } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';

interface CodeExecutionProps {
  isRunning: boolean;
  runCode: () => void;
  result: {
    passed: boolean;
    message: string;
    output?: string;
  } | null;
}

const CodeExecution: React.FC<CodeExecutionProps> = ({
  isRunning,
  runCode,
  result
}) => {
  return (
    <>
      <div className="flex justify-end mb-4">
        <Button 
          onClick={runCode} 
          disabled={isRunning}
          size="sm"
          className="gap-1.5"
        >
          {isRunning ? 'Running...' : (
            <>
              <Play size={16} /> Run Code
            </>
          )}
        </Button>
      </div>
      
      {result ? (
        <div className="space-y-4">
          <Alert variant={result.passed ? "default" : "destructive"}>
            <div className="flex items-center gap-2">
              {result.passed ? <Check size={18} /> : <X size={18} />}
              <AlertTitle>{result.message}</AlertTitle>
            </div>
            {result.output && (
              <AlertDescription className="mt-2 font-mono text-xs whitespace-pre-wrap">
                {result.output}
              </AlertDescription>
            )}
          </Alert>
        </div>
      ) : (
        <div className="text-muted-foreground text-center py-12">
          <Code size={36} className="mx-auto mb-4 opacity-20" />
          <p>Run your code to see the output</p>
        </div>
      )}
    </>
  );
};

export default CodeExecution;
