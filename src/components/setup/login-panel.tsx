"use client";

import { passkeyIssue, prepareSignIn, signInOnce } from "@/lib/passkey-account";
import { PasswordOrRecover } from "@/components/account/recovery";
import { signInWithToken } from "@/lib/account-recovery";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { LockKeyhole, Camera, ChevronRight, KeyRound, ShieldCheck, Smartphone, UserPlus } from "lucide-react";
import {
  ensureAccounts,
  faceIdAccounts,
  keyErrorMessage,
  passkeySupported,
  signInWithFaceId,
  type Account,
} from "@/lib/accounts";
import { readLearner } from "@/lib/learner-store";
import { PersonAvatar } from "@/components/art/avatar";
import { FaceIdGlyph, type FaceState } from "@/components/account/face-id";
import { cn } from "@/lib/cn";
import { useBiometricName } from "@/lib/use-biometric";
import { CameraFace } from "@/components/account/camera-face";
import { hasCameraFace, preloadFaceModels } from "@/lib/face-sign-in";
import { currentAccountId, enterAccount, isLocked } from "@/lib/accounts";
import { useT } from "@/lib/i18n";
import { enterAfterCloudSignIn } from "@/lib/enter-cloud";

const noop = () => () => {};
type Open = null | "face" | "passkey" | "password";

/**
 * Sign in. One account per person: a device that holds its Wisdawn account shows that account with one button,
 * "Open with Face ID" (or Touch ID, Windows Hello, or Wisdawn Face with the camera), and a small link for a passkey
 * from another device. A new device offers "Create your Wisdawn" (setup makes the account and its ID at the end)
 * or "I already have a Wisdawn account" (the passkey saved with the ID). Nothing pops up by surprise.
 */
/** The login page's title, in the device's language when Wisdawn has it. */
export function LoginHeading() {
  const t = useT();
  return (
    <>
      <h1 className="animate-cine-up text-center font-display text-h1 font-[700] [text-shadow:0_1px_18px_rgb(255_255_255/0.5)] dark:[text-shadow:none]">{t("login.welcome")}</h1>
      <p className="mx-auto mt-1 max-w-[36ch] animate-cine-up text-center font-semibold text-fg-2" style={{ animationDelay: "0.05s" }}>
        {t("login.sub")}
      </p>
    </>
  );
}

export function LoginPanel() {
  const bio = useBiometricName();
  const router = useRouter();
  const ready = useSyncExternalStore(noop, () => true, () => false);
  useEffect(() => {
    ensureAccounts();
  }, []);
  const faces: Account[] = ready ? faceIdAccounts() : [];
  // Wisdawn Face (camera): the accounts on this device that set it up.
  const camFaces = ready ? ensureAccounts().filter((a) => hasCameraFace(a.id)) : [];
  const [camOpen, setCamOpen] = useState(false);
  const [canBio, setCanBio] = useState<boolean | null>(null);
  // Opened inside another app's browser (WhatsApp, Instagram, Facebook, LinkedIn…), which can't use Face ID.
  const [inApp, setInApp] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setInApp(/FBAN|FBAV|Instagram|Line\/|LinkedInApp|Snapchat|TikTok|WhatsApp|; wv\)|GSA\//.test(navigator.userAgent)), 0);
    return () => window.clearTimeout(t);
  }, []);
  useEffect(() => {
    void passkeySupported().then(setCanBio);
  }, []);
  const [open, setOpen] = useState<Open>(null);
  const [face, setFace] = useState<FaceState>("idle");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [cloudIssue, setCloudIssue] = useState<string | null>(null);

  /** Where to go once the device has confirmed it is you. */
  const next = () => {
    const hasProfile = Boolean(readLearner()?.profile);
    window.location.assign(hasProfile ? "/home" : "/setup");
  };

  const faceSignIn = async (a: Account) => {
    setBusy(true);
    setFace("scanning");
    setMsg("");
    try {
      const ok = await signInWithFaceId(a.id);
      setFace(ok ? "success" : "error");
      if (ok) window.setTimeout(next, 150);
      else setMsg("Face ID did not confirm. Try again.");
    } catch (e) {
      setFace("error");
      setMsg(keyErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  const passkeySignIn = async () => {
    setBusy(true);
    setMsg("");
    try {
      // One prompt: a Wisdawn cloud account opens on any device; a device account opens here.
      const where = await signInOnce();
      // A cloud account comes to this device, then Home; a device account has already opened.
      if (where === "cloud") await enterAfterCloudSignIn();
      else if (where === "none") setMsg("No passkey was chosen.");
    } catch (e) {
      setMsg(e instanceof Error && /device|confirm/.test(e.message) ? e.message : keyErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  // Signed in with a Wisdawn ID and password (or a sign-in code): the account comes to this device, then Home.
  const afterPassword = () => void enterAfterCloudSignIn();

  // Each person has one Wisdawn account, made at the end of setup with Face ID or a passkey.
  const create = () => router.push("/setup");

  // /login?reset=1 (from "Passkey not working?" elsewhere) opens the password sign-in on "Forgot password?".
  const [startReset, setStartReset] = useState(false);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("reset") !== "1") return;
    const t = window.setTimeout(() => {
      setStartReset(true);
      setOpen("password");
    }, 0);
    return () => window.clearTimeout(t);
  }, []);

  // A scanned "sign in on another device" QR code lands here as /login?signin=<one-time token>.
  useEffect(() => {
    const token = new URLSearchParams(window.location.search).get("signin");
    if (!token) return;
    window.history.replaceState(null, "", "/login");
    void signInWithToken(token)
      .then(() => afterPassword())
      .catch((e: unknown) => setMsg(e instanceof Error ? e.message : "That sign-in code didn't work. Make a new one."));
  }, []);

  // This device already holds the account and it isn't locked: no Face ID or passkey every time, straight in.
  // (Not for a sign-in code, "Forgot password?" or any other link with its own job.)
  useEffect(() => {
    if (window.location.search) return;
    const cur = ensureAccounts().find((a) => a.id === currentAccountId());
    if (cur && readLearner()?.profile && !isLocked(cur.id)) window.location.replace("/home");
  }, []);

  // The cloud's sign-in challenge is fetched now, so a tap goes straight to Face ID.
  useEffect(() => {
    void prepareSignIn().then((ok) => setCloudIssue(ok ? null : passkeyIssue()));
  }, []);

  // No prompt opens by itself: Safari (iPad, iPhone, Mac) only allows Face ID and passkeys straight from a tap,
  // and a prompt that fails on load looked like "Face ID is broken". The Face ID choice opens ready to tap.
  useEffect(() => {
    if (!ready || !faces.length) return;
    const t = window.setTimeout(() => setOpen((o) => o ?? "face"), 0);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when the accounts are known
  }, [ready]);

  // One Wisdawn account per person: the account this device already holds (made at the end of setup).
  const mine = ready ? ensureAccounts().filter((a) => a.name.trim() && !/^learner$/i.test(a.name.trim())) : [];
  const me = mine[0];
  const deviceFace = Boolean(me?.faceId) && canBio !== false;
  const cameraFace = Boolean(me && camFaces.some((a) => a.id === me.id));
  // Wisdawn Face on this device: fetch its face models now, so the camera recognises the face as soon as it opens.
  useEffect(() => {
    if (!cameraFace) return;
    const t = window.setTimeout(preloadFaceModels, 400);
    return () => window.clearTimeout(t);
  }, [cameraFace]);
  const handle = me?.handle;

  const enter = () => {
    if (!me) return;
    if (deviceFace) void faceSignIn(me);
    else if (cameraFace) setCamOpen(true);
    else void passkeySignIn();
  };

  return (
    <div className="grid gap-3">
      {me ? (
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 160, damping: 18 }} className="glass grid justify-items-center gap-4 rounded-[28px] px-5 py-7 text-center">
          <span className="relative">
            <PersonAvatar name={me.name} size={96} ring look={readLearner()?.profile?.look} />
            <span className="absolute -bottom-1 -right-1 grid size-10 place-items-center rounded-full bg-[linear-gradient(160deg,#2234b8,#121a5c)] ring-4 ring-[var(--elevated)]">
              <FaceIdGlyph state={face} size={24} />
            </span>
          </span>
          <div>
            <p className="font-display text-h3 font-[700]">{me.name}</p>
            {handle ? <p className="font-semibold text-fg-2">{handle}</p> : null}
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={enter}
            className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(160deg,#3552f0,#2234b8_55%,#121a5c)] text-lead font-bold text-white shadow-[0_18px_40px_-16px_rgb(53_82_240/0.9)] transition-transform active:scale-[0.98] disabled:opacity-60"
          >
            {busy ? "Look at your device…" : deviceFace ? `Open with ${bio}` : cameraFace ? "Open with Wisdawn Face" : "Open with my passkey"}
          </button>
          {deviceFace && cameraFace ? (
            <button type="button" onClick={() => setCamOpen(true)} className="inline-flex items-center gap-2 text-small font-bold text-fg-2 hover:text-fg">
              <Camera className="size-4" aria-hidden /> Use Wisdawn Face (camera) instead
            </button>
          ) : null}
          <Explain>
            {deviceFace
              ? "Your device's own sensor checks it is you. Wisdawn never sees your face."
              : cameraFace
                ? "Look at the camera and blink. Your face pattern stays on this device and is never uploaded."
                : inApp
                  ? "You opened Wisdawn inside another app, which can't use Face ID. Open it in Safari or Chrome for one-look sign-in."
                  : "This device has no face sensor. Open with your passkey once, then turn on Wisdawn Face in Settings for one-look sign-in here."}
          </Explain>
        </motion.div>
      ) : (
        <>
          <Choice
            delay={0.1}
            onClick={create}
            icon={<UserPlus className="size-5 text-white" aria-hidden />}
            tone="bg-[linear-gradient(160deg,#3552f0,#2234b8)]"
            title="Create your Wisdawn"
            note="Two minutes of setup. Your Wisdawn ID and face lock come at the end."
            arrow
          />
          <Choice
            delay={0.18}
            active={open === "passkey"}
            onClick={() => (setMsg(""), setOpen((o) => (o === "passkey" ? null : "passkey")))}
            icon={<KeyRound className="size-5 text-white" aria-hidden />}
            tone="bg-[linear-gradient(160deg,#2234b8,#121a5c)]"
            title="I already have a Wisdawn account"
            note="On a new device: open it with the passkey from your phone or password manager"
          >
            <Explain>Your passkey was saved with your Wisdawn ID when you made your account. Choose it, and your account opens here with all your progress. If your browser shows a QR code, your passkey is on your phone: scan it with that phone and keep Bluetooth on for both.</Explain>
            <button
              type="button"
              disabled={busy}
              onClick={() => void passkeySignIn()}
              className="flex h-12 items-center justify-center gap-2 rounded-xl bg-[linear-gradient(160deg,#2234b8,#121a5c)] font-bold text-white transition-transform active:scale-[0.98] disabled:opacity-60"
            >
              <Smartphone className="size-4" aria-hidden />
              {busy ? "Waiting for your device…" : "Open my account"}
            </button>
          </Choice>
          <Choice
            delay={0.26}
            active={open === "password"}
            onClick={() => (setMsg(""), setOpen((o) => (o === "password" ? null : "password")))}
            icon={<LockKeyhole className="size-5 text-white" aria-hidden />}
            tone="bg-[linear-gradient(160deg,#5b3df0,#2e1c8a)]"
            title="Sign in with my Wisdawn ID and password"
            note="Works on any device, if you set a password"
          >
            <PasswordOrRecover key={startReset ? "reset" : "signin"} onSignedIn={afterPassword} startForgot={startReset} />
          </Choice>
        </>
      )}
      <AnimatePresence>
        {camOpen && camFaces.length ? (
          <CameraFace
            auto
            mode={{ kind: "signin", accountIds: camFaces.map((a) => a.id) }}
            onClose={() => setCamOpen(false)}
            onDone={(id) => {
              setCamOpen(false);
              enterAccount(id);
              localStorage.removeItem(`wisdawn-locked-${id}`);
              setFace("success");
              window.setTimeout(next, 150);
            }}
          />
        ) : null}
      </AnimatePresence>
      {me ? (
        <div className="grid justify-items-center gap-2">
          <div className="flex flex-wrap justify-center gap-x-5 gap-y-1">
            <button type="button" disabled={busy} onClick={() => void passkeySignIn()} className="text-small font-bold text-fg-3 hover:text-fg-2">
              Use a passkey from another device
            </button>
            <button type="button" onClick={() => (setMsg(""), setOpen((o) => (o === "password" ? null : "password")))} className="text-small font-bold text-fg-3 hover:text-fg-2">
              Use my Wisdawn ID and password
            </button>
          </div>
          {open === "password" ? (
            <div className="glass no-card-in w-full max-w-md rounded-3xl p-4">
              <PasswordOrRecover key={startReset ? "reset" : "signin"} onSignedIn={afterPassword} defaultId={me.handle ?? ""} startForgot={startReset} />
            </div>
          ) : null}
        </div>
      ) : null}
      <p className="min-h-5 text-center text-small font-semibold text-fg-2" aria-live="polite">
        {msg}
      </p>
      {cloudIssue && !msg ? <p className="mx-auto max-w-md text-center text-caption font-semibold text-fg-3">Signing in on another device isn&apos;t available right now: {cloudIssue}</p> : null}
      <p className="glass no-card-in mx-auto flex w-fit items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-center text-caption font-semibold text-fg-2">
        <ShieldCheck className="size-3.5" aria-hidden />
        <span>
          By continuing you agree to the{" "}
          <Link href="/terms" className="underline">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="underline">
            Privacy policy
          </Link>
          .
        </span>
      </p>
    </div>
  );
}

function Explain({ children }: { children: ReactNode }) {
  return <p className="text-small font-medium leading-relaxed text-fg-2">{children}</p>;
}

/** One sign-in choice, styled like the setup page's cards; it opens in place to show its next step. */
function Choice({
  icon,
  tone,
  title,
  note,
  active,
  onClick,
  delay,
  arrow,
  children,
}: {
  icon: ReactNode;
  tone: string;
  title: string;
  note: string;
  active?: boolean;
  onClick: () => void;
  delay: number;
  arrow?: boolean;
  children?: ReactNode;
}) {
  return (
    <section className={cn("card-lift glass animate-cine-up overflow-hidden rounded-xl transition-shadow", active && "ring-2 ring-ink/60")} style={{ animationDelay: `${delay}s` }}>
      <button type="button" onClick={onClick} aria-expanded={children ? Boolean(active) : undefined} className="flex w-full items-center gap-3 p-4 text-left">
        <span className={cn("grid size-12 shrink-0 place-items-center rounded-2xl shadow-[inset_0_1px_0_rgb(255_255_255/0.35)]", tone)}>{icon}</span>
        <span className="min-w-0 flex-1">
          <span className="block font-display text-h3 font-[650]">{title}</span>
          <span className="block text-small font-semibold text-fg-2">{note}</span>
        </span>
        <ChevronRight className={cn("size-5 shrink-0 text-fg-3 transition-transform duration-300", active && "rotate-90")} aria-hidden={!arrow} />
      </button>
      <AnimatePresence initial={false}>
        {active && children ? (
          <motion.div
            key="open"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="grid gap-3 px-4 pb-4">{children}</div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
