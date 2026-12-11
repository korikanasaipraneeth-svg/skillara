import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Flame,
  Search,
  Play,
  Send,
  Bookmark,
  CheckCircle2,
  Circle,
  Clock,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  Shield,
  Building2,
  Sparkles,
} from 'lucide-react';
import {
  codingApi,
  type CodingQuestion,
  type CodingStats,
  type ExecutionResult,
} from '../../services/codingApi';
import { SectionCard } from './DashboardShell';

interface CodingWorkspaceViewProps {
  candidateId: string;
  candidateName: string;
  showToast: (msg: string) => void;
}

const CATEGORIES = [
  'All Problems',
  'Arrays',
  'Strings',
  'Hash Tables',
  'Dynamic Programming',
  'Binary Search',
  'Stacks',
  'Mathematics',
];

export const CodingWorkspaceView: React.FC<CodingWorkspaceViewProps> = ({
  candidateId,
  candidateName,
  showToast,
}) => {
  const [questions, setQuestions] = useState<CodingQuestion[]>([]);
  const [stats, setStats] = useState<CodingStats | null>(null);
  const [daily, setDaily] = useState<{ challengeDate: string; question: CodingQuestion } | null>(
    null
  );
  const [companies, setCompanies] = useState<Array<{ name: string; total: number; solved: number }>>(
    []
  );
  const [calendarDays, setCalendarDays] = useState<
    Array<{ activity_date: string; accepted_count: number; daily_challenge_completed: number }>
  >([]);
  const [calDate, setCalDate] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() + 1 };
  });

  // Filters
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All Problems');
  const [difficulty, setDifficulty] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [companyFilter, setCompanyFilter] = useState('');
  const [sort] = useState('problem_number');
  const [loading, setLoading] = useState(true);

  // Active workspace state
  const [activeQuestion, setActiveQuestion] = useState<CodingQuestion | null>(null);
  const [language, setLanguage] = useState('TypeScript');
  const [code, setCode] = useState('');
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [runResult, setRunResult] = useState<ExecutionResult | null>(null);
  const [submitResult, setSubmitResult] = useState<{
    verdict: string;
    passedCount: number;
    totalCount: number;
    executionTimeMs: number;
    errorOutput: string | null;
  } | null>(null);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [rightTab, setRightTab] = useState<'output' | 'submissions'>('output');
  const [protectedMode, setProtectedMode] = useState(false);
  const sessionIdRef = useRef(`sess_${Math.random().toString(36).slice(2, 10)}`);

  const loadExplorer = useCallback(async () => {
    try {
      const [qRes, sRes, dRes, cRes] = await Promise.all([
        codingApi.listQuestions(candidateId, {
          search,
          category,
          difficulty,
          statusFilter,
          company: companyFilter,
          sort,
        }),
        codingApi.getStats(candidateId),
        codingApi.getDailyChallenge(candidateId),
        codingApi.getCompanies(candidateId),
      ]);
      setQuestions(qRes.questions);
      setStats(sRes.stats);
      setDaily(dRes.daily);
      setCompanies(cRes.companies);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load coding problems.');
    } finally {
      setLoading(false);
    }
  }, [candidateId, search, category, difficulty, statusFilter, companyFilter, sort, showToast]);

  const loadCalendar = useCallback(async () => {
    try {
      const res = await codingApi.getCalendar(candidateId, calDate.year, calDate.month);
      setCalendarDays(res.days);
    } catch {
      // ignore
    }
  }, [candidateId, calDate]);

  useEffect(() => {
    const t = setTimeout(loadExplorer, 180);
    return () => clearTimeout(t);
  }, [loadExplorer]);

  useEffect(() => {
    loadCalendar();
  }, [loadCalendar]);

  // Real-time SSE updates
  useEffect(() => {
    const es = new EventSource('/api/coding/events');
    es.addEventListener('questions_updated', () => loadExplorer());
    es.addEventListener('daily_challenge_updated', () => loadExplorer());
    es.addEventListener('submission_update', () => {
      loadExplorer();
      loadCalendar();
    });
    return () => es.close();
  }, [loadExplorer, loadCalendar]);

  // Protected mode visibility / focus-loss logging
  useEffect(() => {
    if (!protectedMode || !activeQuestion) return;
    const onVisibility = () => {
      if (document.hidden) {
        codingApi
          .logSecurityEvent(
            candidateId,
            activeQuestion.id,
            sessionIdRef.current,
            'TAB_SWITCH_OR_HIDDEN'
          )
          .catch(() => {});
        showToast('Protected mode: tab switch logged.');
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [protectedMode, activeQuestion, candidateId, showToast]);

  const openQuestion = async (q: CodingQuestion) => {
    setActiveQuestion(q);
    const defaultLang = q.supportedLanguages.includes('TypeScript')
      ? 'TypeScript'
      : q.supportedLanguages[0] || 'JavaScript';
    setLanguage(defaultLang);
    const draft = localStorage.getItem(`skillara_draft_${candidateId}_${q.id}_${defaultLang}`);
    setCode(draft ?? q.starterCode[defaultLang] ?? '');
    setRunResult(null);
    setSubmitResult(null);
    setRightTab('output');
    try {
      const subRes = await codingApi.listSubmissions(candidateId, q.id);
      setSubmissions(subRes.submissions);
    } catch {
      setSubmissions([]);
    }
  };

  const handleLanguageChange = (newLang: string) => {
    if (!activeQuestion) return;
    localStorage.setItem(`skillara_draft_${candidateId}_${activeQuestion.id}_${language}`, code);
    setLanguage(newLang);
    const draft = localStorage.getItem(
      `skillara_draft_${candidateId}_${activeQuestion.id}_${newLang}`
    );
    setCode(draft ?? activeQuestion.starterCode[newLang] ?? '');
  };

  const handleCodeChange = (val: string) => {
    setCode(val);
    if (activeQuestion) {
      localStorage.setItem(`skillara_draft_${candidateId}_${activeQuestion.id}_${language}`, val);
    }
  };

  const handleRun = async () => {
    if (!activeQuestion) return;
    setRunning(true);
    setRightTab('output');
    setSubmitResult(null);
    try {
      const { result } = await codingApi.runCode(candidateId, activeQuestion.id, language, code);
      setRunResult(result);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Run failed.');
    } finally {
      setRunning(false);
    }
  };

  const handleSubmit = async () => {
    if (!activeQuestion) return;
    setSubmitting(true);
    setRightTab('output');
    setRunResult(null);
    try {
      const { submission } = await codingApi.submitCode(
        candidateId,
        activeQuestion.id,
        language,
        code
      );
      setSubmitResult(submission);
      showToast(`${submission.verdict} (${submission.passedCount}/${submission.totalCount} cases)`);
      const subRes = await codingApi.listSubmissions(candidateId, activeQuestion.id);
      setSubmissions(subRes.submissions);
      loadExplorer();
      loadCalendar();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const daysInMonth = useMemo(() => {
    const total = new Date(calDate.year, calDate.month, 0).getDate();
    const map = new Map(calendarDays.map((d) => [d.activity_date, d]));
    return Array.from({ length: total }, (_, i) => {
      const day = i + 1;
      const dateStr = `${calDate.year}-${String(calDate.month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      return { day, dateStr, info: map.get(dateStr) };
    });
  }, [calDate, calendarDays]);

  if (activeQuestion) {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#ebe0e0] bg-white px-4 py-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveQuestion(null)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#ebe0e0] px-3 py-1.5 text-xs font-semibold text-[#3F0D12] hover:bg-[#FEF7F7]"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Problem List
            </button>
            <h2 className="text-sm font-bold text-[#3F0D12]">
              {activeQuestion.problemNumber}. {activeQuestion.title}
            </h2>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                activeQuestion.difficulty === 'Easy'
                  ? 'bg-emerald-50 text-emerald-700'
                  : activeQuestion.difficulty === 'Medium'
                    ? 'bg-amber-50 text-amber-700'
                    : 'bg-[#F87171]/15 text-[#3F0D12]'
              }`}
            >
              {activeQuestion.difficulty}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setProtectedMode((p) => !p)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold border transition ${
                protectedMode
                  ? 'bg-[#3F0D12] text-white border-[#3F0D12]'
                  : 'bg-white text-[#2E1065] border-[#ebe0e0]'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              {protectedMode ? 'Protected Mode ON' : 'Protected Mode'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* LEFT: Problem Description */}
          <div
            onCopy={(e) => {
              if (protectedMode) {
                e.preventDefault();
                codingApi
                  .logSecurityEvent(
                    candidateId,
                    activeQuestion.id,
                    sessionIdRef.current,
                    'COPY_BLOCKED'
                  )
                  .catch(() => {});
                showToast('Copying problem text is disabled in Protected Mode.');
              }
            }}
            className={`relative rounded-2xl border border-[#ebe0e0] bg-white p-5 space-y-4 overflow-y-auto max-h-[75vh] ${
              protectedMode ? 'select-none' : ''
            }`}
          >
            {protectedMode && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.06] rotate-[-24deg] text-xl font-bold text-[#3F0D12]">
                {candidateName} · {candidateId}
              </div>
            )}

            <div className="flex flex-wrap gap-1.5">
              {activeQuestion.topics.map((t) => (
                <span
                  key={t}
                  className="rounded-full bg-[#F5F3FF] px-2.5 py-0.5 text-[11px] font-medium text-[#2E1065]"
                >
                  {t}
                </span>
              ))}
            </div>

            <p className="text-xs leading-relaxed text-[#3F0D12]/90 whitespace-pre-line">
              {activeQuestion.description}
            </p>

            <div className="space-y-2">
              <h4 className="text-xs font-bold text-[#3F0D12]">Sample Test Cases</h4>
              {activeQuestion.sampleTestCases.map((tc, i) => (
                <div
                  key={i}
                  className="rounded-xl bg-[#FEF7F7] border border-[#ebe0e0] p-3 text-xs font-mono space-y-1"
                >
                  <p>
                    <span className="font-bold text-[#2E1065]">Input:</span>{' '}
                    {JSON.stringify(tc.input)}
                  </p>
                  <p>
                    <span className="font-bold text-[#3F0D12]">Expected:</span>{' '}
                    {JSON.stringify(tc.expected)}
                  </p>
                </div>
              ))}
            </div>

            {activeQuestion.constraints && (
              <div>
                <h4 className="text-xs font-bold text-[#3F0D12] mb-1">Constraints</h4>
                <pre className="rounded-xl bg-[#F5F3FF]/60 p-3 text-[11px] font-mono text-[#2E1065] whitespace-pre-wrap">
                  {activeQuestion.constraints}
                </pre>
              </div>
            )}
          </div>

          {/* RIGHT: Code Editor & Execution Results */}
          <div className="rounded-2xl border border-[#ebe0e0] bg-white p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <select
                value={language}
                onChange={(e) => handleLanguageChange(e.target.value)}
                className="rounded-xl border border-[#ebe0e0] bg-[#FEF7F7] px-3 py-1.5 text-xs font-semibold text-[#3F0D12]"
              >
                {activeQuestion.supportedLanguages.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={running || submitting}
                  onClick={handleRun}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#ebe0e0] bg-white px-3 py-1.5 text-xs font-semibold text-[#3F0D12] hover:bg-[#FEF7F7] disabled:opacity-50"
                >
                  <Play className="w-3.5 h-3.5" /> {running ? 'Running...' : 'Run Code'}
                </button>
                <button
                  type="button"
                  disabled={running || submitting}
                  onClick={handleSubmit}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#3F0D12] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#2E1065] disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" /> {submitting ? 'Submitting...' : 'Submit'}
                </button>
              </div>
            </div>

            <textarea
              value={code}
              onChange={(e) => handleCodeChange(e.target.value)}
              spellCheck={false}
              onKeyDown={(e) => {
                if (e.key === 'Tab') {
                  e.preventDefault();
                  const el = e.currentTarget;
                  const start = el.selectionStart;
                  const end = el.selectionEnd;
                  const next = code.slice(0, start) + '  ' + code.slice(end);
                  handleCodeChange(next);
                  requestAnimationFrame(() => {
                    el.selectionStart = el.selectionEnd = start + 2;
                  });
                }
              }}
              className="w-full h-72 rounded-xl bg-[#1E1035] text-[#FEF7F7] font-mono text-xs p-4 focus:outline-none resize-y"
            />

            <div className="flex gap-2 border-b border-[#ebe0e0] pb-2">
              <button
                type="button"
                onClick={() => setRightTab('output')}
                className={`text-xs font-semibold px-2.5 py-1 rounded-lg ${
                  rightTab === 'output' ? 'bg-[#3F0D12] text-white' : 'text-[#2E1065]/75'
                }`}
              >
                Test Results
              </button>
              <button
                type="button"
                onClick={() => setRightTab('submissions')}
                className={`text-xs font-semibold px-2.5 py-1 rounded-lg ${
                  rightTab === 'submissions' ? 'bg-[#3F0D12] text-white' : 'text-[#2E1065]/75'
                }`}
              >
                Submissions ({submissions.length})
              </button>
            </div>

            {rightTab === 'output' ? (
              <div className="space-y-2 text-xs max-h-52 overflow-y-auto">
                {!runResult && !submitResult && (
                  <p className="text-[#2E1065]/65">
                    Click <strong>Run Code</strong> to test against sample cases, or{' '}
                    <strong>Submit</strong> to evaluate all hidden test cases.
                  </p>
                )}

                {submitResult && (
                  <div
                    className={`rounded-xl p-3 border ${
                      submitResult.verdict === 'Accepted'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-[#F87171]/15 border-[#F87171]/40 text-[#3F0D12]'
                    }`}
                  >
                    <p className="font-bold text-sm">{submitResult.verdict}</p>
                    <p className="text-[11px] mt-0.5">
                      Passed {submitResult.passedCount}/{submitResult.totalCount} test cases ·{' '}
                      {submitResult.executionTimeMs}ms
                    </p>
                    {submitResult.errorOutput && (
                      <pre className="mt-2 text-[11px] font-mono whitespace-pre-wrap">
                        {submitResult.errorOutput}
                      </pre>
                    )}
                  </div>
                )}

                {runResult && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between font-bold text-[#3F0D12]">
                      <span>{runResult.verdict}</span>
                      <span className="text-[11px] text-[#2E1065]/70">
                        {runResult.passedCount}/{runResult.totalCount} passed ·{' '}
                        {runResult.executionTimeMs}ms
                      </span>
                    </div>
                    {runResult.errorOutput && (
                      <pre className="rounded-xl bg-[#F87171]/15 p-2.5 text-[11px] font-mono text-[#3F0D12] whitespace-pre-wrap">
                        {runResult.errorOutput}
                      </pre>
                    )}
                    {runResult.testResults.map((tr) => (
                      <div
                        key={tr.index}
                        className={`rounded-xl p-2.5 border text-[11px] font-mono ${
                          tr.passed
                            ? 'bg-emerald-50/70 border-emerald-200'
                            : 'bg-[#F87171]/10 border-[#F87171]/30'
                        }`}
                      >
                        <p className="font-bold">
                          Case {tr.index}: {tr.passed ? 'Passed' : 'Failed'}
                        </p>
                        <p>Input: {JSON.stringify(tr.input)}</p>
                        <p>Expected: {JSON.stringify(tr.expected)}</p>
                        <p>Actual: {JSON.stringify(tr.actual)}</p>
                        {tr.error && <p className="text-[#F87171]">Error: {tr.error}</p>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-2 max-h-52 overflow-y-auto text-xs">
                {submissions.length === 0 ? (
                  <p className="text-[#2E1065]/65">No submissions yet for this problem.</p>
                ) : (
                  submissions.map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between rounded-xl border border-[#ebe0e0] px-3 py-2"
                    >
                      <div>
                        <p className="font-bold text-[#3F0D12]">{s.verdict}</p>
                        <p className="text-[10px] text-[#2E1065]/70">
                          {s.language} · {s.passed_count}/{s.total_count} · {s.execution_time_ms}ms
                        </p>
                      </div>
                      <span className="text-[10px] text-[#2E1065]/60">
                        {new Date(s.created_at).toLocaleString()}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Top Stats + Daily Challenge + Calendar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <SectionCard title="Coding Streak & Progress" subtitle={`Timezone: ${stats?.timezone || 'Asia/Kolkata'}`}>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-[#FEF7F7] border border-[#ebe0e0] p-3">
              <div className="flex items-center gap-1.5 text-[#F87171]">
                <Flame className="w-4 h-4" />
                <span className="text-lg font-bold text-[#3F0D12]">{stats?.currentStreak ?? 0}</span>
              </div>
              <p className="text-[11px] text-[#2E1065]/75">Current Streak (days)</p>
            </div>
            <div className="rounded-xl bg-[#FEF7F7] border border-[#ebe0e0] p-3">
              <p className="text-lg font-bold text-[#3F0D12]">{stats?.longestStreak ?? 0}</p>
              <p className="text-[11px] text-[#2E1065]/75">Longest Streak</p>
            </div>
            <div className="rounded-xl bg-[#FEF7F7] border border-[#ebe0e0] p-3">
              <p className="text-lg font-bold text-[#3F0D12]">{stats?.totalAcceptedProblems ?? 0}</p>
              <p className="text-[11px] text-[#2E1065]/75">Problems Solved</p>
            </div>
            <div className="rounded-xl bg-[#FEF7F7] border border-[#ebe0e0] p-3">
              <p className="text-lg font-bold text-[#3F0D12]">{stats?.totalActiveDays ?? 0}</p>
              <p className="text-[11px] text-[#2E1065]/75">Active Days</p>
            </div>
          </div>

          {daily && (
            <div className="mt-3 rounded-xl bg-[#3F0D12] text-white p-3 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-wider text-[#F87171] font-bold flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> Daily Challenge ({daily.challengeDate})
                </p>
                <p className="text-xs font-bold truncate mt-0.5">{daily.question.title}</p>
              </div>
              <button
                type="button"
                onClick={() => openQuestion(daily.question)}
                className="shrink-0 rounded-lg bg-[#F87171] px-2.5 py-1.5 text-[11px] font-bold text-white hover:opacity-90"
              >
                {daily.question.solved ? 'Solved ✓' : 'Solve'}
              </button>
            </div>
          )}
        </SectionCard>

        <SectionCard
          title="Activity Calendar"
          subtitle={`${new Date(calDate.year, calDate.month - 1).toLocaleString('en-US', { month: 'long', year: 'numeric' })}`}
          action={
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() =>
                  setCalDate((d) =>
                    d.month === 1 ? { year: d.year - 1, month: 12 } : { ...d, month: d.month - 1 }
                  )
                }
                className="p-1 rounded-lg border border-[#ebe0e0] hover:bg-[#FEF7F7]"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setCalDate((d) =>
                    d.month === 12 ? { year: d.year + 1, month: 1 } : { ...d, month: d.month + 1 }
                  )
                }
                className="p-1 rounded-lg border border-[#ebe0e0] hover:bg-[#FEF7F7]"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          }
        >
          <div className="grid grid-cols-7 gap-1 mb-1.5 text-center">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((wd) => (
              <span key={wd} className="text-[10px] font-bold text-[#2E1065]/60">
                {wd}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: new Date(calDate.year, calDate.month - 1, 1).getDay() }).map(
              (_, idx) => (
                <div key={`empty-${idx}`} className="h-8" />
              )
            )}
            {daysInMonth.map((d) => {
              const count = d.info?.accepted_count || 0;
              const todayStr = stats?.today || new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
              const isToday = d.dateStr === todayStr;
              const isPast = d.dateStr < todayStr;
              const isCompleted = count > 0;
              const isMissed = isPast && !isCompleted;

              return (
                <div
                  key={d.dateStr}
                  title={`${d.dateStr}: ${isCompleted ? `${count} accepted` : isMissed ? 'Missed' : 'Upcoming'}`}
                  className={`h-8 rounded-lg flex flex-col items-center justify-center text-[10px] font-bold border transition ${
                    isCompleted
                      ? 'bg-emerald-500 text-white border-emerald-600 shadow-xs'
                      : isMissed
                        ? 'bg-[#F87171]/10 text-[#F87171] border-[#F87171]/30'
                        : 'bg-[#FEF7F7] text-[#2E1065]/55 border-[#ebe0e0]'
                  } ${isToday ? 'ring-2 ring-[#3F0D12] ring-offset-1' : ''}`}
                >
                  <span>{d.day}</span>
                  {isMissed && <span className="text-[9px] leading-none -mt-0.5">✕</span>}
                </div>
              );
            })}
          </div>
        </SectionCard>

        <SectionCard title="Company-Wise Prep" subtitle="Filter by real company tags">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCompanyFilter('')}
              className={`rounded-xl px-2.5 py-1.5 text-xs font-semibold border ${
                companyFilter === ''
                  ? 'bg-[#3F0D12] text-white border-[#3F0D12]'
                  : 'bg-[#FEF7F7] text-[#3F0D12] border-[#ebe0e0]'
              }`}
            >
              All Companies
            </button>
            {companies.map((c) => (
              <button
                key={c.name}
                type="button"
                onClick={() => setCompanyFilter(c.name === companyFilter ? '' : c.name)}
                className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold border ${
                  companyFilter === c.name
                    ? 'bg-[#3F0D12] text-white border-[#3F0D12]'
                    : 'bg-white text-[#2E1065] border-[#ebe0e0]'
                }`}
              >
                <Building2 className="w-3 h-3" />
                {c.name} ({c.solved}/{c.total})
              </button>
            ))}
          </div>
        </SectionCard>
      </div>

      {/* Badge & Ranking Progression Flow */}
      {(() => {
        const solved = Math.max(stats?.totalAcceptedProblems ?? 0, stats?.currentStreak ?? 0);
        const tiers = [
          { name: 'Bronze', target: 25, badgeImg: '/badges/bronze.jpg', bg: 'bg-amber-50 border-amber-200' },
          { name: 'Silver', target: 50, badgeImg: '/badges/silver.jpg', bg: 'bg-slate-50 border-slate-200' },
          { name: 'Gold', target: 100, badgeImg: '/badges/gold.jpg', bg: 'bg-yellow-50 border-yellow-200' },
          { name: 'Diamond', target: 150, badgeImg: '/badges/diamond.jpg', bg: 'bg-cyan-50 border-cyan-200' },
          { name: 'Elite', target: 200, badgeImg: '/badges/elite.jpg', bg: 'bg-indigo-50 border-indigo-200' },
          { name: 'Heroic', target: 250, badgeImg: '/badges/elite.jpg', bg: 'bg-[#F87171]/10 border-[#F87171]/40' },
          { name: 'Master', target: 300, badgeImg: '/badges/master.jpg', bg: 'bg-[#3F0D12]/10 border-[#3F0D12]/30' },
        ];
        const currentTier = [...tiers].reverse().find((t) => solved >= t.target) || null;
        const nextTier = tiers.find((t) => solved < t.target) || null;
        const prevTarget = currentTier ? currentTier.target : 0;
        const progressPct = nextTier
          ? Math.min(100, Math.round(((solved - prevTarget) / (nextTier.target - prevTarget)) * 100))
          : 100;

        return (
          <SectionCard
            title="Achievement Badges & Ranking"
            subtitle="Earn verified rank medals as you solve more coding problems"
            action={
              <span className="rounded-full bg-[#3F0D12] px-3 py-1 text-[11px] font-bold text-[#FEF7F7]">
                {currentTier ? `${currentTier.name} Rank` : 'Unranked · Starter'}
              </span>
            }
          >
            <div className="grid grid-cols-1 xl:grid-cols-4 gap-4 items-center">
              {/* Next Goal Box */}
              <div className="rounded-2xl border border-[#ebe0e0] bg-[#3F0D12] text-[#FEF7F7] p-4 space-y-3">
                <div className="flex items-center gap-3.5">
                  {currentTier && (
                    <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-white/25 shadow-md shrink-0 bg-[#1A0B2E]">
                      <img
                        src={currentTier.badgeImg}
                        alt={`${currentTier.name} Rank`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#F87171] truncate">
                        {currentTier ? `${currentTier.name} · ${stats?.currentStreak ?? 0}d Streak` : 'Next Goal'}
                      </span>
                      <span className="text-[11px] font-bold whitespace-nowrap shrink-0">
                        {solved} / {nextTier ? nextTier.target : 300}
                      </span>
                    </div>
                    <p className="text-xs font-bold leading-snug">
                      {nextTier
                        ? `${nextTier.target - solved} more to unlock ${nextTier.name}`
                        : 'All Master Ranks Unlocked!'}
                    </p>
                  </div>
                </div>
                <div className="h-2 w-full rounded-full bg-white/15 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#F87171] transition-all duration-500"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <p className="text-[11px] italic text-white/80 leading-snug">
                  {currentTier
                    ? `"You've earned ${currentTier.name} with a ${stats?.currentStreak ?? 0}-day streak — all the best for ${nextTier ? nextTier.name : 'your next role'}!"`
                    : '"Every problem solved builds momentum — all the best on your journey to Bronze!"'}
                </p>
              </div>

              {/* Milestone Flow */}
              <div className="xl:col-span-3 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
                {tiers.map((tier) => {
                  const unlocked = solved >= tier.target;
                  const isNext = nextTier?.name === tier.name;
                  return (
                    <div
                      key={tier.name}
                      className={`relative rounded-xl border p-3 flex flex-col items-center text-center gap-1.5 transition ${
                        unlocked
                          ? `${tier.bg} shadow-sm`
                          : isNext
                            ? 'bg-white border-[#F87171] border-dashed'
                            : 'bg-[#FEF7F7]/60 border-[#ebe0e0] opacity-65'
                      }`}
                    >
                      <div className="w-14 h-14 rounded-xl overflow-hidden shadow-sm border border-white/60 bg-[#1A0B2E] flex items-center justify-center">
                        <img
                          src={tier.badgeImg}
                          alt={`${tier.name} Rank Medal`}
                          className={`w-full h-full object-cover transition ${
                            unlocked || isNext ? 'opacity-100' : 'opacity-45 grayscale'
                          }`}
                        />
                      </div>
                      <p className="text-xs font-bold text-[#3F0D12]">{tier.name}</p>
                      <p className="text-[10px] font-semibold text-[#2E1065]/70">
                        {tier.target}+ Solved
                      </p>
                      <span
                        className={`text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded-full ${
                          unlocked
                            ? 'bg-emerald-100 text-emerald-800'
                            : isNext
                              ? 'bg-[#F87171]/15 text-[#3F0D12]'
                              : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {unlocked ? 'Unlocked' : isNext ? 'Next' : 'Locked'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </SectionCard>
        );
      })()}

      {/* Problem Explorer */}
      <SectionCard title="Coding Problems" subtitle="Real-time problem explorer & isolated execution">
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full px-3 py-1 text-xs font-semibold border transition ${
                  category === cat
                    ? 'bg-[#3F0D12] text-white border-[#3F0D12]'
                    : 'bg-[#FEF7F7] text-[#2E1065] border-[#ebe0e0]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
            <div className="relative md:col-span-2">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#2E1065]/50" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by title, ID, topic, or company..."
                className="w-full rounded-xl border border-[#ebe0e0] pl-8 pr-3 py-2 text-xs text-[#3F0D12]"
              />
            </div>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="rounded-xl border border-[#ebe0e0] px-3 py-2 text-xs text-[#3F0D12]"
            >
              <option value="">All Difficulties</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-[#ebe0e0] px-3 py-2 text-xs text-[#3F0D12]"
            >
              <option value="">All Statuses</option>
              <option value="Solved">Solved</option>
              <option value="Attempted">Attempted</option>
              <option value="Unsolved">Unsolved</option>
            </select>
          </div>

          {loading ? (
            <div className="h-32 rounded-xl bg-[#FEF7F7] animate-pulse" />
          ) : questions.length === 0 ? (
            <p className="text-xs text-[#2E1065]/70 py-6 text-center">
              No coding problems match your current filters.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#ebe0e0] text-[#2E1065]/70">
                    <th className="py-2 px-2">Status</th>
                    <th className="py-2 px-2">Problem</th>
                    <th className="py-2 px-2">Difficulty</th>
                    <th className="py-2 px-2">Category</th>
                    <th className="py-2 px-2">Acceptance</th>
                    <th className="py-2 px-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {questions.map((q) => (
                    <tr
                      key={q.id}
                      className="border-b border-[#ebe0e0]/60 hover:bg-[#FEF7F7]/80 transition"
                    >
                      <td className="py-2.5 px-2">
                        {q.solved ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        ) : q.attempted ? (
                          <Clock className="w-4 h-4 text-amber-500" />
                        ) : (
                          <Circle className="w-4 h-4 text-[#2E1065]/25" />
                        )}
                      </td>
                      <td className="py-2.5 px-2 font-semibold text-[#3F0D12]">
                        {q.problemNumber}. {q.title}
                      </td>
                      <td className="py-2.5 px-2">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            q.difficulty === 'Easy'
                              ? 'bg-emerald-50 text-emerald-700'
                              : q.difficulty === 'Medium'
                                ? 'bg-amber-50 text-amber-700'
                                : 'bg-[#F87171]/15 text-[#3F0D12]'
                          }`}
                        >
                          {q.difficulty}
                        </span>
                      </td>
                      <td className="py-2.5 px-2 text-[#2E1065]/80">{q.category}</td>
                      <td className="py-2.5 px-2 text-[#2E1065]/80">
                        {q.acceptanceRate !== null ? `${q.acceptanceRate}%` : '—'}
                      </td>
                      <td className="py-2.5 px-2 text-right space-x-2">
                        <button
                          type="button"
                          onClick={async () => {
                            await codingApi.toggleBookmark(candidateId, q.id);
                            loadExplorer();
                          }}
                          className={`p-1 rounded-lg ${
                            q.bookmarked ? 'text-[#F87171]' : 'text-[#2E1065]/40'
                          }`}
                          title="Bookmark"
                        >
                          <Bookmark className="w-3.5 h-3.5 inline" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openQuestion(q)}
                          className="rounded-lg bg-[#3F0D12] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#2E1065]"
                        >
                          Solve
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </SectionCard>
    </div>
  );
};
