import { FormEvent } from 'react';
import { MapPin, Search, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { TRENDING_SKILLS } from '../data/portalData';

interface HeroSectionProps {
  searchQuery: string;
  locationQuery: string;
  onSearchQueryChange: (value: string) => void;
  onLocationQueryChange: (value: string) => void;
  onSearchSubmit: () => void;
  searchInputRef: React.RefObject<HTMLInputElement>;
}

export function HeroSection({
  searchQuery,
  locationQuery,
  onSearchQueryChange,
  onLocationQueryChange,
  onSearchSubmit,
  searchInputRef,
}: HeroSectionProps) {
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSearchSubmit();
  };

  return (
    <section id="home" className="relative overflow-hidden py-12 sm:py-16 lg:py-20">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        {/* Left Editorial Column */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="lg:col-span-7 flex flex-col items-start gap-6"
        >
          {/* Editorial Pill */}
          <div className="inline-flex items-center gap-2 rounded-full border border-[#ebe0e0] bg-[#f5f3ff] px-4 py-1.5">
            <Sparkles className="h-3.5 w-3.5 text-[#2e1065]" />
            <span className="font-handwritten text-lg font-medium text-[#2e1065]">
              Curated Career Journal &amp; Job Portal
            </span>
          </div>

          {/* Headline */}
          <div className="space-y-3">
            <h1 className="font-display text-5xl sm:text-6xl lg:text-[64px] font-bold leading-[1.1] tracking-tight text-[#3f0d12]">
              Your Future Starts{' '}
              <span className="relative inline-block">
                Here.
                <svg
                  aria-hidden="true"
                  viewBox="0 0 122 12"
                  fill="none"
                  className="absolute -bottom-1 left-0 w-full h-3 text-[#2e1065]"
                >
                  <path
                    d="M2 8.5C32 3.5 85 2.5 120 7.5"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>
            <p className="max-w-xl text-base sm:text-lg text-[#534343] leading-relaxed">
              Discover thoughtful roles at companies that value craft, clarity, and growth.
              Build your profile once and connect directly with teams hiring now.
            </p>
          </div>

          {/* Interactive Job Search Bar */}
          <form
            onSubmit={handleSubmit}
            className="w-full rounded-2xl sm:rounded-full border border-[#ebe0e0] bg-[#fffbff] p-2 shadow-sm transition-shadow focus-within:shadow-md"
          >
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <div className="flex flex-1 items-center gap-2.5 px-3 py-2">
                <Search className="h-4 w-4 shrink-0 text-[#534343]" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchQueryChange(e.target.value)}
                  placeholder="Job title, skill, or company"
                  aria-label="Job title, skill, or company"
                  className="w-full bg-transparent text-sm text-[#3f0d12] placeholder:text-[#8c7878] focus:outline-none"
                />
              </div>

              <div className="hidden sm:block h-7 w-px bg-[#ebe0e0]" />

              <div className="flex flex-1 items-center gap-2.5 px-3 py-2 border-t border-[#ebe0e0] sm:border-t-0">
                <MapPin className="h-4 w-4 shrink-0 text-[#534343]" />
                <input
                  type="text"
                  value={locationQuery}
                  onChange={(e) => onLocationQueryChange(e.target.value)}
                  placeholder="City or Remote"
                  aria-label="City or Remote"
                  className="w-full bg-transparent text-sm text-[#3f0d12] placeholder:text-[#8c7878] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full sm:w-auto shrink-0 rounded-xl sm:rounded-full bg-[#3f0d12] px-6 py-3 text-sm font-semibold text-[#fef2f2] transition hover:bg-[#59151c] active:scale-[0.98]"
              >
                Search Jobs
              </button>
            </div>
          </form>

          {/* Trending Skills */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#786363]">
              Trending:
            </span>
            {TRENDING_SKILLS.map((skill) => (
              <button
                key={skill}
                type="button"
                onClick={() => {
                  onSearchQueryChange(skill.split(' ')[0]);
                  onSearchSubmit();
                }}
                className="rounded-full border border-[#ebe0e0] bg-[#fffbff] px-3.5 py-1 text-xs font-medium text-[#534343] transition hover:border-[#3f0d12] hover:text-[#3f0d12]"
              >
                {skill}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Right Editorial Visual — Taped Photo Style */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.1 }}
          className="lg:col-span-5 flex flex-col items-center"
        >
          <div className="w-full max-w-md pt-3">
            <div className="relative">
              {/* Top-right transparent plaster/tape */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-2 -right-4 z-10 h-5 w-16 rotate-[32deg] bg-[#fef3c7]/60 border border-[#d8c1c1]/60 shadow-sm backdrop-blur-[2px]"
              />
              {/* Bottom-left transparent plaster/tape */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-2 -left-4 z-10 h-5 w-16 rotate-[32deg] bg-[#fef3c7]/60 border border-[#d8c1c1]/60 shadow-sm backdrop-blur-[2px]"
              />

              <img
                src="/career-illustration.png"
                alt="Career growth illustration showing climbing steps toward success"
                className="w-full h-auto object-contain rounded-xl shadow-md"
              />
            </div>

            {/* Handwritten caption points below the taped photo */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 font-handwritten text-2xl font-semibold text-[#3f0d12]">
              <span>Dream Big</span>
              <span aria-hidden="true" className="text-[#2e1065]">·</span>
              <span>Work Hard</span>
              <span aria-hidden="true" className="text-[#2e1065]">·</span>
              <span>Get Hired</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
