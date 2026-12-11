import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { CompaniesStrip } from './components/CompaniesStrip';
import { JobsSection } from './components/JobsSection';
import { ResourcesSection } from './components/ResourcesSection';
import { TestimonialsAndCTASection } from './components/TestimonialsAndCTASection';
import { Footer } from './components/Footer';
import { CompanyPages, type CompanyPageId } from './pages/CompanyPages';
import { JobDetailModal } from './components/Modals';
import { AuthPage } from './pages/AuthPage';
import { JOBS_DATA, JobItem } from './data/portalData';
import { PortalProvider, usePortal } from './services/portalStore';
import { CandidateDashboard } from './pages/CandidateDashboard';
import { CompanyDashboard } from './pages/CompanyDashboard';
import { AdminDashboard } from './pages/AdminDashboard';

function AppContent() {
  const { currentUser, logout } = usePortal();
  const [searchQuery, setSearchQuery] = useState('');
  const [locationQuery, setLocationQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [savedJobIds, setSavedJobIds] = useState<string[]>([]);
  const [selectedJob, setSelectedJob] = useState<JobItem | null>(null);
  const [authMode, setAuthMode] = useState<'signin' | 'signup' | null>(null);
  const [activeCompanyPage, setActiveCompanyPage] = useState<CompanyPageId | null>(null);
  const [showDashboard, setShowDashboard] = useState<boolean>(() => Boolean(localStorage.getItem('anusri_session_v1')));

  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [authMode, activeCompanyPage]);

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const loc = locationQuery.trim().toLowerCase();

    return JOBS_DATA.filter((job) => {
      const matchesCategory =
        selectedCategory === 'All' || job.category === selectedCategory;

      const matchesQuery =
        !q ||
        job.title.toLowerCase().includes(q) ||
        job.company.toLowerCase().includes(q) ||
        job.tags.some((t) => t.toLowerCase().includes(q));

      const matchesLocation =
        !loc ||
        job.location.toLowerCase().includes(loc) ||
        job.type.toLowerCase().includes(loc);

      return matchesCategory && matchesQuery && matchesLocation;
    });
  }, [searchQuery, locationQuery, selectedCategory]);

  const handleJumpToSearch = () => {
    searchInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => searchInputRef.current?.focus(), 350);
  };

  const handleSearchSubmit = () => {
    const jobsEl = document.getElementById('jobs');
    jobsEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleToggleSave = (id: string) => {
    setSavedJobIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setLocationQuery('');
    setSelectedCategory('All');
  };

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    Boolean(locationQuery.trim()) ||
    selectedCategory !== 'All';

  if (currentUser && showDashboard) {
    const handleLogout = () => {
      logout();
      setShowDashboard(false);
    };
    const handleBackToLanding = () => setShowDashboard(false);

    if (currentUser.role === 'candidate') {
      return <CandidateDashboard onLogout={handleLogout} onBackToLanding={handleBackToLanding} />;
    }
    if (currentUser.role === 'company') {
      return <CompanyDashboard onLogout={handleLogout} onBackToLanding={handleBackToLanding} />;
    }
    return <AdminDashboard onLogout={handleLogout} onBackToLanding={handleBackToLanding} />;
  }

  if (activeCompanyPage) {
    return (
      <CompanyPages
        page={activeCompanyPage}
        onBack={() => setActiveCompanyPage(null)}
        onNavigate={(page) => setActiveCompanyPage(page)}
      />
    );
  }

  return (
    <AnimatePresence mode="wait">
      {authMode ? (
        <motion.div
          key="auth-page"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        >
          <AuthPage
            mode={authMode}
            onClose={() => setAuthMode(null)}
            onSwitchMode={(mode) => setAuthMode(mode)}
            onAuthSuccess={() => {
              setAuthMode(null);
              setShowDashboard(true);
            }}
          />
        </motion.div>
      ) : (
        <motion.div
          key="landing-page"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="Skillora-bg-canvas min-h-screen flex flex-col"
        >
          <Navbar
            onOpenAuth={(mode) => setAuthMode(mode)}
            onJumpToSearch={handleJumpToSearch}
            onNavigatePage={(page) => setActiveCompanyPage(page)}
          />

          <main className="flex-1">
            <HeroSection
              searchQuery={searchQuery}
              locationQuery={locationQuery}
              onSearchQueryChange={setSearchQuery}
              onLocationQueryChange={setLocationQuery}
              onSearchSubmit={handleSearchSubmit}
              searchInputRef={searchInputRef}
            />

            <CompaniesStrip />

            <JobsSection
              jobs={filteredJobs}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              savedJobIds={savedJobIds}
              onToggleSave={handleToggleSave}
              onSelectJob={(job) => setSelectedJob(job)}
              onOpenAuth={(mode) => setAuthMode(mode)}
              onResetFilters={handleResetFilters}
              hasActiveFilters={hasActiveFilters}
            />

            <ResourcesSection onOpenAuth={(mode) => setAuthMode(mode)} />

            <TestimonialsAndCTASection
              onOpenAuth={(mode) => setAuthMode(mode)}
              onJumpToJobs={handleSearchSubmit}
            />
          </main>

          <Footer onNavigatePage={(page) => setActiveCompanyPage(page)} />

          <JobDetailModal
            job={selectedJob}
            onClose={() => setSelectedJob(null)}
            onOpenAuth={(mode) => setAuthMode(mode)}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function App() {
  return (
    <PortalProvider>
      <AppContent />
    </PortalProvider>
  );
}

export default App;
