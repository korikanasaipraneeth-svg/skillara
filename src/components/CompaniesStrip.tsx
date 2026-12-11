import { MessageCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { HIRING_COMPANIES } from '../data/portalData';

export function CompaniesStrip() {
  return (
    <>
      {/* Editorial Callout Section */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.45 }}
            className="relative flex flex-col items-center text-center"
          >
            {/* Left & Right Decorative Speech Bubbles */}
            <div
              aria-hidden="true"
              className="hidden sm:flex absolute left-4 lg:left-8 top-4 h-10 w-10 items-center justify-center rounded-full border border-[#3f0d12]/20 bg-[#fee2e2] text-[#3f0d12] shadow-xs"
            >
              <MessageCircle className="h-4 w-4" />
            </div>
            <div
              aria-hidden="true"
              className="hidden sm:flex absolute right-4 lg:right-8 top-6 h-10 w-10 items-center justify-center rounded-full border border-[#2e1065]/20 bg-[#ede9fe] text-[#2e1065] shadow-xs"
            >
              <MessageCircle className="h-4 w-4" />
            </div>

            <h2 className="font-handwritten text-4xl sm:text-5xl lg:text-[52px] font-bold leading-snug text-[#3f0d12] max-w-3xl">
              Effortless career discovery
              <br />
              means no{' '}
              <span className="relative inline-block">
                missed opportunities
                <svg
                  aria-hidden="true"
                  viewBox="0 0 220 12"
                  fill="none"
                  className="absolute -bottom-1 left-0 w-full h-3 text-[#f87171]"
                >
                  <path
                    d="M2 7C20 2 38 11 56 6C74 1 92 10 110 6C128 2 146 10 164 6C182 2 200 9 218 5"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h2>

            <p className="mt-6 max-w-2xl text-base sm:text-lg leading-relaxed text-[#534343]">
              <strong className="font-semibold text-[#3f0d12]">
                Clarity is key to finding work you love.
              </strong>{' '}
              Every role, salary range, and application update lives in one calm editorial
              journal—so you stay organized from your first bookmark to your final offer.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Trusted Companies Strip */}
      <section id="companies" className="py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-center text-xs sm:text-sm font-semibold uppercase tracking-widest text-[#786363]">
            Trusted by forward-thinking teams &amp; global leaders
          </p>
          <div className="relative mt-6 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
            <motion.div
              className="flex w-max flex-nowrap items-center gap-10"
              animate={{ x: ['-50%', '0%'] }}
              transition={{ duration: 95, repeat: Infinity, ease: 'linear' }}
            >
              {[...HIRING_COMPANIES, ...HIRING_COMPANIES].map((company, idx) => (
                <span
                  key={`${company.name}-${idx}`}
                  className="group inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap text-lg sm:text-xl font-bold tracking-tight text-[#534343]/85 transition-colors hover:text-[#3f0d12]"
                >
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: company.bg, color: company.fg }}
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#3f0d12]/10 text-xs font-extrabold shadow-2xs transition-transform duration-200 group-hover:scale-105"
                  >
                    {company.badge}
                  </span>
                  <span>{company.name}</span>
                </span>
              ))}
            </motion.div>
          </div>
        </div>
      </section>
    </>
  );
}
