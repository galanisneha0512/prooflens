import { getCachedValue, setCachedValue } from './_lib/cache.js';
import { checkRateLimit } from './_lib/rateLimit.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const ip = req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'anon';
  const rate = await checkRateLimit(`gh:${ip}`, 45, 60_000);
  if (!rate.allowed) {
    return res.status(429).json({ error: 'Too many requests. Please wait a minute.' });
  }

  const username = typeof req.query?.username === 'string' ? req.query.username.trim().replace(/^@/, '') : '';
  if (!/^[a-zA-Z0-9-]{1,39}$/.test(username)) {
    return res.status(400).json({ error: 'Invalid GitHub username.' });
  }

  const userToken = typeof req.headers['x-github-token'] === 'string' ? req.headers['x-github-token'].trim() : '';
  const activeToken = userToken || process.env.GITHUB_TOKEN || '';

  // Only cache public unauthenticated/shared-token lookups
  if (!userToken) {
    const cached = await getCachedValue(`gh:${username.toLowerCase()}`);
    if (cached) {
      return res.status(200).json({ ...cached, cached: true });
    }
  }

  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'ProofLens-Auditor',
  };
  if (activeToken) {
    headers.Authorization = `Bearer ${activeToken}`;
  }

  try {
    const userRes = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, { headers });
    if (!userRes.ok) {
      return res.status(userRes.status).json({ error: `GitHub API returned ${userRes.status}` });
    }
    const user = await userRes.json();

    const reposEndpoint = userToken
      ? `https://api.github.com/user/repos?sort=updated&per_page=30&affiliation=owner,collaborator`
      : `https://api.github.com/users/${encodeURIComponent(user.login)}/repos?sort=updated&per_page=30`;

    const reposRes = await fetch(reposEndpoint, { headers });
    const repos = reposRes.ok ? await reposRes.json() : [];

    const payload = { user, repos: Array.isArray(repos) ? repos : [] };
    if (!userToken) {
      await setCachedValue(`gh:${username.toLowerCase()}`, payload, 900);
    }

    return res.status(200).json(payload);
  } catch {
    return res.status(502).json({ error: 'Failed to reach GitHub API.' });
  }
}
