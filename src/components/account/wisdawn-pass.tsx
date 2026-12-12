"use client";

/*
 * The Wisdawn Pass: every learner's own holographic member card.
 *
 * Interaction idea (pointer tilt, holographic foil that follows the light, flip to the back) inspired by the
 * holographic business-card component the founder shared. The design, artwork, patterns and code here are
 * Wisdawn's own: a royal ID card with a banknote-style guilloché, a gold seal chip, a security hologram made of
 * Wisdawn crests and shards, and a working QR code on the back.
 */

import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from "motion/react";
import QRCode from "qrcode";
import { useMemo, useState, type PointerEvent as ReactPointerEvent } from "react";
import { PersonAvatar, type AvatarLook } from "@/components/art/avatar";
import { Emblem } from "@/components/art/brand";
import { cn } from "@/lib/cn";

export type PassData = {
  name: string;
  handle?: string;
  look?: AvatarLook;
  levelCode: string;
  levelName: string;
  since: string;
  streak: number;
  xp: number;
  lessons: number;
  courses: string[];
  serial: string;
  link: string;
};

/* Patterns are made once, from fixed seeds, so every card looks the same on the server and in the browser. */
function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

/** Banknote-style guilloché: fine interlaced waves and a rosette. */
const GUILLOCHE = (() => {
  const waves: string[] = [];
  for (let k = 0; k < 22; k++) {
    let d = "";
    for (let x = 0; x <= 340; x += 4) {
      const y = 30 + k * 7 + Math.sin(x / 26 + k * 0.55) * 9 + Math.sin(x / 61 - k * 0.3) * 6;
      d += `${x === 0 ? "M" : "L"}${x} ${y.toFixed(1)}`;
    }
    waves.push(d);
  }
  const rosette: string[] = [];
  for (let k = 0; k < 18; k++) {
    let d = "";
    for (let i = 0; i <= 180; i++) {
      const t = (i / 180) * Math.PI * 2;
      const r = 34 + 9 * Math.sin(7 * t + k * 0.35) + k * 0.6;
      d += `${i === 0 ? "M" : "L"}${(270 + r * Math.cos(t)).toFixed(1)} ${(70 + r * Math.sin(t)).toFixed(1)}`;
    }
    rosette.push(d + "Z");
  }
  return { waves, rosette };
})();

/** The security hologram: scattered shards, used as a mask for the rainbow foil. */
const SHARDS = (() => {
  const r = seeded(20261212);
  let polys = "";
  for (let i = 0; i < 64; i++) {
    const cx = r() * 340;
    const cy = r() * 214;
    const s = 5 + r() * 15;
    const a = r() * Math.PI * 2;
    const pts = [0, 1, 2]
      .map((j) => {
        const t = a + (j * Math.PI * 2) / 3 + (r() - 0.5) * 0.9;
        const l = s * (0.5 + r() * 0.7);
        return `${(cx + Math.cos(t) * l).toFixed(1)},${(cy + Math.sin(t) * l).toFixed(1)}`;
      })
      .join(" ");
    polys += `<polygon points='${pts}' fill='white' fill-opacity='${(0.25 + r() * 0.75).toFixed(2)}'/>`;
  }
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 340 214' preserveAspectRatio='none'>${polys}</svg>`)}")`;
})();

/** Tiny repeated crest and micro-text, like the hologram on a passport. */
const CRESTS = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='84' height='44' viewBox='0 0 84 44'><g fill='white'><path d='M14 5l2.6 6 6.4.5-4.9 4.1 1.5 6.2L14 18.5l-5.6 3.3 1.5-6.2L5 11.5l6.4-.5z' fill-opacity='.9'/><text x='30' y='38' font-family='Georgia,serif' font-size='6.5' letter-spacing='1.1' fill-opacity='.75'>WISDAWN</text></g></svg>",
)}")`;

function QrMark({ text, className }: { text: string; className?: string }) {
  const cells = useMemo(() => {
    const q = QRCode.create(text, { errorCorrectionLevel: "M" });
    const n = q.modules.size;
    const on: [number, number][] = [];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.modules.get(y, x)) on.push([x, y]);
    return { n, on };
  }, [text]);
  return (
    <svg viewBox={`-1 -1 ${cells.n + 2} ${cells.n + 2}`} className={className} role="img" aria-label="QR code that opens this Wisdawn Pass" shapeRendering="crispEdges">
      <rect x={-1} y={-1} width={cells.n + 2} height={cells.n + 2} rx={1.5} fill="#fff" />
      {cells.on.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill="#160f3a" />
      ))}
    </svg>
  );
}

function SealChip() {
  return (
    <span className="pass-chip relative grid size-[46px] place-items-center overflow-hidden rounded-[11px]" aria-hidden>
      <svg viewBox="0 0 46 46" className="absolute inset-0 size-full">
        <defs>
          <linearGradient id="chipgold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff4c8" />
            <stop offset=".35" stopColor="#e9bf5a" />
            <stop offset=".7" stopColor="#b9862a" />
            <stop offset="1" stopColor="#f6d98a" />
          </linearGradient>
        </defs>
        <rect width="46" height="46" fill="url(#chipgold)" />
        <g fill="none" stroke="#8a611c" strokeOpacity=".55" strokeWidth=".9">
          <path d="M0 15h14M0 31h14M32 15h14M32 31h14M15 0v12M31 0v12M15 34v12M31 34v12" />
          <rect x="14" y="12" width="18" height="22" rx="5" />
        </g>
      </svg>
      <Emblem size={17} glow={false} className="relative opacity-80 mix-blend-multiply" />
    </span>
  );
}

export function WisdawnPass({ data, className }: { data: PassData; className?: string }) {
  const [flipped, setFlipped] = useState(false);
  // Where the pointer is on the card, 0..1 each way; 0.5 is the middle.
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const sx = useSpring(px, { stiffness: 170, damping: 18, mass: 0.6 });
  const sy = useSpring(py, { stiffness: 170, damping: 18, mass: 0.6 });
  const rotateX = useTransform(sy, [0, 1], [11, -11]);
  const rotateY = useTransform(sx, [0, 1], [-15, 15]);
  const gx = useTransform(sx, [0, 1], [0, 100]);
  const gy = useTransform(sy, [0, 1], [0, 100]);
  const bgx = useTransform(sx, [0, 1], [10, 90]);
  const bgy = useTransform(sy, [0, 1], [15, 85]);
  const holo = useTransform([sx, sy], ([x, y]: number[]) => 0.1 + Math.min(0.72, Math.hypot(x - 0.5, y - 0.5) * 1.7));
  const glare = useMotionTemplate`radial-gradient(farthest-corner circle at ${gx}% ${gy}%, rgb(255 255 255 / 0.55) 0%, rgb(255 255 255 / 0.12) 28%, transparent 62%)`;
  const foilPos = useMotionTemplate`${bgx}% ${bgy}%`;

  const move = (e: ReactPointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    px.set(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)));
    py.set(Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)));
  };
  const leave = () => {
    px.set(0.5);
    py.set(0.5);
  };

  const holoShards = useTransform(holo, (h) => h * 0.75);
  const holoCrests = useTransform(holo, (h) => h * 0.45);
  const holoBack = useTransform(holo, (h) => h * 0.4);
  const foil = (mask: string, size: string, opacity: typeof holo) => (
    <motion.span
      aria-hidden
      className="pass-foil pointer-events-none absolute inset-0"
      style={{ backgroundPosition: foilPos, opacity, WebkitMaskImage: mask, maskImage: mask, WebkitMaskSize: size, maskSize: size }}
    />
  );

  return (
    <div className={cn("pass-stage w-full max-w-[420px]", className)}>
      <motion.div
        className="pass-tilt @container relative aspect-[1.586] w-full"
        style={{ rotateX, rotateY, transformPerspective: 900 }}
        onPointerMove={move}
        onPointerLeave={leave}
        onPointerCancel={leave}
      >
        <motion.button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          aria-pressed={flipped}
          aria-label={flipped ? "Show the front of your Wisdawn Pass" : "Show the back of your Wisdawn Pass"}
          className="pass-flip relative block size-full rounded-[22px] text-left outline-none focus-visible:ring-4 focus-visible:ring-[rgb(124_77_255/0.55)]"
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ type: "spring", stiffness: 120, damping: 17 }}
          style={{ transformStyle: "preserve-3d" }}
        >
          {/* Front */}
          <span className="pass-face pass-front absolute inset-0 overflow-hidden rounded-[22px]">
            <svg viewBox="0 0 340 214" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden>
              <g fill="none" stroke="#f3d48b" strokeWidth=".45" strokeOpacity=".16">
                {GUILLOCHE.waves.map((d, i) => (
                  <path key={i} d={d} />
                ))}
              </g>
              <g fill="none" stroke="#c9b6ff" strokeWidth=".4" strokeOpacity=".22">
                {GUILLOCHE.rosette.map((d, i) => (
                  <path key={i} d={d} />
                ))}
              </g>
            </svg>
            {foil(SHARDS, "100% 100%", holoShards)}
            {foil(CRESTS, "84px 44px", holoCrests)}
            <span className="relative flex size-full flex-col justify-between p-[6%]">
              <span className="flex items-start justify-between gap-3">
                <span className="flex items-center gap-2">
                  <Emblem size={26} />
                  <span className="font-display text-[15px] font-[700] tracking-[0.14em] text-white">WISDAWN</span>
                </span>
                <span className="text-right">
                  <span className="block text-[10px] font-bold tracking-[0.18em] text-[#f3d48b]">LEARNER PASS</span>
                  <span className="block text-[11px] font-semibold text-white/70">{data.levelCode} · {data.levelName}</span>
                </span>
              </span>
              <span className="flex items-center gap-[5%]">
                <span className="pass-avatar relative shrink-0 rounded-full">
                  <PersonAvatar name={data.name} look={data.look} size={74} />
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-display text-[clamp(18px,6.2cqw,26px)] font-[700] leading-tight text-white">{data.name}</span>
                  <span className="block truncate text-[13px] font-bold text-[#c9b6ff]">{data.handle ? `@${data.handle}` : "No Wisdawn ID yet"}</span>
                </span>
              </span>
              <span className="flex items-end justify-between gap-3">
                <span className="flex gap-4 text-white">
                  <Stat label="Streak" value={data.streak} />
                  <Stat label="XP" value={data.xp.toLocaleString("en-GB")} />
                  <Stat label="Lessons" value={data.lessons} />
                </span>
                <SealChip />
              </span>
            </span>
            <motion.span aria-hidden className="pointer-events-none absolute inset-0 mix-blend-overlay" style={{ background: glare }} />
            <span aria-hidden className="pass-edge pointer-events-none absolute inset-0 rounded-[22px]" />
          </span>

          {/* Back */}
          <span className="pass-face pass-back absolute inset-0 overflow-hidden rounded-[22px]">
            {foil(CRESTS, "84px 44px", holoBack)}
            <span className="relative flex size-full gap-[5%] p-[6%]">
              <span className="flex min-w-0 flex-1 flex-col justify-between">
                <span>
                  <span className="block text-[10px] font-bold tracking-[0.18em] text-[#f3d48b]">MEMBER SINCE</span>
                  <span className="block text-[14px] font-bold text-white">{data.since}</span>
                </span>
                <span>
                  <span className="block text-[10px] font-bold tracking-[0.18em] text-[#f3d48b]">LEARNING</span>
                  <span className="mt-1 flex flex-wrap gap-1">
                    {data.courses.map((c) => (
                      <span key={c} className="rounded-full bg-white/12 px-2 py-0.5 text-[11px] font-bold text-white ring-1 ring-white/15">
                        {c}
                      </span>
                    ))}
                  </span>
                </span>
                <span>
                  <span className="pass-sign block truncate font-serif-book text-[20px] italic text-white/90">{data.name}</span>
                  <span className="block font-mono text-[10px] tracking-[0.2em] text-white/55">{data.serial}</span>
                </span>
              </span>
              <span className="flex w-[36%] shrink-0 flex-col items-center justify-center gap-1.5">
                <QrMark text={data.link} className="w-full rounded-lg shadow-[0_6px_20px_rgb(0_0_0/0.35)]" />
                <span className="text-center text-[10px] font-semibold leading-tight text-white/70">Scan to see this pass</span>
              </span>
            </span>
            <motion.span aria-hidden className="pointer-events-none absolute inset-0 mix-blend-overlay" style={{ background: glare }} />
            <span aria-hidden className="pass-edge pointer-events-none absolute inset-0 rounded-[22px]" />
          </span>
        </motion.button>
      </motion.div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <span className="leading-none">
      <span className="block font-display text-[17px] font-[700]">{value}</span>
      <span className="mt-1 block text-[9px] font-bold tracking-[0.16em] text-white/60">{label.toUpperCase()}</span>
    </span>
  );
}

/** A short, stable card number from the account id (not a secret, just a nice number). */
export function passSerial(id: string) {
  let h = 2166136261;
  for (const ch of id || "wisdawn") h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  const d = String(h).padStart(10, "0") + String(Math.imul(h, 2654435761) >>> 0).padStart(10, "0");
  return `WD ${d.slice(0, 4)} ${d.slice(4, 8)} ${d.slice(8, 12)}`;
}

/** The Pass for whoever is signed in on this device. */
export function passFor(
  s: { profile?: { name: string; look?: AvatarLook; joined: string } | null; xp: number; lessons: Record<string, unknown> },
  extra: { handle?: string; accountId: string; levelCode: string; levelName: string; streak: number; lessons: number; origin: string },
): PassData {
  const p = s.profile!;
  const ids = Object.keys(s.lessons);
  const courses = ["English"];
  if (ids.some((i) => i.startsWith("fr-"))) courses.push("French");
  if (ids.some((i) => i.startsWith("es-"))) courses.push("Spanish");
  if (ids.some((i) => i.startsWith("code-"))) courses.push("Coding");
  const [y, m] = p.joined.split("-").map(Number);
  const since = new Date(y, (m || 1) - 1, 1).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  const serial = passSerial(extra.accountId);
  // Kept short so the QR code stays easy to scan.
  const q = new URLSearchParams({ n: p.name, l: extra.levelCode, s: since, x: String(s.xp), k: String(extra.streak), d: String(extra.lessons), c: courses.join(","), id: serial.replace(/ /g, "") });
  if (extra.handle) q.set("h", extra.handle);
  return {
    name: p.name,
    handle: extra.handle,
    look: p.look,
    levelCode: extra.levelCode,
    levelName: extra.levelName,
    since,
    streak: extra.streak,
    xp: s.xp,
    lessons: extra.lessons,
    courses,
    serial,
    link: `${extra.origin}/card?${q.toString()}`,
  };
}
