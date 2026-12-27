"use client";

import { useState } from "react";
import { Eye, EyeOff, Loader2, LockKeyhole } from "lucide-react";
import { passwordProblem, PASSWORD_MAX, setPassword, signInWithPassword, cleanId } from "@/lib/password-login";
import { markCloudAccount } from "@/lib/passkey-account";
import { currentAccountId, ensureAccounts, setReservedId } from "@/lib/accounts";
import { readLearner } from "@/lib/learner-store";
import { cn } from "@/lib/cn";

function Field({ label, value, onChange, type = "text", autoComplete, show, onToggle, autoFocus }: { label: string; value: string; onChange: (v: string) => void; type?: string; autoComplete: string; show?: boolean; onToggle?: () => void; autoFocus?: boolean }) {
  return (
    <label className="grid gap-1.5 text-left">
      <span className="text-small font-bold">{label}</span>
      <span className="relative">
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          type={onToggle ? (show ? "text" : "password") : type}
          autoComplete={autoComplete}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          autoFocus={autoFocus}
          maxLength={PASSWORD_MAX}
          className="h-12 w-full rounded-xl border-2 border-line bg-elevated px-4 pr-12 font-semibold outline-none focus:border-ink"
        />
        {onToggle ? (
          <button type="button" onClick={onToggle} aria-label={show ? "Hide password" : "Show password"} className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-fg-2 hover:bg-subtle">
            {show ? <EyeOff className="size-5" aria-hidden /> : <Eye className="size-5" aria-hidden />}
          </button>
        ) : null}
      </span>
    </label>
  );
}

/**
 * Choose a password for the signed-in account (in setup, or later in Settings). Saved by Wisdawn's server to this
 * account only; afterwards the account can sign in anywhere with its Wisdawn ID and this password.
 */
export function SetPasswordForm({ id, submitLabel = "Save my password", before, onDone, className }: { id?: string | null; submitLabel?: string; before?: () => Promise<void>; onDone: (id: string) => void; className?: string }) {
  const [pw, setPw] = useState("");
  const [again, setAgain] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const problem = passwordProblem(pw, again);
    if (problem) return setErr(problem);
    setBusy(true);
    setErr("");
    try {
      await before?.();
      const me = ensureAccounts().find((a) => a.id === currentAccountId());
      const saved = await setPassword(pw, { id, name: readLearner()?.profile?.name || me?.name, inCloud: Boolean(me?.idReserved) });
      // The ID is now held in the cloud: this device shows it as reserved straight away.
      if (me) setReservedId(me.id, saved);
      markCloudAccount(saved);
      onDone(saved);
    } catch (x) {
      setErr(x instanceof Error ? x.message : "The password couldn't be saved. Try again.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <form onSubmit={(e) => void submit(e)} className={cn("grid gap-3", className)}>
      {/* lets password managers save the Wisdawn ID with the password */}
      {id ? <input type="text" name="username" autoComplete="username" value={id} readOnly hidden /> : null}
      <Field label="New password" value={pw} onChange={setPw} autoComplete="new-password" show={show} onToggle={() => setShow((s) => !s)} autoFocus />
      <Field label="Type it again" value={again} onChange={setAgain} autoComplete="new-password" show={show} onToggle={() => setShow((s) => !s)} />
      <p className="text-caption font-semibold text-fg-3">At least 8 characters, with letters and a number or a symbol.{id ? ` You'll sign in with ${id} and this password.` : ""}</p>
      {err ? (
        <p className="text-small font-bold text-bad" role="alert">
          {err}
        </p>
      ) : null}
      <button type="submit" disabled={busy} className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-brand font-bold text-white disabled:opacity-60">
        {busy ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <LockKeyhole className="size-5" aria-hidden />} {submitLabel}
      </button>
    </form>
  );
}

/** Sign in with a Wisdawn ID and password, on any device. */
export function PasswordSignIn({ onSignedIn, defaultId = "", onForgot }: { onSignedIn: () => void; defaultId?: string; onForgot?: () => void }) {
  const [id, setId] = useState(defaultId);
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      await signInWithPassword(id, pw);
      markCloudAccount(cleanId(id));
      onSignedIn();
    } catch (x) {
      setErr(x instanceof Error ? x.message : "Couldn't sign in. Try again.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <form onSubmit={(e) => void submit(e)} className="grid gap-3">
      <Field label="Wisdawn ID" value={id} onChange={setId} autoComplete="username" autoFocus={!defaultId} />
      <Field label="Password" value={pw} onChange={setPw} autoComplete="current-password" show={show} onToggle={() => setShow((s) => !s)} autoFocus={Boolean(defaultId)} />
      {onForgot ? (
        <button type="button" onClick={onForgot} className="-mt-1 justify-self-end text-small font-bold text-fg-3 underline-offset-4 hover:text-fg-2 hover:underline">
          Forgot password?
        </button>
      ) : null}
      {err ? (
        <p className="text-small font-bold text-bad" role="alert">
          {err}
        </p>
      ) : null}
      <button type="submit" disabled={busy || !id.trim() || !pw} className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-brand font-bold text-white disabled:opacity-60">
        {busy ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <LockKeyhole className="size-5" aria-hidden />} Sign in
      </button>
    </form>
  );
}
