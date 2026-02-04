import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

// Initialize Redis client (fallback to in-memory if Redis not configured)
let redis: Redis | null = null;
let ratelimit: Ratelimit | null = null;

try {
  if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    redis = new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL,
      token: process.env.UPSTASH_REDIS_REST_TOKEN,
    });

    ratelimit = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(10, '10 s'),
      analytics: true,
    });
  }
} catch (error) {
  console.warn('Redis not configured, using in-memory rate limiting');
}

// Fallback in-memory rate limiting
const requestCounts = new Map<string, { count: number; resetTime: number }>();

export const rateLimit = {
  limit: async (identifier: string) => {
    // Use Upstash if available
    if (ratelimit) {
      const { success } = await ratelimit.limit(identifier);
      return { success };
    }

    // Fallback to in-memory
    const now = Date.now();
    const record = requestCounts.get(identifier);

    if (!record || now > record.resetTime) {
      requestCounts.set(identifier, {
        count: 1,
        resetTime: now + 10000, // 10 seconds
      });
      return { success: true };
    }

    if (record.count >= 10) {
      return { success: false };
    }

    record.count++;
    return { success: true };
  },
};

