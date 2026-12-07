const memoryCache = new Map();

/**
 * Distributed cache backed by Upstash Redis REST API when configured,
 * with automatic in-memory TTL fallback.
 */
export async function getCachedValue(key) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (url && token) {
    try {
      const res = await fetch(`${url.replace(/\/$/, '')}/get/${encodeURIComponent(key)}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.result) {
          return JSON.parse(data.result);
        }
      }
    } catch {
      // Fallback to in-memory cache
    }
  }

  const hit = memoryCache.get(key);
  if (!hit) return null;
  if (Date.now() > hit.expiresAt) {
    memoryCache.delete(key);
    return null;
  }
  return hit.value;
}

export async function setCachedValue(key, value, ttlSeconds = 900) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (url && token) {
    try {
      await fetch(`${url.replace(/\/$/, '')}/set/${encodeURIComponent(key)}?EX=${ttlSeconds}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(JSON.stringify(value)),
      });
      return;
    } catch {
      // Fallback to in-memory cache
    }
  }

  memoryCache.set(key, {
    value,
    expiresAt: Date.now() + ttlSeconds * 1000,
  });
}
