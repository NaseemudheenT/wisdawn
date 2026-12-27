"use client";

import { useState } from "react";
import { ownerToken } from "@/lib/cloud";

/**
 * Owner only: a one-time sign-in code for someone who has lost every device and has no recovery code. The server
 * confirms the owner from the sign-in token. Check who the person is first: anyone with the code can open the account.
 */
export function OwnerSignInHelp() {
  const [id, setId] = useState("");
  const [out, setOut] = useState<{ id: string; code: string } | null>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const make = async () => {
    setBusy(true);
    setMsg("");
    setOut(null);
    try {
      const t = await ownerToken();
      const r = await fetch("/api/account/owner-signin-code", { method: "POST", headers: { "content-type": "application/json", ...(t ? { authorization: `Bearer ${t}` } : {}) }, body: JSON.stringify({ id }) });
      const j = (await r.json().catch(() => ({}))) as { id?: string; code?: string; error?: string };
      if (!r.ok || !j.code || !j.id) throw new Error(j.error ?? `Status ${r.status}`);
      setOut({ id: j.id, code: j.code });
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Couldn't make a code.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className="glass grid gap-3 rounded-2xl p-5" aria-label="Help someone sign in again">
      <h2 className="font-display text-h3 font-[700]">Help someone sign in again</h2>
      <p className="text-small font-semibold text-fg-2">For a learner who lost every device and has no recovery code. Make sure it is really them first (for example, they message you from a contact you already know): anyone with this code can open the account.</p>
      <div className="flex flex-wrap gap-2">
        <input value={id} onChange={(e) => setId(e.target.value)} placeholder="Their Wisdawn ID" autoCapitalize="none" spellCheck={false} className="h-11 min-w-0 flex-1 rounded-xl border-2 border-line bg-elevated px-3 font-semibold outline-none focus:border-ink" />
        <button type="button" disabled={busy || !id.trim()} onClick={() => void make()} className="h-11 rounded-xl bg-ink px-4 font-bold text-on-ink disabled:opacity-50">
          {busy ? "Making…" : "Make a one-time code"}
        </button>
      </div>
      {out ? (
        <p className="rounded-xl bg-subtle p-3 text-small font-semibold">
          Code for <b>{out.id}</b>: <span className="font-mono text-[20px] font-bold tracking-[0.25em]">{out.code}</span>
          <br />
          They open Wisdawn sign-in, “Forgot your password or passkey not working?”, Code from another device, and type their Wisdawn ID and this code. It works once, for a short time.
        </p>
      ) : null}
      {msg ? <p className="text-small font-semibold text-bad">{msg}</p> : null}
    </section>
  );
}
