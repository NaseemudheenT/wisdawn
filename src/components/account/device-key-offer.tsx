"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Fingerprint, X } from "lucide-react";
import { addCloudKey, biometricName, OFFER_EVENT, OFFER_KEY, prepare } from "@/lib/passkey-account";
import { useToast } from "@/components/ui/overlays";

/**
 * After someone signs in on a new device with their phone (scanning a code), this offers the device its own
 * sensor (Face ID, Touch ID, Windows Hello or fingerprint) for the same account, so every later sign-in here is
 * one look or one touch, with no phone. The prompt only opens from the tap, as browsers require.
 */
export function DeviceKeyOffer() {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const { toast } = useToast();
  const name = biometricName();
  useEffect(() => {
    const check = () => {
      let want = false;
      try {
        want = sessionStorage.getItem(OFFER_KEY) === "1";
      } catch {}
      if (want) {
        void prepare(); // fetch the challenge now, so the tap goes straight to the sensor
        setOpen(true);
      }
    };
    const t = window.setTimeout(check, 0);
    window.addEventListener(OFFER_EVENT, check);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener(OFFER_EVENT, check);
    };
  }, []);
  const close = () => {
    try {
      sessionStorage.removeItem(OFFER_KEY);
    } catch {}
    setOpen(false);
  };
  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          role="dialog"
          aria-label={`Use ${name} on this device`}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ type: "spring", stiffness: 320, damping: 28 }}
          className="fixed inset-x-3 bottom-24 z-[90] mx-auto max-w-md rounded-[26px] bg-[linear-gradient(160deg,#1d2aa6,#0e1550)] p-5 text-white shadow-[0_30px_70px_-30px_rgb(5_8_40/0.85)] lg:bottom-6"
        >
          <button type="button" onClick={close} aria-label="Not now" className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-white/10 hover:bg-white/20">
            <X className="size-4" aria-hidden />
          </button>
          <div className="flex items-start gap-3 pr-8">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white/15">
              <Fingerprint className="size-6" aria-hidden />
            </span>
            <div>
              <p className="font-display text-h3 font-[700]">Use {name} here next time?</p>
              <p className="mt-1 text-small font-semibold text-white/75">You signed in with your phone. Turn on {name} for this device and your next sign-in here is one {name === "Face ID" ? "look" : "touch"}, no phone or code.</p>
            </div>
          </div>
          {err ? <p className="mt-3 rounded-xl bg-white/10 p-2.5 text-caption font-semibold">{err}</p> : null}
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                setErr("");
                try {
                  await addCloudKey("face");
                  close();
                  toast({ title: `${name} is on for this device`, body: "Next time, sign in with one touch.", tone: "ok" });
                } catch (e) {
                  setErr(e instanceof Error ? e.message : `${name} didn't finish. Tap again.`);
                  void prepare();
                } finally {
                  setBusy(false);
                }
              }}
              className="inline-flex h-11 flex-1 items-center justify-center rounded-full bg-white px-4 font-bold text-[#1d2aa6] disabled:opacity-60"
            >
              {busy ? `Waiting for ${name}…` : `Turn on ${name}`}
            </button>
            <button type="button" onClick={close} className="h-11 rounded-full px-4 font-bold text-white/80 hover:bg-white/10">
              Not now
            </button>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
