import { aiConfig, ORDER } from "./config";
import type { ErrorKind } from "./errors";
import { anthropic } from "./providers/anthropic";
import { gemini } from "./providers/gemini";
import { groq } from "./providers/groq";
import { openrouter } from "./providers/openrouter";
import type { HealthCheck, Provider, ProviderId } from "./types";

export const PROVIDERS: Record<ProviderId, Provider> = { gemini, groq, openrouter, anthropic };

/**
 * What the gateway has seen on this server instance (kept in memory: each serverless instance has its own, and it
 * resets when the instance restarts). Never holds message content, keys or learner data.
 */
type Seen = { at: number; ok: boolean; kind?: ErrorKind; latencyMs?: number; feature: string };
const last = new Map<ProviderId, Seen>();
let served: { provider: ProviderId; model: string; feature: string; at: number } | null = null;

export function noteAttempt(p: ProviderId, s: Seen) {
  last.set(p, s);
}
export function noteServed(provider: ProviderId, model: string, feature: string) {
  served = { provider, model, feature, at: Date.now() };
}

/** One line per request for the server logs: provider, outcome and timing only (no content, no secrets). */
export function logAI(entry: { feature: string; provider: ProviderId; model: string; outcome: "ok" | "fail" | "done"; kind?: string; ms?: number; inTok?: number; outTok?: number; attempt?: number }) {
  try {
    console.info(JSON.stringify({ evt: "wisdawn-ai", ...entry }));
  } catch {}
}

/** The owner's view of every provider. Says whether a key is configured, never anything about the key itself. */
export function providerReport() {
  const c = aiConfig();
  return {
    primary: c.primary,
    primaryInvalid: c.primaryInvalid,
    fallbackEnabled: c.fallback,
    timeoutMs: c.timeoutMs,
    maxOutputTokens: c.maxOutputTokens,
    lastServed: served,
    providers: ORDER.map((id) => {
      const p = PROVIDERS[id];
      return {
        id,
        label: p.label,
        configured: p.configured(),
        enabled: !c.disabled.has(id),
        model: p.model(),
        realWebSearch: p.canSearch(),
        personalContextSent: !p.usesDataForTraining(),
        audience: id === "gemini" ? "adults only (Gemini API terms)" : "everyone",
        last: last.get(id) ?? null,
      };
    }),
  };
}

/** Light checks (no generation tokens): is each configured key accepted and its model there? */
export async function runChecks(timeoutMs = 8000): Promise<Partial<Record<ProviderId, HealthCheck>>> {
  const out: Partial<Record<ProviderId, HealthCheck>> = {};
  await Promise.all(
    ORDER.filter((id) => PROVIDERS[id].configured()).map(async (id) => {
      try {
        out[id] = await PROVIDERS[id].check(AbortSignal.timeout(timeoutMs));
      } catch (e) {
        out[id] = { ok: false, kind: e instanceof Error && e.name === "TimeoutError" ? "timeout" : "network", detail: "No answer" };
      }
    }),
  );
  return out;
}
