"use client";

import { AnimatePresence } from "motion/react";
import { CameraFace } from "./camera-face";
import { hasCameraFace, removeCameraFace } from "@/lib/face-sign-in";
import { useEffect, useState } from "react";
import { Camera, KeyRound, Lock, Plus, ScanFace, Trash2, UserRound, Users } from "lucide-react";
import { addFaceId, addPasskey, confirmItsYou, createAccount, ensureAccounts, hasLock, lockNow, passkeySupported, removeAccount, removeFaceId, removePasskey, switchAccount, useAccounts } from "@/lib/accounts";
import { useToast } from "@/components/ui/overlays";
import { FaceIdGlyph, type FaceState } from "./face-id";
import { cn } from "@/lib/cn";

/**
 * Accounts on this device, Face ID and passkeys, in the style of the Settings page. Face ID (or Touch ID, a
 * fingerprint, Windows Hello) locks this account on this device; a passkey is a sign-in key for any device.
 */
export function AccountsGroup() {
  const { toast } = useToast();
  const { list, current } = useAccounts();
  const [supported, setSupported] = useState<boolean | null>(null);
  const [name, setName] = useState("");
  const [adding, setAdding] = useState(false);
  const [face, setFace] = useState<FaceState>("idle");
  const [keyBusy, setKeyBusy] = useState(false);
  useEffect(() => {
    ensureAccounts();
    void passkeySupported().then(setSupported);
  }, []);
  const me = list.find((a) => a.id === current);
  const [camOpen, setCamOpen] = useState(false);
  const [camSet, setCamOn] = useState<boolean | null>(null);
  const camOn = camSet ?? (me ? hasCameraFace(me.id) : false);
  const protect = async () => {
    if (!me) return;
    setFace("scanning");
    try {
      await addFaceId(me.id);
      setFace("success");
      toast({ title: "Face ID is on", body: "Wisdawn will ask for your face or fingerprint when it opens on this device.", tone: "ok" });
    } catch {
      setFace("error");
      toast({ title: "Face ID was not turned on", body: "Your device did not confirm. You can try again.", tone: "warn" });
    }
  };
  const makeKey = async () => {
    if (!me) return;
    setKeyBusy(true);
    try {
      await addPasskey(me.id);
      toast({ title: "Passkey saved", body: "Sign in from the login page with “Use a passkey”, on this or another device.", tone: "ok" });
    } catch {
      toast({ title: "Passkey not saved", body: "Your device or password manager did not confirm. You can try again.", tone: "warn" });
    } finally {
      setKeyBusy(false);
    }
  };
  return (
    <section aria-labelledby="acc-h" className="grid gap-2">
      <h2 id="acc-h" className="px-4 text-small font-bold uppercase tracking-wide text-fg-3">
        Accounts and sign-in
      </h2>
      <div className="ios-group overflow-hidden rounded-2xl">
        {/* Face ID: the device's own biometric lock */}
        <div className="flex items-center gap-4 p-4">
          <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-[linear-gradient(160deg,#2234b8,#121a5c)]">
            <FaceIdGlyph state={me?.faceId ? "success" : face} size={40} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-bold">Face ID{me?.faceId ? " is on" : ""}</p>
            <p className="text-small text-fg-2">
              {supported === false
                ? "This device has no Face ID, Touch ID, fingerprint or Windows Hello."
                : "Lock Wisdawn on this device with your face or fingerprint. Your face never leaves your device."}
            </p>
          </div>
          {me?.faceId ? (
            <button type="button" onClick={async () => me && (await confirmItsYou(me.id)) && removeFaceId(me.id)} className="h-10 shrink-0 rounded-xl border-2 border-line px-3 text-small font-bold">
              Turn off
            </button>
          ) : (
            <button type="button" disabled={supported === false} onClick={protect} className="h-10 shrink-0 rounded-xl bg-brand px-3 text-small font-bold text-white disabled:opacity-50">
              Turn on
            </button>
          )}
        </div>
        {/* Camera face sign-in: for devices without Face ID, kept on this device only */}
        <div className="ios-row flex items-center gap-4 p-4">
          <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-[linear-gradient(160deg,#2234b8,#121a5c)] text-white">
            <Camera className="size-7" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-bold">Camera face sign-in{camOn ? " is on" : ""}</p>
            <p className="text-small text-fg-2">
              Sign in by looking at the camera and blinking. Your face is kept as numbers on this device only; no photo is
              saved or sent. Device Face ID is stronger where you have it.
            </p>
          </div>
          {camOn ? (
            <button
              type="button"
              onClick={() => {
                if (!me) return;
                removeCameraFace(me.id);
                setCamOn(false);
              }}
              className="h-10 shrink-0 rounded-xl border-2 border-line px-3 text-small font-bold"
            >
              Remove
            </button>
          ) : (
            <button type="button" onClick={() => setCamOpen(true)} className="h-10 shrink-0 rounded-xl bg-brand px-3 text-small font-bold text-white">
              Set up
            </button>
          )}
        </div>
        <AnimatePresence>
          {camOpen && me ? (
            <CameraFace
              mode={{ kind: "enrol", accountId: me.id }}
              onClose={() => setCamOpen(false)}
              onDone={() => {
                setCamOpen(false);
                setCamOn(true);
                toast({ title: "Camera face sign-in is on", body: "Next time, look at the camera and blink to sign in.", tone: "ok" });
              }}
            />
          ) : null}
        </AnimatePresence>
        {/* Passkey: a sign-in key for any device */}
        <div className="ios-row flex items-center gap-4 p-4">
          <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-[linear-gradient(160deg,#2234b8,#121a5c)] text-white">
            <KeyRound className="size-7" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-bold">Passkey{me?.passkey ? " saved" : ""}</p>
            <p className="text-small text-fg-2">
              Sign in without a password from the login page, on this device or another one: your phone, a security key or your password manager keeps the key.
            </p>
          </div>
          {me?.passkey ? (
            <button type="button" onClick={async () => me && (await confirmItsYou(me.id)) && removePasskey(me.id)} className="h-10 shrink-0 rounded-xl border-2 border-line px-3 text-small font-bold">
              Remove
            </button>
          ) : (
            <button type="button" disabled={keyBusy} onClick={makeKey} className="h-10 shrink-0 rounded-xl bg-brand px-3 text-small font-bold text-white disabled:opacity-50">
              Add
            </button>
          )}
        </div>
        {hasLock(me) ? (
          <button type="button" onClick={lockNow} className="ios-row flex w-full items-center gap-3 px-4 py-3 text-left font-semibold hover:bg-subtle">
            <Lock className="size-5 text-fg-2" aria-hidden /> Lock now
          </button>
        ) : null}
      </div>
      <div className="ios-group overflow-hidden rounded-2xl">
        <p className="flex items-center gap-2 px-4 pt-3 text-small font-bold text-fg-2">
          <Users className="size-4" aria-hidden /> People on this device
        </p>
        <ul>
          {list.map((a) => (
            <li key={a.id} className="ios-row flex items-center gap-3 px-4 py-3">
              <UserRound className="size-5 text-fg-2" aria-hidden />
              <span className="min-w-0 flex-1 truncate font-semibold">
                {a.name}
                {a.faceId ? <ScanFace className="ml-2 inline size-4 text-ok" aria-label="Face ID on" /> : null}
                {a.passkey ? <KeyRound className="ml-1.5 inline size-4 text-ok" aria-label="Passkey saved" /> : null}
              </span>
              {a.id === current ? (
                <span className="text-small font-bold text-ink">This is you</span>
              ) : (
                <>
                  <button type="button" onClick={() => switchAccount(a.id)} className="h-9 rounded-xl bg-subtle px-3 text-small font-bold">
                    Switch
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!(await confirmItsYou(a.id))) return toast({ title: "Not removed: Face ID or passkey didn't confirm it's you", tone: "warn" });
                      if (removeAccount(a.id)) toast({ title: `Removed ${a.name}`, tone: "info" });
                    }}
                    className="grid size-9 place-items-center rounded-xl text-fg-3 hover:text-bad"
                    aria-label={`Remove ${a.name}`}
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
        {adding ? (
          <form
            className="ios-row flex items-center gap-2 px-4 py-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (name.trim()) createAccount(name);
            }}
          >
            <input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" maxLength={40} className="h-10 min-w-0 flex-1 rounded-xl border border-line bg-subtle px-3 font-semibold focus:border-ink focus:outline-none" />
            <button type="submit" disabled={!name.trim()} className="h-10 rounded-xl bg-brand px-4 text-small font-bold text-white disabled:opacity-50">
              Create
            </button>
          </form>
        ) : (
          <button type="button" onClick={() => setAdding(true)} className={cn("ios-row flex w-full items-center gap-3 px-4 py-3 text-left font-bold text-ink hover:bg-subtle")}>
            <Plus className="size-5" aria-hidden /> Add an account
          </button>
        )}
      </div>
      <p className="px-4 text-caption font-semibold text-fg-3">Each person gets their own progress, avatar and books. Accounts live on this device for now.</p>
    </section>
  );
}
