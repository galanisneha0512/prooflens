import { buildAuditSystemPrompt, buildAuditUserPrompt } from './auditPrompt.js';

function cleanAndParseJson(rawText) {
  const cleaned = String(rawText || '')
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned);
}

async function callGeminiModel(model, apiKey, payload) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 14000);

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(endpoint, {
      method: 'POST',
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ text: `${buildAuditSystemPrompt()}\n\nINPUT:\n${buildAuditUserPrompt(payload)}` }],
          },
        ],
        generationConfig: {
          temperature: 0.25,
          maxOutputTokens: 3200,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => '');
      throw new Error(`Gemini ${model} failed (${res.status}): ${errBody.slice(0, 140)}`);
    }

    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error(`Gemini ${model} returned empty content`);
    return { parsed: cleanAndParseJson(text), model };
  } finally {
    clearTimeout(timeout);
  }
}

export async function runGeminiAudit(payload) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY not configured');
  }

  try {
    return await callGeminiModel('gemini-3.5-flash-lite', apiKey, payload);
  } catch {
    return await callGeminiModel('gemini-flash-latest', apiKey, payload);
  }
}
