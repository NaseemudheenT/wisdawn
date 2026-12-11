"use client";

import { useEffect, useRef } from "react";

/**
 * Rain, storms and snow drawn on one canvas behind the app.
 * Reads the weather from <html data-weather> and follows it when it changes.
 * Rain falls in slanted streaks with small splashes at the street; storms bring
 * heavier rain and lightning; snow drifts and sways. Pauses when the tab is hidden
 * and draws nothing with Reduce motion.
 */

type Drop = { x: number; y: number; len: number; v: number; o: number };
type Flake = { x: number; y: number; r: number; v: number; phase: number; sway: number; o: number };
type Splash = { x: number; y: number; t: number };

export function WeatherCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const root = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let w = 0;
    let h = 0;
    let raf = 0;
    let last = performance.now();
    let drops: Drop[] = [];
    let flakes: Flake[] = [];
    const splashes: Splash[] = [];
    let mode = "";
    let flashUntil = 0;
    let nextFlash = performance.now() + 4000;
    let bolt: { x: number; points: [number, number][] } | null = null;

    const resize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    const makeRain = (n: number) =>
      Array.from({ length: n }, () => ({ x: Math.random() * (w + 200) - 100, y: Math.random() * h, len: 12 + Math.random() * 16, v: 950 + Math.random() * 500, o: 0.25 + Math.random() * 0.35 }));
    const makeSnow = (n: number) =>
      Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, r: 0.8 + Math.random() * 2.6, v: 22 + Math.random() * 46, phase: Math.random() * Math.PI * 2, sway: 10 + Math.random() * 26, o: 0.55 + Math.random() * 0.45 }));

    const setup = () => {
      const weather = root.dataset.weather ?? "clear";
      const next = reduce.matches ? "none" : weather;
      if (next === mode) return;
      mode = next;
      drops = mode === "rain" ? makeRain(Math.round((w * h) / 5200)) : mode === "storm" ? makeRain(Math.round((w * h) / 3000)) : [];
      flakes = mode === "snow" ? makeSnow(Math.round((w * h) / 7500)) : [];
      if (!drops.length && !flakes.length) ctx.clearRect(0, 0, w, h);
    };

    const makeBolt = () => {
      const x = w * (0.2 + Math.random() * 0.6);
      const points: [number, number][] = [[x, 0]];
      let cx = x;
      for (let y = 0; y < h * 0.55; y += 18 + Math.random() * 22) {
        cx += (Math.random() - 0.5) * 46;
        points.push([cx, y]);
      }
      return { x, points };
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!drops.length && !flakes.length) return;
      ctx.clearRect(0, 0, w, h);
      const night = root.classList.contains("dark");

      if (drops.length) {
        const wind = mode === "storm" ? 0.32 : 0.18;
        ctx.strokeStyle = night ? "rgb(170 190 255)" : "rgb(196 212 238)";
        ctx.lineWidth = 1.1;
        ctx.lineCap = "round";
        for (const d of drops) {
          d.y += d.v * dt;
          d.x += d.v * wind * dt;
          if (d.y > h) {
            if (Math.random() < 0.25) splashes.push({ x: d.x, y: h - 4 - Math.random() * h * 0.06, t: 0 });
            d.y = -d.len;
            d.x = Math.random() * (w + 200) - 200;
          }
          ctx.globalAlpha = d.o;
          ctx.beginPath();
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(d.x - d.len * wind, d.y - d.len);
          ctx.stroke();
        }
        ctx.lineWidth = 1;
        for (let i = splashes.length - 1; i >= 0; i -= 1) {
          const sp = splashes[i];
          sp.t += dt;
          if (sp.t > 0.35) {
            splashes.splice(i, 1);
            continue;
          }
          ctx.globalAlpha = 0.45 * (1 - sp.t / 0.35);
          ctx.beginPath();
          ctx.ellipse(sp.x, sp.y, 2 + sp.t * 22, 0.8 + sp.t * 5, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      if (flakes.length) {
        ctx.fillStyle = "#ffffff";
        for (const f of flakes) {
          f.phase += dt * 0.9;
          f.y += f.v * dt;
          const x = f.x + Math.sin(f.phase) * f.sway;
          if (f.y > h + 4) {
            f.y = -4;
            f.x = Math.random() * w;
          }
          ctx.globalAlpha = f.o * (night ? 0.85 : 1);
          ctx.beginPath();
          ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (mode === "storm") {
        if (now > nextFlash) {
          flashUntil = now + 140 + Math.random() * 160;
          bolt = makeBolt();
          root.style.setProperty("--flash", "1");
          nextFlash = now + 6000 + Math.random() * 9000;
        }
        if (now < flashUntil && bolt) {
          ctx.globalAlpha = 0.9;
          ctx.strokeStyle = "#eef2ff";
          ctx.lineWidth = 2.2;
          ctx.shadowColor = "#b9c8ff";
          ctx.shadowBlur = 18;
          ctx.beginPath();
          bolt.points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
          ctx.stroke();
          ctx.shadowBlur = 0;
        } else if (bolt) {
          bolt = null;
          root.style.setProperty("--flash", "0");
        }
      }
      ctx.globalAlpha = 1;
    };

    resize();
    setup();
    raf = requestAnimationFrame(frame);
    const observer = new MutationObserver(setup);
    observer.observe(root, { attributes: true, attributeFilter: ["data-weather"] });
    const onVisible = () => {
      cancelAnimationFrame(raf);
      if (document.visibilityState === "visible") {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    const onResize = () => {
      resize();
      mode = "";
      setup();
    };
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisible);
    reduce.addEventListener("change", setup);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisible);
      reduce.removeEventListener("change", setup);
    };
  }, []);

  return <canvas ref={ref} className="wx-canvas absolute inset-0 size-full" aria-hidden />;
}
