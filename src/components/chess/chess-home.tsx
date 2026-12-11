"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { ChessGame } from "./chess-game";

const PUZZLES = [
  { fen: "6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1", title: "The back rank", goal: "White to move. The black king is trapped behind its own pawns. Find checkmate in one." },
  { fen: "6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1", title: "Smothered", goal: "White to move. The king has no squares left. Which piece can jump in to give checkmate?" },
  { fen: "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 0 1", title: "The weak square", goal: "White to move. One square next to the black king is defended only by the king. Checkmate in one." },
  { fen: "k7/8/1K6/8/8/8/8/7R w - - 0 1", title: "Rook and king", goal: "White to move. Your king takes away the escape squares. Finish it with the rook." },
  { fen: "7k/8/6K1/8/8/8/8/Q7 w - - 0 1", title: "The queen's reach", goal: "White to move. There are two ways to checkmate with the queen. Find one." },
];

const PIECES = [
  ["♚", "King", "One square in any direction. Keep him safe: if he is trapped in check, the game is over."],
  ["♛", "Queen", "Any distance in a straight line or diagonal. The strongest piece."],
  ["♜", "Rook", "Any distance up, down, left or right."],
  ["♝", "Bishop", "Any distance diagonally. Each bishop stays on its own colour."],
  ["♞", "Knight", "In an L: two squares one way, then one to the side. The only piece that can jump."],
  ["♟", "Pawn", "Forward one square (two on its first move), captures diagonally, and becomes a queen on the last row."],
];

export function ChessHome() {
  const [tab, setTab] = useState<"play" | "puzzles" | "learn">("play");
  const [p, setP] = useState(0);
  const [solved, setSolved] = useState<number[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("wisdawn-chess-solved") ?? "[]") as number[];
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
      <div role="tablist" aria-label="Chess" className="glass inline-flex w-fit gap-1 rounded-2xl p-1">
        {(
          [
            ["play", "Play"],
            ["puzzles", "Puzzles"],
            ["learn", "How pieces move"],
          ] as const
        ).map(([k, label]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={cn("h-10 rounded-xl px-4 font-bold", tab === k ? "bg-brand text-white" : "text-fg-2")}>
            {label}
          </button>
        ))}
      </div>
      {tab === "play" ? <ChessGame /> : null}
      {tab === "puzzles" ? (
        <div className="grid gap-4">
          <div className="flex flex-wrap gap-2">
            {PUZZLES.map((z, i) => (
              <button key={z.title} type="button" onClick={() => setP(i)} className={cn("inline-flex h-10 items-center gap-2 rounded-full px-4 text-small font-bold", p === i ? "bg-brand text-white" : "glass text-fg-2")}>
                {solved.includes(i) ? <Check className="size-4" aria-hidden /> : null}
                {i + 1}. {z.title}
              </button>
            ))}
          </div>
          <ChessGame key={p} startFen={PUZZLES[p].fen} puzzleGoal={PUZZLES[p].goal} onSolved={() => markSolved(p)} />
        </div>
      ) : null}
      {tab === "learn" ? (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PIECES.map(([g, name, body]) => (
            <li key={name} className="glass flex gap-4 rounded-2xl p-4">
              <span className="chess-white text-[44px] leading-none" aria-hidden>
                {g}
              </span>
              <span>
                <span className="block font-display text-h3 font-[600]">{name}</span>
                <span className="block text-fg-2">{body}</span>
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
