import { getRedisClient } from '../services/redisClient.js';

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

class MemoryCache {
  private cache = new Map<string, CacheEntry<any>>();

  async getOrSet<T>(key: string, ttlMs: number, fetcher: () => Promise<T>): Promise<T> {
    const redis = getRedisClient();
    const redisKey = `cache:${key}`;
    if (redis) {
      try {
        const cachedRaw = await redis.get(redisKey);
        if (cachedRaw) {
          return JSON.parse(cachedRaw) as T;
        }
        const freshData = await fetcher();
        await redis.set(redisKey, JSON.stringify(freshData), 'PX', ttlMs);
        return freshData;
      } catch (err: any) {
        console.warn('[cache] Redis fallback to memory:', err?.message || err);
      }
    }

    const now = Date.now();
    const existing = this.cache.get(key);

    if (existing && existing.expiresAt > now) {
      return existing.data as T;
    }

    const freshData = await fetcher();
    this.cache.set(key, {
      data: freshData,
      expiresAt: now + ttlMs
    });

    return freshData;
  }

  invalidate(keyOrPrefix: string): void {
    for (const key of this.cache.keys()) {
      if (key === keyOrPrefix || key.startsWith(keyOrPrefix)) {
        this.cache.delete(key);
      }
    }

    const redis = getRedisClient();
    if (redis) {
      void (async () => {
        try {
          let cursor = '0';
          do {
            const [nextCursor, keys] = await redis.scan(cursor, 'MATCH', `cache:${keyOrPrefix}*`, 'COUNT', 100);
            cursor = nextCursor;
            if (keys.length > 0) {
              await redis.del(...keys);
            }
          } while (cursor !== '0');
        } catch {}
      })();
    }
  }

  clear(): void {
    this.cache.clear();
  }
}

export const apiCache = new MemoryCache();
