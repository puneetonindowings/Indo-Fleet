import { Request, Response, NextFunction } from 'express';
import { getRedisClient } from '../services/redisClient.js';

interface RateLimitRecord {
  count: number;
  resetTime: number;
}

const rateLimitStore = new Map<string, RateLimitRecord>();

setInterval(() => {
  const now = Date.now();
  for (const [key, record] of rateLimitStore.entries()) {
    if (now > record.resetTime) {
      rateLimitStore.delete(key);
    }
  }
}, 10 * 60 * 1000);

export function getClientIp(req: Request): string {
  let ip = req.ip || req.socket?.remoteAddress || '127.0.0.1';
  if (ip.startsWith('::ffff:')) {
    ip = ip.substring(7);
  }
  return ip;
}

/**
 * Creates an Express rate limiting middleware backed by Redis (when REDIS_URL is configured)
 * with automatic in-memory fallback.
 */
export const createRateLimiter = (
  windowMs: number = 15 * 60 * 1000,
  maxRequests: number = 10,
  message: string = 'Too many requests. Please try again after a few minutes.'
) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const clientIp = getClientIp(req);
    const basePath = `${req.baseUrl || ''}${req.path}`;
    const now = Date.now();

    const keys: string[] = [`rl:${basePath}:ip:${clientIp}`];
    const rawTarget = req.body?.email || req.body?.phone;
    if (rawTarget && typeof rawTarget === 'string' && rawTarget.trim()) {
      keys.push(`rl:${basePath}:target:${rawTarget.toLowerCase().trim()}`);
    }

    const redis = getRedisClient();
    if (redis) {
      try {
        for (const key of keys) {
          const count = await redis.incr(key);
          if (count === 1) {
            await redis.pexpire(key, windowMs);
          }
          if (count > maxRequests) {
            const ttlMs = await redis.pttl(key);
            const retryAfterSeconds = Math.max(1, Math.ceil((ttlMs > 0 ? ttlMs : windowMs) / 1000));
            res.setHeader('Retry-After', retryAfterSeconds);
            res.status(429).json({ error: message, retryAfterSeconds });
            return;
          }
        }
        next();
        return;
      } catch (err: any) {
        console.warn('[rateLimiter] Redis fallback to memory:', err?.message || err);
      }
    }

    for (const key of keys) {
      const record = rateLimitStore.get(key);
      if (record && now <= record.resetTime && record.count >= maxRequests) {
        const retryAfterSeconds = Math.ceil((record.resetTime - now) / 1000);
        res.setHeader('Retry-After', retryAfterSeconds);
        res.status(429).json({
          error: message,
          retryAfterSeconds
        });
        return;
      }
    }

    for (const key of keys) {
      const record = rateLimitStore.get(key);
      if (!record || now > record.resetTime) {
        rateLimitStore.set(key, { count: 1, resetTime: now + windowMs });
      } else {
        record.count += 1;
      }
    }

    next();
  };
};
