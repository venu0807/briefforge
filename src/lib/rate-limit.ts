import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { env } from "./env";

type Duration = `${number} ${"ms" | "s" | "m" | "h" | "d"}` | `${number}${"ms" | "s" | "m" | "h" | "d"}`;

let ratelimit: Ratelimit | null = null;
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

function getRatelimit(): Ratelimit | null {
  if (ratelimit) return ratelimit;
  const redisClient = getRedis();
  if (!redisClient) return null;
  ratelimit = new Ratelimit({
    redis: redisClient,
    limiter: Ratelimit.slidingWindow(20, "24 h"),
    analytics: true,
    prefix: "ratelimit:brief",
  });
  return ratelimit;
}

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
  retryAfter?: number;
}

export async function checkRateLimit(
  identifier: string,
  options?: { limit?: number; window?: Duration }
): Promise<RateLimitResult> {
  const limiter = getRatelimit();
  if (!limiter) {
    return { success: true, limit: 0, remaining: 0, reset: 0 };
  }

  const { limit = 20, window = "24 h" as Duration } = options || {};
  const redisClient = getRedis();
  if (!redisClient) {
    return { success: true, limit: 0, remaining: 0, reset: 0 };
  }
  const customLimiter = new Ratelimit({
    redis: redisClient,
    limiter: Ratelimit.slidingWindow(limit, window),
    prefix: "ratelimit:brief",
  });

  let result;
  try {
    result = await customLimiter.limit(identifier);
  } catch {
    // Fail closed: if the limiter is configured but unusable, deny rather than
    // silently allowing unlimited requests (monetization is gated on this).
    return { success: false, limit, remaining: 0, reset: Date.now() + 60_000, retryAfter: 60 };
  }
  return {
    success: result.success,
    limit: result.limit,
    remaining: result.remaining,
    reset: result.reset,
    retryAfter: result.success ? undefined : Math.ceil((result.reset - Date.now()) / 1000),
  };
}

export async function checkBriefGenerationLimit(userId: string): Promise<RateLimitResult> {
  return checkRateLimit(`user:${userId}`, { limit: 20, window: "24 h" as Duration });
}

export async function checkIpRateLimit(ip: string): Promise<RateLimitResult> {
  return checkRateLimit(`ip:${ip}`, { limit: 10, window: "1 h" as Duration });
}

export function getRateLimitHeaders(result: RateLimitResult): Record<string, string> {
  const headers: Record<string, string> = {
    "X-RateLimit-Limit": result.limit.toString(),
    "X-RateLimit-Remaining": result.remaining.toString(),
    "X-RateLimit-Reset": result.reset.toString(),
  };
  if (result.retryAfter) {
    headers["Retry-After"] = result.retryAfter.toString();
  }
  return headers;
}