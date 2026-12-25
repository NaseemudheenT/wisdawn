"use client";

import { useEffect, useRef } from "react";
import { useCloud, useIsOwner, ownerFeedback, ownerReports, ownerStats } from "@/lib/cloud";
import { useToast } from "@/components/ui/overlays";

/**
 * Keeps the owner informed while Wisdawn is open on any page: every 30 seconds it checks for new accounts, new
 * reports and new help messages, and tells the owner with a banner (and a device notification, if the owner
 * allowed notifications). Only the owner's account gets anything: the database answers these questions only for
 * the owner. Counts already seen are remembered, so nothing is announced twice.
 */
const SEEN = "wisdawn-owner-seen";
type Seen = { users: number; reports: number; feedback: number };

export function OwnerWatcher() {
  const c = useCloud();
  const owner = useIsOwner();
  const { toast } = useToast();
  const first = useRef(true);
  useEffect(() => {
    if (!owner || !c.id) return;
    let live = true;
    const read = (): Seen | null => {
      try {
        return JSON.parse(localStorage.getItem(SEEN) ?? "null") as Seen | null;
      } catch {
        return null;
      }
    };
    const check = async () => {
      try {
        const [stats, reports, feedback] = await Promise.all([ownerStats(), ownerReports().catch(() => []), ownerFeedback(100).catch(() => [])]);
        if (!live || !stats) return;
        const now: Seen = { users: stats.users, reports: reports.filter((r) => !r.handled).length, feedback: feedback.filter((f) => !f.done).length };
        const before = read();
        localStorage.setItem(SEEN, JSON.stringify(now));
        if (!before) return; // first visit: remember, announce nothing
        const news: string[] = [];
        if (now.users > before.users) news.push(`${now.users - before.users} new ${now.users - before.users === 1 ? "account" : "accounts"}`);
        if (now.reports > before.reports) news.push(`${now.reports - before.reports} new ${now.reports - before.reports === 1 ? "report" : "reports"}`);
        if (now.feedback > before.feedback) news.push(`${now.feedback - before.feedback} new ${now.feedback - before.feedback === 1 ? "message" : "messages"}`);
        if (!news.length) return;
        const body = `${news.join(", ")}. Open the Owner console to see.`;
        toast({ title: "Wisdawn owner", body, tone: now.reports > before.reports ? "warn" : "ok" });
        if ("Notification" in window && Notification.permission === "granted" && document.visibilityState !== "visible") {
          new Notification("Wisdawn owner", { body, tag: "wisdawn-owner", icon: "/icons/icon-192.png" });
        }
      } catch {
        // Offline or the cloud is busy: try again next time.
      }
    };
    const t = window.setTimeout(check, first.current ? 3000 : 0);
    first.current = false;
    const i = window.setInterval(check, 30_000);
    return () => {
      live = false;
      window.clearTimeout(t);
      window.clearInterval(i);
    };
  }, [owner, c.id, toast]);
  return null;
}
