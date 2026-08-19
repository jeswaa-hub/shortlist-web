// Rate limiting utility for API routes
// Uses in-memory store (resets on server restart)

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const rateLimitStore = new Map<string, RateLimitEntry>();

// Clean up expired entries periodically
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of rateLimitStore.entries()) {
    if (now > entry.resetAt) {
      rateLimitStore.delete(key);
    }
  }
}, 60_000); // Clean every minute

export interface RateLimitConfig {
  windowMs: number;  // Time window in milliseconds
  maxRequests: number;  // Max requests per window
}

// Preset configurations
export const RATE_LIMITS = {
  // AI endpoints: 10 requests per minute
  ai: { windowMs: 60_000, maxRequests: 10 },
  // Auth endpoints: 5 requests per minute (stricter)
  auth: { windowMs: 60_000, maxRequests: 5 },
  // General API: 30 requests per minute
  general: { windowMs: 60_000, maxRequests: 30 },
  // Upload endpoints: 5 requests per minute
  upload: { windowMs: 60_000, maxRequests: 5 },
} as const;

/**
 * Check if a request is rate limited
 * @param identifier - Unique identifier (e.g., IP + userId)
 * @param config - Rate limit configuration
 * @returns { allowed: boolean, remaining: number, resetAt: number }
 */
export function checkRateLimit(
  identifier: string,
  config: RateLimitConfig = RATE_LIMITS.general
): { allowed: boolean; remaining: number; resetAt: number } {
  const now = Date.now();
  const key = identifier;
  const entry = rateLimitStore.get(key);

  if (!entry || now > entry.resetAt) {
    // New window or expired — start fresh
    rateLimitStore.set(key, {
      count: 1,
      resetAt: now + config.windowMs,
    });
    return {
      allowed: true,
      remaining: config.maxRequests - 1,
      resetAt: now + config.windowMs,
    };
  }

  // Within window — increment count
  entry.count++;

  if (entry.count > config.maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      resetAt: entry.resetAt,
    };
  }

  return {
    allowed: true,
    remaining: config.maxRequests - entry.count,
    resetAt: entry.resetAt,
  };
}

/**
 * Get rate limit info from request headers
 */
export function getRateLimitHeaders(
  remaining: number,
  resetAt: number
): Record<string, string> {
  return {
    "X-RateLimit-Remaining": String(remaining),
    "X-RateLimit-Reset": String(Math.ceil(resetAt / 1000)),
  };
}

/**
 * Create a rate-limited handler wrapper
 */
export function withRateLimit(
  handler: (req: any) => Promise<Response>,
  config: RateLimitConfig = RATE_LIMITS.general,
  getIdentifier?: (req: any) => string
) {
  return async (req: any): Promise<Response> => {
    const identifier = getIdentifier
      ? getIdentifier(req)
      : req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "anonymous";

    const { allowed, remaining, resetAt } = checkRateLimit(identifier, config);

    if (!allowed) {
      return new Response(
        JSON.stringify({
          error: "Too many requests. Please try again later.",
          retryAfter: Math.ceil((resetAt - Date.now()) / 1000),
        }),
        {
          status: 429,
          headers: {
            "Content-Type": "application/json",
            "Retry-After": String(Math.ceil((resetAt - Date.now()) / 1000)),
            ...getRateLimitHeaders(remaining, resetAt),
          },
        }
      );
    }

    const response = await handler(req);
    // Add rate limit headers to successful responses
    const headers = new Headers(response.headers);
    const rateLimitHeaders = getRateLimitHeaders(remaining, resetAt);
    for (const [key, value] of Object.entries(rateLimitHeaders)) {
      headers.set(key, value);
    }

    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  };
}
