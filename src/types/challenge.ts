
export interface TestCase {
  input: string;
  output: string;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  tags: string[];
  starterCode: string;
  solution: string;
  testCases: TestCase[];
}
