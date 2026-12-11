import { useEffect, useRef, useState } from 'react';
import { Users, Building2, ArrowRight } from 'lucide-react';
import { motion, useInView } from 'framer-motion';

const PORTRAITS = [
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=300&q=80',
];

const MOSAIC_SLOTS: Array<
  | { type: 'color'; bg: string; shape: string }
  | { type: 'photo'; photoIndex: number; shape: string }
> = [
  { type: 'color', bg: 'bg-[#f5f3ff]', shape: 'rounded-tl-3xl rounded-br-3xl rounded-tr-lg rounded-bl-lg' },
  { type: 'color', bg: 'bg-[#fef2f2]', shape: 'rounded-2xl' },
  { type: 'photo', photoIndex: 0, shape: 'rounded-tl-3xl rounded-br-3xl rounded-tr-lg rounded-bl-lg' },
  { type: 'color', bg: 'bg-[#f5f3ff]', shape: 'rounded-full' },
  { type: 'photo', photoIndex: 1, shape: 'rounded-2xl' },
  { type: 'photo', photoIndex: 2, shape: 'rounded-tl-3xl rounded-br-3xl rounded-tr-lg rounded-bl-lg' },
  { type: 'color', bg: 'bg-[#f5f3ff]', shape: 'rounded-2xl' },
  { type: 'photo', photoIndex: 3, shape: 'rounded-full' },
  { type: 'photo', photoIndex: 4, shape: 'rounded-tl-3xl rounded-br-3xl rounded-tr-lg rounded-bl-lg' },
  { type: 'color', bg: 'bg-[#2e1065]', shape: 'rounded-2xl' },

  { type: 'color', bg: 'bg-[#2e1065]', shape: 'rounded-full' },
  { type: 'color', bg: 'bg-[#fef2f2]', shape: 'rounded-tl-3xl rounded-br-3xl rounded-tr-lg rounded-bl-lg' },
  { type: 'photo', photoIndex: 5, shape: 'rounded-2xl' },
  { type: 'color', bg: 'bg-[#fee2e2]/60', shape: 'rounded-2xl' },
  { type: 'color', bg: 'bg-[#f5f3ff]', shape: 'rounded-2xl' },
  { type: 'color', bg: 'bg-[#fef2f2]', shape: 'rounded-2xl' },
  { type: 'color', bg: 'bg-[#f5f3ff]', shape: 'rounded-2xl' },
  { type: 'color', bg: 'bg-[#2e1065]', shape: 'rounded-2xl' },
  { type: 'photo', photoIndex: 6, shape: 'rounded-tl-3xl rounded-br-3xl rounded-tr-lg rounded-bl-lg' },
  { type: 'color', bg: 'bg-[#f5f3ff]', shape: 'rounded-full' },

  { type: 'color', bg: 'bg-[#f5f3ff]', shape: 'rounded-2xl' },
  { type: 'photo', photoIndex: 7, shape: 'rounded-full' },
  { type: 'color', bg: 'bg-[#f5f3ff]', shape: 'rounded-2xl' },
  { type: 'photo', photoIndex: 8, shape: 'rounded-tl-3xl rounded-br-3xl rounded-tr-lg rounded-bl-lg' },
  { type: 'photo', photoIndex: 9, shape: 'rounded-full' },
  { type: 'color', bg: 'bg-[#fee2e2]/70', shape: 'rounded-full' },
  { type: 'photo', photoIndex: 0, shape: 'rounded-tl-3xl rounded-br-3xl rounded-tr-lg rounded-bl-lg' },
  { type: 'color', bg: 'bg-[#f5f3ff]', shape: 'rounded-2xl' },
  { type: 'photo', photoIndex: 3, shape: 'rounded-2xl' },
  { type: 'color', bg: 'bg-[#2e1065]', shape: 'rounded-tl-3xl rounded-br-3xl rounded-tr-lg rounded-bl-lg' },
];

interface TestimonialsAndCTASectionProps {
  onOpenAuth: (mode: 'signin' | 'signup') => void;
  onJumpToJobs: () => void;
}

export function TestimonialsAndCTASection({
  onOpenAuth,
  onJumpToJobs,
}: TestimonialsAndCTASectionProps) {
  const [shift, setShift] = useState(0);
  const [count, setCount] = useState(120450);
  const pillRef = useRef<HTMLDivElement | null>(null);
  const isInView = useInView(pillRef, { once: true, margin: '-40px' });

  useEffect(() => {
    const interval = setInterval(() => {
      setShift((prev) => (prev + 1) % PORTRAITS.length);
    }, 3200);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!isInView) return;
    const target = 120000;
    const timer = setInterval(() => {
      setCount((prev) => {
        if (prev <= target) {
          clearInterval(timer);
          return target;
        }
        return Math.max(target, prev - 15);
      });
    }, 30);
    return () => clearInterval(timer);
  }, [isInView]);

  return (
    <>
      {/* Community Mosaic Showcase */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative mx-auto max-w-6xl">
            <div className="grid grid-cols-5 sm:grid-cols-10 gap-3 sm:gap-4">
              {MOSAIC_SLOTS.map((slot, idx) => {
                if (slot.type === 'color') {
                  return (
                    <div
                      key={`slot-${idx}`}
                      className={`aspect-square w-full border border-[#ebe0e0]/60 ${slot.bg} ${slot.shape}`}
                    />
                  );
                }

                const imgSrc = PORTRAITS[(slot.photoIndex + shift) % PORTRAITS.length];
                return (
                  <motion.div
                    key={`slot-${idx}`}
                    layout
                    transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                    className={`aspect-square w-full overflow-hidden border border-[#ebe0e0] bg-[#f5f3ff] shadow-xs ${slot.shape}`}
                  >
                    <motion.img
                      key={imgSrc}
                      src={imgSrc}
                      alt="Skillora community member"
                      initial={{ opacity: 0.4, scale: 1.06 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.55 }}
                      className="h-full w-full object-cover"
                    />
                  </motion.div>
                );
              })}
            </div>

            {/* Centered Floating Pill */}
            <div ref={pillRef} className="pointer-events-none absolute inset-0 flex items-center justify-center px-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4 }}
                className="pointer-events-auto relative rounded-full border border-[#ebe0e0] bg-[#fffbff]/95 px-8 py-6 sm:px-14 sm:py-7 text-center shadow-[0px_18px_40px_-12px_rgba(63,13,18,0.18)] backdrop-blur-md"
              >
                <span className="absolute right-10 top-3 font-handwritten text-base text-[#534343]">
                  ↙ happy
                </span>
                <h2 className="font-handwritten text-3xl sm:text-5xl font-bold text-[#3f0d12]">
                  Join {count.toLocaleString('en-US')}+ dreamers
                </h2>
                <p className="mt-1 text-xs sm:text-sm font-medium text-[#534343]">
                  who build their careers with Skillora
                </p>
              </motion.div>
            </div>
          </div>

          {/* Dual Audience Cards: Job Seekers & Recruiters */}
          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="rounded-3xl border border-[#ebe0e0] bg-[#fffbff] p-8 shadow-xs">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f5f3ff] text-[#2e1065]">
                <Users className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-2xl font-bold text-[#3f0d12]">For Job Seekers</h3>
              <p className="mt-2 text-sm text-[#534343] leading-relaxed">
                Create a thoughtful profile, save curated roles, and apply directly with
                salary transparency.
              </p>
              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#3f0d12] px-5 py-2.5 text-sm font-semibold text-[#fef2f2] transition hover:bg-[#59151c]"
              >
                Create Free Profile
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <div className="rounded-3xl border border-[#ebe0e0] bg-[#f5f3ff]/80 p-8 shadow-xs">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#fffbff] text-[#3f0d12]">
                <Building2 className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-2xl font-bold text-[#3f0d12]">For Recruiters &amp; Teams</h3>
              <p className="mt-2 text-sm text-[#534343] leading-relaxed">
                Reach verified, high-intent designers, engineers, and product leaders who care
                about craft.
              </p>
              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#d8c1c1] bg-[#fffbff] px-5 py-2.5 text-sm font-semibold text-[#3f0d12] transition hover:bg-[#3f0d12] hover:text-[#fef2f2]"
              >
                Post a Role
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-14 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-[#ebe0e0] bg-[#fffbff] px-6 py-12 sm:px-12 sm:py-16 text-center shadow-sm">
            <p className="font-handwritten text-2xl font-medium text-[#2e1065]">
              Your Next Chapter Awaits
            </p>
            <h2 className="mt-2 font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-[#3f0d12]">
              Your Dream Career Is Just One Click Away.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm sm:text-base text-[#534343]">
              Join thousands of professionals discovering meaningful work on Skillora.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="w-full sm:w-auto rounded-full bg-[#3f0d12] px-8 py-3.5 text-sm font-semibold text-[#fef2f2] shadow-sm transition hover:bg-[#59151c]"
              >
                Create Account
              </button>
              <button
                type="button"
                onClick={onJumpToJobs}
                className="w-full sm:w-auto rounded-full border border-[#d8c1c1] bg-[#fffbff] px-8 py-3.5 text-sm font-semibold text-[#3f0d12] transition hover:bg-[#f5f3ff]"
              >
                Explore Jobs
              </button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
