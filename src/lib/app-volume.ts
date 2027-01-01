/**
 * Wisdawn's own volume, 0 to 1, for everything the app plays: learning sounds, read-aloud voices, music, films and
 * videos. A web page can't change the computer's system volume, so this is the app's part of it. Wis changes it
 * when asked ("turn the volume down", "mute", "volume 40").
 */
export const VOLUME_KEY = "wisdawn-volume";
const LAST_KEY = "wisdawn-volume-before-mute";
const listeners = new Set<() => void>();

export function appVolume(): number {
  try {
    const v = Number(localStorage.getItem(VOLUME_KEY));
    return localStorage.getItem(VOLUME_KEY) === null || !Number.isFinite(v) ? 1 : Math.min(1, Math.max(0, v));
  } catch {
    return 1;
  }
}

/** Sets the app's volume and applies it to every video and sound on the page now. */
export function setAppVolume(v: number) {
  const next = Math.round(Math.min(1, Math.max(0, v)) * 100) / 100;
  try {
    if (next > 0) localStorage.removeItem(LAST_KEY);
    localStorage.setItem(VOLUME_KEY, String(next));
  } catch {}
  applyToMedia(next);
  listeners.forEach((f) => f());
  window.dispatchEvent(new CustomEvent("wisdawn:volume", { detail: { volume: next } }));
  return next;
}

export function muteApp() {
  const now = appVolume();
  try {
    if (now > 0) localStorage.setItem(LAST_KEY, String(now));
  } catch {}
  return setAppVolume(0);
}

export function unmuteApp() {
  let back = 0.8;
  try {
    back = Number(localStorage.getItem(LAST_KEY)) || 0.8;
  } catch {}
  return setAppVolume(back);
}

/** Videos and audio elements already on the page follow the new volume. */
export function applyToMedia(v = appVolume()) {
  document.querySelectorAll<HTMLMediaElement>("video, audio").forEach((m) => {
    if (m.dataset.wdBase === undefined) m.dataset.wdBase = String(m.volume || 1);
    m.volume = Math.min(1, Number(m.dataset.wdBase) * v);
    m.muted = v === 0;
  });
}

export function onAppVolume(f: () => void) {
  listeners.add(f);
  return () => listeners.delete(f);
}

/** Reads "turn the volume down", "louder", "mute", "volume 40 percent" and the like. */
export function volumeCommand(t: string): { kind: "up" | "down" | "mute" | "unmute" | "set"; value?: number } | null {
  const s = t.toLowerCase();
  if (!/\b(volume|sound|audio|loud|louder|quiet|quieter|softer|mute|unmute|silence|silent)\b/.test(s)) return null;
  if (/\b(unmute|sound (back )?on|turn (the )?sound (back )?on|restore (the )?(sound|volume))\b/.test(s)) return { kind: "unmute" };
  if (/\b(mute|silence|silent|sound off|turn (the )?sound off|no sound)\b/.test(s)) return { kind: "mute" };
  const n = /\b(\d{1,3})\s*(%|percent)?/.exec(s);
  if (n && /\b(volume|sound)\b/.test(s) && /\b(set|to|at|make|put|volume \d)/.test(s)) return { kind: "set", value: Math.min(100, Number(n[1])) / 100 };
  if (/\b(max(imum)?|full)\b/.test(s) && /\b(volume|sound)\b/.test(s)) return { kind: "set", value: 1 };
  if (/\b(down|lower|reduce|decrease|less|quieter|softer|turn (it )?down|too loud)\b/.test(s)) return { kind: "down" };
  if (/\b(up|raise|increase|more|louder|turn (it )?up|can'?t hear|too (quiet|low))\b/.test(s)) return { kind: "up" };
  return null;
}
