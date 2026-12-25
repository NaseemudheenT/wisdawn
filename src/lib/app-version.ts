/**
 * Which build of Wisdawn this page is running, and helpers for automatic updates.
 * NEXT_PUBLIC_BUILD is baked in when the app is built (next.config.ts); /api/version says which build is live.
 */
export const BUILD = (process.env.NEXT_PUBLIC_BUILD || "local").slice(0, 12);
export const APP_VERSION = "1.0";

/** Pages where a sudden reload could cost work: lessons, tests, calls, meetings and live classes. */
const BUSY = [/^\/lesson/, /^\/practice-session/, /^\/placement/, /^\/live/, /^\/classes\/.+/, /^\/wistalk/, /^\/campus/, /^\/studio/, /^\/board/, /^\/setup/, /^\/welcome/];
export const isBusyPath = (path: string) => BUSY.some((r) => r.test(path));

export type LiveVersion = { version: string } | null;

export async function liveVersion(): Promise<LiveVersion> {
  try {
    const r = await fetch("/api/version", { cache: "no-store" });
    if (!r.ok) return null;
    return (await r.json()) as { version: string };
  } catch {
    return null;
  }
}

/** True when a different build than this page's is live (never for local builds). */
export function isNewer(live: LiveVersion): boolean {
  return !!live && BUILD !== "local" && live.version !== "local" && live.version.slice(0, 12) !== BUILD;
}

export const UPDATED_FLAG = "wisdawn-updated";
export const TRIED_FLAG = "wisdawn-update-tried";
