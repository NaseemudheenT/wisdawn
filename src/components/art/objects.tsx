import { useId, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/* Small original illustrations used across the app. */

/** Polished gold cup on a dark stone plinth with a brass plate. */
export function Trophy({ size = 120, className }: { size?: number; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" className={cn("overflow-visible", className)} aria-hidden>
      <defs>
        <linearGradient id={`${id}m`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#6e4604" />
          <stop offset="0.16" stopColor="#d9a520" />
          <stop offset="0.3" stopColor="#fff4bf" />
          <stop offset="0.42" stopColor="#f2c230" />
          <stop offset="0.68" stopColor="#a8740a" />
          <stop offset="0.86" stopColor="#e3ad24" />
          <stop offset="1" stopColor="#5f3c03" />
        </linearGradient>
        <linearGradient id={`${id}in`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#5f3c03" />
          <stop offset="0.5" stopColor="#9b6a09" />
          <stop offset="1" stopColor="#4a2e02" />
        </linearGradient>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a3456" />
          <stop offset="0.12" stopColor="#2a2542" />
          <stop offset="1" stopColor="#14111f" />
        </linearGradient>
        <radialGradient id={`${id}h`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffcf4a" stopOpacity="0.4" />
          <stop offset="1" stopColor="#ffcf4a" stopOpacity="0" />
        </radialGradient>
        <filter id={`${id}b`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.6" />
        </filter>
      </defs>
      <circle cx="60" cy="46" r="56" fill={`url(#${id}h)`} />
      <ellipse cx="60" cy="112" rx="40" ry="5" fill="#000" opacity="0.28" filter={`url(#${id}b)`} />
      {/* handles */}
      <path d="M31 24 H21 C15 24 13 29 14 34 C16 45 25 52 37 54" fill="none" stroke={`url(#${id}m)`} strokeWidth="5.5" strokeLinecap="round" />
      <path d="M89 24 H99 C105 24 107 29 106 34 C104 45 95 52 83 54" fill="none" stroke={`url(#${id}m)`} strokeWidth="5.5" strokeLinecap="round" />
      {/* cup */}
      <path d="M29 16 H91 V36 C91 57 77 72 60 72 C43 72 29 57 29 36 Z" fill={`url(#${id}m)`} />
      <ellipse cx="60" cy="16" rx="31" ry="4.5" fill={`url(#${id}in)`} />
      <ellipse cx="60" cy="16" rx="31" ry="4.5" fill="none" stroke="#fff3bf" strokeOpacity="0.7" strokeWidth="1" />
      <path d="M38 24 V37 C38 50 45 60 53 64" stroke="#fff" strokeOpacity="0.55" strokeWidth="3.5" strokeLinecap="round" fill="none" filter={`url(#${id}b)`} />
      {/* embossed star */}
      <path d="M60 29 L63.4 37 L71.8 37.8 L65.4 43.3 L67.4 51.6 L60 47.2 L52.6 51.6 L54.6 43.3 L48.2 37.8 L56.6 37 Z" fill="#f7cf45" stroke="#8a5c06" strokeOpacity="0.55" strokeWidth="1" />
      <path d="M60 29 L63.4 37 L71.8 37.8 L65.4 43.3" fill="none" stroke="#fff6cc" strokeOpacity="0.8" strokeWidth="0.8" />
      {/* stem and knot */}
      <rect x="55" y="71" width="10" height="12" fill={`url(#${id}m)`} />
      <ellipse cx="60" cy="76" rx="8" ry="3" fill={`url(#${id}m)`} />
      <path d="M44 88 C44 84 50 82 60 82 C70 82 76 84 76 88 Z" fill={`url(#${id}m)`} />
      {/* plinth */}
      <rect x="32" y="88" width="56" height="20" rx="2.5" fill={`url(#${id}s)`} />
      <rect x="32" y="88" width="56" height="2" rx="1" fill="#6a6290" opacity="0.7" />
      <rect x="45" y="94" width="30" height="8" rx="1.2" fill={`url(#${id}m)`} />
      <rect x="49" y="97.4" width="22" height="1.2" rx="0.6" fill="#7a5005" opacity="0.6" />
    </svg>
  );
}

/** Oak chest with iron bands, rivets and a brass lock. */
export function Chest({ size = 110, className }: { size?: number; className?: string }) {
  const id = useId().replace(/:/g, "");
  const rivets = [
    [21, 52], [21, 66], [21, 80], [99, 52], [99, 66], [99, 80], [21, 30], [99, 30],
  ];
  return (
    <svg width={size} height={size * 0.82} viewBox="0 0 120 98" className={cn("overflow-visible", className)} aria-hidden>
      <defs>
        <linearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9a5a2c" />
          <stop offset="0.5" stopColor="#7a4120" />
          <stop offset="1" stopColor="#4e260f" />
        </linearGradient>
        <linearGradient id={`${id}lid`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b06d38" />
          <stop offset="1" stopColor="#6a3517" />
        </linearGradient>
        <linearGradient id={`${id}i`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#23262e" />
          <stop offset="0.35" stopColor="#5d6372" />
          <stop offset="0.55" stopColor="#3b3f4a" />
          <stop offset="1" stopColor="#1a1c22" />
        </linearGradient>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff1b0" />
          <stop offset="0.35" stopColor="#e7b632" />
          <stop offset="0.7" stopColor="#a8740a" />
          <stop offset="1" stopColor="#e3ad24" />
        </linearGradient>
        <radialGradient id={`${id}r`} cx="0.35" cy="0.3" r="0.7">
          <stop offset="0" stopColor="#c9ced9" />
          <stop offset="0.6" stopColor="#5d6372" />
          <stop offset="1" stopColor="#23262e" />
        </radialGradient>
        <radialGradient id={`${id}l`} cx="0.5" cy="0.6" r="0.6">
          <stop offset="0" stopColor="#ffd56a" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffb02e" stopOpacity="0" />
        </radialGradient>
        <filter id={`${id}b`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.8" />
        </filter>
      </defs>
      <ellipse cx="60" cy="46" rx="58" ry="40" fill={`url(#${id}l)`} />
      <ellipse cx="60" cy="94" rx="50" ry="4.5" fill="#000" opacity="0.32" filter={`url(#${id}b)`} />
      {/* body */}
      <rect x="12" y="42" width="96" height="50" rx="3" fill={`url(#${id}w)`} />
      {[56, 70, 84].map((y) => (
        <path key={y} d={`M12 ${y} H108`} stroke="#3a1c09" strokeOpacity="0.55" strokeWidth="1" />
      ))}
      {[48, 62, 77].map((y, i) => (
        <path key={y} d={`M28 ${y} C44 ${y - 2} 58 ${y + 2} 74 ${y - 1} S96 ${y + 1} 92 ${y}`} stroke="#c88a54" strokeOpacity={0.22 - i * 0.04} strokeWidth="0.8" fill="none" />
      ))}
      {/* lid */}
      <path d="M12 44 V28 C12 12 30 6 60 6 C90 6 108 12 108 28 V44 Z" fill={`url(#${id}lid)`} />
      <path d="M16 20 C26 11 44 9 60 9 C76 9 94 11 104 20" stroke="#e0a06a" strokeOpacity="0.35" strokeWidth="1.2" fill="none" />
      <path d="M12 44 H108" stroke="#2a1205" strokeWidth="2" />
      {/* iron bands */}
      <path d="M17 28 C17 15 20 9 25 8 V92 H17 Z" fill={`url(#${id}i)`} />
      <path d="M103 28 C103 15 100 9 95 8 V92 H103 Z" fill={`url(#${id}i)`} />
      <rect x="12" y="40" width="96" height="6" fill={`url(#${id}i)`} />
      {rivets.map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.9" fill={`url(#${id}r)`} />
      ))}
      {/* brass lock */}
      <rect x="50" y="38" width="20" height="24" rx="3" fill={`url(#${id}g)`} stroke="#7a5005" strokeOpacity="0.6" />
      <circle cx="60" cy="48" r="3.2" fill="#2a1a04" />
      <path d="M58.6 49 H61.4 L62.2 56 H57.8 Z" fill="#2a1a04" />
      <path d="M52 40 H68" stroke="#fff6cc" strokeOpacity="0.7" strokeWidth="1" />
    </svg>
  );
}

/** Gold crown with cut gems. */
export function Crown({ size = 56, className }: { size?: number; className?: string }) {
  const id = useId().replace(/:/g, "");
  const gem = (cx: number, cy: number, r: number, c1: string, c2: string, key: string) => (
    <g key={key}>
      <radialGradient id={`${id}${key}`} cx="0.35" cy="0.3" r="0.75">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="0.25" stopColor={c1} />
        <stop offset="1" stopColor={c2} />
      </radialGradient>
      <circle cx={cx} cy={cy} r={r} fill={`url(#${id}${key})`} stroke="#7a5005" strokeOpacity="0.5" strokeWidth="0.8" />
    </g>
  );
  return (
    <svg width={size} height={size * 0.8} viewBox="0 0 64 52" className={cn("overflow-visible", className)} aria-hidden>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7a4f05" />
          <stop offset="0.25" stopColor="#f2c230" />
          <stop offset="0.4" stopColor="#fff3b0" />
          <stop offset="0.6" stopColor="#d9a520" />
          <stop offset="1" stopColor="#6e4604" />
        </linearGradient>
      </defs>
      <path d="M6 16 L18 30 L32 6 L46 30 L58 16 L54 42 H10 Z" fill={`url(#${id}g)`} stroke="#8a5c06" strokeWidth="1" strokeLinejoin="round" />
      <rect x="9" y="42" width="46" height="8" rx="1.5" fill={`url(#${id}g)`} stroke="#8a5c06" strokeWidth="1" />
      {gem(32, 6, 3.6, "#ff6b8b", "#8a0f2e", "a")}
      {gem(6, 16, 3.2, "#8f7cff", "#2a1680", "b")}
      {gem(58, 16, 3.2, "#5fd0ff", "#0b4f7a", "c")}
      {gem(32, 33, 4.2, "#38d39a", "#065c3c", "d")}
      {gem(18, 46, 1.8, "#ffffff", "#9aa1b4", "e")}
      {gem(46, 46, 1.8, "#ffffff", "#9aa1b4", "f")}
    </svg>
  );
}

/** The tutor: a glass orb holding the Wisdawn sunrise. */
export function TutorBot({ size = 64, className }: { size?: number; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={cn("shrink-0 overflow-visible", className)} aria-hidden>
      <defs>
        <radialGradient id={`${id}glow`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0.55" stopColor="#7a5cff" stopOpacity="0.45" />
          <stop offset="1" stopColor="#7a5cff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}orb`} cx="0.36" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#efe9ff" />
          <stop offset="0.22" stopColor="#a68bff" />
          <stop offset="0.6" stopColor="#4b2bd0" />
          <stop offset="1" stopColor="#170c55" />
        </radialGradient>
        <linearGradient id={`${id}sun`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe8a3" />
          <stop offset="1" stopColor="#ff9a5a" />
        </linearGradient>
        <linearGradient id={`${id}sea`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b22b8" stopOpacity="0.9" />
          <stop offset="1" stopColor="#120a3d" stopOpacity="0.95" />
        </linearGradient>
        <clipPath id={`${id}c`}>
          <circle cx="32" cy="32" r="22" />
        </clipPath>
        <filter id={`${id}b`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.4" />
        </filter>
      </defs>
      <circle cx="32" cy="32" r="32" fill={`url(#${id}glow)`} />
      <circle cx="32" cy="32" r="22" fill={`url(#${id}orb)`} />
      <g clipPath={`url(#${id}c)`}>
        <circle cx="32" cy="41" r="9" fill={`url(#${id}sun)`} opacity="0.95" />
        <rect x="8" y="41" width="48" height="16" fill={`url(#${id}sea)`} />
        <path d="M24 45 H40 M27 48.5 H37 M29.5 52 H34.5" stroke="#ffd27a" strokeOpacity="0.7" strokeWidth="1.2" strokeLinecap="round" />
      </g>
      <ellipse cx="25" cy="22" rx="8" ry="5" fill="#fff" opacity="0.55" filter={`url(#${id}b)`} transform="rotate(-28 25 22)" />
      <path d="M44 44 A16 16 0 0 1 30 53" stroke="#9fe6ff" strokeOpacity="0.55" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      <circle cx="32" cy="32" r="21.6" fill="none" stroke="#fff" strokeOpacity="0.28" strokeWidth="0.8" />
      <path d="M50 12 L51 15 L54 16 L51 17 L50 20 L49 17 L46 16 L49 15 Z" fill="#fff" opacity="0.9" />
    </svg>
  );
}

const skins = ["#f6d2b8", "#eab38c", "#c98e62", "#9a6440", "#6b4129"];
const hairs = ["#20140f", "#3d2316", "#7a4a26", "#c9925a", "#1c1a35", "#5b2b6e"];
const shirts = ["#7c6bff", "#36c6ff", "#ff7fc8", "#2fd08e", "#ffb547", "#5f8bff"];

/** Illustrated avatar generated from a name, so every learner gets a consistent face. */
export function PersonAvatar({
  name,
  size = 48,
  className,
  ring,
  look,
}: {
  name: string;
  size?: number;
  className?: string;
  ring?: boolean;
  /** Optional fixed look: hair style 0 short, 1 long, 2 bun, 3 curly. */
  look?: { style?: number; skin?: number; hair?: number; shirt?: number };
}) {
  const id = useId().replace(/:/g, "");
  let h = 0;
  for (let i = 0; i < name.length; i += 1) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  const skin = skins[look?.skin ?? h % skins.length];
  const hair = hairs[look?.hair ?? (h >>> 3) % hairs.length];
  const shirt = shirts[look?.shirt ?? (h >>> 6) % shirts.length];
  const style = look?.style ?? (h >>> 9) % 4; // 0 short, 1 long, 2 bun, 3 curly
  return (
    <span
      role="img"
      aria-label={name}
      className={cn("relative inline-grid shrink-0 place-items-center rounded-full", ring && "p-[3px] [background:var(--grad-brand)] glow", className)}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 64 64" className="size-full rounded-full" aria-hidden>
        <defs>
          <linearGradient id={`${id}bg`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#3a2c8f" />
            <stop offset="1" stopColor="#1b1c5c" />
          </linearGradient>
          <clipPath id={`${id}c`}>
            <circle cx="32" cy="32" r="32" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${id}c)`}>
          <rect width="64" height="64" fill={`url(#${id}bg)`} />
          {style === 1 ? <path d="M16 30 C14 46 18 56 22 60 H42 C46 56 50 46 48 30 Z" fill={hair} /> : null}
          <path d="M10 64 C10 50 20 44 32 44 C44 44 54 50 54 64 Z" fill={shirt} />
          <rect x="27" y="36" width="10" height="10" rx="4" fill={skin} />
          <ellipse cx="32" cy="28" rx="12" ry="13" fill={skin} />
          {style === 0 ? <path d="M19 26 C19 16 26 12 33 12 C41 12 46 17 45 26 C42 20 36 19 28 21 C24 22 21 24 19 26 Z" fill={hair} /> : null}
          {style === 1 ? <path d="M19 28 C18 16 25 12 32 12 C40 12 46 17 45 28 C42 21 36 18 32 19 C27 20 22 23 19 28 Z" fill={hair} /> : null}
          {style === 2 ? (
            <>
              <circle cx="32" cy="10" r="6" fill={hair} />
              <path d="M19 26 C19 17 25 13 32 13 C40 13 45 17 45 26 C40 20 24 20 19 26 Z" fill={hair} />
            </>
          ) : null}
          {style === 3
            ? [20, 25, 31, 37, 43, 22, 42].map((cx, i) => <circle key={i} cx={cx} cy={i > 4 ? 22 : 17 + (i % 2) * 2} r="5.5" fill={hair} />)
            : null}
          <circle cx="27.5" cy="29" r="1.4" fill="#2a1a12" />
          <circle cx="36.5" cy="29" r="1.4" fill="#2a1a12" />
          <path d="M28.5 34 Q32 36.5 35.5 34" stroke="#8a3d2a" strokeWidth="1.4" fill="none" strokeLinecap="round" />
        </g>
      </svg>
    </span>
  );
}

const tones = {
  violet: ["#a37bff", "#6a46ff"],
  blue: ["#6fa8ff", "#3f63ff"],
  cyan: ["#5ee2ff", "#2a9cff"],
  green: ["#6ff0b4", "#1fb57a"],
  gold: ["#ffe27a", "#ffa52b"],
  orange: ["#ffb36b", "#ff6a2b"],
  pink: ["#ff9ad8", "#e2449d"],
  red: ["#ff8a9a", "#e8384f"],
  teal: ["#6ff4da", "#14b39b"],
} as const;
export type GlowTone = keyof typeof tones;

/** Glossy gradient icon tile: the colourful icon style used for labs, stats and menus. */
export function GlowIcon({ tone = "violet", size = 48, children, className }: { tone?: GlowTone; size?: number; children: ReactNode; className?: string }) {
  const [a, b] = tones[tone];
  return (
    <span
      className={cn("relative inline-grid shrink-0 place-items-center overflow-hidden text-white [&_svg]:drop-shadow-[0_2px_3px_rgb(0_0_0/0.35)]", className)}
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.3,
        background: `linear-gradient(145deg, ${a}, ${b})`,
        boxShadow: `0 8px 22px -8px ${b}, inset 0 1px 0 rgb(255 255 255 / 0.45)`,
      }}
      aria-hidden
    >
      <span className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/30 to-transparent" />
      <span className="relative grid place-items-center" style={{ width: size * 0.5, height: size * 0.5 }}>
        {children}
      </span>
    </span>
  );
}

/* Static star field behind the app in the dark theme. */
