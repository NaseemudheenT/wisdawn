"use client";

import { useEffect } from "react";
import { sayPresent, useCloud } from "@/lib/cloud";

/** Tells Wisdawn's server, every few minutes while the app is open and visible, that this account is on Wisdawn. */
export function Presence() {
  const c = useCloud();
  useEffect(() => {
    if (!c.id) return;
    const ping = () => {
      if (document.visibilityState !== "visible") return;
      try {
        const last = Number(localStorage.getItem("wisdawn-present") ?? 0);
        if (Date.now() - last < 3.5 * 60_000) return;
        localStorage.setItem("wisdawn-present", String(Date.now()));
      } catch {}
      void sayPresent();
    };
    ping();
    const t = window.setInterval(ping, 60_000);
    document.addEventListener("visibilitychange", ping);
    return () => {
      window.clearInterval(t);
      document.removeEventListener("visibilitychange", ping);
    };
  }, [c.id]);
  return null;
}
