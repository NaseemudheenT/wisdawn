"use client";

import { useSyncExternalStore } from "react";

/**
 * Visual quality for Wisdawn's 3D worlds: High, Balanced or Efficient.
 * Wisdawn picks a starting level from the device (graphics chip, processor cores, memory, screen density, data
 * saver, reduced motion); the learner can change it in any 3D world. Efficient still looks finished: it draws
 * fewer particles, skips light shafts and renders at a lower resolution.
 */
export type Quality = "high" | "balanced" | "efficient";
export type Preset = {
  dpr: [number, number];
  antialias: boolean;
  particles: number;
  shafts: boolean;
  school: number;
  detail: number; // geometry segments multiplier
  lights: boolean; // extra point lights for glowing animals
};

export const PRESETS: Record<Quality, Preset> = {
  high: { dpr: [1, 2], antialias: true, particles: 2600, shafts: true, school: 140, detail: 1, lights: true },
  balanced: { dpr: [1, 1.5], antialias: true, particles: 1400, shafts: true, school: 80, detail: 0.75, lights: true },
  efficient: { dpr: [0.75, 1], antialias: false, particles: 600, shafts: false, school: 36, detail: 0.5, lights: false },
};

export type Capability = { webgl: boolean; renderer: string; cores: number; memory: number | null; dpr: number; saveData: boolean; reducedMotion: boolean };

export function probeCapability(): Capability {
  let webgl = false;
  let renderer = "";
  try {
    const c = document.createElement("canvas");
    const gl = (c.getContext("webgl2") || c.getContext("webgl")) as WebGLRenderingContext | null;
    if (gl) {
      webgl = true;
      const ext = gl.getExtension("WEBGL_debug_renderer_info");
      renderer = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    }
  } catch {}
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  return {
    webgl,
    renderer,
    cores: nav.hardwareConcurrency || 4,
    memory: nav.deviceMemory ?? null,
    dpr: window.devicePixelRatio || 1,
    saveData: Boolean(nav.connection?.saveData),
    reducedMotion: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false,
  };
}

/** The starting level for a device. */
export function pickQuality(c: Capability): Quality {
  if (!c.webgl) return "efficient";
  if (/swiftshader|llvmpipe|software|basic render/i.test(c.renderer)) return "efficient";
  if (c.saveData || (c.memory !== null && c.memory <= 2) || c.cores <= 2) return "efficient";
  if ((c.memory !== null && c.memory <= 4) || c.cores <= 4 || /mali|adreno [1-5]|powervr|intel.*hd/i.test(c.renderer)) return "balanced";
  return "high";
}

const KEY = "wisdawn-quality";
let chosen: Quality | null = null;
let auto: Quality | null = null;
let cap: Capability | null = null;
const subs = new Set<() => void>();

function read(): { quality: Quality; auto: boolean; capability: Capability | null } {
  if (!cap) {
    cap = probeCapability();
    auto = pickQuality(cap);
    try {
      const s = localStorage.getItem(KEY);
      if (s === "high" || s === "balanced" || s === "efficient") chosen = s;
    } catch {}
  }
  return snapshot();
}
let snap: { quality: Quality; auto: boolean; capability: Capability | null } | null = null;
function snapshot() {
  const q = chosen ?? auto ?? "balanced";
  if (!snap || snap.quality !== q || snap.auto !== !chosen || snap.capability !== cap) snap = { quality: q, auto: !chosen, capability: cap };
  return snap;
}
const SERVER = { quality: "balanced" as Quality, auto: true, capability: null };

export function useQuality() {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    read,
    () => SERVER,
  );
}
/** Set a level, or null to go back to automatic. */
export function setQuality(q: Quality | null) {
  chosen = q;
  try {
    if (q) localStorage.setItem(KEY, q);
    else localStorage.removeItem(KEY);
  } catch {}
  subs.forEach((f) => f());
}
