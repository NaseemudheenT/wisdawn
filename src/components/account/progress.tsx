"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/cn";
import { skillMeta } from "@/data/curriculum";
import { learner, skillScores } from "@/data/learner";
import type { Skill } from "@/data/types";

const ranges = {
  "7D": { xp: [45, 60, 20, 75, 55, 50, 30], labels: ["Thu", "Fri", "Sat", "Sun", "Mon", "Tue", "Wed"] },
  "30D": { xp: [210, 260, 180, 310, 290], labels: ["Wk 1", "Wk 2", "Wk 3", "Wk 4", "Now"] },
  "90D": { xp: [620, 890, 1040], labels: ["Oct", "Nov", "Dec"] },
  "1Y": { xp: [0, 0, 0, 0, 0, 0, 0, 0, 0, 620, 890, 1040], labels: ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"] },
} as const;

function Ring({ value }: { value: number }) {
  const id = useId().replace(/:/g, "");
  const size = 200;
  const stroke = 16;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative grid place-items-center" role="img" aria-label={`Overall progress ${value}%`}>
      <svg width={size} height={size} className="-rotate-90 drop-shadow-[0_0_18px_rgb(54_198_255/0.45)]" aria-hidden>
        <defs>
          <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#36c6ff" />
            <stop offset="1" stopColor="#2fd08e" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--muted)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={`url(#${id}g)`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - value / 100)}
        />
      </svg>
      <div className="absolute text-center">
        <p className="font-display text-[2.75rem] font-[700] leading-none tabular">{value}%</p>
        <p className="mt-1 text-small text-fg-2">Accuracy</p>
      </div>
    </div>
  );
}

export function ProgressAnalytics() {
  const [range, setRange] = useState<keyof typeof ranges>("7D");
  const data = ranges[range];
  const max = Math.max(...data.xp, 1);
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <section aria-label="Overall progress" className="glass rounded-xl p-5 sm:p-6">
        <div role="tablist" aria-label="Time range" className="inline-flex gap-1 rounded-full bg-subtle p-1">
          {(Object.keys(ranges) as (keyof typeof ranges)[]).map((k) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={range === k}
              onClick={() => setRange(k)}
              className={cn("h-9 rounded-full px-4 text-small font-bold transition-all", range === k ? "bg-brand glow text-white" : "text-fg-2 hover:text-fg")}
            >
              {k}
            </button>
          ))}
        </div>
        <div className="mt-6 grid place-items-center">
          <Ring value={learner.accuracy} />
        </div>
        <ol className="mt-8 flex h-36 items-end gap-2" aria-label={`XP per period, ${range}`}>
          {data.xp.map((v, i) => (
            <li key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
              <span className="text-[10px] font-bold text-fg-3 tabular">{v || ""}</span>
              <span
                className="w-full max-w-7 rounded-full bg-[linear-gradient(180deg,#9d7bff,#4c6bff)] shadow-[0_0_14px_rgb(120_100_255/0.45)]"
                style={{ height: `${Math.max(4, (v / max) * 100)}%`, opacity: v ? 1 : 0.25 }}
              />
              <span className="text-caption text-fg-3">{data.labels[i]}</span>
            </li>
          ))}
        </ol>
      </section>
      <section aria-labelledby="skills-h" className="glass rounded-xl p-5 sm:p-6">
        <h2 id="skills-h" className="font-display text-h3 font-[700]">
          Skills
        </h2>
        <p className="text-small text-fg-2">Each skill is scored on its own, within your current level.</p>
        <dl className="mt-5 grid gap-4">
          {(Object.keys(skillScores) as Skill[]).map((s) => (
            <div key={s} className="grid grid-cols-[7.5rem_1fr_2.5rem] items-center gap-3">
              <dt className="text-small font-semibold">{skillMeta[s].label}</dt>
              <dd className="h-2.5 overflow-hidden rounded-full bg-muted">
                <span className="block h-full rounded-full" style={{ width: `${skillScores[s].score}%`, background: skillMeta[s].color, boxShadow: `0 0 12px ${skillMeta[s].color}` }} />
              </dd>
              <dd className="text-right text-small font-bold tabular">{skillScores[s].score}%</dd>
            </div>
          ))}
        </dl>
        <p className="mt-5 text-caption text-fg-3">Your level only moves up through level assessments, never through XP alone.</p>
      </section>
    </div>
  );
}
