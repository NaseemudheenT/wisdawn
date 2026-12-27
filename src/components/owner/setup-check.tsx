"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, CircleAlert, Loader2, RefreshCw } from "lucide-react";
import { cn } from "@/lib/cn";
import { ownerToken } from "@/lib/cloud";
import { passkeyIssue, prepareSignIn } from "@/lib/passkey-account";

type Check = {
  signIn: { anonymousSignIns: boolean; passkeys: boolean; emailSignIn: boolean };
  keyWorks?: boolean;
  database: null | {
    tables: Record<string, boolean>;
    columns: Record<string, boolean>;
    functions: Record<string, boolean>;
    filesBucket: boolean;
    ownerSet: boolean;
  };
  note?: string;
};
type Services = { ai: boolean; payments: boolean; push: boolean; cloudAdmin: boolean; models?: boolean };

type Row = { name: string; ok: boolean; fix: string; optional?: boolean };

export async function loadSetup(): Promise<{ check: Check | null; services: Services | null; site?: { ok: boolean; issue: string | null } }> {
  const [check, services, site] = await Promise.all([
    // The owner's own sign-in token goes with the request; the server asks the database whether it is the owner.
    ownerToken()
      .then((t) => fetch("/api/setup-check", { cache: "no-store", headers: t ? { authorization: `Bearer ${t}` } : {} }))
      .then((r) => (r.ok ? (r.json() as Promise<Check>) : null))
      .catch(() => null),
    fetch("/api/services", { cache: "no-store" }).then((r) => (r.ok ? (r.json() as Promise<Services>) : null)).catch(() => null),
    // From this browser, on this address: can the cloud start a passkey sign-in here? (Catches a wrong site setting.)
    prepareSignIn().then((ok) => ({ ok, issue: ok ? null : passkeyIssue() })),
  ]);
  const models = process.env.NEXT_PUBLIC_AVATAR_MODELS === "1";
  return { check, services: services ? { ...services, models } : null, site };
}

/** The steps that make accounts, Face ID, friends and WisTalk work on every device, in plain words. */
export function setupRows(check: Check | null, services: Services | null, site?: { ok: boolean; issue: string | null }): Row[] {
  const siteRow: Row[] = site ? [{ name: "Passkeys on this address", ok: site.ok, fix: site.issue ?? "The Wisdawn cloud didn't answer a passkey sign-in request from this page." }] : [];
  if (!check) return [{ name: "Wisdawn cloud", ok: false, fix: "The setup check couldn't reach the server. Reload the page." }, ...siteRow];
  const db = check.database;
  const missingDb = db ? [...Object.entries(db.tables), ...Object.entries(db.columns), ...Object.entries(db.functions)].filter(([, v]) => !v).map(([k]) => k) : [];
  return [
    {
      name: "Accounts without email",
      ok: check.signIn.anonymousSignIns,
      fix: "Supabase → Authentication → Sign In / Providers → turn on “Allow anonymous sign-ins”. Wisdawn opens each account this way and locks it with Face ID or a passkey.",
    },
    {
      name: "Face ID and passkeys on every device",
      ok: check.signIn.passkeys,
      fix: "Supabase → Authentication → Sign In / Providers → Passkeys → turn on, with wisdawn-mu.vercel.app as the site (relying party) and https://wisdawn-mu.vercel.app as the allowed address.",
    },
    ...siteRow,
    ...(db && check.keyWorks === false
      ? [{ name: "Server key for the database", ok: false, fix: "The SUPABASE_SERVICE_ROLE_KEY in Vercel doesn't open this Supabase project. Copy the service_role (secret) key from Supabase → Project Settings → API keys of project kayxcpcnsrpvswpbuybg into Vercel, then redeploy." }]
      : []),
    {
      name: "Database tables and rules",
      ok: Boolean(db) && missingDb.length === 0,
      fix: db ? `Supabase → SQL Editor → paste all of supabase/RUN_ME.sql → Run. Missing now: ${missingDb.join(", ")}.` : (check.note ?? "Add SUPABASE_SERVICE_ROLE_KEY in Vercel so the database can be checked."),
    },
    {
      name: "Files in WisTalk",
      ok: Boolean(db?.filesBucket),
      fix: "Run supabase/RUN_ME.sql: it makes the private campus-files storage.",
    },
    {
      name: "Owner account wisdawn.founder",
      ok: Boolean(db?.ownerSet),
      fix: "In the Supabase SQL editor run: select public.make_owner((select id from public.profiles where handle = 'wisdawn.founder'), 'wisdawn.founder'); Your account then joins the owner list and keeps the permanent ID wisdawn.founder.",
    },
    { name: "Wis conversations with AI", ok: Boolean(services?.ai), fix: "Vercel → Settings → Environment Variables → GEMINI_API_KEY or OPENROUTER_API_KEY (Groq and Anthropic keys also work), then redeploy", optional: true },
    { name: "Notifications while Wisdawn is closed", ok: Boolean(services?.push), fix: "Run node scripts/make-vapid-keys.mjs on your computer and add the keys it prints in Vercel, then redeploy.", optional: true },
    { name: "Wisdawn One payments", ok: Boolean(services?.payments), fix: "Add your Stripe keys and prices in Vercel (see docs/PROJECT_SPEC.md), then redeploy.", optional: true },
    { name: "Avatar Studio 3D models", ok: Boolean(services?.models), fix: "Upload the GLB models to public/assets/avatars and add manifest.json there (the README in that folder explains names, morph targets and compression). Until then Avatar Studio uses its built-in 3D character.", optional: true },
    { name: "Email sign-in switched off", ok: !check.signIn.emailSignIn, fix: "Wisdawn never uses email. You can switch Email off in Supabase → Authentication → Sign In / Providers.", optional: true },
  ];
}

export function SetupCheck({ compact }: { compact?: boolean }) {
  const [data, setData] = useState<Awaited<ReturnType<typeof loadSetup>> | null>(null);
  const [busy, setBusy] = useState(false);
  const load = async () => {
    setBusy(true);
    setData(await loadSetup());
    setBusy(false);
  };
  useEffect(() => {
    void loadSetup().then(setData);
  }, []);
  const rows = data ? setupRows(data.check, data.services, data.site) : null;
  const needed = rows?.filter((r) => !r.ok && !r.optional).length ?? 0;
  return (
    <section className={cn("glass grid gap-3 rounded-2xl p-5", compact && "text-left")} aria-label="Setup check">
      <div className="flex items-center gap-3">
        <p className="min-w-0 flex-1">
          <span className="block font-display text-h3 font-[700]">Setup check</span>
          <span className="block text-small font-semibold text-fg-2">
            {!rows ? "Checking the Wisdawn cloud…" : needed ? `${needed} step${needed === 1 ? "" : "s"} left before accounts, Face ID, friends and WisTalk work on every device.` : "Everything needed is switched on."}
          </span>
        </p>
        <button type="button" onClick={() => void load()} className="grid size-9 place-items-center rounded-full hover:bg-subtle" aria-label="Check again">
          {busy || !rows ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <RefreshCw className="size-4" aria-hidden />}
        </button>
      </div>
      {rows?.map((r) => (
        <div key={r.name} className="flex items-start gap-3 rounded-xl bg-subtle/60 p-3">
          {r.ok ? <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-ok" aria-hidden /> : <CircleAlert className={cn("mt-0.5 size-5 shrink-0", r.optional ? "text-fg-3" : "text-warn")} aria-hidden />}
          <span className="min-w-0 flex-1">
            <span className="block font-bold">
              {r.name}: {r.ok ? "ready" : r.optional ? "not set up (optional)" : "needs one step"}
            </span>
            {!r.ok ? <span className="block text-caption font-semibold text-fg-2">{r.fix}</span> : null}
          </span>
        </div>
      ))}
    </section>
  );
}
