import { keys, models } from "../config";
import { AIError, classifyHttp } from "../errors";
import { sseData } from "../stream";
import type { HealthCheck, Provider, ProviderCall, Source, StreamEvent, Usage } from "../types";
import { parts, peekBody } from "./shared";

/**
 * Anthropic's Messages API, kept from Wisdawn's first AI integration as the optional last fallback. It is the one
 * provider here with real web search (the web_search tool), so it keeps the "searching" marker and sources.
 */
const URL_ = "https://api.anthropic.com/v1/messages";
const VERSION = "2023-06-01";

type Ev = {
  type: string;
  delta?: { type?: string; text?: string };
  content_block?: { type?: string; content?: { url?: string; title?: string }[] };
  message?: { usage?: { input_tokens?: number } };
  usage?: { output_tokens?: number };
  error?: { type?: string };
};

async function open(call: ProviderCall, withSearch: boolean) {
  return fetch(URL_, {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": keys.anthropic(), "anthropic-version": VERSION },
    body: JSON.stringify({
      model: call.model,
      max_tokens: call.maxTokens,
      system: call.system,
      messages: call.messages.map((m) => ({
        role: m.role,
        content: typeof m.content === "string" ? m.content : parts(m.content).map((p) => (p.type === "text" ? { type: "text", text: p.text } : { type: "image", source: { type: "base64", media_type: p.mediaType, data: p.data } })),
      })),
      stream: true,
      ...(withSearch ? { tools: [{ type: "web_search_20250305", name: "web_search", max_uses: 4 }] } : {}),
    }),
    signal: call.signal,
    cache: "no-store",
  });
}

export const anthropic: Provider = {
  id: "anthropic",
  label: "Anthropic",
  configured: () => Boolean(keys.anthropic()),
  model: (hint) => models.anthropic(hint),
  canSearch: () => true,
  usesDataForTraining: () => false,

  async *stream(call: ProviderCall): AsyncGenerator<StreamEvent> {
    let r = await open(call, call.search);
    // If web search isn't switched on for this key, answer without it (as Wisdawn always did).
    if (!r.ok && call.search && r.status === 400) r = await open(call, false);
    if (!r.ok || !r.body) throw classifyHttp(r.status, await peekBody(r), "anthropic", r.headers.get("retry-after"));
    let sawText = false;
    const usage: Usage = {};
    for await (const data of sseData(r.body, call.signal)) {
      let ev: Ev;
      try {
        ev = JSON.parse(data) as Ev;
      } catch {
        continue;
      }
      if (ev.type === "error") throw new AIError(ev.error?.type === "overloaded_error" ? "server" : ev.error?.type === "rate_limit_error" ? "rate_limit" : ev.error?.type === "authentication_error" ? "auth" : "server", { provider: "anthropic" });
      if (ev.type === "message_start") usage.inputTokens = ev.message?.usage?.input_tokens;
      else if (ev.type === "message_delta" && ev.usage?.output_tokens) usage.outputTokens = ev.usage.output_tokens;
      else if (ev.type === "content_block_delta" && ev.delta?.type === "text_delta" && ev.delta.text) {
        sawText = true;
        yield { type: "text", text: ev.delta.text };
      } else if (ev.type === "content_block_start" && ev.content_block?.type === "server_tool_use") yield { type: "search" };
      else if (ev.type === "content_block_start" && ev.content_block?.type === "web_search_tool_result") {
        const sources: Source[] = (ev.content_block.content ?? []).filter((s) => s.url).map((s) => ({ url: s.url!, title: s.title ?? s.url! }));
        if (sources.length) yield { type: "sources", sources };
      }
    }
    if (!sawText) throw new AIError("empty", { provider: "anthropic" });
    if (usage.inputTokens !== undefined || usage.outputTokens !== undefined) yield { type: "usage", usage: { ...usage, totalTokens: (usage.inputTokens ?? 0) + (usage.outputTokens ?? 0) } };
    yield { type: "done" };
  },

  async check(signal: AbortSignal): Promise<HealthCheck> {
    const t0 = Date.now();
    const r = await fetch(`https://api.anthropic.com/v1/models/${encodeURIComponent(models.anthropic())}`, { headers: { "x-api-key": keys.anthropic(), "anthropic-version": VERSION }, signal, cache: "no-store" });
    const latencyMs = Date.now() - t0;
    if (r.ok) return { ok: true, latencyMs, detail: "Key accepted; model available" };
    const e = classifyHttp(r.status, await peekBody(r), "anthropic");
    return { ok: false, kind: e.kind, latencyMs, detail: e.kind === "invalid_model" ? "Model not found for this key" : e.kind === "auth" ? "Key refused" : `Status ${r.status}` };
  },
};
