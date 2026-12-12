"use client";

import { useId, useState, type ReactNode } from "react";
import { Shuffle } from "lucide-react";
import { cn } from "@/lib/cn";
import { AvatarFigure } from "./avatar-figure";

/**
 * Wisdawn avatars: friendly, flat, clean portraits in the spirit of Duolingo's.
 * Every part can be chosen: skin, eyes, eyebrows, mouth, hair style and colour,
 * facial hair, glasses, headwear, clothes and colour, and the background.
 * Unset parts come from the name, so every learner gets a consistent face.
 */

export type AvatarLook = {
  style?: number;
  skin?: number;
  hair?: number;
  shirt?: number;
  top?: number;
  eyes?: number;
  brows?: number;
  mouth?: number;
  facial?: number;
  glasses?: number;
  hat?: number;
  bg?: number;
  /** 0 child, 1 teen, 2 adult, 3 senior: set from the date of birth, and can be changed. */
  age?: number;
  /** A famous building behind the avatar; English learners start with the Elizabeth Tower. */
  scene?: number;
};

export const skins = [
  "#ffe0c8",
  "#f6cba4",
  "#e8b28a",
  "#d19a6e",
  "#b07a52",
  "#8d5a3b",
  "#6b4129",
  "#4a2c1c",
];
export const hairs = [
  "#1f1a17",
  "#3d2817",
  "#6b4428",
  "#8a3b1d",
  "#c4622d",
  "#e0b45c",
  "#f0e2b6",
  "#9aa0a8",
  "#3b6cff",
  "#19b39b",
];
export const shirts = [
  "#4f5bff",
  "#1fa8e0",
  "#14a38b",
  "#2fb86a",
  "#e0962b",
  "#e14b3b",
  "#3f5a8f",
  "#2b3140",
  "#eef0f6",
  "#ffcf3f",
];
export const backgrounds = [
  "#cfe0ff",
  "#d3f2e8",
  "#fff0c2",
  "#e2ddff",
  "#ffe3cf",
  "#d6f1ff",
  "#e9edf5",
  "#1c2668",
  "#0f4c5c",
  "#2b3140",
];

export const styleNames = [
  "Short",
  "Long",
  "Bun",
  "Curly",
  "Bald",
  "Buzz",
  "Quiff",
  "Side part",
  "Ponytail",
  "Bob",
  "Afro",
  "Headscarf",
];
export const eyeNames = ["Bright", "Happy", "Sparkle", "Calm", "Wink"];
export const browNames = ["Natural", "Raised", "Bold", "Fine"];
export const mouthNames = ["Big smile", "Smile", "Grin", "Laugh", "Smirk"];
export const facialNames = [
  "None",
  "Stubble",
  "Moustache",
  "Short beard",
  "Full beard",
];
export const glassesNames = ["None", "Round", "Square", "Sunglasses"];
export const hatNames = ["None", "Beanie", "Cap", "Headphones", "Earrings"];
export const topNames = ["T-shirt", "Hoodie", "Shirt", "Jumper", "Blazer"];
export const ageNames = ["Child", "Teen", "Adult", "Senior"];
export const sceneNames = ["Plain", "Elizabeth Tower", "Tower Bridge", "London Eye", "Royal castle", "Eiffel Tower"];

/** Landmark silhouettes for the avatar background, in the 100 × 100 avatar box. */
function Landmark({ kind, color }: { kind: number; color: string }) {
  const f = { fill: color };
  switch (kind) {
    case 1:
      return (
        <g {...f}>
          <rect x="74" y="34" width="10" height="66" />
          <rect x="72.5" y="36" width="13" height="11" rx="1" />
          <path d="M73 36 L79 20 L85 36 Z" />
          <rect x="78.6" y="15" width="0.9" height="6" />
          <rect x="8" y="70" width="30" height="30" />
          <rect x="16" y="58" width="8" height="12" />
        </g>
      );
    case 2:
      return (
        <g {...f}>
          <rect x="14" y="44" width="12" height="56" />
          <rect x="74" y="44" width="12" height="56" />
          <path d="M12 45 L20 32 L28 45 Z M72 45 L80 32 L88 45 Z" />
          <rect x="26" y="48" width="48" height="3" />
          <path d="M0 76 Q8 68 14 54 M86 54 Q92 68 100 76" stroke={color} strokeWidth="2" fill="none" />
        </g>
      );
    case 3:
      return (
        <g fill="none" stroke={color}>
          <circle cx="76" cy="46" r="22" strokeWidth="2" />
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2;
            return <line key={i} x1="76" y1="46" x2={76 + Math.cos(a) * 22} y2={46 + Math.sin(a) * 22} strokeWidth="0.6" />;
          })}
          <path d="M76 46 L68 100 M76 46 L82 100" strokeWidth="2" />
        </g>
      );
    case 4:
      return (
        <g {...f}>
          <rect x="6" y="54" width="14" height="46" />
          <path d="M4 55 L13 40 L22 55 Z" />
          <rect x="78" y="48" width="16" height="52" />
          <path d="M76 49 L86 32 L96 49 Z" />
          <rect x="20" y="68" width="58" height="32" />
          {[22, 30, 38, 46, 54, 62, 70].map((x) => (
            <rect key={x} x={x} y="64" width="4" height="4" />
          ))}
        </g>
      );
    case 5:
      return (
        <g {...f}>
          <path d="M66 100 C72 84 76 66 79 40 L80 22 L81 40 C84 66 88 84 94 100 H88 C86 94 83 90 80 90 C77 90 74 94 72 100 Z" />
          <rect x="72" y="70" width="16" height="2" />
        </g>
      );
    default:
      return null;
  }
}

const INK = "#1f1a2e";

export function shade(hex: string, t: number) {
  const to = t < 0 ? 0 : 255;
  const k = Math.abs(t);
  return `#${[1, 3, 5]
    .map((i) =>
      Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - k) + to * k)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

/** Fill every part of a look, using the name for anything not chosen yet. */
export function resolveLook(name: string, look?: AvatarLook) {
  let h = 0;
  for (let i = 0; i < name.length; i += 1)
    h = (h * 31 + name.charCodeAt(i)) >>> 0;
  // A chosen part is kept as chosen; an unchosen one is picked from the name among the common options.
  const pick = (
    v: number | undefined,
    common: number,
    max: number,
    shift: number,
  ) =>
    v === undefined
      ? (h >>> shift) % common
      : Math.min(Math.max(Math.round(v), 0), max - 1);
  return {
    style: pick(look?.style, 4, styleNames.length, 9),
    skin: pick(look?.skin, skins.length, skins.length, 0),
    hair: pick(look?.hair, 6, hairs.length, 3),
    shirt: pick(look?.shirt, 8, shirts.length, 6),
    top: pick(look?.top, topNames.length, topNames.length, 12),
    eyes: pick(look?.eyes, 3, eyeNames.length, 15),
    brows: pick(look?.brows, 2, browNames.length, 17),
    mouth: pick(look?.mouth, 2, mouthNames.length, 19),
    facial: pick(look?.facial ?? 0, 1, facialNames.length, 0),
    glasses: pick(look?.glasses ?? 0, 1, glassesNames.length, 0),
    hat: pick(look?.hat ?? 0, 1, hatNames.length, 0),
    bg: pick(look?.bg, 6, backgrounds.length, 21),
    age: pick(look?.age ?? 2, 4, ageNames.length, 0),
    scene: pick(look?.scene ?? 1, 1, sceneNames.length, 0),
  };
}

export function PersonAvatar({
  name,
  size = 48,
  className,
  ring,
  look,
  part = "bust",
}: {
  name: string;
  size?: number;
  className?: string;
  ring?: boolean;
  look?: AvatarLook;
  /** "head": just the head and neck on a clear background, for the full-body figure. */
  part?: "bust" | "head";
}) {
  const id = useId().replace(/:/g, "");
  const headOnly = part === "head";
  const L = resolveLook(name, look);
  const skin = skins[L.skin];
  const skinDark = shade(skin, -0.14);
  const hair = hairs[L.hair];
  const hairDark = shade(hair, -0.22);
  const top = shirts[L.shirt];
  const topDark = shade(top, -0.2);
  const bg = backgrounds[L.bg];
  const scarf = L.style === 11;
  if (L.age === 0) L.facial = 0;
  if (L.age === 1 && L.facial > 1) L.facial = 1;
  /* Younger faces have bigger eyes and rosier cheeks; older faces have smile lines. */
  const eyeScale = [1.2, 1.08, 1, 1][L.age];
  const blush = [0.3, 0.2, 0.14, 0.1][L.age];

  /* Hair behind the head */
  const back: Record<number, ReactNode> = {
    1: (
      <path
        d="M26 44 C24 28 36 17 50 17 C64 17 76 28 74 44 L76 78 C70 82 62 82 58 78 L58 62 L42 62 L42 78 C38 82 30 82 24 78 Z"
        fill={hair}
      />
    ),
    3: (
      <g fill={hair}>
        {[
          [30, 34, 8],
          [70, 34, 8],
          [27, 46, 7],
          [73, 46, 7],
          [29, 57, 6],
          [71, 57, 6],
        ].map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} />
        ))}
      </g>
    ),
    8: <path d="M66 30 C82 33 84 52 77 67 C74 57 72 47 64 40 Z" fill={hair} />,
    9: (
      <path
        d="M26 46 C24 30 36 18 50 18 C64 18 76 30 74 46 L75 63 C70 67 64 67 62 63 L62 52 L38 52 L38 63 C36 67 30 67 25 63 Z"
        fill={hair}
      />
    ),
    10: <circle cx="50" cy="38" r="28" fill={hair} />,
  };

  /* Hair in front of the head */
  const front: Record<number, ReactNode> = {
    0: (
      <path
        d="M28 46 C27 30 37 19 51 19 C64 19 73 29 72 45 C70 37 66 32 59 30 C52 28 44 30 38 33 C33 36 30 40 28 46 Z"
        fill={hair}
      />
    ),
    1: (
      <path
        d="M28 45 C28 30 38 20 50 20 C62 20 72 30 72 45 C66 34 58 30 50 31 C42 30 34 34 28 45 Z"
        fill={hair}
      />
    ),
    2: (
      <>
        <circle cx="50" cy="15" r="8" fill={hair} />
        <path
          d="M28.5 44 C28.5 30 38 21 50 21 C62 21 71.5 30 71.5 44 C66 33 34 33 28.5 44 Z"
          fill={hair}
        />
      </>
    ),
    3: (
      <g fill={hair}>
        {[
          [32, 30, 7],
          [40, 23, 7.5],
          [50, 20, 8],
          [60, 23, 7.5],
          [68, 30, 7],
          [44, 31, 6],
          [56, 31, 6],
        ].map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} />
        ))}
      </g>
    ),
    5: (
      <path
        d="M29.5 42 C29.5 29 38.5 21.5 50 21.5 C61.5 21.5 70.5 29 70.5 42 C64 35 36 35 29.5 42 Z"
        fill={hair}
        opacity="0.88"
      />
    ),
    6: (
      <>
        <path
          d="M28 46 C27 32 35 21 47 18 C56 15 66 17 70 23 C74 29 73 37 72 45 C70 38 65 33 58 31 C50 29 41 31 35 35 C31 38 29 42 28 46 Z"
          fill={hair}
        />
        <path d="M42 20 C48 9 63 9 70 17 C61 14 51 15 42 20 Z" fill={hair} />
      </>
    ),
    7: (
      <path
        d="M28 47 C26 31 36 19 50 19 C63 19 73 28 72 44 C66 33 58 28 46 29 C40 30 36 34 34 40 C32 37 30 41 28 47 Z"
        fill={hair}
      />
    ),
    8: (
      <path
        d="M28.5 44 C28.5 30 38 21 50 21 C62 21 71.5 30 71.5 44 C66 33 34 33 28.5 44 Z"
        fill={hair}
      />
    ),
    9: (
      <path
        d="M29 41 C30 28 39 21 50 21 C61 21 70 28 71 41 C64 37 36 37 29 41 Z"
        fill={hair}
      />
    ),
    10: (
      <path
        d="M30 40 C32 30 40 25 50 25 C60 25 68 30 70 40 C64 35 36 35 30 40 Z"
        fill={hairDark}
        opacity="0.5"
      />
    ),
  };

  const eye = (cx: number, kind: number, side: "l" | "r") => {
    if (kind === 1 || (kind === 4 && side === "r"))
      return (
        <path
          d={`M${cx - 3.3} 49.2 Q${cx} 45.4 ${cx + 3.3} 49.2`}
          stroke={INK}
          strokeWidth="2.4"
          fill="none"
          strokeLinecap="round"
        />
      );
    if (kind === 3)
      return (
        <path
          d={`M${cx - 3.1} 47.6 Q${cx} 50.6 ${cx + 3.1} 47.6`}
          stroke={INK}
          strokeWidth="2.2"
          fill="none"
          strokeLinecap="round"
        />
      );
    if (kind === 2)
      return (
        <g>
          <ellipse cx={cx} cy="48" rx="3.6" ry="4.6" fill={INK} />
          <circle cx={cx + 1.2} cy="46.4" r="1.4" fill="#fff" />
          <circle cx={cx - 1.1} cy="49.8" r="0.7" fill="#fff" />
        </g>
      );
    return (
      <g>
        <ellipse cx={cx} cy="48.2" rx="3" ry="3.9" fill={INK} />
        <circle cx={cx + 1} cy="46.8" r="1.15" fill="#fff" />
      </g>
    );
  };

  const brow = (cx: number, mirror: boolean) => {
    const raised = L.brows === 1;
    const y0 = raised ? 39.4 : 41;
    const y1 = raised ? 37 : 39.2;
    const d = mirror
      ? `M${cx - 4} ${y0 - 0.4} Q${cx} ${y1} ${cx + 4} ${y0}`
      : `M${cx - 4} ${y0} Q${cx} ${y1} ${cx + 4} ${y0 - 0.4}`;
    const width = L.brows === 2 ? 2.8 : L.brows === 3 ? 1.3 : 1.9;
    return (
      <path
        d={d}
        stroke={L.style === 4 || L.style === 11 ? shade(skin, -0.5) : hairDark}
        strokeWidth={width}
        fill="none"
        strokeLinecap="round"
      />
    );
  };

  const mouth = () => {
    switch (L.mouth) {
      case 1:
        return (
          <path
            d="M44 58 Q50 63.4 56 58"
            stroke="#6b1f2a"
            strokeWidth="2.3"
            fill="none"
            strokeLinecap="round"
          />
        );
      case 2:
        return (
          <g>
            <path
              d="M41.8 57 Q50 59 58.2 57 Q57 64 50 64.4 Q43 64 41.8 57 Z"
              fill="#6b1f2a"
            />
            <path
              d="M43 57.5 Q50 59.2 57 57.5 L56.6 60 Q50 61.4 43.4 60 Z"
              fill="#fff"
            />
          </g>
        );
      case 3:
        return (
          <g>
            <ellipse cx="50" cy="60" rx="5.4" ry="4.8" fill="#6b1f2a" />
            <ellipse cx="50" cy="62.4" rx="3.4" ry="2" fill="#ff7a6b" />
          </g>
        );
      case 4:
        return (
          <path
            d="M44.5 60 Q52 61.8 56.4 57.4"
            stroke="#6b1f2a"
            strokeWidth="2.2"
            fill="none"
            strokeLinecap="round"
          />
        );
      default:
        return (
          <g>
            <path
              d="M42.6 56.6 Q50 58 57.4 56.6 Q56.8 64.6 50 64.9 Q43.2 64.6 42.6 56.6 Z"
              fill="#6b1f2a"
            />
            <path
              d="M43.7 57.1 Q50 58.4 56.3 57.1 L56 58.9 Q50 60 44 58.9 Z"
              fill="#fff"
            />
            <ellipse cx="50" cy="62.8" rx="3.6" ry="1.9" fill="#ff7a6b" />
          </g>
        );
    }
  };

  const facial = () => {
    switch (L.facial) {
      case 1:
        return (
          <path
            d="M32 52 C33 64 41 71 50 71 C59 71 67 64 68 52 C64 60 58 64 50 64 C42 64 36 60 32 52 Z"
            fill={hair}
            opacity="0.3"
          />
        );
      case 2:
        return (
          <path
            d="M42 57.6 C45 55 48 55.4 50 57 C52 55.4 55 55 58 57.6 C55 58.9 52 58.6 50 58 C48 58.6 45 58.9 42 57.6 Z"
            fill={hair}
          />
        );
      case 3:
        return (
          <g fill={hair}>
            <path d="M31 50 C31 66 40 73 50 73 C60 73 69 66 69 50 C66 58 60 62.5 50 62.5 C40 62.5 34 58 31 50 Z" />
            <path d="M42 57.6 C45 55 48 55.4 50 57 C52 55.4 55 55 58 57.6 C55 58.9 52 58.6 50 58 C48 58.6 45 58.9 42 57.6 Z" />
          </g>
        );
      case 4:
        return (
          <g fill={hair}>
            <path d="M29 45 C28 68 39 79 50 79 C61 79 72 68 71 45 C68 58 61 63.5 50 63.5 C39 63.5 32 58 29 45 Z" />
            <path d="M41 57.4 C45 54.6 48 55 50 56.8 C52 55 55 54.6 59 57.4 C55 59 52 58.6 50 58 C48 58.6 45 59 41 57.4 Z" />
          </g>
        );
      default:
        return null;
    }
  };

  const glasses = () => {
    if (!L.glasses) return null;
    if (L.glasses === 1)
      return (
        <g fill="none" stroke={INK} strokeWidth="1.8">
          <circle cx="42" cy="49" r="6" fill="#ffffff" fillOpacity="0.12" />
          <circle cx="58" cy="49" r="6" fill="#ffffff" fillOpacity="0.12" />
          <path d="M48 48.4 Q50 47 52 48.4 M36 48 L30 46.5 M64 48 L70 46.5" />
        </g>
      );
    if (L.glasses === 2)
      return (
        <g fill="none" stroke={INK} strokeWidth="1.9">
          <rect
            x="35.5"
            y="44"
            width="13"
            height="10"
            rx="3"
            fill="#ffffff"
            fillOpacity="0.12"
          />
          <rect
            x="51.5"
            y="44"
            width="13"
            height="10"
            rx="3"
            fill="#ffffff"
            fillOpacity="0.12"
          />
          <path d="M48.5 48 H51.5 M35.5 47.5 L30 46.5 M64.5 47.5 L70 46.5" />
        </g>
      );
    return (
      <g>
        <rect x="35" y="44.2" width="13.6" height="10" rx="4" fill={INK} />
        <rect x="51.4" y="44.2" width="13.6" height="10" rx="4" fill={INK} />
        <path
          d="M48.6 47.6 H51.4 M35 47.5 L30 46.5 M65 47.5 L70 46.5"
          stroke={INK}
          strokeWidth="1.9"
        />
        <path
          d="M37.5 46.4 L41 46.4 M53.9 46.4 L57.4 46.4"
          stroke="#fff"
          strokeOpacity="0.55"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      </g>
    );
  };

  const hat = () => {
    const hatColor = shade(top, 0.06);
    switch (L.hat) {
      case 1:
        return (
          <g>
            <path
              d="M27 40 C27 23 37 14 50 14 C63 14 73 23 73 40 Z"
              fill={hatColor}
            />
            <rect
              x="26"
              y="35"
              width="48"
              height="8"
              rx="4"
              fill={shade(top, -0.18)}
            />
            <circle cx="50" cy="12" r="4.5" fill={shade(top, 0.25)} />
          </g>
        );
      case 2:
        return (
          <g>
            <path
              d="M28 38 C28 24 38 16 50 16 C62 16 72 24 72 38 Z"
              fill={hatColor}
            />
            <path
              d="M48 35 C60 33.5 75 35 82 39.5 C75 42 61 41.5 48 40 Z"
              fill={shade(top, -0.18)}
            />
            <circle cx="50" cy="16.5" r="1.8" fill={shade(top, -0.25)} />
          </g>
        );
      case 3:
        return (
          <g>
            <path
              d="M27 47 C27 21 73 21 73 47"
              stroke="#2b3140"
              strokeWidth="4"
              fill="none"
              strokeLinecap="round"
            />
            <rect x="21" y="40" width="10" height="16" rx="5" fill="#2b3140" />
            <rect x="69" y="40" width="10" height="16" rx="5" fill="#2b3140" />
            <rect x="23.5" y="43" width="5" height="10" rx="2.5" fill={top} />
            <rect x="71.5" y="43" width="5" height="10" rx="2.5" fill={top} />
          </g>
        );
      case 4:
        return (
          <g fill="#ffcf3f">
            <circle cx="29" cy="56" r="2" />
            <circle cx="71" cy="56" r="2" />
          </g>
        );
      default:
        return null;
    }
  };

  const clothes = () => {
    switch (L.top) {
      case 1:
        return (
          <>
            <path
              d="M35 77 C37 70 63 70 65 77 C60 82 40 82 35 77 Z"
              fill={topDark}
            />
            <path
              d="M46 80 V90 M54 80 V90"
              stroke="#fff"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </>
        );
      case 2:
        return (
          <>
            <path
              d="M41 76 L50 84.5 L45.5 75.5 Z M59 76 L50 84.5 L54.5 75.5 Z"
              fill="#fff"
            />
            <circle cx="50" cy="89" r="1.1" fill={topDark} />
            <circle cx="50" cy="95" r="1.1" fill={topDark} />
          </>
        );
      case 3:
        return (
          <path
            d="M41 76 Q50 82.5 59 76 L59.5 79.5 Q50 86 40.5 79.5 Z"
            fill={topDark}
          />
        );
      case 4:
        return (
          <>
            <path d="M44 76.5 L50 92 L56 76.5 Z" fill="#fff" />
            <path
              d="M44 76.5 L50 92 L39 82 Z M56 76.5 L50 92 L61 82 Z"
              fill={topDark}
            />
          </>
        );
      default:
        return (
          <path
            d="M42 77 Q50 83 58 77"
            stroke={topDark}
            strokeWidth="2.2"
            fill="none"
            strokeLinecap="round"
          />
        );
    }
  };

  return (
    <span
      role="img"
      aria-label={name}
      className={cn(
        "relative inline-grid shrink-0 place-items-center",
        !headOnly && "rounded-full",
        ring && "avatar-ring p-[3px]",
        className,
      )}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 100 100" className={cn("size-full", !headOnly && "rounded-full")} overflow={headOnly ? "visible" : undefined} aria-hidden>
        <defs>
          <clipPath id={`${id}c`}>
            <circle cx="50" cy="50" r="50" />
          </clipPath>
        </defs>
        <g clipPath={headOnly ? undefined : `url(#${id}c)`}>
          {headOnly ? null : (
            <>
              <rect width="100" height="100" fill={bg} />
              <circle cx="50" cy="40" r="34" fill="#fff" opacity={L.bg >= 7 ? 0.06 : 0.35} />
              <g opacity={L.bg >= 7 ? 0.22 : 0.5}>
                <Landmark kind={L.scene} color={L.bg >= 7 ? "#ffffff" : shade(bg, -0.22)} />
              </g>
            </>
          )}
          <g transform="translate(50 60) scale(1.08) translate(-50 -58)">
            {scarf ? null : back[L.style]}
            {/* top and neck */}
            {headOnly ? null : (
              <>
                <path d="M16 100 C16 86 30 77 50 77 C70 77 84 86 84 100 Z" fill={top} />
                <path d="M70 82 C78 86 84 93 84 100 H70 Z" fill={topDark} opacity="0.35" />
                {clothes()}
              </>
            )}
            <path
              d="M43 61 H57 V76.5 C57 80 53.5 82 50 82 C46.5 82 43 80 43 76.5 Z"
              fill={skin}
            />
            <path d="M43 61 H57 V66 C53 68.5 47 68.5 43 66 Z" fill={skinDark} />
            {scarf ? (
              <path
                d="M24 50 C22 28 35 15 50 15 C65 15 78 28 76 50 L80 84 C70 90 30 90 20 84 Z"
                fill={hair}
              />
            ) : null}
            {/* head */}
            {scarf ? null : (
              <>
                <ellipse cx="29.5" cy="50" rx="4.6" ry="6" fill={skin} />
                <ellipse cx="70.5" cy="50" rx="4.6" ry="6" fill={skin} />
                <ellipse cx="29.8" cy="50.4" rx="2" ry="3" fill={skinDark} />
                <ellipse cx="70.2" cy="50.4" rx="2" ry="3" fill={skinDark} />
              </>
            )}
            <path
              d="M29 46 C29 31 38 22 50 22 C62 22 71 31 71 46 C71 60 62 70 50 70 C38 70 29 60 29 46 Z"
              fill={skin}
            />
            <path
              d="M60 66 C66 62 70 55 71 46 C71 55 68 62 62 67 Z"
              fill={skinDark}
              opacity="0.6"
            />
            <ellipse
              cx="37"
              cy="55"
              rx="3.4"
              ry="2.4"
              fill="#ff8a5c"
              opacity={blush}
            />
            <ellipse
              cx="63"
              cy="55"
              rx="3.4"
              ry="2.4"
              fill="#ff8a5c"
              opacity={blush}
            />
            {L.age === 3 ? (
              <g
                stroke={shade(skin, -0.3)}
                strokeWidth="0.9"
                fill="none"
                strokeLinecap="round"
                opacity="0.75"
              >
                <path d="M34.5 47 l-2.2 -1.2 M34.5 49 l-2.4 0.4 M65.5 47 l2.2 -1.2 M65.5 49 l2.4 0.4" />
                <path d="M41 58.5 Q40 61.5 42 64 M59 58.5 Q60 61.5 58 64" />
                <path d="M43 32.5 Q50 31 57 32.5" opacity="0.6" />
              </g>
            ) : null}
            {L.style === 4 ? (
              <path
                d="M38 27 C42 24.5 47 24 50 24.2"
                stroke="#fff"
                strokeOpacity="0.35"
                strokeWidth="2.2"
                strokeLinecap="round"
                fill="none"
              />
            ) : null}
            {brow(42, false)}
            {brow(58, true)}
            <g
              transform={`translate(42 48) scale(${eyeScale}) translate(-42 -48)`}
            >
              {eye(42, L.eyes, "l")}
            </g>
            <g
              transform={`translate(58 48) scale(${eyeScale}) translate(-58 -48)`}
            >
              {eye(58, L.eyes, "r")}
            </g>
            <path
              d="M48.4 53.4 Q50 55 51.6 53.4"
              stroke={shade(skin, -0.28)}
              strokeWidth="1.6"
              fill="none"
              strokeLinecap="round"
            />
            {facial()}
            {mouth()}
            {scarf ? (
              <path
                fillRule="evenodd"
                d="M26 50 C26 30 37 19 50 19 C63 19 74 30 74 50 C74 64 65 75 50 75 C35 75 26 64 26 50 Z M50 26 C39 26 32.5 34 32.5 46 C32.5 58 40 67.5 50 67.5 C60 67.5 67.5 58 67.5 46 C67.5 34 61 26 50 26 Z"
                fill={hair}
              />
            ) : (
              front[L.style]
            )}
            {glasses()}
            {hat()}
          </g>
        </g>
      </svg>
    </span>
  );
}

/* Editor ------------------------------------------------------------------ */

type Part = keyof AvatarLook;
type Tab = {
  id: string;
  label: string;
  rows: { part: Part; label: string; names?: string[]; colors?: string[] }[];
};

const TABS: Tab[] = [
  {
    id: "face",
    label: "Face",
    rows: [
      { part: "age", label: "Age", names: ageNames },
      { part: "skin", label: "Skin", colors: skins },
      { part: "eyes", label: "Eyes", names: eyeNames },
      { part: "brows", label: "Eyebrows", names: browNames },
      { part: "mouth", label: "Mouth", names: mouthNames },
    ],
  },
  {
    id: "hair",
    label: "Hair",
    rows: [
      { part: "style", label: "Style", names: styleNames },
      { part: "hair", label: "Colour", colors: hairs },
      { part: "facial", label: "Facial hair", names: facialNames },
    ],
  },
  {
    id: "extras",
    label: "Extras",
    rows: [
      { part: "glasses", label: "Glasses", names: glassesNames },
      { part: "hat", label: "Headwear", names: hatNames },
    ],
  },
  {
    id: "clothes",
    label: "Clothes",
    rows: [
      { part: "top", label: "Top", names: topNames },
      { part: "shirt", label: "Colour", colors: shirts },
    ],
  },
  {
    id: "bg",
    label: "Background",
    rows: [
      { part: "scene", label: "Famous place", names: sceneNames },
      { part: "bg", label: "Colour", colors: backgrounds },
    ],
  },
];

/** Ready-made looks: one tap gives a complete avatar, which the tabs can then fine-tune. */
const QUICK: AvatarLook[] = [
  {
    style: 0,
    skin: 1,
    hair: 1,
    shirt: 0,
    top: 1,
    eyes: 0,
    brows: 0,
    mouth: 0,
    bg: 0,
  },
  {
    style: 1,
    skin: 3,
    hair: 0,
    shirt: 4,
    top: 0,
    eyes: 2,
    brows: 1,
    mouth: 1,
    hat: 4,
    bg: 2,
  },
  {
    style: 10,
    skin: 6,
    hair: 0,
    shirt: 2,
    top: 3,
    eyes: 1,
    brows: 0,
    mouth: 2,
    bg: 4,
  },
  {
    style: 7,
    skin: 2,
    hair: 2,
    shirt: 1,
    top: 4,
    eyes: 3,
    brows: 2,
    mouth: 1,
    glasses: 2,
    facial: 3,
    bg: 1,
  },
  {
    style: 9,
    skin: 0,
    hair: 5,
    shirt: 3,
    top: 2,
    eyes: 0,
    brows: 1,
    mouth: 0,
    glasses: 1,
    bg: 3,
  },
  {
    style: 4,
    skin: 5,
    hair: 0,
    shirt: 5,
    top: 4,
    eyes: 3,
    brows: 0,
    mouth: 1,
    facial: 4,
    glasses: 2,
    bg: 5,
  },
  {
    style: 11,
    skin: 4,
    hair: 0,
    shirt: 6,
    top: 1,
    eyes: 1,
    brows: 1,
    mouth: 0,
    bg: 6,
  },
  {
    style: 2,
    skin: 1,
    hair: 7,
    shirt: 2,
    top: 3,
    eyes: 0,
    brows: 2,
    mouth: 3,
    glasses: 1,
    bg: 7,
  },
  {
    style: 3,
    skin: 7,
    hair: 0,
    shirt: 0,
    top: 0,
    eyes: 2,
    brows: 0,
    mouth: 0,
    hat: 3,
    bg: 0,
  },
  {
    style: 6,
    skin: 3,
    hair: 3,
    shirt: 4,
    top: 2,
    eyes: 0,
    brows: 1,
    mouth: 1,
    facial: 1,
    bg: 2,
  },
  {
    style: 8,
    skin: 2,
    hair: 4,
    shirt: 1,
    top: 1,
    eyes: 1,
    brows: 0,
    mouth: 0,
    hat: 4,
    bg: 4,
  },
  {
    style: 5,
    skin: 6,
    hair: 0,
    shirt: 3,
    top: 2,
    eyes: 3,
    brows: 2,
    mouth: 2,
    facial: 2,
    bg: 1,
  },
];

/** Avatar builder: pick a ready-made look in one tap, then fine-tune any part. */
export function AvatarEditor({
  name,
  value,
  onChange,
  gender = "",
}: {
  name: string;
  value: AvatarLook;
  onChange: (look: AvatarLook) => void;
  gender?: string;
}) {
  const [view, setView] = useState<"face" | "body">("face");
  const [tab, setTab] = useState<string>("quick");
  const current = TABS.find((t) => t.id === tab) ?? TABS[0];
  const L = resolveLook(name || "You", value);
  // Looks for the learner's gender come first; children's looks never have beards.
  const FEMALE = [1, 2, 3, 8, 9, 11];
  const fits = (q: AvatarLook) =>
    gender === "female"
      ? FEMALE.includes(q.style ?? 0)
      : gender === "male"
        ? !FEMALE.includes(q.style ?? 0)
        : true;
  const quick = [...QUICK.filter(fits), ...QUICK.filter((q) => !fits(q))].map(
    (q) => (L.age <= 1 ? { ...q, facial: 0, hair: q.hair === 7 || q.hair === 6 ? 1 : q.hair } : q),
  );
  const set = (part: Part, i: number) => onChange({ ...L, [part]: i });
  const shuffle = () => {
    const r = (n: number) => Math.floor(Math.random() * n);
    onChange({
      style: r(styleNames.length),
      skin: r(skins.length),
      hair: r(8),
      shirt: r(shirts.length),
      top: r(topNames.length),
      eyes: r(eyeNames.length),
      brows: r(browNames.length),
      mouth: r(mouthNames.length),
      facial: Math.random() < 0.3 ? r(facialNames.length) : 0,
      glasses: Math.random() < 0.3 ? r(glassesNames.length) : 0,
      hat: Math.random() < 0.25 ? r(hatNames.length) : 0,
      bg: r(backgrounds.length),
    });
  };
  return (
    <div className="grid gap-5 lg:grid-cols-[220px_1fr]">
      <div className="flex flex-col items-center gap-3">
        {view === "body" ? (
          <AvatarFigure name={name || "You"} look={L} height={240} />
        ) : (
          <PersonAvatar name={name || "You"} look={L} size={180} ring />
        )}
        <div className="flex rounded-full bg-subtle p-1" role="group" aria-label="Preview">
          {(["face", "body"] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className={cn("h-8 rounded-full px-3.5 text-small font-bold transition-colors", view === v ? "bg-elevated text-fg shadow-sm" : "text-fg-2 hover:text-fg")}
            >
              {v === "face" ? "Face" : "Full look"}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={shuffle}
          className="inline-flex h-10 items-center gap-2 rounded-xl border-2 border-line px-4 text-small font-bold transition-colors hover:border-line-strong"
        >
          <Shuffle className="size-4" aria-hidden /> Surprise me
        </button>
      </div>
      <div className="min-w-0">
        <div
          role="tablist"
          aria-label="Avatar parts"
          className="mb-4 flex flex-wrap gap-1.5"
        >
          {[{ id: "quick", label: "Quick looks" }, ...TABS].map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                "h-9 rounded-full px-4 text-small font-bold transition-colors",
                tab === t.id
                  ? "bg-brand text-white"
                  : "bg-subtle text-fg-2 hover:text-fg",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
        {tab === "quick" ? (
          <div role="tabpanel" className="grid gap-3">
            <p className="text-small font-bold text-fg-2">
              Tap a look. You can change any part afterwards.
            </p>
            <div
              role="radiogroup"
              aria-label="Quick looks"
              className="grid grid-cols-4 gap-3 sm:grid-cols-6"
            >
              {quick.map((base, i) => {
                const q: AvatarLook = {
                  ...base,
                  age: L.age,
                  ...(L.age === 3 ? { hair: 7 } : {}),
                };
                const on = (Object.keys(q) as (keyof AvatarLook)[]).every(
                  (k) => L[k] === q[k],
                );
                return (
                  <button
                    key={i}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    aria-label={`Look ${i + 1}`}
                    onClick={() =>
                      onChange({ facial: 0, glasses: 0, hat: 0, ...q })
                    }
                    className={cn(
                      "grid place-items-center rounded-2xl p-1.5 transition-transform hover:scale-105",
                      on ? "bg-ink-soft ring-2 ring-ink" : "bg-subtle",
                    )}
                  >
                    <PersonAvatar
                      name={name || "You"}
                      look={{ facial: 0, glasses: 0, hat: 0, ...q }}
                      size={64}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div role="tabpanel" className="grid gap-4">
            {current.rows.map((row) => (
              <div key={row.part} className="grid gap-2">
                <p className="text-small font-bold text-fg-2">{row.label}</p>
                <div
                  role="radiogroup"
                  aria-label={row.label}
                  className="flex flex-wrap gap-2"
                >
                  {row.colors
                    ? row.colors.map((c, i) => (
                        <button
                          key={c}
                          type="button"
                          role="radio"
                          aria-checked={L[row.part] === i}
                          aria-label={`${row.label} ${i + 1}`}
                          onClick={() => set(row.part, i)}
                          className={cn(
                            "size-9 rounded-full border-2 transition-transform hover:scale-110",
                            L[row.part] === i
                              ? "border-fg ring-2 ring-ink ring-offset-2 ring-offset-canvas"
                              : "border-line",
                          )}
                          style={{ background: c }}
                        />
                      ))
                    : row.names!.map((n, i) => (
                        <button
                          key={n}
                          type="button"
                          role="radio"
                          aria-checked={L[row.part] === i}
                          onClick={() => set(row.part, i)}
                          className={cn(
                            "flex w-[76px] flex-col items-center gap-1 rounded-xl border-2 p-1.5 text-caption font-bold transition-colors",
                            L[row.part] === i
                              ? "border-ink bg-ink-soft"
                              : "border-line hover:border-line-strong",
                          )}
                        >
                          <PersonAvatar
                            name={name || "You"}
                            look={{ ...L, [row.part]: i }}
                            size={52}
                          />
                          <span className="truncate">{n}</span>
                        </button>
                      ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
