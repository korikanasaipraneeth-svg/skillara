import { Redis } from 'ioredis';

const redisUrl = process.env.REDIS_URL || 'redis://127.0.0.1:6379';

let redisConnected = false;
let warnedOffline = false;

export const redis = new Redis(redisUrl, {
  maxRetriesPerRequest: 1,
  enableReadyCheck: true,
  lazyConnect: true,
  retryStrategy(times) {
    if (times > 3) {
      return null; // Stop retrying if no local Redis server is running
    }
    return Math.min(times * 200, 1000);
  },
});

redis.on('ready', () => {
  redisConnected = true;
  warnedOffline = false;
  console.log('Redis connected:', redisUrl);
});

redis.on('close', () => {
  redisConnected = false;
});

redis.on('error', (err) => {
  redisConnected = false;
  if (!warnedOffline) {
    warnedOffline = true;
    console.warn(`Redis unavailable (${err.message}). Using in-memory fallback.`);
  }
});

// In-memory fallback store when Redis server is offline
const memoryCache = new Map<string, { value: string; expiresAt: number }>();

export async function initRedis(): Promise<boolean> {
  try {
    await redis.connect();
    await redis.ping();
    redisConnected = true;
    return true;
  } catch {
    redisConnected = false;
    return false;
  }
}

export function isRedisReady(): boolean {
  return redisConnected && redis.status === 'ready';
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  if (isRedisReady()) {
    try {
      const raw = await redis.get(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  }

  const entry = memoryCache.get(key);
  if (!entry) return null;
  if (entry.expiresAt < Date.now()) {
    memoryCache.delete(key);
    return null;
  }
  return JSON.parse(entry.value) as T;
}

export async function cacheSet(key: string, value: unknown, ttlSeconds = 300): Promise<void> {
  const serialized = JSON.stringify(value);
  if (isRedisReady()) {
    try {
      await redis.set(key, serialized, 'EX', ttlSeconds);
      return;
    } catch {
      // Fall through to memory cache
    }
  }

  memoryCache.set(key, {
    value: serialized,
    expiresAt: Date.now() + ttlSeconds * 1000,
  });
}

export async function cacheDel(...keys: string[]): Promise<void> {
  if (keys.length === 0) return;
  if (isRedisReady()) {
    try {
      await redis.del(...keys);
    } catch {
      // Ignore
    }
  }
  for (const k of keys) {
    memoryCache.delete(k);
  }
}

export async function redisHealthCheck(): Promise<{
  connected: boolean;
  mode: 'redis' | 'memory-fallback';
}> {
  if (isRedisReady()) {
    try {
      const pong = await redis.ping();
      if (pong === 'PONG') {
        return { connected: true, mode: 'redis' };
      }
    } catch {
      // Fall through
    }
  }
  return { connected: false, mode: 'memory-fallback' };
}
