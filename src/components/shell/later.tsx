"use client";

import { useEffect, useState, type ReactNode } from "react";

/**
 * Mounts its children only once the page is ready and the browser is idle (or after `ms` at most), so helpers
 * that aren't needed for the first screen (Wis, ambient sound, background watchers, notices) never slow the page
 * down while it opens.
 */
export function Later({ children, ms = 2500 }: { children: ReactNode; ms?: number }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    let done = false;
    const go = () => {
      if (!done) {
        done = true;
        setOn(true);
      }
    };
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    const t = window.setTimeout(go, ms);
    const id = w.requestIdleCallback ? w.requestIdleCallback(go, { timeout: ms }) : 0;
    return () => {
      done = true;
      window.clearTimeout(t);
      if (id && "cancelIdleCallback" in window) (window as Window & { cancelIdleCallback: (n: number) => void }).cancelIdleCallback(id);
    };
  }, [ms]);
  return on ? <>{children}</> : null;
}
