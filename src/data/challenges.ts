
import { Challenge } from '@/types/challenge';

export const challenges: Challenge[] = [
  {
    id: '1',
    title: 'Two Sum',
    description: 'Given an array of integers nums and a target integer, return indices of the two numbers such that they add up to the target. You may assume that each input would have exactly one solution, and you may not use the same element twice.',
    difficulty: 'Easy',
    tags: ['Arrays', 'Hash Table'],
    languages: {
      javascript: {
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
}`
      },
      python: {
        starterCode: `def two_sum(nums, target):
    # Write your code here
    pass`,
        solution: `def two_sum(nums, target):
    num_map = {}
    
    for i, num in enumerate(nums):
        complement = target - num
        
        if complement in num_map:
            return [num_map[complement], i]
        
        num_map[num] = i
    
    return []`
      },
      cpp: {
        starterCode: `#include <vector>
#include <unordered_map>

std::vector<int> twoSum(std::vector<int>& nums, int target) {
    // Write your code here
    
}`,
        solution: `#include <vector>
#include <unordered_map>

std::vector<int> twoSum(std::vector<int>& nums, int target) {
    std::unordered_map<int, int> map;
    
    for (int i = 0; i < nums.size(); i++) {
        int complement = target - nums[i];
        
        if (map.find(complement) != map.end()) {
            return {map[complement], i};
        }
        
        map[nums[i]] = i;
    }
    
    return {};
}`
      }
    },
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
    languages: {
      javascript: {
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
}`
      },
      python: {
        starterCode: `def is_palindrome(x):
    # Write your code here
    pass`,
        solution: `def is_palindrome(x):
    if x < 0:
        return False
    
    # Convert to string for easy comparison
    str_x = str(x)
    left, right = 0, len(str_x) - 1
    
    while left < right:
        if str_x[left] != str_x[right]:
            return False
        left += 1
        right -= 1
    
    return True`
      },
      cpp: {
        starterCode: `bool isPalindrome(int x) {
    // Write your code here
    
}`,
        solution: `bool isPalindrome(int x) {
    if (x < 0) return false;
    
    long long reversed = 0;
    long long temp = x;
    
    while (temp != 0) {
        int digit = temp % 10;
        reversed = reversed * 10 + digit;
        temp /= 10;
    }
    
    return reversed == x;
}`
      }
    },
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
    languages: {
      javascript: {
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
}`
      },
      python: {
        starterCode: `def is_valid(s):
    # Write your code here
    pass`,
        solution: `def is_valid(s):
    stack = []
    brackets_map = {
        '(': ')',
        '{': '}',
        '[': ']'
    }
    
    for char in s:
        if char in brackets_map:
            stack.append(brackets_map[char])
        elif not stack or stack.pop() != char:
            return False
    
    return len(stack) == 0`
      },
      cpp: {
        starterCode: `#include <string>
#include <stack>
#include <unordered_map>

bool isValid(std::string s) {
    // Write your code here
    
}`,
        solution: `#include <string>
#include <stack>
#include <unordered_map>

bool isValid(std::string s) {
    std::stack<char> stack;
    std::unordered_map<char, char> brackets = {
        {'(', ')'}, 
        {'{', '}'}, 
        {'[', ']'}
    };
    
    for (char c : s) {
        if (brackets.find(c) != brackets.end()) {
            stack.push(brackets[c]);
        } else if (stack.empty() || stack.top() != c) {
            return false;
        } else {
            stack.pop();
        }
    }
    
    return stack.empty();
}`
      }
    },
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
    languages: {
      javascript: {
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
}`
      },
      python: {
        starterCode: `def length_of_longest_substring(s):
    # Write your code here
    pass`,
        solution: `def length_of_longest_substring(s):
    char_map = {}
    max_length = 0
    start = 0
    
    for end, char in enumerate(s):
        if char in char_map:
            start = max(char_map[char] + 1, start)
        
        char_map[char] = end
        max_length = max(max_length, end - start + 1)
    
    return max_length`
      },
      cpp: {
        starterCode: `#include <string>
#include <unordered_map>
#include <algorithm>

int lengthOfLongestSubstring(std::string s) {
    // Write your code here
    
}`,
        solution: `#include <string>
#include <unordered_map>
#include <algorithm>

int lengthOfLongestSubstring(std::string s) {
    std::unordered_map<char, int> charMap;
    int maxLength = 0;
    int start = 0;
    
    for (int end = 0; end < s.length(); end++) {
        char currentChar = s[end];
        
        if (charMap.find(currentChar) != charMap.end()) {
            start = std::max(charMap[currentChar] + 1, start);
        }
        
        charMap[currentChar] = end;
        maxLength = std::max(maxLength, end - start + 1);
    }
    
    return maxLength;
}`
      }
    },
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
    languages: {
      javascript: {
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
}`
      },
      python: {
        starterCode: `def max_area(height):
    # Write your code here
    pass`,
        solution: `def max_area(height):
    max_area = 0
    left = 0
    right = len(height) - 1
    
    while left < right:
        width = right - left
        min_height = min(height[left], height[right])
        max_area = max(max_area, width * min_height)
        
        if height[left] < height[right]:
            left += 1
        else:
            right -= 1
    
    return max_area`
      },
      cpp: {
        starterCode: `#include <vector>
#include <algorithm>

int maxArea(std::vector<int>& height) {
    // Write your code here
    
}`,
        solution: `#include <vector>
#include <algorithm>

int maxArea(std::vector<int>& height) {
    int maxArea = 0;
    int left = 0;
    int right = height.size() - 1;
    
    while (left < right) {
        int width = right - left;
        int minHeight = std::min(height[left], height[right]);
        maxArea = std::max(maxArea, width * minHeight);
        
        if (height[left] < height[right]) {
            left++;
        } else {
            right--;
        }
    }
    
    return maxArea;
}`
      }
    },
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
