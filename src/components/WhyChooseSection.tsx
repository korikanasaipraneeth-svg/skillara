import { Compass, Zap, BarChart3, Award, Search, FileText, Send, CheckCircle2, Mail } from 'lucide-react';
import { motion } from 'framer-motion';

const BENEFITS = [
  {
    icon: Compass,
    title: 'Smart Job Search',
    description:
      'Filter by craft, compensation, and work style without sifting through cluttered listings.',
  },
  {
    icon: Zap,
    title: 'Instant Apply',
    description:
      'Apply in two clicks with your curated Skillora profile and tailored role notes.',
  },
  {
    icon: BarChart3,
    title: 'Track Your Progress',
    description:
      'Follow every application from shortlist to interview in one calm, organized workspace.',
  },
  {
    icon: Award,
    title: 'Career Growth',
    description:
      'Read editorial guides, salary benchmarks, and portfolio breakdowns written by industry leads.',
  },
];

export function WhyChooseSection() {
  return (
    <section id="about" className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="font-handwritten text-2xl font-medium text-[#2e1065]">
              Why Choose Skillora
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-bold text-[#3f0d12]">
              Thoughtfully Crafted for Your Next Chapter.
            </h2>
          </div>
          <p className="max-w-md text-sm sm:text-base text-[#534343]">
            Every detail is designed to replace job-hunt overwhelm with clarity, speed, and
            meaningful connections.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.4, delay: idx * 0.06 }}
                className="rounded-3xl border border-[#ebe0e0] bg-[#fffbff] p-6 shadow-xs transition hover:-translate-y-1 hover:border-[#d8c1c1] hover:shadow-md"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f5f3ff] text-[#2e1065]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 text-lg font-bold text-[#3f0d12]">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#534343]">
                  {item.description}
                </p>
              </motion.div>
            );
          })}
        </div>

        {/* Guided Career Workflow Timeline */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.45, delay: 0.1 }}
          className="mt-16"
        >
          <div className="text-center">
            <p className="font-handwritten text-xl sm:text-2xl font-medium text-[#2e1065]">
              Your guided career workflow
            </p>
            <h3 className="mt-1 font-handwritten text-3xl sm:text-4xl font-bold text-[#3f0d12]">
              From First Discovery to Signed Offer.
            </h3>
          </div>

          <div className="mt-8 rounded-3xl border border-[#ebe0e0] bg-[#fffbff] p-6 sm:p-10 shadow-xs">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6 md:gap-3">
              {/* Step 1 */}
              <div className="flex flex-col items-center text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#3f0d12]/25 bg-[#fee2e2]/70 text-[#3f0d12]">
                  <Search className="h-5 w-5" />
                </div>
                <p className="mt-3 font-handwritten text-xl font-bold text-[#3f0d12]">
                  Discover Roles
                </p>
              </div>

              {/* Connector 1 */}
              <div className="hidden md:flex flex-1 flex-col items-center px-2">
                <span className="text-[11px] font-medium text-[#786363] mb-1.5">2 mins</span>
                <div className="w-full border-t-2 border-dashed border-[#d8c1c1]" />
              </div>

              {/* Step 2 */}
              <div className="flex flex-col items-center text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#2e1065]/25 bg-[#ede9fe]/70 text-[#2e1065]">
                  <FileText className="h-5 w-5" />
                </div>
                <p className="mt-3 font-handwritten text-xl font-bold text-[#2e1065]">
                  Build Profile
                </p>
              </div>

              {/* Connector 2 */}
              <div className="hidden md:flex flex-1 flex-col items-center px-2">
                <span className="text-[11px] font-medium text-[#786363] mb-1.5">1 click</span>
                <div className="w-full border-t-2 border-dashed border-[#d8c1c1]" />
              </div>

              {/* Step 3 */}
              <div className="flex flex-col items-center text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#3f0d12]/25 bg-[#fee2e2]/70 text-[#3f0d12]">
                  <Send className="h-5 w-5" />
                </div>
                <p className="mt-3 font-handwritten text-xl font-bold text-[#3f0d12]">
                  Apply Instantly
                </p>
              </div>

              {/* Connector 3 */}
              <div className="hidden md:flex flex-1 flex-col items-center px-2">
                <span className="text-[11px] font-medium text-[#786363] mb-1.5">48 hrs</span>
                <div className="w-full border-t-2 border-dashed border-[#d8c1c1]" />
              </div>

              {/* Step 4 */}
              <div className="flex flex-col items-center text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#2e1065]/25 bg-[#ede9fe]/70 text-[#2e1065]">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <p className="mt-3 font-handwritten text-xl font-bold text-[#2e1065]">
                  Get Hired
                </p>
              </div>
            </div>

            {/* Bottom Updates Row */}
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-10 border-t border-[#ebe0e0] pt-6">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#3f0d12]/20 bg-[#fef2f2] text-[#3f0d12]">
                  <Mail className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-handwritten text-lg font-bold text-[#3f0d12] leading-tight">
                    1st Update: Profile Viewed
                  </p>
                  <p className="text-xs text-[#534343]">
                    Instant alert when hiring leads open your portfolio
                  </p>
                </div>
              </div>

              <div className="hidden sm:block w-10 border-t border-dashed border-[#d8c1c1]" />

              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#2e1065]/20 bg-[#ede9fe]/70 text-[#2e1065]">
                  <Mail className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-handwritten text-lg font-bold text-[#2e1065] leading-tight">
                    2nd Update: Interview Invite
                  </p>
                  <p className="text-xs text-[#534343]">
                    Curated prep notes attached automatically
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
