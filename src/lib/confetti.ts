"use client";

/** Lightweight confetti on a temporary canvas. Skipped when the person prefers reduced motion. */
type Opts = { x?: number; y?: number; count?: number; spread?: number; colors?: string[]; shape?: "paper" | "coin"; power?: number };

export function confetti({ x = 0.5, y = 0.4, count = 150, spread = 80, colors = ["#7c4dff", "#3f7bff", "#ffd34d", "#22d3ee", "#2fd08e", "#36c6ff"], shape = "paper", power = 1 }: Opts = {}) {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const canvas = document.createElement("canvas");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  Object.assign(canvas.style, { position: "fixed", inset: "0", width: "100vw", height: "100vh", pointerEvents: "none", zIndex: "9999" });
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas.remove();
  ctx.scale(dpr, dpr);
  const ox = x * window.innerWidth;
  const oy = y * window.innerHeight;
  const parts = Array.from({ length: count }, () => {
    const angle = (-90 + (Math.random() - 0.5) * spread) * (Math.PI / 180);
    const speed = (8 + Math.random() * 9) * power;
    return {
      x: ox,
      y: oy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.35,
      w: 6 + Math.random() * 7,
      h: 4 + Math.random() * 5,
      c: colors[Math.floor(Math.random() * colors.length)],
      tilt: Math.random() * 10,
    };
  });
  const start = performance.now();
  const tick = (t: number) => {
    const elapsed = t - start;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    let alive = 0;
    for (const p of parts) {
      p.vy += 0.32;
      p.vx *= 0.985;
      p.vy *= 0.985;
      p.x += p.vx;
      p.y += p.vy;
      p.r += p.vr;
      p.tilt += 0.1;
      if (p.y < window.innerHeight + 30) alive++;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - elapsed / 3200);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.r);
      ctx.fillStyle = p.c;
      if (shape === "coin") {
        // a credit coin spinning: an ellipse that narrows and widens as it turns
        ctx.scale(Math.max(0.15, Math.abs(Math.cos(p.tilt))), 1);
        ctx.beginPath();
        ctx.arc(0, 0, p.w * 0.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgb(255 255 255 / 0.55)";
        ctx.fillRect(-p.w * 0.35, -p.w * 0.05, p.w * 0.7, p.w * 0.1);
      } else {
        ctx.scale(1, Math.cos(p.tilt));
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }
      ctx.restore();
    }
    if (alive && elapsed < 3400) requestAnimationFrame(tick);
    else canvas.remove();
  };
  requestAnimationFrame(tick);
}

/** Bursts from the centre of an element, e.g. a Claim button. */
export function burstFrom(el: Element | null, opts: Opts = {}) {
  if (!el) return confetti(opts);
  const r = el.getBoundingClientRect();
  confetti({ x: (r.left + r.width / 2) / window.innerWidth, y: (r.top + r.height / 2) / window.innerHeight, count: 40, spread: 120, power: 0.6, ...opts });
}
