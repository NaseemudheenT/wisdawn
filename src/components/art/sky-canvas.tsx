"use client";

import { useEffect, useRef } from "react";
import { createSkyEngine, type SkyEngine, type SkyInput, type SkyPhase, type SkyWeather } from "./sky-engine";

/**
 * The real sky behind the whole app: the air, the clouds, the sun, the moon, the stars and the river, drawn by our
 * own WebGL engine (sky-engine.ts). It reads the time of day, weather, wind and the positions of the sun, moon and
 * horizon from the page, so the city, the theme dial and the weather chip stay in charge.
 *
 * About 30 frames a second on computers and 20 on phones; it pauses when the tab is hidden and draws one still frame
 * with Calm motion or Reduce motion. If WebGL is missing or the GPU drops it, the CSS sky underneath comes back.
 */

const PHASES: SkyPhase[] = ["morning", "day", "evening", "night"];
const WEATHERS: SkyWeather[] = ["clear", "cloudy", "rain", "snow", "fog", "storm"];

function readInput(canvas: HTMLCanvasElement): SkyInput {
  const root = document.documentElement;
  const cs = getComputedStyle(root);
  const w = canvas.clientWidth || window.innerWidth;
  const h = canvas.clientHeight || window.innerHeight;
  const num = (name: string, fallback: number) => {
    const v = parseFloat(cs.getPropertyValue(name));
    return Number.isFinite(v) ? v : fallback;
  };
  const phase = (PHASES as string[]).includes(root.dataset.phase ?? "") ? (root.dataset.phase as SkyPhase) : "day";
  const weather = (WEATHERS as string[]).includes(root.dataset.weather ?? "") ? (root.dataset.weather as SkyWeather) : "clear";
  const amount = root.dataset.clouds;
  const river = document.querySelector(".world-river")?.getBoundingClientRect();
  const top = canvas.getBoundingClientRect().top;
  return {
    phase,
    weather,
    clouds: amount === "few" || amount === "many" ? amount : "some",
    wind: num("--wind", 1),
    sun: { x: (num("--sun-x", 70) / 100) * w, y: (num("--sun-y", 18) / 100) * window.innerHeight - top },
    moon: { x: (num("--moon-x", 76) / 100) * w, y: (num("--moon-y", 15) / 100) * window.innerHeight - top },
    horizon: river ? Math.min(h * 0.95, Math.max(h * 0.4, river.top - top)) : h * 0.85,
  };
}

function pickQuality(): "high" | "low" {
  const nav = navigator as Navigator & { deviceMemory?: number };
  const small = window.matchMedia("(max-width: 760px)").matches;
  const weak = (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4;
  return small || weak ? "low" : "high";
}

export function SkyCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const sky = canvas?.closest<HTMLElement>(".sky");
    if (!canvas || !sky) return;
    const root = document.documentElement;
    let quality = pickQuality();
    let engine: SkyEngine | null = null;
    let raf = 0;
    let last = 0;
    let slow = 0;
    let prev = 0;
    let still = false;
    const start = performance.now();
    // A day-long clock, so the clouds are in a different place each visit but never jump while you watch.
    const offset = (Date.now() / 1000) % 3000;

    const fallback = () => {
      sky.removeAttribute("data-gl-sky");
      cancelAnimationFrame(raf);
      engine = null;
    };
    const boot = () => {
      engine?.dispose();
      let force = false;
      try {
        force = localStorage.getItem("wisdawn-sky") === "force";
      } catch {}
      engine = createSkyEngine(canvas, { quality, onLost: fallback, force });
      if (!engine) return fallback();
      engine.resize(canvas.clientWidth, canvas.clientHeight);
      engine.set(readInput(canvas));
      engine.draw(offset + (performance.now() - start) / 1000);
      sky.setAttribute("data-gl-sky", "");
    };
    const readMotion = () => {
      still = root.classList.contains("calm-motion") || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    };
    const redraw = () => {
      if (!engine) return;
      engine.set(readInput(canvas), still);
      engine.draw(offset + (performance.now() - start) / 1000);
    };
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (!engine || document.hidden || still) return;
      const gap = quality === "high" ? 33 : 50;
      if (now - last < gap) return;
      // If the device cannot keep up, drop to the lighter version once.
      if (prev && quality === "high") {
        slow = now - prev > 70 ? slow + 1 : Math.max(0, slow - 1);
        if (slow > 40) {
          quality = "low";
          boot();
        }
      }
      prev = now;
      last = now;
      engine.draw(offset + (now - start) / 1000);
    };

    readMotion();
    boot();
    raf = requestAnimationFrame(loop);

    const mo = new MutationObserver(() => {
      readMotion();
      redraw();
    });
    mo.observe(root, { attributes: true, attributeFilter: ["data-phase", "data-weather", "data-clouds", "data-place", "class", "style"] });
    const ro = new ResizeObserver(() => {
      if (!engine) return;
      engine.resize(canvas.clientWidth, canvas.clientHeight);
      redraw();
    });
    ro.observe(canvas);
    const river = document.querySelector(".world-river");
    if (river) ro.observe(river);
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    media.addEventListener("change", readMotion);

    return () => {
      cancelAnimationFrame(raf);
      mo.disconnect();
      ro.disconnect();
      media.removeEventListener("change", readMotion);
      engine?.dispose();
      sky.removeAttribute("data-gl-sky");
    };
  }, []);

  return <canvas ref={ref} className="sky-gl absolute inset-0 size-full" aria-hidden />;
}
