"use client";

import { useState } from "react";
import { Check, Feather } from "lucide-react";
import { cn } from "@/lib/cn";
import { dailyMissions, monthlyMissions, weeklyMissions, type Mission } from "@/data/gamification";
import { ProgressBar } from "@/components/ui/primitives";
import { Chest } from "@/components/art/objects";

const sets = { daily: dailyMissions, weekly: weeklyMissions, monthly: monthlyMissions };
const resets = { daily: "Resets at midnight", weekly: "Ends Sunday", monthly: "Ends 31 December" };

function Row({ m }: { m: Mission }) {
  const done = m.progress >= m.target;
  return (
    <li className="flex items-center gap-4 px-4 py-4 sm:px-5">
      <span className={cn("grid size-9 shrink-0 place-items-center rounded-full", done ? "bg-ok-strong text-[#04231a] shadow-[0_0_16px_rgb(47_208_142/0.6)]" : "border-2 border-line-strong")}>
        {done ? <Check className="size-5" strokeWidth={3} aria-label="Complete" /> : null}
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{m.title}</p>
        <div className="mt-1.5 flex items-center gap-3">
          <ProgressBar value={m.progress} max={m.target} size="sm" tone={done ? "ok" : "hl"} label={m.title} />
          <span className="shrink-0 text-caption text-fg-2 tabular">
            {m.progress}/{m.target}
            {m.unit ? ` ${m.unit}` : ""}
          </span>
        </div>
      </div>
      <span className="bg-gold inline-flex h-7 shrink-0 items-center gap-1 rounded-full px-2.5 text-caption font-bold tabular">
        <Feather className="size-3.5" aria-hidden /> {m.reward}
      </span>
    </li>
  );
}

export function MissionBoard() {
  const [tab, setTab] = useState<keyof typeof sets>("daily");
  const list = sets[tab];
  return (
    <div className="grid gap-5">
      <div role="tablist" aria-label="Mission period" className="glass inline-flex w-fit gap-1 rounded-full p-1">
        {(Object.keys(sets) as (keyof typeof sets)[]).map((k) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={tab === k}
            onClick={() => setTab(k)}
            className={cn("h-10 rounded-full px-5 text-small font-bold capitalize transition-all", tab === k ? "bg-brand glow text-white" : "text-fg-2 hover:text-fg")}
          >
            {k}
          </button>
        ))}
      </div>

      <div className="relative overflow-hidden rounded-xl border border-line-strong p-6 [background:linear-gradient(120deg,#6a3df0_0%,#8a3fd8_45%,#3c6cf2_100%)] glow sm:p-8">
        <div className="relative z-10 max-w-[60%]">
          <p className="font-display text-h2 font-[700] leading-tight text-white">Complete {tab} missions and earn rewards</p>
          <p className="mt-1 text-small text-white/85">
            {list.filter((m) => m.progress >= m.target).length} of {list.length} done. {resets[tab]}.
          </p>
        </div>
        <Chest size={150} className="absolute -bottom-2 right-2 animate-float sm:right-8" />
      </div>

      <ul role="tabpanel" className="glass divide-y divide-line overflow-hidden rounded-lg">
        {list.map((m) => (
          <Row key={m.id} m={m} />
        ))}
      </ul>
    </div>
  );
}
