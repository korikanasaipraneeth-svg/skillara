import { useEffect, useState } from 'react';
import { Bookmark, MapPin, Plus } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { JOB_CATEGORIES, JobItem } from '../data/portalData';

interface JobsSectionProps {
  jobs: JobItem[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  savedJobIds: string[];
  onToggleSave: (id: string) => void;
  onSelectJob: (job: JobItem) => void;
  onOpenAuth: (mode: 'signin' | 'signup') => void;
  onResetFilters: () => void;
  hasActiveFilters: boolean;
}

export function JobsSection({
  jobs,
  selectedCategory,
  onSelectCategory,
  savedJobIds,
  onToggleSave,
  onSelectJob,
  onOpenAuth,
  onResetFilters,
  hasActiveFilters,
}: JobsSectionProps) {
  const [activeJobId, setActiveJobId] = useState<string | null>(jobs[0]?.id ?? null);

  useEffect(() => {
    if (jobs.length > 0 && !jobs.some((j) => j.id === activeJobId)) {
      setActiveJobId(jobs[0].id);
    }
  }, [jobs, activeJobId]);

  const activeJob = jobs.find((j) => j.id === activeJobId) ?? jobs[0] ?? null;

  return (
    <section id="jobs" className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Editorial Section Header */}
        <div className="max-w-2xl">
          <h2 className="font-handwritten text-4xl sm:text-5xl font-bold text-[#3f0d12]">
            Tailored applications{' '}
            <span className="inline-block rounded-xl bg-[#fee2e2]/70 px-3 py-0.5 text-[#3f0d12]">
              in two clicks
            </span>
          </h2>
          <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#534343]">
            <strong className="font-semibold text-[#3f0d12]">Browse curated roles</strong> in a
            calm, distraction-free workspace. Click any role to preview its full studio brief,
            salary band, and apply immediately.
          </p>
        </div>

        {jobs.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-[#ebe0e0] bg-[#fffbff] p-10 text-center">
            <p className="text-lg font-bold text-[#3f0d12]">No matching roles found</p>
            <p className="mt-1 text-sm text-[#534343]">
              Try clearing your search terms or switching to another category.
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-5 rounded-full bg-[#3f0d12] px-6 py-2.5 text-sm font-semibold text-[#fef2f2] transition hover:bg-[#59151c]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
            {/* Left: Live Skillora Role Explorer */}
            <div className="lg:col-span-7 rounded-3xl border border-[#ebe0e0] bg-[#fffbff] p-5 sm:p-6 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ebe0e0] pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex items-center rounded-full bg-[#2e1065] px-2.5 py-0.5 text-[11px] font-bold text-white">
                    Live
                  </span>
                  <span className="text-sm font-bold text-[#3f0d12]">Skillora Role Explorer</span>
                </div>

                {/* Category Filter Pills */}
                <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Job categories">
                  {JOB_CATEGORIES.map((cat) => {
                    const active = selectedCategory === cat.filterKey;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => onSelectCategory(cat.filterKey)}
                        className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                          active
                            ? 'bg-[#3f0d12] text-[#fef2f2]'
                            : 'border border-[#ebe0e0] bg-[#fffbff] text-[#534343] hover:text-[#3f0d12]'
                        }`}
                      >
                        {cat.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {jobs.map((job) => {
                  const isSelected = activeJob?.id === job.id;
                  const isSaved = savedJobIds.includes(job.id);
                  return (
                    <motion.div
                      key={job.id}
                      layout
                      onClick={() => setActiveJobId(job.id)}
                      whileHover={{ y: -2 }}
                      className={`cursor-pointer rounded-2xl border p-4 transition ${
                        isSelected
                          ? 'border-[#2e1065]/40 bg-[#f5f3ff]/50 shadow-xs'
                          : 'border-[#ebe0e0] bg-[#fffbff] hover:border-[#d8c1c1]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-bold text-[#3f0d12] leading-snug">
                            {job.title}
                          </h3>
                          <p className="mt-0.5 text-xs text-[#534343]">
                            {job.company} · {job.location.split('/')[0].trim()}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleSave(job.id);
                          }}
                          aria-label={isSaved ? `Unsave ${job.title}` : `Save ${job.title}`}
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition ${
                            isSaved
                              ? 'bg-[#f5f3ff] text-[#2e1065]'
                              : 'text-[#786363] hover:text-[#3f0d12]'
                          }`}
                        >
                          <Bookmark className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`} />
                        </button>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-1.5">
                        <span className="rounded-md bg-[#f5f3ff] px-2 py-0.5 text-[11px] font-semibold text-[#2e1065]">
                          {job.salary}
                        </span>
                        <span className="rounded-md bg-[#fef2f2] px-2 py-0.5 text-[11px] font-medium text-[#3f0d12]">
                          {job.type}
                        </span>
                      </div>

                      <div className="mt-4 flex justify-end">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectJob(job);
                          }}
                          className="inline-flex items-center gap-1 rounded-full bg-[#3f0d12] px-3.5 py-1.5 text-xs font-semibold text-[#fef2f2] transition hover:bg-[#59151c]"
                        >
                          <Plus className="h-3 w-3" />
                          Apply
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {hasActiveFilters && (
                <div className="mt-4 text-right">
                  <button
                    type="button"
                    onClick={onResetFilters}
                    className="text-xs font-semibold text-[#3f0d12] underline"
                  >
                    Clear active filters
                  </button>
                </div>
              )}
            </div>

            {/* Right: Skillora Brief / Verified Studio Preview */}
            {activeJob && (
              <div className="lg:col-span-5">
                <AnimatePresence mode="wait">
                  <motion.aside
                    key={activeJob.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="rounded-3xl border border-[#d8c1c1] bg-[#fffbff] p-6 shadow-[0px_14px_30px_-12px_rgba(63,13,18,0.14)]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-handwritten text-xl font-bold text-[#3f0d12]">
                        Skillora Brief
                      </span>
                      <span className="font-handwritten text-base font-medium text-[#2e1065]">
                        Verified Studio
                      </span>
                    </div>

                    <div className="mt-4 h-40 w-full overflow-hidden rounded-2xl border border-[#ebe0e0] bg-[#f5f3ff]">
                      <img
                        src={activeJob.image ?? '/images/auth-editorial-3d.jpg'}
                        alt={`${activeJob.title} at ${activeJob.company}`}
                        className="h-full w-full object-cover"
                      />
                    </div>

                    <h3 className="mt-5 text-xl font-bold text-[#3f0d12]">{activeJob.title}</h3>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-[#534343]">
                      <MapPin className="h-3.5 w-3.5" />
                      {activeJob.company} · {activeJob.location}
                    </p>

                    <p className="mt-3 text-sm leading-relaxed text-[#534343]">
                      {activeJob.description}
                    </p>

                    <div className="mt-5 space-y-2 rounded-2xl bg-[#f5f3ff]/70 p-4 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-[#534343]">Compensation</span>
                        <span className="font-bold text-[#2e1065]">{activeJob.salary}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[#534343]">Format</span>
                        <span className="font-semibold text-[#3f0d12]">
                          {activeJob.type} · {activeJob.posted}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenAuth('signin')}
                      className="mt-5 w-full rounded-full bg-[#3f0d12] py-3 text-sm font-semibold text-[#fef2f2] transition hover:bg-[#59151c]"
                    >
                      Apply With Journal Profile
                    </button>
                  </motion.aside>
                </AnimatePresence>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
