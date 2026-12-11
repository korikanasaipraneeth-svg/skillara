export type ProviderName = 'github' | 'linkedin' | 'leetcode';

export interface IntegrationRecord {
  id: string;
  candidateId: string;
  provider: ProviderName;
  externalAccountId: string | null;
  externalUsername: string | null;
  profileUrl: string | null;
  connectionStatus: 'connected' | 'disconnected' | 'error' | 'token_expired' | 'pending_verification';
  verificationStatus: 'verified' | 'unverified' | 'pending';
  grantedScopes: string[];
  tokenExpiry: string | null;
  lastSuccessfulSync: string | null;
  lastSyncAttempt: string | null;
  nextSyncTime: string | null;
  lastSyncError: string | null;
  profileData: Record<string, any> | null;
  createdAt: string;
  updatedAt: string;
}

export interface IntegrationsConfig {
  githubConfigured: boolean;
  linkedinConfigured: boolean;
  leetcodeEnabled: boolean;
}

async function apiFetch<T>(path: string, candidateId: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api/integrations${path}`, {
    ...init,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      'x-candidate-id': candidateId,
      ...(init?.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const integrationsApi = {
  getConfig: (candidateId: string) => apiFetch<IntegrationsConfig>('/config', candidateId),
  list: (candidateId: string) =>
    apiFetch<{ integrations: IntegrationRecord[] }>('/', candidateId),
  startGitHub: (candidateId: string, includePrivate = false) =>
    apiFetch<{ url: string }>(`/github/start?private=${includePrivate}`, candidateId),
  disconnectGitHub: (candidateId: string) =>
    apiFetch<{ ok: boolean }>('/github/disconnect', candidateId, { method: 'POST' }),
  startLinkedIn: (candidateId: string) =>
    apiFetch<{ url: string }>('/linkedin/start', candidateId),
  disconnectLinkedIn: (candidateId: string) =>
    apiFetch<{ ok: boolean }>('/linkedin/disconnect', candidateId, { method: 'POST' }),
  createLeetCodeChallenge: (candidateId: string, username: string) =>
    apiFetch<{ username: string; challengeToken: string; expiresAt: string }>(
      '/leetcode/challenge',
      candidateId,
      { method: 'POST', body: JSON.stringify({ username }) }
    ),
  verifyLeetCode: (candidateId: string, username: string) =>
    apiFetch<{ integration: IntegrationRecord }>('/leetcode/verify', candidateId, {
      method: 'POST',
      body: JSON.stringify({ username }),
    }),
  disconnectLeetCode: (candidateId: string) =>
    apiFetch<{ ok: boolean }>('/leetcode/disconnect', candidateId, { method: 'POST' }),
  syncProvider: (candidateId: string, provider: ProviderName) =>
    apiFetch<{ integration: IntegrationRecord }>(`/${provider}/sync`, candidateId, {
      method: 'POST',
    }),
};
