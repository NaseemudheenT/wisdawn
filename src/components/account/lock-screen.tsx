"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence } from "motion/react";
import { enterAccount, ensureAccounts, hasLock, isUnlocked, keyErrorMessage, switchAccount, unlockAccount, useAccounts } from "@/lib/accounts";
import { CameraFace } from "./camera-face";
import { hasCameraFace } from "@/lib/face-sign-in";
import { Logo } from "@/components/brand/logo";
import { FaceIdGlyph, type FaceState } from "./face-id";

/** When the current account is locked with Face ID (or a passkey), the app opens behind this lock. */
export function LockScreen() {
  const pathname = usePathname();
  const ready = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  useEffect(() => {
    ensureAccounts();
  }, []);
  const { list, current } = useAccounts();
  const [state, setState] = useState<FaceState>("idle");
  const [why, setWhy] = useState("");
  const [, force] = useState(0);
  const [cam, setCam] = useState(false);
  const acct = list.find((a) => a.id === current);
  const camFace = Boolean(acct && ready && hasCameraFace(acct.id));
  if (!ready || !acct || !(hasLock(acct) || camFace) || isUnlocked(acct.id) || pathname === "/" || pathname === "/login" || pathname.startsWith("/verify")) return null;
  const how = acct.faceId ? "Face ID" : camFace && !acct.passkey ? "Wisdawn Face" : "your passkey";
  const unlock = async () => {
    // Wisdawn Face (the camera) when that's this account's lock on this device.
    if (camFace && !acct.faceId) return setCam(true);
    setState("scanning");
    setWhy("");
    try {
      const ok = await unlockAccount(acct.id);
      setState(ok ? "success" : "error");
      if (ok) window.setTimeout(() => force((n) => n + 1), 700);
    } catch (e) {
      setState("error");
      setWhy(keyErrorMessage(e));
    }
  };
  return (
    <div role="dialog" aria-modal="true" aria-label="Unlock Wisdawn" className="fixed inset-0 z-[200] grid place-items-center bg-[rgb(8_10_40/0.55)] p-6 backdrop-blur-2xl">
      <div className="grid w-full max-w-sm justify-items-center gap-6 rounded-[32px] border border-white/15 bg-white/10 p-8 text-center text-white shadow-[0_40px_80px_-30px_rgb(0_0_0/0.7)]">
        <Logo size={30} className="[&_*]:!text-white" />
        <button type="button" onClick={unlock} className="grid place-items-center rounded-[28px] p-4 hover:bg-white/10" aria-label={`Unlock with ${how}`}>
          <FaceIdGlyph state={state} size={108} />
        </button>
        <div>
          <p className="font-display text-h2 font-[700]">Hello, {acct.name}</p>
          <p className="mt-1 text-white/80">{state === "error" ? why || "That didn't work. Try again." : state === "scanning" ? "Looking for you…" : state === "success" ? "Welcome back!" : `Unlock with ${how}.`}</p>
        </div>
        <button type="button" onClick={unlock} className="h-12 w-full rounded-2xl bg-white font-bold text-[#1c1f5e]">
          Unlock
        </button>
        {camFace && acct.faceId ? (
          <button type="button" onClick={() => setCam(true)} className="text-small font-bold text-white/80 hover:text-white">
            Use Wisdawn Face (camera) instead
          </button>
        ) : null}
        {list.length > 1 ? (
          <div className="grid w-full gap-2">
            <p className="text-small font-bold text-white/70">Someone else?</p>
            {list
              .filter((a) => a.id !== acct.id)
              .map((a) => (
                <button key={a.id} type="button" onClick={() => switchAccount(a.id)} className="h-11 rounded-xl bg-white/10 font-bold hover:bg-white/20">
                  {a.name}
                </button>
              ))}
          </div>
        ) : null}
      </div>
      <AnimatePresence>
        {cam ? (
          <CameraFace
            auto
            mode={{ kind: "signin", accountIds: [acct.id] }}
            onClose={() => setCam(false)}
            onDone={(id) => {
              setCam(false);
              localStorage.removeItem(`wisdawn-locked-${id}`);
              enterAccount(id);
              setState("success");
              window.setTimeout(() => force((n) => n + 1), 300);
            }}
          />
        ) : null}
      </AnimatePresence>
    </div>
  );
}
