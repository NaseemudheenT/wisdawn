"use client";

import { useAvatarPicture } from "./avatar-picture";

import { useState } from "react";
import { CalendarDays, Check, Crown, Dot, Droplets, Eye, Glasses, Image as ImageIcon, Laugh, MapPin, Minus, PaintBucket, Palette, Scissors, Shirt, Shuffle, Smile, Sparkles, Triangle, User } from "lucide-react";
import { cn } from "@/lib/cn";
import { AvatarFigure } from "./avatar-figure";

/**
 * Avatar Studio is Wisdawn's shared 3D character identity system.
 * Appearance data stays in AvatarLook; the same 3D renderer is used in profile,
 * onboarding, settings, friends, rankings and the character studio.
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
  /** Base body for the studio's 3D models: 0 male, 1 female (when not set, it follows the hairstyle). */
  body?: number;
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
  "#ff8fb8",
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
    body: look?.body === 1 || (look?.body === undefined && [1, 2, 8, 9, 11].includes(look?.style ?? -1)) ? 1 : 0,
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
  part?: "bust" | "head";
}) {
  void part;
  // The Avatar Studio character, drawn once by the shared 3D renderer and shown as a picture (fast in long lists).
  const url = useAvatarPicture(name, look, "portrait");
  const L = resolveLook(name, look);
  const bg = backgrounds[L.bg] ?? backgrounds[0];
  return (
    <span
      role="img"
      aria-label={`${name}'s avatar`}
      className={cn("relative inline-block shrink-0 overflow-hidden rounded-full", ring && "avatar-ring p-[3px]", className)}
      style={{ width: size, height: size }}
    >
      {/* The reference's studio backdrop: a deeper wash of the chosen colour with a pale halo behind the head. */}
      <span
        className="block size-full overflow-hidden rounded-full"
        style={{ background: `radial-gradient(circle at 50% 56%, color-mix(in srgb, ${bg} 55%, white) 0 58%, transparent 58.6%), linear-gradient(180deg, color-mix(in srgb, ${bg} 40%, #3e7f8d), color-mix(in srgb, ${bg} 30%, #2f6573))` }}
      >
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt="" draggable={false} className="size-full object-cover" />
        ) : (
          <span className="grid size-full place-items-center font-display font-[800] text-[#1b2240]/55" style={{ fontSize: Math.max(10, size * 0.38) }}>
            {name.trim().charAt(0).toUpperCase() || "?"}
          </span>
        )}
      </span>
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
