import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
import { execute, queryOne } from '../db.ts';
import { isRedisReady, redis } from '../redis.ts';

const DEV_FALLBACK_KEY = crypto
  .createHash('sha256')
  .update('skillara-dev-only-key-change-in-production')
  .digest();

function getEncryptionKey(): Buffer {
  const hex = process.env.INTEGRATION_ENCRYPTION_KEY?.trim();
  if (hex && /^[0-9a-fA-F]{64}$/.test(hex)) {
    return Buffer.from(hex, 'hex');
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('INTEGRATION_ENCRYPTION_KEY (64 hex chars) is required in production.');
  }
  return DEV_FALLBACK_KEY;
}

export class IntegrationSecurityService {
  static encryptToken(plaintext: string): string {
    const key = getEncryptionKey();
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
    const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
    const authTag = cipher.getAuthTag();
    return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted.toString('hex')}`;
  }

  static decryptToken(ciphertext: string): string {
    const parts = ciphertext.split(':');
    if (parts.length !== 3) {
      throw new Error('Invalid encrypted token format.');
    }
    const [ivHex, tagHex, dataHex] = parts;
    const key = getEncryptionKey();
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(ivHex, 'hex'));
    decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(dataHex, 'hex')),
      decipher.final(),
    ]);
    return decrypted.toString('utf8');
  }

  static generatePkcePair(): { codeVerifier: string; codeChallenge: string } {
    const codeVerifier = crypto.randomBytes(32).toString('base64url');
    const codeChallenge = crypto
      .createHash('sha256')
      .update(codeVerifier)
      .digest('base64url');
    return { codeVerifier, codeChallenge };
  }

  static async createOAuthState(
    candidateId: string,
    provider: 'github' | 'linkedin',
    redirectUri: string,
    codeVerifier: string
  ): Promise<string> {
    const state = crypto.randomBytes(24).toString('hex');
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 10 * 60 * 1000).toISOString();

    await execute(
      `INSERT INTO oauth_states (state, candidate_id, provider, code_verifier, redirect_uri, expires_at, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [state, candidateId, provider, codeVerifier, redirectUri, expiresAt, now.toISOString()]
    );

    return state;
  }

  static async consumeOAuthState(
    state: string,
    provider: 'github' | 'linkedin'
  ): Promise<{ candidateId: string; codeVerifier: string; redirectUri: string } | null> {
    const row = await queryOne<{
      state: string;
      candidate_id: string;
      provider: string;
      code_verifier: string;
      redirect_uri: string;
      expires_at: string;
    }>(
      `SELECT state, candidate_id, provider, code_verifier, redirect_uri, expires_at
       FROM oauth_states WHERE state = $1 AND provider = $2`,
      [state, provider]
    );

    if (!row) return null;

    await execute('DELETE FROM oauth_states WHERE state = $1', [state]);

    if (new Date(row.expires_at).getTime() < Date.now()) {
      return null;
    }

    return {
      candidateId: row.candidate_id,
      codeVerifier: row.code_verifier,
      redirectUri: row.redirect_uri,
    };
  }

  static verifyGitHubWebhookSignature(rawBody: Buffer, signatureHeader: string | undefined): boolean {
    const secret = process.env.GITHUB_WEBHOOK_SECRET;
    if (!secret || !signatureHeader || !signatureHeader.startsWith('sha256=')) {
      return false;
    }
    const expected = 'sha256=' + crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
    const sigBuf = Buffer.from(signatureHeader, 'utf8');
    const expBuf = Buffer.from(expected, 'utf8');
    if (sigBuf.length !== expBuf.length) return false;
    return crypto.timingSafeEqual(sigBuf, expBuf);
  }

  private static getSessionSecret(): string {
    const secret = process.env.SESSION_SECRET?.trim();
    if (secret && secret.length >= 16) return secret;
    if (process.env.NODE_ENV === 'production') {
      throw new Error('SESSION_SECRET (min 16 chars) is required in production.');
    }
    return 'skillara-dev-session-secret-change-in-prod';
  }

  static signSessionToken(payload: { userId: string; role: string }, ttlSeconds = 86400): string {
    const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
    const data = Buffer.from(JSON.stringify({ ...payload, exp })).toString('base64url');
    const sig = crypto
      .createHmac('sha256', this.getSessionSecret())
      .update(data)
      .digest('base64url');
    return `${data}.${sig}`;
  }

  static verifySessionToken(token: string | undefined): { userId: string; role: string } | null {
    if (!token || !token.includes('.')) return null;
    const [data, sig] = token.split('.');
    if (!data || !sig) return null;
    const expectedSig = crypto
      .createHmac('sha256', this.getSessionSecret())
      .update(data)
      .digest('base64url');
    const sigBuf = Buffer.from(sig, 'utf8');
    const expBuf = Buffer.from(expectedSig, 'utf8');
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }
    try {
      const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8')) as {
        userId?: string;
        role?: string;
        exp?: number;
      };
      if (!parsed.userId || !parsed.role || !parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
        return null;
      }
      return { userId: parsed.userId, role: parsed.role };
    } catch {
      return null;
    }
  }

  static isSafeExternalUrl(urlStr: string, allowedHosts: string[]): boolean {
    try {
      const parsed = new URL(urlStr);
      if (parsed.protocol !== 'https:') return false;
      return allowedHosts.some(
        (host) => parsed.hostname === host || parsed.hostname.endsWith(`.${host}`)
      );
    } catch {
      return false;
    }
  }

  static async logAudit(
    candidateId: string,
    provider: string,
    event: string,
    details?: string
  ): Promise<void> {
    await execute(
      `INSERT INTO integration_audit_logs (id, candidate_id, provider, event, details, created_at)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [crypto.randomUUID(), candidateId, provider, event, details || null, new Date().toISOString()]
    );
  }
}

const rateBuckets = new Map<string, { count: number; resetAt: number }>();

export function rateLimitMiddleware(maxRequests = 60, windowMs = 60_000) {
  const windowSec = Math.max(1, Math.ceil(windowMs / 1000));

  return async (req: Request, res: Response, next: NextFunction) => {
    const key = `${req.ip || 'unknown'}:${req.path}`;

    if (isRedisReady()) {
      try {
        const redisKey = `ratelimit:${key}`;
        const count = await redis.incr(redisKey);
        if (count === 1) {
          await redis.expire(redisKey, windowSec);
        }
        if (count > maxRequests) {
          return res.status(429).json({ error: 'Too many requests. Please slow down.' });
        }
        return next();
      } catch {
        // Fall back to in-memory rate limiting if Redis command fails
      }
    }

    const now = Date.now();
    const bucket = rateBuckets.get(key);
    if (!bucket || bucket.resetAt < now) {
      rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    if (bucket.count >= maxRequests) {
      return res.status(429).json({ error: 'Too many requests. Please try again shortly.' });
    }
    bucket.count += 1;
    return next();
  };
}
