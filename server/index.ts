import express from 'express';
import path from 'node:path';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import integrationsRouter from './routes/integrations.ts';
import codingRouter from './routes/coding.ts';
import { IntegrationSecurityService } from './services/IntegrationSecurityService.ts';
import { ProfileSyncService } from './services/ProfileSyncService.ts';
import { seedCodingQuestionsIfEmpty } from './seedCoding.ts';
import { dbHealthCheck, initDatabase, runMigrations } from './db.ts';
import { initRedis, redisHealthCheck } from './redis.ts';

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
const PORT = Number(process.env.PORT) || 4000;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('X-XSS-Protection', '0');
  next();
});

app.use('/api', (_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
});

app.use(
  cors({
    origin: FRONTEND_URL,
    credentials: true,
  })
);
app.use(cookieParser());

// Capture rawBody for GitHub webhook signature verification
app.use(
  express.json({
    limit: '1mb',
    verify: (req, _res, buf) => {
      (req as express.Request & { rawBody?: Buffer }).rawBody = buf;
    },
  })
);

app.get('/api/health', async (_req, res) => {
  const postgresStatus = await dbHealthCheck();
  const redisStatus = await redisHealthCheck();
  res.json({
    ok: postgresStatus.connected,
    service: 'skillara-integrations-api',
    databases: {
      postgres: postgresStatus,
      redis: redisStatus,
    },
    timestamp: new Date().toISOString(),
  });
});

app.post('/api/auth/session', (req, res) => {
  const { userId, role } = (req.body || {}) as { userId?: string; role?: string };
  if (!userId || !/^[a-zA-Z0-9_-]{3,64}$/.test(userId)) {
    return res.status(400).json({ error: 'Invalid userId.' });
  }
  const safeRole = role === 'admin' || role === 'company' ? role : 'candidate';
  const token = IntegrationSecurityService.signSessionToken({ userId, role: safeRole });
  res.cookie('skillara_session', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 24 * 60 * 60 * 1000,
    path: '/',
  });
  res.json({ ok: true });
});

app.post('/api/auth/logout', (_req, res) => {
  res.clearCookie('skillara_session', { path: '/' });
  res.json({ ok: true });
});

app.use('/api/integrations', integrationsRouter);
app.use('/api/coding', codingRouter);

// Serve built frontend static files in production
const distDir = path.join(process.cwd(), 'dist');
app.use(express.static(distDir));
app.get('/{*splat}', (_req, res) => {
  res.sendFile(path.join(distDir, 'index.html'));
});

async function startServer() {
  try {
    const dbMode = await initDatabase();
    console.log(`PostgreSQL connected (mode: ${dbMode})`);
    await runMigrations();
    await initRedis();
    await seedCodingQuestionsIfEmpty();
  } catch (err) {
    console.warn('Database/Redis unavailable, starting in frontend-only mode:', (err as Error).message);
  }

  app.listen(PORT, () => {
    console.log(`Skillara server listening on port ${PORT}`);
    if (process.env.ENABLE_SYNC_LOOP !== 'false') {
      ProfileSyncService.startScheduledSyncLoop();
    }
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
