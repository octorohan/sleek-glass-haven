
export interface TestCase {
  input: string;
  output: string;
}

export type ProgrammingLanguage = 'javascript' | 'python' | 'cpp';

export interface LanguageCode {
  starterCode: string;
  solution: string;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  tags: string[];
  languages: Record<ProgrammingLanguage, LanguageCode>;
  testCases: TestCase[];
}
