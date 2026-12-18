
import { Challenge } from '@/types/challenge';

export const challenges: Challenge[] = [
  {
    id: '1',
    title: 'Two Sum',
    description: 'Given an array of integers nums and a target integer, return indices of the two numbers such that they add up to the target. You may assume that each input would have exactly one solution, and you may not use the same element twice.',
    difficulty: 'Easy',
    tags: ['Arrays', 'Hash Table'],
    starterCode: `function twoSum(nums, target) {
  // Write your code here
  
}`,
    solution: `function twoSum(nums, target) {
  const map = new Map();
  
  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    
    if (map.has(complement)) {
      return [map.get(complement), i];
    }
    
    map.set(nums[i], i);
  }
  
  return [];
}`,
    testCases: [
      {
        input: '[[2, 7, 11, 15], 9]',
        output: '[0, 1]'
      },
      {
        input: '[[3, 2, 4], 6]',
        output: '[1, 2]'
      },
      {
        input: '[[3, 3], 6]',
        output: '[0, 1]'
      }
    ]
  },
  {
    id: '2',
    title: 'Palindrome Number',
    description: 'Determine whether an integer is a palindrome. An integer is a palindrome when it reads the same forward and backward.',
    difficulty: 'Easy',
    tags: ['Math', 'String'],
    starterCode: `function isPalindrome(x) {
  // Write your code here
  
}`,
    solution: `function isPalindrome(x) {
  if (x < 0) return false;
  
  const str = x.toString();
  let left = 0;
  let right = str.length - 1;
  
  while (left < right) {
    if (str[left] !== str[right]) {
      return false;
    }
    left++;
    right--;
  }
  
  return true;
}`,
    testCases: [
      {
        input: '[121]',
        output: 'true'
      },
      {
        input: '[-121]',
        output: 'false'
      },
      {
        input: '[10]',
        output: 'false'
      }
    ]
  },
  {
    id: '3',
    title: 'Valid Parentheses',
    description: 'Given a string s containing just the characters \'(\', \')\', \'{\', \'}\', \'[\' and \']\', determine if the input string is valid. An input string is valid if: Open brackets must be closed by the same type of brackets, and open brackets must be closed in the correct order.',
    difficulty: 'Medium',
    tags: ['Stack', 'String'],
    starterCode: `function isValid(s) {
  // Write your code here
  
}`,
    solution: `function isValid(s) {
  const stack = [];
  const map = {
    '(': ')',
    '{': '}',
    '[': ']'
  };
  
  for (let i = 0; i < s.length; i++) {
    const char = s[i];
    
    if (map[char]) {
      stack.push(map[char]);
    } else if (stack.pop() !== char) {
      return false;
    }
  }
  
  return stack.length === 0;
}`,
    testCases: [
      {
        input: '["()"]',
        output: 'true'
      },
      {
        input: '["()[]{}"]',
        output: 'true'
      },
      {
        input: '["(]"]',
        output: 'false'
      }
    ]
  },
  {
    id: '4',
    title: 'Longest Substring Without Repeating Characters',
    description: 'Given a string s, find the length of the longest substring without repeating characters.',
    difficulty: 'Medium',
    tags: ['Hash Table', 'Two Pointers', 'String'],
    starterCode: `function lengthOfLongestSubstring(s) {
  // Write your code here
  
}`,
    solution: `function lengthOfLongestSubstring(s) {
  let maxLength = 0;
  let start = 0;
  const charMap = new Map();
  
  for (let end = 0; end < s.length; end++) {
    const currentChar = s[end];
    
    if (charMap.has(currentChar)) {
      start = Math.max(charMap.get(currentChar) + 1, start);
    }
    
    charMap.set(currentChar, end);
    maxLength = Math.max(maxLength, end - start + 1);
  }
  
  return maxLength;
}`,
    testCases: [
      {
        input: '["abcabcbb"]',
        output: '3'
      },
      {
        input: '["bbbbb"]',
        output: '1'
      },
      {
        input: '["pwwkew"]',
        output: '3'
      }
    ]
  },
  {
    id: '5',
    title: 'Container With Most Water',
    description: 'Given n non-negative integers a1, a2, ..., an, where each represents a point at coordinate (i, ai). n vertical lines are drawn such that the two endpoints of the line i is at (i, ai) and (i, 0). Find two lines, which, together with the x-axis forms a container, such that the container contains the most water.',
    difficulty: 'Hard',
    tags: ['Array', 'Two Pointers'],
    starterCode: `function maxArea(height) {
  // Write your code here
  
}`,
    solution: `function maxArea(height) {
  let maxArea = 0;
  let left = 0;
  let right = height.length - 1;
  
  while (left < right) {
    const width = right - left;
    const minHeight = Math.min(height[left], height[right]);
    maxArea = Math.max(maxArea, width * minHeight);
    
    if (height[left] < height[right]) {
      left++;
    } else {
      right--;
    }
  }
  
  return maxArea;
}`,
    testCases: [
      {
        input: '[[1,8,6,2,5,4,8,3,7]]',
        output: '49'
      },
      {
        input: '[[1,1]]',
        output: '1'
      },
      {
        input: '[[4,3,2,1,4]]',
        output: '16'
      }
    ]
  }
];
