// Any server that speaks the OpenAI chat-completions shape: Gemini, OpenRouter, OpenAI,
// or a local Ollama. Only the base URL and the key change.
// Env: REVIEWER_BASE_URL, REVIEWER_API_KEY, REVIEWER_MODEL.
//
//   Gemini   REVIEWER_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai
//   Ollama   REVIEWER_BASE_URL=http://localhost:11434/v1        key: any string
//
// GitHub Models (models.github.ai) was retired on 2026-07-30: it now answers every request
// with HTTP 200 and the body "OK", which this adapter reports as an error.
//
// Free tiers limit requests per minute, so:
//   REVIEWER_MIN_INTERVAL_MS  wait at least this long between two calls (default 0)
//   REVIEWER_RETRIES          retries on HTTP 429/500/502/503/504 (default 4, backoff 5 s, 10 s, ...)
//   REVIEWER_REASONING_EFFORT passed through as reasoning_effort when set (e.g. "none")
// Check the base URL and model id in the provider's own documentation before a run.

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const RETRY_STATUS = new Set([429, 500, 502, 503, 504]);
let lastCall = 0;

export async function complete({ system, user, model, maxTokens, temperature }) {
  const base = process.env.REVIEWER_BASE_URL;
  if (!base) throw new Error('REVIEWER_BASE_URL is not set');
  const key = process.env.REVIEWER_API_KEY ?? process.env.GITHUB_TOKEN ?? '';
  const minInterval = Number(process.env.REVIEWER_MIN_INTERVAL_MS ?? 0);
  const retries = Number(process.env.REVIEWER_RETRIES ?? 4);
  const effort = process.env.REVIEWER_REASONING_EFFORT;

  const payload = {
    model,
    max_tokens: maxTokens,
    temperature,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
  };
  if (effort) payload.reasoning_effort = effort;

  for (let attempt = 0; ; attempt++) {
    const wait = lastCall + minInterval - Date.now();
    if (wait > 0) await sleep(wait);
    lastCall = Date.now();

    const res = await fetch(`${base.replace(/\/$/, '')}/chat/completions`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
      body: JSON.stringify(payload),
    });
    const text = await res.text();
    if (RETRY_STATUS.has(res.status) && attempt < retries) {
      const backoff = 5000 * 2 ** attempt;
      console.error(`  openai-compatible ${res.status}, retry ${attempt + 1}/${retries} in ${backoff / 1000}s`);
      await sleep(backoff);
      continue;
    }
    let body;
    try {
      body = JSON.parse(text);
    } catch {
      throw new Error(`openai-compatible ${res.status}: not JSON: ${text.slice(0, 200)}`);
    }
    if (!res.ok || !Array.isArray(body.choices)) {
      throw new Error(`openai-compatible ${res.status}: ${text.slice(0, 500)}`);
    }
    return {
      text: body.choices?.[0]?.message?.content ?? '',
      inTok: body.usage?.prompt_tokens ?? 0,
      outTok: body.usage?.completion_tokens ?? 0,
      raw: body,
    };
  }
}

// List the model ids the server offers (GET /models), to copy the exact id into REVIEWER_MODEL.
export async function listModels() {
  const base = process.env.REVIEWER_BASE_URL;
  if (!base) throw new Error('REVIEWER_BASE_URL is not set');
  const key = process.env.REVIEWER_API_KEY ?? '';
  const res = await fetch(`${base.replace(/\/$/, '')}/models`, {
    headers: { authorization: `Bearer ${key}` },
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`openai-compatible ${res.status}: ${text.slice(0, 300)}`);
  return (JSON.parse(text).data ?? []).map((m) => m.id);
}
