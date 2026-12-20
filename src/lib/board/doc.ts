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
  | { t: "load"; doc: BoardDoc };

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
  }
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
