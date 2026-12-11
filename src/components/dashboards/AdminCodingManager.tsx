import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Sparkles, Archive, Trash2, CheckCircle2, Search, X } from 'lucide-react';
import { codingApi, type CodingQuestion } from '../../services/codingApi';
import { SectionCard, StatusBadge } from './DashboardShell';

interface AdminCodingManagerProps {
  adminId: string;
  showToast: (msg: string) => void;
}

export const AdminCodingManager: React.FC<AdminCodingManagerProps> = ({ adminId, showToast }) => {
  const [questions, setQuestions] = useState<CodingQuestion[]>([]);
  const [title, setTitle] = useState('');
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Easy');
  const [category, setCategory] = useState('Arrays');
  const [functionName, setFunctionName] = useState('solve');
  const [description, setDescription] = useState('');
  const [companies, setCompanies] = useState('Amazon, Google');
  const [sampleJson, setSampleJson] = useState('[{"input":[[1,2]], "expected":3}]');
  const [hiddenJson, setHiddenJson] = useState('[{"input":[[5,5]], "expected":10}]');
  const [creating, setCreating] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | 'Easy' | 'Medium' | 'Hard'>('All');

  const loadQuestions = useCallback(async () => {
    try {
      const res = await codingApi.adminListQuestions(adminId);
      setQuestions(res.questions);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load questions.');
    }
  }, [adminId, showToast]);

  useEffect(() => {
    loadQuestions();
  }, [loadQuestions]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const sampleTestCases = JSON.parse(sampleJson);
      const hiddenTestCases = JSON.parse(hiddenJson);
      await codingApi.adminCreateQuestion(adminId, {
        title,
        difficulty,
        category,
        functionName,
        description,
        companies: companies
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        starterCode: {
          JavaScript: `function ${functionName}(input) {\n  // Write your solution here\n}`,
          TypeScript: `function ${functionName}(input: any): any {\n  // Write your solution here\n}`,
          Python: `def ${functionName}(input):\n    pass`,
        },
        sampleTestCases,
        hiddenTestCases,
        status: 'published',
      });
      setTitle('');
      setDescription('');
      showToast('Question created and published in real time!');
      loadQuestions();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to create question.');
    } finally {
      setCreating(false);
    }
  };

  const filteredQuestions = questions.filter((q) => {
    const query = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !query ||
      q.title.toLowerCase().includes(query) ||
      q.category.toLowerCase().includes(query);
    const matchesDiff = difficultyFilter === 'All' || q.difficulty === difficultyFilter;
    return matchesQuery && matchesDiff;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#3F0D12]" style={{ fontFamily: "'Manrope', sans-serif" }}>
            Assessments & Coding
          </h1>
          <p className="text-sm text-[#2E1065]/75 mt-0.5">
            Create coding challenges and manage the live problem library.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="rounded-full border border-[#ebe0e0] bg-white px-3 py-1 text-[#3F0D12]">
            {questions.length} Total
          </span>
          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-emerald-700">
            {questions.filter((q) => q.status === 'published').length} Published
          </span>
        </div>
      </div>

      <SectionCard
        title="Create Coding Question"
        subtitle="Persists to SQLite and broadcasts real-time updates to all active Candidate sessions"
      >
        <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
          <div>
            <label className="block text-[11px] font-semibold text-[#2E1065]/75 mb-1">Question Title</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Reverse Linked List"
              className="w-full rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/25 px-3 py-2 text-[#3F0D12] focus:outline-none focus:border-[#3F0D12]/40 focus:bg-white transition"
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-[11px] font-semibold text-[#2E1065]/75 mb-1">Difficulty</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as any)}
                className="w-full rounded-xl border border-[#ebe0e0] bg-white px-2.5 py-2 text-[#3F0D12] focus:outline-none focus:border-[#3F0D12]/40"
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#2E1065]/75 mb-1">Category</label>
              <input
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Arrays"
                className="w-full rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/25 px-2.5 py-2 text-[#3F0D12] focus:outline-none focus:border-[#3F0D12]/40 focus:bg-white transition"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#2E1065]/75 mb-1">Function</label>
              <input
                required
                value={functionName}
                onChange={(e) => setFunctionName(e.target.value)}
                placeholder="solve"
                className="w-full rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/25 px-2.5 py-2 text-[#3F0D12] font-mono focus:outline-none focus:border-[#3F0D12]/40 focus:bg-white transition"
              />
            </div>
          </div>
          <div className="md:col-span-2">
            <label className="block text-[11px] font-semibold text-[#2E1065]/75 mb-1">Problem Description</label>
            <textarea
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the problem, constraints, and expected output..."
              rows={3}
              className="w-full rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/25 px-3 py-2 text-[#3F0D12] focus:outline-none focus:border-[#3F0D12]/40 focus:bg-white transition"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-[11px] font-semibold text-[#2E1065]/75 mb-1">Target Companies (comma-separated)</label>
            <input
              value={companies}
              onChange={(e) => setCompanies(e.target.value)}
              placeholder="Companies (comma-separated)"
              className="w-full rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/25 px-3 py-2 text-[#3F0D12] focus:outline-none focus:border-[#3F0D12]/40 focus:bg-white transition"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-[#2E1065]/70 mb-1">
              Sample Test Cases (JSON)
            </label>
            <textarea
              value={sampleJson}
              onChange={(e) => setSampleJson(e.target.value)}
              rows={2}
              className="w-full rounded-xl border border-[#ebe0e0] px-3 py-2 font-mono text-[11px]"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-[#2E1065]/70 mb-1">
              Hidden Test Cases (JSON)
            </label>
            <textarea
              value={hiddenJson}
              onChange={(e) => setHiddenJson(e.target.value)}
              rows={2}
              className="w-full rounded-xl border border-[#ebe0e0] px-3 py-2 font-mono text-[11px]"
            />
          </div>
          <div className="md:col-span-2 flex justify-end">
            <button
              type="submit"
              disabled={creating}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#3F0D12] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2E1065] disabled:opacity-50"
            >
              <Plus className="w-3.5 h-3.5" />
              {creating ? 'Publishing...' : 'Create & Publish'}
            </button>
          </div>
        </form>
      </SectionCard>

      <SectionCard title="Question Library" subtitle={`Showing ${filteredQuestions.length} of ${questions.length} questions`}>
        <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#2E1065]/45 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title or category..."
              className="w-full rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/25 pl-9 pr-8 py-2 text-xs text-[#3F0D12] placeholder:text-[#2E1065]/45 focus:outline-none focus:border-[#3F0D12]/40 focus:bg-white transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#2E1065]/50 hover:text-[#3F0D12]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <div className="inline-flex rounded-xl border border-[#ebe0e0] bg-[#F5F3FF]/40 p-0.5 text-xs">
            {(['All', 'Easy', 'Medium', 'Hard'] as const).map((diff) => (
              <button
                key={diff}
                type="button"
                onClick={() => setDifficultyFilter(diff)}
                className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                  difficultyFilter === diff
                    ? 'bg-[#3F0D12] text-[#FEF2F2] shadow-xs'
                    : 'text-[#2E1065]/75 hover:text-[#3F0D12]'
                }`}
              >
                {diff}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-2">
          {filteredQuestions.map((q) => (
            <div
              key={q.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#ebe0e0] bg-[#FEF7F7]/60 px-3.5 py-2.5 text-xs"
            >
              <div>
                <p className="font-bold text-[#3F0D12]">
                  {q.problemNumber}. {q.title}{' '}
                  <span className="text-[10px] font-normal text-[#2E1065]/70">
                    ({q.difficulty} · {q.category})
                  </span>
                </p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={q.status === 'published' ? 'Active' : 'Pending'} />
                <button
                  type="button"
                  onClick={async () => {
                    await codingApi.adminAssignDaily(adminId, q.id);
                    showToast(`Assigned "${q.title}" as Today's Daily Challenge.`);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#ebe0e0] bg-white px-2 py-1 text-[11px] font-semibold text-[#2E1065] hover:bg-[#2E1065] hover:text-white"
                  title="Set as Daily Challenge"
                >
                  <Sparkles className="w-3 h-3" /> Daily
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const next = q.status === 'published' ? 'draft' : 'published';
                    await codingApi.adminUpdateStatus(adminId, q.id, next);
                    showToast(`Question ${next}.`);
                    loadQuestions();
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#ebe0e0] bg-white px-2 py-1 text-[11px] font-semibold text-[#3F0D12]"
                >
                  <CheckCircle2 className="w-3 h-3" />
                  {q.status === 'published' ? 'Unpublish' : 'Publish'}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await codingApi.adminUpdateStatus(adminId, q.id, 'archived');
                    showToast('Question archived.');
                    loadQuestions();
                  }}
                  className="p-1 rounded-lg border border-[#ebe0e0] bg-white text-[#2E1065]"
                  title="Archive"
                >
                  <Archive className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await codingApi.adminUpdateStatus(adminId, q.id, 'deleted');
                    showToast('Question soft-deleted.');
                    loadQuestions();
                  }}
                  className="p-1 rounded-lg border border-[#F87171]/40 bg-white text-[#F87171]"
                  title="Soft Delete"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
};
