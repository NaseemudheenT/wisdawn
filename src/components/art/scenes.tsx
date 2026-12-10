import { useId } from "react";
import { cn } from "@/lib/cn";

/* Deterministic pseudo-random numbers so artwork renders the same on server and client. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Night city with a clock tower, Ferris wheel and bridge over a river. Original artwork. */
export function CityNight({ className, height = 320 }: { className?: string; height?: number | string }) {
  const id = useId().replace(/:/g, "");
  const r = rng(7);
  const stars = Array.from({ length: 70 }, () => ({ x: r() * 1200, y: r() * 170, s: r() * 1.4 + 0.3, o: r() * 0.7 + 0.2 }));
  // background towers
  const far = Array.from({ length: 34 }, (_, i) => ({ x: i * 36 + r() * 10, w: 24 + r() * 22, h: 50 + r() * 70 }));
  const near: { x: number; w: number; h: number }[] = [];
  let x = 0;
  while (x < 1200) {
    const w = 40 + r() * 60;
    near.push({ x, w, h: 40 + r() * 80 });
    x += w + 4;
  }
  const windows = near.flatMap((b) =>
    Array.from({ length: Math.floor((b.w * b.h) / 420) }, () => ({
      x: b.x + 6 + r() * (b.w - 14),
      y: 300 - b.h + 8 + r() * (b.h - 18),
      on: r() > 0.45,
    })),
  );
  const spokes = Array.from({ length: 16 }, (_, i) => (i / 16) * Math.PI * 2);
  return (
    <svg viewBox="0 0 1200 380" preserveAspectRatio="xMidYMax slice" className={cn("block w-full", className)} style={{ height }} aria-hidden>
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1a1060" stopOpacity="0" />
          <stop offset="0.55" stopColor="#4b2a9e" stopOpacity="0.55" />
          <stop offset="1" stopColor="#c15fd8" stopOpacity="0.75" />
        </linearGradient>
        <radialGradient id={`${id}moon`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffe9b8" />
          <stop offset="0.4" stopColor="#ffd2f0" stopOpacity="0.6" />
          <stop offset="1" stopColor="#ff9be0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}river`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6a3fd0" stopOpacity="0.8" />
          <stop offset="1" stopColor="#0b0b2e" />
        </linearGradient>
        <linearGradient id={`${id}wheel`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff8fe3" />
          <stop offset="1" stopColor="#7d8bff" />
        </linearGradient>
        <filter id={`${id}blur`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>
      <rect width="1200" height="380" fill={`url(#${id}sky)`} />
      {stars.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.s} fill="#fff" opacity={s.o} />
      ))}
      <circle cx="860" cy="120" r="90" fill={`url(#${id}moon)`} />
      <circle cx="860" cy="120" r="26" fill="#fff4d6" opacity="0.9" />
      {/* far skyline */}
      <g fill="#3a2382" opacity="0.75">
        {far.map((b, i) => (
          <rect key={i} x={b.x} y={300 - b.h - 30} width={b.w} height={b.h + 30} />
        ))}
      </g>
      {/* Ferris wheel */}
      <g transform="translate(960 190)">
        <circle r="84" fill="none" stroke={`url(#${id}wheel)`} strokeWidth="4" filter={`url(#${id}blur)`} opacity="0.8" />
        <circle r="84" fill="none" stroke={`url(#${id}wheel)`} strokeWidth="2.5" />
        <circle r="66" fill="none" stroke="#c9a8ff" strokeOpacity="0.4" strokeWidth="1" />
        {spokes.map((a, i) => (
          <g key={i}>
            <line x1="0" y1="0" x2={Math.cos(a) * 84} y2={Math.sin(a) * 84} stroke="#c9a8ff" strokeOpacity="0.45" strokeWidth="1.2" />
            <circle cx={Math.cos(a) * 84} cy={Math.sin(a) * 84} r="4" fill="#ffd2f5" />
          </g>
        ))}
        <circle r="7" fill="#ffd2f5" />
        <path d="M-6 0 L-40 112 M6 0 L40 112" stroke="#2a1966" strokeWidth="6" />
      </g>
      {/* clock tower */}
      <g transform="translate(250 0)">
        <rect x="-26" y="120" width="52" height="200" fill="#25145e" />
        <rect x="-32" y="112" width="64" height="16" fill="#2d1a6e" />
        <rect x="-22" y="70" width="44" height="46" fill="#2d1a6e" />
        <circle cx="0" cy="93" r="16" fill="#ffe8a8" />
        <circle cx="0" cy="93" r="22" fill="#ffd36e" opacity="0.35" filter={`url(#${id}blur)`} />
        <path d="M0 93 L0 82 M0 93 L8 97" stroke="#3a2370" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M-24 70 L0 18 L24 70 Z" fill="#2a1868" />
        <path d="M0 18 L0 4" stroke="#2a1868" strokeWidth="3" />
        {[140, 175, 210, 245, 280].map((yy) => (
          <g key={yy}>
            <rect x="-15" y={yy} width="8" height="18" fill="#ffd36e" opacity="0.8" />
            <rect x="7" y={yy} width="8" height="18" fill="#ffd36e" opacity="0.55" />
          </g>
        ))}
        <rect x="-110" y="200" width="84" height="120" fill="#23135a" />
        <path d="M-110 200 L-68 168 L-26 200 Z" fill="#23135a" />
      </g>
      {/* near skyline */}
      <g fill="#170c45">
        {near.map((b, i) => (
          <rect key={i} x={b.x} y={300 - b.h} width={b.w} height={b.h + 10} />
        ))}
      </g>
      {windows.map((w, i) => (w.on ? <rect key={i} x={w.x} y={w.y} width="4" height="5" fill="#ffd77a" opacity="0.85" /> : null))}
      {/* bridge */}
      <g stroke="#2b1a6e" strokeWidth="5" fill="none">
        <path d="M380 300 Q470 250 560 300 Q650 250 740 300" />
      </g>
      <rect x="360" y="296" width="400" height="8" fill="#2b1a6e" />
      {/* river */}
      <rect y="300" width="1200" height="80" fill={`url(#${id}river)`} />
      <g opacity="0.5">
        {Array.from({ length: 40 }, (_, i) => (
          <rect key={i} x={(i * 97) % 1200} y={312 + ((i * 13) % 50)} width={20 + ((i * 7) % 40)} height="2" fill="#ffd2f5" opacity={0.3 + ((i * 3) % 5) / 10} />
        ))}
      </g>
    </svg>
  );
}

type SceneKind = "sunset" | "castle" | "mountains" | "city" | "rain";

/** Small scenic illustrations for story covers. Original artwork. */
export function Scene({ kind, className }: { kind: SceneKind; className?: string }) {
  const id = useId().replace(/:/g, "");
  const r = rng(kind.length * 31 + kind.charCodeAt(0));
  const skies: Record<SceneKind, [string, string, string]> = {
    sunset: ["#2a1a6e", "#c04fb5", "#ffb35c"],
    castle: ["#0f0b3a", "#3b1f8a", "#a35dd6"],
    mountains: ["#1c3f9e", "#4f8ee8", "#ffd2a1"],
    city: ["#160f4a", "#4a2a9e", "#ff8fb0"],
    rain: ["#1b2350", "#3c4a86", "#7a8ac7"],
  };
  const [a, b, c] = skies[kind];
  return (
    <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" className={cn("block h-full w-full", className)} aria-hidden>
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="0.6" stopColor={b} />
          <stop offset="1" stopColor={c} />
        </linearGradient>
        <linearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c} stopOpacity="0.7" />
          <stop offset="1" stopColor={a} />
        </linearGradient>
      </defs>
      <rect width="320" height="200" fill={`url(#${id}s)`} />
      {kind !== "mountains" && kind !== "rain"
        ? Array.from({ length: 26 }, (_, i) => <circle key={i} cx={r() * 320} cy={r() * 90} r={r() * 1.1 + 0.3} fill="#fff" opacity={r() * 0.8 + 0.2} />)
        : null}
      {kind === "sunset" ? (
        <>
          <circle cx="160" cy="128" r="34" fill="#ffd27a" />
          <circle cx="160" cy="128" r="54" fill="#ffd27a" opacity="0.25" />
          <path d="M0 140 L60 92 L110 128 L170 80 L230 126 L280 98 L320 120 L320 200 L0 200 Z" fill="#3a1f7a" />
          <path d="M0 150 L80 118 L150 146 L220 112 L320 144 L320 200 L0 200 Z" fill="#26145a" />
          <rect y="150" width="320" height="50" fill={`url(#${id}w)`} opacity="0.9" />
          <rect x="146" y="156" width="28" height="3" fill="#ffd27a" opacity="0.7" />
          <rect x="140" y="166" width="40" height="2" fill="#ffd27a" opacity="0.45" />
        </>
      ) : null}
      {kind === "castle" ? (
        <>
          <circle cx="250" cy="50" r="18" fill="#fff1c9" />
          <circle cx="250" cy="50" r="34" fill="#fff1c9" opacity="0.2" />
          <path d="M0 170 Q80 140 160 160 T320 150 L320 200 L0 200 Z" fill="#1a1050" />
          <g fill="#2a1870">
            <rect x="110" y="92" width="100" height="80" />
            <rect x="96" y="70" width="26" height="102" />
            <rect x="198" y="70" width="26" height="102" />
            <rect x="146" y="52" width="28" height="60" />
            <path d="M96 70 L109 46 L122 70 Z M198 70 L211 46 L224 70 Z M146 52 L160 24 L174 52 Z" />
          </g>
          {[[104, 90], [206, 90], [156, 66], [130, 120], [180, 120], [155, 140]].map(([wx, wy]) => (
            <rect key={`${wx}-${wy}`} x={wx} y={wy} width="8" height="12" rx="4" fill="#ffcf6e" />
          ))}
        </>
      ) : null}
      {kind === "mountains" ? (
        <>
          <circle cx="70" cy="60" r="20" fill="#fff4d0" opacity="0.9" />
          <path d="M0 150 L70 70 L120 120 L180 50 L250 130 L320 80 L320 200 L0 200 Z" fill="#3054b8" />
          <path d="M70 70 L86 88 L78 86 L70 94 L62 86 L56 88 Z M180 50 L198 72 L188 70 L180 80 L172 70 L162 72 Z" fill="#fff" opacity="0.9" />
          <path d="M0 170 L90 130 L170 160 L250 125 L320 150 L320 200 L0 200 Z" fill="#1d3577" />
          <path d="M220 40 l18 4 l-18 4 l4 -4 z" fill="#fff" />
          <path d="M150 40 q20 -8 40 0" stroke="#fff" strokeOpacity="0.5" fill="none" />
        </>
      ) : null}
      {kind === "city" ? (
        <>
          <circle cx="250" cy="60" r="40" fill="#ffb0d8" opacity="0.3" />
          {Array.from({ length: 12 }, (_, i) => {
            const h = 50 + r() * 80;
            return <rect key={i} x={i * 27} y={200 - h} width="24" height={h} fill={i % 2 ? "#24145e" : "#1b0f4c"} />;
          })}
          {Array.from({ length: 50 }, (_, i) => (
            <rect key={i} x={r() * 316} y={110 + r() * 80} width="3" height="4" fill="#ffd77a" opacity={r() > 0.4 ? 0.85 : 0} />
          ))}
        </>
      ) : null}
      {kind === "rain" ? (
        <>
          <rect y="150" width="320" height="50" fill="#141a3c" />
          {[30, 120, 210].map((sx, i) => (
            <g key={sx}>
              <rect x={sx} y="110" width="70" height="44" fill={["#2b6fd6", "#c04fb5", "#1fa38a"][i]} opacity="0.85" />
              <path d={`M${sx - 6} 110 L${sx + 35} 92 L${sx + 76} 110 Z`} fill={["#ff8a5c", "#ffd25a", "#7a8cff"][i]} />
              <circle cx={sx + 20} cy="135" r="5" fill="#ff5a5a" />
              <circle cx={sx + 34} cy="138" r="5" fill="#ff7a5a" />
            </g>
          ))}
          {Array.from({ length: 60 }, (_, i) => {
            const rx = r() * 320;
            const ry = r() * 200;
            return <line key={i} x1={rx} y1={ry} x2={rx - 4} y2={ry + 12} stroke="#c9d6ff" strokeOpacity="0.55" strokeWidth="1" />;
          })}
        </>
      ) : null}
    </svg>
  );
}

export function sceneFor(id: string): SceneKind {
  const map: Record<string, SceneKind> = {
    "bens-first-day": "city",
    "rainy-market": "rain",
    "lost-at-the-station": "castle",
    "the-interview": "mountains",
    "the-pitch": "sunset",
  };
  return map[id] ?? "sunset";
}
