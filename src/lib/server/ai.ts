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
