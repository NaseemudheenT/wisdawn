"use client";

/* The original Wisdawn avatar drawing (restored at the founder's request for launch). */

import { useId, useState, type ReactNode } from "react";
import { CalendarDays, Check, Crown, Dot, Droplets, Eye, Glasses, Image as ImageIcon, Laugh, MapPin, Minus, PaintBucket, Palette, Scissors, Shirt, Shuffle, Smile, Sparkles, Triangle, User } from "lucide-react";
import { cn } from "@/lib/cn";
import { AvatarFigure } from "./avatar-figure-classic";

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
  /** Face shape: oval, round, square, heart, long. */
  face?: number;
  /** Below the top: 0 trousers, 1 shorts, 2 skirt, 3 dress, 4 long coat (over trousers). */
  bottom?: number;
  /** Colour of the trousers, shorts or skirt (index into LEGS). */
  legs?: number;
  eyeColor?: number;
  nose?: number;
  freckles?: number;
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
  "#fff0e4",
  "#c99a6b",
  "#a06a45",
  "#33201a",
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
  "#faf0d2",
  "#7a2a2a",
  "#ffa58a",
  "#8a5cff",
];
export const eyeColors = ["#4a2c1c", "#6b4428", "#8a6a2e", "#b07a2a", "#4e7a3a", "#3f78c4", "#7b8a99", "#2e2a2a"];
export const eyeColorNames = ["Dark brown", "Brown", "Hazel", "Amber", "Green", "Blue", "Grey", "Black"];
export const faceNames = ["Oval", "Round", "Square", "Heart", "Long"];
export const noseNames = ["Soft", "Button", "Straight", "Wide", "Small", "Pointed"];
export const freckleNames = ["None", "Light", "Lots"];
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
export const eyeNames = ["Bright", "Happy", "Sparkle", "Calm", "Wink", "Natural", "Almond", "Round", "Sleepy", "Lashes"];
export const browNames = ["Natural", "Raised", "Bold", "Fine"];
export const mouthNames = ["Big smile", "Smile", "Grin", "Laugh", "Smirk", "Calm", "Soft smile"];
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
export const bottomNames = ["Trousers", "Shorts", "Skirt", "Dress", "Long coat"];
/** Trouser, shorts and skirt colours: navy, charcoal, khaki, denim, black, white, plum, olive. */
export const LEGS = ["#2f3d63", "#3b3f4a", "#b8a07a", "#3f6fa3", "#1d1f27", "#eef0f6", "#5a3a63", "#5b6b3a"];

/**
 * Ready-made outfits, like a phone avatar maker: twenty for each style, fitted to age (school uniforms and play
 * clothes for children, smart and professional wear for adults). Picking one dresses the avatar in one tap;
 * accessories (glasses, headwear) stay the learner's own choice.
 */
export type Outfit = { id: string; name: string; top: number; shirt: number; bottom: number; legs: number; ages: number[]; for: "f" | "m" | "all" };
export const OUTFITS: Outfit[] = [
  { id: "uniform-m", name: "School uniform", top: 2, shirt: 8, bottom: 0, legs: 0, ages: [0, 1], for: "m" },
  { id: "uniform-f", name: "School uniform", top: 2, shirt: 8, bottom: 2, legs: 0, ages: [0, 1], for: "f" },
  { id: "blazer-school", name: "School blazer", top: 4, shirt: 6, bottom: 0, legs: 1, ages: [0, 1], for: "m" },
  { id: "blazer-school-f", name: "School blazer", top: 4, shirt: 6, bottom: 2, legs: 1, ages: [0, 1], for: "f" },
  { id: "suit", name: "Business suit", top: 4, shirt: 7, bottom: 0, legs: 1, ages: [2, 3], for: "m" },
  { id: "suit-f", name: "Business suit", top: 4, shirt: 7, bottom: 0, legs: 1, ages: [2, 3], for: "f" },
  { id: "suit-navy", name: "Navy suit", top: 4, shirt: 6, bottom: 0, legs: 0, ages: [1, 2, 3], for: "m" },
  { id: "skirt-suit", name: "Skirt suit", top: 4, shirt: 6, bottom: 2, legs: 0, ages: [1, 2, 3], for: "f" },
  { id: "smart", name: "Smart casual", top: 2, shirt: 1, bottom: 0, legs: 2, ages: [1, 2, 3], for: "all" },
  { id: "coat", name: "Winter coat", top: 4, shirt: 7, bottom: 4, legs: 1, ages: [1, 2, 3], for: "all" },
  { id: "coat-camel", name: "Camel coat", top: 4, shirt: 4, bottom: 4, legs: 4, ages: [2, 3], for: "all" },
  { id: "rain", name: "Raincoat", top: 1, shirt: 9, bottom: 4, legs: 3, ages: [0, 1], for: "all" },
  { id: "lab", name: "Lab coat", top: 2, shirt: 8, bottom: 4, legs: 0, ages: [1, 2, 3], for: "all" },
  { id: "hoodie", name: "Hoodie and jeans", top: 1, shirt: 0, bottom: 0, legs: 3, ages: [0, 1, 2], for: "all" },
  { id: "jumper", name: "Cosy jumper", top: 3, shirt: 5, bottom: 0, legs: 3, ages: [0, 1, 2, 3], for: "all" },
  { id: "tee", name: "T-shirt and jeans", top: 0, shirt: 1, bottom: 0, legs: 3, ages: [0, 1, 2], for: "all" },
  { id: "sport", name: "Sports kit", top: 0, shirt: 5, bottom: 1, legs: 4, ages: [0, 1, 2], for: "all" },
  { id: "football", name: "Football kit", top: 0, shirt: 0, bottom: 1, legs: 5, ages: [0, 1, 2], for: "m" },
  { id: "summer", name: "Summer shorts", top: 0, shirt: 9, bottom: 1, legs: 2, ages: [0, 1, 2], for: "all" },
  { id: "dress-blue", name: "Blue dress", top: 0, shirt: 1, bottom: 3, legs: 0, ages: [0, 1, 2, 3], for: "f" },
  { id: "dress-red", name: "Red dress", top: 0, shirt: 5, bottom: 3, legs: 0, ages: [0, 1, 2, 3], for: "f" },
  { id: "dress-formal", name: "Evening dress", top: 0, shirt: 7, bottom: 3, legs: 0, ages: [2, 3], for: "f" },
  { id: "pinafore", name: "Pinafore", top: 3, shirt: 2, bottom: 3, legs: 0, ages: [0, 1], for: "f" },
  { id: "blouse", name: "Blouse and skirt", top: 2, shirt: 8, bottom: 2, legs: 6, ages: [1, 2, 3], for: "f" },
  { id: "office", name: "Office shirt", top: 2, shirt: 8, bottom: 0, legs: 1, ages: [2, 3], for: "all" },
  { id: "cardigan", name: "Cardigan", top: 3, shirt: 6, bottom: 0, legs: 2, ages: [2, 3], for: "all" },
  { id: "olive", name: "Explorer", top: 2, shirt: 3, bottom: 0, legs: 7, ages: [0, 1, 2, 3], for: "all" },
  { id: "plum", name: "Plum jumper", top: 3, shirt: 0, bottom: 2, legs: 6, ages: [1, 2, 3], for: "f" },
];

/**
 * What each gender's avatar can wear: the setup's "I am" choice decides it. Male avatars get men's hair, beards,
 * trousers, shorts and coats; female avatars get women's hair, skirts and dresses and no beard. Non-binary and
 * "prefer not to say" see everything.
 */
const ALLOWED: Record<"male" | "female", Partial<Record<string, number[]>>> = {
  male: { style: [0, 3, 4, 5, 6, 7, 10], bottom: [0, 1, 4], hat: [0, 1, 2, 3], eyes: [0, 1, 2, 3, 4, 5, 6, 7, 8] },
  female: { style: [1, 2, 3, 8, 9, 10, 11], facial: [0], hat: [0, 1, 2, 3, 4] },
};
export function allowedFor(gender: string, part: string, i: number) {
  const g = gender === "male" || gender === "female" ? ALLOWED[gender][part] : undefined;
  return !g || g.includes(i);
}
/** Swaps any part that doesn't fit the gender for the nearest one that does. */
export function fitToGender(look: AvatarLook, gender: string): AvatarLook {
  if (gender !== "male" && gender !== "female") return look;
  const out: AvatarLook = { ...look };
  for (const [part, list] of Object.entries(ALLOWED[gender]) as [keyof AvatarLook, number[]][]) {
    const v = (out[part] as number | undefined) ?? 0;
    if (!list.includes(v)) (out as Record<string, number>)[part] = list[0];
  }
  if (gender === "male" && out.bottom !== undefined && !ALLOWED.male.bottom!.includes(out.bottom)) out.bottom = 0;
  return out;
}

/** The outfits that fit an age (0 child … 3 senior) and gender, best first, twenty at most. */
export function outfitsFor(age: number, gender: string) {
  const g = gender === "female" ? "f" : gender === "male" ? "m" : "";
  return OUTFITS.filter((o) => o.ages.includes(age) && (o.for === "all" || !g || o.for === g)).slice(0, 20);
}
export const ageNames = ["Child", "Teen", "Adult", "Senior"];
export const sceneNames = ["Plain", "Elizabeth Tower", "Tower Bridge", "London Eye", "Royal castle", "Eiffel Tower"];

/** Face shapes in the 100 × 100 avatar box: oval, round, square, heart, long. */
const FACE_SHAPES = [
  "M29 46 C29 31 38 22 50 22 C62 22 71 31 71 46 C71 60 62 70 50 70 C38 70 29 60 29 46 Z",
  "M28 47 C28 31 38 22 50 22 C62 22 72 31 72 47 C72 61 62 69 50 69 C38 69 28 61 28 47 Z",
  "M29 45 C29 30 38 22 50 22 C62 22 71 30 71 45 C71 55 69 62 64 66 C60 69 55 70 50 70 C45 70 40 69 36 66 C31 62 29 55 29 45 Z",
  "M28.5 44 C28.5 30 38 22 50 22 C62 22 71.5 30 71.5 44 C71.5 55 66 63 58 68 C55 70 52.5 71 50 71 C47.5 71 45 70 42 68 C34 63 28.5 55 28.5 44 Z",
  "M30 45 C30 30 38.5 21 50 21 C61.5 21 70 30 70 45 C70 61 62 72 50 72 C38 72 30 61 30 45 Z",
];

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
    bottom: Math.max(0, Math.min(bottomNames.length - 1, look?.bottom ?? 0)),
    legs: Math.max(0, Math.min(LEGS.length - 1, look?.legs ?? 0)),
    // Unchosen eyes are real eyes (Natural, Almond, Round); the cartoon eyes stay available.
    eyes: look?.eyes === undefined ? 5 + ((h >>> 15) % 3) : pick(look?.eyes, 3, eyeNames.length, 15),
    brows: pick(look?.brows, 2, browNames.length, 17),
    mouth: pick(look?.mouth, 2, mouthNames.length, 19),
    facial: pick(look?.facial ?? 0, 1, facialNames.length, 0),
    glasses: pick(look?.glasses ?? 0, 1, glassesNames.length, 0),
    hat: pick(look?.hat ?? 0, 1, hatNames.length, 0),
    bg: pick(look?.bg, 6, backgrounds.length, 21),
    age: pick(look?.age ?? 2, 4, ageNames.length, 0),
    scene: pick(look?.scene ?? 1, 1, sceneNames.length, 0),
    face: pick(look?.face, 2, faceNames.length, 23),
    eyeColor: pick(look?.eyeColor, 3, eyeColors.length, 25),
    nose: pick(look?.nose, 3, noseNames.length, 27),
    freckles: pick(look?.freckles ?? 0, 1, freckleNames.length, 0),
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
  const hairFill = `url(#${id}h)`;
  const faceFill = `url(#${id}f)`;
  const iris = eyeColors[L.eyeColor];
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
        fill={hairFill}
      />
    ),
    3: (
      <g fill={hairFill}>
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
    8: <path d="M66 30 C82 33 84 52 77 67 C74 57 72 47 64 40 Z" fill={hairFill} />,
    9: (
      <path
        d="M26 46 C24 30 36 18 50 18 C64 18 76 30 74 46 L75 63 C70 67 64 67 62 63 L62 52 L38 52 L38 63 C36 67 30 67 25 63 Z"
        fill={hairFill}
      />
    ),
    10: <circle cx="50" cy="38" r="28" fill={hairFill} />,
  };

  /* Hair in front of the head */
  /**
   * The reference hairstyle: short, close sides and a full top that lifts off the forehead and sweeps back in
   * layered locks, each lit along its top edge, with dark partings between them. `drop` lowers the volume
   * (the Short style); 0 is the full quiff.
   */
  const hairHi = shade(hair, 0.28);
  const swept = (drop: number) => {
    const y = (v: number) => v + drop * Math.max(0, 1 - (v - 13) / 22);
    return (
      <g>
        {/* Close-cropped sides */}
        <path d="M28.4 45 C27.8 48 27.9 51 28.5 54 L30.6 53.2 C30.3 50.2 30.5 47.2 31.2 44.2 Z" fill={hairDark} />
        <path d="M71.6 45 C72.2 48 72.1 51 71.5 54 L69.4 53.2 C69.7 50.2 69.5 47.2 68.8 44.2 Z" fill={hairDark} />
        {/* The full shape */}
        <path
          d={`M27.6 47 C26 37 27 ${y(28)} 32 ${y(22.5)} C36.5 ${y(17.5)} 43 ${y(14.5)} 50 ${y(14)} C57 ${y(13.5)} 64 ${y(15)} 68.5 ${y(19)} C72.5 ${y(22.5)} 74 ${y(28.5)} 73.5 35 C73.2 39 72.6 43 72 46.5 C70.8 41 68.6 37 65 34.5 C61 32 55.5 31.6 51 31.8 C46 32 41 31.6 37 33.2 C33 34.8 30 39 28.6 44 Z`}
          fill={hairFill}
        />
        {/* Locks, lighter on top */}
        <path d={`M31 38 C31.5 30 36 ${y(23)} 43 ${y(19.5)} C48 ${y(17)} 54 ${y(16.5)} 59 ${y(17.5)} C52 ${y(18.8)} 46 ${y(21.5)} 41.5 ${y(25.5)} C37.5 29 34.5 33.5 33 38.5 Z`} fill={hairHi} opacity="0.5" />
        <path d={`M38 33 C40 ${y(26)} 46 ${y(20.5)} 53 ${y(18.6)} C59 ${y(17)} 65 ${y(18.5)} 69 ${y(22)} C63 ${y(20.8)} 57 ${y(21.5)} 52 ${y(23.6)} C46.5 ${y(26)} 42 29.5 39.6 33.5 Z`} fill={hairHi} opacity="0.36" />
        <path d={`M47 32 C50 ${y(27)} 55 ${y(23.6)} 61 ${y(22.8)} C66 ${y(22.2)} 70.5 ${y(24.5)} 72.5 ${y(28.5)} C68 ${y(26.8)} 63 ${y(26.8)} 58.5 28.2 C54 29.6 50 31 47.8 32.4 Z`} fill={hairHi} opacity="0.26" />
        {/* Partings between the locks */}
        <g stroke={shade(hair, -0.45)} strokeWidth="0.75" fill="none" strokeLinecap="round" opacity="0.75">
          <path d={`M33 38.5 C34.5 32 39 ${y(26.5)} 45 ${y(22.6)}`} />
          <path d={`M39.6 33.5 C42.5 28.6 47.5 ${y(24.8)} 53.5 ${y(22.6)}`} />
          <path d={`M47.8 32.4 C51.5 29 56.5 ${y(26.6)} 62 ${y(25.8)}`} />
          <path d={`M57 32 C61 29.8 66 29.2 71 30.6`} />
          <path d={`M30.4 40 C30.6 34 32.8 ${y(28)} 36.6 ${y(23.8)}`} />
        </g>
        {/* Sheen */}
        <g stroke="#fff" fill="none" strokeLinecap="round">
          <path d={`M34.5 33 C37 ${y(26.5)} 42 ${y(21.6)} 48 ${y(19.2)}`} strokeWidth="1.1" opacity="0.3" />
          <path d={`M44 ${y(27)} C48 ${y(22.6)} 54 ${y(20.2)} 60 ${y(19.8)}`} strokeWidth="0.9" opacity="0.22" />
          <path d={`M55 ${y(17.2)} C59 ${y(16.6)} 63 ${y(17.4)} 66 ${y(19.4)}`} strokeWidth="0.7" opacity="0.2" />
        </g>
      </g>
    );
  };

  const front: Record<number, ReactNode> = {
    0: swept(3),
    1: (
      <path
        d="M28 45 C28 30 38 20 50 20 C62 20 72 30 72 45 C66 34 58 30 50 31 C42 30 34 34 28 45 Z"
        fill={hairFill}
      />
    ),
    2: (
      <>
        <circle cx="50" cy="15" r="8" fill={hairFill} />
        <path
          d="M28.5 44 C28.5 30 38 21 50 21 C62 21 71.5 30 71.5 44 C66 33 34 33 28.5 44 Z"
          fill={hairFill}
        />
      </>
    ),
    3: (
      <g fill={hairFill}>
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
        fill={hairFill}
        opacity="0.88"
      />
    ),
    6: swept(0),
    7: (
      <path
        d="M28 47 C26 31 36 19 50 19 C63 19 73 28 72 44 C66 33 58 28 46 29 C40 30 36 34 34 40 C32 37 30 41 28 47 Z"
        fill={hairFill}
      />
    ),
    8: (
      <path
        d="M28.5 44 C28.5 30 38 21 50 21 C62 21 71.5 30 71.5 44 C66 33 34 33 28.5 44 Z"
        fill={hairFill}
      />
    ),
    9: (
      <path
        d="M29 41 C30 28 39 21 50 21 C61 21 70 28 71 41 C64 37 36 37 29 41 Z"
        fill={hairFill}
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
    if (kind >= 5) {
      // Real eyes: white, a coloured iris with a darker rim, the pupil, a catchlight, the upper lid and lashes.
      const w = kind === 6 ? 4.6 : kind === 7 ? 4 : 4.3;
      const up = kind === 6 ? 2.9 : kind === 7 ? 4.1 : kind === 8 ? 2.4 : 3.5;
      const lo = kind === 6 ? 1.9 : kind === 7 ? 3.1 : kind === 8 ? 2.2 : 2.6;
      const y = 48.2;
      const shape = `M${cx - w} ${y} Q${cx} ${y - up * 1.35} ${cx + w} ${y} Q${cx} ${y + lo * 1.25} ${cx - w} ${y} Z`;
      const r = kind === 7 ? 2.75 : 2.5;
      const clip = `${id}e${side}`;
      return (
        <g>
          <clipPath id={clip}>
            <path d={shape} />
          </clipPath>
          <path d={shape} fill="#fbfbfd" />
          <g clipPath={`url(#${clip})`}>
            <circle cx={cx} cy={y - 0.2} r={r} fill={`url(#${id}i)`} />
            <circle cx={cx} cy={y - 0.2} r={r} fill="none" stroke={shade(iris, -0.45)} strokeWidth="0.45" />
            <circle cx={cx} cy={y - 0.2} r={r * 0.46} fill="#110c0a" />
            <circle cx={cx + 0.95} cy={y - 1.25} r={0.72} fill="#fff" />
            <circle cx={cx - 0.8} cy={y + 0.7} r={0.32} fill="#fff" opacity="0.8" />
            <path d={`M${cx - w} ${y - up} H${cx + w} V${y - up * 0.55} H${cx - w} Z`} fill={shade(skin, -0.25)} opacity={kind === 8 ? 0.55 : 0.18} />
          </g>
          <path
            d={`M${cx - w - 0.4} ${y + 0.1} Q${cx} ${y - up * 1.42} ${cx + w + 0.4} ${y + 0.1}`}
            stroke={INK}
            strokeWidth={kind === 9 ? 1.6 : 1.15}
            fill="none"
            strokeLinecap="round"
          />
          {kind === 9 ? (
            <path
              d={side === "l" ? `M${cx - w} ${y - 0.4} l-1.6 -1.3 M${cx - w + 1.3} ${y - 1.9} l-1.1 -1.5` : `M${cx + w} ${y - 0.4} l1.6 -1.3 M${cx + w - 1.3} ${y - 1.9} l1.1 -1.5`}
              stroke={INK}
              strokeWidth="0.8"
              strokeLinecap="round"
            />
          ) : null}
          <path d={`M${cx - w + 0.8} ${y + lo * 0.95} Q${cx} ${y + lo * 1.35} ${cx + w - 0.8} ${y + lo * 0.95}`} stroke={shade(skin, -0.2)} strokeWidth="0.55" fill="none" opacity="0.6" />
        </g>
      );
    }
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

  const nose = () => {
    const line = shade(skin, -0.3);
    const soft = shade(skin, -0.18);
    const hi = <ellipse cx="50.6" cy="50" rx="0.9" ry="2.6" fill="#fff" opacity="0.22" />;
    switch (L.nose) {
      case 1:
        return (
          <g>
            {hi}
            <ellipse cx="50" cy="54" rx="2.6" ry="1.9" fill={soft} opacity="0.55" />
            <circle cx="48.7" cy="55" r="0.6" fill={line} />
            <circle cx="51.3" cy="55" r="0.6" fill={line} />
          </g>
        );
      case 2:
        return (
          <g fill="none" strokeLinecap="round">
            {hi}
            <path d="M51.2 45.5 Q51.8 50.5 52 53" stroke={soft} strokeWidth="0.9" />
            <path d="M47.9 54.2 Q50 56 52.1 54.2" stroke={line} strokeWidth="1.3" />
          </g>
        );
      case 3:
        return (
          <g fill="none" strokeLinecap="round">
            {hi}
            <path d="M46.6 53.6 Q47.4 56 49.2 55.4 Q50 56.2 50.8 55.4 Q52.6 56 53.4 53.6" stroke={line} strokeWidth="1.3" />
          </g>
        );
      case 4:
        return (
          <g>
            {hi}
            <path d="M48.9 54.2 Q50 55.3 51.1 54.2" stroke={line} strokeWidth="1.2" fill="none" strokeLinecap="round" />
          </g>
        );
      case 5:
        return (
          <g fill="none" strokeLinecap="round">
            {hi}
            <path d="M50.6 46 L52.2 53.2 Q50.8 55.2 48.6 54.3" stroke={line} strokeWidth="1.2" />
          </g>
        );
      default:
        return (
          <g>
            {hi}
            <path d="M48.4 53.4 Q50 55 51.6 53.4" stroke={line} strokeWidth="1.6" fill="none" strokeLinecap="round" />
          </g>
        );
    }
  };

  const mouth = () => {
    switch (L.mouth) {
      case 5:
        return (
          <g>
            <path d="M44.6 59 Q47 57.6 50 58.4 Q53 57.6 55.4 59 Q53 61.8 50 61.9 Q47 61.8 44.6 59 Z" fill={`url(#${id}l)`} />
            <path d="M44.6 59 Q50 59.9 55.4 59" stroke="#6b1f2a" strokeWidth="0.7" fill="none" strokeLinecap="round" />
            <ellipse cx="51.4" cy="60.7" rx="1.6" ry="0.5" fill="#fff" opacity="0.35" />
          </g>
        );
      case 6:
        return (
          <g>
            <path d="M43.6 58 Q46.6 57.2 50 58 Q53.4 57.2 56.4 58 Q54.6 62.6 50 62.9 Q45.4 62.6 43.6 58 Z" fill={`url(#${id}l)`} />
            <path d="M43.6 58 Q50 61.2 56.4 58" stroke="#6b1f2a" strokeWidth="0.8" fill="none" strokeLinecap="round" />
            <ellipse cx="51.6" cy="61.6" rx="1.8" ry="0.55" fill="#fff" opacity="0.35" />
          </g>
        );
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
          {/* Light falls from the upper left: skin, hair, irises and lips are shaded for a real look. */}
          {/* Soft 3D: rounded volume with a warm core, a gentle falloff to the edges and soft highlights. */}
          <radialGradient id={`${id}f`} cx="0.4" cy="0.32" r="0.78">
            <stop offset="0" stopColor={shade(skin, 0.13)} />
            <stop offset="0.42" stopColor={shade(skin, 0.04)} />
            <stop offset="0.78" stopColor={skin} />
            <stop offset="1" stopColor={shade(skin, -0.17)} />
          </radialGradient>
          <linearGradient id={`${id}h`} x1="0.2" y1="0" x2="0.8" y2="1">
            <stop offset="0" stopColor={shade(hair, 0.2)} />
            <stop offset="0.3" stopColor={shade(hair, 0.06)} />
            <stop offset="0.62" stopColor={hair} />
            <stop offset="1" stopColor={shade(hair, -0.3)} />
          </linearGradient>
          <radialGradient id={`${id}g`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.75" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
          <filter id={`${id}s`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="1.3" />
          </filter>
          <radialGradient id={`${id}i`} cx="0.42" cy="0.38" r="0.62">
            <stop offset="0" stopColor={shade(iris, 0.35)} />
            <stop offset="0.7" stopColor={iris} />
            <stop offset="1" stopColor={shade(iris, -0.35)} />
          </radialGradient>
          <linearGradient id={`${id}l`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={shade("#c2575f", -0.08)} />
            <stop offset="1" stopColor="#d9767a" />
          </linearGradient>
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
            <ellipse cx="50" cy="66.5" rx="8" ry="2.6" fill={shade(skin, -0.32)} opacity="0.35" filter={`url(#${id}s)`} />
            {scarf ? (
              <path
                d="M24 50 C22 28 35 15 50 15 C65 15 78 28 76 50 L80 84 C70 90 30 90 20 84 Z"
                fill={hairFill}
              />
            ) : null}
            {/* head */}
            {scarf ? null : (
              <>
                <ellipse cx="29.5" cy="50" rx="4.6" ry="6" fill={faceFill} />
                <ellipse cx="70.5" cy="50" rx="4.6" ry="6" fill={faceFill} />
                <ellipse cx="29.8" cy="50.4" rx="2" ry="3" fill={skinDark} />
                <ellipse cx="70.2" cy="50.4" rx="2" ry="3" fill={skinDark} />
              </>
            )}
            <path d={FACE_SHAPES[L.face] ?? FACE_SHAPES[0]} fill={faceFill} />
            {L.freckles ? (
              <g fill={shade(skin, -0.32)} opacity="0.55">
                {(L.freckles === 2
                  ? [[37, 52.5], [39.5, 54], [36, 55], [41, 52], [38.5, 56.5], [63, 52.5], [60.5, 54], [64, 55], [59, 52], [61.5, 56.5], [47, 51.5], [53, 51.5]]
                  : [[37.5, 53], [40, 54.4], [38, 55.6], [62.5, 53], [60, 54.4], [62, 55.6]]
                ).map(([x, y], i) => (
                  <circle key={i} cx={x} cy={y} r="0.55" />
                ))}
              </g>
            ) : null}
            <path
              d="M60 66 C66 62 70 55 71 46 C71 55 68 62 62 67 Z"
              fill={skinDark}
              opacity="0.6"
            />
            {/* Soft 3D light: forehead and cheek highlights, a shine on the nose and a soft shadow under the chin. */}
            <ellipse cx="45" cy="38" rx="12" ry="7.5" fill={`url(#${id}g)`} opacity="0.5" />
            <ellipse cx="38.5" cy="52.5" rx="4.6" ry="2.8" fill={`url(#${id}g)`} opacity="0.32" />
            <ellipse cx="61.5" cy="52.5" rx="4.2" ry="2.6" fill={`url(#${id}g)`} opacity="0.22" />
            <ellipse cx="50.4" cy="55.6" rx="1.6" ry="1.2" fill={`url(#${id}g)`} opacity="0.55" />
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
            {nose()}
            {facial()}
            {mouth()}
            {scarf ? (
              <path
                fillRule="evenodd"
                d="M26 50 C26 30 37 19 50 19 C63 19 74 30 74 50 C74 64 65 75 50 75 C35 75 26 64 26 50 Z M50 26 C39 26 32.5 34 32.5 46 C32.5 58 40 67.5 50 67.5 C60 67.5 67.5 58 67.5 46 C67.5 34 61 26 50 26 Z"
                fill={hairFill}
              />
            ) : (
              <>
                {/* The fringe casts a soft shadow on the forehead. */}
                {front[L.style] ? (
                  <g className="av-ao" style={{ ["--ao" as string]: shade(skin, -0.3) } as React.CSSProperties} transform="translate(0 2.2)" opacity="0.32" filter={`url(#${id}s)`}>
                    {front[L.style]}
                  </g>
                ) : null}
                {front[L.style]}
                {L.style !== 4 && L.style !== 5 && L.style !== 10 && L.style !== 0 && L.style !== 6 ? (
                  <path d="M37 28.5 Q44 23.6 52 23.8" stroke="#fff" strokeOpacity="0.28" strokeWidth="1.8" strokeLinecap="round" fill="none" />
                ) : null}
              </>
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

/* One category at a time, like a phone avatar maker: every choice is shown on your own avatar. */
type Cat = { id: string; label: string; icon: typeof Sparkles; part?: Part; names?: string[]; colors?: string[]; body?: boolean };
const CATS: Cat[] = [
  { id: "quick", label: "Looks", icon: Sparkles },
  { id: "face", label: "Face", icon: Smile, part: "face", names: faceNames },
  { id: "skin", label: "Skin", icon: Palette, part: "skin", colors: skins },
  { id: "style", label: "Hair", icon: Scissors, part: "style", names: styleNames },
  { id: "hair", label: "Hair colour", icon: Droplets, part: "hair", colors: hairs },
  { id: "eyes", label: "Eyes", icon: Eye, part: "eyes", names: eyeNames },
  { id: "eyeColor", label: "Eye colour", icon: Eye, part: "eyeColor", colors: eyeColors },
  { id: "brows", label: "Brows", icon: Minus, part: "brows", names: browNames },
  { id: "nose", label: "Nose", icon: Triangle, part: "nose", names: noseNames },
  { id: "mouth", label: "Mouth", icon: Laugh, part: "mouth", names: mouthNames },
  { id: "freckles", label: "Freckles", icon: Dot, part: "freckles", names: freckleNames },
  { id: "facial", label: "Beard", icon: User, part: "facial", names: facialNames },
  { id: "glasses", label: "Glasses", icon: Glasses, part: "glasses", names: glassesNames },
  { id: "hat", label: "Headwear", icon: Crown, part: "hat", names: hatNames },
  { id: "outfits", label: "Outfits", icon: Shirt, body: true },
  { id: "top", label: "Top", icon: Shirt, part: "top", names: topNames, body: true },
  { id: "bottom", label: "Bottoms", icon: Shirt, part: "bottom", names: bottomNames, body: true },
  { id: "legs", label: "Bottoms colour", icon: PaintBucket, part: "legs", colors: LEGS, body: true },
  { id: "shirt", label: "Outfit colour", icon: PaintBucket, part: "shirt", colors: shirts, body: true },
  { id: "bg", label: "Background", icon: ImageIcon, part: "bg", colors: backgrounds },
  { id: "scene", label: "Place", icon: MapPin, part: "scene", names: sceneNames },
  { id: "age", label: "Age", icon: CalendarDays, part: "age", names: ageNames },
];

/** "Surprise me": a whole new look that keeps the age (and no beard for children). */
function randomLook(L: ReturnType<typeof resolveLook>): AvatarLook {
  const r = (n: number) => Math.floor(Math.random() * n);
  const chance = (p: number) => Math.random() < p;
  return {
    ...L,
    style: r(styleNames.length),
    skin: r(skins.length),
    hair: r(10),
    shirt: r(shirts.length),
    top: r(topNames.length),
    eyes: 5 + r(5),
    eyeColor: r(eyeColors.length),
    brows: r(browNames.length),
    nose: r(noseNames.length),
    face: r(faceNames.length),
    mouth: r(mouthNames.length),
    freckles: chance(0.25) ? 1 + r(2) : 0,
    facial: L.age >= 2 && chance(0.3) ? r(facialNames.length) : 0,
    glasses: chance(0.3) ? r(glassesNames.length) : 0,
    hat: chance(0.25) ? r(hatNames.length) : 0,
    bg: r(backgrounds.length),
  };
}

const CLOSE_UP = new Set(["face", "eyes", "brows", "nose", "mouth", "freckles", "glasses"]);

/** Avatar maker: a big live preview, a row of categories, and every option shown on your own avatar. */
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
  const [cat, setCat] = useState<string>("quick");
  const current = CATS.find((c) => c.id === cat) ?? CATS[0];
  const L = resolveLook(name || "You", value);
  // Looks for the learner's gender come first; children's looks never have beards.
  const FEMALE = [1, 2, 3, 8, 9, 11];
  const fits = (q: AvatarLook) =>
    gender === "female" ? FEMALE.includes(q.style ?? 0) : gender === "male" ? !FEMALE.includes(q.style ?? 0) : true;
  const quick = QUICK.filter(fits).map((q) =>
    L.age <= 1 ? { ...q, facial: 0, hair: q.hair === 7 || q.hair === 6 ? 1 : q.hair } : q,
  );
  const set = (part: Part, i: number) => onChange({ ...L, [part]: i });
  const shuffle = () => onChange(fitToGender(randomLook(L), gender));
  const cats = CATS.filter((c) => !(c.id === "facial" && (gender === "female" || L.age <= 1)));
  const preview = current.body ? "body" : view;
  return (
    <div className="grid gap-4">
      {/* The stage */}
      <div
        className="relative grid place-items-center overflow-hidden rounded-[28px] px-4 pb-4 pt-6"
        style={{ background: `radial-gradient(120% 90% at 50% 0%, ${shade(backgrounds[L.bg], 0.12)}, ${shade(backgrounds[L.bg], -0.18)})` }}
      >
        <div className="transition-transform duration-300 ease-out" key={preview}>
          {preview === "body" ? (
            <AvatarFigure name={name || "You"} look={L} height={250} />
          ) : (
            <PersonAvatar name={name || "You"} look={L} size={200} ring />
          )}
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <div className="flex rounded-full bg-black/15 p-1 backdrop-blur-md" role="group" aria-label="Preview">
            {(["face", "body"] as const).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={preview === v}
                onClick={() => setView(v)}
                className={cn("h-8 rounded-full px-3.5 text-small font-bold transition-colors", preview === v ? "bg-white text-[#1c1f5e] shadow-sm" : "text-white")}
              >
                {v === "face" ? "Face" : "Full look"}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={shuffle}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-white/90 px-4 text-small font-bold text-[#1c1f5e] shadow-sm transition-transform hover:scale-105"
          >
            <Shuffle className="size-4" aria-hidden /> Surprise me
          </button>
        </div>
      </div>

      {/* Categories */}
      <div role="tablist" aria-label="Avatar parts" className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 scrollbar-none">
        {cats.map((c) => {
          const Icon = c.icon;
          return (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={cat === c.id}
              onClick={() => setCat(c.id)}
              className={cn(
                "flex w-[74px] shrink-0 flex-col items-center gap-1 rounded-2xl px-1 py-2 text-[11.5px] font-bold transition-colors",
                cat === c.id ? "bg-brand text-white shadow-[0_8px_20px_-10px_rgb(51_70_255/0.9)]" : "bg-subtle text-fg-2 hover:text-fg",
              )}
            >
              <Icon className="size-5" strokeWidth={2.4} aria-hidden />
              <span className="max-w-full truncate">{c.label}</span>
            </button>
          );
        })}
      </div>

      {/* Options, shown on your own avatar */}
      {cat === "outfits" ? (
        <div role="radiogroup" aria-label="Outfits" className="grid grid-cols-3 gap-2.5 sm:grid-cols-5">
          {outfitsFor(L.age, gender).map((o) => {
            const look = { ...L, top: o.top, shirt: o.shirt, bottom: o.bottom, legs: o.legs };
            const on = L.top === o.top && L.shirt === o.shirt && L.bottom === o.bottom && L.legs === o.legs;
            return (
              <button key={o.id} type="button" role="radio" aria-checked={on} onClick={() => onChange(look)} className={cn("flex flex-col items-center gap-1 rounded-2xl border-2 p-2 text-caption font-bold transition-colors", on ? "border-ink bg-ink-soft" : "border-transparent bg-subtle hover:border-line-strong")}>
                <AvatarFigure name={name || "You"} look={look} height={110} halo={false} />
                <span className="max-w-full truncate">{o.name}</span>
              </button>
            );
          })}
        </div>
      ) : cat === "quick" ? (
        <div role="radiogroup" aria-label="Quick looks" className="grid grid-cols-4 gap-2.5 sm:grid-cols-6">
          {quick.map((base, i) => {
            const q: AvatarLook = { ...base, age: L.age, ...(L.age === 3 ? { hair: 7 } : {}) };
            const on = (Object.keys(q) as (keyof AvatarLook)[]).every((k) => L[k] === q[k]);
            const look = { facial: 0, glasses: 0, hat: 0, ...q };
            return (
              <button
                key={i}
                type="button"
                role="radio"
                aria-checked={on}
                aria-label={`Look ${i + 1}`}
                onClick={() => onChange(fitToGender({ ...L, ...look }, gender))}
                className={cn("grid place-items-center rounded-2xl p-1.5 transition-transform hover:scale-105", on ? "bg-ink-soft ring-2 ring-ink" : "bg-subtle")}
              >
                <PersonAvatar name={name || "You"} look={{ ...L, ...look }} size={68} />
              </button>
            );
          })}
        </div>
      ) : current.colors ? (
        <div role="radiogroup" aria-label={current.label} className="grid grid-cols-6 gap-2.5 sm:grid-cols-8">
          {current.colors.map((c, i) => {
            const on = L[current.part!] === i;
            return (
              <button
                key={c + i}
                type="button"
                role="radio"
                aria-checked={on}
                aria-label={current.part === "eyeColor" ? eyeColorNames[i] : `${current.label} ${i + 1}`}
                onClick={() => set(current.part!, i)}
                className={cn("relative aspect-square rounded-full border-2 transition-transform hover:scale-110", on ? "border-white ring-[3px] ring-ink" : "border-line")}
                style={{ background: `radial-gradient(circle at 35% 30%, ${shade(c, 0.18)}, ${c} 60%, ${shade(c, -0.18)})` }}
              >
                {on ? <Check className="absolute inset-0 m-auto size-4 text-white drop-shadow" strokeWidth={3} aria-hidden /> : null}
              </button>
            );
          })}
        </div>
      ) : (
        <div role="radiogroup" aria-label={current.label} className="grid grid-cols-3 gap-2.5 sm:grid-cols-5">
          {current.names!.map((n, i) => {
            if (!allowedFor(gender, current.part!, i)) return null;
            const on = L[current.part!] === i;
            return (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => set(current.part!, i)}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-2xl border-2 p-2 text-caption font-bold transition-colors",
                  on ? "border-ink bg-ink-soft" : "border-transparent bg-subtle hover:border-line-strong",
                )}
              >
                {current.body ? (
                  <AvatarFigure name={name || "You"} look={{ ...L, [current.part!]: i }} height={96} />
                ) : CLOSE_UP.has(current.id) ? (
                  // Face details are shown close up, so the difference is easy to see.
                  <span className="grid size-[72px] place-items-center overflow-hidden rounded-full" style={{ background: backgrounds[L.bg] }}>
                    <span className="block translate-y-[16%] scale-[1.75]">
                      <PersonAvatar name={name || "You"} look={{ ...L, [current.part!]: i }} size={72} part="head" />
                    </span>
                  </span>
                ) : (
                  <PersonAvatar name={name || "You"} look={{ ...L, [current.part!]: i }} size={72} />
                )}
                <span className="max-w-full truncate">{n}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
