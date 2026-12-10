"use client";

import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { stories } from "@/data/library";
import { Scene, sceneFor } from "@/components/art/scenes";

const tabs = [
  { id: "popular", label: "Popular" },
  { id: "beginner", label: "Beginner" },
  { id: "intermediate", label: "Intermediate" },
  { id: "advanced", label: "Advanced" },
] as const;

function band(level: string) {
  if (level.startsWith("Pre") || level.startsWith("A")) return "beginner";
  if (level.startsWith("B")) return "intermediate";
  return "advanced";
}

export function StoryShelf() {
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>("popular");
  const list = tab === "popular" ? stories : stories.filter((s) => band(s.level) === tab);
  return (
    <>
      <div role="tablist" aria-label="Filter stories" className="glass mb-6 inline-flex flex-wrap gap-1 rounded-full p-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={cn("h-10 rounded-full px-4 text-small font-bold transition-all", tab === t.id ? "bg-brand glow text-white" : "text-fg-2 hover:text-fg")}
          >
            {t.label}
          </button>
        ))}
      </div>
      <ul role="tabpanel" className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {list.map((s) => (
          <li key={s.id}>
            <Link href={`/stories/${s.id}`} data-tilt="7" className="glass group block overflow-hidden rounded-lg transition-transform hover:-translate-y-0.5">
              <div className="relative aspect-[4/3] overflow-hidden">
                <Scene kind={sceneFor(s.id)} className="transition-transform duration-500 group-hover:scale-105" />
                <span className="absolute left-3 top-3 rounded-full bg-[rgb(8_8_30/0.65)] px-2.5 py-1 text-caption font-bold text-white backdrop-blur">{s.level}</span>
              </div>
              <div className="p-4">
                <h2 className="font-display text-body font-[600] sm:text-h3">{s.title}</h2>
                <p className="text-caption text-fg-3">
                  {s.minutes} min, {s.words} words
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
