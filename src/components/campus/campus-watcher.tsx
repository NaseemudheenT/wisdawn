"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/overlays";
import { readLearner } from "@/lib/learner-store";
import { dueReminders, KIND_LABEL } from "@/lib/planner";
import { checkSchool } from "@/lib/school-updates";
import { ensureChatKey, onMessages } from "@/lib/chat";
import { noteInBackground } from "@/lib/chat-recent";
import { cloud } from "@/lib/cloud";
import { activeFocus, focusAllows, focusMode, untilLabel } from "@/lib/focus-modes";
import { clearActivity, setActivity } from "@/lib/live-activity";
import { dayKeyOf, itemsOn, planner } from "@/lib/planner";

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
      // The Dynamic Island: the Focus that's on, and the next class, exam or meeting within the hour.
      const f = activeFocus();
      if (f) setActivity({ id: "focus-mode", icon: f.id === "sleep" || f.id === "dnd" ? "🌙" : f.id === "personal" ? "👤" : "📖", title: f.name, detail: untilLabel(focusMode.get().until), href: undefined, priority: 1 });
      else clearActivity("focus-mode");
      const now = new Date();
      const mins = now.getHours() * 60 + now.getMinutes();
      const soon = itemsOn(planner.get(), dayKeyOf(now)).find((x) => {
        if (!x.time || x.done) return false;
        const [h, m] = x.time.split(":").map(Number);
        const d = h * 60 + m - mins;
        return d >= -5 && d <= 60;
      });
      if (soon) {
        const [h, m] = soon.time!.split(":").map(Number);
        const d = h * 60 + m - mins;
        setActivity({ id: "plan-next", icon: soon.kind === "meeting" ? "📹" : "📅", title: soon.title, detail: d <= 0 ? "Now" : `In ${d} min${soon.subject ? ` · ${soon.subject}` : ""}`, progress: Math.max(0, Math.min(1, 1 - d / 60)), href: soon.kind === "meeting" && soon.room ? `/live?room=${soon.room}&host=1&name=${encodeURIComponent(soon.title)}` : "/campus?tab=planner", priority: 2 });
      } else clearActivity("plan-next");
      // Held back during a Focus that doesn't allow reminders; they arrive when it ends (within the hour).
      if (!focusAllows("reminders")) return;
      for (const r of dueReminders(new Date())) {
        const title = `${KIND_LABEL[r.kind]}: ${r.title}`;
        const body = r.time ? `At ${r.time}${r.subject ? ` · ${r.subject}` : ""}` : (r.subject ?? "Today");
        if (!notify(title, body, "/campus?tab=planner", `plan-${r.id}`, go)) toast({ title, body, tone: "info", action: { label: "Open", run: () => go("/campus?tab=planner") } });
      }
    };
    const schoolTick = async () => {
      const site = readLearner()?.profile?.about?.institution?.website;
      const fresh = await checkSchool(site);
      if (!fresh.length || !focusAllows("notices")) return;
      const name = readLearner()?.profile?.about?.institution?.name ?? "Your school";
      const title = fresh.length === 1 ? `${name}: new notice` : `${name}: ${fresh.length} new notices`;
      if (!notify(title, fresh[0].title, "/campus", "school-updates", go)) toast({ title, body: fresh[0].title, tone: "info", action: { label: "See", run: () => go("/campus") } });
    };
    tick();
    const first = window.setTimeout(() => void schoolTick(), 8000);
    const a = window.setInterval(tick, 30000);
    const onMode = () => tick();
    window.addEventListener("wisdawn:focus-mode", onMode);
    const b = window.setInterval(() => void schoolTick(), 30 * 60000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(a);
      window.clearInterval(b);
      window.removeEventListener("wisdawn:focus-mode", onMode);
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
        noteInBackground(m, uid);
        if (m.sender === uid || m.locked || m.react) return;
        if ((window.location.pathname.startsWith("/campus") || window.location.pathname.startsWith("/wistalk")) && document.visibilityState === "visible" && m.kind === "text") return;
        const go = (h: string) => router.push(h);
        if (m.kind === "meeting" && m.call) {
          if (!focusAllows("calls")) return;
          const name = m.text || "WisMeeting";
          const href = `/live?room=${m.call.room}&name=${encodeURIComponent(name)}`;
          setActivity({ id: "call-in", icon: "📹", title: "WisMeeting invite", detail: `${name} · Tap to join`, href, priority: 3 });
          window.setTimeout(() => clearActivity("call-in"), 60000);
          if (!notify("WisMeeting invite", `${name}. Tap to join.`, href, `meet-${m.id}`, go)) toast({ title: "WisMeeting invite", body: `A friend invited you to "${name}".`, tone: "info", action: { label: "Join", run: () => go(href) } });
          return;
        }
        if (m.kind === "call" && m.call) {
          if (!focusAllows("calls")) return;
          const href = `/live?room=${m.call.room}&name=${encodeURIComponent(m.call.video ? "Video call" : "Voice call")}`;
          setActivity({ id: "call-in", icon: m.call.video ? "📹" : "📞", title: m.call.video ? "Incoming video call" : "Incoming call", detail: "Tap to answer", href, priority: 3 });
          window.setTimeout(() => clearActivity("call-in"), 45000);
          if (!notify(m.call.video ? "Incoming video call" : "Incoming call", "Tap to answer", href, `call-${m.id}`, go)) toast({ title: m.call.video ? "Incoming video call" : "Incoming call", body: "A friend is calling you on Wisdawn.", tone: "info", action: { label: "Answer", run: () => go(href) } });
          return;
        }
        if (!focusAllows("messages")) return;
        if (!notify("New message", m.text.slice(0, 80), "/wistalk", `msg-${m.room}`, go)) toast({ title: "New message", body: m.text.slice(0, 80), tone: "info", action: { label: "Open", run: () => go("/wistalk") } });
      });
    })();
    return () => {
      alive = false;
      stop();
    };
  }, [router, toast]);
  return null;
}
