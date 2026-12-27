/**
 * Wisdawn's AI gateway: the one way the server talks to AI providers. Wis, the tutor, Writing Tools, timetable
 * photos and AI reels all go through here, so they behave as one assistant whichever provider answers.
 *
 * Order: Gemini → Groq → OpenRouter → Anthropic (AI_PRIMARY_PROVIDER moves one to the front; only providers with a
 * key take part; AI_DISABLED_PROVIDERS switches any off). Keys live only in the server's environment.
 * Server only: never import this from a client component.
 */
import { AIError } from "./errors";
import { PROVIDERS, runChecks } from "./health";
import { anyProviderConfigured, generateAI } from "./router";
import { aiConfig } from "./config";
import type { AIPart, Audience } from "./types";

export { AIError } from "./errors";
export { streamAI, generateAI, eligibleProviders, anyProviderConfigured } from "./router";
export { providerReport, runChecks, PROVIDERS } from "./health";
export { toWisTextStream, toPlainTextStream, SEARCH_MARK, SOURCES_MARK } from "./stream";
export type { AIRequest, AIMessage, AIPart, Audience, ProviderId, StreamEvent, Source } from "./types";

/** Is any AI provider set up (and switched on)? True or false only. */
export const aiReady = () => anyProviderConfigured();

type LegacyPart = { type: "text"; text: string } | { type: "image"; source: { type: "base64"; media_type: string; data: string } };

/**
 * One-shot answer for features that don't stream (Writing Tools, timetable photos). Returns null when no provider is
 * set up or every provider failed, so the feature falls back to what it does on the device.
 */
export async function askAI(opts: { system: string; content: string | LegacyPart[]; maxTokens?: number; feature?: string; audience?: Audience; signal?: AbortSignal }): Promise<string | null> {
  if (!aiReady()) return null;
  const content: string | AIPart[] =
    typeof opts.content === "string" ? opts.content : opts.content.map((p) => (p.type === "text" ? { type: "text" as const, text: p.text } : { type: "image" as const, mediaType: p.source.media_type, data: p.source.data }));
  try {
    const out = await generateAI({ feature: opts.feature ?? "ask", system: opts.system, messages: [{ role: "user", content }], maxTokens: opts.maxTokens ?? 1600, audience: opts.audience ?? "unknown", signal: opts.signal });
    return out.text || null;
  } catch (e) {
    if (e instanceof AIError && e.kind === "aborted") return null;
    return null;
  }
}

/**
 * The public status line for Wis's AI (the /status page): whether at least one service answers, from light checks
 * that use no generation tokens. Names no provider and shows no key.
 */
export async function aiStatus(): Promise<{ ok: boolean; line: string }> {
  if (!aiReady()) return { ok: false, line: "No AI service is connected yet. Until then Wis uses its small built-in helper." };
  const checks = await runChecks();
  const results = Object.values(checks);
  const good = results.filter((r) => r?.ok).length;
  if (!results.length) return { ok: false, line: "No AI service is connected yet." };
  if (good === results.length) return { ok: true, line: `Ready: ${good === 1 ? "the AI service accepts" : `all ${good} AI services accept`} Wisdawn's key` };
  if (good > 0) return { ok: true, line: `Ready: ${good} of ${results.length} AI services accept Wisdawn's key; the owner console shows the rest` };
  return { ok: false, line: "The AI services didn't accept the request; the owner console shows why." };
}

/** Which providers are set up, for the owner console's list (no keys). */
export const configuredProviders = () => Object.values(PROVIDERS).filter((p) => p.configured() && !aiConfig().disabled.has(p.id)).map((p) => p.id);
