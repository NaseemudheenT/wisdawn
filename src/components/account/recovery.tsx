"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Copy, Download, KeyRound, Loader2, Smartphone } from "lucide-react";
import { makeDeviceCode, makeRecoveryCode, recoverWithCode, signInWithCode } from "@/lib/account-recovery";
import { markCloudAccount } from "@/lib/passkey-account";
import { PasswordSignIn, SetPasswordForm } from "./password-forms";
import { cn } from "@/lib/cn";

const field = "h-12 w-full rounded-xl border-2 border-line bg-elevated px-4 font-semibold outline-none focus:border-ink";
const primary = "flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[linear-gradient(160deg,#2234b8,#121a5c)] font-bold text-white transition-transform active:scale-[0.98] disabled:opacity-60";
const quiet = "inline-flex h-10 items-center gap-2 rounded-full bg-subtle px-4 text-small font-bold";

/**
 * "Get back into my account": for someone whose passkey won't work and who has no password (or forgot it). Two ways,
 * no email: a one-time code from a device that is still signed in (or from the owner), or a saved recovery code. Then a
 * new password and a fresh recovery code, so it never happens again.
 */
export function GetBackIn({ onSignedIn, defaultId = "" }: { onSignedIn: () => void; defaultId?: string }) {
  const [how, setHow] = useState<"device" | "recovery">("device");
  const [id, setId] = useState(defaultId);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [step, setStep] = useState<"code" | "password" | "save">("code");
  const [handle, setHandle] = useState("");

  const go = async () => {
    setBusy(true);
    setMsg("");
    try {
      const h = how === "device" ? await signInWithCode(id, code) : await recoverWithCode(id, code);
      markCloudAccount(h);
      setHandle(h);
      setStep("password");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "That didn't work. Try again.");
    } finally {
      setBusy(false);
    }
  };

  if (step === "password")
    return (
      <div className="grid gap-3">
        <p className="text-small font-bold text-ok-strong">You&apos;re back in as {handle}. Choose a new password so you can always sign in with your Wisdawn ID.</p>
        <SetPasswordForm id={handle} submitLabel="Save my new password" onDone={() => setStep("save")} />
        <button type="button" onClick={() => setStep("save")} className="text-small font-bold text-fg-3 hover:text-fg-2">
          Not now
        </button>
      </div>
    );
  if (step === "save")
    return <AfterReset handle={handle} onContinue={onSignedIn} />;

  return (
    <div className="grid gap-3">
      <div role="radiogroup" aria-label="How to get back in" className="grid grid-cols-2 gap-1 rounded-xl bg-subtle p-1">
        {(
          [
            ["device", "Code from another device"],
            ["recovery", "Recovery code"],
          ] as const
        ).map(([k, label]) => (
          <button key={k} type="button" role="radio" aria-checked={how === k} onClick={() => (setHow(k), setCode(""), setMsg(""))} className={cn("h-10 rounded-lg text-small font-bold", how === k ? "bg-surface shadow-sm" : "text-fg-2")}>
            {label}
          </button>
        ))}
      </div>
      <p className="text-small font-medium text-fg-2">
        {how === "device"
          ? "On a phone, tablet or computer where you're still signed in to Wisdawn, open Settings, then “Sign in on another device”. Type the code it shows here (or scan its QR code). Lost every device? Ask Wisdawn for a code."
          : "The recovery code you saved (it looks like ABCD-EFGH-…). It works once; you'll get a new one."}
      </p>
      <label className="grid gap-1 text-small font-bold">
        Wisdawn ID
        <input className={field} value={id} onChange={(e) => setId(e.target.value)} autoComplete="username" autoCapitalize="none" spellCheck={false} placeholder="yourname.wisdawn" />
      </label>
      <label className="grid gap-1 text-small font-bold">
        {how === "device" ? "Code" : "Recovery code"}
        <input
          className={cn(field, "tracking-[0.2em]")}
          value={code}
          onChange={(e) => setCode(how === "device" ? e.target.value.replace(/\D/g, "").slice(0, 10) : e.target.value.toUpperCase().slice(0, 30))}
          inputMode={how === "device" ? "numeric" : "text"}
          autoComplete="one-time-code"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder={how === "device" ? "123456" : "ABCD-EFGH-JKMN-PQRS-TUVW"}
        />
      </label>
      <button type="button" disabled={busy || !id.trim() || code.length < 6} onClick={() => void go()} className={primary}>
        {busy ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <KeyRound className="size-4" aria-hidden />}
        {busy ? "Checking…" : "Get back in"}
      </button>
      <p className="min-h-5 text-small font-semibold text-bad" aria-live="polite">
        {msg}
      </p>
    </div>
  );
}

/** Make (or replace) a recovery code, shown once, with copy and download. */
export function RecoveryCodeCard({ intro }: { intro?: string }) {
  const [code, setCode] = useState<{ id: string; code: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const make = async () => {
    setBusy(true);
    setMsg("");
    try {
      setCode(await makeRecoveryCode());
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Couldn't make it. Try again.");
    } finally {
      setBusy(false);
    }
  };
  const download = () => {
    if (!code) return;
    const text = `Wisdawn recovery code\n\nWisdawn ID: ${code.id}\nRecovery code: ${code.code}\n\nIf you forget your password and can't use your passkey: Wisdawn sign-in page, "Forgot your password?", Recovery code.\nIt works once. Keep it private and safe.\n`;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    a.download = "wisdawn-recovery-code.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  return (
    <div className="grid gap-3">
      {intro ? <p className="text-small font-medium text-fg-2">{intro}</p> : null}
      {code ? (
        <>
          <p className="select-all rounded-xl bg-subtle px-3 py-4 text-center font-mono text-[18px] font-bold tracking-[0.12em]">{code.code}</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={quiet} onClick={() => void navigator.clipboard?.writeText(code.code).then(() => setMsg("Copied."))}>
              <Copy className="size-4" aria-hidden /> Copy
            </button>
            <button type="button" className={quiet} onClick={download}>
              <Download className="size-4" aria-hidden /> Download
            </button>
          </div>
          <p className="text-caption font-semibold text-fg-3">Shown only now. Keep it somewhere safe and private (a password manager, or on paper). Making a new code cancels this one.</p>
        </>
      ) : (
        <button type="button" disabled={busy} onClick={() => void make()} className={primary}>
          {busy ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <KeyRound className="size-4" aria-hidden />}
          Make my recovery code
        </button>
      )}
      {msg ? <p className="text-small font-semibold text-fg-2" aria-live="polite">{msg}</p> : null}
    </div>
  );
}

/** On a signed-in device: a one-time code and QR code that sign this account in on another device. */
export function DeviceCodeCard() {
  const [c, setC] = useState<{ id: string; code: string; link: string } | null>(null);
  const [qr, setQr] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  useEffect(() => {
    if (!c) return;
    let live = true;
    void QRCode.toDataURL(c.link, { margin: 1, width: 360, color: { dark: "#0a1240", light: "#ffffff" } }).then((u) => live && setQr(u));
    return () => {
      live = false;
    };
  }, [c]);
  const make = async () => {
    setBusy(true);
    setMsg("");
    setQr("");
    try {
      setC(await makeDeviceCode());
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Couldn't make a code. Try again.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="grid gap-3">
      {c ? (
        <>
          <p className="text-small font-medium text-fg-2">
            On the other device: Wisdawn sign-in, “Forgot your password or passkey not working?”, Code from another device. Type <b>{c.id}</b> and this code, or scan the QR code with that device&apos;s camera.
          </p>
          <p className="rounded-xl bg-subtle py-4 text-center font-mono text-[32px] font-bold tracking-[0.3em]" aria-label={`Code ${c.code.split("").join(" ")}`}>
            {c.code}
          </p>
          {qr ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={qr} alt="QR code that signs your account in on another device" className="mx-auto size-44 rounded-xl" />
          ) : null}
          <p className="text-caption font-semibold text-fg-3">Works once, for a short time. Only show it to yourself: anyone with it can open your account.</p>
          <button type="button" className={quiet} onClick={() => void make()}>
            Make a new code
          </button>
        </>
      ) : (
        <button type="button" disabled={busy} onClick={() => void make()} className={primary}>
          {busy ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <Smartphone className="size-4" aria-hidden />}
          Show a sign-in code
        </button>
      )}
      {msg ? <p className="text-small font-semibold text-bad" aria-live="polite">{msg}</p> : null}
    </div>
  );
}

/** After a reset: straight on into Wisdawn, with a recovery code only if the person wants one. */
function AfterReset({ handle, onContinue }: { handle: string; onContinue: () => void }) {
  const [save, setSave] = useState(false);
  return (
    <div className="grid gap-3">
      <p className="text-small font-bold text-ok-strong">All set, {handle}. Next time, sign in with your Wisdawn ID and your new password.</p>
      <button type="button" autoFocus onClick={onContinue} className={primary}>
        Continue to Wisdawn
      </button>
      {save ? (
        <RecoveryCodeCard />
      ) : (
        <button type="button" onClick={() => setSave(true)} className="text-small font-bold text-fg-3 hover:text-fg-2">
          Also save a recovery code (optional)
        </button>
      )}
    </div>
  );
}

/**
 * Sign in with Wisdawn ID and password; "Forgot password?" under the password field opens the way back in only when
 * someone needs it, like any professional app.
 */
export function PasswordOrRecover({ onSignedIn, defaultId = "", startForgot = false }: { onSignedIn: () => void; defaultId?: string; startForgot?: boolean }) {
  const [forgot, setForgot] = useState(startForgot);
  if (!forgot) return <PasswordSignIn onSignedIn={onSignedIn} defaultId={defaultId} onForgot={() => setForgot(true)} />;
  return (
    <div className="grid gap-3">
      <div className="flex items-center justify-between gap-2">
        <p className="font-bold">Reset your password</p>
        <button type="button" onClick={() => setForgot(false)} className="text-small font-bold text-fg-3 hover:text-fg-2">
          Back to sign in
        </button>
      </div>
      <GetBackIn onSignedIn={onSignedIn} defaultId={defaultId} />
    </div>
  );
}
