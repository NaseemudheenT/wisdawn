"use client";

import { useEffect, useRef, type RefObject } from "react";

/**
 * The opening of the Wisdawn intro: thousands of stars fly in from deep space and assemble into the word
 * "Wisdawn", a burst of light and a shockwave ring land as the last stars arrive, and the word keeps shimmering
 * like a constellation. Drawn on a canvas in the app (no video, no image). Reduced motion shows the finished word.
 */
export function CosmicLogo({ word = "Wisdawn", anchor, className }: { word?: string; anchor?: RefObject<HTMLElement | null>; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = cv.clientWidth;
    const H = cv.clientHeight;
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    ctx.scale(dpr, dpr);

    // Where the stars land: the pixels of the word, sampled from an off-screen drawing.
    const off = document.createElement("canvas");
    off.width = W;
    off.height = H;
    const o = off.getContext("2d")!;
    const family = getComputedStyle(document.documentElement).getPropertyValue("--font-display").trim() || "system-ui, sans-serif";
    // The word lands in the anchor's box (the scene's art spot); without one, in the middle.
    const box = (() => {
      const a = anchor?.current?.getBoundingClientRect();
      const c = cv.getBoundingClientRect();
      return a ? { x: a.left - c.left, y: a.top - c.top, w: a.width, h: a.height } : { x: 0, y: 0, w: W, h: H };
    })();
    const cx = box.x + box.w / 2;
    const cy = box.y + box.h / 2;
    let size = Math.min(box.h * 0.62, box.w / (word.length * 0.6));
    o.font = `800 ${size}px ${family}`;
    const measured = o.measureText(word).width;
    if (measured > box.w * 0.92) size *= (box.w * 0.92) / measured;
    o.font = `800 ${size}px ${family}`;
    o.textAlign = "center";
    o.textBaseline = "middle";
    o.fillStyle = "#fff";
    o.fillText(word, cx, cy);
    const data = o.getImageData(0, 0, W, H).data;
    const step = Math.max(2, Math.round(Math.sqrt((box.w * box.h) / 30000)));
    const targets: [number, number][] = [];
    for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) if (data[(y * W + x) * 4 + 3] > 140) targets.push([x, y]);
    const pick = targets.length > 3600 ? targets.filter((_, k) => k % Math.ceil(targets.length / 3600) === 0) : targets;

    type P = { tx: number; ty: number; sx: number; sy: number; sz: number; delay: number; hue: number; tw: number };
    const ps: P[] = pick.map(([tx, ty]) => {
      const a = Math.random() * Math.PI * 2;
      const r = Math.max(W, H) * (0.6 + Math.random() * 0.9);
      return { tx, ty, sx: cx + Math.cos(a) * r, sy: cy + Math.sin(a) * r, sz: 0.2 + Math.random() * 0.8, delay: Math.random() * 0.9, hue: Math.random(), tw: Math.random() * Math.PI * 2 };
    });
    const field = Array.from({ length: 220 }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.2 + 0.2, tw: Math.random() * 6 }));
    const color = (h: number, a: number) => (h < 0.55 ? `rgba(255,255,255,${a})` : h < 0.8 ? `rgba(190,200,255,${a})` : `rgba(255,221,160,${a})`);
    const ease = (t: number) => 1 - Math.pow(1 - t, 3);
    const FLY = 2.4;
    const t0 = performance.now();
    let raf = 0;
    const frame = (now: number) => {
      const t = reduce ? 10 : (now - t0) / 1000;
      ctx.clearRect(0, 0, W, H);
      for (const s of field) {
        ctx.fillStyle = `rgba(255,255,255,${0.25 + 0.35 * Math.abs(Math.sin(t * 1.3 + s.tw))})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalCompositeOperation = "lighter";
      for (const p of ps) {
        const k = Math.min(1, Math.max(0, (t - p.delay) / FLY));
        const e = ease(k);
        const x = p.sx + (p.tx - p.sx) * e;
        const y = p.sy + (p.ty - p.sy) * e;
        // a streak while flying, a twinkling dot once landed
        if (k < 1) {
          const px = p.sx + (p.tx - p.sx) * ease(Math.max(0, k - 0.06));
          const py = p.sy + (p.ty - p.sy) * ease(Math.max(0, k - 0.06));
          ctx.strokeStyle = color(p.hue, 0.25 + 0.5 * k);
          ctx.lineWidth = 0.6 + p.sz;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(x, y);
          ctx.stroke();
        } else {
          const a = 0.7 + 0.3 * Math.sin(t * 3 + p.tw);
          ctx.fillStyle = color(p.hue, a);
          ctx.beginPath();
          ctx.arc(x, y, step * 0.42 + p.sz * 0.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalCompositeOperation = "source-over";
      // the burst of light and the shockwave as the word completes
      const b = t - (FLY + 0.75);
      if (b > 0 && b < 1.6) {
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * 0.55);
        const a = Math.max(0, 0.55 * (1 - b / 1.6));
        g.addColorStop(0, `rgba(255,240,210,${a})`);
        g.addColorStop(0.35, `rgba(154,134,255,${a * 0.5})`);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = `rgba(200,210,255,${Math.max(0, 0.7 * (1 - b / 1.2))})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(cx, cy, b * W * 0.6, b * H * 0.5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (!reduce) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [word, anchor]);
  return <canvas ref={ref} role="img" aria-label={word} className={className ?? "block h-full w-full"} />;
}
