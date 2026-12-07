import { getCachedValue, setCachedValue } from './_lib/cache.js';
import { runGeminiAudit } from './_lib/geminiClient.js';
import { runGroqAudit } from './_lib/groqClient.js';
import { checkRateLimit } from './_lib/rateLimit.js';
import { validateAuditPayload } from './_lib/validateRequest.js';

function hashKey(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const ip = req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'anon';
  const rate = await checkRateLimit(`audit:${ip}`, 20, 60_000);
  if (!rate.allowed) {
    return res.status(429).json({ error: 'Rate limit exceeded. Please try again in a minute.' });
  }

  const validation = validateAuditPayload(req.body);
  if (!validation.valid) {
    return res.status(400).json({ error: validation.error });
  }

  const payload = validation.data;
  const cacheKey = `audit:${payload.username.toLowerCase()}:${hashKey(payload.jobDescription)}`;

  const cached = await getCachedValue(cacheKey);
  if (cached) {
    return res.status(200).json({ ...cached, cached: true });
  }

  try {
    const groqResult = await runGroqAudit(payload);
    const out = {
      provider: 'Groq (llama-3.3-70b-versatile)',
      enrichment: groqResult,
    };
    await setCachedValue(cacheKey, out, 900);
    return res.status(200).json(out);
  } catch {
    try {
      const geminiResult = await runGeminiAudit(payload);
      const out = {
        provider: 'Google Gemini (gemini-2.5-flash)',
        enrichment: geminiResult,
      };
      await setCachedValue(cacheKey, out, 900);
      return res.status(200).json(out);
    } catch {
      return res.status(200).json({
        provider: 'Deterministic Rule Engine (AI fallback)',
        enrichment: null,
      });
    }
  }
}
