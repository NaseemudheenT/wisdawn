"use client";

import { useState } from "react";
import { Check, Copy, Loader2, Stethoscope, X } from "lucide-react";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase-config";
import { cloud } from "@/lib/cloud";
import { passkeyIssue, prepareSignIn, signInOnce } from "@/lib/passkey-account";
import { ensureAccounts } from "@/lib/accounts";
import { cn } from "@/lib/cn";

type Line = { name: string; ok: boolean | null; detail: string; ms?: number };

/** Runs `job` with a time limit, so a blocked connection shows as "no answer" instead of hanging the check. */
async function timed<T>(job: () => Promise<T>, limit: number): Promise<{ value?: T; error?: string; ms: number }> {
  const t0 = performance.now();
  try {
    const value = await Promise.race([job(), new Promise<never>((_, no) => window.setTimeout(() => no(new Error(`no answer in ${limit / 1000} s`)), limit))]);
    return { value, ms: Math.round(performance.now() - t0) };
  } catch (e) {
    return { error: e instanceof Error ? `${e.name !== "Error" ? `${e.name}: ` : ""}${e.message}` : String(e), ms: Math.round(performance.now() - t0) };
  }
}

function browserName() {
  const ua = navigator.userAgent;
  const v = (re: RegExp) => re.exec(ua)?.[1] ?? "";
  if (/Edg\//.test(ua)) return `Edge ${v(/Edg\/([\d.]+)/)}`;
  if (/Chrome\//.test(ua)) return `Chrome ${v(/Chrome\/([\d.]+)/)}`;
  if (/Safari\//.test(ua)) return `Safari ${v(/Version\/([\d.]+)/)}`;
  if (/Firefox\//.test(ua)) return `Firefox ${v(/Firefox\/([\d.]+)/)}`;
  return "Other browser";
}

/**
 * "Check this device": runs each step a passkey needs, in this browser, and says which one fails and why, so a
 * problem can be found from the person's own device. Shows no IDs or account details; the report can be copied.
 */
export function DeviceCheck() {
  const [lines, setLines] = useState<Line[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [signIn, setSignIn] = useState<Line | null>(null);
  const [copied, setCopied] = useState(false);

  const run = async () => {
    setBusy(true);
    setSignIn(null);
    const out: Line[] = [];
    const push = (l: Line) => {
      out.push(l);
      setLines([...out]);
    };
    push({ name: "Wisdawn version", ok: true, detail: `${process.env.NEXT_PUBLIC_BUILD ?? "?"} · ${browserName()}` });

    const pk = typeof window !== "undefined" && "PublicKeyCredential" in window;
    const platform = pk ? await timed(() => PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable(), 3000) : null;
    push({ name: "Passkeys in this browser", ok: pk, detail: pk ? (platform?.value ? "Supported, with Touch ID, Face ID or Windows Hello" : "Supported (no built-in face or fingerprint found)") : "This browser can't use passkeys" });

    const direct = await timed(() => fetch(`${SUPABASE_URL}/auth/v1/health`, { headers: { apikey: SUPABASE_KEY }, cache: "no-store" }).then((r) => r.status), 5000);
    push({ name: "Supabase's own address", ok: direct.value !== undefined, detail: direct.value !== undefined ? `Reachable (status ${direct.value})` : `Blocked on this network (${direct.error}). Wisdawn goes around it.`, ms: direct.ms });

    const route = await timed(() => fetch("/sb/auth/v1/settings", { headers: { apikey: SUPABASE_KEY }, cache: "no-store" }).then((r) => r.status), 10000);
    push({ name: "Wisdawn's route to the cloud", ok: route.value === 200, detail: route.value !== undefined ? `Status ${route.value}` : `Failed: ${route.error}`, ms: route.ms });

    const session = await timed(() => cloud()?.auth.getSession() ?? Promise.resolve(null), 10000);
    push({ name: "Cloud sign-in on this device", ok: session.error ? false : null, detail: session.error ? `Stuck: ${session.error}` : session.value && "data" in session.value && session.value.data.session ? "Signed in" : "Not signed in", ms: session.ms });

    const prep = await timed(() => prepareSignIn(), 12000);
    push({ name: "Passkey sign-in ready", ok: prep.value === true, detail: prep.value ? "The cloud gave a sign-in challenge" : (prep.error ?? passkeyIssue() ?? "The cloud didn't answer"), ms: prep.ms });

    const accounts = ensureAccounts().filter((a) => a.name.trim() && !/^learner$/i.test(a.name.trim()));
    const sw = navigator.serviceWorker?.controller ? "offline helper on" : "offline helper off";
    push({ name: "This device", ok: null, detail: `${accounts.length} account${accounts.length === 1 ? "" : "s"} saved here · ${sw}` });
    setBusy(false);
  };

  // A real passkey sign-in from this tap: reports exactly what the browser or the cloud said.
  const trySignIn = async () => {
    setSignIn({ name: "Passkey sign-in", ok: null, detail: "Waiting for your passkey…" });
    const t0 = performance.now();
    try {
      const where = await signInOnce();
      setSignIn({ name: "Passkey sign-in", ok: where !== "none", detail: where === "cloud" ? "Worked: signed in to the Wisdawn cloud" : where === "device" ? "Worked: opened the account on this device" : "No passkey was chosen", ms: Math.round(performance.now() - t0) });
    } catch (e) {
      setSignIn({ name: "Passkey sign-in", ok: false, detail: e instanceof Error ? `${e.name}: ${e.message}` : String(e), ms: Math.round(performance.now() - t0) });
    }
  };

  const report = [...(lines ?? []), ...(signIn ? [signIn] : [])].map((l) => `${l.ok === false ? "FAIL" : l.ok ? "OK" : "-"} ${l.name}: ${l.detail}${l.ms !== undefined ? ` (${l.ms} ms)` : ""}`).join("\n");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`Wisdawn device check\n${report}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {}
  };

  return (
    <section className="glass grid gap-3 rounded-2xl p-4" aria-label="Check this device">
      <div className="flex flex-wrap items-center gap-3">
        <Stethoscope className="size-6 text-ink" aria-hidden />
        <div className="min-w-0 flex-1">
          <p className="font-bold">Check this device</p>
          <p className="text-small font-semibold text-fg-2">Runs every step a passkey needs, in this browser, and shows which one fails.</p>
        </div>
        <button type="button" onClick={() => void run()} disabled={busy} className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand px-5 font-bold text-white disabled:opacity-60">
          {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null} {lines ? "Check again" : "Check this device"}
        </button>
      </div>
      {lines ? (
        <ul className="grid gap-1.5" aria-live="polite">
          {[...lines, ...(signIn ? [signIn] : [])].map((l) => (
            <li key={l.name} className="flex items-start gap-2 rounded-xl bg-subtle px-3 py-2 text-small">
              <span className={cn("mt-0.5 grid size-5 shrink-0 place-items-center rounded-full", l.ok === false ? "bg-bad text-white" : l.ok ? "bg-ok text-white" : "bg-line")}>
                {l.ok === false ? <X className="size-3" strokeWidth={3} aria-hidden /> : l.ok ? <Check className="size-3" strokeWidth={3} aria-hidden /> : null}
              </span>
              <span className="min-w-0">
                <span className="font-bold">{l.name}: </span>
                <span className="font-semibold text-fg-2">
                  {l.detail}
                  {l.ms !== undefined ? ` (${l.ms} ms)` : ""}
                </span>
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      {lines && !busy ? (
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => void trySignIn()} className="inline-flex h-11 items-center rounded-xl bg-[linear-gradient(135deg,#2a3be0,#151c7a)] px-5 font-bold text-white">
            Try a passkey sign-in now
          </button>
          <button type="button" onClick={() => void copy()} className="inline-flex h-11 items-center gap-2 rounded-xl bg-subtle px-5 font-bold">
            <Copy className="size-4" aria-hidden /> {copied ? "Copied" : "Copy the report"}
          </button>
        </div>
      ) : null}
    </section>
  );
}
