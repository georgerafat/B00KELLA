import { createClient } from "redis";

// In-memory cache fallback
const memoryCache = new Map<string, { value: any; expires: number }>();

let redisClient: ReturnType<typeof createClient> | null = null;
let redisConnected = false;

// Initialize Redis client only if REDIS_URL is provided
if (process.env.REDIS_URL || process.env.UPSTASH_REDIS_REST_URL) {
  try {
    redisClient = createClient({
      url: process.env.REDIS_URL || process.env.UPSTASH_REDIS_REST_URL || "redis://localhost:6379",
    });

    redisClient.on("error", (err) => {
      console.error("Redis Client Error", err);
      redisConnected = false;
    });

    redisClient.on("connect", () => {
      redisConnected = true;
      console.log("Redis connected successfully");
    });

    if (!redisClient.isOpen) {
      redisClient.connect().catch((err) => {
        console.warn("Redis connection failed, using memory cache:", err.message);
        redisConnected = false;
      });
    }
  } catch (error) {
    console.warn("Redis initialization failed, using memory cache:", error);
    redisConnected = false;
  }
} else {
  console.log("Redis not configured, using memory cache");
}

export { redisClient };

// Cache helper functions with fallback to memory cache
export async function getCache<T>(key: string): Promise<T | null> {
  try {
    // Try Redis first if available
    if (redisClient && redisConnected) {
      const data = await redisClient.get(key);
      if (data) return JSON.parse(data);
    }

    // Fallback to memory cache
    const cached = memoryCache.get(key);
    if (cached && cached.expires > Date.now()) {
      return cached.value;
    } else if (cached) {
      memoryCache.delete(key);
    }

    return null;
  } catch (error) {
    console.error("Cache get error:", error);
    // Fallback to memory cache on error
    const cached = memoryCache.get(key);
    if (cached && cached.expires > Date.now()) {
      return cached.value;
    }
    return null;
  }
}

export async function setCache(key: string, value: any, ttl: number = 3600): Promise<void> {
  try {
    // Try Redis first if available
    if (redisClient && redisConnected) {
      await redisClient.setEx(key, ttl, JSON.stringify(value));
      return;
    }

    // Fallback to memory cache
    const expires = Date.now() + ttl * 1000;
    memoryCache.set(key, { value, expires });

    // Clean up expired entries periodically
    if (memoryCache.size > 1000) {
      const now = Date.now();
      for (const [k, v] of memoryCache.entries()) {
        if (v.expires <= now) {
          memoryCache.delete(k);
        }
      }
    }
  } catch (error) {
    console.error("Cache set error:", error);
    // Fallback to memory cache on error
    const expires = Date.now() + ttl * 1000;
    memoryCache.set(key, { value, expires });
  }
}

export async function deleteCache(key: string): Promise<void> {
  try {
    if (redisClient && redisConnected) {
      await redisClient.del(key);
    }
    memoryCache.delete(key);
  } catch (error) {
    console.error("Cache delete error:", error);
    memoryCache.delete(key);
  }
}

export async function clearCachePattern(pattern: string): Promise<void> {
  try {
    if (redisClient && redisConnected) {
      const keys = await redisClient.keys(pattern);
      if (keys.length > 0) {
        await redisClient.del(keys);
      }
    }
    // Clear from memory cache
    for (const key of memoryCache.keys()) {
      if (key.includes(pattern.replace("*", ""))) {
        memoryCache.delete(key);
      }
    }
  } catch (error) {
    console.error("Cache clear pattern error:", error);
  }
}

