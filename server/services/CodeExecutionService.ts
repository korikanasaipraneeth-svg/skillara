import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

export interface TestCase {
  input: unknown[];
  expected: unknown;
}

export interface TestCaseResult {
  index: number;
  passed: boolean;
  input: unknown[];
  expected: unknown;
  actual: unknown;
  error?: string;
}

export interface ExecutionResult {
  verdict:
    | 'Accepted'
    | 'Wrong Answer'
    | 'Compilation Error'
    | 'Runtime Error'
    | 'Time Limit Exceeded'
    | 'Internal Execution Error';
  passedCount: number;
  totalCount: number;
  executionTimeMs: number;
  memoryKb: number;
  errorOutput: string | null;
  testResults: TestCaseResult[];
}

export class CodeExecutionService {
  static async execute(params: {
    language: string;
    sourceCode: string;
    functionName: string;
    testCases: TestCase[];
    timeLimitMs?: number;
  }): Promise<ExecutionResult> {
    const { language, sourceCode, functionName, testCases, timeLimitMs = 2000 } = params;

    if (!sourceCode.trim()) {
      return {
        verdict: 'Compilation Error',
        passedCount: 0,
        totalCount: testCases.length,
        executionTimeMs: 0,
        memoryKb: 0,
        errorOutput: 'Source code cannot be empty.',
        testResults: [],
      };
    }

    if (sourceCode.length > 65536) {
      return {
        verdict: 'Compilation Error',
        passedCount: 0,
        totalCount: testCases.length,
        executionTimeMs: 0,
        memoryKb: 0,
        errorOutput: 'Source code exceeds maximum allowed size (64 KB).',
        testResults: [],
      };
    }

    if (!/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(functionName)) {
      return {
        verdict: 'Internal Execution Error',
        passedCount: 0,
        totalCount: testCases.length,
        executionTimeMs: 0,
        memoryKb: 0,
        errorOutput: 'Invalid target function identifier.',
        testResults: [],
      };
    }

    if (language === 'JavaScript' || language === 'TypeScript') {
      return this.executeNode(language, sourceCode, functionName, testCases, timeLimitMs);
    }

    if (language === 'Python') {
      return this.executePython(sourceCode, functionName, testCases, timeLimitMs);
    }

    return {
      verdict: 'Internal Execution Error',
      passedCount: 0,
      totalCount: testCases.length,
      executionTimeMs: 0,
      memoryKb: 0,
      errorOutput: `Language "${language}" is not supported by this execution sandbox.`,
      testResults: [],
    };
  }

  private static async executeNode(
    language: 'JavaScript' | 'TypeScript',
    sourceCode: string,
    functionName: string,
    testCases: TestCase[],
    timeLimitMs: number
  ): Promise<ExecutionResult> {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), `skillara-exec-${crypto.randomUUID()}-`));
    const ext = language === 'TypeScript' ? 'ts' : 'mjs';
    const runnerPath = path.join(tmpDir, `runner.${ext}`);

    const harness = `
${sourceCode}

const __cases = ${JSON.stringify(testCases)};
const __results = [];
const __deepEqual = (a, b) => JSON.stringify(a) === JSON.stringify(b);

for (let i = 0; i < __cases.length; i++) {
  const tc = __cases[i];
  try {
    const actual = ${functionName}(...tc.input);
    const passed = __deepEqual(actual, tc.expected);
    __results.push({ index: i + 1, passed, input: tc.input, expected: tc.expected, actual });
  } catch (err) {
    __results.push({
      index: i + 1,
      passed: false,
      input: tc.input,
      expected: tc.expected,
      actual: null,
      error: err instanceof Error ? err.message : String(err),
    });
  }
}
console.log('__SKILLARA_RESULT__' + JSON.stringify(__results));
`;

    const start = Date.now();
    try {
      await fs.writeFile(runnerPath, harness, 'utf8');
      const args =
        language === 'TypeScript'
          ? ['--experimental-strip-types', '--max-old-space-size=64', runnerPath]
          : ['--max-old-space-size=64', runnerPath];

      const { stdout, stderr } = await execFileAsync(process.execPath, args, {
        cwd: tmpDir,
        env: {}, // Strip all environment variables & secrets
        timeout: timeLimitMs,
        maxBuffer: 256 * 1024,
      });

      const elapsed = Date.now() - start;
      const marker = '__SKILLARA_RESULT__';
      const idx = stdout.lastIndexOf(marker);
      if (idx === -1) {
        return {
          verdict: 'Runtime Error',
          passedCount: 0,
          totalCount: testCases.length,
          executionTimeMs: elapsed,
          memoryKb: 0,
          errorOutput: stderr || 'No execution output produced.',
          testResults: [],
        };
      }

      const testResults = JSON.parse(stdout.slice(idx + marker.length).trim()) as TestCaseResult[];
      const passedCount = testResults.filter((r) => r.passed).length;
      const hasRuntimeErr = testResults.some((r) => Boolean(r.error));

      return {
        verdict:
          passedCount === testCases.length
            ? 'Accepted'
            : hasRuntimeErr
              ? 'Runtime Error'
              : 'Wrong Answer',
        passedCount,
        totalCount: testCases.length,
        executionTimeMs: elapsed,
        memoryKb: 16384,
        errorOutput: stderr ? stderr.slice(0, 500) : null,
        testResults,
      };
    } catch (err: any) {
      const elapsed = Date.now() - start;
      if (err?.killed || err?.signal === 'SIGTERM') {
        return {
          verdict: 'Time Limit Exceeded',
          passedCount: 0,
          totalCount: testCases.length,
          executionTimeMs: elapsed,
          memoryKb: 0,
          errorOutput: `Execution exceeded time limit of ${timeLimitMs}ms.`,
          testResults: [],
        };
      }
      const errMsg = String(err?.stderr || err?.message || 'Execution error').slice(0, 800);
      const isSyntax = /SyntaxError|TypeError|Unexpected/i.test(errMsg);
      return {
        verdict: isSyntax ? 'Compilation Error' : 'Runtime Error',
        passedCount: 0,
        totalCount: testCases.length,
        executionTimeMs: elapsed,
        memoryKb: 0,
        errorOutput: errMsg,
        testResults: [],
      };
    } finally {
      await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
    }
  }

  private static async executePython(
    sourceCode: string,
    functionName: string,
    testCases: TestCase[],
    timeLimitMs: number
  ): Promise<ExecutionResult> {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), `skillara-py-${crypto.randomUUID()}-`));
    const runnerPath = path.join(tmpDir, 'runner.py');

    const harness = `import json, sys
${sourceCode}

cases = json.loads(${JSON.stringify(JSON.stringify(testCases))})
results = []
for i, tc in enumerate(cases):
    try:
        actual = ${functionName}(*tc["input"])
        passed = actual == tc["expected"]
        results.append({"index": i + 1, "passed": passed, "input": tc["input"], "expected": tc["expected"], "actual": actual})
    except Exception as e:
        results.append({"index": i + 1, "passed": False, "input": tc["input"], "expected": tc["expected"], "actual": None, "error": str(e)})

print("__SKILLARA_RESULT__" + json.dumps(results))
`;

    const start = Date.now();
    try {
      await fs.writeFile(runnerPath, harness, 'utf8');
      const { stdout, stderr } = await execFileAsync('python', [runnerPath], {
        cwd: tmpDir,
        env: {},
        timeout: timeLimitMs,
        maxBuffer: 256 * 1024,
      });
      const elapsed = Date.now() - start;
      const marker = '__SKILLARA_RESULT__';
      const idx = stdout.lastIndexOf(marker);
      if (idx === -1) {
        return {
          verdict: 'Runtime Error',
          passedCount: 0,
          totalCount: testCases.length,
          executionTimeMs: elapsed,
          memoryKb: 0,
          errorOutput: stderr || 'No output.',
          testResults: [],
        };
      }
      const testResults = JSON.parse(stdout.slice(idx + marker.length).trim()) as TestCaseResult[];
      const passedCount = testResults.filter((r) => r.passed).length;
      return {
        verdict: passedCount === testCases.length ? 'Accepted' : 'Wrong Answer',
        passedCount,
        totalCount: testCases.length,
        executionTimeMs: elapsed,
        memoryKb: 14336,
        errorOutput: stderr ? stderr.slice(0, 500) : null,
        testResults,
      };
    } catch (err: any) {
      const elapsed = Date.now() - start;
      if (err?.code === 'ENOENT') {
        return {
          verdict: 'Internal Execution Error',
          passedCount: 0,
          totalCount: testCases.length,
          executionTimeMs: elapsed,
          memoryKb: 0,
          errorOutput: 'Python runtime is not installed on this server.',
          testResults: [],
        };
      }
      if (err?.killed || err?.signal === 'SIGTERM') {
        return {
          verdict: 'Time Limit Exceeded',
          passedCount: 0,
          totalCount: testCases.length,
          executionTimeMs: elapsed,
          memoryKb: 0,
          errorOutput: `Execution exceeded ${timeLimitMs}ms.`,
          testResults: [],
        };
      }
      return {
        verdict: 'Runtime Error',
        passedCount: 0,
        totalCount: testCases.length,
        executionTimeMs: elapsed,
        memoryKb: 0,
        errorOutput: String(err?.stderr || err?.message || 'Python error').slice(0, 800),
        testResults: [],
      };
    } finally {
      await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
    }
  }
}
