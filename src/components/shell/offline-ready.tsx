"use client";

import { useEffect } from "react";
import { useToast } from "@/components/ui/overlays";

/**
 * Makes Wisdawn work with no internet: registers the service worker (it keeps the pages you open, the app's code
 * and pictures on this device) and says so when the connection drops or comes back.
 */
export function OfflineReady() {
  const { toast } = useToast();
  useEffect(() => {
    const local = location.hostname === "localhost" || location.hostname === "127.0.0.1";
    if (!("serviceWorker" in navigator) || (local && localStorage.getItem("wisdawn-sw-test") !== "1")) return;
    const t = window.setTimeout(() => void navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {}), 3000);
    const off = () => toast({ title: "You're offline", body: "Wisdawn keeps working: your lessons and pages you've opened still run.", tone: "info" });
    const on = () => toast({ title: "Back online", body: "Everything is syncing again.", tone: "ok" });
    window.addEventListener("offline", off);
    window.addEventListener("online", on);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("offline", off);
      window.removeEventListener("online", on);
    };
  }, [toast]);
  return null;
}
