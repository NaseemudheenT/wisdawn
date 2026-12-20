"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/overlays";
import { readLearner } from "@/lib/learner-store";
import { dueReminders, KIND_LABEL } from "@/lib/planner";
import { checkSchool } from "@/lib/school-updates";
import { ensureChatKey, onMessages } from "@/lib/chat";
import { cloud } from "@/lib/cloud";

function notify(title: string, body: string, href: string, tag: string, go: (h: string) => void) {
  if (typeof Notification !== "undefined" && Notification.permission === "granted" && document.visibilityState !== "visible") {
    const n = new Notification(title, { body, icon: "/icon.svg", tag });
    n.onclick = () => {
      window.focus();
      go(href);
    };
    return true;
  }
  return false;
}

/**
 * Campus in the background while Wisdawn is open: planner reminders (each fires once), new notices from the
 * learner's school or university website (checked every 30 minutes), and new private messages and incoming
 * calls. Shown as a notification when Wisdawn is in the background, otherwise as a message on screen.
 */
export function CampusWatcher() {
  const { toast } = useToast();
  const router = useRouter();
  useEffect(() => {
    const go = (h: string) => router.push(h);
    const tick = () => {
      for (const r of dueReminders(new Date())) {
        const title = `${KIND_LABEL[r.kind]}: ${r.title}`;
        const body = r.time ? `At ${r.time}${r.subject ? ` · ${r.subject}` : ""}` : (r.subject ?? "Today");
        if (!notify(title, body, "/campus?tab=planner", `plan-${r.id}`, go)) toast({ title, body, tone: "info", action: { label: "Open", run: () => go("/campus?tab=planner") } });
      }
    };
    const schoolTick = async () => {
      const site = readLearner()?.profile?.about?.institution?.website;
      const fresh = await checkSchool(site);
      if (!fresh.length) return;
      const name = readLearner()?.profile?.about?.institution?.name ?? "Your school";
      const title = fresh.length === 1 ? `${name}: new notice` : `${name}: ${fresh.length} new notices`;
      if (!notify(title, fresh[0].title, "/campus", "school-updates", go)) toast({ title, body: fresh[0].title, tone: "info", action: { label: "See", run: () => go("/campus") } });
    };
    tick();
    const first = window.setTimeout(() => void schoolTick(), 8000);
    const a = window.setInterval(tick, 60000);
    const b = window.setInterval(() => void schoolTick(), 30 * 60000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(a);
      window.clearInterval(b);
    };
  }, [router, toast]);

  // Messages and calls: only when signed in to the Wisdawn cloud and this device holds the chat key.
  useEffect(() => {
    let stop = () => {};
    let alive = true;
    const c = cloud();
    if (!c) return;
    void (async () => {
      const { data } = await c.auth.getUser();
      if (!data.user || !alive) return;
      if ((await ensureChatKey()) !== "ready" || !alive) return;
      const uid = data.user.id;
      stop = onMessages((m) => {
        if (m.sender === uid || m.locked) return;
        if (window.location.pathname.startsWith("/campus") && document.visibilityState === "visible" && m.kind === "text") return;
        const go = (h: string) => router.push(h);
        if (m.kind === "call" && m.call) {
          const href = `/live?room=${m.call.room}&name=${encodeURIComponent(m.call.video ? "Video call" : "Voice call")}`;
          if (!notify(m.call.video ? "Incoming video call" : "Incoming call", "Tap to answer", href, `call-${m.id}`, go)) toast({ title: m.call.video ? "Incoming video call" : "Incoming call", body: "A friend is calling you on Wisdawn.", tone: "info", action: { label: "Answer", run: () => go(href) } });
          return;
        }
        if (!notify("New message", m.text.slice(0, 80), "/campus?tab=people", `msg-${m.room}`, go)) toast({ title: "New message", body: m.text.slice(0, 80), tone: "info", action: { label: "Open", run: () => go("/campus?tab=people") } });
      });
    })();
    return () => {
      alive = false;
      stop();
    };
  }, [router, toast]);
  return null;
}
