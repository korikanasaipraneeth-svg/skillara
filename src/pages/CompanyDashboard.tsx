import { useState } from 'react';
import {
  BarChart3,
  Bell,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  CreditCard,
  Globe,
  Layers,
  LayoutDashboard,
  Lock,
  MapPin,
  MessageSquare,
  Plus,
  Send,
  ShieldCheck,
  Upload,
  Users,
  UserCheck,
} from 'lucide-react';
import { usePortal } from '../services/portalStore';
import { DashboardShell, EmptyState, NavItem, SectionCard, StatusBadge } from '../components/dashboards/DashboardShell';
import { CompanySubRole, InterviewRecord, JobPosting } from '../types/dashboard';

export function CompanyDashboard({
  onLogout,
  onBackToLanding,
}: {
  onLogout: () => void;
  onBackToLanding: () => void;
}) {
  const {
    db,
    currentUser,
    updateCompanyProfile,
    createOrUpdateJob,
    changeJobStatus,
    updateApplicationStatus,
    scheduleInterview,
    submitInterviewFeedback,
    createOffer,
    inviteCompanyMember,
    updateCompanyMemberRole,
    sendMessage,
    startOrGetThread,
    markNotificationRead,
    markAllNotificationsRead,
  } = usePortal();

  const [activePage, setActivePage] = useState('dashboard');
  const [toast, setToast] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  if (!currentUser || !currentUser.companyId) return null;

  const company = db.companies.find((c) => c.id === currentUser.companyId);
  const myJobs = db.jobs.filter((j) => j.companyId === currentUser.companyId);
  const myApps = db.applications.filter((a) => a.companyId === currentUser.companyId);
  const myInterviews = db.interviews.filter((i) => i.companyId === currentUser.companyId);
  const myOffers = db.offers.filter((o) => o.companyId === currentUser.companyId);
  const myTeam = db.companyMembers.filter((m) => m.companyId === currentUser.companyId);
  const myThreads = db.threads.filter((t) => t.companyId === currentUser.companyId);
  const myNotifications = db.notifications.filter((n) => n.userId === currentUser.id);
  const myPayments = db.payments.filter((p) => p.companyId === currentUser.companyId);
  const currentPlan = db.plans.find((p) => p.id === company?.subscriptionPlanId) || db.plans[0];

  const unreadNotifs = myNotifications.filter((n) => !n.read).length;
  const unreadMsgs = myThreads.reduce((acc, t) => acc + t.unreadForCompany, 0);

  const activeJobsCount = myJobs.filter((j) => j.status === 'published' && j.employmentType !== 'Internship').length;
  const activeInternshipsCount = myJobs.filter((j) => j.status === 'published' && j.employmentType === 'Internship').length;
  const awaitingReviewCount = myApps.filter((a) => a.status === 'Applied' || a.status === 'Under Review').length;
  const shortlistedCount = myApps.filter((a) => a.status === 'Shortlisted').length;
  const hiredCount = myApps.filter((a) => a.status === 'Hired' || a.status === 'Selected').length;

  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'profile', label: 'Company Profile', icon: Building2 },
    { id: 'jobs', label: 'Jobs & Internships', icon: Briefcase, badge: myJobs.length },
    { id: 'applicants', label: 'Applicants', icon: UserCheck, badge: awaitingReviewCount },
    { id: 'interviews', label: 'Interviews & Hiring', icon: Calendar, badge: myInterviews.length },
    { id: 'messages', label: 'Messages', icon: MessageSquare, badge: unreadMsgs },
    { id: 'team', label: 'Team Management', icon: Users },
    { id: 'analytics', label: 'Reports & Analytics', icon: BarChart3 },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadNotifs },
    { id: 'billing', label: 'Settings & Billing', icon: CreditCard },
  ];

  return (
    <DashboardShell
      role="company"
      roleLabel={`${company?.name || 'Company'} · ${currentUser.companySubRole || 'Owner'}`}
      userName={currentUser.name}
      userEmail={currentUser.email}
      navItems={navItems}
      activePage={activePage}
      onSelectPage={setActivePage}
      unreadNotifications={unreadNotifs}
      onLogout={onLogout}
      onBackToLanding={onBackToLanding}
    >
      {toast && (
        <div className="mb-4 rounded-xl border border-[#A78BFA]/50 bg-[#F5F3FF] px-4 py-2.5 text-xs font-semibold text-[#2E1065] flex items-center justify-between">
          <span>{toast}</span>
          <button type="button" onClick={() => setToast(null)} className="font-bold">×</button>
        </div>
      )}

      {activePage === 'dashboard' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                {company?.name || 'Company'} Overview
              </h1>
              <p className="text-sm text-slate-500 mt-0.5">
                Verification: <span className="font-semibold text-emerald-600 capitalize">{company?.verificationStatus}</span> · Plan:{' '}
                <span className="font-semibold text-slate-700">{currentPlan.name}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActivePage('jobs')}
              className="rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Post New Role
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm p-5 flex items-center gap-4">
              <div className="h-11 w-11 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center shrink-0">
                <Briefcase className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">Active Roles</p>
                <p className="text-2xl font-bold text-slate-900">{activeJobsCount + activeInternshipsCount}</p>
                <p className="text-[11px] text-slate-500">{activeJobsCount} jobs · {activeInternshipsCount} internships</p>
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm p-5 flex items-center gap-4">
              <div className="h-11 w-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <UserCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">Total Applications</p>
                <p className="text-2xl font-bold text-slate-900">{myApps.length}</p>
                <p className="text-[11px] text-slate-500">{awaitingReviewCount} awaiting review</p>
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm p-5 flex items-center gap-4">
              <div className="h-11 w-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <Calendar className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">Interviews</p>
                <p className="text-2xl font-bold text-slate-900">{myInterviews.length}</p>
                <p className="text-[11px] text-slate-500">
                  {myInterviews.filter((i) => i.status === 'Scheduled').length} scheduled
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm p-5 flex items-center gap-4">
              <div className="h-11 w-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">Offers & Hired</p>
                <p className="text-2xl font-bold text-slate-900">{myOffers.length + hiredCount}</p>
                <p className="text-[11px] text-slate-500">{myOffers.length} offers issued</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Recent Applications</h3>
                  <p className="text-xs text-slate-500">Latest candidates across your roles</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActivePage('applicants')}
                  className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                >
                  View All →
                </button>
              </div>
              {myApps.length === 0 ? (
                <EmptyState title="No applications yet" description="Published jobs will receive candidate applications here." />
              ) : (
                <div className="space-y-2.5">
                  {myApps.slice(0, 5).map((a) => (
                    <div
                      key={a.id}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/40 p-3.5 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-9 w-9 rounded-full bg-blue-50 text-[#2563EB] font-bold text-xs flex items-center justify-center shrink-0">
                          {a.candidateName
                            .split(' ')
                            .map((n) => n[0])
                            .join('')
                            .slice(0, 2)
                            .toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 truncate">{a.candidateName}</p>
                          <p className="text-[11px] text-slate-500 truncate">{a.jobTitle}</p>
                        </div>
                      </div>
                      <StatusBadge status={a.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-6 space-y-6">
              <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Subscription Usage</h3>
                    <p className="text-xs text-slate-500">{currentPlan.name} Plan</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActivePage('billing')}
                    className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                  >
                    Manage Plan →
                  </button>
                </div>
                <div className="space-y-4 text-xs">
                  <div className="space-y-1.5">
                    <div className="flex justify-between">
                      <span className="font-semibold text-slate-700">Active Job Slots</span>
                      <span className="font-bold text-slate-900">
                        {myJobs.filter((j) => j.status === 'published').length} / {currentPlan.jobLimit}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#2563EB]"
                        style={{
                          width: `${Math.min(
                            100,
                            Math.round((myJobs.filter((j) => j.status === 'published').length / Math.max(1, currentPlan.jobLimit)) * 100)
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex justify-between">
                      <span className="font-semibold text-slate-700">Team Members</span>
                      <span className="font-bold text-slate-900">
                        {myTeam.length} / {currentPlan.teamLimit}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-indigo-500"
                        style={{
                          width: `${Math.min(
                            100,
                            Math.round((myTeam.length / Math.max(1, currentPlan.teamLimit)) * 100)
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Upcoming Interviews</h3>
                    <p className="text-xs text-slate-500">Synchronized with Interviews & Hiring</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActivePage('interviews')}
                    className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                  >
                    View All →
                  </button>
                </div>
                {myInterviews.length === 0 ? (
                  <p className="text-xs text-slate-500">No interviews scheduled yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {myInterviews.slice(0, 3).map((i) => (
                      <div
                        key={i.id}
                        className="rounded-xl border border-slate-200/80 bg-slate-50/40 p-3 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 truncate">
                            {i.candidateName} · {i.interviewType}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">
                            {i.scheduledDate} at {i.scheduledTime}
                          </p>
                        </div>
                        <StatusBadge status={i.status} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {activePage === 'profile' && company && (
        <CompanyProfilePage
          company={company}
          onSave={(updates) => {
            const res = updateCompanyProfile(updates);
            showToast(res.ok ? 'Company profile updated.' : res.error || 'Failed');
          }}
        />
      )}

      {activePage === 'jobs' && (
        <CompanyJobsPage
          jobs={myJobs}
          onCreate={(job) => {
            const res = createOrUpdateJob(job);
            showToast(res.ok ? 'Job saved.' : res.error || 'Failed');
          }}
          onChangeStatus={(jobId, status) => {
            const res = changeJobStatus(jobId, status);
            showToast(res.ok ? `Job status updated to ${status.replace('_', ' ')}.` : res.error || 'Failed');
          }}
        />
      )}

      {activePage === 'applicants' && (
        <CompanyApplicantsPage
          applications={myApps}
          onUpdateStatus={(appId, status, note) => {
            const res = updateApplicationStatus(appId, status, note);
            showToast(res.ok ? `Candidate marked ${status}.` : res.error || 'Failed');
          }}
          onScheduleInterview={(payload) => {
            const res = scheduleInterview(payload);
            showToast(res.ok ? 'Interview scheduled & candidate notified.' : res.error || 'Failed');
          }}
          onMessageCandidate={(candId, jobTitle) => {
            const res = startOrGetThread(candId, currentUser.companyId!, jobTitle);
            if (res.ok) setActivePage('messages');
          }}
          teamMembers={myTeam}
        />
      )}

      {activePage === 'interviews' && (
        <CompanyInterviewsPage
          interviews={myInterviews}
          applications={myApps}
          onFeedback={(intId, fb) => {
            const res = submitInterviewFeedback(intId, fb);
            showToast(res.ok ? 'Interview feedback recorded.' : res.error || 'Failed');
          }}
          onCreateOffer={(appId, comp, joinDate) => {
            const res = createOffer(appId, comp, joinDate);
            showToast(res.ok ? 'Offer sent to candidate!' : res.error || 'Failed');
          }}
        />
      )}

      {activePage === 'messages' && (
        <CompanyMessagesPage
          threads={myThreads}
          onSend={(threadId, text) => {
            const res = sendMessage(threadId, text);
            if (!res.ok) showToast(res.error || 'Failed');
          }}
        />
      )}

      {activePage === 'team' && (
        <CompanyTeamPage
          members={myTeam}
          canManage={currentUser.companySubRole === 'Owner'}
          onInvite={(name, email, role) => {
            const res = inviteCompanyMember(name, email, role);
            showToast(res.ok ? 'Team member invited.' : res.error || 'Failed');
          }}
          onUpdateRole={(id, role, status) => {
            const res = updateCompanyMemberRole(id, role, status);
            showToast(res.ok ? 'Member updated.' : res.error || 'Failed');
          }}
        />
      )}

      {activePage === 'analytics' && (
        <div className="space-y-6">
          {/* Top KPI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm p-5 flex items-center gap-4">
              <div className="h-11 w-11 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center shrink-0">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">Total Applications</p>
                <p className="text-2xl font-bold text-slate-900">{myApps.length}</p>
              </div>
            </div>
            <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm p-5 flex items-center gap-4">
              <div className="h-11 w-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">Shortlist Rate</p>
                <p className="text-2xl font-bold text-slate-900">
                  {myApps.length
                    ? Math.min(100, Math.round(((shortlistedCount + myInterviews.length + hiredCount) / myApps.length) * 100))
                    : 0}
                  %
                </p>
              </div>
            </div>
            <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm p-5 flex items-center gap-4">
              <div className="h-11 w-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <Calendar className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">Interviews</p>
                <p className="text-2xl font-bold text-slate-900">{myInterviews.length}</p>
              </div>
            </div>
            <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm p-5 flex items-center gap-4">
              <div className="h-11 w-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <BarChart3 className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">Offers Issued</p>
                <p className="text-2xl font-bold text-slate-900">{myOffers.length}</p>
              </div>
            </div>
          </div>

          {/* Two-Column Analytics Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm p-6 sm:p-7">
              <h3 className="text-lg font-bold text-slate-900">Hiring Funnel Breakdown</h3>
              <p className="text-sm text-slate-500 mt-0.5 mb-6">
                Conversion across each stage of your recruitment pipeline
              </p>
              <div className="space-y-4">
                {[
                  { label: 'Applications Received', count: myApps.length, color: 'bg-[#2563EB]' },
                  { label: 'Shortlisted Candidates', count: shortlistedCount, color: 'bg-emerald-500' },
                  { label: 'Interviews Scheduled', count: myInterviews.length, color: 'bg-indigo-500' },
                  { label: 'Offers Extended', count: myOffers.length, color: 'bg-amber-500' },
                ].map((stage) => {
                  const maxVal = Math.max(myApps.length, myInterviews.length, 1);
                  const pct = Math.min(100, Math.round((stage.count / maxVal) * 100));
                  return (
                    <div key={stage.label} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-700">{stage.label}</span>
                        <span className="font-bold text-slate-900">{stage.count}</span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div className={`h-full rounded-full ${stage.color}`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm p-6 sm:p-7">
              <h3 className="text-lg font-bold text-slate-900">Role Performance Summary</h3>
              <p className="text-sm text-slate-500 mt-0.5 mb-6">
                Active listings and candidate volume per role
              </p>
              <div className="space-y-3">
                {myJobs.map((job) => {
                  const jobApps = myApps.filter((a) => a.jobId === job.id).length;
                  return (
                    <div
                      key={job.id}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/40 p-3.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">{job.title}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {job.employmentType} · {job.location}
                        </p>
                      </div>
                      <div className="flex items-center gap-2.5 shrink-0">
                        <span className="rounded-md bg-blue-50 text-[#2563EB] px-2.5 py-1 text-[11px] font-bold">
                          {jobApps} {jobApps === 1 ? 'Applicant' : 'Applicants'}
                        </span>
                        <StatusBadge status={job.status} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {activePage === 'notifications' && (
        <SectionCard
          title="Company Notifications"
          action={
            unreadNotifs > 0 && (
              <button type="button" onClick={markAllNotificationsRead} className="text-xs font-semibold text-[#2E1065] hover:underline">
                Mark all read
              </button>
            )
          }
        >
          {myNotifications.length === 0 ? (
            <EmptyState title="No notifications" description="You're all caught up." />
          ) : (
            <div className="space-y-2.5">
              {myNotifications.map((n) => (
                <div
                  key={n.id}
                  onClick={() => {
                    markNotificationRead(n.id);
                    setActivePage(n.linkPage);
                  }}
                  className={`cursor-pointer rounded-xl border p-3.5 ${n.read ? 'border-[#ebe0e0]' : 'border-[#A78BFA] bg-[#F5F3FF]'}`}
                >
                  <p className="text-xs font-bold text-[#3F0D12]">{n.title}</p>
                  <p className="text-xs text-[#2E1065]/80 mt-1">{n.body}</p>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      )}

      {activePage === 'billing' && (
        <div className="space-y-6">
          {/* Top Billing Overview Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm p-5 flex items-center gap-4">
              <div className="h-11 w-11 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center shrink-0">
                <CreditCard className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">Active Plan</p>
                <p className="text-lg font-bold text-slate-900">{currentPlan.name}</p>
              </div>
            </div>
            <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm p-5 flex items-center gap-4">
              <div className="h-11 w-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <Calendar className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">Billing Cycle</p>
                <p className="text-sm font-bold text-slate-900 mt-0.5">Monthly · Auto-Renew</p>
              </div>
            </div>
            <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm p-5 flex items-center gap-4">
              <div className="h-11 w-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">Payment Method</p>
                <p className="text-sm font-bold text-slate-900 mt-0.5">Visa •••• 4242</p>
              </div>
            </div>
          </div>

          {/* Subscription Plans */}
          <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm p-6 sm:p-7">
            <h3 className="text-lg font-bold text-slate-900">Current Subscription</h3>
            <p className="text-sm text-slate-500 mt-0.5 mb-6">
              Active Plan: <span className="font-semibold text-slate-700">{currentPlan.name}</span> · Manage your workspace tier and features
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {db.plans.map((p) => {
                const isCurrent = p.id === currentPlan.id;
                return (
                  <div
                    key={p.id}
                    className={`rounded-2xl border p-5 flex flex-col justify-between transition ${
                      isCurrent
                        ? 'border-[#2563EB] ring-2 ring-[#2563EB]/15 bg-blue-50/30 shadow-xs'
                        : 'border-slate-200/80 bg-slate-50/40 hover:bg-white'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-base font-bold text-slate-900">{p.name}</p>
                        {isCurrent && <StatusBadge status="Active" />}
                      </div>
                      <p className="text-2xl font-extrabold text-slate-900 mt-2">
                        ₹{p.priceMonthly.toLocaleString()}
                        <span className="text-xs font-medium text-slate-500">/mo</span>
                      </p>
                      <ul className="mt-4 space-y-2 text-xs text-slate-600">
                        {p.features.map((f) => (
                          <li key={f} className="flex items-start gap-2">
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="mt-5 pt-4 border-t border-slate-200/60">
                      <button
                        type="button"
                        disabled={isCurrent}
                        className={`w-full rounded-xl py-2 text-xs font-semibold transition ${
                          isCurrent
                            ? 'bg-blue-100 text-[#2563EB] cursor-default'
                            : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer'
                        }`}
                      >
                        {isCurrent ? 'Current Plan' : 'Switch Plan'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Invoices & Payment History */}
          <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm p-6 sm:p-7">
            <h3 className="text-lg font-bold text-slate-900">Invoices & Payment History</h3>
            <p className="text-sm text-slate-500 mt-0.5 mb-5">
              Verified billing records and downloadable receipts
            </p>
            {myPayments.length === 0 ? (
              <EmptyState title="No invoices yet" description="Paid subscription invoices will appear here." />
            ) : (
              <div className="space-y-3">
                {myPayments.map((pay) => (
                  <div
                    key={pay.id}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/40 hover:bg-white transition p-4 flex flex-wrap items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center shrink-0">
                        <CreditCard className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="font-bold text-slate-900">
                          {pay.invoiceNumber} · {pay.planName}
                        </p>
                        <p className="text-slate-500 mt-0.5">{new Date(pay.paidAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-slate-900">₹{pay.amount.toLocaleString()}</span>
                      <StatusBadge status={pay.status} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

function CompanyProfilePage({
  company,
  onSave,
}: {
  company: NonNullable<ReturnType<typeof usePortal>['db']['companies'][0]>;
  onSave: (updates: Partial<typeof company>) => void;
}) {
  const [name, setName] = useState(company.name);
  const [logoUrl, setLogoUrl] = useState(company.logoUrl || '');
  const [bannerUrl, setBannerUrl] = useState(
    'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1600&q=80'
  );
  const [website, setWebsite] = useState(company.website);
  const [industry, setIndustry] = useState(company.industry);
  const [description, setDescription] = useState(company.description);
  const [companySize, setCompanySize] = useState('51–200 employees');
  const [foundedYear, setFoundedYear] = useState('2021');
  const [headquarters, setHeadquarters] = useState('Bengaluru, India');
  const [workModel, setWorkModel] = useState('Hybrid');
  const [contactEmail, setContactEmail] = useState('talent@kathastudio.dev');
  const [contactPhone, setContactPhone] = useState('+91 80 4123 8890');
  const [companyType, setCompanyType] = useState('Private Limited');
  const [fundingStage, setFundingStage] = useState('Series A');
  const [officeLocations, setOfficeLocations] = useState('Bengaluru, Mumbai, Remote');
  const [benefitsAndPerks, setBenefitsAndPerks] = useState('Health Insurance, Flexible Hours, Learning Budget, Remote Stipend');
  const [techStack, setTechStack] = useState('React, TypeScript, Node.js, PostgreSQL, AWS');
  const [careersUrl, setCareersUrl] = useState('https://kathastudio.dev/careers');
  const [primaryContact, setPrimaryContact] = useState('Meera Nair · Head of People');
  const [taxId, setTaxId] = useState('29AABCK1234F1Z5');
  const [linkedinUrl, setLinkedinUrl] = useState('https://linkedin.com/company/kathastudio');
  const [saved, setSaved] = useState(false);

  const handleSave = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    onSave({ name, logoUrl, website, industry, description });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Photo + Gradient Overlay + Overlapping Profile Header */}
      <div className="relative">
        <div
          className="h-36 sm:h-44 w-full rounded-2xl overflow-hidden relative shadow-sm bg-slate-900"
        >
          {bannerUrl && (
            <img
              src={bannerUrl}
              alt="Company Banner"
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
          )}
          {/* Refined dark-to-indigo gradient overlay for contrast */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(115deg, rgba(11,19,43,0.82) 0%, rgba(29,78,216,0.55) 55%, rgba(79,70,229,0.65) 100%)',
            }}
          />
          {/* Subtle geometric dot overlay */}
          <div
            className="absolute inset-0 opacity-15"
            style={{
              backgroundImage:
                'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.5) 1px, transparent 0)',
              backgroundSize: '24px 24px',
            }}
          />
          {/* Change Banner Photo Button */}
          <label className="absolute top-3.5 right-3.5 z-10 cursor-pointer inline-flex items-center gap-1.5 rounded-xl bg-black/40 hover:bg-black/55 backdrop-blur-md border border-white/20 px-3 py-1.5 text-xs font-medium text-white shadow-xs transition">
            <Upload className="h-3.5 w-3.5" />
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
                  const res = typeof reader.result === 'string' ? reader.result : '';
                  if (res) setBannerUrl(res);
                };
                reader.readAsDataURL(file);
              }}
            />
          </label>
        </div>

        {/* Overlapping White Profile Header Card */}
        <div className="relative -mt-14 mx-3 sm:mx-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm px-5 py-5 sm:px-7 sm:py-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4 sm:gap-5">
            <div className="relative h-20 w-20 sm:h-22 sm:w-22 rounded-full border-4 border-white shadow-md bg-slate-100 flex items-center justify-center overflow-hidden shrink-0 text-lg font-bold text-slate-700">
              {logoUrl ? (
                <img src={logoUrl} alt={name} className="h-full w-full object-cover" />
              ) : (
                name.slice(0, 2).toUpperCase()
              )}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                  {name || 'Company Name'}
                </h2>
                <StatusBadge status={company.verificationStatus} />
              </div>
              <p className="text-sm text-slate-500 mt-0.5">
                Manage your public employer brand and verification status
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-center">
            <label className="cursor-pointer inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs transition">
              <Upload className="h-3.5 w-3.5 text-slate-500" />
              Upload Logo
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => {
                    const res = typeof reader.result === 'string' ? reader.result : '';
                    if (res) {
                      setLogoUrl(res);
                      onSave({ logoUrl: res });
                    }
                  };
                  reader.readAsDataURL(file);
                }}
              />
            </label>
            <button
              type="button"
              onClick={() => handleSave()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white shadow-xs transition cursor-pointer"
            >
              {saved ? 'Saved!' : 'Save Profile'}
            </button>
          </div>
        </div>
      </div>

      {/* Two-Column Body */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Identity / Company Summary */}
        <div className="lg:col-span-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm p-6">
          <h3 className="text-[11px] font-bold tracking-wider text-slate-400 uppercase mb-5">
            Company Summary
          </h3>
          <div className="space-y-5">
            <div className="flex items-start gap-3.5">
              <div className="h-9 w-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <Layers className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                  Industry
                </p>
                <p className="text-sm font-semibold text-slate-900 mt-0.5 break-words">
                  {industry || 'Not specified'}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="h-9 w-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <Globe className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                  Website
                </p>
                <p className="text-sm font-semibold text-slate-900 mt-0.5 break-all">
                  {website || 'Not specified'}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="h-9 w-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <MapPin className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                  Headquarters
                </p>
                <p className="text-sm font-semibold text-slate-900 mt-0.5 break-words">
                  {headquarters || 'Not specified'}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="h-9 w-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                <Users className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                  Company Size
                </p>
                <p className="text-sm font-semibold text-slate-900 mt-0.5">
                  {companySize} · {workModel}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="h-9 w-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                <Calendar className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                  Founded
                </p>
                <p className="text-sm font-semibold text-slate-900 mt-0.5">
                  {foundedYear || 'Not specified'} · {fundingStage}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="h-9 w-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                <Building2 className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                  Company Type
                </p>
                <p className="text-sm font-semibold text-slate-900 mt-0.5">
                  {companyType}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="h-9 w-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                  Status
                </p>
                <div className="mt-1">
                  <StatusBadge status={company.verificationStatus} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Company Information Form */}
        <div className="lg:col-span-8 rounded-2xl bg-white border border-slate-200/80 shadow-sm p-6 sm:p-7">
          <div className="flex items-center gap-2.5 mb-6">
            <Building2 className="h-5 w-5 text-[#2563EB]" />
            <h3 className="text-lg font-bold text-slate-900">Company Information</h3>
          </div>

          <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-[11px] font-bold tracking-wider text-slate-500 uppercase mb-1.5">
                Company Name
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none transition"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold tracking-wider text-slate-500 uppercase mb-1.5">
                Website
              </label>
              <input
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none transition"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold tracking-wider text-slate-500 uppercase mb-1.5">
                Industry
              </label>
              <input
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none transition"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold tracking-wider text-slate-500 uppercase mb-1.5">
                Headquarters
              </label>
              <input
                value={headquarters}
                onChange={(e) => setHeadquarters(e.target.value)}
                placeholder="City, Country"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none transition"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold tracking-wider text-slate-500 uppercase mb-1.5">
                Company Size
              </label>
              <select
                value={companySize}
                onChange={(e) => setCompanySize(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none transition"
              >
                <option value="1–10 employees">1–10 employees</option>
                <option value="11–50 employees">11–50 employees</option>
                <option value="51–200 employees">51–200 employees</option>
                <option value="201–500 employees">201–500 employees</option>
                <option value="500+ employees">500+ employees</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold tracking-wider text-slate-500 uppercase mb-1.5">
                Work Model
              </label>
              <select
                value={workModel}
                onChange={(e) => setWorkModel(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none transition"
              >
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
                <option value="On-site">On-site</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold tracking-wider text-slate-500 uppercase mb-1.5">
                Founded Year
              </label>
              <input
                value={foundedYear}
                onChange={(e) => setFoundedYear(e.target.value)}
                placeholder="e.g. 2021"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none transition"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold tracking-wider text-slate-500 uppercase mb-1.5">
                Talent & Hiring Email
              </label>
              <input
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="talent@company.com"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none transition"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold tracking-wider text-slate-500 uppercase mb-1.5">
                Contact Phone
              </label>
              <input
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="+91 80 0000 0000"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none transition"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold tracking-wider text-slate-500 uppercase mb-1.5">
                Company Type
              </label>
              <select
                value={companyType}
                onChange={(e) => setCompanyType(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none transition"
              >
                <option value="Private Limited">Private Limited</option>
                <option value="Public">Public</option>
                <option value="Startup">Startup</option>
                <option value="Enterprise">Enterprise</option>
                <option value="Non-profit">Non-profit</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold tracking-wider text-slate-500 uppercase mb-1.5">
                Funding Stage
              </label>
              <select
                value={fundingStage}
                onChange={(e) => setFundingStage(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none transition"
              >
                <option value="Bootstrapped">Bootstrapped</option>
                <option value="Seed">Seed</option>
                <option value="Series A">Series A</option>
                <option value="Series B+">Series B+</option>
                <option value="Profitable">Profitable</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold tracking-wider text-slate-500 uppercase mb-1.5">
                Office Locations
              </label>
              <input
                value={officeLocations}
                onChange={(e) => setOfficeLocations(e.target.value)}
                placeholder="Bengaluru, Mumbai, Remote"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none transition"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold tracking-wider text-slate-500 uppercase mb-1.5">
                Benefits & Culture Perks
              </label>
              <input
                value={benefitsAndPerks}
                onChange={(e) => setBenefitsAndPerks(e.target.value)}
                placeholder="Health Insurance, Flexible Hours, Learning Budget"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none transition"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold tracking-wider text-slate-500 uppercase mb-1.5">
                Core Tech Stack
              </label>
              <input
                value={techStack}
                onChange={(e) => setTechStack(e.target.value)}
                placeholder="React, TypeScript, Node.js, PostgreSQL, AWS"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none transition"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold tracking-wider text-slate-500 uppercase mb-1.5">
                Careers Page URL
              </label>
              <input
                value={careersUrl}
                onChange={(e) => setCareersUrl(e.target.value)}
                placeholder="https://company.com/careers"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none transition"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold tracking-wider text-slate-500 uppercase mb-1.5">
                Primary Hiring Contact
              </label>
              <input
                value={primaryContact}
                onChange={(e) => setPrimaryContact(e.target.value)}
                placeholder="Name · Role"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none transition"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold tracking-wider text-slate-500 uppercase mb-1.5">
                Tax / GSTIN ID
              </label>
              <input
                value={taxId}
                onChange={(e) => setTaxId(e.target.value)}
                placeholder="29AABCK1234F1Z5"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none transition"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold tracking-wider text-slate-500 uppercase mb-1.5">
                LinkedIn Profile
              </label>
              <input
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                placeholder="https://linkedin.com/company/..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none transition"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold tracking-wider text-slate-500 uppercase mb-1.5">
                Registration Number
              </label>
              <div className="relative flex items-center">
                <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                <input
                  value={company.registrationNumber}
                  disabled
                  className="w-full rounded-xl border border-slate-200 bg-slate-100/80 pl-10 pr-24 py-2.5 text-sm text-slate-600 cursor-not-allowed"
                />
                <span className="absolute right-2.5 rounded-md bg-slate-200/80 px-2 py-0.5 text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                  Locked
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1.5">
                Registration numbers are verified and governed by your organizational compliance record.
              </p>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold tracking-wider text-slate-500 uppercase mb-1.5">
                Description
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none transition"
              />
            </div>

            <div className="sm:col-span-2 flex justify-end pt-1">
              <button
                type="submit"
                className="rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition cursor-pointer"
              >
                {saved ? 'Changes Saved' : 'Save Company Profile'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

function CompanyJobsPage({
  jobs,
  onCreate,
  onChangeStatus,
}: {
  jobs: JobPosting[];
  onCreate: (job: Partial<JobPosting>) => void;
  onChangeStatus: (jobId: string, status: JobPosting['status']) => void;
}) {
  const [title, setTitle] = useState('');
  const [employmentType, setEmploymentType] = useState<JobPosting['employmentType']>('Full-time');
  const [department, setDepartment] = useState('Engineering');
  const [experienceLevel, setExperienceLevel] = useState('Mid-Level (2–4 yrs)');
  const [workMode, setWorkMode] = useState('Hybrid');
  const [openings, setOpenings] = useState('1');
  const [location, setLocation] = useState('Bengaluru');
  const [salaryOrStipend, setSalaryOrStipend] = useState('');
  const [skillsText, setSkillsText] = useState('React, TypeScript');
  const [description, setDescription] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | JobPosting['status']>('all');

  const filteredJobs = statusFilter === 'all' ? jobs : jobs.filter((j) => j.status === statusFilter);
  const publishedCount = jobs.filter((j) => j.status === 'published').length;
  const pendingCount = jobs.filter((j) => j.status === 'pending_approval').length;

  return (
    <div className="space-y-6">
      {/* Quick Overview Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm p-5 flex items-center gap-4">
          <div className="h-11 w-11 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center shrink-0">
            <Briefcase className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">Total Postings</p>
            <p className="text-2xl font-bold text-slate-900">{jobs.length}</p>
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm p-5 flex items-center gap-4">
          <div className="h-11 w-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">Published</p>
            <p className="text-2xl font-bold text-slate-900">{publishedCount}</p>
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm p-5 flex items-center gap-4">
          <div className="h-11 w-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Calendar className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">Pending Approval</p>
            <p className="text-2xl font-bold text-slate-900">{pendingCount}</p>
          </div>
        </div>
      </div>

      {/* Create Job or Internship Card */}
      <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm p-6 sm:p-7">
        <div className="flex items-center gap-2.5 mb-1">
          <Briefcase className="h-5 w-5 text-[#2563EB]" />
          <h3 className="text-lg font-bold text-slate-900">Create Job or Internship</h3>
        </div>
        <p className="text-sm text-slate-500 mb-6">
          Save as draft or submit directly for Admin approval
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!title.trim()) return;
            onCreate({
              title: title.trim(),
              employmentType,
              location,
              salaryOrStipend: salaryOrStipend || 'Competitive',
              skills: skillsText.split(',').map((s) => s.trim()).filter(Boolean),
              description,
              status: 'pending_approval',
            });
            setTitle('');
            setDescription('');
          }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          <div className="lg:col-span-2">
            <label className="block text-[11px] font-bold tracking-wider text-slate-500 uppercase mb-1.5">
              Job Title *
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Senior Frontend Engineer"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none transition"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold tracking-wider text-slate-500 uppercase mb-1.5">
              Employment Type
            </label>
            <select
              value={employmentType}
              onChange={(e) => setEmploymentType(e.target.value as JobPosting['employmentType'])}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none transition"
            >
              <option value="Full-time">Full-time</option>
              <option value="Internship">Internship</option>
              <option value="Contract">Contract</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold tracking-wider text-slate-500 uppercase mb-1.5">
              Department
            </label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none transition"
            >
              <option value="Engineering">Engineering</option>
              <option value="Design">Design</option>
              <option value="Product">Product</option>
              <option value="Marketing">Marketing</option>
              <option value="Operations">Operations</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold tracking-wider text-slate-500 uppercase mb-1.5">
              Experience Level
            </label>
            <select
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none transition"
            >
              <option value="Entry Level / Intern">Entry Level / Intern</option>
              <option value="Mid-Level (2–4 yrs)">Mid-Level (2–4 yrs)</option>
              <option value="Senior (5+ yrs)">Senior (5+ yrs)</option>
              <option value="Staff / Lead">Staff / Lead</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold tracking-wider text-slate-500 uppercase mb-1.5">
              Work Mode
            </label>
            <select
              value={workMode}
              onChange={(e) => setWorkMode(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none transition"
            >
              <option value="Hybrid">Hybrid</option>
              <option value="Remote">Remote</option>
              <option value="On-site">On-site</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold tracking-wider text-slate-500 uppercase mb-1.5">
              Location
            </label>
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Bengaluru"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none transition"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold tracking-wider text-slate-500 uppercase mb-1.5">
              Salary or Stipend
            </label>
            <input
              value={salaryOrStipend}
              onChange={(e) => setSalaryOrStipend(e.target.value)}
              placeholder="e.g. ₹24L – ₹32L / yr"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none transition"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold tracking-wider text-slate-500 uppercase mb-1.5">
              Openings
            </label>
            <input
              type="number"
              min={1}
              value={openings}
              onChange={(e) => setOpenings(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none transition"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-3">
            <label className="block text-[11px] font-bold tracking-wider text-slate-500 uppercase mb-1.5">
              Required Skills (comma-separated)
            </label>
            <input
              value={skillsText}
              onChange={(e) => setSkillsText(e.target.value)}
              placeholder="React, TypeScript, Tailwind CSS"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none transition"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-3">
            <label className="block text-[11px] font-bold tracking-wider text-slate-500 uppercase mb-1.5">
              Role Description & Responsibilities
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Outline key responsibilities, qualifications, and team culture..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none transition"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-3 flex justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={() => {
                if (!title.trim()) return;
                onCreate({
                  title: title.trim(),
                  employmentType,
                  location,
                  salaryOrStipend: salaryOrStipend || 'Competitive',
                  skills: skillsText.split(',').map((s) => s.trim()).filter(Boolean),
                  description,
                  status: 'draft',
                });
                setTitle('');
                setDescription('');
              }}
              className="rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 transition cursor-pointer"
            >
              Save as Draft
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition cursor-pointer"
            >
              Submit for Approval
            </button>
          </div>
        </form>
      </div>

      {/* Manage Jobs & Internships Card */}
      <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm p-6 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Manage Jobs & Internships</h3>
            <p className="text-sm text-slate-500 mt-0.5">
              Track moderation, active listings, and publishing status
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(['all', 'published', 'pending_approval', 'draft', 'paused'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  statusFilter === status
                    ? 'bg-[#2563EB] text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                {status === 'all'
                  ? 'All'
                  : status === 'pending_approval'
                  ? 'Pending'
                  : status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {filteredJobs.map((j) => (
            <div
              key={j.id}
              className="rounded-xl border border-slate-200/80 bg-slate-50/40 hover:bg-white hover:shadow-xs transition p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <p className="text-sm font-bold text-slate-900">{j.title}</p>
                  <StatusBadge status={j.status} />
                </div>
                <p className="text-xs text-slate-500">
                  {j.employmentType} · {j.location} · {j.salaryOrStipend}
                </p>
                {j.skills && j.skills.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {j.skills.slice(0, 5).map((skill) => (
                      <span
                        key={skill}
                        className="rounded-md bg-blue-50 text-blue-700 px-2 py-0.5 text-[11px] font-medium"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex gap-2">
                {j.status === 'draft' && (
                  <button
                    type="button"
                    onClick={() => onChangeStatus(j.id, 'pending_approval')}
                    className="rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] px-3.5 py-2 text-xs font-semibold text-white transition cursor-pointer"
                  >
                    Submit for Approval
                  </button>
                )}
                {j.status === 'published' && (
                  <button
                    type="button"
                    onClick={() => onChangeStatus(j.id, 'paused')}
                    className="rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition cursor-pointer"
                  >
                    Pause
                  </button>
                )}
                {j.status === 'paused' && (
                  <button
                    type="button"
                    onClick={() => onChangeStatus(j.id, 'published')}
                    className="rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] px-3.5 py-2 text-xs font-semibold text-white transition cursor-pointer"
                  >
                    Resume
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function CompanyApplicantsPage({
  applications,
  onUpdateStatus,
  onScheduleInterview,
  onMessageCandidate,
  teamMembers,
}: {
  applications: ReturnType<typeof usePortal>['db']['applications'];
  onUpdateStatus: (appId: string, status: ReturnType<typeof usePortal>['db']['applications'][0]['status'], note?: string) => void;
  onScheduleInterview: (payload: {
    applicationId: string;
    interviewType: InterviewRecord['interviewType'];
    scheduledDate: string;
    scheduledTime: string;
    meetingLink: string;
    interviewerIds: string[];
  }) => void;
  onMessageCandidate: (candidateId: string, jobTitle: string) => void;
  teamMembers: ReturnType<typeof usePortal>['db']['companyMembers'];
}) {
  const [schedulingAppId, setSchedulingAppId] = useState<string | null>(null);
  const [intDate, setIntDate] = useState('2026-12-20');
  const [intTime, setIntTime] = useState('03:00 PM IST');
  const [intType, setIntType] = useState<InterviewRecord['interviewType']>('Technical');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const shortlistedCount = applications.filter((a) => a.status === 'Shortlisted').length;
  const interviewCount = applications.filter(
    (a) => a.status === 'Interview Scheduled' || a.status === 'Offer'
  ).length;

  const filteredApps = applications.filter((a) => {
    const matchesStatus = statusFilter === 'all' || a.status === statusFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      a.candidateName.toLowerCase().includes(q) ||
      a.candidateEmail.toLowerCase().includes(q) ||
      a.jobTitle.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  return (
    <div className="space-y-6">
      {/* Top Overview Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm p-5 flex items-center gap-4">
          <div className="h-11 w-11 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center shrink-0">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">Total Applicants</p>
            <p className="text-2xl font-bold text-slate-900">{applications.length}</p>
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm p-5 flex items-center gap-4">
          <div className="h-11 w-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <UserCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">Shortlisted</p>
            <p className="text-2xl font-bold text-slate-900">{shortlistedCount}</p>
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm p-5 flex items-center gap-4">
          <div className="h-11 w-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <Calendar className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">Interviewing / Offered</p>
            <p className="text-2xl font-bold text-slate-900">{interviewCount}</p>
          </div>
        </div>
      </div>

      {/* Main Applicants Card */}
      <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm p-6 sm:p-7">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Applicants & Candidates</h3>
            <p className="text-sm text-slate-500 mt-0.5">
              Review resumes, shortlist top talent, and schedule interviews
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search candidate or role..."
              className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-xs text-slate-900 focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none transition w-full sm:w-56"
            />
            <div className="flex flex-wrap gap-1.5">
              {['all', 'Applied', 'Shortlisted', 'Interview Scheduled', 'Rejected'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    statusFilter === st
                      ? 'bg-[#2563EB] text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                  }`}
                >
                  {st === 'all' ? 'All' : st}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredApps.length === 0 ? (
          <EmptyState
            title="No matching applicants"
            description="Candidates who apply to your published jobs or match your filter will appear here."
          />
        ) : (
          <div className="space-y-4">
            {filteredApps.map((a) => (
              <div
                key={a.id}
                className="rounded-xl border border-slate-200/80 bg-slate-50/40 hover:bg-white hover:shadow-xs transition p-5 space-y-3.5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div className="h-11 w-11 rounded-full bg-blue-50 text-[#2563EB] font-bold text-sm flex items-center justify-center shrink-0 border border-blue-100">
                      {a.candidateName
                        .split(' ')
                        .map((n) => n[0])
                        .join('')
                        .slice(0, 2)
                        .toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {a.candidateName}{' '}
                        <span className="font-medium text-slate-500">· {a.jobTitle}</span>
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {a.candidateEmail} · Resume: <span className="font-medium text-slate-700">{a.resumeTitle}</span>
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={a.status} />
                </div>

                <div className="rounded-xl bg-slate-50 border border-slate-200/60 px-3.5 py-2.5 text-xs text-slate-600 leading-relaxed">
                  {a.resumeSnapshotSummary}
                </div>

                <div className="flex flex-wrap gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => onUpdateStatus(a.id, 'Shortlisted')}
                    className="rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition cursor-pointer"
                  >
                    Shortlist
                  </button>
                  <button
                    type="button"
                    onClick={() => setSchedulingAppId(a.id)}
                    className="rounded-xl border border-indigo-200 bg-indigo-50/70 hover:bg-indigo-100/70 px-3.5 py-2 text-xs font-semibold text-indigo-700 transition cursor-pointer"
                  >
                    Schedule Interview
                  </button>
                  <button
                    type="button"
                    onClick={() => onMessageCandidate(a.candidateId, a.jobTitle)}
                    className="rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition cursor-pointer"
                  >
                    Message
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateStatus(a.id, 'Rejected')}
                    className="rounded-xl border border-rose-200 bg-white hover:bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-600 transition cursor-pointer"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {schedulingAppId && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 space-y-4 border border-slate-200 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900">Schedule Interview</h3>
            <div>
              <label className="block text-[11px] font-bold tracking-wider text-slate-500 uppercase mb-1.5">
                Interview Round
              </label>
              <select
                value={intType}
                onChange={(e) => setIntType(e.target.value as InterviewRecord['interviewType'])}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#2563EB] outline-none"
              >
                <option value="Technical">Technical</option>
                <option value="System Design">System Design</option>
                <option value="HR / Culture">HR / Culture</option>
                <option value="Final Panel">Final Panel</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold tracking-wider text-slate-500 uppercase mb-1.5">
                Date
              </label>
              <input
                type="date"
                value={intDate}
                onChange={(e) => setIntDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#2563EB] outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold tracking-wider text-slate-500 uppercase mb-1.5">
                Time
              </label>
              <input
                value={intTime}
                onChange={(e) => setIntTime(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#2563EB] outline-none"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSchedulingAppId(null)}
                className="rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onScheduleInterview({
                    applicationId: schedulingAppId,
                    interviewType: intType,
                    scheduledDate: intDate,
                    scheduledTime: intTime,
                    meetingLink: `https://meet.anusri.dev/${Date.now()}`,
                    interviewerIds: teamMembers.slice(0, 1).map((m) => m.userId),
                  });
                  setSchedulingAppId(null);
                }}
                className="rounded-xl bg-[#3F0D12] px-4 py-2 text-xs font-semibold text-[#FEF2F2]"
              >
                Confirm Schedule
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function CompanyInterviewsPage({
  interviews,
  applications,
  onFeedback,
  onCreateOffer,
}: {
  interviews: InterviewRecord[];
  applications: ReturnType<typeof usePortal>['db']['applications'];
  onFeedback: (intId: string, fb: { rating: number; recommendation: 'Strong Hire' | 'Hire' | 'Hold' | 'No Hire'; comments: string }) => void;
  onCreateOffer: (appId: string, comp: string, joinDate: string) => void;
}) {
  const [statusFilter, setStatusFilter] = useState<'all' | 'Scheduled' | 'Completed'>('all');
  const scheduledCount = interviews.filter((i) => i.status === 'Scheduled').length;
  const completedCount = interviews.filter((i) => i.status === 'Completed').length;
  const filteredInterviews =
    statusFilter === 'all' ? interviews : interviews.filter((i) => i.status === statusFilter);

  return (
    <div className="space-y-6">
      {/* Top Overview Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm p-5 flex items-center gap-4">
          <div className="h-11 w-11 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center shrink-0">
            <Calendar className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">Total Interviews</p>
            <p className="text-2xl font-bold text-slate-900">{interviews.length}</p>
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm p-5 flex items-center gap-4">
          <div className="h-11 w-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">Scheduled</p>
            <p className="text-2xl font-bold text-slate-900">{scheduledCount}</p>
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm p-5 flex items-center gap-4">
          <div className="h-11 w-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">Completed</p>
            <p className="text-2xl font-bold text-slate-900">{completedCount}</p>
          </div>
        </div>
      </div>

      {/* Main Interviews Card */}
      <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm p-6 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Interviews & Hiring</h3>
            <p className="text-sm text-slate-500 mt-0.5">
              Submit interview feedback, track rounds, and issue offers
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(['all', 'Scheduled', 'Completed'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  statusFilter === st
                    ? 'bg-[#2563EB] text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                {st === 'all' ? 'All' : st}
              </button>
            ))}
          </div>
        </div>

        {filteredInterviews.length === 0 ? (
          <EmptyState title="No interviews found" description="Schedule interviews from the Applicants page." />
        ) : (
          <div className="space-y-4">
            {filteredInterviews.map((i) => {
              const app = applications.find((a) => a.id === i.applicationId);
              return (
                <div
                  key={i.id}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/40 hover:bg-white hover:shadow-xs transition p-5 space-y-3.5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <div className="h-11 w-11 rounded-full bg-indigo-50 text-indigo-600 font-bold text-sm flex items-center justify-center shrink-0 border border-indigo-100">
                        {i.candidateName
                          .split(' ')
                          .map((n) => n[0])
                          .join('')
                          .slice(0, 2)
                          .toUpperCase()}
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-bold text-slate-900">{i.candidateName}</p>
                          <span className="rounded-md bg-blue-50 text-blue-700 px-2 py-0.5 text-[11px] font-semibold">
                            {i.interviewType}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {i.jobTitle} · <span className="font-medium text-slate-700">{i.scheduledDate}</span> at{' '}
                          <span className="font-medium text-slate-700">{i.scheduledTime}</span>
                        </p>
                      </div>
                    </div>
                    <StatusBadge status={i.status} />
                  </div>

                  <div className="flex flex-wrap gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() =>
                        onFeedback(i.id, {
                          rating: 5,
                          recommendation: 'Strong Hire',
                          comments: 'Excellent technical depth and communication.',
                        })
                      }
                      className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                        i.status === 'Completed'
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                          : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      {i.status === 'Completed' ? 'Strong Hire Feedback Recorded ✓' : 'Record Strong Hire Feedback'}
                    </button>
                    {app && app.status !== 'Offer' && app.status !== 'Hired' ? (
                      <button
                        type="button"
                        onClick={() => onCreateOffer(app.id, '₹28,00,000 / yr', '2027-01-15')}
                        className="rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition cursor-pointer"
                      >
                        Send Offer
                      </button>
                    ) : (
                      app && (
                        <span className="inline-flex items-center rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-xs font-semibold text-emerald-700">
                          Offer Sent ✓
                        </span>
                      )
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function CompanyMessagesPage({
  threads,
  onSend,
}: {
  threads: ReturnType<typeof usePortal>['db']['threads'];
  onSend: (threadId: string, text: string) => void;
}) {
  const [activeId, setActiveId] = useState(threads[0]?.id || '');
  const [text, setText] = useState('');
  const [search, setSearch] = useState('');
  const filteredThreads = threads.filter((t) => {
    const q = search.trim().toLowerCase();
    return !q || t.candidateName.toLowerCase().includes(q) || (t.jobTitle || '').toLowerCase().includes(q);
  });
  const active = filteredThreads.find((t) => t.id === activeId) || filteredThreads[0] || threads[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Candidate Threads */}
      <div className="lg:col-span-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-bold text-slate-900">Candidate Threads</h3>
          <span className="rounded-full bg-blue-50 text-[#2563EB] px-2.5 py-0.5 text-[11px] font-bold">
            {threads.length}
          </span>
        </div>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search candidate or role..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-xs text-slate-900 focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none transition mb-3"
        />
        {filteredThreads.length === 0 ? (
          <EmptyState title="No messages" description="Start a conversation from the Applicants page." />
        ) : (
          <div className="space-y-2">
            {filteredThreads.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveId(t.id)}
                className={`w-full text-left rounded-xl border p-3 flex items-center gap-3 transition cursor-pointer ${
                  active?.id === t.id
                    ? 'border-[#2563EB] bg-blue-50/60 shadow-xs'
                    : 'border-slate-200/80 bg-slate-50/40 hover:bg-white'
                }`}
              >
                <div className="h-9 w-9 rounded-full bg-blue-100 text-[#2563EB] font-bold text-xs flex items-center justify-center shrink-0">
                  {t.candidateName
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-slate-900 truncate">{t.candidateName}</p>
                  <p className="text-[11px] text-slate-500 truncate">{t.jobTitle}</p>
                </div>
                <span className="text-[10px] font-semibold text-slate-400">{t.messages.length}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Right: Active Conversation */}
      <div className="lg:col-span-8 rounded-2xl bg-white border border-slate-200/80 shadow-sm p-6">
        {active ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-indigo-50 text-indigo-600 font-bold text-xs flex items-center justify-center border border-indigo-100">
                  {active.candidateName
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">{active.candidateName}</h3>
                  <p className="text-xs text-slate-500">{active.jobTitle}</p>
                </div>
              </div>
              <span className="rounded-full bg-emerald-50 text-emerald-700 px-2.5 py-1 text-[11px] font-semibold">
                Active Thread
              </span>
            </div>

            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {active.messages.map((m) => (
                <div
                  key={m.id}
                  className={`rounded-2xl p-3.5 text-xs leading-relaxed ${
                    m.senderRole === 'company'
                      ? 'bg-[#2563EB] text-white ml-10 shadow-xs'
                      : 'bg-slate-100 text-slate-800 mr-10'
                  }`}
                >
                  <p
                    className={`font-bold text-[11px] mb-1 ${
                      m.senderRole === 'company' ? 'text-blue-100' : 'text-slate-500'
                    }`}
                  >
                    {m.senderName}
                  </p>
                  <p>{m.text}</p>
                </div>
              ))}
            </div>

            {/* Quick Reply Chips */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {[
                'Thanks for applying! We will review your profile shortly.',
                'Could you share your availability for a quick call?',
                'We have sent over the interview details.',
              ].map((quick) => (
                <button
                  key={quick}
                  type="button"
                  onClick={() => setText(quick)}
                  className="rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600 transition cursor-pointer"
                >
                  {quick}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!text.trim()) return;
                onSend(active.id, text);
                setText('');
              }}
              className="flex gap-2.5 pt-1"
            >
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Write a message to candidate..."
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs text-slate-900 focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none transition"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] px-4 py-2.5 text-xs font-semibold text-white inline-flex items-center gap-1.5 shadow-xs transition cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" /> Send
              </button>
            </form>
          </div>
        ) : (
          <EmptyState title="Select a thread" description="Choose a candidate conversation." />
        )}
      </div>
    </div>
  );
}

function CompanyTeamPage({
  members,
  canManage,
  onInvite,
  onUpdateRole,
}: {
  members: ReturnType<typeof usePortal>['db']['companyMembers'];
  canManage: boolean;
  onInvite: (name: string, email: string, role: CompanySubRole) => void;
  onUpdateRole: (id: string, role: CompanySubRole, status: 'active' | 'inactive') => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<CompanySubRole>('Recruiter');
  const [roleFilter, setRoleFilter] = useState<'all' | CompanySubRole>('all');

  const activeCount = members.filter((m) => m.status === 'active').length;
  const filteredMembers =
    roleFilter === 'all' ? members : members.filter((m) => m.subRole === roleFilter);

  return (
    <div className="space-y-6">
      {/* Top Overview Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm p-5 flex items-center gap-4">
          <div className="h-11 w-11 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center shrink-0">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">Total Members</p>
            <p className="text-2xl font-bold text-slate-900">{members.length}</p>
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm p-5 flex items-center gap-4">
          <div className="h-11 w-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <UserCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">Active</p>
            <p className="text-2xl font-bold text-slate-900">{activeCount}</p>
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm p-5 flex items-center gap-4">
          <div className="h-11 w-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">Access Control</p>
            <p className="text-sm font-bold text-slate-900 mt-0.5">Role-Based</p>
          </div>
        </div>
      </div>

      {canManage && (
        <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm p-6 sm:p-7">
          <h3 className="text-lg font-bold text-slate-900">Invite Team Member</h3>
          <p className="text-sm text-slate-500 mt-0.5 mb-5">
            Assign role-based permissions for recruiters, hiring managers, and interviewers
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!name.trim() || !email.trim()) return;
              onInvite(name, email, role);
              setName('');
              setEmail('');
            }}
            className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end"
          >
            <div>
              <label className="block text-[11px] font-bold tracking-wider text-slate-500 uppercase mb-1.5">
                Full Name
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ananya Verma"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none transition"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold tracking-wider text-slate-500 uppercase mb-1.5">
                Work Email
              </label>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none transition"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold tracking-wider text-slate-500 uppercase mb-1.5">
                Role
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as CompanySubRole)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none transition"
              >
                <option value="Recruiter">Recruiter</option>
                <option value="Hiring Manager">Hiring Manager</option>
                <option value="Interviewer">Interviewer</option>
                <option value="Owner">Owner</option>
              </select>
            </div>
            <button
              type="submit"
              className="rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition cursor-pointer h-[42px]"
            >
              Send Invite
            </button>
          </form>
        </div>
      )}

      <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm p-6 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Team Members</h3>
            <p className="text-sm text-slate-500 mt-0.5">
              Active recruiters, hiring managers, and interviewers
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(['all', 'Owner', 'Recruiter', 'Hiring Manager', 'Interviewer'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRoleFilter(r)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  roleFilter === r
                    ? 'bg-[#2563EB] text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                {r === 'all' ? 'All' : r}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {filteredMembers.map((m) => (
            <div
              key={m.id}
              className="rounded-xl border border-slate-200/80 bg-slate-50/40 hover:bg-white hover:shadow-xs transition p-4 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3.5">
                <div className="h-10 w-10 rounded-full bg-blue-50 text-[#2563EB] font-bold text-xs flex items-center justify-center shrink-0 border border-blue-100">
                  {m.name
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-slate-900">{m.name}</p>
                    <span className="rounded-md bg-slate-100 text-slate-700 px-2 py-0.5 text-[11px] font-semibold">
                      {m.subRole}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{m.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <StatusBadge status={m.status} />
                {canManage && m.subRole !== 'Owner' && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateRole(m.id, m.subRole, m.status === 'active' ? 'inactive' : 'active')
                    }
                    className="rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition cursor-pointer"
                  >
                    {m.status === 'active' ? 'Deactivate' : 'Activate'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
