/**
 * Someone scanned a Wisdawn account card on a device that isn't signed in yet. Wisdawn remembers who (their
 * Wisdawn ID and first name, for a week) so that once this person signs in or finishes setup, it can offer to
 * connect them straight away. Kept only on this device.
 */
const KEY = "wisdawn-pending-connect";
const WEEK = 7 * 24 * 60 * 60 * 1000;

export type PendingConnect = { handle: string; name: string; at: number };

export function savePendingConnect(handle: string, name: string) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ handle: handle.toLowerCase(), name: name.slice(0, 40), at: Date.now() }));
  } catch {}
}

export function readPendingConnect(): PendingConnect | null {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) ?? "null") as PendingConnect | null;
    if (!p?.handle || Date.now() - p.at > WEEK) return null;
    return p;
  } catch {
    return null;
  }
}

export function clearPendingConnect() {
  try {
    localStorage.removeItem(KEY);
  } catch {}
}

/** The link inside every account card's scan code: a public page that works on any device. */
export function connectLink(origin: string, name: string, handle: string, extra: Record<string, string> = {}) {
  return `${origin}/connect?${new URLSearchParams({ n: name, h: handle, ...extra }).toString()}`;
}
