"use client";

import { useEffect } from "react";
import { cloud, cloudConfigured } from "@/lib/cloud";

/**
 * The launch fresh start (25 Dec 2026, the founder's decision): every account was deleted from Wisdawn's cloud
 * for the official launch, so every device clears the accounts and progress it kept from before and opens at
 * setup, exactly like a new visitor. It runs once per device; afterwards nothing is touched again.
 */
const EPOCH = "launch-2026-12-25";
const KEY = "wisdawn-epoch";

export function FreshStart() {
  useEffect(() => {
    let had = false;
    try {
      if (localStorage.getItem(KEY) === EPOCH) return;
      const keys = Object.keys(localStorage).filter((k) => k.startsWith("wisdawn") || k.startsWith("sb-"));
      had = keys.some((k) => k === "wisdawn-learner" || k === "wisdawn-accounts" || k.startsWith("sb-"));
      for (const k of keys) localStorage.removeItem(k);
      sessionStorage.clear();
      localStorage.setItem(KEY, EPOCH);
    } catch {
      return;
    }
    if (!had) return; // a new visitor: nothing to clear
    void (async () => {
      try {
        if (cloudConfigured) await cloud()?.auth.signOut({ scope: "local" });
      } catch {}
      window.location.replace("/");
    })();
  }, []);
  return null;
}
