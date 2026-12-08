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

async function callGroqModel(model, apiKey, payload) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 14000);

  try {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        temperature: 0.25,
        reasoning_effort: 'low',
        max_completion_tokens: 2800,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: buildAuditSystemPrompt() },
          { role: 'user', content: buildAuditUserPrompt(payload) },
        ],
      }),
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => '');
      throw new Error(`Groq ${model} failed (${res.status}): ${errBody.slice(0, 140)}`);
    }

    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content;
    if (!text) throw new Error(`Groq ${model} returned empty content`);
    return { parsed: cleanAndParseJson(text), model };
  } finally {
    clearTimeout(timeout);
  }
}

export async function runGroqAudit(payload) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error('GROQ_API_KEY not configured');
  }

  try {
    return await callGroqModel('openai/gpt-oss-120b', apiKey, payload);
  } catch {
    return await callGroqModel('openai/gpt-oss-20b', apiKey, payload);
  }
}
