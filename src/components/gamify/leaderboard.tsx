"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { league } from "@/data/gamification";
import { Crown, PersonAvatar } from "@/components/art/objects";
import { learner } from "@/data/learner";

const periods = { weekly: 1, monthly: 4.2, all: 19 } as const;
const labels = { weekly: "Weekly", monthly: "Monthly", all: "All time" } as const;

export function Leaderboard() {
  const [p, setP] = useState<keyof typeof periods>("weekly");
  const rows = league.standings.map((r) => ({ ...r, xp: Math.round(r.xp * periods[p]) }));
  const [first, second, third] = rows;
  const podium = [
    { r: second, h: "h-24", medal: "#c9d3ff" },
    { r: first, h: "h-32", medal: "#ffcf4d" },
    { r: third, h: "h-20", medal: "#ffa36b" },
  ];
  return (
    <div className="grid gap-5">
      <div role="tablist" aria-label="Period" className="glass inline-flex w-fit gap-1 rounded-full p-1">
        {(Object.keys(periods) as (keyof typeof periods)[]).map((k) => (
          <button key={k} type="button" role="tab" aria-selected={p === k} onClick={() => setP(k)} className={cn("h-10 rounded-full px-5 text-small font-bold transition-all", p === k ? "bg-brand glow text-white" : "text-fg-2 hover:text-fg")}>
            {labels[k]}
          </button>
        ))}
      </div>

      <section aria-label="Top three" className="glass relative overflow-hidden rounded-xl px-4 pb-0 pt-8">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center_top,rgb(255_200_60/0.18),transparent_60%)]" aria-hidden />
        <ol className="relative mx-auto grid max-w-lg grid-cols-3 items-end gap-3">
          {podium.map(({ r, h, medal }) => (
            <li key={r.rank} className="flex flex-col items-center text-center">
              {r.rank === 1 ? <Crown size={40} className="mb-1 animate-float" /> : null}
              <PersonAvatar name={r.name} look={r.you ? learner.look : undefined} size={r.rank === 1 ? 76 : 60} ring={r.rank === 1} />
              <p className="mt-2 max-w-full truncate text-small font-bold">{r.name.split(" ")[0]}{r.you ? " (you)" : ""}</p>
              <p className="text-caption text-fg-2 tabular">{r.xp.toLocaleString("en-GB")} XP</p>
              <div className={cn("mt-3 grid w-full place-items-start justify-center rounded-t-lg pt-2 font-display text-h1 font-[800]", h)} style={{ background: `linear-gradient(180deg, ${medal}55, transparent)`, color: medal }}>
                {r.rank}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <ol className="glass divide-y divide-line overflow-hidden rounded-xl" start={4}>
        {rows.slice(3).map((r) => {
          const zone = r.rank <= league.promote ? "text-ok" : r.rank > league.size - league.demote ? "text-bad" : "text-fg-3";
          return (
            <li key={r.rank} aria-current={r.you ? "true" : undefined} className={cn("flex items-center gap-4 px-4 py-3", r.you && "bg-[linear-gradient(90deg,rgb(124_77_255/0.35),rgb(60_108_242/0.12))]")}>
              <span className={cn("w-7 text-center font-display text-h3 font-[700] tabular", zone)}>{r.rank}</span>
              <PersonAvatar name={r.name} look={r.you ? learner.look : undefined} size={42} ring={r.you} />
              <span className="min-w-0 flex-1 truncate font-semibold">
                {r.name}
                {r.you ? <span className="font-normal text-fg-2"> (you)</span> : null}
              </span>
              <span className="font-display font-[700] text-gold tabular">{r.xp.toLocaleString("en-GB")} XP</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
