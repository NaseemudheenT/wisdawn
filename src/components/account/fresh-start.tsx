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
      // Only data from before the launch counts: a finished profile, a named account or a cloud session. A new
      // visitor who is in the middle of setup (a temporary "Learner" account, nothing finished) is never touched.
      const profile = (() => {
        try {
          return Boolean(JSON.parse(localStorage.getItem("wisdawn-learner") ?? "null")?.profile);
        } catch {
          return false;
        }
      })();
      const named = (() => {
        try {
          const list = JSON.parse(localStorage.getItem("wisdawn-accounts") ?? "[]") as { name?: string }[];
          return list.some((a) => a.name && !/^learner$/i.test(a.name.trim()));
        } catch {
          return false;
        }
      })();
      had = profile || named || keys.some((k) => k.startsWith("sb-"));
      if (had) {
        for (const k of keys) localStorage.removeItem(k);
        sessionStorage.clear();
      }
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
