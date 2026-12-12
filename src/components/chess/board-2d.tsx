"use client";

import { Chess, type Square } from "chess.js";
import { useId, useMemo } from "react";
import { cn } from "@/lib/cn";
import { PieceSvg } from "./piece-svg";
import type { BoardTheme, PieceSet } from "./board-themes";

const NAMES: Record<string, string> = { k: "king", q: "queen", r: "rook", b: "bishop", n: "knight", p: "pawn" };

/**
 * The Wisdawn chess board, flat and clear: a glass frame with engraved names, squares you can see the sky through,
 * and our own drawn pieces. Used for play, puzzles, lessons and the style gallery.
 */
export function Board2D({
  fen,
  flip = false,
  selected = null,
  targets,
  last = null,
  hint = null,
  marks,
  wrong,
  onSquare,
  board,
  pieces,
  label = "Chess board",
  small = false,
  className,
}: {
  fen: string;
  flip?: boolean;
  selected?: string | null;
  targets?: Set<string>;
  last?: { from: string; to: string } | null;
  hint?: { from: string; to: string } | null;
  /** Squares to light up (a lesson pointing something out, or squares the learner tapped) */
  marks?: Set<string>;
  /** A square to shake after a wrong answer */
  wrong?: string | null;
  onSquare?: (sq: Square) => void;
  board: BoardTheme;
  pieces: PieceSet;
  label?: string;
  small?: boolean;
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const view = useMemo(() => new Chess(fen, { skipValidation: true }), [fen]);
  const files = flip ? "hgfedcba" : "abcdefgh";
  const ranks = flip ? "12345678" : "87654321";
  const inset = small ? { l: 4, t: 4, r: 4, b: 4 } : { l: 7, t: 3, r: 3, b: 7 };
  return (
    <div className={cn("chess-frame relative aspect-square w-full rounded-2xl", small && "chess-small", className)} data-board={board} role={small ? "img" : "grid"} aria-label={label}>
      {small
        ? null
        : [...ranks].map((r, ri) => (
            <span key={`r${r}`} className="chess-label" aria-hidden style={{ left: 0, width: "7%", top: `${3 + ri * 11.25}%`, height: "11.25%" }}>
              {r}
            </span>
          ))}
      {small
        ? null
        : [...files].map((f, fi) => (
            <span key={`f${f}`} className="chess-label" aria-hidden style={{ bottom: 0, height: "7%", left: `${7 + fi * 11.25}%`, width: "11.25%" }}>
              {f.toUpperCase()}
            </span>
          ))}
      <div className="chess-squares absolute" style={{ left: `${inset.l}%`, top: `${inset.t}%`, right: `${inset.r}%`, bottom: `${inset.b}%` }}>
        {[...ranks].map((r, ri) =>
          [...files].map((f, fi) => {
            const sq = `${f}${r}` as Square;
            const p = view.get(sq);
            const dark = (ri + fi) % 2 === 1;
            const inCheck = p?.type === "k" && p.color === view.turn() && view.inCheck();
            const cls = cn(
              "chess-sq absolute grid place-items-center",
              dark ? "chess-dark" : "chess-light",
              selected === sq && "chess-sel",
              last && (last.from === sq || last.to === sq) && "chess-last",
              hint && (hint.from === sq || hint.to === sq) && "chess-hint",
              marks?.has(sq) && "chess-mark",
              wrong === sq && "chess-wrong",
              inCheck && "chess-check",
            );
            const style = { left: `${fi * 12.5}%`, top: `${ri * 12.5}%`, width: "12.5%", height: "12.5%" };
            const piece = p ? <PieceSvg type={p.type} white={p.color === "w"} set={pieces} id={uid} /> : null;
            const dot = targets?.has(sq) ? <span className={p ? "chess-capture" : "chess-dot"} /> : null;
            if (!onSquare)
              return (
                <span key={sq} className={cls} style={style}>
                  {piece}
                </span>
              );
            return (
              <button
                key={sq}
                type="button"
                role="gridcell"
                aria-label={`${sq}${p ? `, ${p.color === "w" ? "white" : "black"} ${NAMES[p.type]}` : ""}`}
                onClick={() => onSquare(sq)}
                className={cls}
                style={style}
              >
                {piece}
                {dot}
              </button>
            );
          }),
        )}
      </div>
    </div>
  );
}
