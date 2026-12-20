"use client";

/**
 * Notifications while Wisdawn is closed (web push). The device subscribes with the site's public push key
 * (NEXT_PUBLIC_VAPID_PUBLIC_KEY) and the subscription is saved to the learner's own cloud account. Messages and
 * calls then reach the device through its own push service, with no message text in them.
 */
import { cloud } from "./cloud";

export const PUSH_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";
export const pushSupported = () => typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

const b64ToBytes = (s: string) => {
  const p = (s + "=".repeat((4 - (s.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(p), (c) => c.charCodeAt(0));
};

export async function registerWorker() {
  if (!("serviceWorker" in navigator)) return null;
  return navigator.serviceWorker.register("/sw.js", { scope: "/" });
}

export async function pushState(): Promise<"unsupported" | "not-set-up" | "off" | "on" | "blocked"> {
  if (!pushSupported()) return "unsupported";
  if (!PUSH_KEY) return "not-set-up";
  if (Notification.permission === "denied") return "blocked";
  const reg = await navigator.serviceWorker.getRegistration("/");
  const sub = await reg?.pushManager.getSubscription();
  return sub ? "on" : "off";
}

export async function enablePush() {
  const c = cloud();
  if (!c) throw new Error("Notifications while Wisdawn is closed need the Wisdawn cloud.");
  const { data } = await c.auth.getUser();
  if (!data.user) throw new Error("Sign in to your Wisdawn account first.");
  if ((await Notification.requestPermission()) !== "granted") throw new Error("Notifications are blocked for Wisdawn in this browser's settings.");
  const reg = (await registerWorker())!;
  await navigator.serviceWorker.ready;
  const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(PUSH_KEY) }));
  const j = sub.toJSON() as { endpoint: string; keys: { p256dh: string; auth: string } };
  const { error } = await c.from("push_subscriptions").upsert({ endpoint: j.endpoint, user_id: data.user.id, p256dh: j.keys.p256dh, auth: j.keys.auth });
  if (error) throw new Error(/push_subscriptions/.test(error.message) ? "Notifications are being switched on for Wisdawn. Try again soon." : error.message);
}

export async function disablePush() {
  const reg = await navigator.serviceWorker.getRegistration("/");
  const sub = await reg?.pushManager.getSubscription();
  if (!sub) return;
  await cloud()?.from("push_subscriptions").delete().eq("endpoint", sub.endpoint);
  await sub.unsubscribe();
}

/** Asks the server to wake the other people in a chat room (no message text is sent). */
export async function notifyRoom(room: string, kind: "message" | "call") {
  try {
    const c = cloud();
    const { data } = (await c?.auth.getSession()) ?? { data: { session: null } };
    const token = data.session?.access_token;
    if (!token) return;
    await fetch("/api/push/notify", { method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${token}` }, body: JSON.stringify({ room, kind }), keepalive: true });
  } catch {}
}
