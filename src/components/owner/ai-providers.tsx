"use client";

import { useCallback, useEffect, useState } from "react";
import { ownerToken } from "@/lib/cloud";

type Row = {
  id: string;
  label: string;
  configured: boolean;
  enabled: boolean;
  model: string;
  realWebSearch: boolean;
  personalContextSent: boolean;
  audience: string;
  last: { at: number; ok: boolean; kind?: string; latencyMs?: number; feature: string } | null;
};
type Report = {
  primary: string;
  primaryInvalid: boolean;
  fallbackEnabled: boolean;
  lastServed: { provider: string; model: string; feature: string; at: number } | null;
  providers: Row[];
  checks: Record<string, { ok: boolean; kind?: string; latencyMs?: number; detail: string }>;
  generation?: Record<string, { ok: boolean; ms: number; model: string; kind?: string }>;
  guard?: { since: string; served: number; refused: { origin: number; size: number; minute: number; day: number; budget: number } };
};

const when = (t: number) => new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

/**
 * The owner's view of Wis's AI providers (owner only: the server confirms the owner from the sign-in token). Shows
 * which keys are set (yes or no, never a key), the model, light checks and, on request, a real test answer.
 */
export function AiProvidersPanel() {
  const [r, setR] = useState<Report | null>(null);
  const [busy, setBusy] = useState<"" | "check" | "test">("");
  const [error, setError] = useState("");
  const load = useCallback(async (generate: boolean) => {
    setBusy(generate ? "test" : "check");
    setError("");
    try {
      const t = await ownerToken();
      const res = await fetch(`/api/ai/health${generate ? "?generate=1" : ""}`, { cache: "no-store", headers: t ? { authorization: `Bearer ${t}` } : {} });
      if (!res.ok) throw new Error(res.status === 403 ? "Only the owner can see this." : res.status === 429 ? "Too many checks; wait a minute." : `Status ${res.status}`);
      setR((await res.json()) as Report);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't check");
    } finally {
      setBusy("");
    }
  }, []);
  useEffect(() => {
    const t = window.setTimeout(() => void load(false), 0);
    return () => window.clearTimeout(t);
  }, [load]);

  return (
    <section className="glass grid gap-3 rounded-2xl p-5" aria-label="Wis AI providers">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="mr-auto font-display text-h3 font-[700]">Wis AI providers</h2>
        <button type="button" onClick={() => void load(false)} disabled={Boolean(busy)} className="h-10 rounded-full bg-subtle px-4 text-small font-bold disabled:opacity-50">
          {busy === "check" ? "Checking…" : "Check keys"}
        </button>
        <button type="button" onClick={() => void load(true)} disabled={Boolean(busy)} className="h-10 rounded-full bg-brand px-4 text-small font-bold text-white disabled:opacity-50">
          {busy === "test" ? "Testing…" : "Test a real answer"}
        </button>
      </div>
      {error ? <p className="text-small font-semibold text-bad">{error}</p> : null}
      {r ? (
        <>
          <p className="text-small font-semibold text-fg-2">
            Order: {r.primary} first{r.fallbackEnabled ? ", then the others if it fails" : " only (fallback off)"}.{r.primaryInvalid ? " AI_PRIMARY_PROVIDER isn't a known provider, so Gemini is used." : ""}{" "}
            {r.lastServed ? `Last answer on this server: ${r.lastServed.provider} (${r.lastServed.feature}) at ${when(r.lastServed.at)}.` : "No answer on this server instance yet."}
          </p>
          <ul className="grid gap-2">
            {r.providers.map((p) => {
              const c = r.checks[p.id];
              const g = r.generation?.[p.id];
              const state = !p.configured ? "No key" : !p.enabled ? "Switched off" : c ? (c.ok ? "Key accepted" : c.detail) : "Not checked";
              const good = p.configured && p.enabled && (c?.ok ?? false);
              return (
                <li key={p.id} className="flex items-start gap-3 rounded-xl bg-subtle/60 p-3">
                  <span className={good ? "mt-1.5 size-2.5 shrink-0 rounded-full bg-ok" : p.configured ? "mt-1.5 size-2.5 shrink-0 rounded-full bg-warn" : "mt-1.5 size-2.5 shrink-0 rounded-full bg-line"} aria-hidden />
                  <span className="min-w-0 flex-1 text-small">
                    <span className="block font-bold">
                      {p.label}: {state}
                      {c?.latencyMs !== undefined ? ` (${c.latencyMs} ms)` : ""}
                    </span>
                    <span className="block font-semibold text-fg-2">
                      Model {p.model}. {p.audience}. {p.realWebSearch ? "Real web search." : "No web search (Wikipedia lookup is used)."} {p.personalContextSent ? "Gets personal context." : "Personal context left out (may use requests for training)."}
                    </span>
                    {g ? <span className="block font-bold">{g.ok ? `Test answer: OK in ${g.ms} ms (${g.model})` : `Test answer failed: ${g.kind ?? "no text"}`}</span> : null}
                    {p.last ? <span className="block font-semibold text-fg-3">Last {p.last.ok ? "success" : `failure (${p.last.kind})`} at {when(p.last.at)}, {p.last.feature}</span> : null}
                  </span>
                </li>
              );
            })}
          </ul>
          {r.guard ? (
            <p className="text-small font-semibold text-fg-2">
              Abuse protection (this server, since {new Date(r.guard.since).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}): {r.guard.served} answers served; blocked {r.guard.refused.minute + r.guard.refused.day} over the per-visitor limits, {r.guard.refused.origin} from other websites, {r.guard.refused.size} too large, {r.guard.refused.budget} over the hourly budget.
            </p>
          ) : null}
          <p className="text-caption font-semibold text-fg-3">Keys are never shown. “Check keys” uses no AI tokens; “Test a real answer” uses a few.</p>
        </>
      ) : !error ? (
        <p className="text-small font-semibold text-fg-2">Checking…</p>
      ) : null}
    </section>
  );
}
