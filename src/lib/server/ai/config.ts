import type { ProviderId } from "./types";

/**
 * Gateway settings, all from the server's environment (Vercel → Settings → Environment Variables). Nothing here is
 * ever sent to the browser. Every value has a safe default, and any provider can be switched off without a code
 * change (AI_DISABLED_PROVIDERS=groq,anthropic).
 */
export const ORDER: readonly ProviderId[] = ["gemini", "groq", "openrouter", "anthropic"];

/**
 * Defaults are models the providers list as current and stable (checked December 2026). Gemini 3.5 Flash-Lite is
 * Google's recommended fast, low-cost model; OpenRouter's Free Models Router costs nothing per token. No default
 * silently selects a paid model on OpenRouter.
 */
export const DEFAULT_MODELS = {
  gemini: "gemini-3.5-flash-lite",
  groq: "llama-3.3-70b-versatile",
  openrouter: "openrouter/free",
  anthropicAssistant: "claude-sonnet-5-5",
  anthropicTutor: "claude-haiku-5-5",
} as const;

const env = (name: string) => (process.env[name] ?? "").trim();
const num = (name: string, fallback: number, min: number, max: number) => {
  const n = Number(env(name));
  return Number.isFinite(n) && n > 0 ? Math.min(max, Math.max(min, Math.round(n))) : fallback;
};

export function aiConfig() {
  const primaryRaw = env("AI_PRIMARY_PROVIDER").toLowerCase() as ProviderId;
  const primary: ProviderId = ORDER.includes(primaryRaw) ? primaryRaw : "gemini";
  const disabled = new Set(
    env("AI_DISABLED_PROVIDERS")
      .toLowerCase()
      .split(/[\s,]+/)
      .filter(Boolean),
  );
  return {
    primary,
    /** Invalid AI_PRIMARY_PROVIDER values fall back to Gemini; reported in the owner diagnostics. */
    primaryInvalid: Boolean(env("AI_PRIMARY_PROVIDER")) && !ORDER.includes(primaryRaw),
    fallback: env("AI_FALLBACK_ENABLED").toLowerCase() !== "false",
    timeoutMs: num("AI_REQUEST_TIMEOUT_MS", 25000, 3000, 120000),
    maxOutputTokens: num("AI_MAX_OUTPUT_TOKENS", 4096, 64, 16384),
    /** Tries per provider for temporary failures (network, 5xx, short rate limits). */
    attempts: num("AI_MAX_ATTEMPTS", 2, 1, 3),
    disabled,
  };
}

/** Providers in the order they are tried: the primary first, then the rest in the standard order. */
export function providerOrder(): ProviderId[] {
  const c = aiConfig();
  return [c.primary, ...ORDER.filter((p) => p !== c.primary)].filter((p) => !c.disabled.has(p));
}

export const keys = {
  gemini: () => env("GEMINI_API_KEY"),
  groq: () => env("GROQ_API_KEY"),
  openrouter: () => env("OPENROUTER_API_KEY"),
  anthropic: () => env("ANTHROPIC_API_KEY"),
};

export const models = {
  gemini: () => env("GEMINI_MODEL") || DEFAULT_MODELS.gemini,
  groq: () => env("GROQ_MODEL") || DEFAULT_MODELS.groq,
  openrouter: () => env("OPENROUTER_MODEL") || DEFAULT_MODELS.openrouter,
  anthropic: (hint?: "assistant" | "tutor") =>
    hint === "tutor"
      ? env("TUTOR_MODEL") || DEFAULT_MODELS.anthropicTutor
      : env("ASSISTANT_MODEL") || env("TUTOR_MODEL") || DEFAULT_MODELS.anthropicAssistant,
};

/** Google's free tier uses requests to improve its products (Gemini API terms); set GEMINI_BILLING=paid once billing is on. */
export const geminiPaid = () => env("GEMINI_BILLING").toLowerCase() === "paid";
/**
 * Google Search grounding on Gemini: on unless GEMINI_SEARCH=off. Google's terms require showing its search
 * suggestions with grounded answers; Wis shows them (the SUGGEST part of the stream).
 */
export const geminiSearch = () => env("GEMINI_SEARCH").toLowerCase() !== "off";
