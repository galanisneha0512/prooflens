import { buildAuditSystemPrompt, buildAuditUserPrompt } from './auditPrompt.js';

export async function runGroqAudit(payload) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error('GROQ_API_KEY not configured');
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        temperature: 0.25,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: buildAuditSystemPrompt() },
          { role: 'user', content: buildAuditUserPrompt(payload) },
        ],
      }),
    });

    if (!res.ok) {
      throw new Error(`Groq API failed with status ${res.status}`);
    }

    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content;
    if (!text) throw new Error('Groq returned empty content');
    return JSON.parse(text);
  } finally {
    clearTimeout(timeout);
  }
}
