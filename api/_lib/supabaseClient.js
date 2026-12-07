/**
 * Lightweight Supabase REST client for persisting & sharing audit reports.
 * Expects a table `prooflens_reports (id text primary key, username text, target_role text, payload jsonb, created_at timestamptz default now())`.
 */

export function isSupabaseConfigured() {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export async function saveReportToSupabase(report) {
  if (!isSupabaseConfigured()) return null;
  const base = process.env.SUPABASE_URL.replace(/\/$/, '');
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  const res = await fetch(`${base}/rest/v1/prooflens_reports`, {
    method: 'POST',
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates,return=representation',
    },
    body: JSON.stringify({
      id: report.id,
      username: report.username,
      target_role: report.targetRole,
      payload: report,
    }),
  });

  if (!res.ok) {
    throw new Error(`Supabase save failed (${res.status})`);
  }
  return report.id;
}

export async function loadReportFromSupabase(id) {
  if (!isSupabaseConfigured()) return null;
  const base = process.env.SUPABASE_URL.replace(/\/$/, '');
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  const res = await fetch(
    `${base}/rest/v1/prooflens_reports?id=eq.${encodeURIComponent(id)}&select=payload&limit=1`,
    {
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
      },
    }
  );
  if (!res.ok) return null;
  const rows = await res.json();
  return Array.isArray(rows) && rows[0]?.payload ? rows[0].payload : null;
}
