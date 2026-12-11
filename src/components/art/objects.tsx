import { useId, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/* Small original illustrations used across the app. */

export function Trophy({ size = 120, className }: { size?: number; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" className={cn("overflow-visible", className)} aria-hidden>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff0a8" />
          <stop offset="0.45" stopColor="#ffc93c" />
          <stop offset="1" stopColor="#e38a00" />
        </linearGradient>
        <radialGradient id={`${id}h`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffd65a" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffd65a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="60" cy="52" r="58" fill={`url(#${id}h)`} />
      <path d="M30 22 H18 C14 22 12 26 13 30 C15 42 24 50 36 52" fill="none" stroke={`url(#${id}g)`} strokeWidth="6" strokeLinecap="round" />
      <path d="M90 22 H102 C106 22 108 26 107 30 C105 42 96 50 84 52" fill="none" stroke={`url(#${id}g)`} strokeWidth="6" strokeLinecap="round" />
      <path d="M30 16 H90 V36 C90 56 77 70 60 70 C43 70 30 56 30 36 Z" fill={`url(#${id}g)`} />
      <path d="M38 22 V36 C38 48 45 58 54 62" stroke="#fff" strokeOpacity="0.55" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M60 28 L63.5 36.5 L72 37.5 L65.5 43 L67.5 51.5 L60 47 L52.5 51.5 L54.5 43 L48 37.5 L56.5 36.5 Z" fill="#fff8d6" />
      <rect x="54" y="70" width="12" height="14" fill="#e9a20e" />
      <rect x="40" y="84" width="40" height="10" rx="3" fill={`url(#${id}g)`} />
      <rect x="34" y="94" width="52" height="12" rx="3" fill="#6a3fd0" />
      <rect x="34" y="94" width="52" height="4" rx="2" fill="#8f6cff" />
      {[
        [14, 10, 4],
        [104, 8, 3],
        [8, 70, 3],
        [112, 64, 4],
      ].map(([x, y, s], i) => (
        <path key={i} d={`M${x} ${y - s * 2} L${x + s * 0.6} ${y - s * 0.6} L${x + s * 2} ${y} L${x + s * 0.6} ${y + s * 0.6} L${x} ${y + s * 2} L${x - s * 0.6} ${y + s * 0.6} L${x - s * 2} ${y} L${x - s * 0.6} ${y - s * 0.6} Z`} fill="#ffe9a0" />
      ))}
    </svg>
  );
}

export function Chest({ size = 110, className }: { size?: number; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg width={size} height={size * 0.82} viewBox="0 0 120 98" className={cn("overflow-visible", className)} aria-hidden>
      <defs>
        <linearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b5652f" />
          <stop offset="1" stopColor="#6e3515" />
        </linearGradient>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff0a8" />
          <stop offset="1" stopColor="#f0a400" />
        </linearGradient>
        <radialGradient id={`${id}l`} cx="0.5" cy="0.6" r="0.6">
          <stop offset="0" stopColor="#ffe17a" stopOpacity="0.95" />
          <stop offset="1" stopColor="#ffb02e" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="60" cy="44" rx="56" ry="34" fill={`url(#${id}l)`} />
      <path d="M14 38 L22 8 C24 3 28 2 32 2 H88 C92 2 96 3 98 8 L106 38 Z" fill={`url(#${id}w)`} transform="rotate(-10 60 38)" />
      <path d="M14 38 L22 8 C24 3 28 2 32 2 H88 C92 2 96 3 98 8 L106 38" fill="none" stroke={`url(#${id}g)`} strokeWidth="4" transform="rotate(-10 60 38)" />
      {[36, 48, 60, 72, 84].map((cx, i) => (
        <circle key={cx} cx={cx} cy={40 - (i % 2) * 6} r="7" fill={`url(#${id}g)`} stroke="#c47c00" strokeWidth="1" />
      ))}
      <rect x="12" y="42" width="96" height="50" rx="6" fill={`url(#${id}w)`} />
      <rect x="12" y="42" width="96" height="9" fill={`url(#${id}g)`} />
      <rect x="20" y="42" width="8" height="50" fill={`url(#${id}g)`} opacity="0.85" />
      <rect x="92" y="42" width="8" height="50" fill={`url(#${id}g)`} opacity="0.85" />
      <rect x="51" y="52" width="18" height="22" rx="4" fill={`url(#${id}g)`} />
      <circle cx="60" cy="61" r="3" fill="#6e3515" />
      <rect x="58.5" y="62" width="3" height="7" fill="#6e3515" />
      <path d="M10 18 l3 6 l6 3 l-6 3 l-3 6 l-3 -6 l-6 -3 l6 -3 z M112 12 l2 4 l4 2 l-4 2 l-2 4 l-2 -4 l-4 -2 l4 -2 z" fill="#fff4c2" />
    </svg>
  );
}

export function Crown({ size = 56, className }: { size?: number; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg width={size} height={size * 0.8} viewBox="0 0 64 52" className={cn("overflow-visible", className)} aria-hidden>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff2a8" />
          <stop offset="0.5" stopColor="#ffc93c" />
          <stop offset="1" stopColor="#e08800" />
        </linearGradient>
      </defs>
      <path d="M6 16 L18 30 L32 6 L46 30 L58 16 L54 42 H10 Z" fill={`url(#${id}g)`} stroke="#b86e00" strokeWidth="1.2" strokeLinejoin="round" />
      <rect x="9" y="42" width="46" height="8" rx="2" fill={`url(#${id}g)`} stroke="#b86e00" strokeWidth="1.2" />
      <circle cx="32" cy="6" r="4" fill="#ff5c9a" />
      <circle cx="6" cy="16" r="3.4" fill="#7c6bff" />
      <circle cx="58" cy="16" r="3.4" fill="#36c6ff" />
      <circle cx="32" cy="33" r="4.5" fill="#7c6bff" stroke="#fff" strokeOpacity="0.6" />
      <path d="M14 22 L18 30" stroke="#fff" strokeOpacity="0.6" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** Friendly tutor robot. */
export function TutorBot({ size = 64, className }: { size?: number; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={cn("shrink-0 overflow-visible", className)} aria-hidden>
      <defs>
        <linearGradient id={`${id}h`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#cfd6ff" />
        </linearGradient>
        <linearGradient id={`${id}v`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2a2370" />
          <stop offset="1" stopColor="#0f1240" />
        </linearGradient>
      </defs>
      <line x1="32" y1="6" x2="32" y2="14" stroke="#a99bff" strokeWidth="3" strokeLinecap="round" />
      <circle cx="32" cy="5" r="4" fill="#36c6ff" />
      <rect x="8" y="14" width="48" height="40" rx="16" fill={`url(#${id}h)`} />
      <rect x="4" y="28" width="6" height="14" rx="3" fill="#7c6bff" />
      <rect x="54" y="28" width="6" height="14" rx="3" fill="#7c6bff" />
      <rect x="14" y="22" width="36" height="24" rx="11" fill={`url(#${id}v)`} />
      <circle cx="24" cy="33" r="4.2" fill="#5fe0ff" />
      <circle cx="40" cy="33" r="4.2" fill="#5fe0ff" />
      <path d="M27 40 Q32 43 37 40" stroke="#5fe0ff" strokeWidth="2" fill="none" strokeLinecap="round" />
      <circle cx="22.5" cy="31.5" r="1.3" fill="#fff" />
      <circle cx="38.5" cy="31.5" r="1.3" fill="#fff" />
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
const STARS = (() => {
  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const make = (n: number, big: number) =>
    Array.from({ length: n }, () => ({ x: rand() * 100, y: rand() * 100, r: rand() * big + 0.25, o: rand() * 0.6 + 0.2, d: (rand() * 4).toFixed(2) }));
  return { far: make(120, 0.9), near: make(45, 1.6) };
})();

function StarLayer({ stars, className }: { stars: typeof STARS.far; className: string }) {
  // Two copies side by side so the slow drift loops without a seam.
  return (
    <div className={className}>
      <div className="flex h-full w-[200%] animate-drift">
        {[0, 1].map((copy) => (
          <svg key={copy} className="h-full w-1/2" aria-hidden preserveAspectRatio="none">
            {stars.map((st, i) => (
              <circle key={i} cx={`${st.x}%`} cy={`${st.y}%`} r={st.r} fill="#fff" opacity={st.o} className="animate-twinkle" style={{ animationDelay: `${st.d}s` }} />
            ))}
          </svg>
        ))}
      </div>
    </div>
  );
}

const CLOUDS = [
  { top: "8%", w: 220, dur: 140, delay: -20, o: 0.75 },
  { top: "22%", w: 160, dur: 110, delay: -70, o: 0.6 },
  { top: "5%", w: 280, dur: 170, delay: -120, o: 0.55 },
  { top: "34%", w: 140, dur: 125, delay: -40, o: 0.45 },
];

/* Live sky behind the app: drifting, twinkling stars at night; slow clouds in the morning. Both react to the pointer. */
export function Starfield() {
  return (
    <>
      <div className="pointer-events-none fixed inset-0 -z-10 hidden overflow-hidden dark:block" aria-hidden>
        <StarLayer stars={STARS.far} className="parallax-far absolute -inset-8" />
        <StarLayer stars={STARS.near} className="parallax-near absolute -inset-8" />
      </div>
      <div className="parallax-far pointer-events-none fixed inset-0 -z-10 overflow-hidden dark:hidden" aria-hidden>
        {CLOUDS.map((c, i) => (
          <div
            key={i}
            className="absolute left-0"
            style={{ top: c.top, width: c.w, height: c.w * 0.32, opacity: c.o, animation: `sky-cloud ${c.dur}s linear ${c.delay}s infinite` }}
          >
            <span className="absolute inset-x-0 bottom-0 h-1/2 rounded-full bg-white blur-[2px]" />
            <span className="absolute bottom-[25%] left-[18%] h-[75%] w-[38%] rounded-full bg-white blur-[2px]" />
            <span className="absolute bottom-[25%] left-[45%] h-full w-[34%] rounded-full bg-white blur-[2px]" />
          </div>
        ))}
      </div>
    </>
  );
}
