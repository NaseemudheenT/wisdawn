"use client";

import { useT } from "@/lib/i18n";
import type { ExtraKey, MessageKey } from "@/data/i18n";

/** A piece of interface text in the learner's Wisdawn app language (for server-rendered pages). */
export function T({ k }: { k: MessageKey | ExtraKey }) {
  const t = useT();
  return <>{t(k)}</>;
}
