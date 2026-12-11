import { useState } from 'react';
import { Search, UserCheck, Send, Sparkles, Mail, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';

const STEPS = [
  {
    step: '01',
    icon: Search,
    title: 'Discover Roles',
    timing: '2 mins',
    description: 'Explore hand-picked opportunities tailored to your skills and preferred work style.',
  },
  {
    step: '02',
    icon: UserCheck,
    title: 'Build Profile',
    timing: '1 click',
    description: 'Showcase your portfolio, key projects, and career story in a clean editorial format.',
  },
  {
    step: '03',
    icon: Send,
    title: 'Apply Instantly',
    timing: '48 hrs',
    description: 'Submit thoughtful applications in two clicks with transparent compensation upfront.',
  },
  {
    step: '04',
    icon: Sparkles,
    title: 'Get Hired',
    timing: 'Offer',
    description: 'Connect directly with hiring managers and move from first conversation to offer.',
  },
];

export function HowItWorksSection() {
  const [activeStep, setActiveStep] = useState(0);

  return (
    <section
      id="how-it-works"
      className="min-h-[calc(100vh-80px)] flex flex-col justify-center py-12 sm:py-16"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <p className="font-handwritten text-2xl sm:text-3xl font-medium text-[#2e1065]">
            Your guided career workflow
          </p>
          <h2 className="mt-1 font-display text-4xl sm:text-5xl lg:text-[54px] font-bold text-[#3f0d12]">
            From First Discovery to Signed Offer.
          </h2>
        </div>

        {/* 3D Perspective Workflow Stage */}
        <div className="mt-10" style={{ perspective: '1200px' }}>
          <motion.div
            initial={{ opacity: 0, y: 20, rotateX: 4 }}
            whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-[32px] border border-[#d8c1c1] bg-[#fffbff] p-6 sm:p-10 lg:p-12 shadow-[0px_20px_40px_-15px_rgba(63,13,18,0.12)]"
          >
            {/* 3D Step Flow */}
            <div className="relative grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {/* Animated connecting flow line on desktop */}
              <div
                aria-hidden="true"
                className="hidden lg:block absolute top-11 left-[12%] right-[12%] h-[2px] bg-[#ebe0e0] overflow-hidden rounded-full"
              >
                <motion.div
                  animate={{ x: ['-100%', '200%'] }}
                  transition={{ duration: 3.2, repeat: Infinity, ease: 'linear' }}
                  className="h-full w-1/3 bg-gradient-to-r from-transparent via-[#3f0d12]/60 to-transparent"
                />
              </div>

              {STEPS.map((item, idx) => {
                const Icon = item.icon;
                const isActive = activeStep === idx;

                return (
                  <motion.button
                    key={item.step}
                    type="button"
                    onMouseEnter={() => setActiveStep(idx)}
                    onClick={() => setActiveStep(idx)}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-30px' }}
                    transition={{ duration: 0.4, delay: idx * 0.08 }}
                    whileHover={{
                      y: -8,
                      scale: 1.03,
                      rotateX: 5,
                      rotateY: idx < 2 ? 3 : -3,
                    }}
                    style={{ transformStyle: 'preserve-3d' }}
                    className={`relative z-10 flex flex-col items-start text-left rounded-2xl border p-6 transition-colors ${
                      isActive
                        ? 'border-[#3f0d12]/40 bg-[#fef2f2]/80 shadow-[0px_14px_28px_-10px_rgba(63,13,18,0.18)]'
                        : 'border-[#ebe0e0] bg-[#fffbff] hover:border-[#d8c1c1] shadow-xs'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span className="font-handwritten text-2xl font-bold text-[#2e1065]">
                        {item.step}
                      </span>
                      <motion.div
                        animate={isActive ? { scale: [1, 1.1, 1] } : {}}
                        transition={{ duration: 0.4 }}
                        className={`flex h-12 w-12 items-center justify-center rounded-2xl border shadow-xs ${
                          isActive
                            ? 'border-[#3f0d12]/20 bg-[#3f0d12] text-[#fef2f2]'
                            : 'border-[#ebe0e0] bg-[#f5f3ff] text-[#2e1065]'
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </motion.div>
                    </div>

                    <span className="mt-4 inline-flex rounded-full bg-[#f5f3ff] px-2.5 py-0.5 text-[11px] font-semibold text-[#2e1065]">
                      {item.timing}
                    </span>

                    <h3 className="mt-2.5 text-lg font-bold text-[#3f0d12]">{item.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#534343]">
                      {item.description}
                    </p>
                  </motion.button>
                );
              })}
            </div>

            {/* Live Editorial Updates Strip */}
            <div className="mt-8 grid grid-cols-1 gap-4 border-t border-[#ebe0e0] pt-6 sm:grid-cols-2">
              <motion.div
                whileHover={{ y: -3, scale: 1.01 }}
                className="flex items-center gap-3.5 rounded-2xl border border-[#ebe0e0] bg-[#fef2f2]/50 px-5 py-4"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#fffbff] border border-[#ebe0e0] text-[#3f0d12]">
                  <Mail className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#3f0d12]">1st Update: Profile Viewed</p>
                  <p className="text-xs text-[#534343]">
                    Instant alert when hiring leads open your portfolio
                  </p>
                </div>
              </motion.div>

              <motion.div
                whileHover={{ y: -3, scale: 1.01 }}
                className="flex items-center gap-3.5 rounded-2xl border border-[#ebe0e0] bg-[#f5f3ff]/60 px-5 py-4"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#fffbff] border border-[#ebe0e0] text-[#2e1065]">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#2e1065]">2nd Update: Interview Invite</p>
                  <p className="text-xs text-[#534343]">
                    Curated prep notes attached automatically
                  </p>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
