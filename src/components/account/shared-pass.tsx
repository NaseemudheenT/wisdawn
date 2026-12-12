"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useSyncExternalStore } from "react";
import { levels } from "@/data/curriculum";
import { WisdawnPass, type PassData } from "./wisdawn-pass";

/** A Wisdawn Pass someone shared (from its QR code or link). Shows only what the link carries. */
const noop = () => () => {};
const hrefNow = () => window.location.href;

export function SharedPass() {
  const q = useSearchParams();
  const href = useSyncExternalStore(noop, hrefNow, () => "");
  const name = (q.get("n") ?? "").slice(0, 40);
  if (!name) {
    return (
      <div className="glass mx-auto max-w-md rounded-xl p-6 text-center">
        <h1 className="font-display text-h2 font-[700]">No pass here</h1>
        <p className="mt-2 text-fg-2">This link does not carry a Wisdawn Pass. Ask the owner to share it again.</p>
      </div>
    );
  }
  const code = q.get("l") ?? "Pre-A1";
  const level = levels.find((l) => l.code === code) ?? levels[0];
  const num = (k: string) => Math.max(0, Math.min(1e7, Number(q.get(k)) || 0));
  const id = (q.get("id") ?? "").replace(/[^A-Z0-9]/gi, "").slice(0, 16);
  const data: PassData = {
    name,
    handle: q.get("h")?.replace(/[^a-z0-9_.]/gi, "").slice(0, 30) || undefined,
    levelCode: level.code,
    levelName: level.name,
    since: (q.get("s") ?? "").slice(0, 30),
    streak: num("k"),
    xp: num("x"),
    lessons: num("d"),
    courses: (q.get("c") ?? "English").split(",").slice(0, 6).map((c) => c.slice(0, 16)),
    serial: id.length >= 12 ? `${id.slice(0, 2)} ${id.slice(2, 6)} ${id.slice(6, 10)} ${id.slice(10, 14)}` : id,
    link: href || "https://wisdawn.app/card",
  };
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-5 py-6 text-center">
      <WisdawnPass data={data} />
      <p className="text-fg-2">
        {name} learns with Wisdawn. Tap the pass to turn it over.
      </p>
      <Link href="/home" className="liquid-btn liquid-tint inline-flex h-11 items-center rounded-full px-5 font-bold">
        Start learning too
      </Link>
    </div>
  );
}
