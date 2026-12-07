const buckets = new Map();

/**
 * Distributed fixed-window rate limiter using Upstash Redis REST API when configured,
 * falling back cleanly to in-memory buckets.
 */
export async function checkRateLimit(key, limit = 25, windowMs = 60_000) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (url && token) {
    try {
      const base = url.replace(/\/$/, '');
      const windowBucket = Math.floor(Date.now() / windowMs);
      const redisKey = `rl:${key}:${windowBucket}`;
      const res = await fetch(`${base}/incr/${encodeURIComponent(redisKey)}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        const count = Number(data?.result || 1);
        if (count === 1) {
          fetch(`${base}/expire/${encodeURIComponent(redisKey)}/${Math.ceil(windowMs / 1000)}`, {
            method: 'POST',
            headers: { Authorization: `Bearer ${token}` },
          }).catch(() => {});
        }
        return {
          allowed: count <= limit,
          remaining: Math.max(0, limit - count),
          distributed: true,
        };
      }
    } catch {
      // Fallback to local bucket
    }
  }

  const now = Date.now();
  const entry = buckets.get(key) || { count: 0, resetAt: now + windowMs };

  if (now > entry.resetAt) {
    entry.count = 0;
    entry.resetAt = now + windowMs;
  }

  entry.count += 1;
  buckets.set(key, entry);

  return {
    allowed: entry.count <= limit,
    remaining: Math.max(0, limit - entry.count),
    resetAt: entry.resetAt,
    distributed: false,
  };
}
