"use client";

import { useEffect, useState } from "react";
import type { AvatarLook } from "./avatar";

/**
 * The picture of an avatar, drawn once by the shared 3D renderer (avatar-snapshot) and kept for this visit, so
 * the same face never has to be drawn twice. The 3D code loads only when the first avatar needs drawing, after
 * the page is ready, so pages open fast. Returns null until the picture is ready (show a placeholder meanwhile).
 */
type Variant = "portrait" | "full";
const memory = new Map<string, string>();
const pending = new Map<string, Promise<string>>();
const keyOf = (name: string, look: AvatarLook | undefined, variant: Variant) => `${variant}|${name}|${JSON.stringify(look ?? {})}`;
const STORE = "wisdawn-avatar-pics";

function fromSession(key: string): string | null {
  try {
    const all = JSON.parse(sessionStorage.getItem(STORE) ?? "{}") as Record<string, string>;
    return all[key] ?? null;
  } catch {
    return null;
  }
}
function toSession(key: string, url: string) {
  try {
    const all = JSON.parse(sessionStorage.getItem(STORE) ?? "{}") as Record<string, string>;
    const keys = Object.keys(all);
    if (keys.length > 40) delete all[keys[0]];
    all[key] = url;
    sessionStorage.setItem(STORE, JSON.stringify(all));
  } catch {
    // Storage full or blocked: the picture stays in memory for this page.
  }
}

function draw(name: string, look: AvatarLook | undefined, variant: Variant, key: string) {
  let p = pending.get(key);
  if (!p) {
    p = import("./avatar-snapshot")
      .then((m) => m.snapshot(name, look, variant))
      .then((url) => {
        memory.set(key, url);
        toSession(key, url);
        return url;
      })
      .finally(() => pending.delete(key));
    pending.set(key, p);
  }
  return p;
}

export function useAvatarPicture(name: string, look: AvatarLook | undefined, variant: Variant = "portrait") {
  const key = keyOf(name, look, variant);
  const [pic, setPic] = useState<{ key: string; url: string } | null>(null);
  useEffect(() => {
    let live = true;
    const known = memory.get(key) ?? fromSession(key);
    if (known) {
      memory.set(key, known);
      const t = window.setTimeout(() => live && setPic({ key, url: known }), 0);
      return () => {
        live = false;
        window.clearTimeout(t);
      };
    }
    const start = () =>
      draw(name, look, variant, key)
        .then((url) => live && setPic({ key, url }))
        .catch(() => {});
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    const id = w.requestIdleCallback ? w.requestIdleCallback(start, { timeout: 1200 }) : window.setTimeout(start, 200);
    return () => {
      live = false;
      if (w.cancelIdleCallback) w.cancelIdleCallback(id);
      else window.clearTimeout(id);
    };
    // look is part of key
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return pic?.key === key ? pic.url : null;
}
