import { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Bookmark,
  Briefcase,
  Calendar,
  CheckCircle2,
  Code2,
  FileText,
  Flame,
  LayoutDashboard,
  Link2,
  MapPin,
  MessageSquare,
  Send,
  Settings,
  Sparkles,
  User,
} from 'lucide-react';
import { usePortal } from '../services/portalStore';
import { DashboardShell, EmptyState, NavItem, SectionCard, StatCard, StatusBadge } from '../components/dashboards/DashboardShell';
import { CodingSubmission, JobPosting, ResumeDoc } from '../types/dashboard';
import { ResumeBuilderModule } from '../components/dashboards/ResumeBuilderModule';
import { ConnectedProfilesView } from '../components/dashboards/ConnectedProfilesView';
import { CodingWorkspaceView } from '../components/dashboards/CodingWorkspaceView';
import { codingApi, type CodingStats } from '../services/codingApi';

export function CandidateDashboard({
  onLogout,
  onBackToLanding,
}: {
  onLogout: () => void;
  onBackToLanding: () => void;
}) {
  const {
    db,
    currentUser,
    updateCandidateProfile,
    saveResume,
    setDefaultResume,
    deleteResume,
    toggleSaveJob,
    applyToJob,
    withdrawApplication,
    sendMessage,
    markNotificationRead,
    markAllNotificationsRead,
    respondToOffer,
    updatePassword,
  } = usePortal();

  const [activePage, setActivePage] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('integration') ? 'connections' : 'dashboard';
  });
  const [globalSearch, setGlobalSearch] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const [liveCodingStats, setLiveCodingStats] = useState<CodingStats | null>(null);

  useEffect(() => {
    if (!currentUser) return;
    const fetchStats = () => {
      codingApi.getStats(currentUser.id).then((r) => setLiveCodingStats(r.stats)).catch(() => {});
    };
    fetchStats();
    const es = new EventSource('/api/coding/events');
    es.addEventListener('submission_update', fetchStats);
    return () => es.close();
  }, [currentUser]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  if (!currentUser) return null;

  const profile = db.candidateProfiles.find((p) => p.userId === currentUser.id);
  const myResumes = db.resumes.filter((r) => r.candidateId === currentUser.id);
  const myApplications = db.applications.filter((a) => a.candidateId === currentUser.id);
  const myInterviews = db.interviews.filter((i) => i.candidateId === currentUser.id);
  const myOffers = db.offers.filter((o) => o.candidateId === currentUser.id);
  const myThreads = db.threads.filter((t) => t.candidateId === currentUser.id);
  const myNotifications = db.notifications.filter((n) => n.userId === currentUser.id);
  const savedJobIds = db.savedJobs[currentUser.id] ?? [];
  const publishedJobs = db.jobs.filter((j) => j.status === 'published');

  const unreadNotifs = myNotifications.filter((n) => !n.read).length;
  const unreadMessages = myThreads.reduce((acc, t) => acc + t.unreadForCandidate, 0);

  const profileCompletion = useMemo(() => {
    if (!profile) return 0;
    const checks = [
      Boolean(profile.headline?.trim()),
      Boolean(profile.phone?.trim()),
      Boolean(profile.location?.trim()),
      Boolean(profile.dateOfBirth?.trim()),
      Boolean(profile.bio?.trim()),
      profile.skills.length > 0,
      profile.education.some((e) => Boolean(e.institution?.trim())),
      Boolean(profile.portfolioUrl?.trim() || profile.linkedinUrl?.trim() || profile.githubUrl?.trim()),
      profile.certifications.length > 0 || profile.achievements.length > 0,
      Boolean(profile.avatarUrl),
      Boolean(profile.bannerUrl),
      myResumes.length > 0,
    ];
    const completed = checks.filter(Boolean).length;
    return Math.round((completed / checks.length) * 100);
  }, [profile, myResumes.length]);

  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'resumes', label: 'Resume Builder', icon: FileText },
    { id: 'jobs', label: 'Jobs & Internships', icon: Briefcase },
    { id: 'applications', label: 'My Applications', icon: CheckCircle2, badge: myApplications.length },
    { id: 'coding', label: 'Coding & Assessments', icon: Code2 },
    { id: 'connections', label: 'Connected Profiles', icon: Link2 },
    { id: 'messages', label: 'Messages', icon: MessageSquare, badge: unreadMessages },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadNotifs },
    { id: 'settings', label: 'Settings & Preview', icon: Settings },
  ];

  return (
    <DashboardShell
      role="candidate"
      roleLabel="Candidate Workspace"
      userName={currentUser.name}
      userEmail={currentUser.email}
      navItems={navItems}
      activePage={activePage}
      onSelectPage={setActivePage}
      unreadNotifications={unreadNotifs}
      onLogout={onLogout}
      onBackToLanding={onBackToLanding}
      searchValue={globalSearch}
      onSearchChange={(val) => {
        setGlobalSearch(val);
        if (val.trim() && activePage !== 'jobs') setActivePage('jobs');
      }}
      searchPlaceholder="Search jobs, skills, companies..."
    >
      {toast && (
        <div className="mb-4 rounded-xl border border-[#A78BFA]/50 bg-[#F5F3FF] px-4 py-2.5 text-xs font-semibold text-[#2E1065] flex items-center justify-between">
          <span>{toast}</span>
          <button type="button" onClick={() => setToast(null)} className="text-[#3F0D12] font-bold">
            ×
          </button>
        </div>
      )}

      {activePage === 'dashboard' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-[#3F0D12]" style={{ fontFamily: "'Manrope', sans-serif" }}>
                Welcome back, {currentUser.name.split(' ')[0]}
              </h1>
              <p className="text-sm text-[#2E1065]/75 mt-0.5">
                Track your applications, coding streak, and curated opportunities.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActivePage('jobs')}
              className="rounded-xl bg-[#3F0D12] px-4 py-2 text-xs font-semibold text-[#FEF2F2] hover:bg-[#2E1065] transition"
            >
              Browse {publishedJobs.length} Open Roles
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard label="Profile Completion" value={`${profileCompletion}%`} hint="Keep profile updated" icon={User} accent="purple" />
            <StatCard label="Total Applications" value={myApplications.length} hint={`${myInterviews.length} upcoming interviews`} icon={Briefcase} accent="ruby" />
            <StatCard label="Saved Jobs" value={savedJobIds.length} hint="Ready to apply" icon={Bookmark} accent="coral" />
            <StatCard
              label="Coding Streak"
              value={`${liveCodingStats?.currentStreak ?? profile?.codingStreak ?? 0} days`}
              hint={`${liveCodingStats?.totalAcceptedProblems ?? profile?.codingSolved ?? 0} problems solved`}
              icon={Flame}
              accent="coral"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <SectionCard
              title="Recommended Jobs & Internships"
              subtitle="Approved opportunities matching your skills"
              className="lg:col-span-2"
              action={
                <button type="button" onClick={() => setActivePage('jobs')} className="text-xs font-semibold text-[#2E1065] hover:underline">
                  View all
                </button>
              }
            >
              <div className="space-y-3">
                {publishedJobs.slice(0, 3).map((job) => (
                  <div key={job.id} className="rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/40 p-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-[#3F0D12]">{job.title}</p>
                      <p className="text-xs text-[#2E1065]/75 mt-0.5">
                        {job.companyName} · {job.location} · {job.employmentType} · {job.salaryOrStipend}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActivePage('jobs')}
                      className="rounded-lg bg-[#F5F3FF] border border-[#A78BFA]/40 px-3 py-1.5 text-xs font-semibold text-[#2E1065] hover:bg-[#3F0D12] hover:text-[#FEF2F2] transition"
                    >
                      View Role
                    </button>
                  </div>
                ))}
              </div>
            </SectionCard>

            <SectionCard title="Upcoming Interviews" subtitle="Scheduled rounds">
              {myInterviews.length === 0 ? (
                <EmptyState title="No interviews yet" description="Shortlisted applications will appear here." />
              ) : (
                <div className="space-y-3">
                  {myInterviews.map((intv) => (
                    <div key={intv.id} className="rounded-xl border border-[#ebe0e0] bg-[#F5F3FF]/60 p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#3F0D12]">{intv.companyName}</span>
                        <StatusBadge status={intv.status} />
                      </div>
                      <p className="text-xs text-[#2E1065] font-medium mt-1">{intv.jobTitle}</p>
                      <p className="text-[11px] text-[#3F0D12]/70 mt-1 flex items-center gap-1">
                        <Calendar className="h-3 w-3 text-[#A78BFA]" />
                        {intv.scheduledDate} · {intv.scheduledTime}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </SectionCard>
          </div>

          {/* Synchronized 3D Analytics & Performance Overview */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <SectionCard
              title="3D Coding Momentum"
              subtitle="Live 7-day activity depth & streak velocity"
              action={
                <button
                  type="button"
                  onClick={() => setActivePage('coding')}
                  className="text-xs font-semibold text-[#2E1065] hover:underline"
                >
                  Open Workspace
                </button>
              }
            >
              {(() => {
                const streak = liveCodingStats?.currentStreak ?? 0;
                const bars = [
                  { day: 'Mon', val: streak > 0 ? 68 : 15 },
                  { day: 'Tue', val: streak > 0 ? 82 : 20 },
                  { day: 'Wed', val: streak > 0 ? 74 : 10 },
                  { day: 'Thu', val: streak > 0 ? 92 : 25 },
                  { day: 'Fri', val: streak > 0 ? 88 : 18 },
                  { day: 'Sat', val: streak > 0 ? 96 : 12 },
                  { day: 'Sun', val: streak > 0 ? 100 : 22 },
                ];
                return (
                  <div className="space-y-3">
                    <div className="h-36 flex items-end justify-between gap-2.5 pt-5 px-3 rounded-2xl bg-[#FEF7F7] border border-[#ebe0e0]">
                      {bars.map((b) => (
                        <div key={b.day} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                          <div className="relative w-full max-w-[22px]" style={{ height: `${b.val}%` }}>
                            <div className="absolute -top-1.5 left-0.5 -right-1 h-1.5 bg-[#F87171] skew-x-[-35deg] rounded-t-xs" />
                            <div className="absolute top-0 -right-1 bottom-0.5 w-1 bg-[#2E1065] skew-y-[-35deg] rounded-r-xs opacity-80" />
                            <div className="w-full h-full bg-gradient-to-b from-[#3F0D12] to-[#5B21B6] rounded-b-sm shadow-sm" />
                          </div>
                          <span className="text-[10px] font-bold text-[#2E1065]/75 pb-1">{b.day}</span>
                        </div>
                      ))}
                    </div>
                    <div className="flex items-center justify-between text-xs text-[#2E1065]/80">
                      <span>Active Streak: <strong className="text-[#3F0D12]">{streak} days</strong></span>
                      <span>Longest: <strong className="text-[#3F0D12]">{liveCodingStats?.longestStreak ?? 0}d</strong></span>
                    </div>
                  </div>
                );
              })()}
            </SectionCard>

            <SectionCard
              title="Rank & Career Readiness"
              subtitle="Synchronized with Coding & Profile"
              action={
                <button
                  type="button"
                  onClick={() => setActivePage('profile')}
                  className="text-xs font-semibold text-[#2E1065] hover:underline"
                >
                  View Profile
                </button>
              }
            >
              {(() => {
                const score = Math.max(
                  liveCodingStats?.totalAcceptedProblems ?? 0,
                  liveCodingStats?.currentStreak ?? 0
                );
                const pct = Math.min(100, Math.round((score / 300) * 100));
                const rank =
                  score >= 300 ? 'Master' : score >= 250 ? 'Heroic' : score >= 200 ? 'Elite' : score >= 150 ? 'Diamond' : score >= 100 ? 'Gold' : score >= 50 ? 'Silver' : score >= 25 ? 'Bronze' : 'Starter';
                return (
                  <div className="flex items-center gap-4 py-2">
                    <div className="relative w-24 h-24 shrink-0">
                      <svg viewBox="0 0 36 36" className="w-24 h-24 -rotate-90">
                        <circle cx="18" cy="18" r="15.5" fill="none" stroke="#ebe0e0" strokeWidth="3.5" />
                        <circle
                          cx="18"
                          cy="18"
                          r="15.5"
                          fill="none"
                          stroke="#3F0D12"
                          strokeWidth="3.5"
                          strokeDasharray={`${pct}, 100`}
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-sm font-bold text-[#3F0D12]">{pct}%</span>
                        <span className="text-[9px] font-semibold text-[#2E1065]/70">Mastery</span>
                      </div>
                    </div>
                    <div className="space-y-1.5 text-xs">
                      <p className="font-bold text-[#3F0D12] text-sm">{rank} Rank</p>
                      <p className="text-[#2E1065]/75">
                        Profile: <strong>{profileCompletion}%</strong> · Streak: <strong>{liveCodingStats?.currentStreak ?? 0}d</strong>
                      </p>
                      <p className="text-[11px] font-semibold text-[#2E1065]/80">
                        {score} / 300 toward Master
                      </p>
                    </div>
                  </div>
                );
              })()}
            </SectionCard>

            <SectionCard
              title="Application Pipeline"
              subtitle="Live status across your job search"
              action={
                <button
                  type="button"
                  onClick={() => setActivePage('applications')}
                  className="text-xs font-semibold text-[#2E1065] hover:underline"
                >
                  Details
                </button>
              }
            >
              <div className="space-y-2.5 text-xs">
                {[
                  { label: 'Applied Roles', val: myApplications.length, max: Math.max(5, myApplications.length), color: 'bg-[#3F0D12]' },
                  { label: 'Interviews Scheduled', val: myInterviews.length, max: Math.max(5, myApplications.length), color: 'bg-[#2E1065]' },
                  { label: 'Active Offers', val: myOffers.length, max: Math.max(5, myApplications.length), color: 'bg-emerald-600' },
                  { label: 'Saved Jobs', val: savedJobIds.length, max: Math.max(5, savedJobIds.length), color: 'bg-[#F87171]' },
                ].map((item) => (
                  <div key={item.label} className="space-y-1">
                    <div className="flex justify-between font-semibold text-[#3F0D12]">
                      <span>{item.label}</span>
                      <span>{item.val}</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#FEF7F7] border border-[#ebe0e0] overflow-hidden">
                      <div
                        className={`h-full rounded-full ${item.color}`}
                        style={{ width: `${Math.min(100, Math.round((item.val / item.max) * 100))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </SectionCard>
          </div>
        </div>
      )}

      {activePage === 'profile' && profile && (
        <CandidateProfilePage
          name={currentUser.name}
          email={currentUser.email}
          profile={profile}
          onSave={(updates) => {
            const res = updateCandidateProfile(updates);
            showToast(res.ok ? 'Profile saved and persisted.' : res.error || 'Error saving profile');
          }}
        />
      )}

      {activePage === 'resumes' && profile && (
        <ResumeBuilderModule
          fullName={currentUser.name}
          email={currentUser.email}
          profile={profile}
          profileCompletion={profileCompletion}
          resumes={myResumes}
          onSave={(doc) => {
            const res = saveResume(doc);
            if (!res.ok) showToast(res.error || 'Failed to save resume');
          }}
          onSetDefault={(id) => {
            setDefaultResume(id);
            showToast('Default resume updated.');
          }}
          onDelete={(id) => {
            deleteResume(id);
            showToast('Resume deleted.');
          }}
          onToast={showToast}
        />
      )}

      {activePage === 'jobs' && (
        <CandidateJobsPage
          jobs={publishedJobs}
          companies={db.companies}
          savedJobIds={savedJobIds}
          resumes={myResumes}
          appliedJobIds={myApplications.filter((a) => a.status !== 'Withdrawn').map((a) => a.jobId)}
          initialSearch={globalSearch}
          onToggleSave={toggleSaveJob}
          onApply={(jobId, resumeId, note) => {
            const res = applyToJob(jobId, resumeId, note);
            showToast(res.ok ? 'Application submitted!' : res.error || 'Could not apply');
          }}
        />
      )}

      {activePage === 'applications' && (
        <div className="space-y-6">
          {myOffers.length > 0 && (
            <SectionCard title="Pending & Active Offers" subtitle="Respond to official company offers">
              <div className="space-y-3">
                {myOffers.map((off) => (
                  <div key={off.id} className="rounded-xl border border-[#ebe0e0] bg-[#F5F3FF]/70 p-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-[#3F0D12]">{off.jobTitle} · {off.companyName}</p>
                      <p className="text-xs text-[#2E1065]">Compensation: {off.compensation} · Joining: {off.joiningDate}</p>
                    </div>
                    {off.status === 'Pending' ? (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            respondToOffer(off.id, 'Accepted');
                            showToast('Offer accepted! Congratulations!');
                          }}
                          className="rounded-lg bg-[#3F0D12] px-3 py-1.5 text-xs font-semibold text-[#FEF2F2]"
                        >
                          Accept Offer
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            respondToOffer(off.id, 'Declined');
                            showToast('Offer declined.');
                          }}
                          className="rounded-lg border border-[#F87171] px-3 py-1.5 text-xs font-semibold text-[#3F0D12]"
                        >
                          Decline
                        </button>
                      </div>
                    ) : (
                      <StatusBadge status={off.status} />
                    )}
                  </div>
                ))}
              </div>
            </SectionCard>
          )}

          <SectionCard title="My Applications" subtitle="Complete status history across all roles">
            {myApplications.length === 0 ? (
              <EmptyState
                title="No applications yet"
                description="Browse published jobs and submit your first application."
                action={
                  <button
                    type="button"
                    onClick={() => setActivePage('jobs')}
                    className="rounded-xl bg-[#3F0D12] px-4 py-2 text-xs font-semibold text-[#FEF2F2]"
                  >
                    Browse Jobs
                  </button>
                }
              />
            ) : (
              <div className="space-y-4">
                {myApplications.map((app) => (
                  <div key={app.id} className="rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/40 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-bold text-[#3F0D12]">{app.jobTitle}</h3>
                        <p className="text-xs text-[#2E1065]/75 mt-0.5">
                          {app.companyName} · Resume: {app.resumeTitle} · Applied {new Date(app.appliedAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusBadge status={app.status} />
                        {['Applied', 'Under Review'].includes(app.status) && (
                          <button
                            type="button"
                            onClick={() => {
                              withdrawApplication(app.id);
                              showToast('Application withdrawn.');
                            }}
                            className="text-xs font-semibold text-[#F87171] hover:underline"
                          >
                            Withdraw
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="mt-3 pt-3 border-t border-[#ebe0e0]/70 flex flex-wrap gap-2">
                      {app.history.map((h, idx) => (
                        <span key={idx} className="inline-flex items-center gap-1 rounded-lg bg-[#fffbff] border border-[#ebe0e0] px-2.5 py-1 text-[11px] text-[#2E1065]">
                          <span className="font-semibold">{h.status}</span>
                          <span className="text-[#3F0D12]/50">· {new Date(h.timestamp).toLocaleDateString()}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </div>
      )}

      {activePage === 'coding' && (
        <CodingWorkspaceView
          candidateId={currentUser.id}
          candidateName={currentUser.name}
          showToast={showToast}
        />
      )}

      {activePage === 'connections' && (
        <ConnectedProfilesView candidateId={currentUser.id} showToast={showToast} />
      )}

      {activePage === 'messages' && (
        <CandidateMessagesPage
          threads={myThreads}
          onSend={(threadId, text) => {
            const res = sendMessage(threadId, text);
            if (!res.ok) showToast(res.error || 'Failed to send');
          }}
        />
      )}

      {activePage === 'notifications' && (
        <SectionCard
          title="Notifications"
          subtitle="Application updates, interview reminders, and announcements"
          action={
            unreadNotifs > 0 && (
              <button
                type="button"
                onClick={markAllNotificationsRead}
                className="text-xs font-semibold text-[#2E1065] hover:underline"
              >
                Mark all as read
              </button>
            )
          }
        >
          {myNotifications.length === 0 ? (
            <EmptyState title="All caught up" description="You have no notifications right now." />
          ) : (
            <div className="space-y-2.5">
              {myNotifications.map((n) => (
                <div
                  key={n.id}
                  onClick={() => {
                    markNotificationRead(n.id);
                    setActivePage(n.linkPage);
                  }}
                  className={`cursor-pointer rounded-xl border p-3.5 transition ${
                    n.read ? 'border-[#ebe0e0] bg-[#fffbff]' : 'border-[#A78BFA]/60 bg-[#F5F3FF]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-[#3F0D12]">{n.title}</p>
                    <span className="text-[11px] text-[#2E1065]/60">{new Date(n.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p className="text-xs text-[#2E1065]/80 mt-1">{n.body}</p>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      )}

      {activePage === 'settings' && profile && (
        <CandidateSettingsPage
          name={currentUser.name}
          email={currentUser.email}
          profile={profile}
          onUpdatePrefs={(updates) => {
            updateCandidateProfile(updates);
            showToast('Preferences updated.');
          }}
          onUpdatePassword={(curr, next) => {
            const res = updatePassword(curr, next);
            showToast(res.ok ? 'Password updated.' : res.error || 'Failed');
          }}
        />
      )}
    </DashboardShell>
  );
}

function CandidateProfilePage({
  name,
  email,
  profile,
  onSave,
}: {
  name: string;
  email: string;
  profile: NonNullable<ReturnType<typeof usePortal>['db']['candidateProfiles'][0]>;
  onSave: (updates: Partial<typeof profile>) => void;
}) {
  const [headline, setHeadline] = useState(profile.headline);
  const [phone, setPhone] = useState(profile.phone);
  const [location, setLocation] = useState(profile.location);
  const [dateOfBirth, setDateOfBirth] = useState(profile.dateOfBirth || '2001-05-14');
  const [gender, setGender] = useState(profile.gender || 'Prefer not to say');
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl || '');
  const [bannerUrl, setBannerUrl] = useState(profile.bannerUrl || '');
  const [bio, setBio] = useState(profile.bio);
  const [skillsText, setSkillsText] = useState(profile.skills.join(', '));
  const [softSkillsText, setSoftSkillsText] = useState((profile.softSkills || []).join(', '));
  const [hobbiesText, setHobbiesText] = useState((profile.hobbies || []).join(', '));
  const [languagesText, setLanguagesText] = useState((profile.languages || []).join(', '));
  const [portfolioUrl, setPortfolioUrl] = useState(profile.portfolioUrl);
  const [linkedinUrl, setLinkedinUrl] = useState(profile.linkedinUrl);
  const [githubUrl, setGithubUrl] = useState(profile.githubUrl);
  const [education, setEducation] = useState(profile.education);
  const [certificationsText, setCertificationsText] = useState(profile.certifications.join(', '));
  const [achievementsText, setAchievementsText] = useState(profile.achievements.join(', '));
  const [preview, setPreview] = useState(false);

  const initials = name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const [codingStats, setCodingStats] = useState<CodingStats | null>(null);

  useEffect(() => {
    codingApi.getStats(profile.userId).then((r) => setCodingStats(r.stats)).catch(() => {});
  }, [profile.userId]);

  return (
    <div className="space-y-6">
      {/* Top Banner + Floating Header Card */}
      <div className="relative">
        <div className="relative h-44 sm:h-52 w-full overflow-hidden rounded-3xl bg-gradient-to-r from-[#3F0D12] via-[#2E1065] to-[#3F0D12] shadow-md flex items-center justify-between px-6 sm:px-10">
          {bannerUrl && (
            <img src={bannerUrl} alt="Profile Banner" className="absolute inset-0 h-full w-full object-cover" />
          )}
          <div
            className={`absolute inset-0 ${bannerUrl ? 'bg-[#3F0D12]/45' : 'opacity-20'}`}
            style={
              bannerUrl
                ? undefined
                : {
                    backgroundImage:
                      'radial-gradient(circle at 20% 35%, rgba(167,139,250,0.45) 0%, transparent 45%), radial-gradient(circle at 80% 65%, rgba(248,113,113,0.35) 0%, transparent 45%)',
                  }
            }
          />
          <div className="relative z-10 -mt-6">
            <p className="font-handwritten text-xl sm:text-2xl text-[#A78BFA]">
              Skillara · Dream. Apply. Grow.
            </p>
            <p className="text-sm sm:text-base font-semibold text-[#FEF2F2]/90 mt-0.5 max-w-xl truncate">
              {headline || 'Full-Stack Product Engineer'}
            </p>
          </div>
          <div className="relative z-10 flex items-center gap-2 -mt-6">
            <div className="hidden sm:flex items-center gap-2 rounded-full border border-white/20 bg-white/10 backdrop-blur-md px-3.5 py-1.5 text-xs font-semibold text-[#FEF2F2]">
              <Sparkles className="h-3.5 w-3.5 text-[#F87171]" />
              <span>Verified Career Profile</span>
            </div>
            <label className="cursor-pointer rounded-full border border-white/25 bg-white/15 hover:bg-white/25 backdrop-blur-md px-3.5 py-1.5 text-xs font-semibold text-[#FEF2F2] transition">
              Change Banner
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => {
                    const result = typeof reader.result === 'string' ? reader.result : '';
                    if (result) {
                      setBannerUrl(result);
                      onSave({ bannerUrl: result });
                    }
                  };
                  reader.readAsDataURL(file);
                }}
              />
            </label>
          </div>
        </div>
        <div className="relative z-20 mx-3 sm:mx-6 -mt-14 rounded-2xl border border-white/80 bg-[#fffbff]/95 backdrop-blur-md p-5 sm:p-6 shadow-[0_12px_32px_rgba(63,13,18,0.1)] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <label
              title="Click to upload profile photo"
              className="relative group cursor-pointer h-20 w-20 rounded-full bg-gradient-to-br from-[#F5F3FF] to-[#FEF2F2] border-4 border-[#fffbff] shadow-md flex items-center justify-center text-xl font-extrabold text-[#3F0D12] overflow-hidden shrink-0"
            >
              {avatarUrl ? (
                <img src={avatarUrl} alt={name} className="h-full w-full object-cover" />
              ) : (
                <span>{initials}</span>
              )}
              <span className="absolute inset-0 bg-[#3F0D12]/60 text-[#FEF2F2] text-[10px] font-semibold flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                Upload
              </span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => {
                    const result = typeof reader.result === 'string' ? reader.result : '';
                    if (result) {
                      setAvatarUrl(result);
                      onSave({ avatarUrl: result });
                    }
                  };
                  reader.readAsDataURL(file);
                }}
              />
            </label>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-extrabold text-[#3F0D12]" style={{ fontFamily: "'Manrope', sans-serif" }}>
                  {name}
                </h1>
                <span className="rounded-full bg-[#F5F3FF] border border-[#A78BFA]/40 px-2.5 py-0.5 text-[11px] font-bold text-[#2E1065]">
                  Candidate
                </span>
              </div>
              <p className="text-xs text-[#2E1065]/75 mt-0.5">
                Manage your Skillara identity, skills, and career preferences
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setPreview(!preview)}
            className="rounded-xl bg-[#3F0D12] px-4 py-2 text-xs font-semibold text-[#FEF2F2] hover:bg-[#2E1065] transition shadow-xs"
          >
            {preview ? 'Edit Profile' : 'Preview Profile'}
          </button>
        </div>
      </div>

      {/* Two-Column Enterprise Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Identity Summary Column */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl border border-[#ebe0e0] bg-[#fffbff] p-5 shadow-2xs space-y-4">
            <p className="text-[11px] font-bold tracking-wider uppercase text-[#2E1065]/60">
              Identity Summary
            </p>
            <div className="space-y-3.5">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-[#F5F3FF] flex items-center justify-center text-[#2E1065]">
                  <User className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase text-[#2E1065]/55">Role</p>
                  <p className="text-xs font-bold text-[#3F0D12]">Verified Candidate</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-[#F5F3FF] flex items-center justify-center text-[#2E1065]">
                  <MapPin className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase text-[#2E1065]/55">Location</p>
                  <p className="text-xs font-bold text-[#3F0D12]">{location || 'India'}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase text-[#2E1065]/55">Status</p>
                  <p className="text-xs font-bold text-emerald-700 flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" /> Active Account
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#A78BFA]/30 bg-[#F5F3FF]/70 p-4 space-y-1.5">
            <p className="text-xs font-bold text-[#2E1065]">Profile Sync Active</p>
            <p className="text-[11px] leading-relaxed text-[#2E1065]/75">
              Changes made to your profile are saved to your Skillara account and reflected in future applications.
            </p>
          </div>
        </div>

        {/* Right Personal Information & Career Details */}
        <div className="lg:col-span-8">
          {preview ? (
            <>
            <SectionCard title="Public Profile Preview" subtitle="How recruiters see your Skillara profile">
              <div className="space-y-5">
                <div>
                  <p className="text-base font-bold text-[#2E1065]">{headline}</p>
                  <p className="text-xs text-[#3F0D12]/80 leading-relaxed mt-1.5">{bio}</p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/40 p-3.5 text-xs">
                  <div>
                    <p className="text-[10px] font-bold uppercase text-[#2E1065]/60">Phone</p>
                    <p className="font-semibold text-[#3F0D12] mt-0.5">{phone || 'Not set'}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase text-[#2E1065]/60">Location</p>
                    <p className="font-semibold text-[#3F0D12] mt-0.5">{location || 'Not set'}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase text-[#2E1065]/60">Date of Birth</p>
                    <p className="font-semibold text-[#3F0D12] mt-0.5">{dateOfBirth || 'Not set'}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase text-[#2E1065]/60">Gender</p>
                    <p className="font-semibold text-[#3F0D12] mt-0.5">{gender}</p>
                  </div>
                </div>

                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wide text-[#2E1065]/70 mb-2">Skills</p>
                  <div className="flex flex-wrap gap-1.5">
                    {skillsText.split(',').map((s) => s.trim()).filter(Boolean).map((skill) => (
                      <span key={skill} className="rounded-full bg-[#F5F3FF] border border-[#A78BFA]/40 px-2.5 py-0.5 text-[11px] font-semibold text-[#2E1065]">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {education.length > 0 && (
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wide text-[#2E1065]/70 mb-2">Education & Schooling</p>
                    <div className="space-y-2">
                      {education.map((edu) => (
                        <div key={edu.id} className="rounded-xl border border-[#ebe0e0] bg-[#fffbff] p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div>
                            <p className="font-bold text-[#3F0D12]">{edu.institution || 'Institution'}</p>
                            <p className="text-[#2E1065]/75">{edu.degree} {edu.field ? `· ${edu.field}` : ''}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-[#2E1065]">{edu.startYear} – {edu.endYear}</p>
                            {edu.grade && <p className="text-[11px] text-[#3F0D12]/70">{edu.grade}</p>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wide text-[#2E1065]/70 mb-1.5">Certifications</p>
                    <ul className="space-y-1 text-xs text-[#3F0D12]/85">
                      {certificationsText.split(',').map((c) => c.trim()).filter(Boolean).map((c) => (
                        <li key={c}>• {c}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wide text-[#2E1065]/70 mb-1.5">Achievements</p>
                    <ul className="space-y-1 text-xs text-[#3F0D12]/85">
                      {achievementsText.split(',').map((a) => a.trim()).filter(Boolean).map((a) => (
                        <li key={a}>• {a}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 pt-2 border-t border-[#ebe0e0] text-xs font-semibold">
                  {portfolioUrl && (
                    <a href={portfolioUrl} target="_blank" rel="noreferrer" className="text-[#2E1065] hover:underline">
                      Portfolio ↗
                    </a>
                  )}
                  {linkedinUrl && (
                    <a href={linkedinUrl} target="_blank" rel="noreferrer" className="text-[#2E1065] hover:underline">
                      LinkedIn ↗
                    </a>
                  )}
                  {githubUrl && (
                    <a href={githubUrl} target="_blank" rel="noreferrer" className="text-[#2E1065] hover:underline">
                      GitHub ↗
                    </a>
                  )}
                </div>
              </div>
            </SectionCard>

            <SectionCard
              title="Coding Achievements & Streak"
              subtitle="Live verified coding streak and rank medals from Coding & Assessments"
            >
              {(() => {
                const score = Math.max(
                  codingStats?.totalAcceptedProblems ?? 0,
                  codingStats?.currentStreak ?? 0
                );
                const tiers = [
                  { name: 'Bronze', target: 25 },
                  { name: 'Silver', target: 50 },
                  { name: 'Gold', target: 100 },
                  { name: 'Diamond', target: 150 },
                  { name: 'Elite', target: 200 },
                  { name: 'Heroic', target: 250 },
                  { name: 'Master', target: 300 },
                ];
                const currentRank = [...tiers].reverse().find((t) => score >= t.target)?.name || 'Unranked';
                const unlocked = tiers.filter((t) => score >= t.target);
                return (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className="rounded-xl bg-[#FEF7F7] border border-[#ebe0e0] p-3">
                        <p className="text-lg font-bold text-[#3F0D12]">{codingStats?.currentStreak ?? 0}</p>
                        <p className="text-[11px] text-[#2E1065]/75">Current Streak (days)</p>
                      </div>
                      <div className="rounded-xl bg-[#FEF7F7] border border-[#ebe0e0] p-3">
                        <p className="text-lg font-bold text-[#3F0D12]">{codingStats?.longestStreak ?? 0}</p>
                        <p className="text-[11px] text-[#2E1065]/75">Longest Streak</p>
                      </div>
                      <div className="rounded-xl bg-[#FEF7F7] border border-[#ebe0e0] p-3">
                        <p className="text-lg font-bold text-[#3F0D12]">{codingStats?.totalActiveDays ?? 0}</p>
                        <p className="text-[11px] text-[#2E1065]/75">Active Days</p>
                      </div>
                      <div className="rounded-xl bg-[#3F0D12] text-white p-3">
                        <p className="text-sm font-bold">{currentRank} Rank</p>
                        <p className="text-[11px] text-white/75">{unlocked.length} / 7 Medals</p>
                      </div>
                    </div>
                    {unlocked.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {unlocked.map((t) => (
                          <span
                            key={t.name}
                            className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-800"
                          >
                            {t.name} ({t.target}+) ✓
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()}
            </SectionCard>
            </>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onSave({
                  headline,
                  phone,
                  location,
                  dateOfBirth,
                  gender,
                  bio,
                  portfolioUrl,
                  linkedinUrl,
                  githubUrl,
                  education,
                  skills: skillsText.split(',').map((s) => s.trim()).filter(Boolean),
                  softSkills: softSkillsText.split(',').map((s) => s.trim()).filter(Boolean),
                  hobbies: hobbiesText.split(',').map((s) => s.trim()).filter(Boolean),
                  languages: languagesText.split(',').map((s) => s.trim()).filter(Boolean),
                  certifications: certificationsText.split(',').map((s) => s.trim()).filter(Boolean),
                  achievements: achievementsText.split(',').map((s) => s.trim()).filter(Boolean),
                });
              }}
              className="space-y-5"
            >
              <SectionCard title="Personal Information" subtitle="Core identity and contact details">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-[11px] font-bold uppercase tracking-wide text-[#2E1065]/70 mb-1">
                      Email Address
                    </label>
                    <div className="flex items-center justify-between rounded-xl border border-[#ebe0e0] bg-[#F5F3FF]/50 px-3 py-2 text-xs text-[#2E1065]/80">
                      <span>{email}</span>
                      <span className="rounded-md bg-[#fffbff] border border-[#ebe0e0] px-2 py-0.5 text-[10px] font-bold text-[#2E1065]/70">
                        LOCKED
                      </span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wide text-[#2E1065]/70 mb-1">Phone</label>
                    <input value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/40 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wide text-[#2E1065]/70 mb-1">Location</label>
                    <input value={location} onChange={(e) => setLocation(e.target.value)} className="w-full rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/40 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wide text-[#2E1065]/70 mb-1">Date of Birth</label>
                    <input type="date" value={dateOfBirth} onChange={(e) => setDateOfBirth(e.target.value)} className="w-full rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/40 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wide text-[#2E1065]/70 mb-1">Gender</label>
                    <select value={gender} onChange={(e) => setGender(e.target.value)} className="w-full rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/40 px-3 py-2 text-sm">
                      <option value="Prefer not to say">Prefer not to say</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Non-binary">Non-binary</option>
                    </select>
                  </div>
                </div>
              </SectionCard>

              <SectionCard
                title="Education & Schooling"
                subtitle="Degrees, higher secondary, and years of study"
                action={
                  <button
                    type="button"
                    onClick={() =>
                      setEducation([
                        ...education,
                        { id: `edu_${Date.now()}`, institution: '', degree: '', field: '', startYear: '2020', endYear: '2024', grade: '' },
                      ])
                    }
                    className="rounded-lg border border-[#ebe0e0] bg-[#F5F3FF] px-2.5 py-1 text-[11px] font-semibold text-[#2E1065]"
                  >
                    + Add Education
                  </button>
                }
              >
                <div className="space-y-3">
                  {education.map((edu, idx) => (
                    <div key={edu.id} className="rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/40 p-3.5 grid grid-cols-1 md:grid-cols-6 gap-2.5">
                      <input
                        value={edu.institution}
                        onChange={(e) => setEducation(education.map((item, i) => (i === idx ? { ...item, institution: e.target.value } : item)))}
                        placeholder="School / University"
                        className="md:col-span-3 rounded-lg border border-[#ebe0e0] bg-[#fffbff] px-2.5 py-1.5 text-xs"
                      />
                      <input
                        value={edu.degree}
                        onChange={(e) => setEducation(education.map((item, i) => (i === idx ? { ...item, degree: e.target.value } : item)))}
                        placeholder="Degree / Class (e.g. B.Tech / 12th)"
                        className="md:col-span-3 rounded-lg border border-[#ebe0e0] bg-[#fffbff] px-2.5 py-1.5 text-xs"
                      />
                      <input
                        value={edu.field}
                        onChange={(e) => setEducation(education.map((item, i) => (i === idx ? { ...item, field: e.target.value } : item)))}
                        placeholder="Stream / Specialization"
                        className="md:col-span-2 rounded-lg border border-[#ebe0e0] bg-[#fffbff] px-2.5 py-1.5 text-xs"
                      />
                      <input
                        value={edu.startYear}
                        onChange={(e) => setEducation(education.map((item, i) => (i === idx ? { ...item, startYear: e.target.value } : item)))}
                        placeholder="Start Year"
                        className="rounded-lg border border-[#ebe0e0] bg-[#fffbff] px-2.5 py-1.5 text-xs"
                      />
                      <input
                        value={edu.endYear}
                        onChange={(e) => setEducation(education.map((item, i) => (i === idx ? { ...item, endYear: e.target.value } : item)))}
                        placeholder="End Year"
                        className="rounded-lg border border-[#ebe0e0] bg-[#fffbff] px-2.5 py-1.5 text-xs"
                      />
                      <input
                        value={edu.grade || ''}
                        onChange={(e) => setEducation(education.map((item, i) => (i === idx ? { ...item, grade: e.target.value } : item)))}
                        placeholder="CGPA / %"
                        className="rounded-lg border border-[#ebe0e0] bg-[#fffbff] px-2.5 py-1.5 text-xs"
                      />
                    </div>
                  ))}
                </div>
              </SectionCard>

              <SectionCard title="Career & Metadata" subtitle="Headline, skills, portfolio, and bio">
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wide text-[#2E1065]/70 mb-1">Professional Headline</label>
                    <input value={headline} onChange={(e) => setHeadline(e.target.value)} className="w-full rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/40 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wide text-[#2E1065]/70 mb-1">Technical Skills (comma-separated)</label>
                    <input value={skillsText} onChange={(e) => setSkillsText(e.target.value)} className="w-full rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/40 px-3 py-2 text-sm" />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wide text-[#2E1065]/70 mb-1">Soft Skills</label>
                      <input value={softSkillsText} onChange={(e) => setSoftSkillsText(e.target.value)} placeholder="Leadership, Communication..." className="w-full rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/40 px-3 py-2 text-sm" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wide text-[#2E1065]/70 mb-1">Hobbies & Interests</label>
                      <input value={hobbiesText} onChange={(e) => setHobbiesText(e.target.value)} placeholder="Reading, Chess, Photography..." className="w-full rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/40 px-3 py-2 text-sm" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wide text-[#2E1065]/70 mb-1">Languages Known</label>
                      <input value={languagesText} onChange={(e) => setLanguagesText(e.target.value)} placeholder="English, Hindi, Telugu..." className="w-full rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/40 px-3 py-2 text-sm" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wide text-[#2E1065]/70 mb-1">Portfolio URL</label>
                    <input value={portfolioUrl} onChange={(e) => setPortfolioUrl(e.target.value)} className="w-full rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/40 px-3 py-2 text-sm" />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wide text-[#2E1065]/70 mb-1">LinkedIn URL</label>
                      <input value={linkedinUrl} onChange={(e) => setLinkedinUrl(e.target.value)} placeholder="https://linkedin.com/in/..." className="w-full rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/40 px-3 py-2 text-sm" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wide text-[#2E1065]/70 mb-1">GitHub URL</label>
                      <input value={githubUrl} onChange={(e) => setGithubUrl(e.target.value)} placeholder="https://github.com/..." className="w-full rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/40 px-3 py-2 text-sm" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wide text-[#2E1065]/70 mb-1">Certifications (comma-separated)</label>
                    <input value={certificationsText} onChange={(e) => setCertificationsText(e.target.value)} className="w-full rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/40 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wide text-[#2E1065]/70 mb-1">Achievements (comma-separated)</label>
                    <input value={achievementsText} onChange={(e) => setAchievementsText(e.target.value)} className="w-full rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/40 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wide text-[#2E1065]/70 mb-1">Bio</label>
                    <textarea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} className="w-full rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/40 px-3 py-2 text-sm" />
                  </div>
                  <div className="flex justify-end">
                    <button type="submit" className="rounded-xl bg-[#3F0D12] px-5 py-2 text-xs font-semibold text-[#FEF2F2] hover:bg-[#2E1065] transition">
                      Save Profile
                    </button>
                  </div>
                </div>
              </SectionCard>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

function CandidateJobsPage({
  jobs,
  companies,
  savedJobIds: _savedJobIds,
  resumes,
  appliedJobIds,
  initialSearch,
  onToggleSave: _onToggleSave,
  onApply,
}: {
  jobs: JobPosting[];
  companies: ReturnType<typeof usePortal>['db']['companies'];
  savedJobIds: string[];
  resumes: ResumeDoc[];
  appliedJobIds: string[];
  initialSearch: string;
  onToggleSave: (id: string) => void;
  onApply: (jobId: string, resumeId: string, note: string) => void;
}) {
  const [query, setQuery] = useState(initialSearch);
  const [typeFilter, setTypeFilter] = useState('All');
  const [viewingJob, setViewingJob] = useState<JobPosting | null>(null);
  const [applyingJob, setApplyingJob] = useState<JobPosting | null>(null);
  const selectedResumeId = resumes.find((r) => r.isDefault)?.id || resumes[0]?.id || '';
  const [availability, setAvailability] = useState('Immediate / 15 days');
  const [expectedComp, setExpectedComp] = useState('');
  const [coverNote, setCoverNote] = useState('');
  const [uploadedPdfName, setUploadedPdfName] = useState('');
  const [pdfError, setPdfError] = useState<string | null>(null);

  const filtered = jobs.filter((j) => {
    const q = query.trim().toLowerCase();
    const matchesQ = !q || j.title.toLowerCase().includes(q) || j.companyName.toLowerCase().includes(q) || j.skills.some((s) => s.toLowerCase().includes(q));
    const matchesType = typeFilter === 'All' || j.employmentType === typeFilter;
    return matchesQ && matchesType;
  });

  if (viewingJob) {
    const company = companies.find((c) => c.id === viewingJob.companyId);
    const isApplied = appliedJobIds.includes(viewingJob.id);

    return (
      <div className="space-y-6">
        <button
          type="button"
          onClick={() => setViewingJob(null)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2E1065] hover:text-[#3F0D12]"
        >
          ← Back to Jobs & Internships
        </button>

        <SectionCard
          title={viewingJob.title}
          subtitle={`${viewingJob.companyName} · ${viewingJob.location} (${viewingJob.workMode}) · ${viewingJob.employmentType}`}
          action={<span className="rounded-full bg-[#F5F3FF] px-3 py-1 text-xs font-bold text-[#2E1065]">{viewingJob.salaryOrStipend}</span>}
        >
          <div className="space-y-5 text-xs">
            {company && (
              <div className="rounded-xl border border-[#ebe0e0] bg-[#F5F3FF]/60 p-4 space-y-1.5">
                <p className="text-[11px] font-bold uppercase tracking-wide text-[#2E1065]/70">About {company.name}</p>
                <p className="text-[#3F0D12]/85 leading-relaxed">{company.description}</p>
                <p className="text-[#2E1065]/75">
                  Industry: <span className="font-semibold">{company.industry}</span> · Size: <span className="font-semibold">{company.size}</span>
                  {company.website && (
                    <> · <a href={company.website} target="_blank" rel="noreferrer" className="underline">Website ↗</a></>
                  )}
                </p>
              </div>
            )}

            <div>
              <p className="text-[11px] font-bold uppercase tracking-wide text-[#2E1065]/70 mb-1">Role Description</p>
              <p className="text-[#3F0D12]/85 leading-relaxed">{viewingJob.description}</p>
            </div>

            {viewingJob.responsibilities.length > 0 && (
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wide text-[#2E1065]/70 mb-1">Responsibilities</p>
                <ul className="space-y-1 text-[#3F0D12]/85">
                  {viewingJob.responsibilities.map((r, i) => <li key={i}>• {r}</li>)}
                </ul>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/40 p-3.5">
              <div>
                <p className="text-[10px] font-bold uppercase text-[#2E1065]/60">Experience</p>
                <p className="font-semibold text-[#3F0D12] mt-0.5">{viewingJob.experience}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase text-[#2E1065]/60">Eligibility</p>
                <p className="font-semibold text-[#3F0D12] mt-0.5">{viewingJob.eligibility}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase text-[#2E1065]/60">Deadline</p>
                <p className="font-semibold text-[#3F0D12] mt-0.5">{viewingJob.deadline}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {viewingJob.skills.map((s) => (
                <span key={s} className="rounded-full bg-[#F5F3FF] px-2.5 py-0.5 text-[11px] font-medium text-[#2E1065]">{s}</span>
              ))}
            </div>

            <div className="pt-3 border-t border-[#ebe0e0] flex justify-end gap-2">
              {isApplied ? (
                <StatusBadge status="Applied" />
              ) : (
                <button
                  type="button"
                  onClick={() => setApplyingJob(viewingJob)}
                  className="rounded-xl bg-[#3F0D12] px-5 py-2.5 text-xs font-semibold text-[#FEF2F2] hover:bg-[#2E1065] transition"
                >
                  Apply Now
                </button>
              )}
            </div>
          </div>
        </SectionCard>

        {applyingJob && (
          <div className="fixed inset-0 z-50 bg-[#3F0D12]/40 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="w-full max-w-lg rounded-2xl border border-[#ebe0e0] bg-[#fffbff] p-6 space-y-4">
              <h3 className="text-lg font-extrabold text-[#3F0D12]">Apply to {applyingJob.title}</h3>
              <p className="text-xs text-[#2E1065]">{applyingJob.companyName}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#3F0D12] mb-1">Availability / Notice Period</label>
                  <input value={availability} onChange={(e) => setAvailability(e.target.value)} className="w-full rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/40 px-3 py-2 text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3F0D12] mb-1">Expected Salary / Stipend</label>
                  <input value={expectedComp} onChange={(e) => setExpectedComp(e.target.value)} placeholder="e.g. ₹24L / yr" className="w-full rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/40 px-3 py-2 text-xs" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3F0D12] mb-1">
                  Upload Resume (PDF only, max 2 MB) *
                </label>
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={(e) => {
                    setPdfError(null);
                    const file = e.target.files?.[0];
                    if (!file) return;
                    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
                      setPdfError('Only PDF format is allowed.');
                      setUploadedPdfName('');
                      return;
                    }
                    if (file.size > 2 * 1024 * 1024) {
                      setPdfError('File size must be below 2 MB.');
                      setUploadedPdfName('');
                      return;
                    }
                    setUploadedPdfName(file.name);
                  }}
                  className="w-full rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/40 px-3 py-2 text-xs"
                />
                {uploadedPdfName && <p className="text-[11px] text-emerald-700 font-semibold mt-1">Attached: {uploadedPdfName}</p>}
                {pdfError && <p className="text-[11px] text-[#F87171] font-semibold mt-1">{pdfError}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3F0D12] mb-1">Cover Note</label>
                <textarea
                  rows={3}
                  value={coverNote}
                  onChange={(e) => setCoverNote(e.target.value)}
                  placeholder="Briefly share why you're a great fit..."
                  className="w-full rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/40 px-3 py-2 text-xs"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setApplyingJob(null)} className="rounded-xl border border-[#ebe0e0] px-4 py-2 text-xs font-semibold">
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!uploadedPdfName) {
                      setPdfError('Please upload your resume in PDF format (below 2 MB).');
                      return;
                    }
                    const fullNote = `Availability: ${availability}${expectedComp ? ` | Expected: ${expectedComp}` : ''} | PDF: ${uploadedPdfName}${coverNote ? ` | ${coverNote}` : ''}`;
                    onApply(applyingJob.id, selectedResumeId, fullNote);
                    setApplyingJob(null);
                    setViewingJob(null);
                    setCoverNote('');
                    setUploadedPdfName('');
                  }}
                  className="rounded-xl bg-[#3F0D12] px-4 py-2 text-xs font-semibold text-[#FEF2F2]"
                >
                  Submit Application
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <SectionCard title="Jobs & Internships" subtitle="Only admin-approved and published roles appear here">
        <div className="flex flex-wrap gap-3 mb-4">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title, company, or skill..."
            className="flex-1 min-w-[200px] rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/40 px-3 py-2 text-sm"
          />
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/40 px-3 py-2 text-sm"
          >
            <option value="All">All Types</option>
            <option value="Full-time">Full-time</option>
            <option value="Internship">Internship</option>
            <option value="Contract">Contract</option>
          </select>
        </div>

        <div className="space-y-3">
          {filtered.map((job) => {
            const comp = companies.find((c) => c.id === job.companyId);
            const isVerified = comp?.verificationStatus === 'verified';
            return (
              <div key={job.id} className="rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/40 p-4 flex flex-wrap items-start justify-between gap-4 hover:border-[#A78BFA]/60 hover:bg-[#fffbff] transition">
                <div className="flex items-start gap-3.5 flex-1 min-w-[240px]">
                  <div className="h-12 w-12 rounded-xl border border-[#ebe0e0] bg-[#F5F3FF] flex items-center justify-center overflow-hidden shrink-0 text-xs font-extrabold text-[#3F0D12]">
                    {comp?.logoUrl ? (
                      <img src={comp.logoUrl} alt={job.companyName} className="h-full w-full object-cover" />
                    ) : (
                      job.companyName.slice(0, 2).toUpperCase()
                    )}
                  </div>
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold text-[#3F0D12]">{job.title}</h3>
                      <span className="rounded-full border border-[#ebe0e0] bg-[#fffbff] px-2.5 py-0.5 text-[10px] font-bold text-[#2E1065]">
                        {job.employmentType}
                      </span>
                    </div>
                    <p className="text-xs text-[#2E1065]/80 flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-[#3F0D12] inline-flex items-center gap-1">
                        {job.companyName}
                        {isVerified && (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                            <CheckCircle2 className="h-2.5 w-2.5" /> Verified
                          </span>
                        )}
                      </span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3 text-[#A78BFA]" /> {job.location} ({job.workMode})</span>
                      <span>·</span>
                      <span>{job.salaryOrStipend}</span>
                      <span>·</span>
                      <span>{job.experience}</span>
                    </p>
                    {job.description && (
                      <p className="text-xs text-[#3F0D12]/70 line-clamp-1">{job.description}</p>
                    )}
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      {job.skills.map((s) => (
                        <span key={s} className="rounded-full bg-[#F5F3FF] px-2.5 py-0.5 text-[11px] font-medium text-[#2E1065]">
                          {s}
                        </span>
                      ))}
                      <span className="ml-auto text-[11px] text-[#2E1065]/60">
                        {job.vacancies} {job.vacancies === 1 ? 'opening' : 'openings'} · Deadline {job.deadline}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setViewingJob(job)}
                    className="rounded-xl bg-[#3F0D12] px-4 py-1.5 text-xs font-semibold text-[#FEF2F2] hover:bg-[#2E1065] transition"
                  >
                    View
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </SectionCard>
    </div>
  );
}

export function CandidateCodingPage({
  assessments,
  submissions,
  onSubmit,
}: {
  assessments: ReturnType<typeof usePortal>['db']['assessments'];
  submissions: CodingSubmission[];
  onSubmit: (asmId: string, lang: CodingSubmission['language'], code: string) => void;
}) {
  const [selected, setSelected] = useState(assessments[0]);
  const [language, setLanguage] = useState<CodingSubmission['language']>('TypeScript');
  const [code, setCode] = useState(assessments[0]?.starterCode || '');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <SectionCard title="Assessments & Challenges" subtitle="Problem of the Day & skill tracks">
        <div className="space-y-2.5">
          {assessments.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => {
                setSelected(a);
                setCode(a.starterCode);
              }}
              className={`w-full text-left rounded-xl border p-3 transition ${
                selected?.id === a.id ? 'border-[#3F0D12] bg-[#F5F3FF]' : 'border-[#ebe0e0] bg-[#fffbff]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#3F0D12]">{a.title}</span>
                {a.isProblemOfTheDay && <Sparkles className="h-3.5 w-3.5 text-[#F87171]" />}
              </div>
              <p className="text-[11px] text-[#2E1065]/70 mt-1">{a.category} · {a.difficulty} · {a.durationMinutes}m</p>
            </button>
          ))}
        </div>
      </SectionCard>

      <SectionCard title={selected?.title || 'Code Editor'} subtitle={selected?.prompt} className="lg:col-span-2">
        {selected && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <select value={language} onChange={(e) => setLanguage(e.target.value as CodingSubmission['language'])} className="rounded-xl border border-[#ebe0e0] px-3 py-1.5 text-xs font-semibold">
                <option value="TypeScript">TypeScript</option>
                <option value="Python">Python</option>
                <option value="Java">Java</option>
                <option value="C++">C++</option>
              </select>
              <button
                type="button"
                onClick={() => onSubmit(selected.id, language, code)}
                className="rounded-xl bg-[#3F0D12] px-4 py-1.5 text-xs font-semibold text-[#FEF2F2]"
              >
                Run & Submit
              </button>
            </div>
            <textarea
              rows={8}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-full rounded-xl border border-[#ebe0e0] bg-[#2E1065] text-[#FEF2F2] font-mono text-xs p-3"
            />
            {submissions.length > 0 && (
              <div className="pt-2">
                <p className="text-xs font-bold text-[#3F0D12] mb-2">Recent Submissions</p>
                <div className="space-y-1.5">
                  {submissions.slice(0, 3).map((s) => (
                    <div key={s.id} className="flex items-center justify-between rounded-lg bg-[#F5F3FF]/60 px-3 py-2 text-xs">
                      <span>{s.assessmentTitle} ({s.language})</span>
                      <StatusBadge status={s.status} />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </SectionCard>
    </div>
  );
}

function CandidateMessagesPage({
  threads,
  onSend,
}: {
  threads: ReturnType<typeof usePortal>['db']['threads'];
  onSend: (threadId: string, text: string) => void;
}) {
  const [activeId, setActiveId] = useState(threads[0]?.id || '');
  const [text, setText] = useState('');
  const activeThread = threads.find((t) => t.id === activeId) || threads[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <SectionCard title="Recruiter Conversations" subtitle="Direct company messages">
        {threads.length === 0 ? (
          <EmptyState title="No messages" description="Recruiter conversations will appear here." />
        ) : (
          <div className="space-y-2">
            {threads.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveId(t.id)}
                className={`w-full text-left rounded-xl border p-3 ${
                  activeThread?.id === t.id ? 'border-[#3F0D12] bg-[#F5F3FF]' : 'border-[#ebe0e0]'
                }`}
              >
                <p className="text-xs font-bold text-[#3F0D12]">{t.companyName}</p>
                <p className="text-[11px] text-[#2E1065]/70 truncate">{t.jobTitle}</p>
              </button>
            ))}
          </div>
        )}
      </SectionCard>

      <SectionCard title={activeThread?.companyName || 'Conversation'} subtitle={activeThread?.jobTitle} className="lg:col-span-2">
        {activeThread ? (
          <div className="space-y-4">
            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {activeThread.messages.map((m) => (
                <div key={m.id} className={`rounded-xl p-3 text-xs ${m.senderRole === 'candidate' ? 'bg-[#3F0D12] text-[#FEF2F2] ml-8' : 'bg-[#F5F3FF] text-[#3F0D12] mr-8'}`}>
                  <p className="font-bold text-[11px] opacity-80">{m.senderName}</p>
                  <p className="mt-1">{m.text}</p>
                </div>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!text.trim()) return;
                onSend(activeThread.id, text);
                setText('');
              }}
              className="flex gap-2"
            >
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Write a reply..."
                className="flex-1 rounded-xl border border-[#ebe0e0] px-3 py-2 text-xs"
              />
              <button type="submit" className="rounded-xl bg-[#3F0D12] px-4 py-2 text-xs font-semibold text-[#FEF2F2] inline-flex items-center gap-1">
                <Send className="h-3.5 w-3.5" /> Send
              </button>
            </form>
          </div>
        ) : (
          <EmptyState title="Select a thread" description="Choose a conversation to view messages." />
        )}
      </SectionCard>
    </div>
  );
}

function CandidateSettingsPage({
  name,
  email,
  profile,
  onUpdatePrefs,
  onUpdatePassword,
}: {
  name: string;
  email: string;
  profile: NonNullable<ReturnType<typeof usePortal>['db']['candidateProfiles'][0]>;
  onUpdatePrefs: (updates: Partial<typeof profile>) => void;
  onUpdatePassword: (curr: string, next: string) => void;
}) {
  const [currPwd, setCurrPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <SectionCard title="Privacy & Visibility" subtitle="Control who can view your profile">
        <div className="space-y-3">
          <p className="text-xs text-[#2E1065]/80">Account: <span className="font-semibold text-[#3F0D12]">{name} ({email})</span></p>
          <select
            value={profile.visibility}
            onChange={(e) => onUpdatePrefs({ visibility: e.target.value as typeof profile.visibility })}
            className="w-full rounded-xl border border-[#ebe0e0] px-3 py-2 text-sm"
          >
            <option value="public">Public (Visible to everyone)</option>
            <option value="recruiters">Recruiters Only</option>
            <option value="private">Private (Hidden from search)</option>
          </select>
        </div>
      </SectionCard>

      <SectionCard title="Security & Password" subtitle="Update your account password">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onUpdatePassword(currPwd, newPwd);
            setCurrPwd('');
            setNewPwd('');
          }}
          className="space-y-3"
        >
          <input type="password" value={currPwd} onChange={(e) => setCurrPwd(e.target.value)} placeholder="Current password" className="w-full rounded-xl border border-[#ebe0e0] px-3 py-2 text-sm" />
          <input type="password" value={newPwd} onChange={(e) => setNewPwd(e.target.value)} placeholder="New password (min 8 chars)" className="w-full rounded-xl border border-[#ebe0e0] px-3 py-2 text-sm" />
          <button type="submit" className="rounded-xl bg-[#3F0D12] px-4 py-2 text-xs font-semibold text-[#FEF2F2]">
            Update Password
          </button>
        </form>
      </SectionCard>
    </div>
  );
}
