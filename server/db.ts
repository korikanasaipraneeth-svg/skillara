import { Pool, type QueryResultRow } from 'pg';

const primaryUrl =
  process.env.DATABASE_URL || 'postgresql://postgres@localhost:5432/skillara_db';
const neonBackupUrl = process.env.NEON_DATABASE_URL || '';

function createPool(connectionString: string): Pool {
  const requiresSsl =
    connectionString.includes('neon.tech') ||
    connectionString.includes('sslmode=require') ||
    process.env.PGSSLMODE === 'require';

  return new Pool({
    connectionString,
    ...(requiresSsl
      ? { ssl: { rejectUnauthorized: process.env.PGSSL_REJECT_UNAUTHORIZED !== 'false' } }
      : {}),
  });
}

export const primaryPool = createPool(primaryUrl);
export const neonBackupPool = neonBackupUrl ? createPool(neonBackupUrl) : null;

let activePool: Pool = primaryPool;
let activeDbMode: 'primary' | 'neon-backup' = 'primary';

export function getActivePool(): Pool {
  return activePool;
}

export async function initDatabase(): Promise<'primary' | 'neon-backup'> {
  try {
    await primaryPool.query('SELECT 1');
    activePool = primaryPool;
    activeDbMode = 'primary';
    return 'primary';
  } catch (primaryErr) {
    if (neonBackupPool) {
      console.warn(
        'Primary PostgreSQL unavailable, switching to Neon backup database:',
        primaryErr instanceof Error ? primaryErr.message : primaryErr
      );
      await neonBackupPool.query('SELECT 1');
      activePool = neonBackupPool;
      activeDbMode = 'neon-backup';
      return 'neon-backup';
    }
    throw primaryErr;
  }
}

export async function dbHealthCheck(): Promise<{
  connected: boolean;
  mode: 'primary' | 'neon-backup' | 'disconnected';
}> {
  try {
    await activePool.query('SELECT 1');
    return { connected: true, mode: activeDbMode };
  } catch {
    return { connected: false, mode: 'disconnected' };
  }
}

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[]
): Promise<T[]> {
  const result = await activePool.query<T>(text, params);
  return result.rows;
}

export async function queryOne<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[]
): Promise<T | null> {
  const result = await activePool.query<T>(text, params);
  return result.rows[0] ?? null;
}

export async function execute(text: string, params?: unknown[]): Promise<number> {
  const result = await activePool.query(text, params);
  return result.rowCount ?? 0;
}

export async function runMigrations(): Promise<void> {
  await activePool.query(`
    CREATE TABLE IF NOT EXISTS external_integrations (
      id TEXT PRIMARY KEY,
      candidate_id TEXT NOT NULL,
      provider TEXT NOT NULL CHECK(provider IN ('github', 'linkedin', 'leetcode')),
      external_account_id TEXT,
      external_username TEXT,
      profile_url TEXT,
      connection_status TEXT NOT NULL DEFAULT 'disconnected' CHECK(connection_status IN ('connected', 'disconnected', 'error', 'token_expired', 'pending_verification')),
      verification_status TEXT NOT NULL DEFAULT 'unverified' CHECK(verification_status IN ('verified', 'unverified', 'pending')),
      encrypted_access_token TEXT,
      encrypted_refresh_token TEXT,
      granted_scopes TEXT,
      token_expiry TEXT,
      last_successful_sync TEXT,
      last_sync_attempt TEXT,
      next_sync_time TEXT,
      last_sync_error TEXT,
      profile_data_json TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      UNIQUE(candidate_id, provider)
    );

    CREATE TABLE IF NOT EXISTS oauth_states (
      state TEXT PRIMARY KEY,
      candidate_id TEXT NOT NULL,
      provider TEXT NOT NULL CHECK(provider IN ('github', 'linkedin')),
      code_verifier TEXT NOT NULL,
      redirect_uri TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS leetcode_challenges (
      id TEXT PRIMARY KEY,
      candidate_id TEXT NOT NULL,
      username TEXT NOT NULL,
      challenge_token TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      UNIQUE(candidate_id, username)
    );

    CREATE TABLE IF NOT EXISTS integration_audit_logs (
      id TEXT PRIMARY KEY,
      candidate_id TEXT NOT NULL,
      provider TEXT NOT NULL,
      event TEXT NOT NULL,
      details TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS coding_questions (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      problem_number INTEGER NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      difficulty TEXT NOT NULL CHECK(difficulty IN ('Easy', 'Medium', 'Hard')),
      category TEXT NOT NULL,
      topics_json TEXT NOT NULL,
      companies_json TEXT NOT NULL,
      constraints_text TEXT NOT NULL,
      input_format TEXT NOT NULL,
      output_format TEXT NOT NULL,
      explanation TEXT,
      supported_languages_json TEXT NOT NULL,
      function_name TEXT NOT NULL,
      starter_code_json TEXT NOT NULL,
      sample_test_cases_json TEXT NOT NULL,
      hidden_test_cases_json TEXT NOT NULL,
      time_limit_ms INTEGER NOT NULL DEFAULT 2000,
      memory_limit_mb INTEGER NOT NULL DEFAULT 128,
      status TEXT NOT NULL DEFAULT 'published' CHECK(status IN ('draft', 'published', 'scheduled', 'archived')),
      scheduled_at TEXT,
      deleted_at TEXT,
      created_by TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS daily_challenges (
      challenge_date TEXT PRIMARY KEY,
      question_id TEXT NOT NULL REFERENCES coding_questions(id),
      assigned_by TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS coding_submissions (
      id TEXT PRIMARY KEY,
      candidate_id TEXT NOT NULL,
      question_id TEXT NOT NULL REFERENCES coding_questions(id),
      language TEXT NOT NULL,
      source_code TEXT NOT NULL,
      verdict TEXT NOT NULL,
      passed_count INTEGER NOT NULL DEFAULT 0,
      total_count INTEGER NOT NULL DEFAULT 0,
      execution_time_ms INTEGER NOT NULL DEFAULT 0,
      memory_kb INTEGER NOT NULL DEFAULT 0,
      error_output TEXT,
      test_results_json TEXT,
      is_daily_challenge INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS candidate_daily_activity (
      candidate_id TEXT NOT NULL,
      activity_date TEXT NOT NULL,
      accepted_count INTEGER NOT NULL DEFAULT 0,
      daily_challenge_completed INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY(candidate_id, activity_date)
    );

    CREATE TABLE IF NOT EXISTS candidate_bookmarks (
      candidate_id TEXT NOT NULL,
      question_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      PRIMARY KEY(candidate_id, question_id)
    );

    CREATE TABLE IF NOT EXISTS assessment_security_events (
      id TEXT PRIMARY KEY,
      candidate_id TEXT NOT NULL,
      question_id TEXT NOT NULL,
      session_id TEXT NOT NULL,
      event_type TEXT NOT NULL,
      metadata_json TEXT,
      created_at TEXT NOT NULL
    );
  `);
}
