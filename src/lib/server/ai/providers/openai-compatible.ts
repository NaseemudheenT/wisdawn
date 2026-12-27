import { AIError, classifyHttp } from "../errors";
import { sseData } from "../stream";
import type { HealthCheck, Provider, ProviderCall, ProviderId, StreamEvent, Usage } from "../types";
import { parts, peekBody, thinkFilter } from "./shared";

/**
 * One adapter for the Chat Completions format that Groq and OpenRouter both speak (server-sent events with
 * choices[0].delta.content, then "[DONE]").
 */
type Chunk = {
  error?: { code?: number | string; message?: string };
  choices?: { delta?: { content?: string | null }; finish_reason?: string | null }[];
  usage?: { prompt_tokens?: number; completion_tokens?: number; total_tokens?: number };
  x_groq?: { usage?: { prompt_tokens?: number; completion_tokens?: number; total_tokens?: number } };
};

export function openAICompatible(o: {
  id: ProviderId;
  label: string;
  base: string;
  key: () => string;
  model: () => string;
  headers?: () => Record<string, string>;
  usesDataForTraining: () => boolean;
  check: (signal: AbortSignal) => Promise<HealthCheck>;
}): Provider {
  return {
    id: o.id,
    label: o.label,
    configured: () => Boolean(o.key()),
    model: () => o.model(),
    canSearch: () => false,
    usesDataForTraining: o.usesDataForTraining,

    async *stream(call: ProviderCall): AsyncGenerator<StreamEvent> {
      const messages = [
        { role: "system", content: call.system },
        ...call.messages.map((m) => ({
          role: m.role,
          content:
            typeof m.content === "string"
              ? m.content
              : parts(m.content).map((p) => (p.type === "text" ? { type: "text", text: p.text } : { type: "image_url", image_url: { url: `data:${p.mediaType};base64,${p.data}` } })),
        })),
      ];
      const r = await fetch(`${o.base}/chat/completions`, {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${o.key()}`, ...(o.headers?.() ?? {}) },
        body: JSON.stringify({ model: call.model, messages, max_tokens: call.maxTokens, stream: true }),
        signal: call.signal,
        cache: "no-store",
      });
      if (!r.ok || !r.body) throw classifyHttp(r.status, await peekBody(r), o.id, r.headers.get("retry-after"));
      const clean = thinkFilter();
      let sawText = false;
      let usage: Usage | undefined;
      let finish: string | undefined;
      for await (const data of sseData(r.body, call.signal)) {
        if (data.trim() === "[DONE]") break;
        let j: Chunk;
        try {
          j = JSON.parse(data) as Chunk;
        } catch {
          continue;
        }
        if (j.error) {
          const code = typeof j.error.code === "number" ? j.error.code : Number(j.error.code) || 500;
          throw classifyHttp(code, String(j.error.message ?? ""), o.id);
        }
        const ch = j.choices?.[0];
        const piece = ch?.delta?.content;
        if (typeof piece === "string" && piece) {
          const text = clean(piece);
          if (text) {
            if (!sawText && !text.trim()) continue; // no leading blank lines
            sawText = true;
            yield { type: "text", text };
          }
        }
        if (ch?.finish_reason) finish = ch.finish_reason;
        if (finish === "error") throw new AIError(sawText ? "server" : "server", { provider: o.id });
        const u = j.usage ?? j.x_groq?.usage;
        if (u) usage = { inputTokens: u.prompt_tokens, outputTokens: u.completion_tokens, totalTokens: u.total_tokens };
      }
      if (!sawText) throw new AIError(finish === "content_filter" ? "blocked" : "empty", { provider: o.id });
      if (usage) yield { type: "usage", usage };
      yield { type: "done", finishReason: finish };
    },

    check: o.check,
  };
}

export async function simpleCheck(id: ProviderId, url: string, headers: Record<string, string>, signal: AbortSignal, okDetail: string): Promise<HealthCheck> {
  const t0 = Date.now();
  const r = await fetch(url, { headers, signal, cache: "no-store" });
  const latencyMs = Date.now() - t0;
  if (r.ok) return { ok: true, latencyMs, detail: okDetail };
  const e = classifyHttp(r.status, await peekBody(r), id);
  return { ok: false, kind: e.kind, latencyMs, detail: e.kind === "invalid_model" ? "Model not found for this key" : e.kind === "auth" ? "Key refused" : `Status ${r.status}` };
}
