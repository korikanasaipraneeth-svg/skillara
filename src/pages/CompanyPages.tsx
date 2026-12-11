import { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  FileText,
  Headphones,
  HeartHandshake,
  Mail,
  MapPin,
  Phone,
  Send,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';

export type CompanyPageId = 'about' | 'journal' | 'privacy' | 'support';

interface CompanyPagesProps {
  page: CompanyPageId;
  onBack: () => void;
  onNavigate: (page: CompanyPageId) => void;
}

const PAGE_TABS: { id: CompanyPageId; label: string }[] = [
  { id: 'about', label: 'About Skillora' },
  { id: 'journal', label: 'Career Journal' },
  { id: 'privacy', label: 'Privacy & Terms' },
  { id: 'support', label: 'Support Desk' },
];

export function CompanyPages({ page, onBack, onNavigate }: CompanyPagesProps) {
  return (
    <div className="min-h-screen bg-[#fffbff] text-[#3f0d12]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#ebe0e0] bg-[#fffbff]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-full border border-[#ebe0e0] bg-white px-4 py-2 text-xs font-semibold text-[#3f0d12] transition hover:border-[#3f0d12]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Home</span>
          </button>

          <nav aria-label="Company Pages" className="flex flex-wrap items-center gap-2">
            {PAGE_TABS.map((tab) => {
              const active = tab.id === page;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onNavigate(tab.id)}
                  className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                    active
                      ? 'bg-[#3f0d12] text-white'
                      : 'text-[#534343] hover:bg-[#f6eeee] hover:text-[#3f0d12]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        {page === 'about' && <AboutSkilloraPage onNavigate={onNavigate} />}
        {page === 'journal' && <CareerJournalPage />}
        {page === 'privacy' && <PrivacyTermsPage />}
        {page === 'support' && <SupportDeskPage />}
      </main>
    </div>
  );
}

function AboutSkilloraPage({ onNavigate }: { onNavigate: (page: CompanyPageId) => void }) {
  return (
    <div className="space-y-12">
      <section className="rounded-3xl border border-[#ebe0e0] bg-gradient-to-br from-[#fffbff] via-[#faf4f4] to-[#f3effa] p-8 sm:p-12">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ebe0e0] bg-white px-3 py-1 text-xs font-medium text-[#2e1065]">
          <Sparkles className="h-3.5 w-3.5" />
          About Skillora
        </span>
        <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-[#3f0d12] sm:text-5xl">
          Where ambition meets meaningful work.
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#534343]">
          Skillora is a curated career journal and modern job portal built for clarity, craft, and
          human-first hiring. We connect thoughtful professionals with transparent teams—eliminating
          noise, ghost listings, and opaque compensation.
        </p>
      </section>

      <section className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        {[
          {
            icon: Users,
            title: 'Verified Employers',
            desc: 'Every company on Skillora is vetted for active hiring intent, clear role scope, and respectful candidate timelines.',
          },
          {
            icon: HeartHandshake,
            title: 'Salary & Scope Clarity',
            desc: 'We champion upfront compensation bands, realistic expectations, and direct hiring-team visibility.',
          },
          {
            icon: BookOpen,
            title: 'Editorial Career Craft',
            desc: 'Beyond job listings, our Career Journal equips candidates with practical interview, portfolio, and negotiation guides.',
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-2xl border border-[#ebe0e0] bg-white p-6 shadow-sm"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#faf4f4] text-[#3f0d12]">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-lg font-semibold text-[#3f0d12]">{item.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#534343]">{item.desc}</p>
            </div>
          );
        })}
      </section>

      <section className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-[#ebe0e0] bg-[#faf4f4]/60 p-8 sm:flex-row sm:items-center">
        <div>
          <h3 className="font-display text-2xl font-bold text-[#3f0d12]">
            Have questions about partnering or hiring?
          </h3>
          <p className="mt-1 text-sm text-[#534343]">
            Our Support Desk is ready to help candidates and employers alike.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('support')}
          className="rounded-full bg-[#3f0d12] px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-[#2e1065]"
        >
          Contact Support Desk
        </button>
      </section>
    </div>
  );
}

function CareerJournalPage() {
  const articles = [
    {
      category: 'Interview Craft',
      readTime: '6 min read',
      title: 'How to Structure System Design & Portfolio Walkthroughs That Stand Out',
      excerpt:
        'A practical framework for presenting trade-offs, constraints, and measurable outcomes without overwhelming your interviewer.',
    },
    {
      category: 'Compensation',
      readTime: '5 min read',
      title: 'Navigating Offer Negotiations with Clarity and Confidence',
      excerpt:
        'Learn how to evaluate total compensation—base, equity, growth trajectory, and flexibility—using real market benchmarks.',
    },
    {
      category: 'Career Growth',
      readTime: '7 min read',
      title: 'Transitioning from Individual Contributor to Technical Lead',
      excerpt:
        'Key mindset shifts, communication habits, and how to multiply your team’s impact in your first 90 days.',
    },
    {
      category: 'Remote Work',
      readTime: '4 min read',
      title: 'Async-First Habits for High-Trust Distributed Teams',
      excerpt:
        'Documentation, crisp status updates, and boundary-setting practices that keep remote teams aligned and energized.',
    },
  ];

  return (
    <div className="space-y-10">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ebe0e0] bg-[#faf4f4] px-3 py-1 text-xs font-medium text-[#3f0d12]">
          <BookOpen className="h-3.5 w-3.5" />
          Career Journal
        </span>
        <h1 className="mt-4 font-display text-4xl font-bold text-[#3f0d12]">
          Field notes for thoughtful career growth.
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#534343]">
          Curated essays, playbooks, and hiring insights written with engineering leaders,
          designers, and recruiters.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {articles.map((article) => (
          <article
            key={article.title}
            className="flex flex-col justify-between rounded-2xl border border-[#ebe0e0] bg-white p-6 transition hover:border-[#3f0d12]/40"
          >
            <div>
              <div className="flex items-center justify-between text-xs text-[#786363]">
                <span className="font-semibold text-[#2e1065]">{article.category}</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {article.readTime}
                </span>
              </div>
              <h2 className="mt-3 font-display text-xl font-bold text-[#3f0d12]">
                {article.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#534343]">{article.excerpt}</p>
            </div>
            <div className="mt-5 pt-4 border-t border-[#ebe0e0] text-xs font-semibold text-[#3f0d12]">
              Included in Skillora Editorial
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

function PrivacyTermsPage() {
  return (
    <div className="space-y-10">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ebe0e0] bg-[#faf4f4] px-3 py-1 text-xs font-medium text-[#3f0d12]">
          <ShieldCheck className="h-3.5 w-3.5" />
          Privacy &amp; Terms
        </span>
        <h1 className="mt-4 font-display text-4xl font-bold text-[#3f0d12]">
          Transparent data practices &amp; platform terms.
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#534343]">
          Effective Date: December 2026. We respect your privacy and never sell candidate profiles
          or personal contact details to third-party brokers.
        </p>
      </div>

      <div className="space-y-6">
        {[
          {
            icon: ShieldCheck,
            title: '1. Candidate Data & Privacy',
            body: 'Information you provide—such as your name, email, resume, and saved roles—is used strictly to power your job search and applications. You can export or delete your profile data at any time.',
          },
          {
            icon: FileText,
            title: '2. Employer Verification & Terms of Use',
            body: 'Employers posting on Skillora agree to provide accurate role descriptions, legitimate compensation ranges, and timely candidate communication. Spam, misleading listings, and automated scraping are prohibited.',
          },
          {
            icon: CheckCircle2,
            title: '3. Security & Cookies',
            body: 'We use essential session storage and encrypted transport to keep your account secure. We do not run intrusive cross-site advertising trackers.',
          },
        ].map((section) => {
          const Icon = section.icon;
          return (
            <section
              key={section.title}
              className="rounded-2xl border border-[#ebe0e0] bg-white p-6 sm:p-8"
            >
              <div className="flex items-center gap-3">
                <Icon className="h-5 w-5 text-[#2e1065]" />
                <h2 className="text-lg font-semibold text-[#3f0d12]">{section.title}</h2>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#534343]">{section.body}</p>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function SupportDeskPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Candidate Support');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
  };

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-5">
      <div className="space-y-6 lg:col-span-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ebe0e0] bg-[#faf4f4] px-3 py-1 text-xs font-medium text-[#3f0d12]">
          <Headphones className="h-3.5 w-3.5" />
          Support Desk
        </span>
        <h1 className="font-display text-4xl font-bold text-[#3f0d12]">
          We&apos;re here to help.
        </h1>
        <p className="text-sm leading-relaxed text-[#534343]">
          Reach out for help with applications, employer verification, account access, or
          partnership inquiries.
        </p>

        <div className="space-y-4 rounded-2xl border border-[#ebe0e0] bg-white p-6 text-xs text-[#534343]">
          <div className="flex items-center gap-3">
            <Phone className="h-4 w-4 text-[#2e1065]" />
            <span>+1 (415) 890-4321 (Mon–Fri, 9am–6pm)</span>
          </div>
          <div className="flex items-center gap-3">
            <Mail className="h-4 w-4 text-[#2e1065]" />
            <span>hello@skillora.careers</span>
          </div>
          <div className="flex items-center gap-3">
            <MapPin className="h-4 w-4 text-[#2e1065]" />
            <span>San Francisco, CA &amp; Remote</span>
          </div>
        </div>
      </div>

      <div className="lg:col-span-3">
        <div className="rounded-3xl border border-[#ebe0e0] bg-white p-6 sm:p-8">
          {submitted ? (
            <div className="py-10 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-[#2e1065]" />
              <h2 className="mt-4 font-display text-2xl font-bold text-[#3f0d12]">
                Request Received
              </h2>
              <p className="mt-2 text-sm text-[#534343]">
                Thank you, {name}. Our Support Desk will reply to {email} within 1 business day.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setName('');
                  setEmail('');
                  setMessage('');
                }}
                className="mt-6 rounded-full border border-[#ebe0e0] px-5 py-2 text-xs font-semibold text-[#3f0d12] hover:border-[#3f0d12]"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="font-display text-2xl font-bold text-[#3f0d12]">
                Submit a Support Request
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#3f0d12]">Full Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Morgan"
                    className="mt-1.5 w-full rounded-xl border border-[#ebe0e0] bg-[#fffbff] px-3.5 py-2.5 text-sm text-[#3f0d12] outline-none focus:border-[#3f0d12]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3f0d12]">Email Address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex@example.com"
                    className="mt-1.5 w-full rounded-xl border border-[#ebe0e0] bg-[#fffbff] px-3.5 py-2.5 text-sm text-[#3f0d12] outline-none focus:border-[#3f0d12]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#3f0d12]">Topic</label>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#ebe0e0] bg-[#fffbff] px-3.5 py-2.5 text-sm text-[#3f0d12] outline-none focus:border-[#3f0d12]"
                >
                  <option>Candidate Support</option>
                  <option>Employer &amp; Job Posting</option>
                  <option>Privacy &amp; Data Request</option>
                  <option>Technical Issue</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#3f0d12]">Message</label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us how we can help..."
                  className="mt-1.5 w-full rounded-xl border border-[#ebe0e0] bg-[#fffbff] px-3.5 py-2.5 text-sm text-[#3f0d12] outline-none focus:border-[#3f0d12]"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-full bg-[#3f0d12] px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-[#2e1065]"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Send Message</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
