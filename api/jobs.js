import { getCachedValue, setCachedValue } from './_lib/cache.js';
import { checkRateLimit } from './_lib/rateLimit.js';

function stripHtml(html) {
  if (!html || typeof html !== 'string') return '';
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

const ADZUNA_COUNTRY_MAP = {
  india: 'in',
  usa: 'us',
  europe: 'gb',
  worldwide: 'us',
  any: 'in',
};

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const ip = req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'anon';
  const rate = await checkRateLimit(`jobs:${ip}`, 30, 60_000);
  if (!rate.allowed) {
    return res.status(429).json({ error: 'Too many job search requests.' });
  }

  const q = typeof req.query?.q === 'string' ? req.query.q.trim() : 'software developer';
  const country = typeof req.query?.country === 'string' ? req.query.country.trim().toLowerCase() : 'any';

  const cacheKey = `jobs:${country}:${q.toLowerCase()}`;
  const cached = await getCachedValue(cacheKey);
  if (cached) {
    return res.status(200).json({ ...cached, cached: true });
  }

  const jobs = [];

  // 1. Optional Adzuna Official Regional Jobs API (India, US, UK, etc.)
  const adzunaId = process.env.ADZUNA_APP_ID;
  const adzunaKey = process.env.ADZUNA_APP_KEY;
  if (adzunaId && adzunaKey) {
    try {
      const cc = ADZUNA_COUNTRY_MAP[country] || 'in';
      const url = `https://api.adzuna.com/v1/api/jobs/${cc}/search/1?app_id=${encodeURIComponent(adzunaId)}&app_key=${encodeURIComponent(adzunaKey)}&results_per_page=8&what=${encodeURIComponent(q)}`;
      const r = await fetch(url);
      if (r.ok) {
        const data = await r.json();
        for (const item of data?.results || []) {
          jobs.push({
            id: `adzuna-${item.id}`,
            title: item.title,
            company: item.company?.display_name || 'Hiring Partner',
            location: item.location?.display_name || cc.toUpperCase(),
            source: 'Adzuna Live API',
            url: item.redirect_url,
            tags: [item.category?.label || 'Engineering', cc.toUpperCase()],
            description: stripHtml(item.description).slice(0, 1200),
          });
        }
      }
    } catch {
      // Continue to other public job boards
    }
  }

  // 2. Public Greenhouse Tech Company Board API (no auth required)
  try {
    const ghRes = await fetch('https://boards-api.greenhouse.io/v1/boards/vercel/jobs?content=true');
    if (ghRes.ok) {
      const ghData = await ghRes.json();
      const keywords = q.toLowerCase().split(/\s+/).filter((w) => w.length > 2);
      const matching = (ghData?.jobs || [])
        .filter((j) => {
          const text = `${j.title} ${j.location?.name || ''}`.toLowerCase();
          return /engineer|developer|software|frontend|backend|full/i.test(text) &&
            (keywords.length === 0 || keywords.some((k) => text.includes(k)) || text.includes('engineer'));
        })
        .slice(0, 4);

      for (const item of matching) {
        jobs.push({
          id: `greenhouse-${item.id}`,
          title: item.title,
          company: 'Vercel (Greenhouse ATS)',
          location: item.location?.name || 'Remote',
          source: 'Greenhouse ATS API',
          url: item.absolute_url,
          tags: ['Engineering', item.location?.name || 'Remote'].slice(0, 3),
          description: stripHtml(item.content).slice(0, 1200) || `${item.title} at Vercel`,
        });
      }
    }
  } catch {
    // Ignore
  }

  const out = { jobs };
  await setCachedValue(cacheKey, out, 600);
  return res.status(200).json(out);
}
