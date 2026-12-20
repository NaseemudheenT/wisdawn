"use client";

import { useEffect, useRef, type RefObject } from "react";

export type OrbState = "idle" | "listening" | "thinking" | "speaking";

/**
 * The living Wis orb: a sphere of moving light. Currents of violet, cyan, rose and mint drift inside a glass
 * shell; it breathes when idle, swells with your voice while listening (real microphone level when allowed),
 * swirls while thinking, and ripples with each word while speaking. A ring of light circles it, and a soft
 * aura spreads into the room.
 */
export function WisOrb({ state, level, size = 300 }: { state: OrbState; level?: RefObject<number>; size?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const st = useRef(state);
  useEffect(() => {
    st.current = state;
  }, [state]);
  useEffect(() => {
    const c = ref.current;
    const g = c?.getContext("2d");
    if (!c || !g) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const S = size * 1.6;
    c.width = S * dpr;
    c.height = S * dpr;
    g.scale(dpr, dpr);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cx = S / 2;
    const cy = S / 2;
    const base = size * 0.36;
    const currents = [
      { h: 258, s: 0.95, r: 0.62, a: 0.8, f: [0.31, 0.47], p: 0 },
      { h: 192, s: 0.9, r: 0.55, a: 0.7, f: [0.53, 0.29], p: 1.7 },
      { h: 326, s: 0.85, r: 0.5, a: 0.62, f: [0.41, 0.61], p: 3.1 },
      { h: 162, s: 0.8, r: 0.42, a: 0.5, f: [0.67, 0.37], p: 4.4 },
      { h: 230, s: 1, r: 0.36, a: 0.65, f: [0.23, 0.71], p: 5.6 },
    ];
    const sparks = Array.from({ length: 46 }, (_, i) => ({ a: (i / 46) * Math.PI * 2, r: 1.05 + ((i * 37) % 23) / 60, s: 0.15 + ((i * 13) % 7) / 25, z: ((i * 29) % 11) / 11 }));
    let raf = 0;
    let lv = 0;
    let swirl = 0;
    let last = performance.now();
    let hidden = document.hidden;
    const vis = () => (hidden = document.hidden);
    document.addEventListener("visibilitychange", vis);
    const draw = (now: number) => {
      if (hidden) {
        raf = requestAnimationFrame(draw);
        last = now;
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = now / 1000;
      const s = st.current;
      const live = level?.current ?? 0;
      const want = s === "listening" ? 0.25 + live * 0.75 : s === "speaking" ? 0.35 + live * 0.65 : s === "thinking" ? 0.35 : 0.12 + Math.sin(t * 1.3) * 0.05;
      lv += (want - lv) * Math.min(1, dt * 10);
      if (level && s === "speaking") level.current = Math.max(0, (level.current ?? 0) - dt * 2.2);
      swirl += dt * (s === "thinking" ? 2.6 : s === "listening" ? 1.1 : 0.55) * (reduced ? 0.3 : 1);
      const R = base * (1 + lv * 0.16);
      g.clearRect(0, 0, S, S);

      // aura
      const aura = g.createRadialGradient(cx, cy, R * 0.5, cx, cy, R * 2.15);
      aura.addColorStop(0, `hsla(255, 90%, 65%, ${0.28 + lv * 0.25})`);
      aura.addColorStop(0.45, `hsla(215, 90%, 60%, ${0.1 + lv * 0.12})`);
      aura.addColorStop(1, "hsla(240, 80%, 50%, 0)");
      g.fillStyle = aura;
      g.fillRect(0, 0, S, S);

      // the sphere: deep core, then currents of light
      g.save();
      g.beginPath();
      g.arc(cx, cy, R, 0, Math.PI * 2);
      g.clip();
      const core = g.createRadialGradient(cx, cy + R * 0.2, R * 0.1, cx, cy, R);
      core.addColorStop(0, "#1a0f52");
      core.addColorStop(1, "#05031a");
      g.fillStyle = core;
      g.fillRect(cx - R, cy - R, R * 2, R * 2);
      g.globalCompositeOperation = "lighter";
      for (const k of currents) {
        const ang = swirl * (0.6 + k.f[0]) + k.p;
        const x = cx + Math.cos(ang) * R * 0.42 * (0.7 + 0.3 * Math.sin(t * k.f[1] + k.p));
        const y = cy + Math.sin(ang * 1.13) * R * 0.38 * (0.7 + 0.3 * Math.cos(t * k.f[0] + k.p));
        const rr = R * k.r * (1 + lv * 0.45);
        const gr = g.createRadialGradient(x, y, 0, x, y, rr);
        gr.addColorStop(0, `hsla(${k.h}, ${k.s * 100}%, 68%, ${k.a})`);
        gr.addColorStop(0.55, `hsla(${k.h}, ${k.s * 100}%, 55%, ${k.a * 0.35})`);
        gr.addColorStop(1, `hsla(${k.h}, ${k.s * 100}%, 50%, 0)`);
        g.fillStyle = gr;
        g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
      }
      // speaking ripples
      if (s === "speaking" || s === "listening") {
        for (let i = 0; i < 3; i++) {
          const ph = (t * 0.9 + i / 3) % 1;
          g.strokeStyle = `hsla(200, 100%, 85%, ${(1 - ph) * 0.18 * (0.4 + lv)})`;
          g.lineWidth = 2;
          g.beginPath();
          g.arc(cx, cy, R * (0.25 + ph * 0.8), 0, Math.PI * 2);
          g.stroke();
        }
      }
      g.restore();

      // glass shell: rim light, inner shadow and a soft highlight
      g.globalCompositeOperation = "source-over";
      const rim = g.createRadialGradient(cx, cy, R * 0.82, cx, cy, R * 1.02);
      rim.addColorStop(0, "rgba(255,255,255,0)");
      rim.addColorStop(0.85, `rgba(190,210,255,${0.18 + lv * 0.2})`);
      rim.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = rim;
      g.beginPath();
      g.arc(cx, cy, R * 1.02, 0, Math.PI * 2);
      g.fill();
      const hl = g.createRadialGradient(cx - R * 0.34, cy - R * 0.46, 0, cx - R * 0.34, cy - R * 0.46, R * 0.55);
      hl.addColorStop(0, "rgba(255,255,255,0.42)");
      hl.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = hl;
      g.beginPath();
      g.arc(cx, cy, R, 0, Math.PI * 2);
      g.fill();

      // the ring of light circling the orb
      g.globalCompositeOperation = "lighter";
      const ringR = R * (1.18 + lv * 0.08);
      for (let i = 0; i < 64; i++) {
        const a = (i / 64) * Math.PI * 2;
        const glow = Math.max(0, Math.cos(a - swirl * 1.4)) ** 6 + Math.max(0, Math.cos(a + swirl * 0.9 + 2)) ** 8 * 0.6;
        if (glow < 0.02) continue;
        g.fillStyle = `hsla(${210 + Math.sin(a) * 40}, 100%, 78%, ${glow * (0.5 + lv * 0.5)})`;
        g.beginPath();
        g.arc(cx + Math.cos(a) * ringR, cy + Math.sin(a) * ringR * 0.96, 1.6 + glow * 2.2, 0, Math.PI * 2);
        g.fill();
      }
      // three tilted orbital rings, like a gyroscope of light, turning at different speeds
      for (let k = 0; k < 3; k++) {
        const tilt = [0.32, -0.55, 1.1][k] + Math.sin(t * 0.21 + k) * 0.08;
        const spin = swirl * [0.6, -0.42, 0.33][k] + k * 2.1;
        const rx = R * (1.34 + k * 0.1 + lv * 0.06);
        const ry = rx * (0.26 + k * 0.05);
        g.save();
        g.translate(cx, cy);
        g.rotate(tilt);
        const grad = g.createLinearGradient(-rx, 0, rx, 0);
        grad.addColorStop(0, `hsla(${190 + k * 40}, 100%, 70%, 0)`);
        grad.addColorStop(0.5, `hsla(${200 + k * 45}, 100%, 75%, ${0.28 + lv * 0.3})`);
        grad.addColorStop(1, `hsla(${290 - k * 20}, 100%, 72%, 0)`);
        g.strokeStyle = grad;
        g.lineWidth = 1.1 + lv * 1.2;
        g.beginPath();
        g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        g.stroke();
        // a bright bead travelling along each ring
        const bx = Math.cos(spin) * rx;
        const by = Math.sin(spin) * ry;
        const bead = g.createRadialGradient(bx, by, 0, bx, by, 7 + lv * 6);
        bead.addColorStop(0, "rgba(235,245,255,0.95)");
        bead.addColorStop(1, "rgba(140,170,255,0)");
        g.fillStyle = bead;
        g.beginPath();
        g.arc(bx, by, 7 + lv * 6, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
      // holographic shimmer: faint latitude lines sweeping over the glass
      g.save();
      g.beginPath();
      g.arc(cx, cy, R * 0.985, 0, Math.PI * 2);
      g.clip();
      for (let i = -6; i <= 6; i++) {
        const y = cy + (i / 6) * R + ((t * 18) % (R / 3));
        g.strokeStyle = `rgba(190,220,255,${0.05 + 0.04 * Math.sin(t * 2 + i)})`;
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(cx - R, y);
        g.lineTo(cx + R, y);
        g.stroke();
      }
      g.restore();
      // while thinking, a scanning arc sweeps around the orb
      if (st.current === "thinking") {
        g.strokeStyle = "rgba(160,235,255,0.75)";
        g.lineWidth = 2.4;
        g.beginPath();
        g.arc(cx, cy, R * 1.08, t * 3.2, t * 3.2 + 1.1);
        g.stroke();
      }
      // drifting sparks
      for (const p of sparks) {
        const a = p.a + swirl * p.s;
        const rr = R * (p.r + lv * 0.25 + Math.sin(t * 0.8 + p.a * 3) * 0.04);
        g.fillStyle = `rgba(210,225,255,${0.25 + p.z * 0.45 * (0.4 + lv)})`;
        g.beginPath();
        g.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 0.7 + p.z * 1.3, 0, Math.PI * 2);
        g.fill();
      }
      g.globalCompositeOperation = "source-over";
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", vis);
    };
  }, [size, level]);
  return <canvas ref={ref} style={{ width: size * 1.6, height: size * 1.6, margin: -size * 0.3 }} aria-hidden />;
}
