"use client";

import { useEffect, useRef, useState, type PointerEvent as RPointerEvent } from "react";
import { ChevronLeft, ChevronRight, Download, Plus, Redo2, Trash2, Undo2 } from "lucide-react";
import { applyOp, eraseAt, hit, type BoardDoc, type BoardOp, type Item } from "@/lib/board/doc";
import { compile } from "@/lib/board/expr";
import { cn } from "@/lib/cn";
import { PenTray } from "./pen-tray";

/**
 * The smart board: pen with real stylus pressure, highlighter, a precise eraser (it removes only the part of the
 * ink it touches, or whole objects if you choose), lines, arrows, boxes, circles, text with
 * maths symbols, sticky notes and graphs of functions, on plain, squared, lined, dotted or chalkboard pages.
 * Undo and redo, pages, export as an image. Works with mouse, touch and stylus (with palm rejection while a pen
 * is in use). The same board is used on its own and, shared, in live classes.
 */
type Tool = "pen" | "mono" | "pencil" | "highlighter" | "eraser" | "line" | "arrow" | "rect" | "ellipse" | "text" | "note" | "graph";
type Paper = "plain" | "grid" | "lined" | "dots" | "chalk";
const W = 1600;
const H = 900;
const INKS = ["#1c1c28", "#e5484d", "#2f6fdc", "#2f8f5c", "#e8a33d", "#8e4ec6"];
const CHALK = ["#f4f1e8", "#ffd166", "#7ed6ff", "#ff8fa3", "#b8f2b0", "#c9b6ff"];
const SYMBOLS = ["π", "√", "²", "³", "±", "×", "÷", "≤", "≥", "≠", "≈", "∞", "θ", "Δ", "α", "β", "∑", "∫", "°", "→"];
const uid = () => (crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`).slice(0, 12);

function drawPaper(g: CanvasRenderingContext2D, paper: Paper) {
  g.fillStyle = paper === "chalk" ? "#1f3b33" : "#ffffff";
  g.fillRect(0, 0, W, H);
  if (paper === "chalk") {
    const v = g.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, W * 0.7);
    v.addColorStop(0, "rgba(255,255,255,0.04)");
    v.addColorStop(1, "rgba(0,0,0,0.35)");
    g.fillStyle = v;
    g.fillRect(0, 0, W, H);
    return;
  }
  g.strokeStyle = "rgba(60,90,160,0.13)";
  g.fillStyle = "rgba(60,90,160,0.25)";
  g.lineWidth = 1;
  const line = (x1: number, y1: number, x2: number, y2: number) => {
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.stroke();
  };
  if (paper === "grid") {
    for (let x = 0; x <= W; x += 40) line(x, 0, x, H);
    for (let y = 0; y <= H; y += 40) line(0, y, W, y);
  } else if (paper === "lined") {
    for (let y = 70; y <= H; y += 48) line(0, y, W, y);
    g.strokeStyle = "rgba(229,72,77,0.3)";
    g.beginPath();
    g.moveTo(110, 0);
    g.lineTo(110, H);
    g.stroke();
  } else if (paper === "dots") {
    for (let x = 40; x < W; x += 40) for (let y = 40; y < H; y += 40) g.fillRect(x - 1.5, y - 1.5, 3, 3);
  }
}

function drawItem(g: CanvasRenderingContext2D, it: Item) {
  g.save();
  if (it.k === "stroke") {
    const p = it.pts;
    g.lineCap = g.lineJoin = "round";
    g.strokeStyle = it.color;
    g.globalAlpha = it.tool === "highlighter" ? 0.32 : it.tool === "pencil" ? 0.72 : 1;
    if (p.length === 3) {
      g.fillStyle = it.color;
      g.beginPath();
      g.arc(p[0] * W, p[1] * H, it.w / 2, 0, Math.PI * 2);
      g.fill();
    }
    // See-through tools (marker, pencil) and the fineliner are drawn as one smooth path, so overlaps don't darken
    // into beads; the pen keeps its pressure-shaped segments.
    if (it.tool !== "pen" && p.length > 3) {
      let avg = 0;
      for (let i = 2; i < p.length; i += 3) avg += p[i];
      avg /= p.length / 3;
      g.lineWidth = it.w * (it.tool === "pencil" ? 0.55 + avg * 0.7 : 1);
      g.beginPath();
      g.moveTo(p[0] * W, p[1] * H);
      for (let i = 3; i < p.length - 3; i += 3) g.quadraticCurveTo(p[i] * W, p[i + 1] * H, ((p[i] + p[i + 3]) / 2) * W, ((p[i + 1] + p[i + 4]) / 2) * H);
      g.lineTo(p[p.length - 3] * W, p[p.length - 2] * H);
      g.stroke();
      g.restore();
      return;
    }
    for (let i = 3; i < p.length; i += 3) {
      const pr = it.tool === "pen" ? 0.35 + p[i + 2] * 1.3 : it.tool === "pencil" ? 0.55 + p[i + 2] * 0.7 : 1;
      g.lineWidth = it.w * pr;
      g.beginPath();
      const mx0 = i >= 6 ? (p[i - 6] + p[i - 3]) / 2 : p[i - 3];
      const my0 = i >= 6 ? (p[i - 5] + p[i - 2]) / 2 : p[i - 2];
      const mx1 = (p[i - 3] + p[i]) / 2;
      const my1 = (p[i - 2] + p[i + 1]) / 2;
      g.moveTo(mx0 * W, my0 * H);
      g.quadraticCurveTo(p[i - 3] * W, p[i - 2] * H, mx1 * W, my1 * H);
      g.stroke();
    }
  } else if (it.k === "shape") {
    g.strokeStyle = it.color;
    g.lineWidth = it.w;
    g.lineCap = "round";
    const [x1, y1, x2, y2] = [it.x1 * W, it.y1 * H, it.x2 * W, it.y2 * H];
    g.beginPath();
    if (it.shape === "rect") g.rect(Math.min(x1, x2), Math.min(y1, y2), Math.abs(x2 - x1), Math.abs(y2 - y1));
    else if (it.shape === "ellipse") g.ellipse((x1 + x2) / 2, (y1 + y2) / 2, Math.abs(x2 - x1) / 2 || 1, Math.abs(y2 - y1) / 2 || 1, 0, 0, Math.PI * 2);
    else {
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
      if (it.shape === "arrow") {
        const a = Math.atan2(y2 - y1, x2 - x1);
        const s = 14 + it.w * 2;
        g.moveTo(x2, y2);
        g.lineTo(x2 - s * Math.cos(a - 0.45), y2 - s * Math.sin(a - 0.45));
        g.moveTo(x2, y2);
        g.lineTo(x2 - s * Math.cos(a + 0.45), y2 - s * Math.sin(a + 0.45));
      }
    }
    g.stroke();
  } else if (it.k === "text") {
    g.fillStyle = it.color;
    g.font = `600 ${it.size}px system-ui, sans-serif`;
    it.text.split("\n").forEach((l, i) => g.fillText(l, it.x * W, it.y * H + i * it.size * 1.2));
  } else if (it.k === "note") {
    const x = it.x * W;
    const y = it.y * H;
    g.shadowColor = "rgba(0,0,0,0.2)";
    g.shadowBlur = 14;
    g.shadowOffsetY = 6;
    g.fillStyle = it.color;
    g.fillRect(x, y, 0.16 * W, 0.2 * H);
    g.shadowColor = "transparent";
    g.fillStyle = "#2a2410";
    g.font = "600 24px system-ui, sans-serif";
    const words = it.text.split(/\s+/);
    let line = "";
    let ly = y + 40;
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (g.measureText(test).width > 0.16 * W - 30 && line) {
        g.fillText(line, x + 15, ly);
        line = w;
        ly += 30;
      } else line = test;
    }
    if (line) g.fillText(line, x + 15, ly);
  } else if (it.k === "graph") {
    const [l, r] = [Math.min(it.x1, it.x2) * W, Math.max(it.x1, it.x2) * W];
    const [t, b] = [Math.min(it.y1, it.y2) * H, Math.max(it.y1, it.y2) * H];
    let f: ((x: number) => number) | null = null;
    try {
      f = compile(it.expr);
    } catch {}
    const N = 240;
    const xs = Array.from({ length: N + 1 }, (_, i) => it.xmin + ((it.xmax - it.xmin) * i) / N);
    const ys = f ? xs.map((x) => f!(x)) : [];
    const fin = ys.filter((v) => Number.isFinite(v));
    let ymin = fin.length ? Math.min(...fin) : -1;
    let ymax = fin.length ? Math.max(...fin) : 1;
    if (ymax - ymin < 1e-6) {
      ymin -= 1;
      ymax += 1;
    }
    const pad = (ymax - ymin) * 0.08;
    ymin -= pad;
    ymax += pad;
    const X = (x: number) => l + ((x - it.xmin) / (it.xmax - it.xmin)) * (r - l);
    const Y = (y: number) => b - ((y - ymin) / (ymax - ymin)) * (b - t);
    g.fillStyle = "rgba(255,255,255,0.85)";
    g.fillRect(l, t, r - l, b - t);
    g.strokeStyle = "rgba(60,90,160,0.18)";
    g.lineWidth = 1;
    g.strokeRect(l, t, r - l, b - t);
    g.strokeStyle = "rgba(20,20,40,0.55)";
    g.lineWidth = 1.5;
    g.beginPath();
    if (it.xmin < 0 && it.xmax > 0) {
      g.moveTo(X(0), t);
      g.lineTo(X(0), b);
    }
    if (ymin < 0 && ymax > 0) {
      g.moveTo(l, Y(0));
      g.lineTo(r, Y(0));
    }
    g.stroke();
    g.strokeStyle = it.color;
    g.lineWidth = 3;
    g.beginPath();
    let pen = false;
    ys.forEach((v, i) => {
      if (!Number.isFinite(v)) return void (pen = false);
      if (pen) g.lineTo(X(xs[i]), Y(v));
      else g.moveTo(X(xs[i]), Y(v));
      pen = true;
    });
    g.stroke();
    g.fillStyle = "#1c1c28";
    g.font = "600 22px system-ui, sans-serif";
    g.fillText(f ? `y = ${it.expr.replace(/^\s*y\s*=\s*/i, "")}` : `Can't draw “${it.expr}”`, l + 10, t + 28);
  }
  g.restore();
}

export function SmartBoard({ doc, dispatch, readOnly, className, title }: { doc: BoardDoc; dispatch: (op: BoardOp) => void; readOnly?: boolean; className?: string; title?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [tool, setTool] = useState<Tool>("pen");
  const [paper, setPaper] = useState<Paper>("plain");
  const [color, setColor] = useState(INKS[0]);
  const [width, setWidth] = useState(4);
  const [page, setPage] = useState(0);
  const [draft, setDraft] = useState<Item | null>(null);
  const [typing, setTyping] = useState<{ k: "text" | "note" | "graph"; x: number; y: number; x2?: number; y2?: number; value: string } | null>(null);
  const [penSeen, setPenSeen] = useState(false);
  const undo = useRef<{ undo: BoardOp; redo: BoardOp }[]>([]);
  const redo = useRef<{ undo: BoardOp; redo: BoardOp }[]>([]);
  const lastPen = useRef(0);
  const active = useRef<number | null>(null);
  const [eraserSize, setEraserSize] = useState(22);
  const [eraserMode, setEraserMode] = useState<"part" | "whole">("part");
  const ring = useRef<HTMLDivElement>(null);
  const cache = useRef<HTMLCanvasElement | null>(null);
  // An eraser drag works on its own copy of the page and sends it at most every 50 ms; it undoes in one step.
  const rub = useRef<{ before: Item[]; work: Item[]; last: { x: number; y: number }; sent: number; timer: number } | null>(null);
  const pg = Math.min(page, doc.pages.length - 1);
  const items = doc.pages[pg];
  const inks = paper === "chalk" ? CHALK : INKS;

  // The paper and finished items are drawn once into a cache; while drawing, only the new stroke is added on top.
  useEffect(() => {
    const c = canvas.current;
    const g = c?.getContext("2d");
    if (!c || !g) return;
    const k = cache.current ?? document.createElement("canvas");
    k.width = W;
    k.height = H;
    cache.current = k;
    const kg = k.getContext("2d");
    if (!kg) return;
    drawPaper(kg, paper);
    for (const it of items ?? []) drawItem(kg, it);
    g.drawImage(k, 0, 0);
  }, [items, paper]);
  useEffect(() => {
    const c = canvas.current;
    const g = c?.getContext("2d");
    if (!c || !g || !cache.current) return;
    g.drawImage(cache.current, 0, 0);
    if (draft) drawItem(g, draft);
  }, [draft]);

  const doOp = (op: BoardOp, inverse: BoardOp) => {
    dispatch(op);
    undo.current = [...undo.current.slice(-99), { undo: inverse, redo: op }];
    redo.current = [];
  };
  const add = (item: Item) => doOp({ t: "add", page: pg, item }, { t: "remove", page: pg, id: item.id });
  const pos = (e: RPointerEvent) => {
    const r = canvas.current!.getBoundingClientRect();
    return { x: Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), y: Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)) };
  };
  const ignore = (e: RPointerEvent) => {
    if (e.pointerType === "pen") {
      lastPen.current = performance.now();
      if (!penSeen) setPenSeen(true);
    }
    return readOnly || (e.pointerType === "touch" && performance.now() - lastPen.current < 1500);
  };

  const onDown = (e: RPointerEvent<HTMLCanvasElement>) => {
    if (ignore(e) || active.current !== null) return;
    const p = pos(e);
    if (tool === "text" || tool === "note") return setTyping({ k: tool, x: p.x, y: p.y, value: "" });
    e.currentTarget.setPointerCapture(e.pointerId);
    active.current = e.pointerId;
    const pr = e.pointerType === "pen" ? e.pressure || 0.5 : 0.5;
    if (tool === "pen" || tool === "mono" || tool === "pencil" || tool === "highlighter") setDraft({ k: "stroke", id: uid(), tool, color, w: tool === "highlighter" ? 22 : tool === "pencil" ? Math.max(2, width * 0.8) : width, pts: [p.x, p.y, pr] });
    else if (tool === "eraser") {
      rub.current = { before: items ?? [], work: items ?? [], last: p, sent: 0, timer: 0 };
      erase(p, p);
    }
    else if (tool === "graph") setDraft({ k: "shape", id: uid(), shape: "rect", color: "#8e4ec6", w: 2, x1: p.x, y1: p.y, x2: p.x, y2: p.y });
    else setDraft({ k: "shape", id: uid(), shape: tool, color, w: width, x1: p.x, y1: p.y, x2: p.x, y2: p.y });
  };
  const onMove = (e: RPointerEvent<HTMLCanvasElement>) => {
    if (tool === "eraser") moveRing(e);
    if (active.current !== e.pointerId) return;
    const p = pos(e);
    if (tool === "eraser" && rub.current) {
      erase(rub.current.last, p);
      rub.current.last = p;
      return;
    }
    if (!draft) return;
    if (draft.k === "stroke") {
      const pr = e.pointerType === "pen" ? e.pressure || 0.5 : 0.5;
      const n = draft.pts.length;
      if (Math.hypot(p.x - draft.pts[n - 3], p.y - draft.pts[n - 2]) < 0.0015) return;
      setDraft({ ...draft, pts: [...draft.pts, p.x, p.y, pr] });
    } else if (draft.k === "shape") setDraft({ ...draft, x2: p.x, y2: p.y });
  };
  const onUp = (e: RPointerEvent<HTMLCanvasElement>) => {
    if (active.current !== e.pointerId) return;
    active.current = null;
    if (rub.current) {
      const r = rub.current;
      rub.current = null;
      window.clearTimeout(r.timer);
      if (r.work !== r.before) {
        dispatch({ t: "setPage", page: pg, items: r.work });
        undo.current = [...undo.current.slice(-99), { undo: { t: "setPage", page: pg, items: r.before }, redo: { t: "setPage", page: pg, items: r.work } }];
        redo.current = [];
      }
      return;
    }
    if (!draft) return;
    if (tool === "graph" && draft.k === "shape") {
      const big = Math.abs(draft.x2 - draft.x1) > 0.08 && Math.abs(draft.y2 - draft.y1) > 0.08;
      setTyping({ k: "graph", x: big ? draft.x1 : draft.x1 - 0.15, y: big ? draft.y1 : draft.y1 - 0.15, x2: big ? draft.x2 : draft.x1 + 0.15, y2: big ? draft.y2 : draft.y1 + 0.15, value: "y = sin(x)" });
    } else if (draft.k !== "shape" || Math.hypot(draft.x2 - draft.x1, draft.y2 - draft.y1) > 0.005) add(draft);
    setDraft(null);
  };
  /** Erases along the path from a to b (in steps, so a fast stroke leaves no gaps). */
  const erase = (a: { x: number; y: number }, b: { x: number; y: number }) => {
    const r = rub.current;
    if (!r) return;
    const dist = Math.hypot((b.x - a.x) * W, (b.y - a.y) * H);
    const n = Math.max(1, Math.ceil(dist / Math.max(2, eraserSize / 2)));
    let work = r.work;
    for (let i = 1; i <= n || (i === 1 && n === 0); i++) {
      const x = a.x + ((b.x - a.x) * i) / n;
      const y = a.y + ((b.y - a.y) * i) / n;
      if (eraserMode === "part") work = eraseAt(work, x, y, eraserSize) ?? work;
      else {
        const hitOne = [...work].reverse().find((it) => hit(it, x, y, eraserSize / W));
        if (hitOne) work = work.filter((it) => it.id !== hitOne.id);
      }
    }
    if (work === r.work) return;
    r.work = work;
    const send = () => {
      if (!rub.current) return;
      rub.current.sent = performance.now();
      dispatch({ t: "setPage", page: pg, items: rub.current.work });
    };
    window.clearTimeout(r.timer);
    if (performance.now() - r.sent > 50) send();
    else r.timer = window.setTimeout(send, 50);
  };
  /** The round eraser preview follows the pointer, at the eraser's real size. */
  const moveRing = (e: RPointerEvent<HTMLCanvasElement>) => {
    const el = ring.current;
    const c = canvas.current;
    if (!el || !c) return;
    const rect = c.getBoundingClientRect();
    const d = ((eraserSize * 2) / W) * rect.width;
    el.style.width = el.style.height = `${d}px`;
    el.style.transform = `translate(${e.clientX - rect.left - d / 2}px, ${e.clientY - rect.top - d / 2}px)`;
    el.style.opacity = "1";
  };
  const commitTyping = () => {
    if (!typing) return;
    const v = typing.value.trim();
    if (v) {
      if (typing.k === "text") add({ k: "text", id: uid(), x: typing.x, y: typing.y, text: v, color, size: 34 });
      else if (typing.k === "note") add({ k: "note", id: uid(), x: Math.min(typing.x, 0.83), y: Math.min(typing.y, 0.79), text: v, color: ["#ffe98a", "#ffc6d9", "#bff0c8", "#c9e4ff"][(items?.length ?? 0) % 4] });
      else add({ k: "graph", id: uid(), expr: v, color: "#2f6fdc", x1: typing.x, y1: typing.y, x2: typing.x2 ?? typing.x + 0.3, y2: typing.y2 ?? typing.y + 0.3, xmin: -10, xmax: 10 });
    }
    setTyping(null);
  };
  const doUndo = () => {
    const e = undo.current.pop();
    if (!e) return;
    dispatch(e.undo);
    redo.current.push(e);
  };
  const doRedo = () => {
    const e = redo.current.pop();
    if (!e) return;
    dispatch(e.redo);
    undo.current.push(e);
  };
  const clearPage = () => {
    if (!items?.length) return;
    doOp({ t: "clear", page: pg }, { t: "setPage", page: pg, items });
  };
  const exportPng = () => {
    const c = canvas.current;
    if (!c) return;
    const a = document.createElement("a");
    a.href = c.toDataURL("image/png");
    a.download = `${title ?? "Wisdawn board"} page ${pg + 1}.png`.replace(/[^\p{L}\p{N} ._-]/gu, "");
    a.click();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input,textarea")) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) doRedo();
        else doUndo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });


  return (
    <div className={cn("grid gap-2", className)}>
      {!readOnly ? (
        <div className="glass flex flex-wrap items-center gap-1 rounded-2xl p-1.5" role="toolbar" aria-label="Page">
          <select
            value={paper}
            onChange={(e) => {
              setPaper(e.target.value as Paper);
              setColor(e.target.value === "chalk" ? CHALK[0] : INKS[0]);
            }} aria-label="Page" className="h-9 rounded-xl bg-subtle px-2 text-small font-bold">
            <option value="plain">Plain</option>
            <option value="grid">Squared</option>
            <option value="lined">Lined</option>
            <option value="dots">Dotted</option>
            <option value="chalk">Chalkboard</option>
          </select>
          <span className="ml-auto flex items-center gap-1">
            <button type="button" aria-label="Undo" title="Undo (Ctrl+Z)" onClick={doUndo} className="grid size-10 place-items-center rounded-xl hover:bg-subtle">
              <Undo2 className="size-5" aria-hidden />
            </button>
            <button type="button" aria-label="Redo" title="Redo (Ctrl+Shift+Z)" onClick={doRedo} className="grid size-10 place-items-center rounded-xl hover:bg-subtle">
              <Redo2 className="size-5" aria-hidden />
            </button>
            <button type="button" aria-label="Clear this page" onClick={clearPage} className="grid size-10 place-items-center rounded-xl hover:bg-subtle">
              <Trash2 className="size-5" aria-hidden />
            </button>
            <button type="button" aria-label="Save page as an image" onClick={exportPng} className="grid size-10 place-items-center rounded-xl hover:bg-subtle">
              <Download className="size-5" aria-hidden />
            </button>
          </span>
        </div>
      ) : null}
      <div className="relative">
        <canvas
          ref={canvas}
          width={W}
          height={H}
          className={cn("block aspect-video w-full touch-none rounded-2xl shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08),0_12px_40px_-18px_rgba(0,0,0,0.45)]", tool === "eraser" ? "cursor-none" : tool === "text" || tool === "note" ? "cursor-text" : "cursor-crosshair")}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onPointerLeave={() => ring.current && (ring.current.style.opacity = "0")}
          aria-label={`${title ?? "Smart board"}, page ${pg + 1} of ${doc.pages.length}. ${items?.length ?? 0} items.`}
          role="img"
        />
        {tool === "eraser" && !readOnly ? (
          <div ref={ring} aria-hidden className="pointer-events-none absolute left-0 top-0 rounded-full border-2 border-[#1c1c28]/70 bg-white/35 opacity-0 shadow-[0_0_0_1px_rgba(255,255,255,0.8)] transition-opacity" />
        ) : null}
        {!readOnly ? (
          <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
            <div className="pointer-events-auto">
              <PenTray tool={tool} color={color} width={width} inks={inks} onTool={(t) => setTool(t)} onColor={setColor} onWidth={setWidth} eraserSize={eraserSize} eraserMode={eraserMode} onEraserSize={setEraserSize} onEraserMode={setEraserMode} />
            </div>
          </div>
        ) : null}
        {typing ? (
          <div className="absolute z-10 grid w-[min(360px,80%)] gap-1.5 rounded-2xl bg-surface p-2 shadow-xl ring-1 ring-line" style={{ left: `${Math.min(typing.x, 0.7) * 100}%`, top: `${Math.min(typing.y, 0.75) * 100}%` }}>
            {typing.k === "graph" ? <p className="text-caption font-bold text-fg-2">Function of x, e.g. y = x² − 2x or y = 3sin(x)</p> : null}
            {typing.k === "text" ? (
              <div className="flex flex-wrap gap-1">
                {SYMBOLS.map((sy) => (
                  <button key={sy} type="button" onClick={() => setTyping({ ...typing, value: typing.value + sy })} className="h-7 min-w-7 rounded-md bg-subtle px-1 text-small font-bold">
                    {sy}
                  </button>
                ))}
              </div>
            ) : null}
            <textarea
              autoFocus
              value={typing.value}
              onChange={(e) => setTyping({ ...typing, value: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  commitTyping();
                }
                if (e.key === "Escape") setTyping(null);
              }}
              rows={typing.k === "note" ? 3 : 2}
              aria-label={typing.k === "graph" ? "Function to draw" : typing.k === "note" ? "Sticky note text" : "Text"}
              className="w-full rounded-xl border-2 border-line bg-elevated p-2 font-semibold outline-none focus:border-ink"
            />
            <div className="flex justify-end gap-1.5">
              <button type="button" onClick={() => setTyping(null)} className="h-8 rounded-lg px-3 text-small font-bold">
                Cancel
              </button>
              <button type="button" onClick={commitTyping} className="h-8 rounded-lg bg-brand px-3 text-small font-bold text-white">
                {typing.k === "graph" ? "Draw" : "Add"}
              </button>
            </div>
          </div>
        ) : null}
      </div>
      <div className="flex flex-wrap items-center gap-2 text-small font-bold">
        <button type="button" aria-label="Previous page" disabled={pg === 0} onClick={() => setPage(pg - 1)} className="grid size-9 place-items-center rounded-full bg-subtle disabled:opacity-40">
          <ChevronLeft className="size-4" aria-hidden />
        </button>
        <span className="tabular-nums">
          Page {pg + 1} of {doc.pages.length}
        </span>
        <button type="button" aria-label="Next page" disabled={pg >= doc.pages.length - 1} onClick={() => setPage(pg + 1)} className="grid size-9 place-items-center rounded-full bg-subtle disabled:opacity-40">
          <ChevronRight className="size-4" aria-hidden />
        </button>
        {!readOnly ? (
          <button
            type="button"
            onClick={() => {
              dispatch({ t: "page" });
              setPage(doc.pages.length);
            }}
            className="inline-flex h-9 items-center gap-1 rounded-full bg-subtle px-3"
          >
            <Plus className="size-4" aria-hidden /> New page
          </button>
        ) : (
          <span className="text-fg-3">The teacher controls the board</span>
        )}
        <span className="ml-auto text-caption font-semibold text-fg-3">{penSeen ? "Stylus detected: pressure on, palm rejection on" : "Works with mouse, touch and stylus"}</span>
      </div>
    </div>
  );
}

/** A personal board kept on this device. */
export function useLocalBoard(id: string) {
  const key = `wisdawn-board:${id}`;
  const [doc, setDoc] = useState<BoardDoc>({ pages: [[]] });
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const d = JSON.parse(raw) as BoardDoc;
        const t = window.setTimeout(() => setDoc(applyOp({ pages: [[]] }, { t: "load", doc: d })), 0);
        return () => window.clearTimeout(t);
      }
    } catch {}
  }, [key]);
  const dispatch = (op: BoardOp) =>
    setDoc((d) => {
      const n = applyOp(d, op);
      try {
        localStorage.setItem(key, JSON.stringify(n));
      } catch {}
      return n;
    });
  return { doc, dispatch };
}
