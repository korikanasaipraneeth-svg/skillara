import { execute, queryOne } from './db.ts';

export async function seedCodingQuestionsIfEmpty(): Promise<void> {
  const countRow = await queryOne<{ cnt: string }>('SELECT COUNT(*) as cnt FROM coding_questions');
  if (Number(countRow?.cnt ?? 0) > 0) return;

  const now = new Date().toISOString();
  const questions = [
    {
      id: 'q_two_sum',
      slug: 'two-sum',
      problem_number: 1,
      title: 'Two Sum',
      description:
        'Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.',
      difficulty: 'Easy',
      category: 'Arrays',
      topics: ['Arrays', 'Hash Tables'],
      companies: ['Amazon', 'Google', 'Microsoft', 'Adobe'],
      constraints_text: '2 <= nums.length <= 10^4\n-10^9 <= nums[i] <= 10^9\nOnly one valid answer exists.',
      input_format: 'nums: number[], target: number',
      output_format: 'number[] (indices of the two numbers)',
      explanation: 'Use a hash map to store value -> index as you iterate. For each num, check if (target - num) exists in the map.',
      supported_languages: ['JavaScript', 'TypeScript', 'Python'],
      function_name: 'twoSum',
      starter_code: {
        JavaScript: 'function twoSum(nums, target) {\n  // Write your solution here\n  \n}',
        TypeScript: 'function twoSum(nums: number[], target: number): number[] {\n  // Write your solution here\n  return [];\n}',
        Python: 'def twoSum(nums, target):\n    # Write your solution here\n    pass',
      },
      sample_test_cases: [
        { input: [[2, 7, 11, 15], 9], expected: [0, 1] },
        { input: [[3, 2, 4], 6], expected: [1, 2] },
      ],
      hidden_test_cases: [
        { input: [[3, 3], 6], expected: [0, 1] },
        { input: [[-1, -2, -3, -4, -5], -8], expected: [2, 4] },
        { input: [[0, 4, 3, 0], 0], expected: [0, 3] },
      ],
    },
    {
      id: 'q_valid_parentheses',
      slug: 'valid-parentheses',
      problem_number: 2,
      title: 'Valid Parentheses',
      description:
        'Given a string `s` containing just the characters `(`, `)`, `{`, `}`, `[` and `]`, determine if the input string is valid.\n\nAn input string is valid if:\n1. Open brackets must be closed by the same type of brackets.\n2. Open brackets must be closed in the correct order.',
      difficulty: 'Easy',
      category: 'Stacks',
      topics: ['Strings', 'Stacks'],
      companies: ['Amazon', 'Microsoft', 'TCS', 'Infosys'],
      constraints_text: '1 <= s.length <= 10^4\ns consists of parentheses only.',
      input_format: 's: string',
      output_format: 'boolean',
      explanation: 'Push opening brackets onto a stack and pop when matching closing brackets appear.',
      supported_languages: ['JavaScript', 'TypeScript', 'Python'],
      function_name: 'isValid',
      starter_code: {
        JavaScript: 'function isValid(s) {\n  // Write your solution here\n  \n}',
        TypeScript: 'function isValid(s: string): boolean {\n  // Write your solution here\n  return false;\n}',
        Python: 'def isValid(s):\n    # Write your solution here\n    pass',
      },
      sample_test_cases: [
        { input: ['()[]{}'], expected: true },
        { input: ['(]'], expected: false },
      ],
      hidden_test_cases: [
        { input: ['({[]})'], expected: true },
        { input: ['([)]'], expected: false },
        { input: ['['], expected: false },
      ],
    },
    {
      id: 'q_max_subarray',
      slug: 'maximum-subarray',
      problem_number: 3,
      title: 'Maximum Subarray',
      description:
        'Given an integer array `nums`, find the contiguous subarray (containing at least one number) which has the largest sum and return its sum.',
      difficulty: 'Medium',
      category: 'Dynamic Programming',
      topics: ['Arrays', 'Dynamic Programming'],
      companies: ['Google', 'Amazon', 'Microsoft', 'Adobe'],
      constraints_text: '1 <= nums.length <= 10^5\n-10^4 <= nums[i] <= 10^4',
      input_format: 'nums: number[]',
      output_format: 'number',
      explanation: "Use Kadane's algorithm: track currentMax = max(num, currentMax + num) and globalMax.",
      supported_languages: ['JavaScript', 'TypeScript', 'Python'],
      function_name: 'maxSubArray',
      starter_code: {
        JavaScript: 'function maxSubArray(nums) {\n  // Write your solution here\n  \n}',
        TypeScript: 'function maxSubArray(nums: number[]): number {\n  // Write your solution here\n  return 0;\n}',
        Python: 'def maxSubArray(nums):\n    # Write your solution here\n    pass',
      },
      sample_test_cases: [
        { input: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], expected: 6 },
        { input: [[1]], expected: 1 },
      ],
      hidden_test_cases: [
        { input: [[5, 4, -1, 7, 8]], expected: 23 },
        { input: [[-1, -2, -3]], expected: -1 },
      ],
    },
    {
      id: 'q_binary_search',
      slug: 'binary-search',
      problem_number: 4,
      title: 'Binary Search',
      description:
        'Given an array of integers `nums` which is sorted in ascending order, and an integer `target`, write a function to search `target` in `nums`. If `target` exists, return its index. Otherwise, return `-1`.',
      difficulty: 'Easy',
      category: 'Binary Search',
      topics: ['Arrays', 'Binary Search'],
      companies: ['Google', 'Infosys', 'Wipro', 'Accenture'],
      constraints_text: '1 <= nums.length <= 10^4\nAll integers in nums are unique.\nnums is sorted in ascending order.',
      input_format: 'nums: number[], target: number',
      output_format: 'number',
      explanation: 'Maintain left and right pointers and halve the search space each step in O(log n).',
      supported_languages: ['JavaScript', 'TypeScript', 'Python'],
      function_name: 'search',
      starter_code: {
        JavaScript: 'function search(nums, target) {\n  // Write your solution here\n  \n}',
        TypeScript: 'function search(nums: number[], target: number): number {\n  // Write your solution here\n  return -1;\n}',
        Python: 'def search(nums, target):\n    # Write your solution here\n    pass',
      },
      sample_test_cases: [
        { input: [[-1, 0, 3, 5, 9, 12], 9], expected: 4 },
        { input: [[-1, 0, 3, 5, 9, 12], 2], expected: -1 },
      ],
      hidden_test_cases: [
        { input: [[5], 5], expected: 0 },
        { input: [[1, 2, 3, 4, 5], 1], expected: 0 },
      ],
    },
    {
      id: 'q_climbing_stairs',
      slug: 'climbing-stairs',
      problem_number: 5,
      title: 'Climbing Stairs',
      description:
        'You are climbing a staircase. It takes `n` steps to reach the top. Each time you can either climb 1 or 2 steps. In how many distinct ways can you climb to the top?',
      difficulty: 'Easy',
      category: 'Dynamic Programming',
      topics: ['Dynamic Programming', 'Mathematics'],
      companies: ['Amazon', 'Adobe', 'TCS'],
      constraints_text: '1 <= n <= 45',
      input_format: 'n: number',
      output_format: 'number',
      explanation: 'The number of ways to reach step n is ways(n-1) + ways(n-2) (Fibonacci sequence).',
      supported_languages: ['JavaScript', 'TypeScript', 'Python'],
      function_name: 'climbStairs',
      starter_code: {
        JavaScript: 'function climbStairs(n) {\n  // Write your solution here\n  \n}',
        TypeScript: 'function climbStairs(n: number): number {\n  // Write your solution here\n  return 0;\n}',
        Python: 'def climbStairs(n):\n    # Write your solution here\n    pass',
      },
      sample_test_cases: [
        { input: [2], expected: 2 },
        { input: [3], expected: 3 },
      ],
      hidden_test_cases: [
        { input: [1], expected: 1 },
        { input: [5], expected: 8 },
        { input: [10], expected: 89 },
      ],
    },
  ];

  const insertSql = `
    INSERT INTO coding_questions (
      id, slug, problem_number, title, description, difficulty, category,
      topics_json, companies_json, constraints_text, input_format, output_format,
      explanation, supported_languages_json, function_name, starter_code_json,
      sample_test_cases_json, hidden_test_cases_json, time_limit_ms, memory_limit_mb,
      status, created_by, created_at, updated_at
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, 2000, 128, 'published', 'system', $19, $20)
  `;

  for (const q of questions) {
    await execute(insertSql, [
      q.id,
      q.slug,
      q.problem_number,
      q.title,
      q.description,
      q.difficulty,
      q.category,
      JSON.stringify(q.topics),
      JSON.stringify(q.companies),
      q.constraints_text,
      q.input_format,
      q.output_format,
      q.explanation,
      JSON.stringify(q.supported_languages),
      q.function_name,
      JSON.stringify(q.starter_code),
      JSON.stringify(q.sample_test_cases),
      JSON.stringify(q.hidden_test_cases),
      now,
      now,
    ]);
  }

  // Assign today's daily challenge in Asia/Kolkata
  const todayKolkata = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(
    new Date()
  );
  await execute(
    `INSERT INTO daily_challenges (challenge_date, question_id, assigned_by, created_at)
     VALUES ($1, 'q_two_sum', 'system', $2)
     ON CONFLICT (challenge_date) DO NOTHING`,
    [todayKolkata, now]
  );
}
