interface RateLimitEntry {
  count: number;
  firstRequest: number;
}

const rateLimitMap = new Map<string, RateLimitEntry>();

export function checkRateLimit(
  identifier: string,
  maxRequests: number = 5,
  windowMs: number = 60 * 60 * 1000
): { allowed: boolean; remaining: number; resetAt: number } {
  const now = Date.now();
  const entry = rateLimitMap.get(identifier);

  if (!entry) {
    rateLimitMap.set(identifier, { count: 1, firstRequest: now });
    return { allowed: true, remaining: maxRequests - 1, resetAt: now + windowMs };
  }

  if (now - entry.firstRequest > windowMs) {
    rateLimitMap.set(identifier, { count: 1, firstRequest: now });
    return { allowed: true, remaining: maxRequests - 1, resetAt: now + windowMs };
  }

  if (entry.count >= maxRequests) {
    return { allowed: false, remaining: 0, resetAt: entry.firstRequest + windowMs };
  }

  entry.count += 1;
  return { allowed: true, remaining: maxRequests - entry.count, resetAt: entry.firstRequest + windowMs };
}

export function getRateLimitStatus(
  identifier: string,
  maxRequests: number = 5,
  windowMs: number = 60 * 60 * 1000
): { remaining: number; resetAt: number } {
  const now = Date.now();
  const entry = rateLimitMap.get(identifier);

  if (!entry || now - entry.firstRequest > windowMs) {
    return { remaining: maxRequests, resetAt: now + windowMs };
  }

  return { remaining: Math.max(0, maxRequests - entry.count), resetAt: entry.firstRequest + windowMs };
}
