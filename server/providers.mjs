// Native fetch keeps provider credentials and wire formats out of the client.
const adapters = {
  gemini(key, model, system, input) {
    return {
      url:
        'https://generativelanguage.googleapis.com/v1beta/models/' +
        encodeURIComponent(model) +
        ':generateContent',
      headers: { 'x-goog-api-key': key },
      body: {
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: 'user', parts: [{ text: input }] }],
        generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 1024 },
      },
      read: (r) => r.candidates?.[0]?.content?.parts?.find((p) => !p.thought)?.text,
    };
  },
  groq(key, model, system, input) {
    return {
      url: 'https://api.groq.com/openai/v1/chat/completions',
      headers: { Authorization: 'Bearer ' + key },
      body: {
        model,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: input },
        ],
        response_format: { type: 'json_object' },
        max_completion_tokens: 512,
      },
      read: (r) => r.choices?.[0]?.message?.content,
    };
  },
};
export function config(env) {
  const provider = env.AI_PROVIDER || 'gemini',
    model = env.AI_MODEL;
  const key = provider === 'gemini' ? env.GOOGLE_GENERATIVE_AI_API_KEY : env.GROQ_API_KEY;
  if (
    env.AI_ENABLED !== 'true' ||
    !Object.hasOwn(adapters, provider) ||
    !key?.trim() ||
    !model ||
    !/^[\w-][\w.-]{0,99}(?:\/[\w-][\w.-]{0,99})?$/.test(model) ||
    (provider === 'gemini' && model.includes('/'))
  )
    return null;
  return { provider, model, key: key.trim().replace(/^Bearer\s+/i, '') };
}
export async function generate(settings, system, data) {
  const { provider, key } = settings;
  if (provider === 'groq' && !settings.faculty && settings.model === 'llama-3.1-8b-instant')
    settings.model = 'openai/gpt-oss-20b';
  const req = adapters[provider](key, settings.model, system, JSON.stringify(data));
  if (provider === 'groq' && settings.model.startsWith('openai/gpt-oss-')) {
    req.body.reasoning_effort = 'low';
    req.body.max_completion_tokens = 1024;
  }
  if (settings.faculty) {
    if (provider === 'gemini') req.body.generationConfig.maxOutputTokens = 8192;
    else req.body.max_completion_tokens = 8192;
  }
  for (let n = 0; n < 2; n++) {
    const signal = AbortSignal.timeout(settings.faculty ? 40000 : 7500);
    try {
      const response = await fetch(req.url, {
        method: 'POST',
        redirect: 'error',
        headers: { ...req.headers, 'Content-Type': 'application/json' },
        body: JSON.stringify(req.body),
        signal,
      });
      if (response.status >= 500 && !n) continue;
      if (!response.ok) {
        // Expose only fixed categories, never credentials or the provider response.
        const errors = {
          400: 'provider_bad_request',
          401: 'provider_auth',
          402: 'provider_billing',
          403: 'provider_forbidden',
          404: 'provider_endpoint_missing',
          413: 'provider_size',
          429: 'provider_limit',
        };
        if (provider === 'groq' && [400, 404].includes(response.status)) {
          const body = await response.json().catch(() => null);
          const missing = ['model_decommissioned', 'model_not_found'].includes(body?.error?.code);
          if (!settings.faculty && !n && (missing || response.status === 404)) {
            const models = await fetch('https://api.groq.com/openai/v1/models', {
              headers: req.headers,
              redirect: 'error',
              signal,
            });
            if (!models.ok) return { error: errors[models.status] ?? 'provider_catalog_error' };
            const list = (await models.json()).data;
            const fallback = [
              'openai/gpt-oss-20b',
              'llama-3.3-70b-versatile',
              'llama-3.1-8b-instant',
              'openai/gpt-oss-120b',
            ].find((id) => id !== settings.model && list?.some((m) => m.id === id && m.active !== false));
            if (!fallback) return { error: 'provider_no_compatible_model' };
            settings.model = req.body.model = fallback;
            if (fallback.startsWith('openai/gpt-oss-')) {
              req.body.reasoning_effort = 'low';
              req.body.max_completion_tokens = 1024;
            }
            continue;
          }
          if (missing) return { error: 'provider_model_unavailable' };
        }
        return { error: errors[response.status] ?? 'provider_error' };
      }
      const payload = await response.json();
      const raw = req.read(payload);
      if (typeof raw !== 'string' || raw.length > (settings.faculty ? 45000 : 4096))
        return { error: 'invalid_output' };
      return { value: JSON.parse(raw) };
    } catch (err) {
      if (err instanceof SyntaxError) return { error: 'invalid_output' };
      if (signal.aborted || err.name === 'TimeoutError') return { error: 'timeout' };
      if (n) return { error: 'provider_error' };
    }
  }
}
