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

/** Mix a hex colour towards another by t (0..1). */
function mixHex(a: string, b: string, t: number) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `#${pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
}

type Palette = {
  sky: [string, string, string];
  far: string;
  mid: string;
  near: string;
  trim: string;
  window: string;
  windowOdds: number;
  river: [string, string];
  shimmer: string;
  eye: [string, string];
  capsule: string;
  clock: string;
};

const palettes: Record<"night" | "day" | "evening", Palette> = {
  evening: {
    sky: ["#1f2c6a", "#c9763e", "#ffc46b"],
    far: "#3a3f6e",
    mid: "#2c305c",
    near: "#1f2348",
    trim: "#4a5390",
    window: "#ffd77a",
    windowOdds: 0.42,
    river: ["#c9874a", "#1a1f48"],
    shimmer: "#ffd27a",
    eye: ["#ffd27a", "#7d8bff"],
    capsule: "#ffe9c2",
    clock: "#ffe7a8",
  },
  night: {
    sky: ["#0b0d2e", "#1c2a6e", "#2a5bb8"],
    far: "#1d2458",
    mid: "#161c48",
    near: "#0f1438",
    trim: "#2a3584",
    window: "#ffd77a",
    windowOdds: 0.5,
    river: ["#2a3f9e", "#070920"],
    shimmer: "#ffd27a",
    eye: ["#5fe8ff", "#7d8bff"],
    capsule: "#d6f6ff",
    clock: "#ffe7a8",
  },
  day: {
    sky: ["#bcd7ff", "#d6e4fa", "#f6e3d2"],
    far: "#aebbd8",
    mid: "#8a9cc4",
    near: "#6a7cab",
    trim: "#9fb0d6",
    window: "#fff6dc",
    windowOdds: 0.82,
    river: ["#9fbce8", "#e2ecfb"],
    shimmer: "#ffffff",
    eye: ["#ffffff", "#c9d6f2"],
    capsule: "#ffffff",
    clock: "#fff6de",
  },
};

/**
 * London skyline: Palace of Westminster with the Elizabeth Tower, Westminster
 * Bridge with a red bus, the London Eye, St Paul's, the Gherkin, the Shard and
 * Tower Bridge over the Thames. Night has stars and a moon; morning has a low
 * sun, clouds and birds. Original artwork.
 */
export function London({ time, className, height = 320, celestial = true }: { time: "night" | "day" | "evening"; className?: string; height?: number | string; celestial?: boolean }) {
  const id = useId().replace(/:/g, "") + time;
  const p = palettes[time];
  const night = time !== "day";
  const r = rng(11);
  const stars = Array.from({ length: 80 }, () => ({ x: r() * 1440, y: r() * 190, s: r() * 1.3 + 0.3, o: r() * 0.7 + 0.2 }));
  const blocks: { x: number; w: number; h: number }[] = [];
  let x = 640;
  while (x < 1460) {
    const w = 26 + r() * 38;
    blocks.push({ x, w, h: 34 + r() * 74 });
    x += w + 3;
  }
  const lit = blocks.flatMap((b) =>
    Array.from({ length: Math.floor((b.w * b.h) / 260) }, () => ({ x: b.x + 4 + r() * (b.w - 9), y: 330 - b.h + 6 + r() * (b.h - 14), on: r() < p.windowOdds })),
  );
  const spokes = Array.from({ length: 24 }, (_, i) => (i / 24) * Math.PI * 2);
  const spires = Array.from({ length: 15 }, (_, i) => 108 + i * 18);
  return (
    <svg viewBox="0 0 1440 400" preserveAspectRatio="xMidYMax slice" className={cn("block w-full", className)} style={{ height }} aria-hidden>
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.sky[0]} stopOpacity="0" />
          <stop offset="0.55" stopColor={p.sky[1]} stopOpacity={night ? 0.55 : 0.7} />
          <stop offset="1" stopColor={p.sky[2]} stopOpacity={night ? 0.75 : 0.95} />
        </linearGradient>
        <radialGradient id={`${id}glow`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={night ? "#ffe9b8" : "#fff1c4"} />
          <stop offset="0.35" stopColor={night ? "#cfe6ff" : "#ffc98a"} stopOpacity="0.6" />
          <stop offset="1" stopColor={night ? "#8fb8ff" : "#ffb070"} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}river`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.river[0]} stopOpacity="0.9" />
          <stop offset="1" stopColor={p.river[1]} />
        </linearGradient>
        <linearGradient id={`${id}eye`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={p.eye[0]} />
          <stop offset="1" stopColor={p.eye[1]} />
        </linearGradient>
        <filter id={`${id}blur`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
        {/* Light falls from the sun (right) and the sky above; stone darkens towards the street. */}
        {(["far", "mid", "near"] as const).map((k) => (
          <linearGradient key={k} id={`${id}${k}`} x1="0" y1="120" x2="0" y2="330" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor={mixHex(p[k], night ? "#3a4fbf" : "#ffffff", night ? 0.18 : 0.3)} />
            <stop offset="0.6" stopColor={p[k]} />
            <stop offset="1" stopColor={mixHex(p[k], "#000000", night ? 0.25 : 0.14)} />
          </linearGradient>
        ))}
        <linearGradient id={`${id}haze`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.sky[2]} stopOpacity="0" />
          <stop offset="1" stopColor={p.sky[2]} stopOpacity={night ? 0.35 : 0.55} />
        </linearGradient>
      </defs>

      <rect width="1440" height="400" fill={`url(#${id}sky)`} />

      {night ? (
        <g>
          {stars.map((s, i) => (
            <circle key={i} cx={s.x} cy={s.y} r={s.s} fill="#fff" opacity={s.o} />
          ))}
          {celestial ? <circle cx="1010" cy="96" r="92" fill={`url(#${id}glow)`} /> : null}
          {celestial ? <circle cx="1010" cy="96" r="25" fill="#f1efe8" opacity="0.95" /> : null}
          {celestial ? <circle cx="1002" cy="90" r="6" fill="#b9b6ad" opacity="0.45" filter={`url(#${id}blur)`} /> : null}
          {celestial ? <circle cx="1018" cy="102" r="5" fill="#b9b6ad" opacity="0.4" filter={`url(#${id}blur)`} /> : null}
        </g>
      ) : (
        <g>
          {celestial ? <circle cx="1010" cy="120" r="150" fill={`url(#${id}glow)`} /> : null}
          {celestial ? <circle cx="1010" cy="120" r="34" fill="#fff6d6" opacity="0.9" filter={`url(#${id}blur)`} /> : null}
          {celestial ? <circle cx="1010" cy="120" r="26" fill="#fffdf4" /> : null}
</g>
      )}

      {/* City blocks behind the landmarks */}
      <g fill={`url(#${id}far)`} opacity="0.85">
        {blocks.map((b, i) => (
          <rect key={i} x={b.x} y={330 - b.h} width={b.w} height={b.h} />
        ))}
      </g>
      {lit.map((w, i) => (w.on ? <rect key={i} x={w.x} y={w.y} width="3" height="4" fill={p.window} opacity={night ? 0.85 : 0.6} /> : null))}

      <rect x="0" y="200" width="1440" height="130" fill={`url(#${id}haze)`} />
      {/* St Paul's Cathedral */}
      <g fill={`url(#${id}mid)`}>
        <rect x="738" y="288" width="64" height="42" />
        <rect x="752" y="266" width="36" height="24" />
        <path d="M748 268 A22 24 0 0 1 792 268 Z" />
        <rect x="767" y="232" width="6" height="14" />
        <path d="M770 222 v12 M765 227 h10" stroke={p.mid} strokeWidth="2" />
      </g>
      {/* The Gherkin */}
      <path d="M884 330 C880 284 888 250 902 234 C916 250 924 284 920 330 Z" fill={`url(#${id}mid)`} />
      <path d="M889 300 L915 284 M887 276 L917 262 M890 254 L912 246" stroke={p.trim} strokeWidth="1.5" opacity="0.7" />
      {/* The Shard */}
      <path d="M1012 330 L1038 140 L1041 132 L1046 140 L1072 330 Z" fill={`url(#${id}mid)`} />
      <path d="M1041 132 L1046 140 L1072 330 L1041 330 Z" fill="#fff" opacity={night ? 0.04 : 0.16} />
      <path d="M1041 132 L1041 330" stroke={p.trim} strokeWidth="1.5" opacity="0.6" />

      {/* Palace of Westminster */}
      <g fill={`url(#${id}near)`}>
        <rect x="60" y="210" width="44" height="120" />
        <path d="M58 210 h48 l-4 -8 h-40 Z" />
        {[62, 74, 86, 98].map((px) => (
          <path key={px} d={`M${px} 202 l2 -10 l2 10 Z`} />
        ))}
        <rect x="104" y="266" width="196" height="64" />
        {spires.map((sx) => (
          <path key={sx} d={`M${sx} 266 l3 -14 l3 14 Z`} />
        ))}
        {/* Elizabeth Tower */}
        <rect x="300" y="150" width="36" height="180" />
        <rect x="295" y="158" width="46" height="40" rx="2" />
        <rect x="302" y="122" width="32" height="36" />
        <path d="M298 124 L318 68 L338 124 Z" />
        <rect x="317" y="52" width="2" height="18" />
        <path d="M296 160 l2 -10 l2 10 Z M336 160 l2 -10 l2 10 Z" />
      </g>
      <g>
        {night ? <circle cx="318" cy="178" r="20" fill={p.clock} opacity="0.35" filter={`url(#${id}blur)`} /> : null}
        <circle cx="318" cy="178" r="14" fill={p.clock} stroke={p.trim} strokeWidth="2" />
        <path d="M318 178 L318 168 M318 178 L325 181" stroke={p.near} strokeWidth="2" strokeLinecap="round" />
      </g>
      {/* Palace windows */}
      {Array.from({ length: 9 }, (_, i) => (
        <rect key={i} x={116 + i * 20} y="284" width="5" height="12" rx="2" fill={p.window} opacity={night ? 0.7 : 0.45} />
      ))}

      {/* London Eye */}
      <g transform="translate(590 205)">
        <path d="M0 0 L-34 125 M0 0 L-6 125" stroke={p.near} strokeWidth="5" strokeLinecap="round" />
        <g className="eye-spin">
          {night ? <circle r="106" fill="none" stroke={`url(#${id}eye)`} strokeWidth="5" filter={`url(#${id}blur)`} opacity="0.75" /> : null}
          <circle r="106" fill="none" stroke={`url(#${id}eye)`} strokeWidth="3" />
          <circle r="96" fill="none" stroke={p.eye[1]} strokeOpacity="0.45" strokeWidth="1" />
          {spokes.map((a, i) => (
            <g key={i}>
              <line x1="0" y1="0" x2={Math.cos(a) * 106} y2={Math.sin(a) * 106} stroke={p.eye[1]} strokeOpacity="0.4" strokeWidth="1" />
              <ellipse cx={Math.cos(a) * 112} cy={Math.sin(a) * 112} rx="5" ry="4" fill={p.capsule} opacity="0.95" />
            </g>
          ))}
        </g>
        <circle r="9" fill={p.near} />
        <circle r="4" fill={p.capsule} />
      </g>

      {/* Tower Bridge */}
      <g fill={`url(#${id}near)`}>
        <path d="M1110 318 Q1160 300 1188 214" stroke={p.near} strokeWidth="4" fill="none" />
        <path d="M1394 214 Q1420 300 1450 318" stroke={p.near} strokeWidth="4" fill="none" />
        <rect x="1184" y="196" width="48" height="134" />
        <rect x="1350" y="196" width="48" height="134" />
        <path d="M1180 198 L1208 150 L1236 198 Z M1346 198 L1374 150 L1402 198 Z" />
        {[1182, 1226, 1348, 1392].map((tx) => (
          <path key={tx} d={`M${tx} 198 v-22 l4 -8 l4 8 v22 Z`} />
        ))}
        <rect x="1232" y="204" width="118" height="7" />
        <rect x="1232" y="216" width="118" height="5" />
        <rect x="1232" y="296" width="118" height="8" />
        <rect x="1100" y="304" width="350" height="6" />
      </g>
      {[1196, 1214, 1362, 1380].map((wx) => (
        <rect key={wx} x={wx} y="232" width="6" height="16" rx="3" fill={p.window} opacity={night ? 0.75 : 0.5} />
      ))}

      {/* Westminster Bridge and a red bus */}
      <g fill={p.near}>
        <rect x="336" y="308" width="230" height="8" />
        {[352, 404, 456, 508].map((ax) => (
          <path key={ax} d={`M${ax} 316 h44 v14 a22 12 0 0 0 -44 0 Z`} />
        ))}
      </g>
      <g className="bus-drive">
        <rect x="380" y="280" width="54" height="28" rx="5" fill="#e3342f" />
        <rect x="380" y="292" width="54" height="2" fill="#b4231f" />
        {[384, 396, 408, 420].map((bx) => (
          <rect key={bx} x={bx} y="283" width="9" height="6" rx="1.5" fill={night ? "#ffe39a" : "#dff1ff"} />
        ))}
        {[384, 396, 408, 420].map((bx) => (
          <rect key={bx + 1} x={bx} y="296" width="9" height="6" rx="1.5" fill={night ? "#ffe39a" : "#dff1ff"} />
        ))}
        <circle cx="391" cy="309" r="4" fill="#1b1340" />
        <circle cx="423" cy="309" r="4" fill="#1b1340" />
      </g>

      {/* The Thames */}
      <rect x="0" y="328" width="1440" height="6" fill={p.trim} />
      <rect x="0" y="334" width="1440" height="66" fill={`url(#${id}river)`} />
      <g stroke={p.shimmer} strokeLinecap="round" opacity={night ? 0.45 : 0.7}>
        {[
          [300, 346, 36],
          [560, 352, 60],
          [600, 368, 30],
          [1000, 348, 44],
          [1260, 360, 70],
          [1360, 376, 34],
          [140, 372, 52],
          [820, 380, 40],
        ].map(([sx, sy, len], i) => (
          <line key={i} x1={sx} y1={sy} x2={sx + len} y2={sy} strokeWidth="2" />
        ))}
      </g>
    </svg>
  );
}

/** The London skyline that follows the theme: night in dark mode, morning in light mode. */
export function CityNight({ className, height = 320, celestial = true }: { className?: string; height?: number | string; celestial?: boolean }) {
  return (
    <>
      <London time="night" height={height} celestial={celestial} className={cn("hidden dark:block", className)} />
      <London time="day" height={height} celestial={celestial} className={cn("dark:hidden", className)} />
    </>
  );
}

type SceneKind = "sunset" | "castle" | "mountains" | "city" | "rain";

/** Small scenic illustrations for story covers. Original artwork. */
export function Scene({ kind, className }: { kind: SceneKind; className?: string }) {
  const id = useId().replace(/:/g, "");
  const r = rng(kind.length * 31 + kind.charCodeAt(0));
  const skies: Record<SceneKind, [string, string, string]> = {
    sunset: ["#14205e", "#e0703a", "#ffc46b"],
    castle: ["#0f0b3a", "#3b1f8a", "#a35dd6"],
    mountains: ["#1c3f9e", "#4f8ee8", "#ffd2a1"],
    city: ["#0b0f3a", "#1f3a8a", "#ffb36b"],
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
          <circle cx="250" cy="60" r="40" fill="#ffe0a0" opacity="0.3" />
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
              <rect x={sx} y="110" width="70" height="44" fill={["#2b6fd6", "#e0a030", "#1fa38a"][i]} opacity="0.85" />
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
