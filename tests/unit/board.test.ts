import { describe, expect, it } from "vitest";
import { applyOp, emptyDoc, hit, type Item } from "@/lib/board/doc";

const stroke: Item = { k: "stroke", id: "s1", tool: "pen", color: "#000", w: 3, pts: [0.1, 0.1, 0.5, 0.3, 0.1, 0.5] };

describe("smart board document", () => {
  it("adds, removes, clears and pages", () => {
    let d = applyOp(emptyDoc(), { t: "add", page: 0, item: stroke });
    expect(d.pages[0]).toHaveLength(1);
    d = applyOp(d, { t: "page" });
    expect(d.pages).toHaveLength(2);
    d = applyOp(d, { t: "add", page: 1, item: { ...stroke, id: "s2" } });
    d = applyOp(d, { t: "remove", page: 0, id: "s1" });
    expect(d.pages[0]).toHaveLength(0);
    d = applyOp(d, { t: "clear", page: 1 });
    expect(d.pages[1]).toHaveLength(0);
  });
  it("re-adding the same id replaces it (idempotent for shared boards)", () => {
    let d = applyOp(emptyDoc(), { t: "add", page: 0, item: stroke });
    d = applyOp(d, { t: "add", page: 0, item: stroke });
    expect(d.pages[0]).toHaveLength(1);
  });
  it("finds what the eraser touches", () => {
    expect(hit(stroke, 0.2, 0.105)).toBe(true);
    expect(hit(stroke, 0.8, 0.8)).toBe(false);
  });
});
