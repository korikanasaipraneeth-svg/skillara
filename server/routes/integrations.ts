import { Router } from 'express';
import type { Request, Response, NextFunction } from 'express';
import {
  IntegrationSecurityService,
  rateLimitMiddleware,
} from '../services/IntegrationSecurityService.ts';
import { GitHubIntegrationService } from '../services/GitHubIntegrationService.ts';
import { LinkedInIntegrationService } from '../services/LinkedInIntegrationService.ts';
import { LeetCodeIntegrationService } from '../services/LeetCodeIntegrationService.ts';
import { ProfileSyncService, type Provider } from '../services/ProfileSyncService.ts';

const router = Router();
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

function requireCandidateSession(req: Request, res: Response, next: NextFunction) {
  const session = IntegrationSecurityService.verifySessionToken(req.cookies?.skillara_session);
  const candidateId =
    session?.userId ||
    (process.env.NODE_ENV !== 'production'
      ? (req.headers['x-candidate-id'] as string | undefined)?.trim() ||
        (req.query.candidateId as string | undefined)?.trim()
      : undefined);

  if (!candidateId || !/^[a-zA-Z0-9_-]{3,64}$/.test(candidateId)) {
    return res.status(401).json({ error: 'Authenticated candidate session required.' });
  }
  (req as Request & { candidateId: string }).candidateId = candidateId;
  next();
}

router.use(rateLimitMiddleware(90, 60_000));

router.get('/config', (_req, res) => {
  res.json({
    githubConfigured: GitHubIntegrationService.isConfigured(),
    linkedinConfigured: LinkedInIntegrationService.isConfigured(),
    leetcodeEnabled: true,
  });
});

router.get('/events', requireCandidateSession, (req, res) => {
  const candidateId = (req as Request & { candidateId: string }).candidateId;
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  ProfileSyncService.registerSseClient(candidateId, res);
  const keepAlive = setInterval(() => {
    res.write(': ping\n\n');
  }, 25_000);

  req.on('close', () => {
    clearInterval(keepAlive);
    ProfileSyncService.unregisterSseClient(candidateId, res);
  });
});

router.get('/', requireCandidateSession, async (req, res) => {
  const candidateId = (req as Request & { candidateId: string }).candidateId;
  const records = await ProfileSyncService.listForCandidate(candidateId);
  res.json({ integrations: records });
});

// ================= GITHUB =================
router.get('/github/start', requireCandidateSession, async (req, res) => {
  const candidateId = (req as Request & { candidateId: string }).candidateId;
  try {
    const includePrivate = req.query.private === 'true';
    const url = GitHubIntegrationService.getAuthorizationUrl(candidateId, includePrivate);
    res.json({ url });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'GitHub OAuth not configured.' });
  }
});

router.get('/github/callback', async (req, res) => {
  const { code, state, error, error_description } = req.query as Record<string, string | undefined>;
  if (error) {
    return res.redirect(
      `${FRONTEND_URL}/?integration=github&status=error&message=${encodeURIComponent(error_description || error)}`
    );
  }
  if (!code || !state) {
    return res.redirect(
      `${FRONTEND_URL}/?integration=github&status=error&message=${encodeURIComponent('Missing OAuth code or state.')}`
    );
  }

  const stateData = await IntegrationSecurityService.consumeOAuthState(state, 'github');
  if (!stateData) {
    return res.redirect(
      `${FRONTEND_URL}/?integration=github&status=error&message=${encodeURIComponent('Invalid or expired OAuth state.')}`
    );
  }

  try {
    const { accessToken, scope } = await GitHubIntegrationService.exchangeCodeForToken(
      code,
      stateData.codeVerifier,
      stateData.redirectUri
    );
    const gh = await GitHubIntegrationService.fetchFullProfile(accessToken);
    await ProfileSyncService.upsertConnection({
      candidateId: stateData.candidateId,
      provider: 'github',
      externalAccountId: gh.externalAccountId,
      externalUsername: gh.username,
      profileUrl: gh.profileUrl,
      accessToken,
      grantedScopes: scope,
      verificationStatus: 'verified',
      profileData: gh.profileData as unknown as Record<string, unknown>,
    });

    return res.redirect(`${FRONTEND_URL}/?integration=github&status=connected`);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'GitHub connection failed.';
    return res.redirect(
      `${FRONTEND_URL}/?integration=github&status=error&message=${encodeURIComponent(msg)}`
    );
  }
});

router.post('/github/disconnect', requireCandidateSession, async (req, res) => {
  const candidateId = (req as Request & { candidateId: string }).candidateId;
  await ProfileSyncService.disconnect(candidateId, 'github');
  res.json({ ok: true });
});

router.post('/github/webhook', async (req, res) => {
  const signature = req.headers['x-hub-signature-256'] as string | undefined;
  const rawBody = (req as Request & { rawBody?: Buffer }).rawBody;
  if (!rawBody || !IntegrationSecurityService.verifyGitHubWebhookSignature(rawBody, signature)) {
    return res.status(401).json({ error: 'Invalid webhook signature.' });
  }

  const event = req.headers['x-github-event'] as string | undefined;
  const payload = req.body as { repository?: { owner?: { id?: number; login?: string } }; sender?: { id?: number } };
  const accountId = payload.repository?.owner?.id || payload.sender?.id;

  if (accountId && (event === 'push' || event === 'pull_request' || event === 'issues' || event === 'repository')) {
    const rows = db
      .prepare(
        `SELECT candidate_id FROM external_integrations
         WHERE provider = 'github' AND external_account_id = ? AND connection_status = 'connected'`
      )
      .all(String(accountId)) as Array<{ candidate_id: string }>;

    // Process asynchronously
    setImmediate(() => {
      for (const r of rows) {
        ProfileSyncService.syncProvider(r.candidate_id, 'github').catch(() => {});
      }
    });
  }

  res.status(202).json({ received: true });
});

// ================= LINKEDIN =================
router.get('/linkedin/start', requireCandidateSession, async (req, res) => {
  const candidateId = (req as Request & { candidateId: string }).candidateId;
  try {
    const url = LinkedInIntegrationService.getAuthorizationUrl(candidateId);
    res.json({ url });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'LinkedIn OAuth not configured.' });
  }
});

router.get('/linkedin/callback', async (req, res) => {
  const { code, state, error, error_description } = req.query as Record<string, string | undefined>;
  if (error) {
    return res.redirect(
      `${FRONTEND_URL}/?integration=linkedin&status=error&message=${encodeURIComponent(error_description || error)}`
    );
  }
  if (!code || !state) {
    return res.redirect(
      `${FRONTEND_URL}/?integration=linkedin&status=error&message=${encodeURIComponent('Missing OAuth code or state.')}`
    );
  }

  const stateData = await IntegrationSecurityService.consumeOAuthState(state, 'linkedin');
  if (!stateData) {
    return res.redirect(
      `${FRONTEND_URL}/?integration=linkedin&status=error&message=${encodeURIComponent('Invalid or expired OAuth state.')}`
    );
  }

  try {
    const { accessToken, expiresIn, scope } = await LinkedInIntegrationService.exchangeCodeForToken(
      code,
      stateData.codeVerifier,
      stateData.redirectUri
    );
    const li = await LinkedInIntegrationService.fetchProfile(accessToken);
    const expiryIso = new Date(Date.now() + expiresIn * 1000).toISOString();

    await ProfileSyncService.upsertConnection({
      candidateId: stateData.candidateId,
      provider: 'linkedin',
      externalAccountId: li.externalAccountId,
      externalUsername: li.username,
      profileUrl: li.profileUrl,
      accessToken,
      grantedScopes: scope,
      tokenExpiry: expiryIso,
      verificationStatus: 'verified',
      profileData: li.profileData as unknown as Record<string, unknown>,
    });

    return res.redirect(`${FRONTEND_URL}/?integration=linkedin&status=connected`);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'LinkedIn connection failed.';
    return res.redirect(
      `${FRONTEND_URL}/?integration=linkedin&status=error&message=${encodeURIComponent(msg)}`
    );
  }
});

router.post('/linkedin/disconnect', requireCandidateSession, async (req, res) => {
  const candidateId = (req as Request & { candidateId: string }).candidateId;
  await ProfileSyncService.disconnect(candidateId, 'linkedin');
  res.json({ ok: true });
});

// ================= LEETCODE =================
router.post('/leetcode/challenge', requireCandidateSession, async (req, res) => {
  const candidateId = (req as Request & { candidateId: string }).candidateId;
  const { username } = req.body as { username?: string };
  if (!username) {
    return res.status(400).json({ error: 'LeetCode username is required.' });
  }
  try {
    const challenge = await LeetCodeIntegrationService.createVerificationChallenge(candidateId, username);
    res.json(challenge);
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Failed to create challenge.' });
  }
});

router.post('/leetcode/verify', requireCandidateSession, async (req, res) => {
  const candidateId = (req as Request & { candidateId: string }).candidateId;
  const { username } = req.body as { username?: string };
  if (!username) {
    return res.status(400).json({ error: 'LeetCode username is required.' });
  }
  try {
    const profile = await LeetCodeIntegrationService.verifyOwnershipAndFetch(candidateId, username);
    const record = await ProfileSyncService.upsertConnection({
      candidateId,
      provider: 'leetcode',
      externalAccountId: profile.username,
      externalUsername: profile.username,
      profileUrl: profile.profileUrl,
      verificationStatus: 'verified',
      profileData: profile as unknown as Record<string, unknown>,
    });
    res.json({ integration: record });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Verification failed.' });
  }
});

router.post('/leetcode/disconnect', requireCandidateSession, async (req, res) => {
  const candidateId = (req as Request & { candidateId: string }).candidateId;
  await ProfileSyncService.disconnect(candidateId, 'leetcode');
  res.json({ ok: true });
});

// ================= MANUAL SYNC =================
router.post('/:provider/sync', requireCandidateSession, async (req, res) => {
  const candidateId = (req as Request & { candidateId: string }).candidateId;
  const provider = req.params.provider as Provider;
  if (!['github', 'linkedin', 'leetcode'].includes(provider)) {
    return res.status(400).json({ error: 'Unsupported provider.' });
  }
  try {
    const updated = await ProfileSyncService.syncProvider(candidateId, provider);
    res.json({ integration: updated });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Synchronization failed.' });
  }
});

export default router;
