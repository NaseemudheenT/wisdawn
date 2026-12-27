import { aiConfig, providerOrder } from "./config";
import { AIError, toAIError } from "./errors";
import { logAI, noteAttempt, noteServed, PROVIDERS } from "./health";
import type { AIRequest, Provider, ProviderId, StreamEvent, Usage } from "./types";

const NO_SEARCH_NOTE =
  "Live web search is not available for this answer. If the question needs up-to-date information (news, prices, scores, weather, who holds a post today, the latest version of something), say plainly that you can't check live information right now, then give what you know and say it may be out of date. Never say or imply that you searched.";

const sleep = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve) => {
    const t = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => (clearTimeout(t), resolve()), { once: true });
  });

/** Providers that may answer this request, in order. Gemini only for adults: its terms exclude under-18 use. */
export function eligibleProviders(req: Pick<AIRequest, "audience">): Provider[] {
  const c = aiConfig();
  const list = providerOrder()
    .map((id) => PROVIDERS[id])
    .filter((p) => p.configured())
    .filter((p) => p.id !== "gemini" || req.audience === "adult");
  return c.fallback ? list : list.slice(0, 1);
}

export function anyProviderConfigured() {
  const c = aiConfig();
  return providerOrder().some((id) => !c.disabled.has(id) && PROVIDERS[id].configured());
}

export type AIStream = { provider: ProviderId; model: string; events: AsyncGenerator<StreamEvent> };

/**
 * Streams one answer. Providers are tried one after another (never all at once, to keep costs down): a provider that
 * fails before its first word is retried within a small budget (temporary failures only) and then the next one is
 * tried. Once the first word has gone to the learner, the answer is never restarted elsewhere. Closing Wis aborts it.
 */
export async function streamAI(req: AIRequest, only?: ProviderId): Promise<AIStream> {
  const c = aiConfig();
  if (!req.messages.length || req.messages[0].role !== "user") throw new AIError("invalid_request");
  const providers = only ? [PROVIDERS[only]].filter((p) => p.configured()) : eligibleProviders(req);
  if (!providers.length) throw new AIError("config");
  const maxTokens = Math.max(32, Math.min(req.maxTokens ?? c.maxOutputTokens, c.maxOutputTokens));
  let lastError: AIError = new AIError("config");

  for (const p of providers) {
    const model = p.model(req.modelHint);
    const search = Boolean(req.search && p.canSearch());
    const system = [req.system, !p.usesDataForTraining() && req.personal ? req.personal : "", search ? (req.searchInstructions ?? "") : req.search ? NO_SEARCH_NOTE : ""].filter(Boolean).join("\n\n");
    for (let attempt = 1; attempt <= c.attempts; attempt++) {
      if (req.signal?.aborted) throw new AIError("aborted", { provider: p.id });
      const ac = new AbortController();
      let timedOut = false;
      const onAbort = () => ac.abort();
      req.signal?.addEventListener("abort", onAbort, { once: true });
      const firstTimer = setTimeout(() => {
        timedOut = true;
        ac.abort();
      }, req.timeoutMs ?? c.timeoutMs);
      const t0 = Date.now();
      const gen = p.stream({ system, messages: req.messages, maxTokens, model, search, signal: ac.signal });
      const held: StreamEvent[] = [];
      try {
        // Hold everything until the first real word: before that, any failure can still move to the next provider.
        let first: StreamEvent | null = null;
        for (;;) {
          const r = await gen.next();
          if (r.done) throw new AIError("empty", { provider: p.id });
          if (r.value.type === "text") {
            first = r.value;
            break;
          }
          held.push(r.value);
        }
        clearTimeout(firstTimer);
        const ms = Date.now() - t0;
        noteAttempt(p.id, { at: Date.now(), ok: true, latencyMs: ms, feature: req.feature });
        noteServed(p.id, model, req.feature);
        logAI({ feature: req.feature, provider: p.id, model, outcome: "ok", ms, attempt });
        // A stalled stream after the first word still ends: at most four times the first-word limit in total.
        const totalTimer = setTimeout(() => ac.abort(), (req.timeoutMs ?? c.timeoutMs) * 4);
        const events = (async function* () {
          let usage: Usage | undefined;
          try {
            for (const e of held) yield e;
            yield first!;
            for (;;) {
              const r = await gen.next();
              if (r.done) break;
              if (r.value.type === "usage") usage = r.value.usage;
              yield r.value;
            }
            logAI({ feature: req.feature, provider: p.id, model, outcome: "done", ms: Date.now() - t0, inTok: usage?.inputTokens, outTok: usage?.outputTokens });
          } catch (e) {
            const err = toAIError(e, p.id);
            noteAttempt(p.id, { at: Date.now(), ok: false, kind: err.kind, feature: req.feature });
            logAI({ feature: req.feature, provider: p.id, model, outcome: "fail", kind: `${err.kind}-after-first-text` });
            throw err;
          } finally {
            clearTimeout(totalTimer);
            req.signal?.removeEventListener("abort", onAbort);
            if (!req.signal?.aborted) ac.abort();
            void gen.return?.(undefined);
          }
        })();
        return { provider: p.id, model, events };
      } catch (e) {
        clearTimeout(firstTimer);
        req.signal?.removeEventListener("abort", onAbort);
        ac.abort();
        void gen.return?.(undefined);
        if (req.signal?.aborted) throw new AIError("aborted", { provider: p.id });
        // A stream cut by our own time limit can look like an empty answer: it was a timeout.
        const err = timedOut ? new AIError("timeout", { provider: p.id }) : toAIError(e, p.id);
        lastError = err;
        noteAttempt(p.id, { at: Date.now(), ok: false, kind: err.kind, latencyMs: Date.now() - t0, feature: req.feature });
        logAI({ feature: req.feature, provider: p.id, model, outcome: "fail", kind: err.kind, ms: Date.now() - t0, attempt });
        const waitable = err.kind !== "rate_limit" || (err.retryAfter ?? 0) <= 2;
        if (err.retryable && waitable && attempt < c.attempts) {
          await sleep(err.retryAfter ? err.retryAfter * 1000 : 300 * 2 ** (attempt - 1), req.signal);
          continue;
        }
        break; // auth, unknown model, bad request, blocked: no point trying this provider again
      }
    }
  }
  throw lastError;
}

/** The whole answer as text (for features that don't stream: Writing Tools, timetable photos, reels). */
export async function generateAI(req: AIRequest, only?: ProviderId): Promise<{ text: string; provider: ProviderId; model: string; usage?: Usage }> {
  const s = await streamAI(req, only);
  let text = "";
  let usage: Usage | undefined;
  for await (const e of s.events) {
    if (e.type === "text") text += e.text;
    else if (e.type === "usage") usage = e.usage;
  }
  return { text: text.trim(), provider: s.provider, model: s.model, usage };
}
