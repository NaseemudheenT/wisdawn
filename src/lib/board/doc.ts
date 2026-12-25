/**
 * The smart board's document: pages of items (pen strokes, shapes, text, sticky notes, graphs), changed only
 * through small operations so a board can be shared live (each op is sent to the class) and undone.
 * Coordinates are 0..1 of a 16:9 page, so every screen draws the same board.
 */
export type Stroke = { k: "stroke"; id: string; tool: "pen" | "mono" | "pencil" | "highlighter"; color: string; w: number; pts: number[] }; // x,y,pressure triples
export type Shape = { k: "shape"; id: string; shape: "line" | "arrow" | "rect" | "ellipse"; color: string; w: number; x1: number; y1: number; x2: number; y2: number };
export type Text = { k: "text"; id: string; x: number; y: number; text: string; color: string; size: number };
export type Note = { k: "note"; id: string; x: number; y: number; text: string; color: string };
export type Graph = { k: "graph"; id: string; expr: string; color: string; x1: number; y1: number; x2: number; y2: number; xmin: number; xmax: number };
export type Item = Stroke | Shape | Text | Note | Graph;
export type BoardDoc = { pages: Item[][] };
export type BoardOp =
  | { t: "add"; page: number; item: Item }
  | { t: "remove"; page: number; id: string }
  | { t: "clear"; page: number }
  | { t: "page" }
  | { t: "load"; doc: BoardDoc }
  /** Puts a whole page back as it was (used to undo an eraser stroke or a clear in one step). */
  | { t: "setPage"; page: number; items: Item[] }
  /** Several changes as one (the precise eraser sends removed pieces and the parts that stay together). */
  | { t: "batch"; ops: BoardOp[] };

export const emptyDoc = (): BoardDoc => ({ pages: [[]] });
const MAX_ITEMS = 1500;

export function applyOp(doc: BoardDoc, op: BoardOp): BoardDoc {
  switch (op.t) {
    case "load":
      return { pages: op.doc.pages.length ? op.doc.pages.map((p) => p.slice(-MAX_ITEMS)) : [[]] };
    case "page":
      return doc.pages.length >= 30 ? doc : { pages: [...doc.pages, []] };
    case "add": {
      const pages = doc.pages.slice();
      while (pages.length <= op.page) pages.push([]);
      pages[op.page] = [...pages[op.page].filter((i) => i.id !== op.item.id), op.item].slice(-MAX_ITEMS);
      return { pages };
    }
    case "remove": {
      if (!doc.pages[op.page]) return doc;
      const pages = doc.pages.slice();
      pages[op.page] = pages[op.page].filter((i) => i.id !== op.id);
      return { pages };
    }
    case "clear": {
      if (!doc.pages[op.page]) return doc;
      const pages = doc.pages.slice();
      pages[op.page] = [];
      return { pages };
    }
    case "setPage": {
      const pages = doc.pages.slice();
      while (pages.length <= op.page) pages.push([]);
      pages[op.page] = op.items.slice(-MAX_ITEMS);
      return { pages };
    }
    case "batch":
      return op.ops.reduce(applyOp, doc);
    default:
      return doc;
  }
}

/* ------------------------------------------------------------------------------------------------------------ */
/* Precise eraser: removes only the part of the ink it touches.                                                   */
/* ------------------------------------------------------------------------------------------------------------ */

export const PAGE_W = 1600;
export const PAGE_H = 900;
const newId = () => (globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`).slice(0, 12);

/** Lines, arrows, boxes and circles become ink strokes when the precise eraser touches them, so they can be cut. */
export function shapeToStrokes(sh: Shape): Stroke[] {
  const mk = (pts: number[]): Stroke => ({ k: "stroke", id: newId(), tool: "mono", color: sh.color, w: sh.w, pts });
  const P = (x: number, y: number) => [x, y, 0.5];
  if (sh.shape === "rect") {
    const [l, r] = [Math.min(sh.x1, sh.x2), Math.max(sh.x1, sh.x2)];
    const [t, b] = [Math.min(sh.y1, sh.y2), Math.max(sh.y1, sh.y2)];
    return [mk([...P(l, t), ...P(r, t), ...P(r, b), ...P(l, b), ...P(l, t)])];
  }
  if (sh.shape === "ellipse") {
    const cx = (sh.x1 + sh.x2) / 2;
    const cy = (sh.y1 + sh.y2) / 2;
    const rx = Math.abs(sh.x2 - sh.x1) / 2;
    const ry = Math.abs(sh.y2 - sh.y1) / 2;
    const pts: number[] = [];
    for (let i = 0; i <= 72; i++) pts.push(...P(cx + rx * Math.cos((i / 72) * Math.PI * 2), cy + ry * Math.sin((i / 72) * Math.PI * 2)));
    return [mk(pts)];
  }
  const out = [mk([...P(sh.x1, sh.y1), ...P(sh.x2, sh.y2)])];
  if (sh.shape === "arrow") {
    const a = Math.atan2((sh.y2 - sh.y1) * PAGE_H, (sh.x2 - sh.x1) * PAGE_W);
    const s = 14 + sh.w * 2;
    for (const d of [-0.45, 0.45]) out.push(mk([...P(sh.x2, sh.y2), ...P(sh.x2 - (s * Math.cos(a + d)) / PAGE_W, sh.y2 - (s * Math.sin(a + d)) / PAGE_H)]));
  }
  return out;
}

/** Cuts the eraser circle (centre in page units, radius in page pixels) out of one stroke. Null when untouched. */
export function cutStroke(st: Stroke, cx: number, cy: number, rpx: number): Stroke[] | null {
  const reach = rpx + st.w / 2;
  const d2 = (x: number, y: number) => ((x - cx) * PAGE_W) ** 2 + ((y - cy) * PAGE_H) ** 2;
  // Quick reject: the stroke's box doesn't reach the eraser.
  let [l, t, r, b] = [Infinity, Infinity, -Infinity, -Infinity];
  for (let i = 0; i < st.pts.length; i += 3) {
    l = Math.min(l, st.pts[i]);
    r = Math.max(r, st.pts[i]);
    t = Math.min(t, st.pts[i + 1]);
    b = Math.max(b, st.pts[i + 1]);
  }
  const mx = reach / PAGE_W;
  const my = reach / PAGE_H;
  if (cx < l - mx || cx > r + mx || cy < t - my || cy > b + my) return null;
  // Points, with extra points added on the segments near the eraser so the cut edge is clean.
  const step = Math.max(1.5, rpx / 3);
  const pts: number[] = [];
  for (let i = 0; i < st.pts.length; i += 3) {
    if (i > 0) {
      const [x0, y0, p0] = [st.pts[i - 3], st.pts[i - 2], st.pts[i - 1]];
      const [x1, y1, p1] = [st.pts[i], st.pts[i + 1], st.pts[i + 2]];
      const len = Math.hypot((x1 - x0) * PAGE_W, (y1 - y0) * PAGE_H);
      // nearest distance from the eraser to this segment
      const dx = (x1 - x0) * PAGE_W;
      const dy = (y1 - y0) * PAGE_H;
      const tt = len ? Math.max(0, Math.min(1, (((cx - x0) * PAGE_W) * dx + ((cy - y0) * PAGE_H) * dy) / (len * len))) : 0;
      const near = Math.sqrt(d2(x0 + (x1 - x0) * tt, y0 + (y1 - y0) * tt)) < reach + step;
      if (near && len > step) {
        const n = Math.ceil(len / step);
        for (let k = 1; k < n; k++) pts.push(x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n, p0 + ((p1 - p0) * k) / n);
      }
    }
    pts.push(st.pts[i], st.pts[i + 1], st.pts[i + 2]);
  }
  let touched = false;
  const runs: number[][] = [];
  let run: number[] = [];
  for (let i = 0; i < pts.length; i += 3) {
    if (d2(pts[i], pts[i + 1]) < reach * reach) {
      touched = true;
      if (run.length) runs.push(run);
      run = [];
    } else run.push(pts[i], pts[i + 1], pts[i + 2]);
  }
  if (run.length) runs.push(run);
  if (!touched) return null;
  // Keep pieces of at least two points (a lone point left by a cut is too small to see as ink).
  return runs.filter((r2) => r2.length >= 6).map((r2) => ({ ...st, id: newId(), pts: r2 }));
}

/**
 * The precise eraser at one spot: strokes lose only the touched part, shapes are cut the same way, and text,
 * sticky notes and graphs (whole objects) are removed when touched. Returns the page's new items, or null if
 * nothing changed.
 */
export function eraseAt(items: Item[], cx: number, cy: number, rpx: number): Item[] | null {
  let changed = false;
  const out: Item[] = [];
  for (const it of items) {
    if (it.k === "stroke") {
      const cut = cutStroke(it, cx, cy, rpx);
      if (cut) {
        changed = true;
        out.push(...cut);
      } else out.push(it);
    } else if (it.k === "shape") {
      if (!hit(it, cx, cy, (rpx + it.w) / PAGE_W + 0.004)) {
        out.push(it);
        continue;
      }
      const parts = shapeToStrokes(it);
      const cut = parts.map((p) => cutStroke(p, cx, cy, rpx));
      if (cut.every((c) => c === null)) out.push(it);
      else {
        changed = true;
        cut.forEach((c, i) => out.push(...(c ?? [parts[i]])));
      }
    } else if (hit(it, cx, cy, rpx / PAGE_W)) changed = true;
    else out.push(it);
  }
  return changed ? out : null;
}

/** Is a point (page units) on an item? Used by the eraser. */
export function hit(item: Item, x: number, y: number, r = 0.012) {
  const near = (ax: number, ay: number, bx: number, by: number) => {
    const dx = bx - ax;
    const dy = by - ay;
    const l = dx * dx + dy * dy || 1e-9;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l));
    return Math.hypot(ax + t * dx - x, ay + t * dy - y) < r;
  };
  if (item.k === "stroke") {
    for (let i = 3; i < item.pts.length; i += 3) if (near(item.pts[i - 3], item.pts[i - 2], item.pts[i], item.pts[i + 1])) return true;
    return item.pts.length === 3 && Math.hypot(item.pts[0] - x, item.pts[1] - y) < r;
  }
  if (item.k === "shape" && (item.shape === "line" || item.shape === "arrow")) return near(item.x1, item.y1, item.x2, item.y2);
  if (item.k === "shape" || item.k === "graph") {
    const [l, rr] = [Math.min(item.x1, item.x2), Math.max(item.x1, item.x2)];
    const [t, b] = [Math.min(item.y1, item.y2), Math.max(item.y1, item.y2)];
    return x > l - r && x < rr + r && y > t - r && y < b + r;
  }
  if (item.k === "note") return x > item.x && x < item.x + 0.16 && y > item.y && y < item.y + 0.2;
  const w = item.text.length * item.size * 0.55 * 0.0007 + 0.02;
  return x > item.x - 0.01 && x < item.x + w && y > item.y - item.size * 0.0012 && y < item.y + 0.01;
}
