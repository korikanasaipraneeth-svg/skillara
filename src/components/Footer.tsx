import { Linkedin, Twitter, Globe, Mail, Phone } from 'lucide-react';
import type { CompanyPageId } from '../pages/CompanyPages';

const FOOTER_COLUMNS = [
  {
    title: "What's New",
    links: [
      { label: 'AI Career Matching', href: '#jobs' },
      { label: 'Curated Role Feeds', href: '#jobs' },
      { label: 'Salary Transparency', href: '#resources' },
      { label: 'Portfolio Showcase', href: '#resources' },
    ],
  },
  {
    title: 'Job Lifecycle',
    links: [
      { label: 'Browse Open Roles', href: '#jobs' },
      { label: 'Application Tracker', href: '#jobs' },
      { label: 'Interview Prep Guides', href: '#resources' },
      { label: 'Offer & Negotiation', href: '#resources' },
    ],
  },
  {
    title: 'Roles & Portals',
    links: [
      { label: 'Engineering & Tech', href: '#jobs' },
      { label: 'Product & Design', href: '#jobs' },
      { label: 'Data & AI Research', href: '#jobs' },
      { label: 'Growth & Marketing', href: '#jobs' },
      { label: 'Executive & Leadership', href: '#jobs' },
      { label: 'Remote & Hybrid', href: '#jobs' },
      { label: 'Internships & New Grad', href: '#jobs' },
      { label: 'Employer Portal', href: '#companies' },
    ],
  },
  {
    title: 'Trust & Safety',
    links: [
      { label: 'Verified Employers', href: '#companies' },
      { label: 'Transparent Hiring', href: '#about' },
      { label: 'Candidate Privacy', href: '#about' },
      { label: 'Data Protection', href: '#about' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About Skillora', href: '#about', pageId: 'about' as CompanyPageId },
      { label: 'Career Journal', href: '#resources', pageId: 'journal' as CompanyPageId },
      { label: 'Privacy & Terms', href: '#privacy', pageId: 'privacy' as CompanyPageId },
      { label: 'Support Desk', href: '#support', pageId: 'support' as CompanyPageId },
    ],
  },
];

interface FooterProps {
  onNavigatePage?: (page: CompanyPageId) => void;
}

export function Footer({ onNavigatePage }: FooterProps) {
  return (
    <footer className="overflow-hidden border-t border-[#ebe0e0] bg-[#fffbff]/90 pt-12 pb-2">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Follow Bar */}
        <div className="mb-10 flex flex-wrap items-center gap-4 text-xs">
          <span className="font-semibold text-[#3f0d12]">Follow Skillora:</span>
          <div className="flex flex-wrap items-center gap-4 text-[#534343]">
            <a href="#home" className="inline-flex items-center gap-1.5 hover:text-[#3f0d12] transition-colors">
              <Linkedin className="h-3.5 w-3.5" />
              <span>LinkedIn</span>
            </a>
            <a href="#home" className="inline-flex items-center gap-1.5 hover:text-[#3f0d12] transition-colors">
              <Twitter className="h-3.5 w-3.5" />
              <span>Twitter</span>
            </a>
            <a href="#home" className="inline-flex items-center gap-1.5 hover:text-[#3f0d12] transition-colors">
              <Globe className="h-3.5 w-3.5" />
              <span>Website</span>
            </a>
          </div>
        </div>

        {/* Multi-column Enterprise Layout */}
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-6">
          {/* Brand & Contact Column */}
          <div className="lg:col-span-1">
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="font-display text-3xl font-bold text-[#3f0d12]">Skillora</span>
              <span className="font-handwritten text-lg text-[#2e1065]">
                Dream. Apply. Grow.
              </span>
            </div>
            <p className="mt-3 text-xs italic leading-relaxed text-[#534343]">
              &ldquo;Skillora &mdash; Where ambition meets meaningful work.&rdquo;
            </p>

            <div className="mt-5 space-y-2.5 text-xs text-[#534343]">
              <a
                href="tel:+14158904321"
                className="flex items-center gap-2 hover:text-[#3f0d12] transition-colors"
              >
                <Phone className="h-3.5 w-3.5 shrink-0 text-[#2e1065]" />
                <span>+1 (415) 890-4321</span>
              </a>
              <a
                href="mailto:hello@skillora.careers"
                className="flex items-center gap-2 hover:text-[#3f0d12] transition-colors"
              >
                <Mail className="h-3.5 w-3.5 shrink-0 text-[#2e1065]" />
                <span>hello@skillora.careers</span>
              </a>
            </div>
          </div>

          {/* 5 Structured Navigation Columns */}
          {FOOTER_COLUMNS.map((column) => (
            <div key={column.title}>
              <h3 className="text-xs font-semibold text-[#3f0d12]">{column.title}</h3>
              <ul className="mt-4 space-y-2.5 text-xs text-[#534343]">
                {column.links.map((link) => {
                  const pageId = 'pageId' in link ? link.pageId : undefined;
                  return (
                    <li key={link.label}>
                      {pageId && onNavigatePage ? (
                        <button
                          type="button"
                          onClick={() => onNavigatePage(pageId)}
                          className="text-left hover:text-[#3f0d12] transition-colors"
                        >
                          {link.label}
                        </button>
                      ) : (
                        <a
                          href={link.href}
                          className="hover:text-[#3f0d12] transition-colors"
                        >
                          {link.label}
                        </a>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-2 border-t border-[#ebe0e0] pt-6 text-xs text-[#786363]">
          <p>&copy; {new Date().getFullYear()} Skillora Career Portal. All rights reserved.</p>
          <p>Crafted with care for job seekers &amp; teams.</p>
        </div>
      </div>

      {/* Oversized Editorial Footer Wordmark */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none mt-6 w-full overflow-hidden text-center"
      >
        <p className="font-sans uppercase text-[21vw] sm:text-[18vw] font-black leading-[0.82] tracking-tight bg-gradient-to-b from-[#3f0d12]/16 via-[#3f0d12]/6 to-transparent bg-clip-text text-transparent">
          SKILLORA
        </p>
      </div>
    </footer>
  );
}
