export interface CodingQuestion {
  id: string;
  slug: string;
  problemNumber: number;
  title: string;
  description: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  category: string;
  topics: string[];
  companies: string[];
  constraints: string;
  inputFormat: string;
  outputFormat: string;
  explanation?: string;
  supportedLanguages: string[];
  functionName: string;
  starterCode: Record<string, string>;
  sampleTestCases: Array<{ input: unknown[]; expected: unknown }>;
  timeLimitMs: number;
  memoryLimitMb: number;
  status: string;
  acceptanceRate: number | null;
  totalSubmissions: number;
  solved: boolean;
  attempted: boolean;
  bookmarked: boolean;
}

export interface ExecutionResult {
  verdict: string;
  passedCount: number;
  totalCount: number;
  executionTimeMs: number;
  memoryKb: number;
  errorOutput: string | null;
  testResults: Array<{
    index: number;
    passed: boolean;
    input: unknown[];
    expected: unknown;
    actual: unknown;
    error?: string;
  }>;
}

export interface CodingStats {
  currentStreak: number;
  longestStreak: number;
  totalActiveDays: number;
  totalAcceptedProblems: number;
  dailyChallengeCompletedToday: boolean;
  timezone: string;
  today: string;
}

async function codingFetch<T>(
  path: string,
  userId: string,
  init?: RequestInit,
  role = 'candidate'
): Promise<T> {
  const res = await fetch(`/api/coding${path}`, {
    ...init,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      'x-candidate-id': userId,
      'x-user-role': role,
      ...(init?.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data as T;
}

export const codingApi = {
  listQuestions: (
    userId: string,
    params: {
      search?: string;
      difficulty?: string;
      category?: string;
      company?: string;
      statusFilter?: string;
      sort?: string;
    } = {}
  ) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v) qs.set(k, v);
    });
    return codingFetch<{ questions: CodingQuestion[]; total: number }>(
      `/questions?${qs.toString()}`,
      userId
    );
  },
  toggleBookmark: (userId: string, questionId: string) =>
    codingFetch<{ bookmarked: boolean }>(`/questions/${questionId}/bookmark`, userId, {
      method: 'POST',
    }),
  runCode: (userId: string, questionId: string, language: string, sourceCode: string) =>
    codingFetch<{ result: ExecutionResult }>('/run', userId, {
      method: 'POST',
      body: JSON.stringify({ questionId, language, sourceCode }),
    }),
  submitCode: (userId: string, questionId: string, language: string, sourceCode: string) =>
    codingFetch<{
      submission: {
        id: string;
        verdict: string;
        passedCount: number;
        totalCount: number;
        executionTimeMs: number;
        errorOutput: string | null;
      };
    }>('/submit', userId, {
      method: 'POST',
      body: JSON.stringify({ questionId, language, sourceCode }),
    }),
  listSubmissions: (userId: string, questionId?: string) =>
    codingFetch<{ submissions: any[] }>(
      questionId ? `/submissions?questionId=${encodeURIComponent(questionId)}` : '/submissions',
      userId
    ),
  getDailyChallenge: (userId: string) =>
    codingFetch<{ daily: { challengeDate: string; question: CodingQuestion } | null }>(
      '/daily',
      userId
    ),
  getStats: (userId: string) => codingFetch<{ stats: CodingStats }>('/stats', userId),
  getCalendar: (userId: string, year: number, month: number) =>
    codingFetch<{ year: number; month: number; days: any[] }>(
      `/calendar?year=${year}&month=${month}`,
      userId
    ),
  getCompanies: (userId: string) =>
    codingFetch<{ companies: Array<{ name: string; total: number; solved: number }> }>(
      '/companies',
      userId
    ),
  logSecurityEvent: (
    userId: string,
    questionId: string,
    sessionId: string,
    eventType: string,
    metadata?: Record<string, unknown>
  ) =>
    codingFetch<{ ok: boolean }>('/security-events', userId, {
      method: 'POST',
      body: JSON.stringify({ questionId, sessionId, eventType, metadata }),
    }),
  adminListQuestions: (adminId: string) =>
    codingFetch<{ questions: CodingQuestion[] }>('/admin/questions', adminId, {}, 'admin'),
  adminCreateQuestion: (adminId: string, payload: Record<string, unknown>) =>
    codingFetch<{ id: string; slug: string }>(
      '/admin/questions',
      adminId,
      { method: 'POST', body: JSON.stringify(payload) },
      'admin'
    ),
  adminUpdateStatus: (adminId: string, id: string, status: string) =>
    codingFetch<{ ok: boolean }>(
      `/admin/questions/${id}/status`,
      adminId,
      { method: 'PATCH', body: JSON.stringify({ status }) },
      'admin'
    ),
  adminAssignDaily: (adminId: string, questionId: string) =>
    codingFetch<{ ok: boolean }>(
      '/admin/daily-challenge',
      adminId,
      { method: 'POST', body: JSON.stringify({ questionId }) },
      'admin'
    ),
};
