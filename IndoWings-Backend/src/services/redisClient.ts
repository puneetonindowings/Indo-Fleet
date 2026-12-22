import { Redis } from 'ioredis';

let redisClient: Redis | null = null;
let redisReady = false;
let initAttempted = false;

/**
 * Returns a shared Redis client when REDIS_URL is configured and reachable.
 * Returns null so callers can fall back to in-memory storage seamlessly.
 */
export function getRedisClient(): Redis | null {
  const url = (process.env.REDIS_URL || '').trim();
  if (!url) return null;

  if (!initAttempted) {
    initAttempted = true;
    try {
      redisClient = new Redis(url, {
        maxRetriesPerRequest: 1,
        enableReadyCheck: true,
        lazyConnect: false,
        retryStrategy: (times) => Math.min(times * 500, 10_000),
      });
      redisClient.on('ready', () => {
        redisReady = true;
        console.log('[redis] Connected and ready for shared rate limiting & cache.');
      });
      redisClient.on('error', (err) => {
        redisReady = false;
        console.warn('[redis] Connection notice (using in-memory fallback):', err.message);
      });
      redisClient.on('close', () => {
        redisReady = false;
      });
    } catch (err: any) {
      console.warn('[redis] Init failed (using in-memory fallback):', err?.message || err);
      redisClient = null;
      redisReady = false;
    }
  }

  return redisClient && redisReady ? redisClient : null;
}
