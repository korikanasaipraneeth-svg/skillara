import { useState } from 'react';
import { Menu, Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import type { CompanyPageId } from '../pages/CompanyPages';

interface NavbarProps {
  onOpenAuth: (mode: 'signin' | 'signup') => void;
  onJumpToSearch: () => void;
  onNavigatePage?: (page: CompanyPageId) => void;
}

const NAV_LINKS: { label: string; href: string; pageId?: CompanyPageId }[] = [
  { label: 'Home', href: '#home' },
  { label: 'Find Jobs', href: '#jobs' },
  { label: 'Companies', href: '#companies' },
  { label: 'Career Resources', href: '#resources' },
  { label: 'About', href: '#about', pageId: 'about' },
];

export function Navbar({ onOpenAuth, onJumpToSearch, onNavigatePage }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#ebe0e0] bg-[#fef2f2]/95 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <a
          href="#home"
          className="flex items-baseline gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3f0d12] rounded-lg"
        >
          <span className="font-display text-3xl sm:text-4xl font-bold text-[#3f0d12] leading-none">
            Skillora
          </span>
          <span className="hidden sm:inline font-handwritten text-xl font-medium text-[#2e1065] tracking-wide">
            Dream. Apply. Grow.
          </span>
        </a>

        {/* Desktop Navigation */}
        <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-7">
          {NAV_LINKS.map((link) =>
            link.pageId && onNavigatePage ? (
              <button
                key={link.label}
                type="button"
                onClick={() => onNavigatePage(link.pageId!)}
                className="text-sm font-semibold text-[#534343] transition-colors hover:text-[#3f0d12] focus:outline-none focus-visible:underline"
              >
                {link.label}
              </button>
            ) : (
              <a
                key={link.label}
                href={link.href}
                className="text-sm font-semibold text-[#534343] transition-colors hover:text-[#3f0d12] focus:outline-none focus-visible:underline"
              >
                {link.label}
              </a>
            )
          )}
        </nav>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-3">
          <button
            type="button"
            onClick={onJumpToSearch}
            aria-label="Jump to job search"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#ebe0e0] bg-[#fffbff] text-[#3f0d12] transition hover:border-[#d8c1c1] hover:bg-[#f5f3ff] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3f0d12]"
          >
            <Search className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onOpenAuth('signin')}
            className="rounded-full border border-[#d8c1c1] bg-[#fffbff] px-5 py-2.5 text-sm font-semibold text-[#3f0d12] transition hover:bg-[#f5f3ff] active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3f0d12]"
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => onOpenAuth('signup')}
            className="rounded-full bg-[#3f0d12] px-6 py-2.5 text-sm font-semibold text-[#fef2f2] shadow-sm transition hover:bg-[#59151c] active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3f0d12] focus-visible:ring-offset-2"
          >
            Get Started
          </button>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#ebe0e0] bg-[#fffbff] text-[#3f0d12] lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-[#ebe0e0] bg-[#fffbff] lg:hidden"
          >
            <div className="flex flex-col gap-3 px-6 py-5">
              {NAV_LINKS.map((link) =>
                link.pageId && onNavigatePage ? (
                  <button
                    key={link.label}
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onNavigatePage(link.pageId!);
                    }}
                    className="py-1.5 text-left text-base font-semibold text-[#3f0d12]"
                  >
                    {link.label}
                  </button>
                ) : (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="py-1.5 text-base font-semibold text-[#3f0d12]"
                  >
                    {link.label}
                  </a>
                )
              )}
              <div className="mt-3 flex flex-col gap-2.5 border-t border-[#ebe0e0] pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenAuth('signin');
                  }}
                  className="w-full rounded-full border border-[#d8c1c1] bg-[#fffbff] py-2.5 text-sm font-semibold text-[#3f0d12]"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenAuth('signup');
                  }}
                  className="w-full rounded-full bg-[#3f0d12] py-2.5 text-sm font-semibold text-[#fef2f2]"
                >
                  Get Started
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
