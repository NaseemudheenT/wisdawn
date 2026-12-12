"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { ChessGame } from "./chess-game";
import { LESSONS, PUZZLES } from "@/data/chess";

export function ChessHome() {
  const [tab, setTab] = useState<"play" | "puzzles" | "learn">("learn");
  const [p, setP] = useState(0);
  const [openLesson, setOpenLesson] = useState<string | null>(null);
  const [done, setDone] = useState<string[]>(() => {
    try {
      return JSON.parse(
        localStorage.getItem("wisdawn-chess-lessons") ?? "[]",
      ) as string[];
    } catch {
      return [];
    }
  });
  const markRead = (id: string) => {
    const next = Array.from(new Set([...done, id]));
    setDone(next);
    try {
      localStorage.setItem("wisdawn-chess-lessons", JSON.stringify(next));
    } catch {}
  };
  const [solved, setSolved] = useState<number[]>(() => {
    try {
      return JSON.parse(
        localStorage.getItem("wisdawn-chess-solved") ?? "[]",
      ) as number[];
    } catch {
      return [];
    }
  });
  const markSolved = (i: number) => {
    const next = Array.from(new Set([...solved, i]));
    setSolved(next);
    try {
      localStorage.setItem("wisdawn-chess-solved", JSON.stringify(next));
    } catch {}
  };
  return (
    <div className="grid gap-6">
      <div
        role="tablist"
        aria-label="Chess"
        className="glass inline-flex w-fit gap-1 rounded-2xl p-1"
      >
        {(
          [
            ["learn", "Learn chess"],
            ["play", "Play"],
            ["puzzles", "Puzzles"],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={tab === k}
            onClick={() => setTab(k)}
            className={cn(
              "h-10 rounded-xl px-4 font-bold",
              tab === k ? "bg-brand text-white" : "text-fg-2",
            )}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === "play" ? <ChessGame /> : null}
      {tab === "puzzles" ? (
        <div className="grid gap-4">
          <div className="flex flex-wrap gap-2">
            {PUZZLES.map((z, i) => (
              <button
                key={z.title}
                type="button"
                onClick={() => setP(i)}
                className={cn(
                  "inline-flex h-10 items-center gap-2 rounded-full px-4 text-small font-bold",
                  p === i ? "bg-brand text-white" : "glass text-fg-2",
                )}
              >
                {solved.includes(i) ? (
                  <Check className="size-4" aria-hidden />
                ) : null}
                {i + 1}. {z.title}
              </button>
            ))}
          </div>
          <ChessGame
            key={p}
            startFen={PUZZLES[p].fen}
            puzzleGoal={PUZZLES[p].goal}
            onSolved={() => markSolved(p)}
          />
        </div>
      ) : null}
      {tab === "learn" ? (
        <div className="grid gap-4">
          <p className="text-fg-2">
            {done.length} of {LESSONS.length} lessons read. Open a lesson, then
            practise it with a puzzle.
          </p>
          <ul className="grid gap-3 md:grid-cols-2">
            {LESSONS.map((l) => {
              const isOpen = openLesson === l.id;
              const read = done.includes(l.id);
              return (
                <li
                  key={l.id}
                  className={cn(
                    "glass overflow-hidden rounded-2xl transition-shadow",
                    isOpen && "md:col-span-2 shadow-[0_0_0_2px_#d9a42c]",
                  )}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => {
                      setOpenLesson(isOpen ? null : l.id);
                      if (!read) markRead(l.id);
                    }}
                    className="flex w-full items-center gap-4 p-4 text-left"
                  >
                    <span
                      className="chess-white grid size-12 shrink-0 place-items-center rounded-xl bg-[linear-gradient(160deg,#2a3aa8,#121a5c)] text-[28px] leading-none text-[#ffd86b]"
                      aria-hidden
                    >
                      {l.icon}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-h3 font-[600]">
                        {l.title}
                      </span>
                      {!isOpen ? (
                        <span className="block truncate text-small text-fg-2">
                          {l.body}
                        </span>
                      ) : null}
                    </span>
                    {read ? (
                      <Check className="size-5 text-ok" aria-label="Read" />
                    ) : null}
                  </button>
                  {isOpen ? (
                    <div className="grid gap-3 px-4 pb-5">
                      <p className="text-[1.05rem] leading-relaxed">{l.body}</p>
                      <ul className="grid gap-1.5">
                        {l.points.map((pt) => (
                          <li key={pt} className="flex gap-2 font-semibold">
                            <span
                              className="mt-2 size-1.5 shrink-0 rounded-full bg-[#d9a42c]"
                              aria-hidden
                            />
                            {pt}
                          </li>
                        ))}
                      </ul>
                      {l.practice !== undefined ? (
                        <button
                          type="button"
                          onClick={() => {
                            setP(l.practice!);
                            setTab("puzzles");
                          }}
                          className="mt-1 inline-flex h-11 items-center gap-2 justify-self-start rounded-xl bg-brand px-5 font-bold text-white"
                        >
                          Practise: {PUZZLES[l.practice].title}
                        </button>
                      ) : null}
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
