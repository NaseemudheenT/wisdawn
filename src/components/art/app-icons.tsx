import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Wisdawn's own app icons: glossy squircle tiles, each with its own colour and a glyph drawn for Wisdawn (not a
 * stock icon set). Glyphs are white with details cut in the tile's deep colour (var(--t2)), so they read like real
 * app icons on a phone home screen or a Mac dock. Used in the side dock, the phone dock and the More menu.
 */

export type TileId =
  | "home"
  | "learn"
  | "practice"
  | "speak"
  | "library"
  | "tools"
  | "more"
  | "profile"
  | "chess"
  | "french"
  | "spanish"
  | "coding"
  | "english"
  | "settings"
  | "trophy"
  | "bell"
  | "words"
  | "stories"
  | "review"
  | "mistakes"
  | "controls";

const D = "var(--t2)";

const GLYPHS: Record<Exclude<TileId, "controls">, { a: string; b: string; g: ReactNode }> = {
  home: {
    a: "#ffc061",
    b: "#ff5f3a",
    g: (
      <>
        <path d="M12 2.8 2.4 11a1.1 1.1 0 0 0 1.4 1.7l.9-.8V19.4A1.8 1.8 0 0 0 6.5 21.2h11a1.8 1.8 0 0 0 1.8-1.8v-7.5l.9.8a1.1 1.1 0 0 0 1.4-1.7z" fill="#fff" />
        <path d="M9.8 21.2v-4.6a2.2 2.2 0 0 1 4.4 0v4.6z" fill={D} />
        <circle cx="12" cy="10.6" r="1.9" fill="#ffd36b" />
      </>
    ),
  },
  learn: {
    a: "#9a86ff",
    b: "#4424d0",
    g: (
      <>
        <path d="M2.8 6.2 8.6 3.8l6.8 2.4 5.8-2.4v14l-5.8 2.4-6.8-2.4-5.8 2.4z" fill="#fff" />
        <path d="M8.6 3.8v14M15.4 6.2v14" stroke={D} strokeOpacity=".28" strokeWidth="1.1" />
        <path d="M5.4 15.6c2.2-.4 2.6-3.2 5-3.4 2.2-.2 2.8 2 5.2 1.4" fill="none" stroke={D} strokeWidth="1.3" strokeLinecap="round" strokeDasharray="1.6 1.9" />
        <path d="M16.6 13.4V8.2l2.6.9-2.6 1.1" fill="#ff5f7a" stroke="#ff5f7a" strokeWidth=".8" strokeLinejoin="round" />
      </>
    ),
  },
  practice: {
    a: "#3fe6aa",
    b: "#0b9474",
    g: (
      <>
        <circle cx="12" cy="12" r="8.6" fill="#fff" />
        <circle cx="12" cy="12" r="5.6" fill={D} fillOpacity=".9" />
        <circle cx="12" cy="12" r="2.8" fill="#fff" />
        <path d="m12 12 7.6-7.6M17.2 3.8l2.6.4.4 2.6" stroke="#ffd36b" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </>
    ),
  },
  speak: {
    a: "#ff86b8",
    b: "#de2f73",
    g: (
      <>
        <rect x="8.6" y="2.6" width="6.8" height="12" rx="3.4" fill="#fff" />
        <path d="M8.6 8.2h2.2M8.6 10.6h2.2M13.2 8.2h2.2M13.2 10.6h2.2" stroke={D} strokeOpacity=".35" strokeWidth="1" />
        <path d="M5.6 11.2a6.4 6.4 0 0 0 12.8 0" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M12 17.8v3.2M8.8 21h6.4" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M20.2 7.4a5 5 0 0 1 0 6.2M3.8 7.4a5 5 0 0 0 0 6.2" stroke="#ffe2ef" strokeWidth="1.4" strokeLinecap="round" fill="none" />
      </>
    ),
  },
  library: {
    a: "#ffd36e",
    b: "#d47f12",
    g: (
      <>
        <rect x="3.2" y="4.2" width="4" height="16" rx="1" fill="#fff" />
        <rect x="7.8" y="6.2" width="3.8" height="14" rx="1" fill="#fff" fillOpacity=".86" />
        <path d="m12.6 7.2 3.7-1 3.9 14.2-3.7 1z" fill="#fff" />
        <path d="M3.2 7.4h4M3.2 16.8h4M7.8 9.2h3.8" stroke={D} strokeOpacity=".45" strokeWidth="1" />
        <path d="m13.6 10.6 3.6-1" stroke={D} strokeOpacity=".45" strokeWidth="1" />
      </>
    ),
  },
  tools: {
    a: "#86b8ff",
    b: "#2a52d2",
    g: (
      <>
        <path d="M14.6 3.4a5 5 0 0 0-4.8 6.4l-6.3 6.3a2.1 2.1 0 0 0 3 3l6.3-6.3a5 5 0 0 0 6.4-4.8l-2.9 2.9-2.7-.7-.7-2.7z" fill="#fff" />
        <circle cx="5" cy="17.8" r="1" fill={D} />
        <path d="m16.4 14.6 4 4a1.6 1.6 0 0 1-2.3 2.3l-4-4" fill="#ffd36b" />
      </>
    ),
  },
  more: {
    a: "#d3d8e2",
    b: "#79819a",
    g: (
      <>
        <rect x="3.4" y="3.4" width="7.6" height="7.6" rx="2.2" fill="#fff" />
        <rect x="13" y="3.4" width="7.6" height="7.6" rx="2.2" fill="#ffd36b" />
        <rect x="3.4" y="13" width="7.6" height="7.6" rx="2.2" fill="#9be7ff" />
        <rect x="13" y="13" width="7.6" height="7.6" rx="2.2" fill="#fff" />
      </>
    ),
  },
  profile: {
    a: "#67d8ff",
    b: "#2470df",
    g: (
      <>
        <circle cx="12" cy="8.4" r="4.4" fill="#fff" />
        <path d="M3.6 20.4c.9-4.2 4.3-6.4 8.4-6.4s7.5 2.2 8.4 6.4a.8.8 0 0 1-.8 1H4.4a.8.8 0 0 1-.8-1z" fill="#fff" />
      </>
    ),
  },
  chess: {
    a: "#4a3f78",
    b: "#160f33",
    g: (
      <>
        <path d="M8 21h9.2v-2.2l-1.4-1.2c-.1-2.9.6-4.8 2-6.6.7-3.4-1-6.6-4.6-7.6L12 2.6l-1 1.8C7.6 5.2 6 7.8 6.2 10.6l1.6 1.6 2.4-1.4 1.6.2c-1.6 1.6-3 3.4-3 6.6L8 18.8z" fill="#ffd36b" />
        <circle cx="12.4" cy="7.6" r=".9" fill={D} />
      </>
    ),
  },
  english: {
    a: "#ff7a7a",
    b: "#2b3fb0",
    g: (
      <>
        <path d="M7 20.6V9.4h3.4v11.2M5 20.6h14" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" fill="none" />
        <rect x="6.4" y="5.6" width="4.6" height="4.4" rx=".6" fill="#fff" />
        <circle cx="8.7" cy="7.8" r="1.4" fill={D} />
        <path d="M8.7 2.6v3" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="16.6" cy="13.6" r="4.4" fill="none" stroke="#fff" strokeWidth="1.5" />
        <path d="M16.6 9.2v8.8M12.2 13.6h8.8" stroke="#fff" strokeOpacity=".7" strokeWidth=".9" />
      </>
    ),
  },
  french: {
    a: "#7db0ff",
    b: "#2e4fc4",
    g: (
      <>
        <path d="M12 2.6 13 8l1.4 5.2 3 7.6h-2.8L12 15.6l-2.6 5.2H6.6l3-7.6L11 8z" fill="#fff" />
        <path d="M9.4 13.2h5.2M10.6 8.4h2.8" stroke={D} strokeOpacity=".5" strokeWidth="1.1" />
        <path d="M8 20.8a4 4 0 0 1 8 0" fill={D} fillOpacity=".55" />
      </>
    ),
  },
  spanish: {
    a: "#ff9a5c",
    b: "#d01f3b",
    g: (
      <>
        <path d="M12 20.4 3.2 9.6a11.6 11.6 0 0 1 17.6 0z" fill="#fff" />
        <path d="M12 20.4 6.4 6.6M12 20.4 9.2 5M12 20.4V4.6M12 20.4l2.8-15.4M12 20.4l5.6-13.8" stroke={D} strokeOpacity=".35" strokeWidth=".9" />
        <path d="M5 9.2a10 10 0 0 1 14 0" fill="none" stroke="#ffd36b" strokeWidth="1.6" />
        <circle cx="12" cy="20" r="1.2" fill="#ffd36b" />
      </>
    ),
  },
  coding: {
    a: "#5ef0c8",
    b: "#0b6f86",
    g: (
      <>
        <rect x="2.6" y="4" width="18.8" height="16" rx="3" fill="#fff" />
        <path d="M2.6 7a3 3 0 0 1 3-3h12.8a3 3 0 0 1 3 3v1H2.6z" fill={D} fillOpacity=".25" />
        <path d="m8.4 11.2-2.4 2.4 2.4 2.4M15.6 11.2l2.4 2.4-2.4 2.4M13 10.4l-2 6.4" stroke={D} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </>
    ),
  },
  settings: {
    a: "#aab2c4",
    b: "#545c70",
    g: (
      <>
        <path d="M10.4 2.6h3.2l.6 2.5 1.9.8 2.2-1.4 2.3 2.3-1.4 2.2.8 1.9 2.5.6v3.2l-2.5.6-.8 1.9 1.4 2.2-2.3 2.3-2.2-1.4-1.9.8-.6 2.5h-3.2l-.6-2.5-1.9-.8-2.2 1.4-2.3-2.3 1.4-2.2-.8-1.9-2.5-.6v-3.2l2.5-.6.8-1.9-1.4-2.2 2.3-2.3 2.2 1.4 1.9-.8z" fill="#fff" />
        <circle cx="12" cy="12" r="3.4" fill={D} />
      </>
    ),
  },
  trophy: {
    a: "#ffdc70",
    b: "#ee9112",
    g: (
      <>
        <path d="M7 3.4h10v5.2a5 5 0 0 1-10 0z" fill="#fff" />
        <path d="M7 5.2H4.4v1.6A3.4 3.4 0 0 0 7.6 10.2M17 5.2h2.6v1.6a3.4 3.4 0 0 1-3.2 3.4" fill="none" stroke="#fff" strokeWidth="1.5" />
        <path d="M10.6 13.4h2.8v3.6h-2.8zM7.8 17h8.4l.6 3.6H7.2z" fill="#fff" />
        <path d="m12 5.4.8 1.6 1.7.2-1.2 1.2.3 1.7-1.6-.8-1.6.8.3-1.7-1.2-1.2 1.7-.2z" fill={D} />
      </>
    ),
  },
  bell: {
    a: "#ff9a72",
    b: "#e83a3a",
    g: (
      <>
        <path d="M12 2.8a6.4 6.4 0 0 0-6.4 6.4v4.2l-1.8 3a.8.8 0 0 0 .7 1.2h15a.8.8 0 0 0 .7-1.2l-1.8-3V9.2A6.4 6.4 0 0 0 12 2.8z" fill="#fff" />
        <path d="M9.4 19.2a2.6 2.6 0 0 0 5.2 0z" fill="#fff" />
        <path d="M8.4 9.2a3.6 3.6 0 0 1 3.6-3.6" stroke={D} strokeOpacity=".35" strokeWidth="1.2" fill="none" strokeLinecap="round" />
      </>
    ),
  },
  words: {
    a: "#b18cff",
    b: "#6a2fd6",
    g: (
      <>
        <rect x="3.4" y="5.4" width="12.6" height="15" rx="2.2" fill="#fff" fillOpacity=".7" transform="rotate(-8 9.7 12.9)" />
        <rect x="8" y="3.6" width="12.6" height="15" rx="2.2" fill="#fff" />
        <path d="m11.2 14.8 2.4-7 2.4 7M12 12.6h3.2" stroke={D} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </>
    ),
  },
  stories: {
    a: "#ff9fd0",
    b: "#a03ad8",
    g: (
      <>
        <path d="M12 6.4C9.6 4.6 6 4.2 3 5v14c3-.8 6.6-.4 9 1.4 2.4-1.8 6-2.2 9-1.4V5c-3-.8-6.6-.4-9 1.4z" fill="#fff" />
        <path d="M12 6.4v14" stroke={D} strokeOpacity=".4" strokeWidth="1.1" />
        <path d="m16.6 8.2.6 1.4 1.4.2-1 1 .2 1.4-1.2-.7-1.3.7.3-1.4-1-1 1.4-.2z" fill="#ffd36b" />
      </>
    ),
  },
  review: {
    a: "#62e0ff",
    b: "#1a7fc4",
    g: (
      <>
        <path d="M19.6 12a7.6 7.6 0 1 1-2.2-5.4" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M18.6 2.8v4.6H14" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="m8.8 12.2 2.2 2.2 4.2-4.4" fill="none" stroke="#ffd36b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },
  mistakes: {
    a: "#ffb46b",
    b: "#e2522c",
    g: (
      <>
        <rect x="4" y="3" width="14.4" height="18" rx="2.4" fill="#fff" />
        <path d="M7.2 8h8M7.2 11.4h8M7.2 14.8h4.4" stroke={D} strokeOpacity=".4" strokeWidth="1.3" strokeLinecap="round" />
        <circle cx="17.6" cy="17.4" r="4" fill="#ffd36b" />
        <path d="M17.6 15.4v2.2M17.6 19.2v.1" stroke={D} strokeWidth="1.6" strokeLinecap="round" />
      </>
    ),
  },
};

const EXTRA: Partial<Record<TileId, { a: string; b: string; g: ReactNode }>> = {
  controls: {
    a: "#7c83a6",
    b: "#2d3352",
    g: (
      <>
        <rect x="3" y="4" width="8" height="16" rx="4" fill="#fff" fillOpacity=".28" />
        <rect x="3" y="11" width="8" height="9" rx="4" fill="#fff" />
        <rect x="13" y="4" width="8" height="16" rx="4" fill="#fff" fillOpacity=".28" />
        <rect x="13" y="4" width="8" height="10" rx="4" fill="#ffd36b" />
        <circle cx="7" cy="16" r="1.4" fill={D} />
        <path d="M15.6 9.2a1.6 1.6 0 1 0 2.8 0" stroke={D} strokeWidth="1.2" fill="none" strokeLinecap="round" />
      </>
    ),
  },
};

const BY_HREF: Record<string, TileId> = {
  "/home": "home",
  "/learn": "learn",
  "/practice": "practice",
  "/speak": "speak",
  "/books": "library",
  "/tools": "tools",
  "/profile": "profile",
  "/chess": "chess",
  "/royal": "chess",
  "/french": "french",
  "/spanish": "spanish",
  "/coding": "coding",
  "/settings": "settings",
  "/leagues": "trophy",
  "/achievements": "trophy",
  "/notifications": "bell",
  "/words": "words",
  "/dictionary": "words",
  "/stories": "stories",
  "/review": "review",
  "/practice-session": "practice",
  "/mistakes": "mistakes",
  "/friends": "profile",
};

/** The tile for a page address, if it has one. */
export function tileFor(href: string): TileId | null {
  return BY_HREF[href] ?? null;
}

export function AppTile({ id, size = 40, className, style }: { id: TileId; size?: number; className?: string; style?: CSSProperties }) {
  const t = (GLYPHS as Partial<Record<TileId, { a: string; b: string; g: ReactNode }>>)[id] ?? EXTRA[id]!;
  return (
    <span
      className={cn("app-tile", className)}
      style={{ width: size, height: size, "--t1": t.a, "--t2": t.b, ...style } as CSSProperties}
      aria-hidden
    >
      <svg viewBox="0 0 24 24" className="app-glyph">
        {t.g}
      </svg>
    </span>
  );
}

const TONES: [string, string][] = [
  ["#9a86ff", "#4424d0"],
  ["#3fe6aa", "#0b9474"],
  ["#ff86b8", "#de2f73"],
  ["#ffd36e", "#d47f12"],
  ["#86b8ff", "#2a52d2"],
  ["#62e0ff", "#1a7fc4"],
  ["#ffb46b", "#e2522c"],
  ["#b18cff", "#6a2fd6"],
];

/** An app tile for any page: our own glyph when there is one, otherwise the page's icon on a matching tile. */
export function PageTile({ href, icon: Icon, size = 44, className }: { href: string; icon: (p: { className?: string; strokeWidth?: number }) => ReactNode; size?: number; className?: string }) {
  const id = tileFor(href);
  if (id) return <AppTile id={id} size={size} className={className} />;
  let h = 0;
  for (const ch of href) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const [a, b] = TONES[h % TONES.length];
  return (
    <span className={cn("app-tile", className)} style={{ width: size, height: size, "--t1": a, "--t2": b } as CSSProperties} aria-hidden>
      <span className="app-glyph grid place-items-center text-white">
        <Icon className="size-[88%]" strokeWidth={2.3} />
      </span>
    </span>
  );
}
