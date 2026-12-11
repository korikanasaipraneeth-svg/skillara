import crypto from 'node:crypto';
import type { Response } from 'express';
import { execute, query, queryOne } from '../db.ts';
import { IntegrationSecurityService } from './IntegrationSecurityService.ts';
import { GitHubIntegrationService } from './GitHubIntegrationService.ts';
import { LinkedInIntegrationService } from './LinkedInIntegrationService.ts';
import { LeetCodeIntegrationService } from './LeetCodeIntegrationService.ts';

export type Provider = 'github' | 'linkedin' | 'leetcode';

export interface PublicIntegrationRecord {
  id: string;
  candidateId: string;
  provider: Provider;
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
  profileData: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
}

interface RawIntegrationRow {
  id: string;
  candidate_id: string;
  provider: Provider;
  external_account_id: string | null;
  external_username: string | null;
  profile_url: string | null;
  connection_status: PublicIntegrationRecord['connectionStatus'];
  verification_status: PublicIntegrationRecord['verificationStatus'];
  encrypted_access_token: string | null;
  encrypted_refresh_token: string | null;
  granted_scopes: string | null;
  token_expiry: string | null;
  last_successful_sync: string | null;
  last_sync_attempt: string | null;
  next_sync_time: string | null;
  last_sync_error: string | null;
  profile_data_json: string | null;
  created_at: string;
  updated_at: string;
}

const activeSyncs = new Set<string>();
const sseClients = new Map<string, Set<Response>>();

export class ProfileSyncService {
  static registerSseClient(candidateId: string, res: Response) {
    if (!sseClients.has(candidateId)) {
      sseClients.set(candidateId, new Set());
    }
    sseClients.get(candidateId)!.add(res);
  }

  static unregisterSseClient(candidateId: string, res: Response) {
    sseClients.get(candidateId)?.delete(res);
  }

  static broadcastUpdate(candidateId: string, provider: Provider, status: string) {
    const clients = sseClients.get(candidateId);
    if (!clients) return;
    const payload = JSON.stringify({ provider, status, timestamp: new Date().toISOString() });
    for (const client of clients) {
      client.write(`event: integration_update\ndata: ${payload}\n\n`);
    }
  }

  static toPublicRecord(row: RawIntegrationRow): PublicIntegrationRecord {
    let parsedData: Record<string, unknown> | null = null;
    if (row.profile_data_json) {
      try {
        parsedData = JSON.parse(row.profile_data_json);
      } catch {
        parsedData = null;
      }
    }
    return {
      id: row.id,
      candidateId: row.candidate_id,
      provider: row.provider,
      externalAccountId: row.external_account_id,
      externalUsername: row.external_username,
      profileUrl: row.profile_url,
      connectionStatus: row.connection_status,
      verificationStatus: row.verification_status,
      grantedScopes: row.granted_scopes ? row.granted_scopes.split(/[\s,]+/).filter(Boolean) : [],
      tokenExpiry: row.token_expiry,
      lastSuccessfulSync: row.last_successful_sync,
      lastSyncAttempt: row.last_sync_attempt,
      nextSyncTime: row.next_sync_time,
      lastSyncError: row.last_sync_error,
      profileData: parsedData,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  static async listForCandidate(candidateId: string): Promise<PublicIntegrationRecord[]> {
    const rows = await query<RawIntegrationRow>(
      'SELECT * FROM external_integrations WHERE candidate_id = $1 ORDER BY provider ASC',
      [candidateId]
    );
    return rows.map((r) => this.toPublicRecord(r));
  }

  static async getForCandidate(
    candidateId: string,
    provider: Provider
  ): Promise<PublicIntegrationRecord | null> {
    const row = await queryOne<RawIntegrationRow>(
      'SELECT * FROM external_integrations WHERE candidate_id = $1 AND provider = $2',
      [candidateId, provider]
    );
    return row ? this.toPublicRecord(row) : null;
  }

  static async upsertConnection(params: {
    candidateId: string;
    provider: Provider;
    externalAccountId: string;
    externalUsername: string;
    profileUrl: string | null;
    accessToken?: string;
    refreshToken?: string;
    grantedScopes?: string;
    tokenExpiry?: string | null;
    verificationStatus: 'verified' | 'unverified' | 'pending';
    profileData: Record<string, unknown>;
  }): PublicIntegrationRecord {
    const now = new Date().toISOString();
    const nextSync = new Date(Date.now() + 60 * 60 * 1000).toISOString();
    const encAccess = params.accessToken
      ? IntegrationSecurityService.encryptToken(params.accessToken)
      : null;
    const encRefresh = params.refreshToken
      ? IntegrationSecurityService.encryptToken(params.refreshToken)
      : null;

    await execute(
      `INSERT INTO external_integrations (
        id, candidate_id, provider, external_account_id, external_username, profile_url,
        connection_status, verification_status, encrypted_access_token, encrypted_refresh_token,
        granted_scopes, token_expiry, last_successful_sync, last_sync_attempt, next_sync_time,
        last_sync_error, profile_data_json, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, 'connected', $7, $8, $9, $10, $11, $12, $13, $14, NULL, $15, $16, $17)
      ON CONFLICT(candidate_id, provider) DO UPDATE SET
        external_account_id = EXCLUDED.external_account_id,
        external_username = EXCLUDED.external_username,
        profile_url = EXCLUDED.profile_url,
        connection_status = 'connected',
        verification_status = EXCLUDED.verification_status,
        encrypted_access_token = COALESCE(EXCLUDED.encrypted_access_token, external_integrations.encrypted_access_token),
        encrypted_refresh_token = COALESCE(EXCLUDED.encrypted_refresh_token, external_integrations.encrypted_refresh_token),
        granted_scopes = EXCLUDED.granted_scopes,
        token_expiry = EXCLUDED.token_expiry,
        last_successful_sync = EXCLUDED.last_successful_sync,
        last_sync_attempt = EXCLUDED.last_sync_attempt,
        next_sync_time = EXCLUDED.next_sync_time,
        last_sync_error = NULL,
        profile_data_json = EXCLUDED.profile_data_json,
        updated_at = EXCLUDED.updated_at`,
      [
        crypto.randomUUID(),
        params.candidateId,
        params.provider,
        params.externalAccountId,
        params.externalUsername,
        params.profileUrl,
        params.verificationStatus,
        encAccess,
        encRefresh,
        params.grantedScopes || null,
        params.tokenExpiry || null,
        now,
        now,
        nextSync,
        JSON.stringify(params.profileData),
        now,
        now,
      ]
    );

    await IntegrationSecurityService.logAudit(
      params.candidateId,
      params.provider,
      'CONNECTED',
      `Connected as ${params.externalUsername}`
    );
    this.broadcastUpdate(params.candidateId, params.provider, 'connected');

    return (await this.getForCandidate(params.candidateId, params.provider))!;
  }

  static async disconnect(candidateId: string, provider: Provider): Promise<void> {
    await execute(
      `UPDATE external_integrations
       SET connection_status = 'disconnected',
           verification_status = 'unverified',
           encrypted_access_token = NULL,
           encrypted_refresh_token = NULL,
           last_sync_error = NULL,
           updated_at = $1
       WHERE candidate_id = $2 AND provider = $3`,
      [new Date().toISOString(), candidateId, provider]
    );

    await IntegrationSecurityService.logAudit(candidateId, provider, 'DISCONNECTED');
    this.broadcastUpdate(candidateId, provider, 'disconnected');
  }

  static async syncProvider(candidateId: string, provider: Provider): Promise<PublicIntegrationRecord> {
    const lockKey = `${candidateId}:${provider}`;
    if (activeSyncs.has(lockKey)) {
      const existing = await this.getForCandidate(candidateId, provider);
      if (existing) return existing;
      throw new Error('Sync already in progress.');
    }

    const row = await queryOne<RawIntegrationRow>(
      'SELECT * FROM external_integrations WHERE candidate_id = $1 AND provider = $2',
      [candidateId, provider]
    );

    if (!row || row.connection_status === 'disconnected') {
      throw new Error(`${provider} is not connected.`);
    }

    activeSyncs.add(lockKey);
    const now = new Date().toISOString();
    try {
      await execute(
        'UPDATE external_integrations SET last_sync_attempt = $1, updated_at = $2 WHERE id = $3',
        [now, now, row.id]
      );

      let profileData: Record<string, unknown> = {};
      let externalUsername = row.external_username || '';
      let profileUrl = row.profile_url;

      if (provider === 'github') {
        if (!row.encrypted_access_token) throw new Error('TOKEN_EXPIRED');
        const token = IntegrationSecurityService.decryptToken(row.encrypted_access_token);
        const gh = await GitHubIntegrationService.fetchFullProfile(token);
        profileData = gh.profileData as unknown as Record<string, unknown>;
        externalUsername = gh.username;
        profileUrl = gh.profileUrl;
      } else if (provider === 'linkedin') {
        if (!row.encrypted_access_token) throw new Error('TOKEN_EXPIRED');
        const token = IntegrationSecurityService.decryptToken(row.encrypted_access_token);
        const li = await LinkedInIntegrationService.fetchProfile(token);
        profileData = li.profileData as unknown as Record<string, unknown>;
        externalUsername = li.username;
        profileUrl = li.profileUrl;
      } else if (provider === 'leetcode') {
        if (!row.external_username) throw new Error('LeetCode username missing.');
        const lc = await LeetCodeIntegrationService.fetchPublicProfile(row.external_username);
        profileData = lc as unknown as Record<string, unknown>;
        externalUsername = lc.username;
        profileUrl = lc.profileUrl;
      }

      const nextSync = new Date(Date.now() + 60 * 60 * 1000).toISOString();
      const doneAt = new Date().toISOString();
      await execute(
        `UPDATE external_integrations
         SET external_username = $1,
             profile_url = $2,
             connection_status = 'connected',
             last_successful_sync = $3,
             next_sync_time = $4,
             last_sync_error = NULL,
             profile_data_json = $5,
             updated_at = $6
         WHERE id = $7`,
        [
          externalUsername,
          profileUrl,
          doneAt,
          nextSync,
          JSON.stringify(profileData),
          doneAt,
          row.id,
        ]
      );

      await IntegrationSecurityService.logAudit(candidateId, provider, 'SYNC_SUCCESS');
      this.broadcastUpdate(candidateId, provider, 'synced');
      return (await this.getForCandidate(candidateId, provider))!;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      const isExpired = msg === 'TOKEN_EXPIRED';
      const errStatus = isExpired ? 'token_expired' : 'error';
      const errAt = new Date().toISOString();
      await execute(
        `UPDATE external_integrations
         SET connection_status = $1,
             last_sync_error = $2,
             updated_at = $3
         WHERE id = $4`,
        [
          errStatus,
          isExpired ? 'Authorization token expired or revoked. Please reconnect.' : msg,
          errAt,
          row.id,
        ]
      );

      IntegrationSecurityService.logAudit(candidateId, provider, 'SYNC_FAILED', msg);
      this.broadcastUpdate(candidateId, provider, errStatus);
      throw err;
    } finally {
      activeSyncs.delete(lockKey);
    }
  }

  static startScheduledSyncLoop() {
    const intervalMs = 15 * 60 * 1000; // Check every 15 minutes
    setInterval(async () => {
      const now = new Date().toISOString();
      const dueRows = await query<{ candidate_id: string; provider: Provider }>(
        `SELECT candidate_id, provider FROM external_integrations
         WHERE connection_status = 'connected'
           AND (next_sync_time IS NULL OR next_sync_time <= $1)`,
        [now]
      );

      for (const row of dueRows) {
        try {
          await this.syncProvider(row.candidate_id, row.provider);
        } catch {
          // Errors are recorded in DB by syncProvider
        }
      }
    }, intervalMs);
  }
}
