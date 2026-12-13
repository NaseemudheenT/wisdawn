"use client";

/**
 * Asking for device permissions the right way: Wisdawn explains what it needs and why in its own
 * sheet first, and only asks the browser when the learner taps Allow. Nothing pops up by surprise.
 *
 * - Notifications: a daily reminder when today's goal is not met.
 * - Microphone: speaking and pronunciation practice (only while the mic button is on).
 * - Face ID: handled by the device's own secure sensor; Wisdawn never sees the camera.
 */
export type PermissionKind = "notifications" | "microphone";
export type PermissionStatus = "granted" | "denied" | "prompt" | "unsupported";

export async function permissionStatus(kind: PermissionKind): Promise<PermissionStatus> {
  if (typeof window === "undefined") return "unsupported";
  if (kind === "notifications") {
    if (typeof Notification === "undefined") return "unsupported";
    return Notification.permission === "default" ? "prompt" : Notification.permission;
  }
  if (!navigator.mediaDevices?.getUserMedia) return "unsupported";
  try {
    const p = await navigator.permissions?.query({ name: "microphone" as PermissionName });
    if (p) return p.state as PermissionStatus;
  } catch {}
  return localStorage.getItem("wisdawn-mic-ok") === "1" ? "granted" : "prompt";
}

/** The real browser request, made only after the learner taps Allow in Wisdawn's sheet. */
export async function requestPermission(kind: PermissionKind): Promise<boolean> {
  if (kind === "notifications") {
    if (typeof Notification === "undefined") return false;
    return (await Notification.requestPermission()) === "granted";
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach((t) => t.stop());
    localStorage.setItem("wisdawn-mic-ok", "1");
    return true;
  } catch {
    return false;
  }
}

type Pending = { kind: PermissionKind; resolve: (ok: boolean) => void };
let pending: Pending | null = null;
const subs = new Set<() => void>();
export const permissionRequest = () => pending;
export function subscribePermission(fn: () => void) {
  subs.add(fn);
  return () => {
    subs.delete(fn);
  };
}
function set(p: Pending | null) {
  pending = p;
  subs.forEach((f) => f());
}

/** Called by the sheet when the learner answers. */
export async function answerPermission(allow: boolean) {
  const p = pending;
  if (!p) return;
  set(null);
  p.resolve(allow ? await requestPermission(p.kind) : false);
}

/**
 * Explain first, then ask. Resolves true when the permission is (or becomes) granted.
 * If the learner blocked it before, the sheet shows how to turn it back on in the browser.
 */
export async function explainThenAsk(kind: PermissionKind): Promise<boolean> {
  const st = await permissionStatus(kind);
  if (st === "granted") return true;
  if (st === "unsupported") return false;
  return new Promise<boolean>((resolve) => {
    pending?.resolve(false);
    set({ kind, resolve });
  });
}
