import React, { useState } from 'react';
import {
  Bell,
  ChevronRight,
  Home,
  LogOut,
  Menu,
  Search,
  X,
} from 'lucide-react';
import { UserRole } from '../../types/dashboard';

export interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

interface DashboardShellProps {
  role: UserRole;
  roleLabel: string;
  userName: string;
  userEmail: string;
  navItems: NavItem[];
  activePage: string;
  onSelectPage: (pageId: string) => void;
  unreadNotifications: number;
  onLogout: () => void;
  onBackToLanding: () => void;
  searchValue?: string;
  onSearchChange?: (val: string) => void;
  searchPlaceholder?: string;
  children: React.ReactNode;
}

export function DashboardShell({
  role,
  roleLabel,
  userName,
  userEmail,
  navItems,
  activePage,
  onSelectPage,
  unreadNotifications,
  onLogout,
  onBackToLanding,
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search...',
  children,
}: DashboardShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const currentNav = navItems.find((n) => n.id === activePage);

  const roleBadgeColor =
    role === 'admin'
      ? 'bg-[#2E1065] text-[#FEF2F2]'
      : role === 'company'
      ? 'bg-[#3F0D12] text-[#FEF2F2]'
      : 'bg-[#F5F3FF] text-[#2E1065] border border-[#A78BFA]/40';

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#fffbff] border-r border-[#ebe0e0]">
      <div>
        {/* Brand Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#ebe0e0]">
          <button
            type="button"
            onClick={onBackToLanding}
            className="flex items-baseline gap-2 text-left group"
          >
            <span className="font-display text-2xl font-bold text-[#3F0D12] group-hover:opacity-80 transition">
              Skillara
            </span>
            <span className="font-handwritten text-sm text-[#2E1065]">
              Dream. Apply. Grow.
            </span>
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-[#3F0D12] hover:bg-[#F5F3FF]"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Role Pill */}
        <div className="px-5 pt-4 pb-2">
          <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold tracking-wide ${roleBadgeColor}`}>
            {roleLabel}
          </span>
        </div>

        {/* Navigation Links */}
        <nav className="px-3 py-2 space-y-1" aria-label={`${roleLabel} navigation`}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.id === activePage;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectPage(item.id);
                  setMobileOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                  isActive
                    ? 'bg-[#3F0D12] text-[#FEF2F2] shadow-xs'
                    : 'text-[#3F0D12]/80 hover:bg-[#F5F3FF] hover:text-[#2E1065]'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-[#F87171]' : 'text-[#A78BFA]'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span
                    className={`ml-2 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      isActive
                        ? 'bg-[#F87171] text-[#3F0D12]'
                        : 'bg-[#F5F3FF] text-[#2E1065] border border-[#A78BFA]/40'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom User & Logout */}
      <div className="p-3 border-t border-[#ebe0e0] space-y-2.5">
        <button
          type="button"
          onClick={() => {
            const target = navItems.some((n) => n.id === 'profile') || role === 'admin' ? 'profile' : 'security';
            onSelectPage(target);
            setMobileOpen(false);
          }}
          title="Open Profile"
          className="w-full text-left group relative overflow-hidden rounded-2xl border border-white/70 bg-gradient-to-br from-[#fffbff]/90 via-[#F5F3FF]/80 to-[#FEF2F2]/90 backdrop-blur-md p-3 transition-all duration-300 ease-out shadow-[4px_4px_12px_rgba(63,13,18,0.08),-3px_-3px_10px_rgba(255,255,255,0.95),inset_0_1px_1px_rgba(255,255,255,0.8)] hover:-translate-y-0.5 hover:shadow-[6px_8px_18px_rgba(46,16,101,0.14),-3px_-3px_12px_rgba(255,255,255,1),inset_0_1px_2px_rgba(167,139,250,0.35)] active:translate-y-0 active:shadow-[inset_2px_2px_6px_rgba(63,13,18,0.12)]"
        >
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 shrink-0 rounded-xl bg-gradient-to-br from-[#3F0D12] to-[#2E1065] text-[#FEF2F2] flex items-center justify-center text-xs font-extrabold shadow-[2px_3px_8px_rgba(63,13,18,0.28)] group-hover:scale-105 transition-transform">
              {userName
                .split(' ')
                .map((n) => n[0])
                .slice(0, 2)
                .join('')
                .toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-[#3F0D12] truncate group-hover:text-[#2E1065] transition-colors">
                {userName}
              </p>
              <p className="text-[11px] text-[#2E1065]/70 truncate">{userEmail}</p>
            </div>
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#A78BFA] opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
          </div>
        </button>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onBackToLanding}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#ebe0e0] bg-[#fffbff] px-2.5 py-2 text-xs font-semibold text-[#3F0D12] hover:bg-[#F5F3FF] transition"
          >
            <Home className="h-3.5 w-3.5 text-[#A78BFA]" />
            Home
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#FEF2F2] border border-[#F87171]/40 px-2.5 py-2 text-xs font-semibold text-[#3F0D12] hover:bg-[#F87171] hover:text-white transition"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FEF2F2] text-[#3F0D12] flex" style={{ fontFamily: "'DM Sans', 'Manrope', sans-serif" }}>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen overflow-y-auto">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#3F0D12]/30 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-68 max-w-[85vw] h-full overflow-y-auto">
            {SidebarContent}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Compact Top Navigation */}
        <header className="sticky top-0 z-30 bg-[#fffbff]/90 backdrop-blur-md border-b border-[#ebe0e0] px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[#ebe0e0] text-[#3F0D12] hover:bg-[#F5F3FF]"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <nav className="flex items-center gap-1.5 text-xs sm:text-sm text-[#2E1065]/70 truncate" aria-label="Breadcrumb">
              <span className="font-semibold text-[#3F0D12]">Skillara</span>
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#A78BFA]" />
              <span className="hidden sm:inline">{roleLabel}</span>
              <ChevronRight className="hidden sm:inline h-3.5 w-3.5 shrink-0 text-[#A78BFA]" />
              <span className="font-semibold text-[#2E1065] truncate">
                {currentNav?.label ?? 'Dashboard'}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            {onSearchChange && (
              <div className="hidden md:flex items-center gap-2 rounded-xl border border-[#ebe0e0] bg-[#FEF2F2]/60 px-3 py-1.5 w-56 lg:w-64">
                <Search className="h-4 w-4 text-[#A78BFA]" />
                <input
                  type="text"
                  value={searchValue ?? ''}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="w-full bg-transparent text-xs text-[#3F0D12] placeholder:text-[#3F0D12]/45 focus:outline-none"
                />
              </div>
            )}

            <button
              type="button"
              onClick={() => onSelectPage('notifications')}
              className="relative p-2 rounded-xl border border-[#ebe0e0] bg-[#fffbff] text-[#3F0D12] hover:bg-[#F5F3FF] transition"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4 text-[#2E1065]" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-1 -right-1 h-4 min-w-4 px-1 rounded-full bg-[#F87171] text-[#3F0D12] text-[10px] font-bold flex items-center justify-center">
                  {unreadNotifications}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  accent = 'ruby',
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: React.ComponentType<{ className?: string }>;
  accent?: 'ruby' | 'purple' | 'coral';
}) {
  const iconBg =
    accent === 'coral'
      ? 'bg-[#FEF2F2] text-[#F87171]'
      : accent === 'purple'
      ? 'bg-[#F5F3FF] text-[#2E1065]'
      : 'bg-[#3F0D12]/10 text-[#3F0D12]';

  return (
    <div className="rounded-2xl border border-[#ebe0e0] bg-[#fffbff] p-4 shadow-2xs flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-xs font-medium text-[#2E1065]/70 truncate">{label}</p>
        <p className="mt-1 text-2xl font-extrabold text-[#3F0D12]" style={{ fontFamily: "'Manrope', sans-serif" }}>
          {value}
        </p>
        {hint && <p className="mt-1 text-[11px] text-[#3F0D12]/60 truncate">{hint}</p>}
      </div>
      <div className={`p-2.5 rounded-xl shrink-0 ${iconBg}`}>
        <Icon className="h-5 w-5" />
      </div>
    </div>
  );
}

export function SectionCard({
  title,
  subtitle,
  action,
  children,
  className = '',
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-2xl border border-[#ebe0e0] bg-[#fffbff] p-5 shadow-2xs ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-base font-bold text-[#3F0D12]" style={{ fontFamily: "'Manrope', sans-serif" }}>
            {title}
          </h2>
          {subtitle && <p className="text-xs text-[#2E1065]/70 mt-0.5">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const s = status.toLowerCase();
  let cls = 'bg-[#F5F3FF] text-[#2E1065] border-[#A78BFA]/40';
  if (['published', 'verified', 'active', 'hired', 'accepted', 'passed', 'paid', 'resolved', 'selected', 'shortlisted'].includes(s)) {
    cls = 'bg-emerald-50 text-emerald-800 border-emerald-200';
  } else if (['rejected', 'suspended', 'closed', 'failed', 'declined', 'withdrawn', 'cancelled'].includes(s)) {
    cls = 'bg-[#FEF2F2] text-[#3F0D12] border-[#F87171]/60';
  } else if (['pending', 'pending_approval', 'under review', 'interview scheduled', 'open', 'in progress'].includes(s)) {
    cls = 'bg-amber-50 text-amber-800 border-amber-200';
  }
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${cls}`}>
      {status.replace(/_/g, ' ')}
    </span>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-[#A78BFA]/50 bg-[#F5F3FF]/50 p-8 text-center">
      <p className="text-sm font-bold text-[#3F0D12]">{title}</p>
      <p className="mt-1 text-xs text-[#2E1065]/70 max-w-md mx-auto">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
