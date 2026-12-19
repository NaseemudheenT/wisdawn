"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Check, Play } from "lucide-react";
import { cn } from "@/lib/cn";
import { ChessGame } from "./chess-game";
import { ChessLessonPlayer } from "./chess-lesson";
import { PUZZLES } from "@/data/chess";
import { CHESS_COURSE } from "@/data/chess-lessons";
import { DEFAULT_BOARD, DEFAULT_PIECES, isBoardTheme, isPieceSet } from "./board-themes";

const noop = () => () => {};
const readBoard = () => {
  const b = localStorage.getItem("wisdawn-chess-board");
  return isBoardTheme(b) ? b : DEFAULT_BOARD;
};
const readPieces = () => {
  const p = localStorage.getItem("wisdawn-chess-pieces");
  return isPieceSet(p) ? p : DEFAULT_PIECES;
};

export function ChessHome() {
  const [tab, setTab] = useState<"play" | "puzzles" | "learn">("learn");
  const [p, setP] = useState(0);
  const [playing, setPlaying] = useState<string | null>(null);
  // /chess?lesson=<id> (from the learning plan on Home) opens that lesson straight away.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    // /chess?tab=puzzles or ?tab=play (from Chess practice) opens that tab.
    const want = q.get("tab");
    if (want === "puzzles" || want === "play" || want === "learn") {
      const t = window.setTimeout(() => setTab(want), 0);
      return () => window.clearTimeout(t);
    }
    const id = q.get("lesson");
    if (!id || !CHESS_COURSE.some((l) => l.id === id)) return;
    const t = window.setTimeout(() => {
      setTab("learn");
      setPlaying(id);
    }, 0);
    return () => window.clearTimeout(t);
  }, []);
  const board = useSyncExternalStore(noop, readBoard, () => DEFAULT_BOARD);
  const pieces = useSyncExternalStore(noop, readPieces, () => DEFAULT_PIECES);
  const [done, setDone] = useState<string[]>(() => {
    try {
      return JSON.parse(
        localStorage.getItem("wisdawn-chess-course") ?? "[]",
      ) as string[];
    } catch {
      return [];
    }
  });
  const markRead = (id: string) => {
    const next = Array.from(new Set([...done, id]));
    setDone(next);
    try {
      localStorage.setItem("wisdawn-chess-course", JSON.stringify(next));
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
        playing ? (
          <ChessLessonPlayer
            key={playing}
            lesson={CHESS_COURSE.find((l) => l.id === playing)!}
            board={board}
            pieces={pieces}
            onClose={() => setPlaying(null)}
            onDone={() => markRead(playing)}
          />
        ) : (
          <div className="grid gap-4">
            <div className="glass flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
              <p className="font-semibold">
                <span className="font-display text-h3 font-[700]">{done.length}</span>
                <span className="text-fg-2"> of {CHESS_COURSE.length} lessons done. Each one takes about two minutes.</span>
              </p>
              {done.length < CHESS_COURSE.length ? (
                <button type="button" onClick={() => setPlaying(CHESS_COURSE.find((l) => !done.includes(l.id))!.id)} className="liquid-btn liquid-brand inline-flex h-11 items-center gap-2 rounded-full px-5 font-bold text-white">
                  <Play className="size-4" aria-hidden /> {done.length ? "Continue" : "Start the first lesson"}
                </button>
              ) : null}
            </div>
            <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {CHESS_COURSE.map((l, k) => {
                const isDone = done.includes(l.id);
                const isNext = !isDone && CHESS_COURSE.findIndex((x) => !done.includes(x.id)) === k;
                return (
                  <li key={l.id}>
                    <button
                      type="button"
                      onClick={() => setPlaying(l.id)}
                      className={cn("glass flex w-full items-center gap-4 rounded-2xl p-4 text-left transition-transform hover:-translate-y-0.5", isNext && "shadow-[0_0_0_2px_#d9a42c]")}
                    >
                      <span className={cn("grid size-14 shrink-0 place-items-center rounded-[18px] text-[28px] leading-none", isDone ? "bg-[linear-gradient(160deg,#3fe6aa,#0b9474)] text-white" : "bg-[linear-gradient(160deg,#2a3aa8,#121a5c)] text-[#ffd86b]")} aria-hidden>
                        {isDone ? <Check className="size-7" /> : l.icon}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-caption font-bold text-fg-3">Lesson {k + 1}</span>
                        <span className="block truncate font-display text-h3 font-[600]">{l.title}</span>
                        <span className="block truncate text-small text-fg-2">{l.goal}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        )
      ) : null}
    </div>
  );
}
