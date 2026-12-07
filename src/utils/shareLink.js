/**
 * Portable shareable report links:
 * 1. Saves to /api/reports (Supabase) if configured, returning ?id=...
 * 2. Always falls back to a self-contained UTF-8 URL hash (#r=...) so links work anywhere with zero DB.
 */

function toBase64Utf8(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Utf8(b64url) {
  const b64 = b64url.replace(/-/g, '+').replace(/_/g, '/');
  const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4));
  const binary = atob(b64 + pad);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export async function createShareableReportUrl(report) {
  const baseUrl = `${window.location.origin}${window.location.pathname}`;

  try {
    const res = await fetch('/api/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ report }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.saved && data?.id) {
        return `${baseUrl}?id=${encodeURIComponent(data.id)}`;
      }
    }
  } catch {
    // Fallback to URL snapshot
  }

  // Trim large optional text so the URL remains compact
  const compact = {
    ...report,
    repositoriesInspected: (report.repositoriesInspected || []).map((r) => ({
      name: r.name,
      url: r.url,
      language: r.language,
      stars: r.stars,
      highlights: r.highlights,
    })),
  };
  const encoded = toBase64Utf8(JSON.stringify(compact));
  return `${baseUrl}#r=${encoded}`;
}

export async function loadSharedReportFromLocation() {
  try {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    if (id) {
      const res = await fetch(`/api/reports?id=${encodeURIComponent(id)}`);
      if (res.ok) {
        const data = await res.json();
        if (data?.report) return data.report;
      }
    }

    const hash = window.location.hash || '';
    if (hash.startsWith('#r=')) {
      const encoded = hash.slice(3);
      const parsed = JSON.parse(fromBase64Utf8(encoded));
      if (parsed && parsed.username && Array.isArray(parsed.skills)) {
        return parsed;
      }
    }
  } catch {
    // Ignore invalid share payloads
  }
  return null;
}
