"use client";

import { signInEverywhere } from "@/lib/passkey-account";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Camera, ChevronRight, KeyRound, ShieldCheck, Smartphone, UserPlus } from "lucide-react";
import { CameraFace } from "@/components/account/camera-face";
import { cameraStatus, hasCameraFace } from "@/lib/face-sign-in";
import {
  addFaceId,
  addPasskey,
  createAccount,
  currentAccountId,
  enterAccount,
  ensureAccounts,
  faceIdAccounts,
  passkeySupported,
  signInWithFaceId,
  signInWithPasskey,
  type Account,
} from "@/lib/accounts";
import { readLearner } from "@/lib/learner-store";
import { PersonAvatar } from "@/components/art/avatar";
import { FaceIdGlyph, type FaceState } from "@/components/account/face-id";
import { cn } from "@/lib/cn";
import { useT } from "@/lib/i18n";

const noop = () => () => {};
type Open = null | "face" | "passkey";

/**
 * The login page has exactly three ways in: Face ID, a passkey, or a new account. Each biometric step is
 * explained before the device asks, so nothing pops up by surprise. After it, a new learner goes to setup
 * and a returning learner goes Home.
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
  const router = useRouter();
  const t = useT();
  const ready = useSyncExternalStore(noop, () => true, () => false);
  useEffect(() => {
    ensureAccounts();
  }, []);
  const faces: Account[] = ready ? faceIdAccounts() : [];
  const [canBio, setCanBio] = useState<boolean | null>(null);
  useEffect(() => {
    void passkeySupported().then(setCanBio);
  }, []);
  const [open, setOpen] = useState<Open>(null);
  const [face, setFace] = useState<FaceState>("idle");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  // Camera face sign-in (for devices without Face ID, or by choice).
  const [cam, setCam] = useState<null | { kind: "enrol"; accountId: string } | { kind: "signin"; accountIds: string[] }>(null);
  const [camAuto, setCamAuto] = useState(false);
  const camFaces = ready ? ensureAccounts().filter((a) => hasCameraFace(a.id)) : [];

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
      if (ok) window.setTimeout(next, 450);
      else setMsg("Face ID did not confirm. Try again.");
    } catch {
      setFace("error");
      setMsg("Face ID was cancelled or did not match. Try again.");
    } finally {
      setBusy(false);
    }
  };
  const faceSetUp = async () => {
    setBusy(true);
    setFace("scanning");
    setMsg("");
    try {
      ensureAccounts();
      await addFaceId(currentAccountId());
      setFace("success");
      window.setTimeout(next, 450);
    } catch {
      setFace("error");
      setMsg("Face ID was not set up. You can try again or use a passkey.");
    } finally {
      setBusy(false);
    }
  };
  const passkeySignIn = async () => {
    setBusy(true);
    setMsg("");
    try {
      // A Wisdawn cloud account opens on any device with its passkey; a device account is checked here.
      if (await signInEverywhere().catch(() => false)) {
        window.location.assign(readLearner()?.profile ? "/home" : "/settings?restore=1");
        return;
      }
      const ok = await signInWithPasskey();
      if (!ok) setMsg("No passkey was chosen.");
    } catch (e) {
      setMsg(e instanceof Error && e.message.includes("another device") ? e.message : "Passkey sign-in was cancelled. Try again.");
    } finally {
      setBusy(false);
    }
  };
  const passkeyCreate = async () => {
    setBusy(true);
    setMsg("");
    try {
      ensureAccounts();
      await addPasskey(currentAccountId());
      next();
    } catch {
      setMsg("No passkey was made. You can try again.");
    } finally {
      setBusy(false);
    }
  };
  const create = () => {
    if (readLearner()?.profile) createAccount("New learner");
    else router.push("/setup");
  };

  // Coming back: sign in automatically. Device Face ID asks at once; otherwise, if a face is set up for the
  // camera and the camera is already allowed, the camera sheet opens by itself.
  const autoTried = useRef(false);
  useEffect(() => {
    if (!ready || autoTried.current) return;
    autoTried.current = true;
    const t = window.setTimeout(async () => {
      if (faces.length) {
        setOpen("face");
        await faceSignIn(faces[0]);
        return;
      }
      if (camFaces.length && (await cameraStatus()) === "granted") {
        setCamAuto(true);
        setCam({ kind: "signin", accountIds: camFaces.map((a) => a.id) });
      }
    }, 500);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when the accounts are known
  }, [ready]);

  const camera = () => {
    ensureAccounts();
    if (camFaces.length) setCam({ kind: "signin", accountIds: camFaces.map((a) => a.id) });
    else setCam({ kind: "enrol", accountId: currentAccountId() });
  };

  const toggle = (o: Exclude<Open, null>) => {
    setMsg("");
    setFace("idle");
    setOpen((cur) => (cur === o ? null : o));
  };

  return (
    <div className="grid gap-3">
      {/* Face ID */}
      <Choice
        delay={0.1}
        active={open === "face"}
        onClick={() => toggle("face")}
        icon={<FaceIdGlyph state={open === "face" ? face : "idle"} size={34} />}
        tone="bg-[linear-gradient(160deg,#1fa8f0,#3552f0)]"
        title="Face ID"
        note={faces.length ? `Open ${faces.length === 1 ? `${faces[0].name}'s Wisdawn` : "your Wisdawn"} with your face` : "Your face, fingerprint or Windows Hello"}
      >
        <Explain>
          {canBio === false
            ? "This device has no Face ID, Touch ID, fingerprint or Windows Hello, so Wisdawn can recognise your face with the camera instead (you'll be asked to allow it first)."
            : "Your device's own secure sensor checks it is you. Wisdawn never sees your face: the device only tells us yes or no. You can also use the camera."}
        </Explain>
        {canBio === false ? (
          <button
            type="button"
            onClick={camera}
            className="flex h-12 items-center justify-center gap-2 rounded-xl bg-brand font-bold text-white transition-transform active:scale-[0.98]"
          >
            <Camera className="size-4" aria-hidden />
            {camFaces.length ? "Sign in with my camera" : "Set up face sign-in with my camera"}
          </button>
        ) : faces.length ? (
          <div className="grid gap-2">
            {faces.map((a) => (
              <button
                key={a.id}
                type="button"
                disabled={busy}
                onClick={() => void faceSignIn(a)}
                className="flex h-14 items-center gap-3 rounded-xl bg-brand px-3 font-bold text-white transition-transform active:scale-[0.98] disabled:opacity-60"
              >
                <PersonAvatar name={a.name} size={36} ring />
                <span className="min-w-0 flex-1 truncate text-left">Open {a.name}&apos;s Wisdawn</span>
                <ChevronRight className="size-5" aria-hidden />
              </button>
            ))}
            <button type="button" disabled={busy} onClick={() => void faceSetUp()} className="h-11 rounded-xl text-small font-bold text-ink hover:bg-ink-soft disabled:opacity-60">
              Set up Face ID for someone else on this device
            </button>
          </div>
        ) : (
          <button
            type="button"
            disabled={busy || canBio === null}
            onClick={() => void faceSetUp()}
            className="h-12 rounded-xl bg-brand font-bold text-white transition-transform active:scale-[0.98] disabled:opacity-60"
          >
            {busy ? "Waiting for your device…" : "Allow and set up Face ID"}
          </button>
        )}
        {canBio ? (
          <button type="button" onClick={camera} className="flex h-11 items-center justify-center gap-2 rounded-xl text-small font-bold text-ink hover:bg-ink-soft">
            <Camera className="size-4" aria-hidden />
            {camFaces.length ? "Use my camera instead" : "Set up the camera instead"}
          </button>
        ) : null}
      </Choice>

      <AnimatePresence>
        {cam ? (
          <CameraFace
            key={cam.kind}
            mode={cam}
            auto={camAuto}
            onClose={() => {
              setCam(null);
              setCamAuto(false);
            }}
            onDone={(id) => {
              if (cam.kind === "signin") enterAccount(id);
              setCam(null);
              next();
            }}
          />
        ) : null}
      </AnimatePresence>

      {/* Passkey */}
      <Choice
        delay={0.18}
        active={open === "passkey"}
        onClick={() => toggle("passkey")}
        icon={<KeyRound className="size-5 text-white" aria-hidden />}
        tone="bg-[linear-gradient(160deg,#14a38b,#0f4c5c)]"
        title={t("login.passkey")}
        note="Sign in from this device, your phone or a security key"
      >
        <Explain>
          A passkey replaces a password. It is kept by your device&apos;s password manager, and you can use it from your
          phone by scanning the code your browser shows.
        </Explain>
        <button
          type="button"
          disabled={busy}
          onClick={() => void passkeySignIn()}
          className="flex h-12 items-center justify-center gap-2 rounded-xl bg-[#0f8a76] font-bold text-white transition-transform active:scale-[0.98] disabled:opacity-60"
        >
          <Smartphone className="size-4" aria-hidden />
          {busy ? "Waiting for your device…" : "Use my passkey"}
        </button>
        <button type="button" disabled={busy} onClick={() => void passkeyCreate()} className="h-11 rounded-xl text-small font-bold text-ink hover:bg-ink-soft disabled:opacity-60">
          I don&apos;t have one yet: make a passkey
        </button>
      </Choice>

      {/* New account */}
      <Choice
        delay={0.26}
        onClick={create}
        icon={<UserPlus className="size-5 text-white" aria-hidden />}
        tone="bg-[linear-gradient(160deg,#ffb020,#f2711c)]"
        title={t("login.create")}
        note={t("login.createNote")}
        arrow
      />

      <p className="min-h-5 text-center text-small font-semibold text-fg-2" aria-live="polite">
        {msg}
      </p>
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
