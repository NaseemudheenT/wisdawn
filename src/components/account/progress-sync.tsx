"use client";

import { useEffect } from "react";
import { pushProgress, reconcileProgress, useCloud } from "@/lib/cloud";

/**
 * Keeps the signed-in learner's progress in their Wisdawn account, with no password: on sign-in it brings the
 * account's progress to a new device (or saves this device's), then saves changes every minute and when the app
 * goes to the background.
 */
export function ProgressSync() {
  const c = useCloud();
  useEffect(() => {
    if (!c.id) return;
    let live = true;
    const t0 = window.setTimeout(() => {
      reconcileProgress()
        .then((r) => {
          if (live && r === "restored") window.location.reload();
        })
        .catch(() => {});
    }, 1200);
    const save = () => void pushProgress().catch(() => {});
    const t = window.setInterval(save, 60_000);
    const onHide = () => {
      if (document.visibilityState === "hidden") save();
    };
    document.addEventListener("visibilitychange", onHide);
    return () => {
      live = false;
      window.clearTimeout(t0);
      window.clearInterval(t);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [c.id]);
  return null;
}
