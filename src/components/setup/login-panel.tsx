"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { ArrowRight, KeyRound, Mail, UserPlus } from "lucide-react";
import { useLearner } from "@/lib/learner-store";
import {
  anyPasskey,
  createAccount,
  ensureAccounts,
  faceIdAccounts,
  hasLock,
  isUnlocked,
  passkeySupported,
  signInWithFaceId,
  signInWithPasskey,
  useAccounts,
  type Account,
} from "@/lib/accounts";
import { cloudConfigured, sendSignInEmail, verifyEmailCode } from "@/lib/cloud";
import { PersonAvatar } from "@/components/art/avatar";
import { FaceIdGlyph, type FaceState } from "@/components/account/face-id";
import { cn } from "@/lib/cn";

const noop = () => () => {};

/**
 * The login page, the first stop after Start: continue on this device, open with Face ID, sign in with a
 * passkey (also from a phone or security key), sign in with an email code, or create a new account.
 */
export function LoginPanel() {
  const router = useRouter();
  const s = useLearner();
  const { list, current } = useAccounts();
  const ready = useSyncExternalStore(noop, () => true, () => false);
  useEffect(() => {
    ensureAccounts();
  }, []);
  const me = list.find((a) => a.id === current);
  const faces = ready ? faceIdAccounts() : [];
  const keys = ready && anyPasskey();
  const [canKey, setCanKey] = useState(false);
  useEffect(() => {
    void passkeySupported().then(setCanKey);
  }, []);
  const [face, setFace] = useState<FaceState>("idle");
  const [msg, setMsg] = useState("");
  const [mode, setMode] = useState<"idle" | "email" | "code">("idle");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);

  const profile = s?.profile ?? null;
  const locked = Boolean(me && hasLock(me) && !isUnlocked(me.id));
  const go = () => router.push(profile ? "/home" : "/setup");

  const openFace = async (a: Account) => {
    setFace("scanning");
    setMsg("");
    try {
      const ok = await signInWithFaceId(a.id);
      setFace(ok ? "success" : "error");
      if (ok) window.setTimeout(() => window.location.assign("/home"), 500);
    } catch {
      setFace("error");
      setMsg("Face ID did not confirm. Try again.");
    }
  };
  const withPasskey = async () => {
    setMsg("");
    try {
      const ok = await signInWithPasskey();
      if (!ok) setMsg("No passkey was chosen.");
    } catch (e) {
      setMsg(e instanceof Error && e.message.includes("another device") ? e.message : "Passkey sign-in was cancelled. Try again.");
    }
  };
  const sendCode = async () => {
    setBusy(true);
    setMsg("");
    try {
      await sendSignInEmail(email.trim());
      setMode("code");
      setMsg(`We sent a code to ${email.trim()}.`);
    } catch (e) {
      setMsg((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const checkCode = async () => {
    setBusy(true);
    setMsg("");
    try {
      await verifyEmailCode(email.trim(), code);
      go();
    } catch (e) {
      setMsg((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const option = "flex h-14 w-full items-center gap-3 rounded-2xl px-4 text-left font-bold transition-transform hover:-translate-y-0.5 active:translate-y-0";

  return (
    <div className="grid gap-3">
      {/* This device's learner */}
      {profile && !locked ? (
        <button type="button" onClick={go} className={cn(option, "h-[72px] bg-brand text-white shadow-[0_18px_50px_-14px_rgb(53_82_240/0.95)]")}>
          <PersonAvatar name={profile.name} look={profile.look} size={48} ring />
          <span className="min-w-0 flex-1">
            <span className="block text-caption font-bold text-white/75">Welcome back</span>
            <span className="block truncate text-h3">Continue as {profile.name}</span>
          </span>
          <ArrowRight className="size-5" aria-hidden />
        </button>
      ) : null}

      {/* Face ID: this device's own lock */}
      {faces.map((a) => (
        <button key={a.id} type="button" onClick={() => void openFace(a)} className={cn(option, "glass")}>
          <FaceIdGlyph state={face} size={32} />
          <span className="min-w-0 flex-1 truncate">Open {a.name}&apos;s Wisdawn with Face ID</span>
        </button>
      ))}

      {/* Passkey: from this device, a phone or a security key */}
      {canKey || keys ? (
        <button type="button" onClick={() => void withPasskey()} className={cn(option, "glass")}>
          <span className="grid size-8 place-items-center rounded-xl bg-[linear-gradient(160deg,#14a38b,#0f4c5c)] text-white">
            <KeyRound className="size-4" aria-hidden />
          </span>
          <span className="min-w-0 flex-1">Sign in with a passkey</span>
        </button>
      ) : null}

      {/* Email code: the Wisdawn cloud account */}
      {mode === "idle" ? (
        <button type="button" onClick={() => setMode("email")} className={cn(option, "glass")}>
          <span className="grid size-8 place-items-center rounded-xl bg-[linear-gradient(160deg,#5b3fd8,#2a1f86)] text-white">
            <Mail className="size-4" aria-hidden />
          </span>
          <span className="min-w-0 flex-1">Sign in with email</span>
        </button>
      ) : (
        <form
          className="glass grid gap-2 rounded-2xl p-3"
          onSubmit={(e) => {
            e.preventDefault();
            void (mode === "email" ? sendCode() : checkCode());
          }}
        >
          {!cloudConfigured ? <p className="text-small font-semibold text-fg-2">Email sign-in needs the Wisdawn cloud, which is not connected on this site yet.</p> : null}
          <label className="grid gap-1">
            <span className="text-small font-bold">{mode === "email" ? "Your email" : "The 6-digit code"}</span>
            {mode === "email" ? (
              <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12 rounded-xl border-2 border-line bg-subtle px-3 font-semibold outline-none focus:border-ink" />
            ) : (
              <input inputMode="numeric" autoComplete="one-time-code" required value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 8))} className="h-12 rounded-xl border-2 border-line bg-subtle px-3 text-center font-display text-h3 tracking-[0.4em] outline-none focus:border-ink" />
            )}
          </label>
          <button type="submit" disabled={busy || !cloudConfigured} className="h-12 rounded-xl bg-brand font-bold text-white disabled:opacity-50">
            {busy ? "One moment…" : mode === "email" ? "Send me a code" : "Sign in"}
          </button>
        </form>
      )}

      {/* New account */}
      <button
        type="button"
        onClick={() => (profile ? createAccount("New learner") : router.push("/setup"))}
        className={cn(option, "border-2 border-dashed border-line-strong bg-transparent")}
      >
        <span className="grid size-8 place-items-center rounded-xl bg-subtle">
          <UserPlus className="size-4" aria-hidden />
        </span>
        <span className="min-w-0 flex-1">{profile ? "Add a new learner on this device" : "Create my account"}</span>
      </button>

      <p className="min-h-5 text-center text-small font-semibold text-fg-2" aria-live="polite">
        {msg}
      </p>
      <p className="text-center text-caption font-semibold text-fg-3">
        By continuing you agree to the{" "}
        <Link href="/terms" className="underline">
          Terms
        </Link>{" "}
        and{" "}
        <Link href="/privacy" className="underline">
          Privacy policy
        </Link>
        .
      </p>
    </div>
  );
}
