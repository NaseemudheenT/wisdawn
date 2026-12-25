"use client";

import { useEffect, useRef, type RefObject } from "react";

export type OrbState = "idle" | "listening" | "thinking" | "speaking";

/**
 * The Wis orb: a living sphere of light.
 * - A 3D shell of hundreds of light points turns slowly in space (depth-sorted, nearer points brighter), and
 *   ripples outward with your voice while Wis listens or speaks.
 * - Inside, a plasma core of flowing ribbons in Wisdawn's colours (indigo, cyan, violet, rose) swirls and breathes.
 * - A glass rim with a soft highlight, two tilted orbit rings and, while thinking, a scanning band.
 * Draws on one canvas, pauses when the page is hidden, and holds still with Reduce motion.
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
    c.width = Math.round(S * dpr);
    c.height = Math.round(S * dpr);
    g.scale(dpr, dpr);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cx = S / 2;
    const cy = S / 2;
    const R = size * 0.36;
    const small = size < 80;

    // points on a sphere (Fibonacci lattice), fewer on small orbs
    const N = small ? 90 : size < 160 ? 220 : 520;
    const pts = Array.from({ length: N }, (_, i) => {
      const y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const th = i * 2.399963229728653;
      return { x: Math.cos(th) * r, y, z: Math.sin(th) * r, seed: (i * 7919) % 997 };
    });
    // flowing ribbons inside the core
    const ribbons = [
      { h: 248, w: 0.95, sp: 0.35, ph: 0 },
      { h: 192, w: 0.8, sp: -0.47, ph: 1.9 },
      { h: 285, w: 0.7, sp: 0.58, ph: 3.4 },
      { h: 268, w: 0.55, sp: -0.29, ph: 4.6 },
    ];

    let raf = 0;
    let lv = 0;
    let rot = 0;
    let last = performance.now();
    let hidden = document.hidden;
    const vis = () => (hidden = document.hidden);
    document.addEventListener("visibilitychange", vis);

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (hidden) {
        last = now;
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = reduced ? 0 : now / 1000;
      const s = st.current;
      const live = level?.current ?? 0;
      const want = s === "listening" ? 0.28 + live * 0.8 : s === "speaking" ? 0.32 + live * 0.7 : s === "thinking" ? 0.4 : 0.1 + Math.sin(t * 1.2) * 0.04;
      lv += (want - lv) * Math.min(1, dt * 9);
      if (level && s === "speaking") level.current = Math.max(0, (level.current ?? 0) - dt * 2.2);
      rot += dt * (s === "thinking" ? 1.4 : s === "idle" ? 0.25 : 0.6) * (reduced ? 0 : 1);

      g.clearRect(0, 0, S, S);

      // aura
      const aura = g.createRadialGradient(cx, cy, R * 0.6, cx, cy, R * (1.75 + lv * 0.35));
      aura.addColorStop(0, `rgba(96,86,255,${0.28 + lv * 0.25})`);
      aura.addColorStop(0.45, `rgba(40,170,255,${0.12 + lv * 0.12})`);
      aura.addColorStop(1, "rgba(20,10,60,0)");
      g.fillStyle = aura;
      g.fillRect(0, 0, S, S);

      // the dark glass body
      const body = g.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.1, cx, cy, R * 1.02);
      body.addColorStop(0, "#1a1550");
      body.addColorStop(0.7, "#080a26");
      body.addColorStop(1, "#04051a");
      g.fillStyle = body;
      g.beginPath();
      g.arc(cx, cy, R, 0, Math.PI * 2);
      g.fill();

      // plasma core: additive ribbons clipped to the sphere
      g.save();
      g.beginPath();
      g.arc(cx, cy, R * 0.985, 0, Math.PI * 2);
      g.clip();
      g.globalCompositeOperation = "lighter";
      for (const rb of ribbons) {
        const a0 = t * rb.sp + rb.ph;
        const amp = R * (0.38 + lv * 0.32) * rb.w;
        const grad = g.createLinearGradient(cx - R, cy, cx + R, cy);
        grad.addColorStop(0, `hsla(${rb.h},95%,60%,0)`);
        grad.addColorStop(0.5, `hsla(${rb.h},95%,${62 + lv * 10}%,${0.55 + lv * 0.3})`);
        grad.addColorStop(1, `hsla(${rb.h + 30},95%,60%,0)`);
        g.strokeStyle = grad;
        g.lineCap = "round";
        for (let k = 0; k < 3; k++) {
          g.lineWidth = R * (0.22 - k * 0.06) * (0.8 + lv * 0.6);
          g.globalAlpha = 0.18 + k * 0.12;
          g.beginPath();
          for (let i = 0; i <= 40; i++) {
            const u = i / 40;
            const x = cx - R * 0.95 + u * R * 1.9;
            const y = cy + Math.sin(u * Math.PI * 2 * (1 + rb.w * 0.6) + a0 * 2) * amp * Math.sin(u * Math.PI) + Math.cos(a0 + u * 3) * R * 0.12;
            if (i === 0) g.moveTo(x, y);
            else g.lineTo(x, y);
          }
          g.stroke();
        }
      }
      g.globalAlpha = 1;
      // bright heart
      const heart = g.createRadialGradient(cx, cy, 0, cx, cy, R * (0.45 + lv * 0.25));
      heart.addColorStop(0, `rgba(235,240,255,${0.55 + lv * 0.4})`);
      heart.addColorStop(0.35, `rgba(140,150,255,${0.3 + lv * 0.2})`);
      heart.addColorStop(1, "rgba(60,40,200,0)");
      g.fillStyle = heart;
      g.fillRect(cx - R, cy - R, R * 2, R * 2);
      // scanning band while thinking
      if (s === "thinking") {
        const yb = cy + Math.sin(t * 2.4) * R * 0.85;
        const band = g.createLinearGradient(0, yb - R * 0.12, 0, yb + R * 0.12);
        band.addColorStop(0, "rgba(120,220,255,0)");
        band.addColorStop(0.5, "rgba(170,235,255,0.55)");
        band.addColorStop(1, "rgba(120,220,255,0)");
        g.fillStyle = band;
        g.fillRect(cx - R, yb - R * 0.12, R * 2, R * 0.24);
      }
      g.restore();

      // the 3D shell of light points
      const ca = Math.cos(rot);
      const sa = Math.sin(rot);
      const tilt = 0.42;
      const ct = Math.cos(tilt);
      const stt = Math.sin(tilt);
      g.globalCompositeOperation = "lighter";
      for (const p of pts) {
        // spin around Y, then tilt around X
        const x1 = p.x * ca + p.z * sa;
        const z1 = -p.x * sa + p.z * ca;
        const y2 = p.y * ct - z1 * stt;
        const z2 = p.y * stt + z1 * ct;
        const wave = 1 + lv * 0.18 * Math.sin(t * 6 + p.seed + p.y * 6) + lv * 0.08;
        const rr = R * 1.08 * wave;
        const px = cx + x1 * rr;
        const py = cy + y2 * rr;
        const depth = (z2 + 1) / 2; // 0 back, 1 front
        const hue = 200 + 90 * (0.5 + 0.5 * Math.sin(p.y * 2.2 + t * 0.6));
        const alpha = (0.12 + depth * 0.75) * (0.55 + lv * 0.6);
        g.fillStyle = `hsla(${hue},100%,${70 + depth * 18}%,${alpha})`;
        const r = (small ? 0.6 : 0.8) + depth * (small ? 0.9 : 1.6);
        g.beginPath();
        g.arc(px, py, r, 0, Math.PI * 2);
        g.fill();
      }

      // orbit rings
      for (const [k, tiltR] of [[0, 0.32], [1, -0.55]] as const) {
        g.save();
        g.translate(cx, cy);
        g.rotate(tiltR + (reduced ? 0 : t * (k ? -0.12 : 0.09)));
        g.scale(1, 0.26);
        const rr = R * (1.32 + k * 0.12 + lv * 0.1);
        const ring = g.createLinearGradient(-rr, 0, rr, 0);
        ring.addColorStop(0, "rgba(120,200,255,0)");
        ring.addColorStop(0.5, `rgba(170,150,255,${0.45 + lv * 0.3})`);
        ring.addColorStop(1, "rgba(120,255,230,0)");
        g.strokeStyle = ring;
        g.lineWidth = small ? 1.2 : 2.2;
        g.beginPath();
        g.arc(0, 0, rr, 0, Math.PI * 2);
        g.stroke();
        // a travelling light on each ring
        const ang = (reduced ? 1 : t * (k ? -0.9 : 0.7)) + k * 2;
        g.fillStyle = `rgba(230,245,255,${0.7 + lv * 0.3})`;
        g.beginPath();
        g.arc(Math.cos(ang) * rr, Math.sin(ang) * rr, small ? 1.6 : 3.2, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
      g.globalCompositeOperation = "source-over";

      // glass rim and highlight
      const rim = g.createRadialGradient(cx, cy, R * 0.82, cx, cy, R * 1.01);
      rim.addColorStop(0, "rgba(255,255,255,0)");
      rim.addColorStop(1, `rgba(170,200,255,${0.4 + lv * 0.25})`);
      g.fillStyle = rim;
      g.beginPath();
      g.arc(cx, cy, R, 0, Math.PI * 2);
      g.fill();
      const hi = g.createRadialGradient(cx - R * 0.35, cy - R * 0.45, 0, cx - R * 0.35, cy - R * 0.45, R * 0.55);
      hi.addColorStop(0, "rgba(255,255,255,0.32)");
      hi.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = hi;
      g.beginPath();
      g.arc(cx, cy, R, 0, Math.PI * 2);
      g.fill();
      if (reduced) cancelAnimationFrame(raf);
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", vis);
    };
  }, [size, level]);
  return <canvas ref={ref} style={{ width: size * 1.6, height: size * 1.6, margin: -size * 0.3 }} aria-hidden />;
}
