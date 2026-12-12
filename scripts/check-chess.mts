import { Chess } from "chess.js";
import { CHESS_COURSE } from "../src/data/chess-lessons";

let problems = 0;
for (const l of CHESS_COURSE)
  l.steps.forEach((s, i) => {
    const where = `${l.id} step ${i + 1}`;
    const fen = "fen" in s ? s.fen : undefined;
    if (!fen) return;
    let g: Chess;
    try {
      g = new Chess(fen);
    } catch (e) {
      problems++;
      console.log(where, "bad position:", (e as Error).message);
      return;
    }
    if (s.kind === "move") {
      const tos = Array.isArray(s.to) ? s.to : [s.to];
      for (const to of tos) {
        const ok = g.moves({ verbose: true }).some((m) => m.to === to && (!s.from || m.from === s.from));
        if (!ok) {
          problems++;
          console.log(where, `no legal move ${s.from ?? "?"}-${to}`);
        }
      }
    }
    if (s.kind === "show" && s.demo) {
      const ok = g.moves({ verbose: true }).some((m) => m.from === s.demo![0] && m.to === s.demo![1]);
      if (!ok) {
        problems++;
        console.log(where, `demo move not legal ${s.demo.join("-")}`);
      }
    }
    if (s.kind === "tap" && s.squares.some((q) => !/^[a-h][1-8]$/.test(q))) {
      problems++;
      console.log(where, "bad square");
    }
  });
// The checkmate steps must really mate.
const mate = (fen: string, from: string, to: string) => {
  const g = new Chess(fen);
  g.move({ from, to, promotion: "q" });
  return g.isCheckmate();
};
for (const [id, from, to] of [["mate", "a1", "a8"], ["mates", "f1", "f8"]] as const) {
  const st = CHESS_COURSE.find((l) => l.id === id)!.steps.find((s) => s.kind === "move")!;
  if (!mate((st as { fen: string }).fen, from, to)) {
    problems++;
    console.log(id, "is not checkmate");
  }
}
const steps = CHESS_COURSE.reduce((n, l) => n + l.steps.length, 0);
console.log(`${CHESS_COURSE.length} chess lessons, ${steps} steps, ${problems} problems`);
process.exit(problems ? 1 : 0);
