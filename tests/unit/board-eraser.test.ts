import { describe, expect, it } from "vitest";
import { applyOp, cutStroke, eraseAt, PAGE_W, type Item, type Stroke } from "@/lib/board/doc";

const line = (): Stroke => {
  const pts: number[] = [];
  for (let i = 0; i <= 40; i++) pts.push(0.1 + (0.8 * i) / 40, 0.5, 0.5);
  return { k: "stroke", id: "s1", tool: "pen", color: "#000", w: 4, pts };
};

describe("precise eraser", () => {
  it("cuts only the touched part of a stroke, leaving both sides", () => {
    const parts = cutStroke(line(), 0.5, 0.5, 22)!;
    expect(parts).toHaveLength(2);
    const reach = (22 + 2) / PAGE_W;
    const leftEnd = parts[0].pts[parts[0].pts.length - 3];
    const rightStart = parts[1].pts[0];
    expect(leftEnd).toBeLessThan(0.5 - reach + 1e-9);
    expect(leftEnd).toBeGreaterThan(0.5 - reach - 0.004); // clean edge, close to the eraser
    expect(rightStart).toBeGreaterThan(0.5 + reach - 1e-9);
    expect(parts[0].pts[0]).toBeCloseTo(0.1); // the rest of the ink is untouched
    expect(parts[1].pts[parts[1].pts.length - 3]).toBeCloseTo(0.9);
  });

  it("leaves strokes it doesn't touch exactly as they were", () => {
    expect(cutStroke(line(), 0.5, 0.2, 22)).toBeNull();
    const items: Item[] = [line()];
    expect(eraseAt(items, 0.5, 0.2, 22)).toBeNull();
  });

  it("cuts a box into strokes without the erased corner, and removes text whole", () => {
    const items: Item[] = [
      { k: "shape", id: "b", shape: "rect", color: "#000", w: 3, x1: 0.2, y1: 0.2, x2: 0.6, y2: 0.6 },
      { k: "text", id: "t", x: 0.7, y: 0.7, text: "Hi", color: "#000", size: 34 },
    ];
    const afterBox = eraseAt(items, 0.2, 0.2, 22)!;
    expect(afterBox.some((i) => i.id === "b")).toBe(false);
    expect(afterBox.filter((i) => i.k === "stroke").length).toBeGreaterThan(0);
    expect(afterBox.some((i) => i.id === "t")).toBe(true);
    const afterText = eraseAt(afterBox, 0.705, 0.695, 22)!;
    expect(afterText.some((i) => i.id === "t")).toBe(false);
  });

  it("puts a page back in one step (undo of an eraser stroke)", () => {
    const doc = { pages: [[line()] as Item[]] };
    const erased = applyOp(doc, { t: "setPage", page: 0, items: cutStroke(line(), 0.5, 0.5, 22)! });
    expect(erased.pages[0]).toHaveLength(2);
    const back = applyOp(erased, { t: "setPage", page: 0, items: doc.pages[0] });
    expect(back.pages[0]).toEqual(doc.pages[0]);
    const batch = applyOp(doc, { t: "batch", ops: [{ t: "remove", page: 0, id: "s1" }, { t: "page" }] });
    expect(batch.pages).toHaveLength(2);
    expect(batch.pages[0]).toHaveLength(0);
  });
});
