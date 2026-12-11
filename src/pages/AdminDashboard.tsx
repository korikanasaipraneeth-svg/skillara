import { useEffect, useState } from 'react';
import { AdminCodingManager } from '../components/dashboards/AdminCodingManager';
import {
  BarChart3,
  Briefcase,
  Building2,
  Code2,
  CreditCard,
  FileCheck2,
  LayoutDashboard,
  Megaphone,
  Search,
  Shield,
  Users,
  X,
} from 'lucide-react';
import { usePortal } from '../services/portalStore';
import { DashboardShell, EmptyState, NavItem, SectionCard, StatCard, StatusBadge } from '../components/dashboards/DashboardShell';
import { UserRole } from '../types/dashboard';

export function AdminDashboard({
  onLogout,
  onBackToLanding,
}: {
  onLogout: () => void;
  onBackToLanding: () => void;
}) {
  const {
    db,
    currentUser,
    adminSetUserStatus,
    adminSetUserRole,
    adminVerifyCompany,
    adminModerateJob,
    adminCreateAnnouncement,
    adminUpdateTicketStatus,
    adminUpdatePaymentStatus,
    resetDemoDatabase,
  } = usePortal();

  const [activePage, setActivePage] = useState('dashboard');
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState<'all' | UserRole>('all');
  const [userStatusFilter, setUserStatusFilter] = useState<'all' | 'active' | 'suspended'>('all');
  const [companySearch, setCompanySearch] = useState('');
  const [companyStatusFilter, setCompanyStatusFilter] = useState<'all' | 'pending' | 'verified' | 'info_requested' | 'rejected'>('all');
  const [appSearch, setAppSearch] = useState('');
  const [appStatusFilter, setAppStatusFilter] = useState<string>('all');
  const [appSort, setAppSort] = useState<'newest' | 'oldest'>('newest');
  const [expandedAppId, setExpandedAppId] = useState<string | null>(null);
  const [paymentSearch, setPaymentSearch] = useState('');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<'all' | 'Paid' | 'Refunded' | 'Pending'>('all');
  const [auditSearch, setAuditSearch] = useState('');
  const [lastSyncedAt, setLastSyncedAt] = useState<Date>(() => new Date());
  const [toast, setToast] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  useEffect(() => {
    setLastSyncedAt(new Date());
  }, [db]);

  if (!currentUser || currentUser.role !== 'admin') return null;

  const candidatesCount = db.users.filter((u) => u.role === 'candidate').length;
  const companiesCount = db.companies.length;
  const pendingCompanies = db.companies.filter((c) => c.verificationStatus === 'pending').length;
  const publishedJobs = db.jobs.filter((j) => j.status === 'published').length;
  const pendingJobs = db.jobs.filter((j) => j.status === 'pending_approval').length;
  const openTickets = db.tickets.filter((t) => t.status !== 'Resolved').length;
  const totalRevenue = db.payments.filter((p) => p.status === 'Paid').reduce((s, p) => s + p.amount, 0);
  const unreadNotifs = db.notifications.filter((n) => n.userId === currentUser.id && !n.read).length;

  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'users', label: 'User Management', icon: Users },
    { id: 'companies', label: 'Company Management', icon: Building2, badge: pendingCompanies },
    { id: 'jobs', label: 'Job Management', icon: Briefcase, badge: pendingJobs },
    { id: 'applications', label: 'Applications', icon: FileCheck2 },
    { id: 'assessments', label: 'Assessments & Coding', icon: Code2 },
    { id: 'communication', label: 'Communication Center', icon: Megaphone, badge: openTickets },
    { id: 'payments', label: 'Subscriptions & Pay', icon: CreditCard },
    { id: 'analytics', label: 'Reports & Analytics', icon: BarChart3 },
    { id: 'security', label: 'System & Security', icon: Shield },
  ];

  return (
    <DashboardShell
      role="admin"
      roleLabel="Platform Administration"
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
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-extrabold text-[#3F0D12]" style={{ fontFamily: "'Manrope', sans-serif" }}>
                Skillara Platform Control
              </h1>
              <p className="text-sm text-[#2E1065]/75 mt-0.5">
                Real-time moderation, company verification, and system health.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/80 px-3 py-1.5 text-xs font-semibold text-emerald-800">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span>Live Sync</span>
              <span className="text-emerald-700/70 font-normal">· {lastSyncedAt.toLocaleTimeString()}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard label="Total Users" value={db.users.length} hint={`${candidatesCount} candidates · ${companiesCount} companies`} icon={Users} accent="ruby" />
            <StatCard label="Pending Approvals" value={pendingCompanies + pendingJobs} hint={`${pendingCompanies} companies · ${pendingJobs} jobs`} icon={Building2} accent="coral" />
            <StatCard label="Published Jobs" value={publishedJobs} hint={`${db.applications.length} total applications`} icon={Briefcase} accent="purple" />
            <StatCard label="Verified Revenue" value={`₹${totalRevenue.toLocaleString()}`} hint={`${openTickets} open support tickets`} icon={CreditCard} accent="purple" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <SectionCard title="Pending Job Moderation" subtitle="Jobs awaiting admin approval">
              {pendingJobs === 0 ? (
                <EmptyState title="Queue clear" description="No jobs are waiting for moderation." />
              ) : (
                <div className="space-y-3">
                  {db.jobs.filter((j) => j.status === 'pending_approval').map((j) => (
                    <div key={j.id} className="rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/40 p-3.5 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-bold text-[#3F0D12]">{j.title}</p>
                        <p className="text-[11px] text-[#2E1065]/75">{j.companyName} · {j.location}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          adminModerateJob(j.id, 'published', 'Approved by Admin');
                          showToast(`"${j.title}" approved and published!`);
                        }}
                        className="rounded-lg bg-[#3F0D12] px-3 py-1.5 text-xs font-semibold text-[#FEF2F2]"
                      >
                        Approve & Publish
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </SectionCard>

            <SectionCard title="Recent Audit Activity" subtitle="Latest administrative actions">
              <div className="space-y-2">
                {db.auditLogs.slice(0, 5).map((log) => (
                  <div key={log.id} className="rounded-xl border border-[#ebe0e0] bg-[#F5F3FF]/50 p-3 text-xs">
                    <div className="flex justify-between">
                      <span className="font-bold text-[#3F0D12]">{log.action}</span>
                      <span className="text-[11px] text-[#2E1065]/60">{new Date(log.timestamp).toLocaleString()}</span>
                    </div>
                    <p className="text-[#2E1065]/80 mt-0.5">{log.details} (by {log.actorName})</p>
                  </div>
                ))}
              </div>
            </SectionCard>
          </div>
        </div>
      )}

      {activePage === 'users' && (() => {
        const companyUsersCount = db.users.filter((u) => u.role === 'company').length;
        const adminsCount = db.users.filter((u) => u.role === 'admin').length;
        const suspendedCount = db.users.filter((u) => u.status === 'suspended').length;
        const q = userSearch.trim().toLowerCase();
        const filteredUsers = db.users.filter((u) => {
          const matchesQuery = !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
          const matchesRole = userRoleFilter === 'all' || u.role === userRoleFilter;
          const matchesStatus = userStatusFilter === 'all' || u.status === userStatusFilter;
          return matchesQuery && matchesRole && matchesStatus;
        });

        const getInitials = (name: string) =>
          name
            .split(' ')
            .filter(Boolean)
            .slice(0, 2)
            .map((p) => p[0]?.toUpperCase() ?? '')
            .join('');

        return (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-extrabold text-[#3F0D12]" style={{ fontFamily: "'Manrope', sans-serif" }}>
                  User Management
                </h1>
                <p className="text-sm text-[#2E1065]/75 mt-0.5">
                  Manage candidates, company users, and platform administrators.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="rounded-full border border-[#ebe0e0] bg-white px-3 py-1 text-[#3F0D12]">
                  {db.users.length} Total
                </span>
                <span className="rounded-full border border-[#ebe0e0] bg-[#FEF2F2]/60 px-3 py-1 text-[#3F0D12]">
                  {candidatesCount} Candidates
                </span>
                <span className="rounded-full border border-[#ebe0e0] bg-[#F5F3FF]/80 px-3 py-1 text-[#2E1065]">
                  {companyUsersCount} Company
                </span>
                <span className="rounded-full border border-[#ebe0e0] bg-white px-3 py-1 text-[#2E1065]/80">
                  {adminsCount} Admins
                </span>
                {suspendedCount > 0 && (
                  <span className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-rose-700">
                    {suspendedCount} Suspended
                  </span>
                )}
              </div>
            </div>

            <SectionCard title="Directory" subtitle={`Showing ${filteredUsers.length} of ${db.users.length} accounts`}>
              <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-[#2E1065]/45 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Search by name or email..."
                    className="w-full rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/25 pl-9 pr-8 py-2 text-xs text-[#3F0D12] placeholder:text-[#2E1065]/45 focus:outline-none focus:border-[#3F0D12]/40 focus:bg-white transition"
                  />
                  {userSearch && (
                    <button
                      type="button"
                      onClick={() => setUserSearch('')}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#2E1065]/50 hover:text-[#3F0D12]"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex rounded-xl border border-[#ebe0e0] bg-[#F5F3FF]/40 p-0.5 text-xs">
                    {(['all', 'candidate', 'company', 'admin'] as const).map((role) => (
                      <button
                        key={role}
                        type="button"
                        onClick={() => setUserRoleFilter(role)}
                        className={`rounded-lg px-2.5 py-1 font-semibold capitalize transition ${
                          userRoleFilter === role
                            ? 'bg-[#3F0D12] text-[#FEF2F2] shadow-xs'
                            : 'text-[#2E1065]/75 hover:text-[#3F0D12]'
                        }`}
                      >
                        {role}
                      </button>
                    ))}
                  </div>

                  <select
                    value={userStatusFilter}
                    onChange={(e) => setUserStatusFilter(e.target.value as 'all' | 'active' | 'suspended')}
                    className="rounded-xl border border-[#ebe0e0] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#3F0D12] focus:outline-none focus:border-[#3F0D12]/40"
                  >
                    <option value="all">All Statuses</option>
                    <option value="active">Active</option>
                    <option value="suspended">Suspended</option>
                  </select>
                </div>
              </div>

              {filteredUsers.length === 0 ? (
                <EmptyState
                  title="No matching users"
                  description="Try adjusting your search query or role/status filters."
                />
              ) : (
                <div className="divide-y divide-[#ebe0e0] rounded-xl border border-[#ebe0e0] overflow-hidden bg-white">
                  {filteredUsers.map((u) => {
                    const isSelf = u.id === currentUser.id;
                    const avatarTone =
                      u.role === 'admin'
                        ? 'bg-[#3F0D12] text-[#FEF2F2]'
                        : u.role === 'company'
                        ? 'bg-[#2E1065]/10 text-[#2E1065]'
                        : 'bg-[#FEF2F2] text-[#3F0D12] border border-[#ebe0e0]';

                    return (
                      <div
                        key={u.id}
                        className="p-3.5 sm:px-4 flex flex-wrap items-center justify-between gap-3 hover:bg-[#FEF2F2]/25 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`h-9 w-9 rounded-full flex items-center justify-center text-xs font-extrabold shrink-0 ${avatarTone}`}
                          >
                            {getInitials(u.name)}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-bold text-[#3F0D12] truncate">{u.name}</p>
                              {isSelf && (
                                <span className="rounded-md bg-[#F5F3FF] border border-[#A78BFA]/40 px-1.5 py-0.5 text-[10px] font-bold text-[#2E1065]">
                                  You
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-[#2E1065]/75 truncate">
                              {u.email} · <span className="capitalize font-semibold">{u.role}</span>
                              {u.lastLoginAt && (
                                <span className="text-[#2E1065]/50">
                                  {' '}
                                  · Last active {new Date(u.lastLoginAt).toLocaleDateString()}
                                </span>
                              )}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5 ml-auto">
                          <StatusBadge status={u.status} />
                          {!isSelf && (
                            <>
                              <select
                                value={u.role}
                                onChange={(e) => {
                                  adminSetUserRole(u.id, e.target.value as UserRole);
                                  showToast(`${u.name}'s role updated.`);
                                }}
                                className="rounded-lg border border-[#ebe0e0] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#3F0D12] focus:outline-none focus:border-[#3F0D12]/40"
                              >
                                <option value="candidate">Candidate</option>
                                <option value="company">Company</option>
                                <option value="admin">Admin</option>
                              </select>
                              <button
                                type="button"
                                onClick={() => {
                                  const next = u.status === 'active' ? 'suspended' : 'active';
                                  adminSetUserStatus(u.id, next);
                                  showToast(`${u.name} ${next}.`);
                                }}
                                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                                  u.status === 'active'
                                    ? 'border border-rose-200 bg-rose-50/70 text-rose-700 hover:bg-rose-100'
                                    : 'border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                }`}
                              >
                                {u.status === 'active' ? 'Suspend' : 'Activate'}
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </SectionCard>
          </div>
        );
      })()}

      {activePage === 'companies' && (() => {
        const verifiedCount = db.companies.filter((c) => c.verificationStatus === 'verified').length;
        const infoReqCount = db.companies.filter((c) => c.verificationStatus === 'info_requested').length;
        const rejectedCount = db.companies.filter((c) => c.verificationStatus === 'rejected').length;
        const q = companySearch.trim().toLowerCase();
        const filteredCompanies = db.companies.filter((c) => {
          const matchesQuery =
            !q ||
            c.name.toLowerCase().includes(q) ||
            c.industry.toLowerCase().includes(q) ||
            (c.registrationNumber ?? '').toLowerCase().includes(q);
          const matchesStatus = companyStatusFilter === 'all' || c.verificationStatus === companyStatusFilter;
          return matchesQuery && matchesStatus;
        });

        return (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-extrabold text-[#3F0D12]" style={{ fontFamily: "'Manrope', sans-serif" }}>
                  Company Management
                </h1>
                <p className="text-sm text-[#2E1065]/75 mt-0.5">
                  Verify registration documents and manage company verification status.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="rounded-full border border-[#ebe0e0] bg-white px-3 py-1 text-[#3F0D12]">
                  {db.companies.length} Total
                </span>
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-emerald-700">
                  {verifiedCount} Verified
                </span>
                {pendingCompanies > 0 && (
                  <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-amber-800">
                    {pendingCompanies} Pending
                  </span>
                )}
                {infoReqCount > 0 && (
                  <span className="rounded-full border border-[#A78BFA]/40 bg-[#F5F3FF] px-3 py-1 text-[#2E1065]">
                    {infoReqCount} Info Requested
                  </span>
                )}
                {rejectedCount > 0 && (
                  <span className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-rose-700">
                    {rejectedCount} Rejected
                  </span>
                )}
              </div>
            </div>

            <SectionCard title="Registered Companies" subtitle={`Showing ${filteredCompanies.length} of ${db.companies.length} companies`}>
              <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-[#2E1065]/45 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={companySearch}
                    onChange={(e) => setCompanySearch(e.target.value)}
                    placeholder="Search by company, industry, or CIN/reg..."
                    className="w-full rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/25 pl-9 pr-8 py-2 text-xs text-[#3F0D12] placeholder:text-[#2E1065]/45 focus:outline-none focus:border-[#3F0D12]/40 focus:bg-white transition"
                  />
                  {companySearch && (
                    <button
                      type="button"
                      onClick={() => setCompanySearch('')}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#2E1065]/50 hover:text-[#3F0D12]"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="inline-flex flex-wrap rounded-xl border border-[#ebe0e0] bg-[#F5F3FF]/40 p-0.5 text-xs">
                  {([
                    { id: 'all', label: 'All' },
                    { id: 'pending', label: 'Pending' },
                    { id: 'verified', label: 'Verified' },
                    { id: 'info_requested', label: 'Info Req' },
                    { id: 'rejected', label: 'Rejected' },
                  ] as const).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setCompanyStatusFilter(tab.id)}
                      className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                        companyStatusFilter === tab.id
                          ? 'bg-[#3F0D12] text-[#FEF2F2] shadow-xs'
                          : 'text-[#2E1065]/75 hover:text-[#3F0D12]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredCompanies.length === 0 ? (
                <EmptyState
                  title="No matching companies"
                  description="Try adjusting your search query or verification status filter."
                />
              ) : (
                <div className="divide-y divide-[#ebe0e0] rounded-xl border border-[#ebe0e0] overflow-hidden bg-white">
                  {filteredCompanies.map((c) => (
                    <div
                      key={c.id}
                      className="p-4 flex flex-wrap items-center justify-between gap-4 hover:bg-[#FEF2F2]/25 transition-colors"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="h-10 w-10 rounded-xl bg-[#FEF2F2] border border-[#ebe0e0] flex items-center justify-center text-[#3F0D12] shrink-0">
                          <Building2 className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-bold text-[#3F0D12]">{c.name}</p>
                            <StatusBadge status={c.verificationStatus} />
                          </div>
                          <p className="text-xs text-[#2E1065]/75 mt-0.5">
                            {c.industry} · Reg: <span className="font-mono text-[11px]">{c.registrationNumber || 'N/A'}</span> · Docs: {c.verificationDocs.length}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 ml-auto">
                        <button
                          type="button"
                          disabled={c.verificationStatus === 'verified'}
                          onClick={() => {
                            adminVerifyCompany(c.id, 'verified', 'Documents verified');
                            showToast(`${c.name} verified.`);
                          }}
                          className="rounded-lg bg-[#3F0D12] px-3 py-1.5 text-xs font-semibold text-[#FEF2F2] hover:bg-[#5a141b] disabled:opacity-40 disabled:cursor-not-allowed transition"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            adminVerifyCompany(c.id, 'info_requested', 'Please upload GST certificate');
                            showToast(`Requested additional info from ${c.name}.`);
                          }}
                          className="rounded-lg border border-[#ebe0e0] bg-white px-3 py-1.5 text-xs font-semibold text-[#2E1065] hover:bg-[#F5F3FF]/60 transition"
                        >
                          Request Info
                        </button>
                        <button
                          type="button"
                          disabled={c.verificationStatus === 'rejected'}
                          onClick={() => {
                            adminVerifyCompany(c.id, 'rejected', 'Verification rejected');
                            showToast(`${c.name} rejected.`);
                          }}
                          className="rounded-lg border border-rose-200 bg-rose-50/70 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </SectionCard>
          </div>
        );
      })()}

      {activePage === 'jobs' && (
        <SectionCard title="Job Management" subtitle="Moderate submitted jobs and manage published listings">
          <div className="space-y-3">
            {db.jobs.map((j) => (
              <div key={j.id} className="rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/40 p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-[#3F0D12]">{j.title}</p>
                    <StatusBadge status={j.status} />
                  </div>
                  <p className="text-xs text-[#2E1065]/75 mt-0.5">{j.companyName} · {j.employmentType} · {j.location}</p>
                </div>
                <div className="flex gap-2">
                  {j.status !== 'published' && (
                    <button type="button" onClick={() => { adminModerateJob(j.id, 'published', 'Approved'); showToast('Job published.'); }} className="rounded-lg bg-[#3F0D12] px-3 py-1.5 text-xs font-semibold text-[#FEF2F2]">
                      Approve & Publish
                    </button>
                  )}
                  {j.status !== 'rejected' && (
                    <button type="button" onClick={() => { adminModerateJob(j.id, 'rejected', 'Does not meet guidelines'); showToast('Job rejected.'); }} className="rounded-lg border border-[#F87171]/60 px-3 py-1.5 text-xs font-semibold text-[#3F0D12]">
                      Reject
                    </button>
                  )}
                  {j.status === 'published' && (
                    <button type="button" onClick={() => { adminModerateJob(j.id, 'closed', 'Closed by admin'); showToast('Job closed.'); }} className="rounded-lg border border-[#ebe0e0] px-3 py-1.5 text-xs font-semibold">
                      Close
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {activePage === 'applications' && (() => {
        const interviewCount = db.applications.filter((a) => a.status === 'Interview Scheduled').length;
        const reviewCount = db.applications.filter((a) => a.status === 'Under Review' || a.status === 'Shortlisted').length;
        const offerCount = db.applications.filter((a) => a.status === 'Offer' || a.status === 'Hired').length;
        const q = appSearch.trim().toLowerCase();
        const filteredApps = db.applications
          .filter((a) => {
            const matchesQuery =
              !q ||
              a.candidateName.toLowerCase().includes(q) ||
              a.jobTitle.toLowerCase().includes(q) ||
              a.companyName.toLowerCase().includes(q);
            const matchesStatus = appStatusFilter === 'all' || a.status === appStatusFilter;
            return matchesQuery && matchesStatus;
          })
          .sort((a, b) => {
            const ta = new Date(a.appliedAt).getTime();
            const tb = new Date(b.appliedAt).getTime();
            return appSort === 'newest' ? tb - ta : ta - tb;
          });

        const exportCsv = () => {
          const headers = ['Candidate', 'Job Title', 'Company', 'Status', 'Applied Date'];
          const rows = filteredApps.map((a) => [
            `"${a.candidateName.replace(/"/g, '""')}"`,
            `"${a.jobTitle.replace(/"/g, '""')}"`,
            `"${a.companyName.replace(/"/g, '""')}"`,
            `"${a.status}"`,
            `"${new Date(a.appliedAt).toLocaleDateString()}"`,
          ]);
          const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
          const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `skillara-applications-${new Date().toISOString().slice(0, 10)}.csv`;
          link.click();
          URL.revokeObjectURL(url);
          showToast(`Exported ${filteredApps.length} application(s) to CSV.`);
        };

        const pipelineStages = ['Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Offer', 'Hired'];

        const getInitials = (name: string) =>
          name
            .split(' ')
            .filter(Boolean)
            .slice(0, 2)
            .map((p) => p[0]?.toUpperCase() ?? '')
            .join('');

        return (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-extrabold text-[#3F0D12]" style={{ fontFamily: "'Manrope', sans-serif" }}>
                  Application Monitoring
                </h1>
                <p className="text-sm text-[#2E1065]/75 mt-0.5">
                  Platform-wide recruitment oversight (private documents and messages protected).
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="rounded-full border border-[#ebe0e0] bg-white px-3 py-1 text-[#3F0D12]">
                  {db.applications.length} Total
                </span>
                <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-amber-800">
                  {reviewCount} In Review
                </span>
                <span className="rounded-full border border-[#A78BFA]/40 bg-[#F5F3FF] px-3 py-1 text-[#2E1065]">
                  {interviewCount} Interviews
                </span>
                {offerCount > 0 && (
                  <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-emerald-700">
                    {offerCount} Offers / Hired
                  </span>
                )}
              </div>
            </div>

            <SectionCard title="Recruitment Pipeline" subtitle={`Showing ${filteredApps.length} of ${db.applications.length} applications`}>
              <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-[#2E1065]/45 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={appSearch}
                    onChange={(e) => setAppSearch(e.target.value)}
                    placeholder="Search candidate, job title, or company..."
                    className="w-full rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/25 pl-9 pr-8 py-2 text-xs text-[#3F0D12] placeholder:text-[#2E1065]/45 focus:outline-none focus:border-[#3F0D12]/40 focus:bg-white transition"
                  />
                  {appSearch && (
                    <button
                      type="button"
                      onClick={() => setAppSearch('')}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#2E1065]/50 hover:text-[#3F0D12]"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={appStatusFilter}
                    onChange={(e) => setAppStatusFilter(e.target.value)}
                    className="rounded-xl border border-[#ebe0e0] bg-white px-3 py-2 text-xs font-semibold text-[#3F0D12] focus:outline-none focus:border-[#3F0D12]/40"
                  >
                    <option value="all">All Stages</option>
                    <option value="Applied">Applied</option>
                    <option value="Under Review">Under Review</option>
                    <option value="Shortlisted">Shortlisted</option>
                    <option value="Interview Scheduled">Interview Scheduled</option>
                    <option value="Offer">Offer</option>
                    <option value="Hired">Hired</option>
                    <option value="Rejected">Rejected</option>
                  </select>

                  <select
                    value={appSort}
                    onChange={(e) => setAppSort(e.target.value as 'newest' | 'oldest')}
                    className="rounded-xl border border-[#ebe0e0] bg-white px-3 py-2 text-xs font-semibold text-[#3F0D12] focus:outline-none focus:border-[#3F0D12]/40"
                  >
                    <option value="newest">Newest First</option>
                    <option value="oldest">Oldest First</option>
                  </select>

                  <button
                    type="button"
                    onClick={exportCsv}
                    disabled={filteredApps.length === 0}
                    className="rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/60 px-3 py-2 text-xs font-semibold text-[#3F0D12] hover:bg-[#FEF2F2] disabled:opacity-40 transition"
                  >
                    Export CSV
                  </button>
                </div>
              </div>

              {filteredApps.length === 0 ? (
                <EmptyState
                  title="No matching applications"
                  description="Try adjusting your search query or pipeline stage filter."
                />
              ) : (
                <div className="divide-y divide-[#ebe0e0] rounded-xl border border-[#ebe0e0] overflow-hidden bg-white">
                  {filteredApps.map((a) => {
                    const job = db.jobs.find((j) => j.id === a.jobId);
                    const linkedInterviews = db.interviews.filter((iv) => iv.applicationId === a.id);
                    const isExpanded = expandedAppId === a.id;
                    const stageIdx = pipelineStages.indexOf(a.status);

                    return (
                      <div key={a.id} className="transition-colors hover:bg-[#FEF2F2]/20">
                        <div className="p-4 flex flex-wrap items-center justify-between gap-4">
                          <div className="flex items-start gap-3 min-w-0">
                            <div className="h-9 w-9 rounded-full bg-[#FEF2F2] border border-[#ebe0e0] flex items-center justify-center text-xs font-extrabold text-[#3F0D12] shrink-0">
                              {getInitials(a.candidateName)}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-[#3F0D12] truncate">
                                {a.candidateName} <span className="text-[#2E1065]/45 font-normal">→</span> {a.jobTitle}
                              </p>
                              <p className="text-xs text-[#2E1065]/75 mt-0.5">
                                <span className="font-semibold text-[#2E1065]">{a.companyName}</span>
                                {job?.location ? ` · ${job.location}` : ''}
                                {' · '}Applied {new Date(a.appliedAt).toLocaleDateString()}
                                {linkedInterviews.length > 0 && (
                                  <span className="text-[#2E1065]/60">
                                    {' '}· {linkedInterviews.length} interview{linkedInterviews.length > 1 ? 's' : ''}
                                  </span>
                                )}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2.5 ml-auto">
                            <StatusBadge status={a.status} />
                            <button
                              type="button"
                              onClick={() => setExpandedAppId(isExpanded ? null : a.id)}
                              className="rounded-lg border border-[#ebe0e0] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#2E1065] hover:bg-[#F5F3FF]/60 transition"
                            >
                              {isExpanded ? 'Hide Details' : 'Details'}
                            </button>
                          </div>
                        </div>

                        {isExpanded && (
                          <div className="border-t border-[#ebe0e0]/70 bg-[#F5F3FF]/30 px-4 py-3.5 text-xs space-y-3">
                            {a.status !== 'Rejected' && (
                              <div>
                                <p className="text-[11px] font-bold uppercase tracking-wider text-[#2E1065]/60 mb-2">
                                  Pipeline Progress
                                </p>
                                <div className="flex flex-wrap items-center gap-1.5">
                                  {pipelineStages.map((stage, idx) => {
                                    const reached = stageIdx >= idx;
                                    return (
                                      <span
                                        key={stage}
                                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold border ${
                                          reached
                                            ? 'bg-[#3F0D12] text-[#FEF2F2] border-[#3F0D12]'
                                            : 'bg-white text-[#2E1065]/55 border-[#ebe0e0]'
                                        }`}
                                      >
                                        {stage}
                                      </span>
                                    );
                                  })}
                                </div>
                              </div>
                            )}

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                              <div className="rounded-lg border border-[#ebe0e0] bg-white p-2.5">
                                <p className="text-[10px] font-bold uppercase text-[#2E1065]/55">Role & Compensation</p>
                                <p className="font-semibold text-[#3F0D12] mt-0.5">
                                  {job?.employmentType || 'Full-time'} · {job?.workMode || 'Hybrid'}
                                </p>
                                {job?.location && <p className="text-[#2E1065]/75">{job.location}</p>}
                              </div>
                              <div className="rounded-lg border border-[#ebe0e0] bg-white p-2.5">
                                <p className="text-[10px] font-bold uppercase text-[#2E1065]/55">Interviews</p>
                                {linkedInterviews.length === 0 ? (
                                  <p className="text-[#2E1065]/70 mt-0.5">No interviews scheduled yet</p>
                                ) : (
                                  <p className="font-semibold text-[#3F0D12] mt-0.5">
                                    Scheduled · {new Date(linkedInterviews[0].scheduledDate).toLocaleString()}
                                  </p>
                                )}
                              </div>
                              <div className="rounded-lg border border-[#ebe0e0] bg-white p-2.5">
                                <p className="text-[10px] font-bold uppercase text-[#2E1065]/55">Privacy & Oversight</p>
                                <p className="text-[#2E1065]/75 mt-0.5">
                                  Private resumes and direct messages are protected.
                                </p>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </SectionCard>
          </div>
        );
      })()}

      {activePage === 'assessments' && (
        <AdminCodingManager adminId={currentUser?.id || 'admin'} showToast={showToast} />
      )}

      {activePage === 'communication' && (
        <AdminCommunicationPage
          announcements={db.announcements}
          tickets={db.tickets}
          onAnnounce={(title, msg, role) => {
            adminCreateAnnouncement(title, msg, role);
            showToast('Announcement published.');
          }}
          onUpdateTicket={(id, status) => {
            adminUpdateTicketStatus(id, status);
            showToast(`Ticket marked ${status}.`);
          }}
        />
      )}

      {activePage === 'payments' && (() => {
        const paidCount = db.payments.filter((p) => p.status === 'Paid').length;
        const refundedCount = db.payments.filter((p) => p.status === 'Refunded').length;
        const pendingPayCount = db.payments.filter((p) => p.status === 'Pending').length;
        const q = paymentSearch.trim().toLowerCase();
        const filteredPayments = db.payments.filter((p) => {
          const matchesQuery =
            !q ||
            p.companyName.toLowerCase().includes(q) ||
            p.planName.toLowerCase().includes(q) ||
            p.invoiceNumber.toLowerCase().includes(q);
          const matchesStatus = paymentStatusFilter === 'all' || p.status === paymentStatusFilter;
          return matchesQuery && matchesStatus;
        });

        const exportPaymentsCsv = () => {
          const headers = ['Invoice', 'Company', 'Plan', 'Amount (INR)', 'Status'];
          const rows = filteredPayments.map((p) => [
            `"${p.invoiceNumber}"`,
            `"${p.companyName.replace(/"/g, '""')}"`,
            `"${p.planName.replace(/"/g, '""')}"`,
            `${p.amount}`,
            `"${p.status}"`,
          ]);
          const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
          const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `skillara-payments-${new Date().toISOString().slice(0, 10)}.csv`;
          link.click();
          URL.revokeObjectURL(url);
          showToast(`Exported ${filteredPayments.length} transaction(s) to CSV.`);
        };

        return (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-extrabold text-[#3F0D12]" style={{ fontFamily: "'Manrope', sans-serif" }}>
                  Subscriptions & Payments
                </h1>
                <p className="text-sm text-[#2E1065]/75 mt-0.5">
                  Monitor verified transactions, subscription tiers, and issue or undo refunds.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-emerald-800">
                  ₹{totalRevenue.toLocaleString()} Verified
                </span>
                <span className="rounded-full border border-[#ebe0e0] bg-white px-3 py-1 text-[#3F0D12]">
                  {paidCount} Paid
                </span>
                {refundedCount > 0 && (
                  <span className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-rose-700">
                    {refundedCount} Refunded
                  </span>
                )}
                {pendingPayCount > 0 && (
                  <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-amber-800">
                    {pendingPayCount} Pending
                  </span>
                )}
              </div>
            </div>

            <SectionCard title="Transactions" subtitle={`Showing ${filteredPayments.length} of ${db.payments.length} invoices`}>
              <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-[#2E1065]/45 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={paymentSearch}
                    onChange={(e) => setPaymentSearch(e.target.value)}
                    placeholder="Search company, plan, or invoice..."
                    className="w-full rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/25 pl-9 pr-8 py-2 text-xs text-[#3F0D12] placeholder:text-[#2E1065]/45 focus:outline-none focus:border-[#3F0D12]/40 focus:bg-white transition"
                  />
                  {paymentSearch && (
                    <button
                      type="button"
                      onClick={() => setPaymentSearch('')}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#2E1065]/50 hover:text-[#3F0D12]"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex rounded-xl border border-[#ebe0e0] bg-[#F5F3FF]/40 p-0.5 text-xs">
                    {(['all', 'Paid', 'Refunded', 'Pending'] as const).map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setPaymentStatusFilter(status)}
                        className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                          paymentStatusFilter === status
                            ? 'bg-[#3F0D12] text-[#FEF2F2] shadow-xs'
                            : 'text-[#2E1065]/75 hover:text-[#3F0D12]'
                        }`}
                      >
                        {status === 'all' ? 'All' : status}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={exportPaymentsCsv}
                    disabled={filteredPayments.length === 0}
                    className="rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/60 px-3 py-1.5 text-xs font-semibold text-[#3F0D12] hover:bg-[#FEF2F2] disabled:opacity-40 transition"
                  >
                    Export CSV
                  </button>
                </div>
              </div>

              {filteredPayments.length === 0 ? (
                <EmptyState title="No matching transactions" description="Try adjusting your search or status filter." />
              ) : (
                <div className="divide-y divide-[#ebe0e0] rounded-xl border border-[#ebe0e0] overflow-hidden bg-white">
                  {filteredPayments.map((p) => (
                    <div key={p.id} className="p-4 flex flex-wrap items-center justify-between gap-4 text-xs hover:bg-[#FEF2F2]/20 transition-colors">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="h-9 w-9 rounded-xl bg-[#F5F3FF] border border-[#ebe0e0] flex items-center justify-center text-[#2E1065] shrink-0">
                          <CreditCard className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-bold text-[#3F0D12]">{p.companyName}</p>
                            <span className="rounded-md bg-[#F5F3FF] border border-[#A78BFA]/30 px-1.5 py-0.5 text-[10px] font-semibold text-[#2E1065]">
                              {p.planName}
                            </span>
                          </div>
                          <p className="text-[#2E1065]/75 mt-0.5">
                            <span className="font-mono text-[11px]">{p.invoiceNumber}</span> ·{' '}
                            <span className="font-semibold text-[#3F0D12]">₹{p.amount.toLocaleString()}</span>
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2.5 ml-auto">
                        <StatusBadge status={p.status} />
                        {p.status === 'Paid' ? (
                          <button
                            type="button"
                            onClick={() => {
                              adminUpdatePaymentStatus(p.id, 'Refunded');
                              showToast(`Refunded ${p.invoiceNumber}.`);
                            }}
                            className="rounded-lg border border-rose-200 bg-rose-50/70 px-3 py-1.5 font-semibold text-rose-700 hover:bg-rose-100 transition"
                          >
                            Refund
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              adminUpdatePaymentStatus(p.id, 'Paid');
                              showToast(`Marked ${p.invoiceNumber} as Paid.`);
                            }}
                            className="rounded-lg border border-[#ebe0e0] bg-white px-3 py-1.5 font-semibold text-[#2E1065] hover:bg-[#F5F3FF]/60 transition"
                          >
                            Undo (Mark Paid)
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </SectionCard>

            <SectionCard title="Active Subscription Plans" subtitle="Platform billing tiers available to companies">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {db.plans.map((plan) => (
                  <div key={plan.id} className="rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/25 p-4 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-extrabold text-[#3F0D12]">{plan.name}</p>
                        <span className="text-xs font-bold text-[#2E1065]">₹{plan.priceMonthly.toLocaleString()}/mo</span>
                      </div>
                      <ul className="mt-2.5 space-y-1 text-xs text-[#2E1065]/80">
                        {plan.features.slice(0, 3).map((feat) => (
                          <li key={feat} className="flex items-center gap-1.5">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#3F0D12]" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </SectionCard>
          </div>
        );
      })()}

      {activePage === 'analytics' && (() => {
        const verifiedCompaniesCount = db.companies.filter((c) => c.verificationStatus === 'verified').length;
        const totalApps = db.applications.length || 1;
        const stages = [
          { label: 'Applied', count: db.applications.filter((a) => a.status === 'Applied').length, color: 'bg-slate-400' },
          { label: 'Under Review', count: db.applications.filter((a) => a.status === 'Under Review').length, color: 'bg-amber-400' },
          { label: 'Shortlisted', count: db.applications.filter((a) => a.status === 'Shortlisted').length, color: 'bg-violet-500' },
          { label: 'Interview Scheduled', count: db.applications.filter((a) => a.status === 'Interview Scheduled').length, color: 'bg-indigo-500' },
          { label: 'Offer', count: db.applications.filter((a) => a.status === 'Offer').length, color: 'bg-emerald-500' },
          { label: 'Hired', count: db.applications.filter((a) => a.status === 'Hired').length, color: 'bg-emerald-600' },
          { label: 'Rejected', count: db.applications.filter((a) => a.status === 'Rejected').length, color: 'bg-rose-400' },
        ];

        const exportAnalyticsCsv = () => {
          const rows = [
            ['Metric', 'Value'],
            ['Total Users', `${db.users.length}`],
            ['Candidates', `${candidatesCount}`],
            ['Companies', `${companiesCount}`],
            ['Verified Companies', `${verifiedCompaniesCount}`],
            ['Published Jobs', `${publishedJobs}`],
            ['Pending Jobs', `${pendingJobs}`],
            ['Total Applications', `${db.applications.length}`],
            ['Coding Submissions', `${db.submissions.length}`],
            ['Verified Revenue (INR)', `${totalRevenue}`],
            ['Open Support Tickets', `${openTickets}`],
          ];
          const csv = rows.map((r) => r.join(',')).join('\n');
          const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `skillara-analytics-${new Date().toISOString().slice(0, 10)}.csv`;
          link.click();
          URL.revokeObjectURL(url);
          showToast('Platform analytics report exported.');
        };

        return (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-extrabold text-[#3F0D12]" style={{ fontFamily: "'Manrope', sans-serif" }}>
                  Platform Reports & Analytics
                </h1>
                <p className="text-sm text-[#2E1065]/75 mt-0.5">
                  Real-time aggregated metrics across users, hiring pipeline, and revenue.
                </p>
              </div>
              <button
                type="button"
                onClick={exportAnalyticsCsv}
                className="rounded-xl border border-[#ebe0e0] bg-white px-3.5 py-2 text-xs font-semibold text-[#3F0D12] hover:bg-[#FEF2F2]/60 transition"
              >
                Export Report CSV
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard label="Candidates" value={candidatesCount} hint={`${db.users.length} total users`} icon={Users} accent="ruby" />
              <StatCard label="Verified Companies" value={verifiedCompaniesCount} hint={`${companiesCount} registered`} icon={Building2} accent="coral" />
              <StatCard label="Total Applications" value={db.applications.length} hint={`${publishedJobs} published jobs`} icon={FileCheck2} accent="purple" />
              <StatCard label="Coding Submissions" value={db.submissions.length} hint={`${db.assessments.length} assessments`} icon={Code2} accent="purple" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <SectionCard title="Hiring Pipeline Breakdown" subtitle="Distribution of applications by current stage">
                <div className="space-y-3">
                  {stages.map((s) => {
                    const pct = Math.round((s.count / totalApps) * 100);
                    return (
                      <div key={s.label} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="font-semibold text-[#3F0D12]">{s.label}</span>
                          <span className="text-[#2E1065]/75 font-medium">
                            {s.count} ({db.applications.length ? pct : 0}%)
                          </span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-[#F5F3FF] overflow-hidden">
                          <div
                            className={`h-full rounded-full ${s.color} transition-all duration-300`}
                            style={{ width: `${db.applications.length ? pct : 0}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </SectionCard>

              <SectionCard title="Platform Operations Summary" subtitle="Jobs, support, and verified revenue">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/30 p-3.5">
                    <p className="text-[11px] font-bold uppercase text-[#2E1065]/60">Job Postings</p>
                    <p className="text-xl font-extrabold text-[#3F0D12] mt-1">{db.jobs.length}</p>
                    <p className="text-[#2E1065]/75 mt-0.5">{publishedJobs} published · {pendingJobs} pending</p>
                  </div>
                  <div className="rounded-xl border border-[#ebe0e0] bg-[#F5F3FF]/40 p-3.5">
                    <p className="text-[11px] font-bold uppercase text-[#2E1065]/60">Verified Revenue</p>
                    <p className="text-xl font-extrabold text-[#3F0D12] mt-1">₹{totalRevenue.toLocaleString()}</p>
                    <p className="text-[#2E1065]/75 mt-0.5">{db.payments.length} total invoices</p>
                  </div>
                  <div className="rounded-xl border border-[#ebe0e0] bg-[#F5F3FF]/40 p-3.5">
                    <p className="text-[11px] font-bold uppercase text-[#2E1065]/60">Support Tickets</p>
                    <p className="text-xl font-extrabold text-[#3F0D12] mt-1">{db.tickets.length}</p>
                    <p className="text-[#2E1065]/75 mt-0.5">{openTickets} open · {db.tickets.length - openTickets} resolved</p>
                  </div>
                  <div className="rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/30 p-3.5">
                    <p className="text-[11px] font-bold uppercase text-[#2E1065]/60">Audit Events</p>
                    <p className="text-xl font-extrabold text-[#3F0D12] mt-1">{db.auditLogs.length}</p>
                    <p className="text-[#2E1065]/75 mt-0.5">{db.announcements.length} announcements sent</p>
                  </div>
                </div>
              </SectionCard>
            </div>
          </div>
        );
      })()}

      {activePage === 'profile' && (
        <div className="space-y-5">
          <div>
            <h1 className="text-2xl font-extrabold text-[#3F0D12]" style={{ fontFamily: "'Manrope', sans-serif" }}>
              Admin Profile
            </h1>
            <p className="text-sm text-[#2E1065]/75 mt-0.5">
              Account details and administrative privileges.
            </p>
          </div>

          <SectionCard title="Administrator Account" subtitle="Signed-in profile information">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-[#3F0D12] to-[#2E1065] text-[#FEF2F2] flex items-center justify-center text-lg font-extrabold shadow-sm">
                  {currentUser.name
                    .split(' ')
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((p) => p[0]?.toUpperCase() ?? '')
                    .join('')}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-base font-extrabold text-[#3F0D12]">{currentUser.name}</p>
                    <StatusBadge status={currentUser.status} />
                  </div>
                  <p className="text-xs text-[#2E1065]/75 mt-0.5">{currentUser.email}</p>
                  <p className="text-[11px] text-[#2E1065]/60 mt-1">
                    Role: <span className="font-semibold capitalize text-[#3F0D12]">{currentUser.role}</span>
                    {currentUser.lastLoginAt && ` · Last login ${new Date(currentUser.lastLoginAt).toLocaleString()}`}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActivePage('security')}
                  className="rounded-xl border border-[#ebe0e0] bg-white px-3.5 py-2 text-xs font-semibold text-[#3F0D12] hover:bg-[#FEF2F2]/60 transition"
                >
                  System & Security
                </button>
                <button
                  type="button"
                  onClick={() => setActivePage('dashboard')}
                  className="rounded-xl bg-[#3F0D12] px-3.5 py-2 text-xs font-semibold text-[#FEF2F2] hover:bg-[#5a141b] transition"
                >
                  Back to Dashboard
                </button>
              </div>
            </div>
            <div className="mt-5 pt-4 border-t border-[#ebe0e0] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div className="rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/30 p-3">
                <p className="text-[10px] font-bold uppercase text-[#2E1065]/55">Account ID</p>
                <p className="font-mono font-semibold text-[#3F0D12] mt-0.5">{currentUser.id}</p>
              </div>
              <div className="rounded-xl border border-[#ebe0e0] bg-[#F5F3FF]/40 p-3">
                <p className="text-[10px] font-bold uppercase text-[#2E1065]/55">Member Since</p>
                <p className="font-semibold text-[#3F0D12] mt-0.5">{new Date(currentUser.createdAt).toLocaleDateString()}</p>
              </div>
              <div className="rounded-xl border border-[#ebe0e0] bg-[#F5F3FF]/40 p-3">
                <p className="text-[10px] font-bold uppercase text-[#2E1065]/55">Last Login</p>
                <p className="font-semibold text-[#3F0D12] mt-0.5">
                  {currentUser.lastLoginAt ? new Date(currentUser.lastLoginAt).toLocaleString() : 'Active now'}
                </p>
              </div>
              <div className="rounded-xl border border-[#ebe0e0] bg-emerald-50/60 p-3">
                <p className="text-[10px] font-bold uppercase text-emerald-800/70">Session Sync</p>
                <p className="font-semibold text-emerald-800 mt-0.5">Real-Time Active</p>
              </div>
            </div>
          </SectionCard>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <SectionCard title="Administrative Privileges" subtitle="Active platform-wide permissions">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                {[
                  'User & Role Management',
                  'Company Verification',
                  'Job Moderation & Publishing',
                  'Coding Assessments & Library',
                  'Subscriptions & Refunds',
                  'System Health & Audit Logs',
                ].map((perm) => (
                  <div key={perm} className="flex items-center gap-2 rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/25 px-3 py-2.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
                    <span className="font-semibold text-[#3F0D12]">{perm}</span>
                  </div>
                ))}
              </div>
            </SectionCard>

            <SectionCard title="Your Recent Activity" subtitle="Latest actions performed by this account">
              {db.auditLogs.filter((l) => l.actorName === currentUser.name).length === 0 ? (
                <EmptyState title="No recent activity" description="Actions you take will appear here." />
              ) : (
                <div className="space-y-2">
                  {db.auditLogs
                    .filter((l) => l.actorName === currentUser.name)
                    .slice(0, 5)
                    .map((log) => (
                      <div key={log.id} className="rounded-xl border border-[#ebe0e0] bg-[#F5F3FF]/40 p-3 text-xs">
                        <div className="flex justify-between gap-2">
                          <span className="font-bold text-[#3F0D12]">{log.action}</span>
                          <span className="text-[11px] text-[#2E1065]/60">{new Date(log.timestamp).toLocaleString()}</span>
                        </div>
                        <p className="text-[#2E1065]/80 mt-0.5">{log.details}</p>
                      </div>
                    ))}
                </div>
              )}
            </SectionCard>
          </div>
        </div>
      )}

      {activePage === 'security' && (() => {
        const suspendedUsersCount = db.users.filter((u) => u.status === 'suspended').length;
        const q = auditSearch.trim().toLowerCase();
        const filteredLogs = db.auditLogs.filter(
          (log) =>
            !q ||
            log.action.toLowerCase().includes(q) ||
            log.details.toLowerCase().includes(q) ||
            log.actorName.toLowerCase().includes(q)
        );

        const exportAuditCsv = () => {
          const headers = ['Action', 'Details', 'Actor', 'Timestamp'];
          const rows = filteredLogs.map((l) => [
            `"${l.action}"`,
            `"${l.details.replace(/"/g, '""')}"`,
            `"${l.actorName.replace(/"/g, '""')}"`,
            `"${new Date(l.timestamp).toLocaleString()}"`,
          ]);
          const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
          const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `skillara-audit-logs-${new Date().toISOString().slice(0, 10)}.csv`;
          link.click();
          URL.revokeObjectURL(url);
          showToast(`Exported ${filteredLogs.length} audit log(s).`);
        };

        return (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-extrabold text-[#3F0D12]" style={{ fontFamily: "'Manrope', sans-serif" }}>
                  System & Security
                </h1>
                <p className="text-sm text-[#2E1065]/75 mt-0.5">
                  Monitor platform health, real-time sync status, and immutable audit logs.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-emerald-700">
                  Sync Active · {lastSyncedAt.toLocaleTimeString()}
                </span>
                <span className="rounded-full border border-[#ebe0e0] bg-white px-3 py-1 text-[#3F0D12]">
                  {db.auditLogs.length} Audit Events
                </span>
                {suspendedUsersCount > 0 && (
                  <span className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-rose-700">
                    {suspendedUsersCount} Suspended
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="rounded-2xl border border-[#ebe0e0] bg-white p-4">
                <p className="text-[11px] font-bold uppercase text-[#2E1065]/60">Real-Time Sync</p>
                <p className="text-sm font-extrabold text-[#3F0D12] mt-1">BroadcastChannel + Storage</p>
                <p className="text-[#2E1065]/75 mt-0.5">All open tabs stay synchronized automatically.</p>
              </div>
              <div className="rounded-2xl border border-[#ebe0e0] bg-white p-4">
                <p className="text-[11px] font-bold uppercase text-[#2E1065]/60">Access Control</p>
                <p className="text-sm font-extrabold text-[#3F0D12] mt-1">Role-Based (RBAC)</p>
                <p className="text-[#2E1065]/75 mt-0.5">
                  {db.users.filter((u) => u.role === 'admin').length} admin(s) · {suspendedUsersCount} suspended
                </p>
              </div>
              <div className="rounded-2xl border border-[#ebe0e0] bg-white p-4">
                <p className="text-[11px] font-bold uppercase text-[#2E1065]/60">Database State</p>
                <p className="text-sm font-extrabold text-[#3F0D12] mt-1">Healthy & Persisted</p>
                <p className="text-[#2E1065]/75 mt-0.5">
                  {db.users.length} users · {db.jobs.length} jobs · {db.applications.length} applications
                </p>
              </div>
            </div>

            <SectionCard
              title="System Health & Audit Logs"
              subtitle={`Showing ${filteredLogs.length} of ${db.auditLogs.length} administrative and security events`}
              action={
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={exportAuditCsv}
                    disabled={filteredLogs.length === 0}
                    className="rounded-xl border border-[#ebe0e0] bg-white px-3 py-1.5 text-xs font-semibold text-[#3F0D12] hover:bg-[#FEF2F2]/60 disabled:opacity-40 transition"
                  >
                    Export CSV
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      resetDemoDatabase();
                      showToast('Demo database reset to initial seed.');
                    }}
                    className="rounded-xl border border-rose-200 bg-rose-50/70 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition"
                  >
                    Reset Demo Data
                  </button>
                </div>
              }
            >
              <div className="mb-4 relative max-w-md">
                <Search className="w-4 h-4 text-[#2E1065]/45 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={auditSearch}
                  onChange={(e) => setAuditSearch(e.target.value)}
                  placeholder="Search audit action, details, or actor..."
                  className="w-full rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/25 pl-9 pr-8 py-2 text-xs text-[#3F0D12] placeholder:text-[#2E1065]/45 focus:outline-none focus:border-[#3F0D12]/40 focus:bg-white transition"
                />
                {auditSearch && (
                  <button
                    type="button"
                    onClick={() => setAuditSearch('')}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#2E1065]/50 hover:text-[#3F0D12]"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {filteredLogs.length === 0 ? (
                <EmptyState title="No matching audit logs" description="Try adjusting your search query." />
              ) : (
                <div className="divide-y divide-[#ebe0e0] rounded-xl border border-[#ebe0e0] overflow-hidden bg-white">
                  {filteredLogs.map((log) => (
                    <div key={log.id} className="p-3.5 text-xs flex flex-wrap items-center justify-between gap-2 hover:bg-[#F5F3FF]/30 transition-colors">
                      <div className="flex flex-wrap items-center gap-2 min-w-0">
                        <span className="rounded-md bg-[#F5F3FF] border border-[#A78BFA]/30 px-2 py-0.5 font-mono text-[11px] font-bold text-[#3F0D12]">
                          {log.action}
                        </span>
                        <span className="text-[#2E1065]/85">{log.details}</span>
                      </div>
                      <span className="text-[11px] text-[#2E1065]/60 shrink-0">
                        {log.actorName} · {new Date(log.timestamp).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </SectionCard>
          </div>
        );
      })()}
    </DashboardShell>
  );
}

export function AdminAssessmentsPage({
  assessments,
  submissions,
  onSave,
}: {
  assessments: ReturnType<typeof usePortal>['db']['assessments'];
  submissions: ReturnType<typeof usePortal>['db']['submissions'];
  onSave: (asm: Partial<ReturnType<typeof usePortal>['db']['assessments'][0]>) => void;
}) {
  const [title, setTitle] = useState('');
  const [prompt, setPrompt] = useState('');

  return (
    <div className="space-y-6">
      <SectionCard title="Create Coding Challenge" subtitle="Add assessments for candidates">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!title.trim()) return;
            onSave({ title, prompt, category: 'DSA', difficulty: 'Medium', durationMinutes: 30, active: true });
            setTitle('');
            setPrompt('');
          }}
          className="space-y-3"
        >
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Challenge Title" className="w-full rounded-xl border border-[#ebe0e0] px-3 py-2 text-sm" />
          <textarea rows={2} value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Problem statement..." className="w-full rounded-xl border border-[#ebe0e0] px-3 py-2 text-sm" />
          <button type="submit" className="rounded-xl bg-[#3F0D12] px-4 py-2 text-xs font-semibold text-[#FEF2F2]">
            Publish Challenge
          </button>
        </form>
      </SectionCard>

      <SectionCard title="Active Assessments" subtitle={`${submissions.length} total submissions`}>
        <div className="space-y-2">
          {assessments.map((a) => (
            <div key={a.id} className="rounded-xl border border-[#ebe0e0] p-3 flex items-center justify-between text-xs">
              <div>
                <p className="font-bold text-[#3F0D12]">{a.title}</p>
                <p className="text-[#2E1065]/75">{a.category} · {a.difficulty} · {a.durationMinutes}m</p>
              </div>
              <StatusBadge status={a.active ? 'Active' : 'Closed'} />
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}

function AdminCommunicationPage({
  announcements,
  tickets,
  onAnnounce,
  onUpdateTicket,
}: {
  announcements: ReturnType<typeof usePortal>['db']['announcements'];
  tickets: ReturnType<typeof usePortal>['db']['tickets'];
  onAnnounce: (title: string, msg: string, role: 'all' | UserRole) => void;
  onUpdateTicket: (id: string, status: ReturnType<typeof usePortal>['db']['tickets'][0]['status']) => void;
}) {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [audience, setAudience] = useState<'all' | UserRole>('all');
  const [ticketFilter, setTicketFilter] = useState<'all' | 'open' | 'resolved'>('all');

  const openTicketsCount = tickets.filter((t) => t.status !== 'Resolved').length;
  const resolvedTicketsCount = tickets.filter((t) => t.status === 'Resolved').length;
  const filteredTickets = tickets.filter((t) => {
    if (ticketFilter === 'open') return t.status !== 'Resolved';
    if (ticketFilter === 'resolved') return t.status === 'Resolved';
    return true;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#3F0D12]" style={{ fontFamily: "'Manrope', sans-serif" }}>
            Communication Center
          </h1>
          <p className="text-sm text-[#2E1065]/75 mt-0.5">
            Broadcast platform announcements and manage support tickets.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="rounded-full border border-[#ebe0e0] bg-white px-3 py-1 text-[#3F0D12]">
            {announcements.length} Announcements
          </span>
          {openTicketsCount > 0 && (
            <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-amber-800">
              {openTicketsCount} Open Tickets
            </span>
          )}
          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-emerald-700">
            {resolvedTicketsCount} Resolved
          </span>
        </div>
      </div>

      <SectionCard title="Publish Platform Announcement" subtitle="Send real-time notices to candidates, companies, or everyone">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!title.trim() || !message.trim()) return;
            onAnnounce(title, message, audience);
            setTitle('');
            setMessage('');
          }}
          className="space-y-3 text-xs"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold text-[#2E1065]/75 mb-1">Announcement Title</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Scheduled Maintenance or New Feature"
                className="w-full rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/25 px-3 py-2 text-sm text-[#3F0D12] focus:outline-none focus:border-[#3F0D12]/40 focus:bg-white transition"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#2E1065]/75 mb-1">Target Audience</label>
              <select
                value={audience}
                onChange={(e) => setAudience(e.target.value as 'all' | UserRole)}
                className="w-full rounded-xl border border-[#ebe0e0] bg-white px-3 py-2 text-sm text-[#3F0D12] focus:outline-none focus:border-[#3F0D12]/40"
              >
                <option value="all">All Users</option>
                <option value="candidate">Candidates Only</option>
                <option value="company">Companies Only</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#2E1065]/75 mb-1">Message</label>
            <textarea
              rows={2}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your announcement message..."
              className="w-full rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/25 px-3 py-2 text-sm text-[#3F0D12] focus:outline-none focus:border-[#3F0D12]/40 focus:bg-white transition"
            />
          </div>
          <div className="flex justify-end">
            <button type="submit" className="rounded-xl bg-[#3F0D12] px-4 py-2 text-xs font-semibold text-[#FEF2F2] hover:bg-[#5a141b] transition">
              Broadcast Announcement
            </button>
          </div>
        </form>
      </SectionCard>

      <SectionCard title="Recent Announcements" subtitle="Latest platform-wide broadcasts">
        {announcements.length === 0 ? (
          <EmptyState title="No announcements yet" description="Broadcast an announcement above to notify users." />
        ) : (
          <div className="divide-y divide-[#ebe0e0] rounded-xl border border-[#ebe0e0] overflow-hidden bg-white">
            {announcements.slice(0, 5).map((a) => (
              <div key={a.id} className="p-3.5 flex flex-wrap items-start justify-between gap-3 text-xs hover:bg-[#F5F3FF]/30 transition-colors">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-bold text-[#3F0D12]">{a.title}</p>
                    <span className="rounded-md bg-[#F5F3FF] border border-[#A78BFA]/30 px-1.5 py-0.5 text-[10px] font-semibold capitalize text-[#2E1065]">
                      {a.targetRole === 'all' ? 'All Users' : a.targetRole}
                    </span>
                  </div>
                  <p className="text-[#2E1065]/80 mt-0.5">{a.message}</p>
                </div>
                <span className="text-[11px] text-[#2E1065]/55 shrink-0">
                  {new Date(a.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      <SectionCard title="Support Tickets" subtitle={`Showing ${filteredTickets.length} of ${tickets.length} requests`}>
        <div className="mb-3 flex justify-end">
          <div className="inline-flex rounded-xl border border-[#ebe0e0] bg-[#F5F3FF]/40 p-0.5 text-xs">
            {([
              { id: 'all', label: 'All' },
              { id: 'open', label: 'Open' },
              { id: 'resolved', label: 'Resolved' },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTicketFilter(tab.id)}
                className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                  ticketFilter === tab.id
                    ? 'bg-[#3F0D12] text-[#FEF2F2] shadow-xs'
                    : 'text-[#2E1065]/75 hover:text-[#3F0D12]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filteredTickets.length === 0 ? (
          <EmptyState title="No support tickets" description="No tickets match the selected filter." />
        ) : (
          <div className="divide-y divide-[#ebe0e0] rounded-xl border border-[#ebe0e0] overflow-hidden bg-white">
            {filteredTickets.map((t) => (
              <div key={t.id} className="p-4 flex flex-wrap items-center justify-between gap-3 text-xs hover:bg-[#FEF2F2]/20 transition-colors">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-bold text-[#3F0D12]">{t.subject}</p>
                    <span className="rounded-md bg-[#F5F3FF] border border-[#A78BFA]/30 px-1.5 py-0.5 text-[10px] font-semibold capitalize text-[#2E1065]">
                      {t.userRole}
                    </span>
                  </div>
                  <p className="text-[#2E1065]/75 mt-0.5">
                    <span className="font-semibold text-[#2E1065]">{t.userName}</span> — {t.description}
                  </p>
                </div>
                <div className="flex items-center gap-2 ml-auto">
                  <StatusBadge status={t.status} />
                  {t.status !== 'Resolved' ? (
                    <button
                      type="button"
                      onClick={() => onUpdateTicket(t.id, 'Resolved')}
                      className="rounded-lg bg-[#3F0D12] px-3 py-1.5 font-semibold text-[#FEF2F2] hover:bg-[#5a141b] transition"
                    >
                      Resolve
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onUpdateTicket(t.id, 'Open')}
                      className="rounded-lg border border-[#ebe0e0] bg-white px-3 py-1.5 font-semibold text-[#2E1065] hover:bg-[#F5F3FF]/60 transition"
                    >
                      Undo (Reopen)
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}
