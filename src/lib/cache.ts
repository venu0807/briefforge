import { Redis } from "@upstash/redis";
import { env } from "./env";

let redis: Redis | null = null;

function getRedis(): Redis | null {
  if (redis) return redis;
  const { UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN } = env;
  if (!UPSTASH_REDIS_REST_URL || !UPSTASH_REDIS_REST_TOKEN) {
    return null;
  }
  redis = new Redis({
    url: UPSTASH_REDIS_REST_URL,
    token: UPSTASH_REDIS_REST_TOKEN,
  });
  return redis;
}

export interface CacheOptions {
  ttl?: number;
  tags?: string[];
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  const client = getRedis();
  if (!client) return null;
  try {
    const data = await client.get<T>(key);
    return data;
  } catch (error) {
    console.error("Cache get error:", error);
    return null;
  }
}

export async function cacheSet<T>(key: string, value: T, options: CacheOptions = {}): Promise<boolean> {
  const client = getRedis();
  if (!client) return false;
  try {
    const { ttl = 3600 } = options;
    await client.set(key, value, { ex: ttl });
    return true;
  } catch (error) {
    console.error("Cache set error:", error);
    return false;
  }
}

export async function cacheDelete(key: string): Promise<boolean> {
  const client = getRedis();
  if (!client) return false;
  try {
    await client.del(key);
    return true;
  } catch (error) {
    console.error("Cache delete error:", error);
    return false;
  }
}

export async function cacheDeleteByTag(tag: string): Promise<number> {
  const client = getRedis();
  if (!client) return 0;
  try {
    const keys = await client.keys(`tag:${tag}:*`);
    if (keys.length === 0) return 0;
    await client.del(...keys);
    return keys.length;
  } catch (error) {
    console.error("Cache delete by tag error:", error);
    return 0;
  }
}

export const CACHE_TTL = {
  RATE_LIMIT: 86400,
  SERP_ANALYSIS: 604800,
  USER_STATS: 3600,
  BRIEF_DETAIL: 300,
  BRIEF_LIST: 60,
} as const;

export function generateCacheKey(prefix: string, ...parts: (string | number)[]): string {
  return `${prefix}:${parts.join(":")}`;
}