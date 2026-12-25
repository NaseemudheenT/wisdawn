"use client";

import { useEffect } from "react";
import { useToast } from "@/components/ui/overlays";
import { islandNotice } from "@/lib/live-activity";
import { BUILD, TRIED_FLAG, UPDATED_FLAG, isBusyPath, isNewer, liveVersion } from "@/lib/app-version";

/**
 * Automatic updates, done lightly. Every few minutes (and when the learner comes back) Wisdawn asks which version
 * is live. When a newer one is ready it moves over by itself at a safe moment:
 * - the next time the learner opens another page (the page loads fresh, already on the new version), or
 * - when they come back after being away for a minute, unless they are in a lesson, a test, a call or a meeting.
 * Nothing reloads while someone is typing or learning. Afterwards a small note says Wisdawn is up to date.
 */
export function UpdateNotice() {
  const { toast } = useToast();
  useEffect(() => {
    if (BUILD === "local") return;
    let ready: string | null = null;
    let hiddenAt = 0;

    // Say so once after an update has been applied.
    try {
      const done = sessionStorage.getItem(UPDATED_FLAG);
      if (done) {
        sessionStorage.removeItem(UPDATED_FLAG);
        window.setTimeout(() => toast({ title: "Wisdawn is up to date", body: "You're on the newest version.", tone: "ok" }), 1200);
      }
    } catch {}

    const apply = (to: string, href?: string) => {
      try {
        if (sessionStorage.getItem(TRIED_FLAG) === to) return false; // never loop on the same version
        sessionStorage.setItem(TRIED_FLAG, to);
        sessionStorage.setItem(UPDATED_FLAG, "1");
      } catch {}
      if (href) window.location.assign(href);
      else window.location.reload();
      return true;
    };

    const typing = () => {
      const el = document.activeElement as HTMLElement | null;
      if (!el) return false;
      if (el.isContentEditable) return true;
      return (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) && el.value.length > 0;
    };

    const check = async () => {
      if (ready || document.hidden) return;
      const live = await liveVersion();
      if (!isNewer(live)) return;
      ready = live!.version;
      void navigator.serviceWorker?.getRegistration().then((r) => r?.update()).catch(() => {});
      islandNotice("✨", "Wisdawn update ready");
      toast({
        title: "A new version of Wisdawn is ready",
        body: "It switches over by itself when you open your next page.",
        tone: "info",
        action: { label: "Update now", run: () => apply(ready!) },
      });
    };

    // Opening another page while an update is waiting loads it fresh, on the new version.
    const onClick = (e: MouseEvent) => {
      if (!ready || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname || url.pathname.startsWith("/api/")) return;
      e.preventDefault();
      e.stopPropagation();
      if (!apply(ready, url.pathname + url.search + url.hash)) window.location.assign(url.href);
    };

    const onVisible = () => {
      if (document.hidden) {
        hiddenAt = Date.now();
        return;
      }
      if (ready && hiddenAt && Date.now() - hiddenAt > 60_000 && !isBusyPath(location.pathname) && !typing()) {
        apply(ready);
        return;
      }
      void check();
    };

    const t = window.setTimeout(check, 5000);
    const i = window.setInterval(check, 5 * 60 * 1000);
    document.addEventListener("click", onClick, true);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("online", check);
    return () => {
      window.clearTimeout(t);
      window.clearInterval(i);
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("online", check);
    };
  }, [toast]);
  return null;
}
