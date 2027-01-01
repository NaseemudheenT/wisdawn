"use client";

import { useEffect, useRef } from "react";

/**
 * Rain, storms and snow drawn on one canvas behind the app.
 * Reads the weather from <html data-weather> and follows it when it changes.
 * Rain falls in slanted streaks with small splashes at the street; storms bring
 * heavier rain and lightning; snow drifts and sways. Pauses when the tab is hidden
 * and draws nothing with Reduce motion.
 */

type Drop = { x: number; y: number; len: number; v: number; o: number; z: number; k: number; lw: number };
type Flake = { x: number; y: number; r: number; v: number; phase: number; sway: number; o: number; z: number; f2: number; spin: number };
type Splash = { x: number; y: number; t: number };
type Leaf = { x: number; y: number; r: number; v: number; spin: number; a: number; c: string; sway: number; phase: number };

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
    let rainT = 0;
    let flakes: Flake[] = [];
    let leaves: Leaf[] = [];
    const splashes: Splash[] = [];
    let mode = "";
    let flashUntil = 0;
    let nextFlash = performance.now() + 4000;
    let bolt: { x: number; points: [number, number][] } | null = null;

    const resize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    // Rain in depth: far drops are short, thin, faint and slow; near drops long, bright and fast. Each falls at
    // its own slightly different angle, and gusts of wind swing them together, so nothing moves in lockstep.
    const makeRain = (n: number) =>
      Array.from({ length: n }, () => {
        const z = Math.random() ** 1.6;
        return { x: Math.random() * (w + 200) - 100, y: Math.random() * h, z, len: 7 + z * 28, v: 520 + z * 980 + Math.random() * 120, o: 0.1 + z * 0.5, k: 0.8 + Math.random() * 0.4, lw: 0.6 + z * 1.3 };
      });
    // Snow in depth, like a camera with shallow focus: most flakes are far away (tiny, faint, slow, almost still in the
    // wind), some are in the middle (soft round flakes), and a few drift right past the lens, large, out of focus and
    // quick. Each tumbles on two wobbles of its own, and the wind carries the near ones furthest.
    const makeSnow = (n: number) =>
      Array.from({ length: n }, () => {
        const z = Math.random() ** 2.2;
        const near = z > 0.92;
        return {
          x: Math.random() * (w + 120) - 60,
          y: Math.random() * h,
          z,
          r: near ? 5 + Math.random() * 7 : 0.6 + z * 3.4,
          v: 14 + z * 70 + Math.random() * 10,
          phase: Math.random() * Math.PI * 2,
          f2: 0.6 + Math.random() * 1.2,
          sway: 6 + z * 30 + Math.random() * 10,
          spin: 0.5 + Math.random() * 0.9,
          o: near ? 0.22 + Math.random() * 0.2 : 0.35 + z * 0.6,
        };
      });
    // Soft flake sprites, drawn once: a sharp small flake, a soft round one and a wide out-of-focus disc.
    const sprite = (soft: number) => {
      const c = document.createElement("canvas");
      c.width = c.height = 64;
      const g = c.getContext("2d");
      if (g) {
        const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, "rgba(255,255,255,1)");
        gr.addColorStop(Math.max(0.05, 0.55 - soft * 0.45), "rgba(255,255,255,0.9)");
        gr.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = gr;
        g.fillRect(0, 0, 64, 64);
      }
      return c;
    };
    const sprites = [sprite(0), sprite(0.55), sprite(1)];

    const makeLeaves = (n: number, petals: boolean) =>
      Array.from({ length: n }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: petals ? 3 + Math.random() * 3 : 5 + Math.random() * 5,
        v: petals ? 24 + Math.random() * 30 : 36 + Math.random() * 40,
        spin: (Math.random() - 0.5) * 3,
        a: Math.random() * Math.PI * 2,
        c: petals ? ["#fff1f4", "#ffe4ea", "#fffaf0"][Math.floor(Math.random() * 3)] : ["#d9822b", "#c4622d", "#e0b45c", "#a8501d"][Math.floor(Math.random() * 4)],
        sway: 20 + Math.random() * 40,
        phase: Math.random() * Math.PI * 2,
      }));

    const setup = () => {
      const weather = root.dataset.weather ?? "clear";
      const extra = "";
      const next = reduce.matches ? "none" : `${weather}${extra}`;
      if (next === mode) return;
      mode = next;
      const light = root.classList.contains("smooth") ? 0.6 : 1;
      drops = weather === "rain" ? makeRain(Math.round(((w * h) / 5200) * light)) : weather === "storm" ? makeRain(Math.round(((w * h) / 3000) * light)) : [];
      flakes = weather === "snow" ? makeSnow(Math.round(((w * h) / 4200) * light)) : [];
      leaves = extra ? makeLeaves(Math.round((w * h) / 40000), extra === "petals") : [];
      if (reduce.matches) drops = flakes = leaves = [];
      if (!drops.length && !flakes.length && !leaves.length) ctx.clearRect(0, 0, w, h);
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

    let windK = 1;
    let windAt = -1e9;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!drops.length && !flakes.length && !leaves.length) return;
      ctx.clearRect(0, 0, w, h);
      // Reading styles every frame forces the browser to recalculate them; the wind changes slowly, so read it twice a second.
      if (now - windAt > 500) {
        windAt = now;
        windK = Number(getComputedStyle(root).getPropertyValue("--wind")) || 1;
      }
      const night = root.classList.contains("dark");

      if (drops.length) {
        rainT += dt;
        const gust = 1 + 0.28 * Math.sin(rainT * 0.6) + 0.12 * Math.sin(rainT * 2.1 + 1.3);
        const wind = (mode.startsWith("storm") ? 0.32 : 0.16) * windK * gust;
        ctx.strokeStyle = night ? "rgb(170 190 255)" : "rgb(196 212 238)";
        ctx.lineCap = "round";
        // Drops are drawn in four depth layers, one stroke per layer (not one per drop): the same look for a
        // fraction of the work, which keeps iPads and older laptops smooth in the rain.
        for (let b = 0; b < 4; b += 1) {
          ctx.globalAlpha = 0.1 + ((b + 0.5) / 4) * 0.5;
          ctx.lineWidth = 0.6 + ((b + 0.5) / 4) * 1.3;
          ctx.beginPath();
          for (const d of drops) {
            if (Math.min(3, Math.floor(d.z * 4)) !== b) continue;
            const dw = wind * d.k;
            d.y += d.v * dt;
            d.x += d.v * dw * dt;
            if (d.y > h) {
              if (splashes.length < 40 && Math.random() < 0.25) splashes.push({ x: d.x, y: h - 4 - Math.random() * h * 0.06, t: 0 });
              d.y = -d.len;
              d.x = Math.random() * (w + 200) - 200;
            }
            ctx.moveTo(d.x, d.y);
            ctx.lineTo(d.x - d.len * dw, d.y - d.len);
          }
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
        rainT += dt;
        // Gusts come and go, and push the near flakes sideways far more than the far ones.
        const gust = (0.35 + 0.45 * Math.sin(rainT * 0.23) + 0.2 * Math.sin(rainT * 0.71 + 2)) * 38 * windK;
        for (const f of flakes) {
          f.phase += dt * f.spin;
          f.y += f.v * dt;
          f.x += gust * (0.25 + f.z) * dt;
          const x = f.x + Math.sin(f.phase) * f.sway + Math.sin(f.phase * f.f2 * 2.3) * f.sway * 0.25;
          if (f.y > h + 14) {
            f.y = -14;
            f.x = Math.random() * (w + 120) - 60;
          }
          if (f.x > w + 80) f.x -= w + 160;
          else if (f.x < -80) f.x += w + 160;
          const big = f.r > 5;
          const img = big ? sprites[2] : f.z > 0.45 ? sprites[1] : sprites[0];
          const d = f.r * (big ? 2.6 : 2.2);
          // The quick near flakes streak a little along their fall, like a camera shutter would catch them.
          const stretch = big ? 1.18 : 1 + f.z * 0.12;
          ctx.globalAlpha = f.o * (night ? 0.8 : 1);
          ctx.drawImage(img, x - d / 2, f.y - (d * stretch) / 2, d, d * stretch);
        }
        ctx.globalAlpha = 1;
      }

      if (leaves.length) {
        for (const f of leaves) {
          f.phase += dt;
          f.a += f.spin * dt;
          f.y += f.v * dt;
          f.x += (Math.sin(f.phase) * f.sway + 30 * windK) * dt;
          if (f.y > h + 10 || f.x > w + 20) {
            f.y = -10;
            f.x = Math.random() * w - 60;
          }
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.a);
          ctx.globalAlpha = 0.9;
          ctx.fillStyle = f.c;
          ctx.beginPath();
          ctx.ellipse(0, 0, f.r, f.r * 0.55, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      if (mode.startsWith("storm")) {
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
    observer.observe(root, { attributes: true, attributeFilter: ["data-weather", "data-season"] });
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
