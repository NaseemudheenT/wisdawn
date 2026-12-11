"use client";

import { useSyncExternalStore, type ReactNode } from "react";

/** Renders only in the browser: tools that depend on today's date or this device's data. */
export function ClientOnly({ children }: { children: ReactNode }) {
  const ok = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  return ok ? <>{children}</> : <div className="mx-auto h-80 max-w-2xl animate-pulse rounded-3xl bg-subtle" aria-busy="true" />;
}
