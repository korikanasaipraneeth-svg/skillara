import { Router } from 'express';
import type { Request, Response, NextFunction } from 'express';
import crypto from 'node:crypto';
import { execute, query, queryOne } from '../db.ts';
import { cacheDel, cacheGet, cacheSet } from '../redis.ts';
import { CodeExecutionService, type TestCase } from '../services/CodeExecutionService.ts';
import { StreakService } from '../services/StreakService.ts';
import { IntegrationSecurityService, rateLimitMiddleware } from '../services/IntegrationSecurityService.ts';

const router = Router();
const codingSseClients = new Set<Response>();

function broadcastCodingEvent(event: string, payload: Record<string, unknown>) {
  const data = JSON.stringify({ ...payload, timestamp: new Date().toISOString() });
  for (const client of codingSseClients) {
    client.write(`event: ${event}\ndata: ${data}\n\n`);
  }
}

function requireCandidate(req: Request, res: Response, next: NextFunction) {
  const session = IntegrationSecurityService.verifySessionToken(req.cookies?.skillara_session);
  const userId =
    session?.userId ||
    (process.env.NODE_ENV !== 'production'
      ? (req.headers['x-candidate-id'] as string | undefined)?.trim() ||
        (req.query.candidateId as string | undefined)?.trim()
      : undefined);
  if (!userId || !/^[a-zA-Z0-9_-]{3,64}$/.test(userId)) {
    return res.status(401).json({ error: 'Authenticated session required.' });
  }
  (req as Request & { userId: string }).userId = userId;
  next();
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const session = IntegrationSecurityService.verifySessionToken(req.cookies?.skillara_session);
  const role =
    session?.role ||
    (process.env.NODE_ENV !== 'production'
      ? (req.headers['x-user-role'] as string | undefined)?.trim()
      : undefined);
  const userId =
    session?.userId ||
    (process.env.NODE_ENV !== 'production'
      ? (req.headers['x-candidate-id'] as string | undefined)?.trim() || 'admin'
      : 'admin');
  if (role !== 'admin') {
    return res.status(403).json({ error: 'Admin role required.' });
  }
  (req as Request & { userId: string }).userId = userId;
  next();
}

async function serializePublicQuestion(row: any, candidateId?: string) {
  let solved = false;
  let attempted = false;
  let bookmarked = false;
  if (candidateId) {
    const sub = await queryOne<{ solved: number | null; cnt: string }>(
      `SELECT MAX(CASE WHEN verdict = 'Accepted' THEN 1 ELSE 0 END) as solved, COUNT(*) as cnt
       FROM coding_submissions WHERE candidate_id = $1 AND question_id = $2`,
      [candidateId, row.id]
    );
    solved = Boolean(sub?.solved);
    attempted = Number(sub?.cnt ?? 0) > 0 && !solved;
    const bm = await queryOne(
      'SELECT 1 FROM candidate_bookmarks WHERE candidate_id = $1 AND question_id = $2',
      [candidateId, row.id]
    );
    bookmarked = Boolean(bm);
  }

  const stats = await queryOne<{ total: string; accepted: string | null }>(
    `SELECT COUNT(*) as total, SUM(CASE WHEN verdict = 'Accepted' THEN 1 ELSE 0 END) as accepted
     FROM coding_submissions WHERE question_id = $1`,
    [row.id]
  );

  const totalCount = Number(stats?.total ?? 0);
  const acceptedCount = Number(stats?.accepted ?? 0);
  const acceptanceRate =
    totalCount > 0 ? Math.round((acceptedCount / totalCount) * 1000) / 10 : null;

  return {
    id: row.id,
    slug: row.slug,
    problemNumber: row.problem_number,
    title: row.title,
    description: row.description,
    difficulty: row.difficulty,
    category: row.category,
    topics: JSON.parse(row.topics_json || '[]'),
    companies: JSON.parse(row.companies_json || '[]'),
    constraints: row.constraints_text,
    inputFormat: row.input_format,
    outputFormat: row.output_format,
    explanation: row.explanation,
    supportedLanguages: JSON.parse(row.supported_languages_json || '[]'),
    functionName: row.function_name,
    starterCode: JSON.parse(row.starter_code_json || '{}'),
    sampleTestCases: JSON.parse(row.sample_test_cases_json || '[]'),
    timeLimitMs: row.time_limit_ms,
    memoryLimitMb: row.memory_limit_mb,
    status: row.status,
    scheduledAt: row.scheduled_at,
    acceptanceRate,
    totalSubmissions: stats.total,
    solved,
    attempted,
    bookmarked,
    createdAt: row.created_at,
  };
}

router.use(rateLimitMiddleware(120, 60_000));

// Real-time SSE stream
router.get('/events', requireCandidate, (_req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();
  codingSseClients.add(res);
  const ping = setInterval(() => res.write(': ping\n\n'), 25_000);
  res.on('close', () => {
    clearInterval(ping);
    codingSseClients.delete(res);
  });
});

// ================= CANDIDATE EXPLORER =================
router.get('/questions', requireCandidate, async (req, res) => {
  const candidateId = (req as Request & { userId: string }).userId;
  const { search = '', difficulty = '', category = '', company = '', statusFilter = '', sort = 'problem_number' } =
    req.query as Record<string, string>;

  const nowIso = new Date().toISOString();
  const rows = await query<any>(
    `SELECT * FROM coding_questions
     WHERE deleted_at IS NULL
       AND (status = 'published' OR (status = 'scheduled' AND scheduled_at <= $1))`,
    [nowIso]
  );

  let items = await Promise.all(rows.map((r) => serializePublicQuestion(r, candidateId)));

  if (search.trim()) {
    const q = search.trim().toLowerCase();
    items = items.filter(
      (i) =>
        i.title.toLowerCase().includes(q) ||
        i.category.toLowerCase().includes(q) ||
        String(i.problemNumber) === q ||
        i.topics.some((t: string) => t.toLowerCase().includes(q)) ||
        i.companies.some((c: string) => c.toLowerCase().includes(q))
    );
  }
  if (difficulty) items = items.filter((i) => i.difficulty === difficulty);
  if (category && category !== 'All Problems') {
    items = items.filter((i) => i.category === category || i.topics.includes(category));
  }
  if (company) items = items.filter((i) => i.companies.includes(company));
  if (statusFilter === 'Solved') items = items.filter((i) => i.solved);
  if (statusFilter === 'Attempted') items = items.filter((i) => i.attempted);
  if (statusFilter === 'Unsolved') items = items.filter((i) => !i.solved);

  if (sort === 'difficulty') {
    const order: Record<string, number> = { Easy: 1, Medium: 2, Hard: 3 };
    items.sort((a, b) => order[a.difficulty] - order[b.difficulty]);
  } else if (sort === 'recent') {
    items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } else if (sort === 'acceptance') {
    items.sort((a, b) => (b.acceptanceRate ?? 0) - (a.acceptanceRate ?? 0));
  } else {
    items.sort((a, b) => a.problemNumber - b.problemNumber);
  }

  res.json({ questions: items, total: items.length });
});

router.post('/questions/:id/bookmark', requireCandidate, async (req, res) => {
  const candidateId = (req as Request & { userId: string }).userId;
  const questionId = req.params.id;
  const existing = await queryOne(
    'SELECT 1 FROM candidate_bookmarks WHERE candidate_id = $1 AND question_id = $2',
    [candidateId, questionId]
  );

  if (existing) {
    await execute('DELETE FROM candidate_bookmarks WHERE candidate_id = $1 AND question_id = $2', [
      candidateId,
      questionId,
    ]);
    return res.json({ bookmarked: false });
  }
  await execute(
    'INSERT INTO candidate_bookmarks (candidate_id, question_id, created_at) VALUES ($1, $2, $3)',
    [candidateId, questionId, new Date().toISOString()]
  );
  res.json({ bookmarked: true });
});

// ================= RUN & SUBMIT =================
router.post('/run', requireCandidate, async (req, res) => {
  const { questionId, language, sourceCode } = req.body as {
    questionId?: string;
    language?: string;
    sourceCode?: string;
  };
  if (!questionId || !language || typeof sourceCode !== 'string') {
    return res.status(400).json({ error: 'questionId, language, and sourceCode are required.' });
  }

  const q = await queryOne<any>(
    'SELECT * FROM coding_questions WHERE id = $1 AND deleted_at IS NULL',
    [questionId]
  );
  if (!q) return res.status(404).json({ error: 'Question not found.' });

  const sampleCases = JSON.parse(q.sample_test_cases_json || '[]') as TestCase[];
  const result = await CodeExecutionService.execute({
    language,
    sourceCode,
    functionName: q.function_name,
    testCases: sampleCases,
    timeLimitMs: q.time_limit_ms,
  });

  res.json({ result });
});

router.post('/submit', requireCandidate, async (req, res) => {
  const candidateId = (req as Request & { userId: string }).userId;
  const { questionId, language, sourceCode } = req.body as {
    questionId?: string;
    language?: string;
    sourceCode?: string;
  };
  if (!questionId || !language || typeof sourceCode !== 'string') {
    return res.status(400).json({ error: 'questionId, language, and sourceCode are required.' });
  }

  const q = await queryOne<any>(
    'SELECT * FROM coding_questions WHERE id = $1 AND deleted_at IS NULL',
    [questionId]
  );
  if (!q) return res.status(404).json({ error: 'Question not found.' });

  const sampleCases = JSON.parse(q.sample_test_cases_json || '[]') as TestCase[];
  const hiddenCases = JSON.parse(q.hidden_test_cases_json || '[]') as TestCase[];
  const allCases = [...sampleCases, ...hiddenCases];

  const execResult = await CodeExecutionService.execute({
    language,
    sourceCode,
    functionName: q.function_name,
    testCases: allCases,
    timeLimitMs: q.time_limit_ms,
  });

  const todayKolkata = StreakService.getLocalDateString(new Date(), 'Asia/Kolkata');
  const dailyRow = await queryOne<{ question_id: string }>(
    'SELECT question_id FROM daily_challenges WHERE challenge_date = $1',
    [todayKolkata]
  );
  const isDailyChallenge = dailyRow?.question_id === questionId;

  const submissionId = crypto.randomUUID();
  const now = new Date().toISOString();

  await execute(
    `INSERT INTO coding_submissions (
      id, candidate_id, question_id, language, source_code, verdict,
      passed_count, total_count, execution_time_ms, memory_kb, error_output,
      test_results_json, is_daily_challenge, created_at
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
    [
      submissionId,
      candidateId,
      questionId,
      language,
      sourceCode,
    execResult.verdict,
    execResult.passedCount,
    execResult.totalCount,
    execResult.executionTimeMs,
    execResult.memoryKb,
    execResult.errorOutput,
    JSON.stringify(execResult.testResults.slice(0, sampleCases.length)), // Only return sample details
    isDailyChallenge ? 1 : 0,
    now
    ]
  );

  if (execResult.verdict === 'Accepted') {
    await StreakService.recordAcceptedActivity(candidateId, isDailyChallenge, 'Asia/Kolkata');
  }

  broadcastCodingEvent('submission_update', { candidateId, questionId, verdict: execResult.verdict });

  res.json({
    submission: {
      id: submissionId,
      questionId,
      language,
      verdict: execResult.verdict,
      passedCount: execResult.passedCount,
      totalCount: execResult.totalCount,
      executionTimeMs: execResult.executionTimeMs,
      memoryKb: execResult.memoryKb,
      errorOutput: execResult.errorOutput,
      isDailyChallenge,
      createdAt: now,
    },
  });
});

router.get('/submissions', requireCandidate, async (req, res) => {
  const candidateId = (req as Request & { userId: string }).userId;
  const questionId = req.query.questionId as string | undefined;
  const rows = questionId
    ? await query(
        `SELECT s.*, q.title as question_title FROM coding_submissions s
         JOIN coding_questions q ON q.id = s.question_id
         WHERE s.candidate_id = $1 AND s.question_id = $2
         ORDER BY s.created_at DESC LIMIT 25`,
        [candidateId, questionId]
      )
    : await query(
        `SELECT s.*, q.title as question_title FROM coding_submissions s
         JOIN coding_questions q ON q.id = s.question_id
         WHERE s.candidate_id = $1
         ORDER BY s.created_at DESC LIMIT 25`,
        [candidateId]
      );

  res.json({ submissions: rows });
});

// ================= DAILY CHALLENGE, STREAK, CALENDAR, COMPANIES =================
router.get('/daily', requireCandidate, async (req, res) => {
  const candidateId = (req as Request & { userId: string }).userId;
  const today = StreakService.getLocalDateString(new Date(), 'Asia/Kolkata');
  const cacheKey = `coding:daily:${today}`;
  let row = await cacheGet<any>(cacheKey);

  if (!row) {
    row = await queryOne<any>(
      `SELECT dc.challenge_date, q.* FROM daily_challenges dc
       JOIN coding_questions q ON q.id = dc.question_id
       WHERE dc.challenge_date = $1 AND q.deleted_at IS NULL`,
      [today]
    );
    if (row) {
      await cacheSet(cacheKey, row, 300);
    }
  }

  if (!row) return res.json({ daily: null });
  res.json({
    daily: {
      challengeDate: row.challenge_date,
      question: await serializePublicQuestion(row, candidateId),
    },
  });
});

router.get('/stats', requireCandidate, async (req, res) => {
  const candidateId = (req as Request & { userId: string }).userId;
  const stats = await StreakService.getCandidateStats(candidateId, 'Asia/Kolkata');
  res.json({ stats });
});

router.get('/calendar', requireCandidate, (req, res) => {
  const candidateId = (req as Request & { userId: string }).userId;
  const now = new Date();
  const year = Number(req.query.year) || now.getFullYear();
  const month = Number(req.query.month) || now.getMonth() + 1;
  res.json(StreakService.getMonthlyCalendar(candidateId, year, month));
});

router.get('/companies', requireCandidate, async (req, res) => {
  const candidateId = (req as Request & { userId: string }).userId;
  const rows = await query<any>(
    `SELECT * FROM coding_questions WHERE deleted_at IS NULL AND status = 'published'`
  );

  const map = new Map<string, { name: string; total: number; solved: number }>();
  for (const r of rows) {
    const q = await serializePublicQuestion(r, candidateId);
    for (const c of q.companies as string[]) {
      const entry = map.get(c) || { name: c, total: 0, solved: 0 };
      entry.total += 1;
      if (q.solved) entry.solved += 1;
      map.set(c, entry);
    }
  }
  res.json({ companies: Array.from(map.values()).sort((a, b) => b.total - a.total) });
});

router.post('/security-events', requireCandidate, async (req, res) => {
  const candidateId = (req as Request & { userId: string }).userId;
  const { questionId, sessionId, eventType, metadata } = req.body as {
    questionId?: string;
    sessionId?: string;
    eventType?: string;
    metadata?: Record<string, unknown>;
  };
  if (!questionId || !sessionId || !eventType) {
    return res.status(400).json({ error: 'questionId, sessionId, and eventType are required.' });
  }
  await execute(
    `INSERT INTO assessment_security_events (id, candidate_id, question_id, session_id, event_type, metadata_json, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [
      crypto.randomUUID(),
      candidateId,
      questionId,
      sessionId,
      eventType,
      metadata ? JSON.stringify(metadata) : null,
      new Date().toISOString(),
    ]
  );
  res.status(201).json({ ok: true });
});

// ================= ADMIN QUESTION MANAGEMENT =================
router.get('/admin/questions', requireAdmin, async (_req, res) => {
  const rows = await query<any>(
    'SELECT * FROM coding_questions WHERE deleted_at IS NULL ORDER BY problem_number ASC'
  );
  res.json({
    questions: await Promise.all(
      rows.map(async (r) => ({
        ...(await serializePublicQuestion(r)),
        hiddenTestCases: JSON.parse(r.hidden_test_cases_json || '[]'),
      }))
    ),
  });
});

router.post('/admin/questions', requireAdmin, async (req, res) => {
  const adminId = (req as Request & { userId: string }).userId;
  const b = req.body;
  if (!b.title || !b.description || !b.difficulty || !b.functionName) {
    return res.status(400).json({ error: 'title, description, difficulty, and functionName are required.' });
  }

  const maxRow = await queryOne<{ maxNum: string }>(
    'SELECT COALESCE(MAX(problem_number), 0) as "maxNum" FROM coding_questions'
  );
  const nextNum = Number(maxRow?.maxNum ?? 0) + 1;
  const id = `q_${crypto.randomUUID().slice(0, 8)}`;
  const slug = `${b.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${id.slice(2, 6)}`;
  const now = new Date().toISOString();

  await execute(
    `INSERT INTO coding_questions (
      id, slug, problem_number, title, description, difficulty, category,
      topics_json, companies_json, constraints_text, input_format, output_format,
      explanation, supported_languages_json, function_name, starter_code_json,
      sample_test_cases_json, hidden_test_cases_json, time_limit_ms, memory_limit_mb,
      status, scheduled_at, created_by, created_at, updated_at
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25)`,
    [
      id,
      slug,
      nextNum,
      b.title,
      b.description,
      b.difficulty,
      b.category || 'Arrays',
      JSON.stringify(b.topics || [b.category || 'Arrays']),
      JSON.stringify(b.companies || []),
      b.constraints || '',
      b.inputFormat || '',
      b.outputFormat || '',
      b.explanation || '',
      JSON.stringify(b.supportedLanguages || ['JavaScript', 'TypeScript', 'Python']),
      b.functionName,
      JSON.stringify(b.starterCode || {}),
      JSON.stringify(b.sampleTestCases || []),
      JSON.stringify(b.hiddenTestCases || []),
      Number(b.timeLimitMs) || 2000,
      Number(b.memoryLimitMb) || 128,
      b.status || 'published',
      b.scheduledAt || null,
      adminId,
      now,
      now,
    ]
  );

  broadcastCodingEvent('questions_updated', { action: 'created', questionId: id });
  res.status(201).json({ id, slug });
});

router.patch('/admin/questions/:id/status', requireAdmin, async (req, res) => {
  const { status, scheduledAt } = req.body as { status?: string; scheduledAt?: string };
  const id = req.params.id;
  const now = new Date().toISOString();

  if (status === 'deleted') {
    await execute('UPDATE coding_questions SET deleted_at = $1, updated_at = $2 WHERE id = $3', [
      now,
      now,
      id,
    ]);
  } else if (status === 'restore') {
    await execute(
      "UPDATE coding_questions SET deleted_at = NULL, status = 'draft', updated_at = $1 WHERE id = $2",
      [now, id]
    );
  } else if (status && ['draft', 'published', 'scheduled', 'archived'].includes(status)) {
    await execute(
      'UPDATE coding_questions SET status = $1, scheduled_at = $2, updated_at = $3 WHERE id = $4',
      [status, scheduledAt || null, now, id]
    );
  } else {
    return res.status(400).json({ error: 'Invalid status.' });
  }

  broadcastCodingEvent('questions_updated', { action: status, questionId: id });
  res.json({ ok: true });
});

router.post('/admin/daily-challenge', requireAdmin, async (req, res) => {
  const adminId = (req as Request & { userId: string }).userId;
  const { questionId, challengeDate } = req.body as { questionId?: string; challengeDate?: string };
  if (!questionId) return res.status(400).json({ error: 'questionId is required.' });
  const date = challengeDate || StreakService.getLocalDateString(new Date(), 'Asia/Kolkata');

  await execute(
    `INSERT INTO daily_challenges (challenge_date, question_id, assigned_by, created_at)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT(challenge_date) DO UPDATE SET
       question_id = EXCLUDED.question_id,
       assigned_by = EXCLUDED.assigned_by`,
    [date, questionId, adminId, new Date().toISOString()]
  );

  await cacheDel(`coding:daily:${date}`);
  broadcastCodingEvent('daily_challenge_updated', { challengeDate: date, questionId });
  res.json({ ok: true, challengeDate: date });
});

export default router;
