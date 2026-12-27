/**
 * The Wisdawn AI service on the server (Anthropic's API). The key lives only in the server's environment
 * (ANTHROPIC_API_KEY on Vercel) and never reaches the browser. Returns null when no key is set, so every feature
 * can fall back to what it does without the AI.
 */
type Part = { type: "text"; text: string } | { type: "image"; source: { type: "base64"; media_type: string; data: string } };

export const aiReady = () => Boolean(process.env.ANTHROPIC_API_KEY);

export async function askAI(opts: { system: string; content: string | Part[]; maxTokens?: number }): Promise<string | null> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return null;
  const ac = new AbortController();
  const t = setTimeout(() => ac.abort(), 45000);
  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      signal: ac.signal,
      headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({
        model: process.env.ASSISTANT_MODEL || process.env.TUTOR_MODEL || "claude-sonnet-5-5",
        max_tokens: opts.maxTokens ?? 1600,
        system: opts.system,
        messages: [{ role: "user", content: opts.content }],
      }),
    });
    if (!r.ok) return null;
    const j = (await r.json()) as { content?: { type: string; text?: string }[] };
    return (j.content ?? []).map((c) => c.text ?? "").join("").trim() || null;
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

/**
 * Is Wis's AI really working? Asks the AI service about the configured model with the server's key (free, no
 * tokens used). Reports only the outcome and the model name, never the key.
 */
export async function aiStatus(): Promise<{ ok: boolean; line: string }> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return { ok: false, line: "Needs the AI key (ANTHROPIC_API_KEY) in Vercel's settings. Until then Wis uses its small built-in helper." };
  const model = process.env.ASSISTANT_MODEL || process.env.TUTOR_MODEL || "claude-sonnet-5-5";
  try {
    const r = await fetch(`https://api.anthropic.com/v1/models/${encodeURIComponent(model)}`, {
      headers: { "x-api-key": key, "anthropic-version": "2023-06-01" },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (r.ok) return { ok: true, line: `Working: Wis thinks and answers with the AI service (${model})` };
    if (r.status === 401 || r.status === 403) return { ok: false, line: "The AI key in Vercel was refused. Make a new key and replace ANTHROPIC_API_KEY." };
    if (r.status === 404) return { ok: false, line: `The model ${model} wasn't found. Correct ASSISTANT_MODEL in Vercel.` };
    return { ok: false, line: `The AI service answered with status ${r.status}` };
  } catch {
    return { ok: false, line: "The AI service didn't answer in time" };
  }
}
