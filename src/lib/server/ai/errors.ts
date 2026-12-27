import type { ProviderId } from "./types";

/**
 * Safe error classes for AI providers. A provider's raw error body is never kept, logged or sent to the browser:
 * only the category, the HTTP status and whether trying again can help.
 */
export type ErrorKind =
  | "auth" // the key was refused
  | "invalid_model" // the configured model does not exist or isn't available to this key
  | "invalid_request" // the provider rejected the request itself
  | "rate_limit" // too many requests or out of quota
  | "timeout" // no first text in time
  | "network" // the provider could not be reached
  | "server" // the provider had a temporary failure
  | "blocked" // the provider's safety filter refused the prompt
  | "empty" // the provider finished without any text
  | "aborted" // the person closed Wis or the browser disconnected
  | "config"; // not configured

const RETRYABLE: ReadonlySet<ErrorKind> = new Set(["rate_limit", "timeout", "network", "server"]);

export class AIError extends Error {
  readonly kind: ErrorKind;
  readonly status?: number;
  readonly provider?: ProviderId;
  /** Seconds the provider asked us to wait (Retry-After), when it said. */
  readonly retryAfter?: number;
  constructor(kind: ErrorKind, opts: { status?: number; provider?: ProviderId; retryAfter?: number; message?: string } = {}) {
    super(opts.message ?? `AI provider error: ${kind}${opts.status ? ` (${opts.status})` : ""}`);
    this.name = "AIError";
    this.kind = kind;
    this.status = opts.status;
    this.provider = opts.provider;
    this.retryAfter = opts.retryAfter;
  }
  get retryable() {
    return RETRYABLE.has(this.kind);
  }
}

/**
 * Turns an HTTP failure into a category. The body is only searched for a few well-known words (model not found,
 * quota); it is never stored or passed on.
 */
export function classifyHttp(status: number, body: string, provider: ProviderId, retryAfterHeader?: string | null): AIError {
  const text = body.slice(0, 2000).toLowerCase();
  const ra = retryAfterHeader ? Number(retryAfterHeader) : NaN;
  const retryAfter = Number.isFinite(ra) && ra >= 0 ? ra : undefined;
  const modelMissing = /model[^.]{0,80}(not found|does not exist|not exist|is not supported|not available|decommissioned|no endpoints|not a valid model|invalid model)|unknown model|no allowed providers/.test(text);
  if (status === 401 || status === 403) return new AIError(modelMissing ? "invalid_model" : "auth", { status, provider });
  if (status === 404) return new AIError("invalid_model", { status, provider });
  if (status === 429 || /resource_exhausted|quota|rate limit|rate_limit/.test(text)) return new AIError("rate_limit", { status, provider, retryAfter });
  if (status === 408 || status === 504) return new AIError("timeout", { status, provider });
  if (status >= 500) return new AIError("server", { status, provider, retryAfter });
  if (status === 400 || status === 422) {
    if (modelMissing) return new AIError("invalid_model", { status, provider });
    if (/api key not valid|invalid api key|api_key_invalid|invalid x-api-key|authentication/.test(text)) return new AIError("auth", { status, provider });
    if (/safety|blocked|prohibited|moderation|flagged/.test(text)) return new AIError("blocked", { status, provider });
    return new AIError("invalid_request", { status, provider });
  }
  if (status === 402) return new AIError("rate_limit", { status, provider });
  return new AIError("server", { status, provider });
}

/** Any thrown value as an AIError (fetch failures, aborts, timeouts). */
export function toAIError(e: unknown, provider?: ProviderId, timedOut = false): AIError {
  if (e instanceof AIError) return e;
  if (timedOut) return new AIError("timeout", { provider });
  const name = e instanceof Error ? e.name : "";
  if (name === "AbortError") return new AIError("aborted", { provider });
  if (name === "TimeoutError") return new AIError("timeout", { provider });
  return new AIError("network", { provider });
}
