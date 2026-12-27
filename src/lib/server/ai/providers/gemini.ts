import { geminiPaid, geminiSearch, keys, models } from "../config";
import { AIError, classifyHttp } from "../errors";
import { sseData } from "../stream";
import type { HealthCheck, Provider, ProviderCall, StreamEvent, Usage } from "../types";
import { parts, peekBody } from "./shared";

/**
 * Google Gemini through the official Gemini API (generativelanguage.googleapis.com, streamGenerateContent with
 * server-sent events). The key goes in the x-goog-api-key header, never in a URL.
 */
const BASE = "https://generativelanguage.googleapis.com/v1beta";

type GeminiChunk = {
  error?: { code?: number; status?: string; message?: string };
  promptFeedback?: { blockReason?: string };
  candidates?: {
    content?: { parts?: { text?: string; thought?: boolean }[] };
    finishReason?: string;
    groundingMetadata?: { groundingChunks?: { web?: { uri?: string; title?: string } }[]; searchEntryPoint?: { renderedContent?: string } };
  }[];
  usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number; thoughtsTokenCount?: number; totalTokenCount?: number };
};

export const gemini: Provider = {
  id: "gemini",
  label: "Google Gemini",
  configured: () => Boolean(keys.gemini()),
  model: () => models.gemini(),
  canSearch: () => geminiSearch(),
  usesDataForTraining: () => !geminiPaid(),

  async *stream(call: ProviderCall): AsyncGenerator<StreamEvent> {
    const contents = call.messages.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: parts(m.content).map((p) => (p.type === "text" ? { text: p.text } : { inlineData: { mimeType: p.mediaType, data: p.data } })),
    }));
    const open = (withSearch: boolean) =>
      fetch(`${BASE}/models/${encodeURIComponent(call.model)}:streamGenerateContent?alt=sse`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": keys.gemini() },
        body: JSON.stringify({
          contents,
          systemInstruction: { parts: [{ text: call.system }] },
          generationConfig: { maxOutputTokens: call.maxTokens },
          ...(withSearch ? { tools: [{ google_search: {} }] } : {}),
        }),
        signal: call.signal,
        cache: "no-store",
      });
    let r = await open(call.search);
    // Search not available for this key or quota right now: answer without it rather than failing.
    if (!r.ok && call.search && [400, 403, 429].includes(r.status)) {
      await peekBody(r);
      r = await open(false);
    }
    if (!r.ok || !r.body) throw classifyHttp(r.status, await peekBody(r), "gemini", r.headers.get("retry-after"));
    let sawText = false;
    let finish: string | undefined;
    let usage: Usage | undefined;
    let searched = false;
    for await (const data of sseData(r.body, call.signal)) {
      let j: GeminiChunk;
      try {
        j = JSON.parse(data) as GeminiChunk;
      } catch {
        continue;
      }
      if (j.error) throw classifyHttp(j.error.code ?? 500, `${j.error.status ?? ""} ${j.error.message ?? ""}`, "gemini");
      if (j.promptFeedback?.blockReason) throw new AIError("blocked", { provider: "gemini" });
      const c = j.candidates?.[0];
      for (const p of c?.content?.parts ?? []) {
        if (typeof p.text === "string" && p.text && !p.thought) {
          sawText = true;
          yield { type: "text", text: p.text };
        }
      }
      const suggest = c?.groundingMetadata?.searchEntryPoint?.renderedContent;
      if (suggest) yield { type: "suggestions", html: suggest.slice(0, 20000) };
      const chunks = c?.groundingMetadata?.groundingChunks ?? [];
      if (chunks.length) {
        if (!searched) yield { type: "search" };
        searched = true;
        yield { type: "sources", sources: chunks.map((g) => ({ url: g.web?.uri ?? "", title: g.web?.title ?? "" })).filter((s) => s.url) };
      }
      if (c?.finishReason) finish = c.finishReason;
      if (j.usageMetadata)
        usage = {
          inputTokens: j.usageMetadata.promptTokenCount,
          outputTokens: (j.usageMetadata.candidatesTokenCount ?? 0) + (j.usageMetadata.thoughtsTokenCount ?? 0),
          totalTokens: j.usageMetadata.totalTokenCount,
        };
    }
    if (!sawText) throw new AIError(finish && /SAFETY|PROHIBITED|BLOCKLIST|SPII|RECITATION/.test(finish) ? "blocked" : "empty", { provider: "gemini" });
    if (usage) yield { type: "usage", usage };
    yield { type: "done", finishReason: finish };
  },

  async check(signal: AbortSignal): Promise<HealthCheck> {
    const t0 = Date.now();
    const r = await fetch(`${BASE}/models/${encodeURIComponent(models.gemini())}`, { headers: { "x-goog-api-key": keys.gemini() }, signal, cache: "no-store" });
    const latencyMs = Date.now() - t0;
    if (r.ok) return { ok: true, latencyMs, detail: "Key accepted; model available" };
    const e = classifyHttp(r.status, await peekBody(r), "gemini");
    return { ok: false, kind: e.kind, latencyMs, detail: e.kind === "invalid_model" ? "Model not found for this key" : e.kind === "auth" ? "Key refused" : `Status ${r.status}` };
  },
};
