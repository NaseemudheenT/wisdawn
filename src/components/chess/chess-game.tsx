"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import dynamic from "next/dynamic";
import { Chess, type Move, type Square } from "chess.js";
import { Crown, Lightbulb, RotateCcw, Undo2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { playSfx } from "@/lib/sfx";
import { logActivity } from "@/lib/learner-store";
import { useToast } from "@/components/ui/overlays";
import { confetti } from "@/lib/confetti";

/**
 * Wisdawn Chess: the full rules (castling, en passant, promotion, check, mate, stalemate)
 * from chess.js, a board in the Wisdawn style, and a computer opponent with three levels.
 */

const GLYPH: Record<string, string> = {
  k: "♚",
  q: "♛",
  r: "♜",
  b: "♝",
  n: "♞",
  p: "♟",
};
const VALUE: Record<string, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 0,
};
// A little positional sense: knights and pawns like the centre.
const CENTRE = (sq: string) => {
  const f = sq.charCodeAt(0) - 97;
  const r = Number(sq[1]) - 1;
  return 6 - (Math.abs(3.5 - f) + Math.abs(3.5 - r));
};

function evaluate(game: Chess) {
  if (game.isCheckmate()) return game.turn() === "w" ? -100000 : 100000;
  if (game.isDraw()) return 0;
  let score = 0;
  for (const row of game.board())
    for (const p of row) {
      if (!p) continue;
      const v =
        VALUE[p.type] +
        (p.type === "n" || p.type === "p"
          ? CENTRE(p.square) * 4
          : p.type === "b"
            ? CENTRE(p.square) * 2
            : 0);
      score += p.color === "w" ? v : -v;
    }
  return score;
}

function search(
  game: Chess,
  depth: number,
  alpha: number,
  beta: number,
  max: boolean,
): number {
  if (depth === 0 || game.isGameOver()) return evaluate(game);
  const moves = game
    .moves({ verbose: true })
    .sort(
      (a, b) =>
        (b.captured ? VALUE[b.captured] : 0) -
        (a.captured ? VALUE[a.captured] : 0),
    );
  if (max) {
    let best = -Infinity;
    for (const m of moves) {
      game.move(m);
      best = Math.max(best, search(game, depth - 1, alpha, beta, false));
      game.undo();
      alpha = Math.max(alpha, best);
      if (beta <= alpha) break;
    }
    return best;
  }
  let best = Infinity;
  for (const m of moves) {
    game.move(m);
    best = Math.min(best, search(game, depth - 1, alpha, beta, true));
    game.undo();
    beta = Math.min(beta, best);
    if (beta <= alpha) break;
  }
  return best;
}

function bestMove(fen: string, level: Level): Move | null {
  const game = new Chess(fen);
  const moves = game.moves({ verbose: true });
  if (!moves.length) return null;
  if (level === "easy" && Math.random() < 0.45)
    return moves[Math.floor(Math.random() * moves.length)];
  const depth = level === "hard" ? 3 : 2;
  const white = game.turn() === "w";
  let best: Move | null = null;
  let bestScore = white ? -Infinity : Infinity;
  for (const m of moves.sort(() => Math.random() - 0.5)) {
    game.move(m);
    const sc = search(game, depth - 1, -Infinity, Infinity, !white);
    game.undo();
    if (white ? sc > bestScore : sc < bestScore) {
      bestScore = sc;
      best = m;
    }
  }
  return best;
}

type Level = "easy" | "medium" | "hard";

import {
  boardThemes,
  pieceSets,
  DEFAULT_BOARD,
  DEFAULT_PIECES,
  isBoardTheme,
  isPieceSet,
  type BoardTheme,
  type PieceSet,
} from "./board-3d-themes";
import { useTheme } from "@/components/shell/preview";

const Board3D = dynamic(() => import("./board-3d").then((m) => m.Board3D), {
  ssr: false,
  loading: () => (
    <div className="chess-3d grid aspect-square w-full animate-pulse place-items-center rounded-2xl bg-subtle font-bold text-fg-3">
      Setting up the royal board…
    </div>
  ),
});
const webgl = () => {
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
};

export function ChessGame({
  startFen,
  puzzleGoal,
  onSolved,
}: {
  startFen?: string;
  puzzleGoal?: string;
  onSolved?: () => void;
}) {
  const { toast } = useToast();
  const game = useRef(new Chess(startFen));
  const [fen, setFen] = useState(() => new Chess(startFen).fen());
  const [selected, setSelected] = useState<Square | null>(null);
  const [last, setLast] = useState<{ from: string; to: string } | null>(null);
  const [level, setLevel] = useState<Level>("medium");
  const [thinking, setThinking] = useState(false);
  const [hint, setHint] = useState<{ from: string; to: string } | null>(null);
  const [flip, setFlip] = useState(false);
  const puzzle = Boolean(puzzleGoal);
  const canGl = useSyncExternalStore(
    () => () => {},
    webgl,
    () => false,
  );
  const [view3d, setView3d] = useState(() => {
    try {
      return localStorage.getItem("wisdawn-chess-view") !== "2d";
    } catch {
      return true;
    }
  });
  const show3d = view3d && canGl;
  const { dark: night } = useTheme();
  const [boardStyle, setBoardStyle] = useState<BoardTheme>(() => {
    try {
      const saved = localStorage.getItem("wisdawn-chess-board");
      return isBoardTheme(saved) ? saved : DEFAULT_BOARD;
    } catch {
      return DEFAULT_BOARD;
    }
  });
  const [pieceStyle, setPieceStyle] = useState<PieceSet>(() => {
    try {
      const saved = localStorage.getItem("wisdawn-chess-pieces");
      return isPieceSet(saved) ? saved : DEFAULT_PIECES;
    } catch {
      return DEFAULT_PIECES;
    }
  });
  const pickStyle = (kind: "board" | "pieces", v: string) => {
    if (kind === "board" && isBoardTheme(v)) setBoardStyle(v);
    else if (kind === "pieces" && isPieceSet(v)) setPieceStyle(v);
    try {
      localStorage.setItem(`wisdawn-chess-${kind}`, v);
    } catch {}
  };
  const you = flip ? "b" : "w";

  const view = useMemo(() => new Chess(fen), [fen]);
  const targets = useMemo(
    () =>
      selected
        ? new Set(
            view.moves({ square: selected, verbose: true }).map((m) => m.to),
          )
        : new Set<string>(),
    [selected, view],
  );

  const finish = useCallback(
    (g: Chess) => {
      if (!g.isGameOver()) return;
      if (g.isCheckmate()) {
        const won = g.turn() !== you;
        if (won) {
          confetti({ count: 160 });
          if (
            logActivity({
              key: `chess-${Date.now()}`,
              title: puzzle
                ? "Chess puzzle solved"
                : `Beat the computer (${level})`,
              xp: puzzle
                ? 10
                : level === "hard"
                  ? 40
                  : level === "medium"
                    ? 25
                    : 15,
              seconds: 300,
            })
          )
            toast({
              title: puzzle ? "Puzzle solved!" : "Checkmate! You win!",
              body: "XP added to today's goal.",
              tone: "ok",
            });
          onSolved?.();
        } else
          toast({
            title: "Checkmate",
            body: "The computer won this time. Try again!",
            tone: "info",
          });
      } else
        toast({
          title: "Draw",
          body: g.isStalemate()
            ? "Stalemate: no legal moves."
            : "The game is a draw.",
          tone: "info",
        });
    },
    [level, onSolved, puzzle, toast, you],
  );

  const computer = useCallback(() => {
    const g = game.current;
    if (g.isGameOver() || g.turn() === you) return;
    setThinking(true);
    window.setTimeout(() => {
      const m = bestMove(g.fen(), level);
      if (m) {
        g.move(m);
        setLast({ from: m.from, to: m.to });
        playSfx(m.captured ? "correct" : "tap");
      }
      setFen(g.fen());
      setThinking(false);
      finish(g);
    }, 350);
  }, [finish, level, you]);

  useEffect(() => {
    if (!puzzle && game.current.turn() !== you && !game.current.isGameOver())
      computer();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- when the side changes
  }, [flip]);

  const click = (sq: Square) => {
    const g = game.current;
    if (thinking || g.isGameOver() || g.turn() !== you) return;
    const piece = g.get(sq);
    if (selected && targets.has(sq)) {
      const m = g.move({ from: selected, to: sq, promotion: "q" });
      setSelected(null);
      setHint(null);
      setLast({ from: m.from, to: m.to });
      setFen(g.fen());
      playSfx(m.captured ? "correct" : "tap");
      if (puzzle) {
        if (g.isCheckmate()) finish(g);
        else {
          toast({
            title: "Not quite",
            body: puzzleGoal ?? "Look again.",
            tone: "warn",
          });
          g.undo();
          setFen(g.fen());
        }
        return;
      }
      finish(g);
      computer();
      return;
    }
    setSelected(piece && piece.color === you ? sq : null);
  };

  const reset = () => {
    game.current = new Chess(startFen);
    setFen(game.current.fen());
    setSelected(null);
    setLast(null);
    setHint(null);
    if (!puzzle && flip) window.setTimeout(computer, 50);
  };
  const undo = () => {
    const g = game.current;
    g.undo();
    if (!puzzle && g.turn() !== you) g.undo();
    setFen(g.fen());
    setLast(null);
    setSelected(null);
  };
  const showHint = () => {
    const m = bestMove(game.current.fen(), "medium");
    if (m) setHint({ from: m.from, to: m.to });
  };

  const files = flip ? "hgfedcba" : "abcdefgh";
  const ranks = flip ? "12345678" : "87654321";
  const status = view.isCheckmate()
    ? view.turn() === you
      ? "Checkmate. The computer wins."
      : "Checkmate. You win!"
    : view.isDraw()
      ? "Draw."
      : thinking
        ? "The computer is thinking…"
        : view.turn() === you
          ? view.inCheck()
            ? "Check! Your move."
            : "Your move."
          : "Computer's move.";

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,560px)_1fr]">
      <div>
        {canGl ? (
          <div
            role="radiogroup"
            aria-label="Board view"
            className="glass mb-3 inline-flex gap-1 rounded-xl p-1"
          >
            {(
              [
                [true, "Royal 3D"],
                [false, "Classic 2D"],
              ] as const
            ).map(([v, label]) => (
              <button
                key={label}
                type="button"
                role="radio"
                aria-checked={view3d === v}
                onClick={() => {
                  setView3d(v);
                  try {
                    localStorage.setItem("wisdawn-chess-view", v ? "3d" : "2d");
                  } catch {}
                }}
                className={cn(
                  "h-9 rounded-lg px-3 text-small font-bold",
                  view3d === v ? "bg-brand text-white" : "text-fg-2",
                )}
              >
                {label}
              </button>
            ))}
          </div>
        ) : null}
        {show3d ? (
          <Board3D
            fen={fen}
            flip={flip}
            selected={selected}
            targets={targets}
            last={last}
            hint={hint}
            onSquare={click}
            board={boardStyle}
            pieces={pieceStyle}
            night={night}
          />
        ) : (
          <div
            className="chess-board relative aspect-square w-full overflow-hidden rounded-2xl"
            role="grid"
            aria-label="Chess board"
          >
            {[...ranks].map((r, ri) =>
              [...files].map((f, fi) => {
                const sq = `${f}${r}` as Square;
                const p = view.get(sq);
                const dark = (ri + fi) % 2 === 1;
                const isTarget = targets.has(sq);
                const isLast = last && (last.from === sq || last.to === sq);
                const isHint = hint && (hint.from === sq || hint.to === sq);
                const inCheck =
                  p?.type === "k" && p.color === view.turn() && view.inCheck();
                return (
                  <button
                    key={sq}
                    type="button"
                    role="gridcell"
                    aria-label={`${sq}${p ? `, ${p.color === "w" ? "white" : "black"} ${({ k: "king", q: "queen", r: "rook", b: "bishop", n: "knight", p: "pawn" } as Record<string, string>)[p.type]}` : ""}`}
                    onClick={() => click(sq)}
                    className={cn(
                      "chess-sq absolute grid place-items-center",
                      dark ? "chess-dark" : "chess-light",
                      selected === sq && "chess-sel",
                      isLast && "chess-last",
                      isHint && "chess-hint",
                      inCheck && "chess-check",
                    )}
                    style={{
                      left: `${fi * 12.5}%`,
                      top: `${ri * 12.5}%`,
                      width: "12.5%",
                      height: "12.5%",
                    }}
                  >
                    {fi === 0 ? (
                      <span className="chess-coord left-1 top-0.5">{r}</span>
                    ) : null}
                    {ri === 7 ? (
                      <span className="chess-coord bottom-0.5 right-1">
                        {f}
                      </span>
                    ) : null}
                    {p ? (
                      <span
                        className={cn(
                          "chess-piece",
                          p.color === "w" ? "chess-white" : "chess-black",
                        )}
                      >
                        {GLYPH[p.type]}
                      </span>
                    ) : null}
                    {isTarget ? (
                      <span className={p ? "chess-capture" : "chess-dot"} />
                    ) : null}
                  </button>
                );
              }),
            )}
          </div>
        )}
        <p className="mt-3 text-center font-bold" role="status">
          {status}
        </p>
      </div>
      <div className="grid content-start gap-4">
        {show3d ? (
          <div className="glass grid gap-3 rounded-2xl p-4">
            <p className="font-bold">Your board</p>
            <div
              role="radiogroup"
              aria-label="Board style"
              className="grid grid-cols-2 gap-2"
            >
              {boardThemes.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="radio"
                  aria-checked={boardStyle === t.id}
                  onClick={() => pickStyle("board", t.id)}
                  className={cn(
                    "flex items-center gap-2 rounded-xl border-2 p-2 text-left text-small font-bold",
                    boardStyle === t.id
                      ? "border-[#d9a42c] bg-hl-soft"
                      : "border-line",
                  )}
                >
                  <span
                    className="grid size-7 shrink-0 grid-cols-2 overflow-hidden rounded-md"
                    aria-hidden
                  >
                    <span style={{ background: t.swatch[0] }} />
                    <span style={{ background: t.swatch[1] }} />
                    <span style={{ background: t.swatch[1] }} />
                    <span style={{ background: t.swatch[0] }} />
                  </span>
                  {t.name}
                </button>
              ))}
            </div>
            <p className="font-bold">Your pieces</p>
            <div
              role="radiogroup"
              aria-label="Piece style"
              className="grid grid-cols-3 gap-2"
            >
              {pieceSets.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="radio"
                  aria-checked={pieceStyle === t.id}
                  onClick={() => pickStyle("pieces", t.id)}
                  className={cn(
                    "flex flex-col items-center gap-1 rounded-xl border-2 p-2 text-caption font-bold",
                    pieceStyle === t.id
                      ? "border-[#d9a42c] bg-hl-soft"
                      : "border-line",
                  )}
                >
                  <span className="flex gap-1" aria-hidden>
                    <span
                      className="size-4 rounded-full border border-black/10"
                      style={{ background: t.swatch[0] }}
                    />
                    <span
                      className="size-4 rounded-full border border-black/10"
                      style={{ background: t.swatch[1] }}
                    />
                  </span>
                  {t.name}
                </button>
              ))}
            </div>
            {night ? (
              <p className="text-caption font-semibold text-fg-2">
                Night: the board is glowing.
              </p>
            ) : null}
          </div>
        ) : null}
        {!puzzle ? (
          <div className="glass grid gap-3 rounded-2xl p-4">
            <p className="font-bold">Computer level</p>
            <div
              role="radiogroup"
              aria-label="Computer level"
              className="grid grid-cols-3 gap-2"
            >
              {(["easy", "medium", "hard"] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  role="radio"
                  aria-checked={level === l}
                  onClick={() => setLevel(l)}
                  className={cn(
                    "h-11 rounded-xl font-bold capitalize",
                    level === l ? "bg-brand text-white" : "bg-subtle text-fg-2",
                  )}
                >
                  {l}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setFlip(false);
                  reset();
                }}
                className={cn(
                  "h-11 rounded-xl font-bold",
                  !flip
                    ? "bg-white text-[#1c1f5e] shadow"
                    : "bg-subtle text-fg-2",
                )}
              >
                Play white
              </button>
              <button
                type="button"
                onClick={() => {
                  setFlip(true);
                  game.current = new Chess(startFen);
                  setFen(game.current.fen());
                  setLast(null);
                  window.setTimeout(computer, 60);
                }}
                className={cn(
                  "h-11 rounded-xl font-bold",
                  flip
                    ? "bg-[#1c1f5e] text-white shadow"
                    : "bg-subtle text-fg-2",
                )}
              >
                Play black
              </button>
            </div>
          </div>
        ) : null}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand px-4 font-bold text-white"
          >
            <RotateCcw className="size-4" aria-hidden />{" "}
            {puzzle ? "Start again" : "New game"}
          </button>
          {!puzzle ? (
            <button
              type="button"
              onClick={undo}
              disabled={thinking}
              className="inline-flex h-11 items-center gap-2 rounded-xl border-2 border-line px-4 font-bold"
            >
              <Undo2 className="size-4" aria-hidden /> Undo
            </button>
          ) : null}
          <button
            type="button"
            onClick={showHint}
            disabled={thinking}
            className="inline-flex h-11 items-center gap-2 rounded-xl border-2 border-line px-4 font-bold"
          >
            <Lightbulb className="size-4" aria-hidden /> Hint
          </button>
        </div>
        {puzzle ? (
          <div className="glass flex items-start gap-3 rounded-2xl p-4">
            <Crown className="size-6 shrink-0 text-[#d9981e]" aria-hidden />
            <p className="font-semibold">{puzzleGoal}</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
