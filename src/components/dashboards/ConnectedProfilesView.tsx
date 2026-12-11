import React, { useCallback, useEffect, useState } from 'react';
import {
  Github,
  Linkedin,
  Code2,
  RefreshCw,
  ExternalLink,
  Unlink,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  CheckCircle2,
  ShieldCheck,
  Copy,
} from 'lucide-react';
import {
  integrationsApi,
  type IntegrationRecord,
  type IntegrationsConfig,
  type ProviderName,
} from '../../services/integrationsApi';
import { SectionCard, StatusBadge } from './DashboardShell';

interface ConnectedProfilesViewProps {
  candidateId: string;
  showToast: (msg: string) => void;
}

function formatSyncTime(iso: string | null): string {
  if (!iso) return 'Never synced';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Unknown';
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const ConnectedProfilesView: React.FC<ConnectedProfilesViewProps> = ({
  candidateId,
  showToast,
}) => {
  const [integrations, setIntegrations] = useState<IntegrationRecord[]>([]);
  const [config, setConfig] = useState<IntegrationsConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState<Record<string, boolean>>({});
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [confirmDisconnect, setConfirmDisconnect] = useState<ProviderName | null>(null);

  // LeetCode verification modal state
  const [lcModalOpen, setLcModalOpen] = useState(false);
  const [lcUsername, setLcUsername] = useState('');
  const [lcChallenge, setLcChallenge] = useState<{
    username: string;
    challengeToken: string;
    expiresAt: string;
  } | null>(null);
  const [lcBusy, setLcBusy] = useState(false);
  const [lcError, setLcError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [cfg, list] = await Promise.all([
        integrationsApi.getConfig(candidateId),
        integrationsApi.list(candidateId),
      ]);
      setConfig(cfg);
      setIntegrations(list.integrations);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not load integrations.');
    } finally {
      setLoading(false);
    }
  }, [candidateId, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Handle OAuth redirect query params
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const provider = params.get('integration');
    const status = params.get('status');
    const message = params.get('message');
    if (provider && status) {
      if (status === 'connected') {
        showToast(`${provider.toUpperCase()} connected and synchronized.`);
        loadData();
      } else if (status === 'error') {
        showToast(message || `${provider} connection failed.`);
      }
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, [loadData, showToast]);

  // Real-time SSE updates
  useEffect(() => {
    const es = new EventSource(
      `/api/integrations/events?candidateId=${encodeURIComponent(candidateId)}`
    );
    es.addEventListener('integration_update', () => {
      loadData();
    });
    return () => es.close();
  }, [candidateId, loadData]);

  const getRecord = (provider: ProviderName) =>
    integrations.find((i) => i.provider === provider);

  const handleConnectGitHub = async () => {
    try {
      const { url } = await integrationsApi.startGitHub(candidateId, false);
      window.location.href = url;
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'GitHub OAuth is not configured.');
    }
  };

  const handleConnectLinkedIn = async () => {
    try {
      const { url } = await integrationsApi.startLinkedIn(candidateId);
      window.location.href = url;
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'LinkedIn OAuth is not configured.');
    }
  };

  const handleSync = async (provider: ProviderName) => {
    setSyncing((prev) => ({ ...prev, [provider]: true }));
    try {
      const res = await integrationsApi.syncProvider(candidateId, provider);
      setIntegrations((prev) =>
        prev.map((item) => (item.provider === provider ? res.integration : item))
      );
      showToast(`${provider.toUpperCase()} synchronized.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : `Failed to sync ${provider}.`);
      loadData();
    } finally {
      setSyncing((prev) => ({ ...prev, [provider]: false }));
    }
  };

  const handleDisconnect = async (provider: ProviderName) => {
    try {
      if (provider === 'github') await integrationsApi.disconnectGitHub(candidateId);
      if (provider === 'linkedin') await integrationsApi.disconnectLinkedIn(candidateId);
      if (provider === 'leetcode') await integrationsApi.disconnectLeetCode(candidateId);
      setConfirmDisconnect(null);
      showToast(`${provider.toUpperCase()} disconnected.`);
      loadData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Disconnect failed.');
    }
  };

  const handleRequestLeetCodeChallenge = async (e: React.FormEvent) => {
    e.preventDefault();
    setLcError(null);
    setLcBusy(true);
    try {
      const challenge = await integrationsApi.createLeetCodeChallenge(candidateId, lcUsername);
      setLcChallenge(challenge);
    } catch (err) {
      setLcError(err instanceof Error ? err.message : 'Could not validate LeetCode username.');
    } finally {
      setLcBusy(false);
    }
  };

  const handleVerifyLeetCode = async () => {
    if (!lcChallenge) return;
    setLcError(null);
    setLcBusy(true);
    try {
      await integrationsApi.verifyLeetCode(candidateId, lcChallenge.username);
      setLcModalOpen(false);
      setLcChallenge(null);
      setLcUsername('');
      showToast('LeetCode profile verified and connected!');
      loadData();
    } catch (err) {
      setLcError(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setLcBusy(false);
    }
  };

  if (loading) {
    return (
      <SectionCard
        title="Connected Profiles"
        subtitle="Connect your professional and coding profiles to showcase your actual achievements and skills."
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-48 rounded-2xl border border-[#ebe0e0] bg-[#FEF7F7] animate-pulse p-4"
            />
          ))}
        </div>
      </SectionCard>
    );
  }

  const gh = getRecord('github');
  const li = getRecord('linkedin');
  const lc = getRecord('leetcode');

  const renderStatusBadge = (rec?: IntegrationRecord) => {
    if (!rec || rec.connectionStatus === 'disconnected') return <StatusBadge status="Pending" />;
    if (rec.connectionStatus === 'token_expired') return <StatusBadge status="Expired" />;
    if (rec.connectionStatus === 'error') return <StatusBadge status="Error" />;
    return <StatusBadge status="Active" />;
  };

  return (
    <div className="space-y-4">
      <SectionCard
        title="Connected Profiles"
        subtitle="Connect your professional and coding profiles to showcase your actual achievements and skills."
      >
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* GITHUB CARD */}
          <div className="rounded-2xl border border-[#ebe0e0] bg-[#FEF7F7]/80 p-5 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#3F0D12] text-[#FEF7F7] flex items-center justify-center">
                    <Github className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#3F0D12]">GitHub</h3>
                    <p className="text-[11px] text-[#2E1065]/70">OAuth 2.0 + PKCE</p>
                  </div>
                </div>
                {renderStatusBadge(gh)}
              </div>

              {gh && gh.connectionStatus !== 'disconnected' && gh.profileData ? (
                <div className="space-y-2.5 pt-1">
                  <div className="flex items-center gap-2.5">
                    {gh.profileData.avatarUrl && (
                      <img
                        src={gh.profileData.avatarUrl}
                        alt={gh.externalUsername || 'GitHub avatar'}
                        className="w-9 h-9 rounded-full border border-[#ebe0e0]"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#3F0D12] truncate">
                        {gh.profileData.displayName || gh.externalUsername}
                      </p>
                      <p className="text-[11px] text-[#2E1065]/75 truncate">
                        @{gh.externalUsername}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-center">
                    <div className="rounded-xl bg-white border border-[#ebe0e0] p-2">
                      <p className="text-sm font-bold text-[#3F0D12]">
                        {gh.profileData.publicReposCount ?? 0}
                      </p>
                      <p className="text-[10px] text-[#2E1065]/70">Repositories</p>
                    </div>
                    <div className="rounded-xl bg-white border border-[#ebe0e0] p-2">
                      <p className="text-sm font-bold text-[#3F0D12]">
                        {gh.profileData.contributions?.totalContributionsThisYear ?? '—'}
                      </p>
                      <p className="text-[10px] text-[#2E1065]/70">Contributions (1y)</p>
                    </div>
                  </div>

                  {gh.lastSyncError && (
                    <div className="flex items-start gap-1.5 rounded-xl bg-[#F87171]/15 p-2 text-[11px] text-[#3F0D12]">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#F87171]" />
                      <span>{gh.lastSyncError}</span>
                    </div>
                  )}

                  <p className="text-[11px] text-[#2E1065]/65">
                    Last synced: {formatSyncTime(gh.lastSuccessfulSync)}
                  </p>

                  <button
                    type="button"
                    onClick={() => setExpanded((p) => ({ ...p, github: !p.github }))}
                    className="w-full flex items-center justify-between text-[11px] font-semibold text-[#2E1065] hover:underline"
                  >
                    <span>{expanded.github ? 'Hide details' : 'View repositories & commits'}</span>
                    {expanded.github ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>

                  {expanded.github && (
                    <div className="space-y-2 pt-1 border-t border-[#ebe0e0] max-h-56 overflow-y-auto text-[11px]">
                      <p className="font-bold text-[#3F0D12]">Recent Repositories</p>
                      {(gh.profileData.repositories || []).slice(0, 4).map((r: any) => (
                        <a
                          key={r.id}
                          href={r.url}
                          target="_blank"
                          rel="noreferrer"
                          className="block rounded-lg bg-white border border-[#ebe0e0] p-2 hover:border-[#3F0D12]/40"
                        >
                          <div className="flex justify-between font-semibold text-[#3F0D12]">
                            <span className="truncate">{r.name}</span>
                            <span>★ {r.stars}</span>
                          </div>
                          {r.language && (
                            <span className="text-[10px] text-[#2E1065]/70">{r.language}</span>
                          )}
                        </a>
                      ))}
                      <p className="font-bold text-[#3F0D12] pt-1">Recent Commits</p>
                      {(gh.profileData.recentCommits || []).slice(0, 4).map((c: any) => (
                        <div key={c.sha} className="rounded-lg bg-white border border-[#ebe0e0] p-2">
                          <p className="font-medium text-[#3F0D12] truncate">{c.message}</p>
                          <p className="text-[10px] text-[#2E1065]/70">
                            {c.repoName} · {c.sha}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-xs text-[#2E1065]/75">
                  Connect your GitHub account to display verified repositories, commit history, and contribution activity.
                </p>
              )}
            </div>

            <div className="space-y-2">
              {gh && gh.connectionStatus !== 'disconnected' ? (
                <div className="flex flex-wrap gap-2">
                  {gh.profileUrl && (
                    <a
                      href={gh.profileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl border border-[#ebe0e0] bg-white px-2.5 py-2 text-xs font-semibold text-[#3F0D12] hover:bg-[#3F0D12] hover:text-white transition"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> Profile
                    </a>
                  )}
                  <button
                    type="button"
                    disabled={syncing.github}
                    onClick={() => handleSync('github')}
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#ebe0e0] bg-white px-2.5 py-2 text-xs font-semibold text-[#2E1065] hover:bg-[#2E1065] hover:text-white transition disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${syncing.github ? 'animate-spin' : ''}`} />
                    Refresh
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDisconnect('github')}
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#F87171]/40 bg-white px-2.5 py-2 text-xs font-semibold text-[#3F0D12] hover:bg-[#F87171] hover:text-white transition"
                  >
                    <Unlink className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleConnectGitHub}
                  className="w-full rounded-xl bg-[#3F0D12] px-3 py-2.5 text-xs font-semibold text-[#FEF7F7] hover:bg-[#2E1065] transition"
                >
                  {config && !config.githubConfigured
                    ? 'Connect GitHub (OAuth Setup Required)'
                    : 'Connect GitHub'}
                </button>
              )}
            </div>
          </div>

          {/* LINKEDIN CARD */}
          <div className="rounded-2xl border border-[#ebe0e0] bg-[#FEF7F7]/80 p-5 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#2E1065] text-[#FEF7F7] flex items-center justify-center">
                    <Linkedin className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#3F0D12]">LinkedIn</h3>
                    <p className="text-[11px] text-[#2E1065]/70">OpenID Connect</p>
                  </div>
                </div>
                {renderStatusBadge(li)}
              </div>

              {li && li.connectionStatus !== 'disconnected' && li.profileData ? (
                <div className="space-y-2.5 pt-1">
                  <div className="flex items-center gap-2.5">
                    {li.profileData.picture && (
                      <img
                        src={li.profileData.picture}
                        alt={li.profileData.name || 'LinkedIn'}
                        className="w-9 h-9 rounded-full border border-[#ebe0e0]"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#3F0D12] truncate">
                        {li.profileData.name || li.externalUsername}
                      </p>
                      {li.profileData.email && (
                        <p className="text-[11px] text-[#2E1065]/75 truncate">
                          {li.profileData.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <p className="text-[11px] rounded-xl bg-white border border-[#ebe0e0] p-2.5 text-[#2E1065]/80">
                    {li.profileData.apiScopeNote}
                  </p>

                  {li.lastSyncError && (
                    <div className="flex items-start gap-1.5 rounded-xl bg-[#F87171]/15 p-2 text-[11px] text-[#3F0D12]">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#F87171]" />
                      <span>{li.lastSyncError}</span>
                    </div>
                  )}

                  <p className="text-[11px] text-[#2E1065]/65">
                    Last synced: {formatSyncTime(li.lastSuccessfulSync)}
                  </p>
                </div>
              ) : (
                <p className="text-xs text-[#2E1065]/75">
                  Verify your LinkedIn identity via official OpenID Connect. Only permitted profile fields are retrieved.
                </p>
              )}
            </div>

            <div className="space-y-2">
              {li && li.connectionStatus !== 'disconnected' ? (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={syncing.linkedin}
                    onClick={() => handleSync('linkedin')}
                    className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl border border-[#ebe0e0] bg-white px-2.5 py-2 text-xs font-semibold text-[#2E1065] hover:bg-[#2E1065] hover:text-white transition disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${syncing.linkedin ? 'animate-spin' : ''}`} />
                    Refresh Now
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDisconnect('linkedin')}
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#F87171]/40 bg-white px-2.5 py-2 text-xs font-semibold text-[#3F0D12] hover:bg-[#F87171] hover:text-white transition"
                  >
                    <Unlink className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleConnectLinkedIn}
                  className="w-full rounded-xl bg-[#3F0D12] px-3 py-2.5 text-xs font-semibold text-[#FEF7F7] hover:bg-[#2E1065] transition"
                >
                  {config && !config.linkedinConfigured
                    ? 'Connect LinkedIn (OAuth Setup Required)'
                    : 'Connect LinkedIn'}
                </button>
              )}
            </div>
          </div>

          {/* LEETCODE CARD */}
          <div className="rounded-2xl border border-[#ebe0e0] bg-[#FEF7F7]/80 p-5 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#F87171] text-white flex items-center justify-center">
                    <Code2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#3F0D12]">LeetCode</h3>
                    <p className="text-[11px] text-[#2E1065]/70">Verified Public Profile</p>
                  </div>
                </div>
                {renderStatusBadge(lc)}
              </div>

              {lc && lc.connectionStatus !== 'disconnected' && lc.profileData ? (
                <div className="space-y-2.5 pt-1">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {lc.profileData.avatarUrl && (
                        <img
                          src={lc.profileData.avatarUrl}
                          alt={lc.externalUsername || 'LeetCode'}
                          className="w-8 h-8 rounded-full border border-[#ebe0e0]"
                        />
                      )}
                      <div>
                        <p className="text-xs font-bold text-[#3F0D12]">
                          @{lc.externalUsername}
                        </p>
                        {lc.profileData.contestRating && (
                          <p className="text-[10px] text-[#2E1065]/75">
                            Rating: {lc.profileData.contestRating}
                          </p>
                        )}
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                      <ShieldCheck className="w-3 h-3" /> Verified
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 text-center">
                    <div className="rounded-xl bg-white border border-[#ebe0e0] p-1.5">
                      <p className="text-xs font-bold text-emerald-700">
                        {lc.profileData.easySolved ?? 0}
                      </p>
                      <p className="text-[10px] text-[#2E1065]/70">Easy</p>
                    </div>
                    <div className="rounded-xl bg-white border border-[#ebe0e0] p-1.5">
                      <p className="text-xs font-bold text-amber-600">
                        {lc.profileData.mediumSolved ?? 0}
                      </p>
                      <p className="text-[10px] text-[#2E1065]/70">Medium</p>
                    </div>
                    <div className="rounded-xl bg-white border border-[#ebe0e0] p-1.5">
                      <p className="text-xs font-bold text-[#F87171]">
                        {lc.profileData.hardSolved ?? 0}
                      </p>
                      <p className="text-[10px] text-[#2E1065]/70">Hard</p>
                    </div>
                  </div>

                  {lc.lastSyncError && (
                    <div className="flex items-start gap-1.5 rounded-xl bg-[#F87171]/15 p-2 text-[11px] text-[#3F0D12]">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#F87171]" />
                      <span>{lc.lastSyncError}</span>
                    </div>
                  )}

                  <p className="text-[11px] text-[#2E1065]/65">
                    Last synced: {formatSyncTime(lc.lastSuccessfulSync)}
                  </p>
                </div>
              ) : (
                <p className="text-xs text-[#2E1065]/75">
                  Verify ownership of your LeetCode profile via a quick bio challenge to display solved problem stats and contest rating.
                </p>
              )}
            </div>

            <div className="space-y-2">
              {lc && lc.connectionStatus !== 'disconnected' ? (
                <div className="flex flex-wrap gap-2">
                  {lc.profileUrl && (
                    <a
                      href={lc.profileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl border border-[#ebe0e0] bg-white px-2.5 py-2 text-xs font-semibold text-[#3F0D12] hover:bg-[#3F0D12] hover:text-white transition"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> Profile
                    </a>
                  )}
                  <button
                    type="button"
                    disabled={syncing.leetcode}
                    onClick={() => handleSync('leetcode')}
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#ebe0e0] bg-white px-2.5 py-2 text-xs font-semibold text-[#2E1065] hover:bg-[#2E1065] hover:text-white transition disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${syncing.leetcode ? 'animate-spin' : ''}`} />
                    Refresh
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDisconnect('leetcode')}
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#F87171]/40 bg-white px-2.5 py-2 text-xs font-semibold text-[#3F0D12] hover:bg-[#F87171] hover:text-white transition"
                  >
                    <Unlink className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setLcError(null);
                    setLcChallenge(null);
                    setLcModalOpen(true);
                  }}
                  className="w-full rounded-xl bg-[#3F0D12] px-3 py-2.5 text-xs font-semibold text-[#FEF7F7] hover:bg-[#2E1065] transition"
                >
                  Connect LeetCode
                </button>
              )}
            </div>
          </div>
        </div>
      </SectionCard>

      {/* Disconnect Confirmation Modal */}
      {confirmDisconnect && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl border border-[#ebe0e0] space-y-4">
            <h4 className="text-sm font-bold text-[#3F0D12]">
              Disconnect {confirmDisconnect.toUpperCase()}?
            </h4>
            <p className="text-xs text-[#2E1065]/80">
              This will revoke stored tokens and stop synchronization for {confirmDisconnect}. You can reconnect anytime.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDisconnect(null)}
                className="rounded-xl border border-[#ebe0e0] px-3 py-1.5 text-xs font-semibold text-[#3F0D12]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDisconnect(confirmDisconnect)}
                className="rounded-xl bg-[#F87171] px-3 py-1.5 text-xs font-semibold text-white"
              >
                Disconnect
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LeetCode Verification Modal */}
      {lcModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-[#ebe0e0] space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-[#3F0D12]">Verify LeetCode Ownership</h4>
              <button
                type="button"
                onClick={() => setLcModalOpen(false)}
                className="text-xs text-[#2E1065]/70 hover:text-[#3F0D12]"
              >
                Close
              </button>
            </div>

            {!lcChallenge ? (
              <form onSubmit={handleRequestLeetCodeChallenge} className="space-y-3">
                <p className="text-xs text-[#2E1065]/80">
                  Enter your public LeetCode username. We will generate a temporary verification code to confirm you own the account (no password required).
                </p>
                <input
                  type="text"
                  required
                  value={lcUsername}
                  onChange={(e) => setLcUsername(e.target.value)}
                  placeholder="e.g. aarav_codes"
                  className="w-full rounded-xl border border-[#ebe0e0] px-3 py-2 text-xs text-[#3F0D12] focus:outline-none focus:border-[#3F0D12]"
                />
                {lcError && <p className="text-xs text-[#F87171] font-medium">{lcError}</p>}
                <button
                  type="submit"
                  disabled={lcBusy}
                  className="w-full rounded-xl bg-[#3F0D12] px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
                >
                  {lcBusy ? 'Checking profile...' : 'Generate Verification Code'}
                </button>
              </form>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-[#2E1065]/80">
                  Add this code to your LeetCode <strong>About Me</strong> bio, save your profile, and click Verify:
                </p>
                <div className="flex items-center justify-between rounded-xl bg-[#FEF7F7] border border-[#ebe0e0] px-3 py-2">
                  <code className="text-xs font-bold text-[#3F0D12]">
                    {lcChallenge.challengeToken}
                  </code>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(lcChallenge.challengeToken);
                      showToast('Verification code copied.');
                    }}
                    className="text-xs font-semibold text-[#2E1065] inline-flex items-center gap-1"
                  >
                    <Copy className="w-3.5 h-3.5" /> Copy
                  </button>
                </div>
                {lcError && <p className="text-xs text-[#F87171] font-medium">{lcError}</p>}
                <button
                  type="button"
                  disabled={lcBusy}
                  onClick={handleVerifyLeetCode}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#3F0D12] px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {lcBusy ? 'Verifying...' : 'Verify & Connect'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
