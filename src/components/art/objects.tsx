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
      {gem(32, 6, 3.6, "#ff5a4d", "#7a0a12", "a")}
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

export const skins = ["#f3d0b5", "#e4b08a", "#c68c62", "#966142", "#62402b"];
export const hairs = ["#1a120d", "#3b2417", "#6b4024", "#b98a52", "#7a3a1c", "#8d919c"];
export const shirts = ["#4f5bff", "#1fa8e0", "#14a38b", "#3f5a8f", "#e0962b", "#2b3140"];
const irises = ["#3b2416", "#5a3a1e", "#6b4a1f", "#3f5f7a", "#4f6b3a"];

/** Mix a hex colour towards another by t (0..1). */
function mix(a: string, b: string, t: number) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `#${pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
}

/** Curly hair: overlapping curls around the head, shaded for depth. */
const CURLS = Array.from({ length: 15 }, (_, i) => {
  const a = Math.PI * (0.92 + (i / 14) * 1.16);
  return { x: 32 + Math.cos(a) * 14, y: 25 + Math.sin(a) * 13.5, r: 5 + ((i * 7) % 3) * 0.6 };
});

/**
 * Portrait avatar generated from a name (or a chosen look), so every learner gets a
 * consistent face: studio backdrop, shaded skin, real eyes with catchlights, brows,
 * nose and lips, four hair styles and a collared top.
 */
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
  const iris = irises[(h >>> 12) % irises.length];
  const style = look?.style ?? (h >>> 9) % 4; // 0 short, 1 long, 2 bun, 3 curly
  const skinHi = mix(skin, "#ffffff", 0.28);
  const skinLo = mix(skin, "#3a1d10", 0.32);
  const hairHi = mix(hair, "#ffffff", 0.3);
  const lip = mix(skin, "#8a3a2a", 0.42);
  const brow = mix(hair, "#000000", 0.15);
  const eye = (cx: number) => (
    <g>
      <ellipse cx={cx} cy="28.8" rx="2.7" ry="1.75" fill="#fbf8f4" />
      <circle cx={cx + 0.15} cy="28.8" r="1.5" fill={iris} />
      <circle cx={cx + 0.15} cy="28.8" r="0.72" fill="#0d0805" />
      <circle cx={cx + 0.7} cy="28.25" r="0.48" fill="#fff" />
      <path d={`M${cx - 2.9} 28.5 Q${cx} 26.6 ${cx + 2.9} 28.5`} stroke={mix(skin, "#1a0d06", 0.65)} strokeWidth="0.85" fill="none" strokeLinecap="round" />
    </g>
  );
  return (
    <span
      role="img"
      aria-label={name}
      className={cn("relative inline-grid shrink-0 place-items-center rounded-full", ring && "p-[3px] [background:var(--grad-brand)] glow", className)}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 64 64" className="size-full rounded-full" aria-hidden>
        <defs>
          <radialGradient id={`${id}bg`} cx="0.5" cy="0.32" r="0.75">
            <stop offset="0" stopColor="#3d5bd6" />
            <stop offset="0.55" stopColor="#1c2668" />
            <stop offset="1" stopColor="#0b0f33" />
          </radialGradient>
          <radialGradient id={`${id}sk`} cx="0.4" cy="0.34" r="0.75">
            <stop offset="0" stopColor={skinHi} />
            <stop offset="0.55" stopColor={skin} />
            <stop offset="1" stopColor={skinLo} />
          </radialGradient>
          <linearGradient id={`${id}hr`} x1="0.2" y1="0" x2="0.6" y2="1">
            <stop offset="0" stopColor={hairHi} />
            <stop offset="0.45" stopColor={hair} />
            <stop offset="1" stopColor={mix(hair, "#000000", 0.35)} />
          </linearGradient>
          <linearGradient id={`${id}sh`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={mix(shirt, "#ffffff", 0.18)} />
            <stop offset="1" stopColor={mix(shirt, "#000000", 0.35)} />
          </linearGradient>
          <clipPath id={`${id}c`}>
            <circle cx="32" cy="32" r="32" />
          </clipPath>
          <filter id={`${id}soft`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="1.2" />
          </filter>
        </defs>
        <g clipPath={`url(#${id}c)`}>
          <rect width="64" height="64" fill={`url(#${id}bg)`} />
          <ellipse cx="32" cy="26" rx="20" ry="18" fill="#7fa6ff" opacity="0.14" filter={`url(#${id}soft)`} />
          <g transform="translate(32 38) scale(1.1) translate(-32 -38)">
          {/* hair behind the head */}
          {style === 1 ? <path d="M17.5 27 C16.5 40 17.5 52 20 60 H44 C46.5 52 47.5 40 46.5 27 C46.5 16 40.5 11.5 32 11.5 C23.5 11.5 17.5 16 17.5 27 Z" fill={`url(#${id}hr)`} /> : null}
          {style === 3 ? (
            <g fill={`url(#${id}hr)`}>
              {CURLS.map((c, i) => (
                <circle key={i} cx={c.x} cy={c.y} r={c.r + 1.4} />
              ))}
              <ellipse cx="32" cy="22" rx="14" ry="11" />
            </g>
          ) : null}
          {/* shoulders and top */}
          <path d="M7 64 C7 52 16.5 46.5 27 45.6 L32 49.5 L37 45.6 C47.5 46.5 57 52 57 64 Z" fill={`url(#${id}sh)`} />
          <path d="M27 45.6 L32 52.5 L37 45.6" stroke={mix(shirt, "#000000", 0.45)} strokeWidth="1.1" fill="none" strokeLinejoin="round" />
          <path d="M14 56 C17 51 21 48.5 26 47.5" stroke="#fff" strokeOpacity="0.18" strokeWidth="1" fill="none" />
          {/* neck */}
          <path d="M27.4 36 H36.6 V45.4 C36.6 47.4 34.6 48.6 32 48.6 C29.4 48.6 27.4 47.4 27.4 45.4 Z" fill={skin} />
          <ellipse cx="32" cy="38.6" rx="5.2" ry="2.4" fill={skinLo} opacity="0.55" filter={`url(#${id}soft)`} />
          {/* ears and face */}
          <ellipse cx="20.6" cy="29.5" rx="2.2" ry="3.2" fill={skin} />
          <ellipse cx="43.4" cy="29.5" rx="2.2" ry="3.2" fill={skin} />
          <path d="M20.6 27 C20.6 18.4 25.6 14.6 32 14.6 C38.4 14.6 43.4 18.4 43.4 27 C43.4 35.2 38.8 41.6 32 41.6 C25.2 41.6 20.6 35.2 20.6 27 Z" fill={`url(#${id}sk)`} />
          <circle cx="25" cy="33.2" r="2.8" fill="#e38a5c" opacity="0.16" filter={`url(#${id}soft)`} />
          <circle cx="39" cy="33.2" r="2.8" fill="#e38a5c" opacity="0.16" filter={`url(#${id}soft)`} />
          {/* features */}
          <path d="M24.5 25.4 Q27.2 23.9 30 25" stroke={brow} strokeWidth="1.35" fill="none" strokeLinecap="round" />
          <path d="M34 25 Q36.8 23.9 39.5 25.4" stroke={brow} strokeWidth="1.35" fill="none" strokeLinecap="round" />
          {eye(27.3)}
          {eye(36.7)}
          <path d="M32.3 29.8 Q31.6 33 30.6 34 Q32 35 33.5 34.2" stroke={skinLo} strokeWidth="0.9" fill="none" strokeLinecap="round" opacity="0.75" />
          <path d="M28.6 36.7 Q30.6 36.1 32 36.7 Q33.4 36.1 35.4 36.7 Q32 37.9 28.6 36.7 Z" fill={lip} />
          <path d="M29 36.9 Q32 39.7 35 36.9 Q32 38.1 29 36.9 Z" fill={mix(lip, "#ffffff", 0.12)} />
          {/* hair in front */}
          {style === 0 ? (
            <>
              <path d="M19.8 27.5 C19 17 24.5 12.4 32.2 12.4 C40 12.4 45.2 17 44.2 27.5 C43 22.6 40.6 19.8 36 19.1 C31 18.5 26.4 19.5 23.4 21.6 C21.7 22.9 20.6 25 19.8 27.5 Z" fill={`url(#${id}hr)`} />
              <path d="M27 14.6 C30 16.4 34 17.4 40 17" stroke={hairHi} strokeOpacity="0.5" strokeWidth="0.8" fill="none" strokeLinecap="round" />
            </>
          ) : null}
          {style === 1 ? (
            <>
              <path d="M20 28.5 C19.6 18 25 13.4 32 13.4 C39 13.4 44.4 18 44 28.5 C41.5 21.5 37 19.4 31 19.9 C26.4 20.4 22.4 23.6 20 28.5 Z" fill={`url(#${id}hr)`} />
              <path d="M24 17.5 C27 15.8 31 15.4 35 16" stroke={hairHi} strokeOpacity="0.5" strokeWidth="0.8" fill="none" strokeLinecap="round" />
            </>
          ) : null}
          {style === 2 ? (
            <>
              <circle cx="32" cy="10.6" r="5.6" fill={`url(#${id}hr)`} />
              <path d="M20.2 26.5 C20.2 17.6 25.6 13.5 32 13.5 C38.4 13.5 43.8 17.6 43.8 26.5 C40 20.6 24 20.6 20.2 26.5 Z" fill={`url(#${id}hr)`} />
              <path d="M24.5 17.2 C28 15.4 36 15.4 39.5 17.2" stroke={hairHi} strokeOpacity="0.45" strokeWidth="0.8" fill="none" />
            </>
          ) : null}
          {style === 3 ? (
            <g>
              {CURLS.filter((c) => c.y < 22).map((c, i) => (
                <circle key={i} cx={c.x} cy={c.y + 1} r={c.r} fill={`url(#${id}hr)`} />
              ))}
              {CURLS.filter((c) => c.y < 22).map((c, i) => (
                <path key={`h${i}`} d={`M${c.x - 2} ${c.y - 1} q2 -2 4 0`} stroke={hairHi} strokeOpacity="0.45" strokeWidth="0.7" fill="none" />
              ))}
            </g>
          ) : null}
          </g>
          <circle cx="32" cy="32" r="31.4" fill="none" stroke="#fff" strokeOpacity="0.12" />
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
  indigo: ["#9aa4ff", "#4b4fe0"],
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
