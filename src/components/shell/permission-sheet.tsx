"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Bell, Mic } from "lucide-react";
import { answerPermission, permissionRequest, permissionStatus, subscribePermission, type PermissionStatus } from "@/lib/permissions";

const COPY = {
  notifications: {
    icon: Bell,
    title: "Get a daily reminder?",
    body: "Wisdawn sends one gentle reminder at the time you choose, only on days you have not reached your goal yet. You can turn it off in Settings at any time.",
    blocked: "Notifications are blocked for Wisdawn. To turn them on, open your browser's site settings (the icon next to the address) and allow Notifications.",
  },
  microphone: {
    icon: Mic,
    title: "Use your microphone?",
    body: "Wisdawn listens only while the microphone button is on, to check your speaking and pronunciation. Your voice is not recorded or stored.",
    blocked: "The microphone is blocked for Wisdawn. To use speaking practice, open your browser's site settings (the icon next to the address) and allow the Microphone.",
  },
} as const;

/** Wisdawn's own permission sheet: it explains before the browser asks. */
export function PermissionSheet() {
  const req = useSyncExternalStore(subscribePermission, permissionRequest, () => null);
  const [status, setStatus] = useState<PermissionStatus>("prompt");
  useEffect(() => {
    if (!req) return;
    let live = true;
    void permissionStatus(req.kind).then((s) => live && setStatus(s));
    return () => {
      live = false;
    };
  }, [req]);
  const copy = req ? COPY[req.kind] : null;
  const blocked = status === "denied";

  return (
    <AnimatePresence>
      {req && copy ? (
        <motion.div key="perm" className="fixed inset-0 z-[115] grid place-items-end bg-black/35 p-3 backdrop-blur-[2px] sm:place-items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="perm-title"
            initial={{ y: 40, scale: 0.97, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 40, scale: 0.97, opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            className="glass no-card-in w-full max-w-sm rounded-[28px] p-6 text-center"
          >
            <span className="mx-auto grid size-16 place-items-center rounded-[22px] bg-[linear-gradient(160deg,#1fa8f0,#3552f0)] text-white shadow-[0_14px_30px_-12px_rgb(53_82_240/0.9)]">
              <copy.icon className="size-8" aria-hidden />
            </span>
            <h2 id="perm-title" className="mt-4 font-display text-h2 font-[700]">
              {copy.title}
            </h2>
            <p className="mt-2 text-small font-medium leading-relaxed text-fg-2">{blocked ? copy.blocked : copy.body}</p>
            <div className="mt-5 grid gap-2">
              {blocked ? (
                <button type="button" onClick={() => void answerPermission(false)} className="h-12 rounded-xl bg-brand font-bold text-white">
                  Got it
                </button>
              ) : (
                <>
                  <button type="button" autoFocus onClick={() => void answerPermission(true)} className="h-12 rounded-xl bg-brand font-bold text-white transition-transform active:scale-[0.98]">
                    Allow
                  </button>
                  <button type="button" onClick={() => void answerPermission(false)} className="h-11 rounded-xl font-bold text-fg-2 hover:bg-subtle">
                    Not now
                  </button>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
