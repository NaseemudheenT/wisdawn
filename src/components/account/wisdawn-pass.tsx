"use client";

/*
 * The Wisdawn Pass: every learner's own holographic member card.
 *
 * Interaction idea (pointer tilt, holographic foil that follows the light, flip to the back) inspired by the
 * holographic business-card component the founder shared. The design, artwork, patterns and code here are
 * Wisdawn's own: a royal ID card with a banknote-style guilloché, a gold seal chip, a security hologram made of
 * Wisdawn crests and shards, and a working QR code on the back.
 */

import { fitScale } from "@/lib/fit-text";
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
  country?: string;
  since: string;
  serial: string;
  link: string;
  /** Opens WisTalk with this person (find them by ID, then chat or call). */
  talkLink?: string;
  /** The Wisdawn Score, shown on the owner's own card. */
  score?: number;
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
  for (let i = 0; i < 40; i++) {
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

/**
 * The scan code: a QR code made of round dots with rounded corner eyes and the learner's own avatar in the
 * middle, like a Snapcode. High error correction keeps it scannable with the avatar on top.
 */
export function QrMark({ text, className, name, look, ink = "#121a5c", eye = "#2234b8", plate = true }: { text: string; className?: string; name: string; look?: AvatarLook; ink?: string; eye?: string; plate?: boolean }) {
  const cells = useMemo(() => {
    const q = QRCode.create(text, { errorCorrectionLevel: "H" });
    const n = q.modules.size;
    const hole = Math.floor(n * 0.3) | 1;
    const h0 = Math.floor((n - hole) / 2);
    const inEye = (x: number, y: number) => (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
    const inHole = (x: number, y: number) => x >= h0 && x < h0 + hole && y >= h0 && y < h0 + hole;
    const on: [number, number][] = [];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.modules.get(y, x) && !inEye(x, y) && !inHole(x, y)) on.push([x, y]);
    return { n, on, eyes: [[0, 0], [n - 7, 0], [0, n - 7]] as [number, number][] };
  }, [text]);
  return (
    <span className={cn("relative block", className)}>
      <svg viewBox={`-1.5 -1.5 ${cells.n + 3} ${cells.n + 3}`} className="block w-full" role="img" aria-label="Scan code that opens this Wisdawn account">
        {plate ? <rect x={-1.5} y={-1.5} width={cells.n + 3} height={cells.n + 3} rx={3} fill="#fff" /> : null}
        {cells.on.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x + 0.5} cy={y + 0.5} r={0.43} fill={ink} />
        ))}
        {cells.eyes.map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <rect x={x + 0.5} y={y + 0.5} width={6} height={6} rx={1.8} fill="none" stroke={ink} strokeWidth={1} />
            <rect x={x + 2} y={y + 2} width={3} height={3} rx={0.9} fill={eye} />
          </g>
        ))}
      </svg>
      <span className="absolute inset-0 m-auto grid size-[30%] place-items-center overflow-hidden rounded-full bg-white p-[2.5%] shadow-[0_6px_18px_-6px_rgb(18_26_92/0.5)] [&>span]:!size-full">
        <PersonAvatar name={name} look={look} size={64} />
      </span>
    </span>
  );
}

/** The card's artwork: night turning to dawn over calm water, the sun just risen, its path on the sea. */
function PassScene() {
  return (
    <svg viewBox="0 0 340 214" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden>
      <defs>
        <linearGradient id="pass-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0c1250" />
          <stop offset="0.45" stopColor="#2a1f86" />
          <stop offset="0.72" stopColor="#7a4fc4" />
          <stop offset="0.86" stopColor="#ff9c8a" />
          <stop offset="0.9" stopColor="#ffc98f" />
        </linearGradient>
        <linearGradient id="pass-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b3aa8" />
          <stop offset="1" stopColor="#120e48" />
        </linearGradient>
        <linearGradient id="pass-sun" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe8a6" />
          <stop offset="1" stopColor="#f7961f" />
        </linearGradient>
      </defs>
      <rect width="340" height="192" fill="url(#pass-sky)" />
      <circle cx="196" cy="180" r="19" fill="url(#pass-sun)" />
      <rect y="186" width="340" height="28" fill="url(#pass-sea)" />
      <path d="M0 186.5H340" stroke="#ffd9b0" strokeOpacity=".7" strokeWidth=".8" />
      <g stroke="#ffc94f" strokeLinecap="round" strokeOpacity=".75">
        <path d="M174 192h44" strokeWidth="1.6" />
        <path d="M181 198h30" strokeWidth="1.3" />
        <path d="M188 204h16" strokeWidth="1.1" />
      </g>
      <g stroke="#ffffff" strokeOpacity=".14" strokeLinecap="round" strokeWidth=".8">
        <path d="M18 194h34M70 201h44M150 196h30M196 206h22M310 199h20" />
      </g>
      <g fill="#ffffff">
        <circle cx="40" cy="26" r=".9" opacity=".8" />
        <circle cx="96" cy="14" r=".7" opacity=".6" />
        <circle cx="160" cy="34" r="1" opacity=".7" />
        <circle cx="214" cy="18" r=".7" opacity=".55" />
        <circle cx="300" cy="40" r=".8" opacity=".5" />
        <circle cx="126" cy="60" r=".6" opacity=".45" />
      </g>
    </svg>
  );
}

export function SealChip() {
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

  const holoShards = useTransform(holo, (h) => h * 0.42);
  const holoCrests = useTransform(holo, (h) => h * 0.45);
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
          aria-label={flipped ? "Show the front of your Wisdawn account card" : "Show the back of your Wisdawn account card"}
          className="pass-flip relative block size-full rounded-[22px] text-left outline-none focus-visible:ring-4 focus-visible:ring-[rgb(124_77_255/0.55)]"
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ type: "spring", stiffness: 120, damping: 17 }}
          style={{ transformStyle: "preserve-3d" }}
        >
          {/* Front: identity only, set in the Wisdawn dawn over the sea. */}
          <span className="pass-face pass-front absolute inset-0 overflow-hidden rounded-[22px]">
            <PassScene />
            <svg viewBox="0 0 340 214" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden>
              <g fill="none" stroke="#f3d48b" strokeWidth=".4" strokeOpacity=".12">
                {GUILLOCHE.waves.slice(0, 14).map((d, i) => (
                  <path key={i} d={d} />
                ))}
              </g>
              <g fill="none" stroke="#c9b6ff" strokeWidth=".35" strokeOpacity=".16">
                {GUILLOCHE.rosette.map((d, i) => (
                  <path key={i} d={d} />
                ))}
              </g>
            </svg>
            {foil(SHARDS, "100% 100%", holoShards)}
            {foil(CRESTS, "84px 44px", holoCrests)}
            <span className="relative flex size-full flex-col justify-between p-[6%]">
              <span className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2">
                  <Emblem size={26} glow={false} />
                  <span className="font-display text-[15px] font-[700] tracking-[0.14em] text-white">WISDAWN</span>
                </span>
                <span className="rounded-full bg-white/12 px-2.5 py-1 text-[9.5px] font-extrabold tracking-[0.16em] text-[#f3d48b] ring-1 ring-white/15">MEMBER</span>
              </span>
              <span className="flex items-center gap-[5%]">
                <span className="avatar-ring shrink-0 rounded-full p-[3px]">
                  <PersonAvatar name={data.name} look={data.look} size={76} />
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-display font-[700] leading-tight text-white [text-shadow:0_2px_10px_rgb(10_8_40/0.45)]" style={{ fontSize: `calc(clamp(18px,7cqw,28px) * ${fitScale(data.name, 14)})` }}>{data.name}</span>
                  <span className="block truncate text-[14px] font-bold text-[#d9ccff]">{data.handle ? `@${data.handle}` : "No Wisdawn ID yet"}</span>
                  <span className="mt-1 block truncate text-[11px] font-semibold text-white/70">
                    {data.country ? `${data.country} · ` : ""}since {data.since}
                  </span>
                </span>
              </span>
              <span className="flex items-end justify-between gap-3">
                <span className="font-mono text-[10.5px] font-bold tracking-[0.22em] text-[#2a1a6e]/80">{data.serial}</span>
                <span className="flex items-end gap-2">
                  {typeof data.score === "number" ? (
                    <span className="grid rounded-xl bg-white/14 px-2.5 py-1 text-right ring-1 ring-white/20 backdrop-blur-sm">
                      <span className="text-[8.5px] font-extrabold tracking-[0.18em] text-[#f3d48b]">SCORE</span>
                      <span className="font-display text-[17px] font-[700] leading-none text-white tabular-nums">{data.score}</span>
                    </span>
                  ) : null}
                  <SealChip />
                </span>
              </span>
            </span>
            <motion.span aria-hidden className="pointer-events-none absolute inset-0 mix-blend-overlay" style={{ background: glare }} />
            <span aria-hidden className="pass-edge pointer-events-none absolute inset-0 rounded-[22px]" />
          </span>

          {/* Back: a clean scan code printed straight on the card (no box, no border), like a Snapcode. */}
          <span className="pass-face pass-back pass-back-pearl absolute inset-0 overflow-hidden rounded-[22px]">
            <span className="relative flex size-full items-center gap-[4%] p-[6%]">
              <span className="grid h-full shrink-0 grid-cols-2 gap-[6%]" style={{ aspectRatio: "2 / 1.16" }}>
                {(
                  [
                    [data.link, "ADD ME"],
                    [data.talkLink ?? data.link, "WISTALK"],
                  ] as const
                ).map(([link, label]) => (
                  <span key={label} className="grid min-h-0 content-start justify-items-center gap-[4%]">
                    <QrMark text={link} name={data.name} look={data.look} plate={false} className="aspect-square w-full" />
                    <span className="text-[8.5px] font-extrabold tracking-[0.14em] text-[#2234b8]">{label}</span>
                  </span>
                ))}
              </span>
              <span className="flex min-w-0 flex-1 flex-col justify-between self-stretch py-[2%]">
                <span>
                  <span className="block text-[10px] font-extrabold tracking-[0.2em] text-[#2234b8]">WISDAWN ID</span>
                  <span className="mt-1 block truncate font-display font-[700] text-[#121a5c]" style={{ fontSize: `calc(clamp(16px,6cqw,22px) * ${fitScale(data.handle ? `@${data.handle}` : data.name, 16)})` }}>{data.handle ? `@${data.handle}` : data.name}</span>
                  <span className="mt-1 block text-[11px] font-semibold leading-snug text-[#121a5c]/70">Scan to add me, or to chat and call on WisTalk.</span>
                </span>
                <span>
                  <span className="pass-sign block truncate font-serif-book italic text-[#121a5c]/85" style={{ fontSize: 20 * fitScale(data.name, 18) }}>{data.name}</span>
                  <span className="mt-0.5 block font-mono text-[9.5px] tracking-[0.2em] text-[#121a5c]/50">{data.serial}</span>
                </span>
              </span>
            </span>
            <motion.span aria-hidden className="pointer-events-none absolute inset-0 mix-blend-soft-light" style={{ background: glare }} />
          </span>
        </motion.button>
      </motion.div>
    </div>
  );
}

/** A short, stable card number from the account id (not a secret, just a nice number). */
export function passSerial(id: string) {
  let h = 2166136261;
  for (const ch of id || "wisdawn") h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  // Digits only, like the Wisdawn number the cloud gives (10 digits, never starting with 0).
  const d = String(1000000000 + (Math.imul(h, 2654435761) >>> 0) % 9000000000).padStart(10, "1");
  return `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6, 10)}`;
}

/** The Pass for whoever is signed in on this device. */
export function passFor(
  s: { profile?: { name: string; look?: AvatarLook; joined: string; country?: string } | null },
  extra: { handle?: string; accountId: string; origin: string; number?: number | null },
): PassData {
  const p = s.profile!;
  const [y, m] = p.joined.split("-").map(Number);
  const since = new Date(y, (m || 1) - 1, 1).toLocaleDateString("en-GB", { month: "short", year: "numeric" });
  // The cloud's Wisdawn number when the account has one (it's what friends search for); a device number before that.
  const serial = extra.number ? String(extra.number).replace(/^(\d{3})(\d{3})(\d{4})$/, "$1 $2 $3") : passSerial(extra.accountId);
  // Kept short so the QR code stays easy to scan.
  const q = new URLSearchParams({ n: p.name, s: since, id: serial.replace(/ /g, "") });
  if (extra.handle) q.set("h", extra.handle);
  if (p.country) q.set("c", p.country);
  const find = extra.handle ?? serial.replace(/ /g, "");
  return { name: p.name, handle: extra.handle, look: p.look, country: p.country, since, serial, link: `${extra.origin}/card?${q.toString()}`, talkLink: `${extra.origin}/friends?find=${encodeURIComponent(find)}` };
}
