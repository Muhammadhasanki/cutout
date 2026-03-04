// lib/rateLimiter.ts
import { RateLimiterMemory } from 'rate-limiter-flexible';

// 10 requests per minute per IP
const rateLimiter = new RateLimiterMemory({
  points: 10,
  duration: 60,
});

// 3 batch requests per minute per IP
const batchRateLimiter = new RateLimiterMemory({
  points: 3,
  duration: 60,
});

export async function checkRateLimit(ip: string, isBatch = false): Promise<{
  allowed: boolean;
  remainingPoints?: number;
  msBeforeNext?: number;
}> {
  try {
    const limiter = isBatch ? batchRateLimiter : rateLimiter;
    const res = await limiter.consume(ip);
    return { allowed: true, remainingPoints: res.remainingPoints };
  } catch (err: unknown) {
    const rateLimitErr = err as { msBeforeNextReset?: number };
    return {
      allowed: false,
      msBeforeNext: rateLimitErr.msBeforeNextReset ?? 60000,
    };
  }
}

// Usage counter (in-memory, replace with Redis/DB in production)
const usageCounter = { count: 0, lastReset: Date.now() };

export function incrementUsage(): number {
  const now = Date.now();
  // Reset daily
  if (now - usageCounter.lastReset > 86400000) {
    usageCounter.count = 0;
    usageCounter.lastReset = now;
  }
  usageCounter.count++;
  return usageCounter.count;
}

export function getUsageCount(): number {
  return usageCounter.count;
}
