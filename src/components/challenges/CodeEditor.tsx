
import React, { useState, useRef, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Check, X, Code, Eye, EyeOff, Languages } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Challenge, ProgrammingLanguage } from '@/types/challenge';
import { cn } from '@/lib/utils';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface CodeEditorProps {
  challenge: Challenge;
}

const languageOptions: { value: ProgrammingLanguage; label: string; monacoLang: string }[] = [
  { value: 'javascript', label: 'JavaScript', monacoLang: 'javascript' },
  { value: 'python', label: 'Python', monacoLang: 'python' },
  { value: 'cpp', label: 'C++', monacoLang: 'cpp' }
];

const CodeEditor: React.FC<CodeEditorProps> = ({ challenge }) => {
  const [selectedLanguage, setSelectedLanguage] = useState<ProgrammingLanguage>('javascript');
  const [code, setCode] = useState(challenge.languages[selectedLanguage].starterCode);
  const [result, setResult] = useState<{
    passed: boolean;
    message: string;
    output?: string;
  } | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const editorRef = useRef(null);
  
  // Function to handle language change
  const handleLanguageChange = (value: ProgrammingLanguage) => {
    setSelectedLanguage(value);
    setCode(challenge.languages[value].starterCode);
    setResult(null);
    setShowSolution(false);
  };
  
  // Function to handle editor mounting
  const handleEditorDidMount = (editor: any) => {
    editorRef.current = editor;
  };
  
  // Reset code to starter code when challenge changes
  useEffect(() => {
    setCode(challenge.languages[selectedLanguage].starterCode);
    setResult(null);
    setShowSolution(false);
  }, [challenge, selectedLanguage]);
  
  // Function to run the code
  const runCode = async () => {
    setIsRunning(true);
    setResult(null);
    
    try {
      // This is a simulated code execution
      // In a real app, you would use WebAssembly or an API for secure code execution
      setTimeout(() => {
        try {
          let userFn;
          
          if (selectedLanguage === 'javascript') {
            // Create a function from the user's JavaScript code
            userFn = new Function('return ' + code)();
          } else {
            // For Python and C++, we'd normally use a backend service or WebAssembly
            // For this demo, we'll simulate the execution
            userFn = (...args: any[]) => {
              // This is just a simulation for other languages
              // In a real app, you'd need a proper execution environment
              console.log(`Simulating execution for ${selectedLanguage}`);
              
              // Compare with solution as a basic simulation
              const solutionCode = challenge.languages[selectedLanguage].solution;
              const userCodeClean = code.replace(/\s+/g, '');
              const solutionCodeClean = solutionCode.replace(/\s+/g, '');
              
              // If code is similar to solution, assume it's correct
              const similarity = userCodeClean.length > 0 ? 
                solutionCodeClean.includes(userCodeClean.substring(0, Math.min(userCodeClean.length, 100))) : 0;
              
              // This is a very basic simulation - in real life you'd need actual execution
              if (similarity && args.length > 0) {
                // Try to parse the expected output and return it
                const lastTestCase = challenge.testCases[challenge.testCases.length - 1];
                try {
                  return JSON.parse(lastTestCase.output);
                } catch (e) {
                  return lastTestCase.output === 'true' ? true : false;
                }
              }
              
              return null;
            };
          }
          
          // Run each test case
          const testResults = challenge.testCases.map(test => {
            const args = JSON.parse(test.input);
            const expected = JSON.parse(test.output);
            const actual = selectedLanguage === 'javascript' ? 
              userFn(...args) : userFn(args);
            
            return {
              passed: JSON.stringify(actual) === JSON.stringify(expected),
              input: test.input,
              expected: test.output,
              actual: JSON.stringify(actual)
            };
          });
          
          const allPassed = testResults.every(test => test.passed);
          
          if (allPassed) {
            setResult({
              passed: true,
              message: 'All test cases passed!',
              output: 'Success! Your solution passed all test cases.'
            });
          } else {
            const failedTest = testResults.find(test => !test.passed);
            setResult({
              passed: false,
              message: 'Some test cases failed.',
              output: `Test failed.\nInput: ${failedTest?.input}\nExpected: ${failedTest?.expected}\nActual: ${failedTest?.actual}`
            });
          }
        } catch (error) {
          setResult({
            passed: false,
            message: 'Error executing code',
            output: error instanceof Error ? error.message : 'Unknown error'
          });
        }
        
        setIsRunning(false);
      }, 1000);
    } catch (error) {
      setResult({
        passed: false,
        message: 'Error executing code',
        output: error instanceof Error ? error.message : 'Unknown error'
      });
      setIsRunning(false);
    }
  };
  
  // Get current editor language
  const getCurrentEditorLanguage = () => {
    const lang = languageOptions.find(l => l.value === selectedLanguage);
    return lang ? lang.monacoLang : 'javascript';
  };
  
  return (
    <motion.div
      className="bg-card border rounded-lg overflow-hidden shadow-md"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="bg-muted p-4 border-b flex flex-col">
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-lg font-medium">{challenge.title}</h3>
          <div className="flex gap-2">
            <Select 
              value={selectedLanguage} 
              onValueChange={(value) => handleLanguageChange(value as ProgrammingLanguage)}
            >
              <SelectTrigger className="w-[180px] h-9">
                <div className="flex items-center gap-2">
                  <Languages size={16} />
                  <SelectValue placeholder="Select Language" />
                </div>
              </SelectTrigger>
              <SelectContent>
                {languageOptions.map((language) => (
                  <SelectItem key={language.value} value={language.value}>
                    {language.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button 
              variant="secondary" 
              size="sm" 
              onClick={() => setShowSolution(!showSolution)}
              className="gap-1.5"
            >
              {showSolution ? <EyeOff size={16} /> : <Eye size={16} />}
              {showSolution ? 'Hide Solution' : 'Show Solution'}
            </Button>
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
        </div>
        <p className="text-muted-foreground text-sm mb-4">{challenge.description}</p>
        
        <div className="bg-background rounded-md p-3 mb-3">
          <h4 className="text-sm font-medium mb-2">Examples:</h4>
          <div className="space-y-2">
            {challenge.testCases.slice(0, 2).map((test, idx) => (
              <div key={idx} className="text-xs font-mono">
                <div>Input: {test.input}</div>
                <div>Output: {test.output}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      <Tabs defaultValue="editor" className="w-full">
        <TabsList className="bg-muted border-b rounded-none px-4">
          <TabsTrigger value="editor" className="data-[state=active]:bg-background">Code Editor</TabsTrigger>
          <TabsTrigger value="output" className="data-[state=active]:bg-background">Output</TabsTrigger>
        </TabsList>
        
        <TabsContent value="editor" className="m-0">
          <div className="h-[500px] border-0">
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedLanguage}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="h-full"
              >
                <Editor
                  height="100%"
                  defaultLanguage={getCurrentEditorLanguage()}
                  language={getCurrentEditorLanguage()}
                  theme="vs-dark"
                  value={showSolution ? challenge.languages[selectedLanguage].solution : code}
                  onChange={(value) => !showSolution && setCode(value || '')}
                  onMount={handleEditorDidMount}
                  options={{
                    readOnly: showSolution,
                    minimap: { enabled: false },
                    scrollBeyondLastLine: false,
                    fontSize: 14,
                  }}
                />
              </motion.div>
            </AnimatePresence>
          </div>
        </TabsContent>
        
        <TabsContent value="output" className="m-0 p-4 h-[500px] overflow-y-auto bg-muted/50">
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
        </TabsContent>
      </Tabs>
    </motion.div>
  );
};

export default CodeEditor;
