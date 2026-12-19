"use client";

import { useEffect } from "react";
import { useToast } from "@/components/ui/overlays";
import { islandNotice } from "@/lib/live-activity";

/**
 * Automatic updates: every new version of Wisdawn goes live as soon as it is deployed. This checks which version is
 * live every ten minutes (and when the learner comes back to the tab); when it has changed, it says so in the
 * Dynamic Island and offers a reload. Nothing reloads by itself, so no one loses what they were writing.
 */
export function UpdateNotice() {
  const { toast } = useToast();
  useEffect(() => {
    let first: string | null = null;
    let told = false;
    const check = async () => {
      if (told || document.hidden) return;
      try {
        const r = await fetch("/api/version", { cache: "no-store" });
        if (!r.ok) return;
        const { version } = (await r.json()) as { version: string };
        if (!first) first = version;
        else if (version !== first && version !== "local") {
          told = true;
          islandNotice("✨", "A new version of Wisdawn is ready");
          toast({ title: "Wisdawn has been updated", body: "Reload when you're ready to get the newest version.", tone: "info", action: { label: "Reload", run: () => window.location.reload() } });
        }
      } catch {}
    };
    const t = window.setTimeout(check, 4000);
    const i = window.setInterval(check, 10 * 60 * 1000);
    const vis = () => !document.hidden && void check();
    document.addEventListener("visibilitychange", vis);
    return () => {
      window.clearTimeout(t);
      window.clearInterval(i);
      document.removeEventListener("visibilitychange", vis);
    };
  }, [toast]);
  return null;
}
