import { BookOpen, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { CAREER_RESOURCES } from '../data/portalData';

interface ResourcesSectionProps {
  onOpenAuth: (mode: 'signin' | 'signup') => void;
}

const RESOURCE_IMAGES = [
  'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=800&q=80',
];

export function ResourcesSection({ onOpenAuth }: ResourcesSectionProps) {
  return (
    <section id="resources" className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <p className="font-handwritten text-2xl font-medium text-[#2e1065]">
            The Skillora Magazine
          </p>
          <h2 className="mt-1 font-display text-4xl sm:text-5xl font-bold text-[#3f0d12]">
            Dream Big. Build Your Future.
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#534343]">
            Editorial essays on career guidance, interview storytelling, resume craft, and
            intentional skill development.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CAREER_RESOURCES.map((res, idx) => (
            <motion.article
              key={res.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-30px' }}
              transition={{ duration: 0.4, delay: idx * 0.06 }}
              whileHover={{ y: -6 }}
              className={`group flex flex-col justify-between rounded-3xl border border-[#ebe0e0] ${res.accentBg} p-4 shadow-xs transition-shadow hover:border-[#d8c1c1] hover:shadow-md`}
            >
              <div>
                <div className="h-40 w-full overflow-hidden rounded-2xl border border-[#ebe0e0] bg-[#f5f3ff]">
                  <img
                    src={RESOURCE_IMAGES[idx % RESOURCE_IMAGES.length]}
                    alt={res.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>

                <div className="mt-4 px-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#2e1065]">
                    <span>{res.tag}</span>
                    <span className="text-[#786363]">·</span>
                    <span className="text-[#786363]">{res.readTime}</span>
                  </div>
                  <h3 className="mt-2.5 text-base font-bold text-[#3f0d12] leading-snug">
                    {res.title}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#534343]">
                    {res.excerpt}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="mt-5 px-1 inline-flex items-center gap-1.5 text-xs font-bold text-[#3f0d12] hover:text-[#2e1065] transition-colors"
              >
                <BookOpen className="h-3.5 w-3.5" />
                Read Article
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </button>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
