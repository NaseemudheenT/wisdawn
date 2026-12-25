"use client";

import { useState, useSyncExternalStore } from "react";
import { X } from "lucide-react";
import { festivalOn } from "@/data/festivals";
import { FestivalArt } from "./festival-art";
import { cn } from "@/lib/cn";

const TONES = {
  gold: "from-[#3b2a07] via-[#8a5a0b] to-[#e8a92a]",
  rose: "from-[#3d0f3a] via-[#5b3cc4] to-[#ffb35c]",
  green: "from-[#062b22] via-[#0f6b4f] to-[#2fbf8a]",
  blue: "from-[#0a1450] via-[#2234b8] to-[#4ab3ff]",
  violet: "from-[#1d0b46] via-[#5b2bbf] to-[#a98bff]",
};

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
};

/** On festival days the learner is greeted with a wish of its own, once per day until closed. */
export function FestivalCard({ name, birthDate, country }: { name: string; birthDate?: string; country?: string }) {
  const day = useSyncExternalStore(
    () => () => {},
    today,
    () => "",
  );
  const [closed, setClosed] = useState(false);
  if (!day) return null;
  const f = festivalOn(new Date(), birthDate, name, country);
  if (!f) return null;
  const key = `wisdawn-fest-${f.key}-${day}`;
  let dismissed = false;
  try {
    dismissed = localStorage.getItem(key) === "1";
  } catch {}
  if (closed || dismissed) return null;
  return (
    <section aria-label={f.title} className={cn("relative min-h-[190px] overflow-hidden rounded-xl bg-gradient-to-br p-6 text-white shadow-[0_20px_50px_-24px_rgb(0_0_0/0.7)] sm:p-7", TONES[f.tone])}>
      <FestivalArt kind={f.art} className="pointer-events-none absolute inset-y-0 right-0 h-full w-[78%] sm:w-[62%]" />
      <span className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/35 via-black/10 to-transparent" aria-hidden />
      <button
        type="button"
        onClick={() => {
          setClosed(true);
          try {
            localStorage.setItem(key, "1");
          } catch {}
        }}
        className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-white/15 hover:bg-white/25"
        aria-label="Close"
      >
        <X className="size-4" aria-hidden />
      </button>
      <p className="relative max-w-[60%] font-display text-h2 font-[700] drop-shadow-sm">{f.title}</p>
      {f.native ? <p className="relative mt-0.5 text-lead font-bold text-white/90" lang="und">{f.native}</p> : null}
      <p className="relative mt-1 max-w-[min(60ch,62%)] text-lead font-semibold text-white/90">
        {name}, {f.wish.charAt(0).toLowerCase() + f.wish.slice(1)}
      </p>
      <p className="relative mt-3 text-small font-bold text-white/75">With love, the Wisdawn team</p>
    </section>
  );
}
