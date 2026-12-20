"use client";

import { useEffect } from "react";
import { reminderDue } from "@/lib/reminders";
import { focusAllows } from "@/lib/focus-modes";
import { readLearner } from "@/lib/learner-store";
import { dailyXpGoal, today } from "@/lib/progress";
import { useToast } from "@/components/ui/overlays";

/** Checks once a minute whether today's reminder is due, and shows it. */
export function ReminderWatcher() {
  const { toast } = useToast();
  useEffect(() => {
    const check = () => {
      const s = readLearner();
      if (!s?.profile) return;
      const met = today(s).xp >= dailyXpGoal(s.profile);
      if (!reminderDue(new Date(), met) || !focusAllows("reminders")) return;
      const title = `Time for English, ${s.profile.name}`;
      const body = "A five-minute lesson keeps your streak alive.";
      if (typeof Notification !== "undefined" && Notification.permission === "granted") {
        const n = new Notification(title, { body, icon: "/icon.svg", tag: "wisdawn-daily" });
        n.onclick = () => {
          window.focus();
          window.location.assign("/learn");
        };
      } else toast({ title, body, tone: "info" });
    };
    check();
    const id = window.setInterval(check, 60000);
    return () => window.clearInterval(id);
  }, [toast]);
  return null;
}
