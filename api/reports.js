import { checkRateLimit } from './_lib/rateLimit.js';
import {
  isSupabaseConfigured,
  loadReportFromSupabase,
  saveReportToSupabase,
} from './_lib/supabaseClient.js';

export default async function handler(req, res) {
  const ip = req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'anon';
  const rate = await checkRateLimit(`reports:${ip}`, 30, 60_000);
  if (!rate.allowed) {
    return res.status(429).json({ error: 'Rate limit exceeded.' });
  }

  if (req.method === 'GET') {
    const id = typeof req.query?.id === 'string' ? req.query.id.trim() : '';
    if (!id) {
      return res.status(400).json({ error: 'Missing report id.' });
    }
    if (!isSupabaseConfigured()) {
      return res.status(404).json({ error: 'Cloud persistence not configured.' });
    }
    const payload = await loadReportFromSupabase(id);
    if (!payload) {
      return res.status(404).json({ error: 'Report not found.' });
    }
    return res.status(200).json({ report: payload });
  }

  if (req.method === 'POST') {
    const report = req.body?.report;
    if (!report || typeof report !== 'object' || !report.id) {
      return res.status(400).json({ error: 'Invalid report payload.' });
    }
    if (!isSupabaseConfigured()) {
      return res.status(200).json({ saved: false, mode: 'url-snapshot' });
    }
    try {
      const id = await saveReportToSupabase(report);
      return res.status(200).json({ saved: true, id, mode: 'supabase' });
    } catch (err) {
      return res.status(502).json({ error: err.message });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
