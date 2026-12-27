/**
 * Shared contracts for Wisdawn's AI gateway. Every provider (Gemini, Groq, OpenRouter, Anthropic) takes the same
 * request and produces the same stream of events, so Wis is one assistant whichever service answers.
 * Server only: never import anything under src/lib/server from a client component.
 */

export type ProviderId = "gemini" | "groq" | "openrouter" | "anthropic";

export type AIPart = { type: "text"; text: string } | { type: "image"; mediaType: string; data: string };
export type AIMessage = { role: "user" | "assistant"; content: string | AIPart[] };

/** Who the request is for: Gemini's terms do not allow use by people under 18, so only "adult" may reach it. */
export type Audience = "adult" | "minor" | "unknown";

export type AIRequest = {
  /** Which feature is asking ("assistant", "tutor", "writing", "timetable", "reel"): for routing, logs and limits. */
  feature: string;
  /** Instructions every provider receives. */
  system: string;
  /**
   * Personal context (the learner's name, where they study, their own words about their dream, what is on a private
   * screen). Only sent to providers that do not use requests to train or improve their models.
   */
  personal?: string;
  messages: AIMessage[];
  maxTokens?: number;
  /** The caller would like live web search when the provider can really do it. */
  search?: boolean;
  /** How to use search, added only for a provider that can really search (others get an honest "no live search"). */
  searchInstructions?: string;
  audience?: Audience;
  /** Aborts when the person closes Wis or the browser disconnects. */
  signal?: AbortSignal;
  /** Per-attempt time limit until the first text arrives (ms). */
  timeoutMs?: number;
  /** Model override per feature (Anthropic keeps ASSISTANT_MODEL / TUTOR_MODEL). */
  modelHint?: "assistant" | "tutor";
};

export type Source = { url: string; title: string };
export type Usage = { inputTokens?: number; outputTokens?: number; totalTokens?: number };

/** The one stream format every provider is normalised to. */
export type StreamEvent =
  | { type: "text"; text: string }
  /** The provider really searched the web (shown as "searching" in Wis). */
  | { type: "search" }
  | { type: "sources"; sources: Source[] }
  /** Google's search suggestions (HTML) that must be shown with an answer grounded in Google Search. */
  | { type: "suggestions"; html: string }
  | { type: "usage"; usage: Usage }
  | { type: "done"; finishReason?: string };

export type ProviderCall = {
  system: string;
  messages: AIMessage[];
  maxTokens: number;
  model: string;
  search: boolean;
  signal: AbortSignal;
};

export type HealthCheck = { ok: boolean; kind?: string; latencyMs?: number; detail: string };

export interface Provider {
  id: ProviderId;
  label: string;
  /** Has an API key in the server's environment. */
  configured(): boolean;
  model(hint?: AIRequest["modelHint"]): string;
  /** Can really search the web (and return sources). */
  canSearch(): boolean;
  /** May use requests to train or improve models (free tiers): personal context is then left out. */
  usesDataForTraining(): boolean;
  stream(call: ProviderCall): AsyncGenerator<StreamEvent>;
  /** A light check that costs no generation tokens (the key is accepted and the model exists). */
  check(signal: AbortSignal): Promise<HealthCheck>;
}
