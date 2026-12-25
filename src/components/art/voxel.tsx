"use client";

import { useId, type ReactNode } from "react";

/**
 * Wisdawn Voxel: the Wisdawn avatar as a blocky 3D figure (Wisdawn's own design and brand, drawn in code): a cube
 * head with a 12 × 12 pixel face, lit from the upper left so the top is bright and the side is in shade, on a block
 * body with layered clothes. Every option from the avatar editor applies: skin, hair style and colour, eyes, brows,
 * nose, mouth, facial hair, glasses, headwear, clothes, age and freckles. Pixels of one colour are drawn as one
 * path, so even long lists of avatars stay light.
 */
export type VoxelLook = {
  skin: string;
  hair: string;
  iris: string;
  top: string;
  bg: string;
  style: number;
  topKind: number;
  facial: number;
  glasses: number;
  hat: number;
  brows: number;
  mouth: number;
  age: number;
  face: number;
  freckles: number;
  nose: number;
};

const hex = (h: string) => {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const toHex = (r: number, g: number, b: number) => `#${((1 << 24) | (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b)).toString(16).slice(1)}`;
export function shade(h: string, t: number) {
  const [r, g, b] = hex(h);
  const ch = (v: number) => (t < 0 ? v * (1 + t) : v + (255 - v) * t);
  return toHex(ch(r), ch(g), ch(b));
}
function mix(a: string, b: string, t: number) {
  const A = hex(a);
  const B = hex(b);
  return toHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
}
const luma = (h: string) => {
  const [r, g, b] = hex(h);
  return r * 0.3 + g * 0.59 + b * 0.11;
};

/* Geometry (viewBox 200 × 200). The head's front face is 12 × 12 cells; depth shows as a top and a right side. */
const HX = 50;
const HY = 26;
const C = 7; // cell
const HS = C * 12; // 84
const DX = 16;
const DY = -10;
const BX = 42; // body front
const BY = 122;
const BW = 100;
const BC = BW / 14; // body cell

type Grid = (string | null)[][];
const grid = (w: number, h: number, fill: string | null = null): Grid => Array.from({ length: h }, () => Array.from({ length: w }, () => fill));

/** One path per colour: each pixel is a little square (a hair larger, so no seams show). */
function cells(g: Grid, x0: number, y0: number, c: number) {
  const by = new Map<string, string[]>();
  g.forEach((row, y) =>
    row.forEach((col, x) => {
      if (!col) return;
      const list = by.get(col) ?? [];
      list.push(`M${(x0 + x * c).toFixed(2)} ${(y0 + y * c).toFixed(2)}h${(c + 0.25).toFixed(2)}v${(c + 0.25).toFixed(2)}h-${(c + 0.25).toFixed(2)}Z`);
      by.set(col, list);
    }),
  );
  return [...by].map(([fill, d]) => <path key={fill} d={d.join("")} fill={fill} />);
}

/** A box: front rectangle, top and right side, shaded from one colour. */
function Box({ x, y, w, h, color, dx = DX * 0.6, dy = DY * 0.6 }: { x: number; y: number; w: number; h: number; color: string; dx?: number; dy?: number }) {
  return (
    <g>
      <path d={`M${x} ${y} L${x + dx} ${y + dy} L${x + w + dx} ${y + dy} L${x + w} ${y} Z`} fill={shade(color, 0.16)} />
      <path d={`M${x + w} ${y} L${x + w + dx} ${y + dy} L${x + w + dx} ${y + h + dy} L${x + w} ${y + h} Z`} fill={shade(color, -0.24)} />
      <rect x={x} y={y} width={w} height={h} fill={color} />
    </g>
  );
}

export function Voxel({ r, size, ring, className, title }: { r: VoxelLook; size: number; ring?: boolean; className?: string; title?: string }) {
  const id = useId().replace(/:/g, "");
  const child = r.age === 0;
  const senior = r.age === 3;
  const facial = child ? 0 : r.age === 1 ? Math.min(r.facial, 1) : r.facial;
  const scarf = r.style === 11;
  const hatOn = !scarf && r.hat >= 1 && r.hat <= 2;

  const skin = r.skin;
  const skinLo = shade(skin, -0.12);
  const skinDeep = shade(skin, -0.24);
  const hair = r.hair;
  const hairHi = shade(hair, luma(hair) < 70 ? 0.22 : 0.16);
  const hairLo = shade(hair, -0.3);
  const scarfC = r.top;
  const lip = mix(shade(skin, -0.2), "#b5463a", 0.45);
  const lipLo = shade(lip, -0.32);
  const white = "#f6f5f2";
  const iris = r.iris;
  const irisLo = shade(iris, -0.4);
  const brow = shade(hair, -0.2);
  const hatC = r.top;

  // Backdrop: a deeper wash of the chosen colour with a pale halo.
  const darkBg = luma(r.bg) < 110;
  const halo = darkBg ? shade(r.bg, 0.5) : shade(r.bg, 0.25);
  const wash = darkBg ? r.bg : mix(mix(r.bg, "#2f6f7c", 0.5), shade(r.bg, -0.55), 0.35);

  /* ---------- Face (12 × 12) ---------- */
  const F = grid(12, 12, skin);
  const set = (x: number, y: number, col: string) => {
    if (x >= 0 && x < 12 && y >= 0 && y < 12) F[y][x] = col;
  };
  const row = (y: number, xs: number[], col: string) => xs.forEach((x) => set(x, y, col));
  const span = (y: number, a: number, b: number, col: string) => {
    for (let x = a; x <= b; x++) set(x, y, col);
  };

  // Gentle cheek and chin shading so the face reads as a solid block.
  row(11, [0, 1, 2, 9, 10, 11], skinLo);
  row(10, [0, 11], skinLo);

  // Eyes (white, iris, white), brows, nose
  const ey = child ? 7 : 6;
  for (const [a, b] of [
    [2, 4],
    [7, 9],
  ]) {
    set(a, ey, white);
    set(a + 1, ey, iris);
    set(b, ey, white);
    set(a, ey + 1, white);
    set(a + 1, ey + 1, irisLo);
    set(b, ey + 1, white);
  }
  const by = ey - 1;
  if (r.brows === 1) {
    row(by, [2, 4, 7, 9], brow);
    row(by - 1, [3, 8], brow);
  } else if (r.brows === 2) {
    span(by, 1, 4, brow);
    span(by, 7, 10, brow);
  } else if (r.brows === 3) {
    row(by, [3, 4, 7, 8], mix(brow, skin, 0.35));
  } else {
    span(by, 2, 4, brow);
    span(by, 7, 9, brow);
  }
  const ny = ey + 2;
  row(ny - 1, [5, 6], mix(skin, skinLo, 0.6));
  if (r.nose === 3) row(ny, [4, 5, 6, 7], skinDeep);
  else if (r.nose === 4 || r.nose === 1 || child) row(ny, [5, 6], skinLo);
  else row(ny, [5, 6], skinDeep);

  // Cheeks, freckles, age
  if (child) row(ny, [1, 10], mix(skin, "#ff7b6b", 0.35));
  if (r.freckles) {
    row(ny, [2, 3, 8, 9], mix(skin, skinDeep, 0.7));
    if (r.freckles > 1) row(ny - 1, [1, 4, 7, 10], mix(skin, skinDeep, 0.6));
  }
  if (senior) {
    row(ny, [1, 10], skinDeep);
    row(2, [4, 5, 6, 7], skinLo);
  }

  // Facial hair (drawn before the mouth so the lips stay visible)
  const beard = mix(hair, hairLo, 0.25);
  if (facial === 1) {
    const st = mix(hair, skin, 0.62);
    for (let y = 9; y < 12; y++) span(y, 0, 11, st);
    row(8, [0, 11], st);
  }
  if (facial >= 3) {
    for (let y = ey - 1; y < 9; y++) row(y, [0, 11], beard);
    row(9, [0, 1, 2, 9, 10, 11], beard);
    span(10, 0, 11, beard);
    span(11, 0, 11, beard);
    if (facial === 4) {
      row(8, [0, 1, 10, 11], beard);
      row(9, [3, 8], beard);
    }
  }
  if (facial >= 2) span(9, 4, 7, beard);

  // Mouth
  const my = child ? 10 : 10;
  if (r.mouth === 0 || r.mouth === 2 || r.mouth === 3) {
    row(my - 1, [3, 8], lipLo);
    span(my, 4, 7, white);
    row(my, [3, 8], lipLo);
    span(my + 1, 4, 7, r.mouth === 3 ? lipLo : lip);
  } else if (r.mouth === 4) {
    span(my, 4, 7, lip);
    set(8, my - 1, lip);
  } else if (r.mouth === 5) {
    span(my, 4, 7, lipLo);
  } else {
    row(my - 1, [3, 8], lip);
    span(my, 4, 7, lip);
  }

  /* ---------- Hair on the face ---------- */
  const hairRows: Record<number, () => void> = {
    0: () => {
      span(0, 0, 11, hair);
      span(1, 0, 11, hair);
      row(2, [0, 1, 10, 11], hair);
      row(3, [0, 11], hair);
      row(4, [0, 11], hairLo);
    },
    1: () => {
      span(0, 0, 11, hair);
      span(1, 0, 11, hair);
      row(2, [0, 1, 2, 8, 9, 10, 11], hair);
      for (let y = 3; y < 12; y++) row(y, [0, 11], hair);
      row(3, [1, 10], hairLo);
    },
    2: () => {
      span(0, 0, 11, hair);
      span(1, 0, 11, hair);
      row(2, [0, 11], hair);
      row(3, [0, 11], hairLo);
    },
    3: () => {
      span(0, 0, 11, hair);
      span(1, 0, 11, hair);
      span(2, 0, 11, hair);
      row(3, [0, 1, 3, 5, 8, 10, 11], hair);
      row(4, [0, 11], hair);
    },
    4: () => {},
    5: () => {
      span(0, 0, 11, mix(hair, skin, 0.15));
      for (let x = 0; x < 12; x += 2) set(x, 1, mix(hair, skin, 0.45));
      row(2, [0, 11], mix(hair, skin, 0.4));
    },
    6: () => {
      span(0, 0, 11, hair);
      span(1, 0, 11, hair);
      span(2, 0, 11, hair);
      row(3, [0, 1, 9, 10, 11], hair);
      row(4, [0, 11], hair);
      row(5, [0, 11], hairLo);
    },
    7: () => {
      span(0, 0, 11, hair);
      span(1, 0, 11, hair);
      span(2, 0, 7, hair);
      row(3, [0, 1, 11], hair);
      row(4, [0, 11], hairLo);
    },
    8: () => {
      span(0, 0, 11, hair);
      span(1, 0, 11, hair);
      row(2, [0, 1, 10, 11], hair);
      row(3, [0, 11], hair);
    },
    9: () => {
      span(0, 0, 11, hair);
      span(1, 0, 11, hair);
      row(2, [0, 1, 2, 3, 8, 9, 10, 11], hair);
      for (let y = 3; y < 10; y++) row(y, [0, 11], hair);
      row(3, [1, 10], hair);
    },
    10: () => {
      for (let y = 0; y < 4; y++) span(y, 0, 11, hair);
      row(4, [0, 1, 10, 11], hair);
      row(5, [0, 11], hair);
    },
    11: () => {
      for (let y = 0; y < 4; y++) span(y, 0, 11, scarfC);
      for (let y = 4; y < 12; y++) row(y, [0, 1, 10, 11], scarfC);
      row(4, [2, 9], shade(scarfC, -0.15));
    },
  };
  if (!hatOn) (hairRows[r.style] ?? hairRows[0])();
  // Sheen on the hair
  if (!scarf && !hatOn && r.style !== 4 && r.style !== 5) {
    row(0, [2, 5, 9], hairHi);
    row(1, [3, 7], hairHi);
    if (r.style === 7) {
      row(0, [3], hairLo);
      row(1, [3], hairLo);
    }
    if (r.style === 3) {
      row(1, [1, 4, 8, 10], hairHi);
      row(2, [2, 6, 9], hairLo);
    }
  }
  // Hats on the face
  if (r.hat === 1 && !scarf) {
    for (let y = 0; y < 3; y++) span(y, 0, 11, hatC);
    span(3, 0, 11, shade(hatC, -0.22));
    row(1, [2, 5, 8], shade(hatC, 0.12));
  }
  if (r.hat === 2 && !scarf) {
    for (let y = 0; y < 3; y++) span(y, 0, 11, hatC);
    row(1, [5, 6], shade(hatC, 0.2));
    row(3, [0, 11], hair);
  }
  // Glasses
  if (r.glasses) {
    const fr = r.glasses === 3 ? "#17181f" : "#2a2b35";
    const lens = r.glasses === 3 ? "#1d2230" : null;
    for (const [a, b] of [
      [2, 4],
      [7, 9],
    ]) {
      span(ey - 1, r.glasses === 1 ? a : a - 1, r.glasses === 1 ? b : b + 1, fr);
      span(ey + 2, a, b, fr);
      set(a - 1, ey, fr);
      set(a - 1, ey + 1, fr);
      set(b + 1, ey, fr);
      set(b + 1, ey + 1, fr);
      if (lens) {
        span(ey, a, b, lens);
        span(ey + 1, a, b, lens);
        set(a, ey, "#5b6478");
      }
    }
  }

  /* ---------- Side of the head: hair, skin, ear ---------- */
  const sideRows = (y: number): string => {
    if (scarf) return scarfC;
    if (r.hat === 1 || r.hat === 2) return y < 4 ? hatC : y < 5 ? hair : skin;
    const longSide = r.style === 1 || r.style === 9 || r.style === 10;
    const hairTo = { 0: 4, 1: 12, 2: 3, 3: 5, 4: 0, 5: 2, 6: 5, 7: 4, 8: 4, 9: 10, 10: 7, 11: 12 }[r.style] ?? 4;
    if (longSide && y < hairTo) return hair;
    if (y < hairTo) return y === hairTo - 1 ? hairLo : hair;
    if (facial >= 3 && y >= ey - 1) return beard;
    if (facial === 1 && y >= 9) return mix(hair, skin, 0.62);
    return skin;
  };
  const side: ReactNode[] = [];
  for (let y = 0; y < 12; y++) {
    const y1 = HY + y * C;
    side.push(<path key={y} d={`M${HX + HS} ${y1} L${HX + HS + DX} ${y1 + DY} L${HX + HS + DX} ${y1 + DY + C + 0.25} L${HX + HS} ${y1 + C + 0.25} Z`} fill={sideRows(y)} />);
  }
  const earVisible = !scarf && !(r.style === 1 || r.style === 9 || r.style === 10);

  /* ---------- Body ---------- */
  const B = grid(14, 12, null);
  const bset = (x: number, y: number, col: string) => {
    if (x >= 0 && x < 14 && y >= 0 && y < 12) B[y][x] = col;
  };
  const bspan = (y: number, a: number, b: number, col: string) => {
    for (let x = a; x <= b; x++) bset(x, y, col);
  };
  const coat = r.topKind === 4 ? (luma(r.top) > 200 ? "#2c3442" : r.top) : r.top;
  const coatHi = shade(coat, 0.14);
  const coatLo = shade(coat, -0.24);
  for (let y = 0; y < 12; y++) bspan(y, 0, 13, coat);
  if (scarf) {
    for (let y = 0; y < 4; y++) bspan(y, 0, 13, scarfC);
    bspan(4, 1, 12, shade(scarfC, -0.15));
  } else if (r.topKind === 4) {
    // Jacket open over a blue collared shirt and a white tee
    const shirt = "#5b8fdc";
    const shirtHi = shade(shirt, 0.2);
    const tee = "#f1f1ef";
    for (let y = 0; y < 12; y++) {
      const a = y < 5 ? 4 : 5;
      const b = 13 - a;
      bspan(y, a, b, shirt);
      bset(a - 1, y, coatHi);
      bset(b + 1, y, coatHi);
      if (y >= 2) bspan(y, 6, 7, tee);
    }
    bspan(1, 6, 7, "#dcdcda");
    bset(4, 0, shirtHi);
    bset(9, 0, shirtHi);
    bset(5, 1, shirtHi);
    bset(8, 1, shirtHi);
    bset(5, 2, shirtHi);
    bset(8, 2, shirtHi);
    bset(1, 6, coatLo);
    bset(12, 6, coatLo);
  } else if (r.topKind === 1) {
    bspan(0, 3, 10, coatLo);
    bspan(1, 4, 9, coatLo);
    for (let y = 2; y < 6; y++) {
      bset(5, y, "#f1f1ef");
      bset(8, y, "#f1f1ef");
    }
    bspan(8, 3, 10, coatLo);
    bset(3, 9, coatLo);
    bset(10, 9, coatLo);
  } else if (r.topKind === 2) {
    bset(4, 0, coatHi);
    bset(5, 0, coatHi);
    bset(8, 0, coatHi);
    bset(9, 0, coatHi);
    bset(5, 1, coatHi);
    bset(8, 1, coatHi);
    for (let y = 1; y < 12; y++) bset(6, y, coatLo);
    for (const y of [3, 6, 9]) bset(7, y, "#f1f1ef");
  } else if (r.topKind === 3) {
    bspan(0, 4, 9, coatLo);
    bspan(1, 5, 8, coatLo);
    bspan(6, 0, 13, coatLo);
    bspan(10, 0, 13, coatLo);
  } else {
    bspan(0, 5, 8, coatLo);
  }
  const longFront = !scarf && (r.style === 1 || r.style === 9);

  const ring_ = ring ? <circle cx="100" cy="100" r="97" fill="none" stroke="#fff" strokeWidth="6" opacity="0.9" /> : null;
  const front = cells(F, HX, HY, C);
  const body = cells(B, BX, BY, BC);

  return (
    <svg viewBox="0 0 200 200" width={size} height={size} className={className} role="img" aria-label={title ?? "Avatar"} shapeRendering="crispEdges">
      <defs>
        <radialGradient id={`${id}halo`} cx="45%" cy="40%" r="60%">
          <stop offset="0" stopColor={shade(halo, 0.28)} />
          <stop offset="1" stopColor={halo} />
        </radialGradient>
        <linearGradient id={`${id}lit`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.16" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.16" />
        </linearGradient>
        <clipPath id={`${id}c`}>
          <circle cx="100" cy="100" r="100" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}c)`}>
        <rect width="200" height="200" fill={wash} />
        <circle cx="100" cy="104" r="80" fill={`url(#${id}halo)`} />
        {/* Soft ground shadow */}
        <ellipse cx="102" cy="120" rx="60" ry="8" fill="#000" opacity="0.12" />

        {/* Afro and ponytail sit behind the head */}
        {r.style === 10 && !hatOn ? <Box x={HX - 9} y={HY - 12} w={HS + 18} h={HS - 14} color={hairLo} dx={DX} dy={DY} /> : null}

        {/* Body: shoulders on top, the side in shade */}
        <path d={`M${BX} ${BY} L${BX + DX} ${BY + DY} L${BX + BW + DX} ${BY + DY} L${BX + BW} ${BY} Z`} fill={scarf ? shade(scarfC, 0.12) : shade(coat, 0.16)} />
        <path d={`M${BX + BW} ${BY} L${BX + BW + DX} ${BY + DY} L${BX + BW + DX} 210 L${BX + BW} 210 Z`} fill={scarf ? shade(scarfC, -0.26) : shade(coat, -0.3)} />
        {body}
        <rect x={BX} y={BY} width={BW} height={90} fill={`url(#${id}lit)`} />

        {/* Neck */}
        {!scarf ? (
          <g>
            <rect x={HX + C * 4} y={HY + HS - 2} width={C * 4} height={BY - (HY + HS) + 4} fill={skinLo} />
            <rect x={HX + C * 4} y={HY + HS - 2} width={C * 4} height={5} fill="#000" opacity="0.16" />
            <path d={`M${HX + C * 8} ${HY + HS} l5 -3 v${BY - (HY + HS)} l-5 3 Z`} fill={skinDeep} />
          </g>
        ) : null}

        {/* Head: top, side, then the pixel face */}
        <path
          d={`M${HX} ${HY} L${HX + DX} ${HY + DY} L${HX + HS + DX} ${HY + DY} L${HX + HS} ${HY} Z`}
          fill={scarf ? shade(scarfC, 0.14) : hatOn ? shade(hatC, 0.14) : r.style === 4 ? shade(skin, 0.1) : r.style === 5 ? mix(shade(hair, 0.1), skin, 0.3) : hairHi}
        />
        <g>{side}</g>
        <path d={`M${HX + HS} ${HY} L${HX + HS + DX} ${HY + DY} L${HX + HS + DX} ${HY + HS + DY} L${HX + HS} ${HY + HS} Z`} fill="#000" opacity="0.2" />
        {earVisible ? <path d={`M${HX + HS + 5} ${HY + 6 * C - 3} l6 -3.6 v12 l-6 3.6 Z`} fill={skinDeep} /> : null}
        {front}
        <rect x={HX} y={HY} width={HS} height={HS} fill={`url(#${id}lit)`} />
        <path d={`M${HX} ${HY + 0.6} H${HX + HS}`} stroke="#fff" strokeOpacity="0.28" strokeWidth="1.2" />

        {/* Extra hair volume: quiff, bun, ponytail, long front locks */}
        {r.style === 6 && !hatOn ? <Box x={HX + 6} y={HY - 9} w={HS - 18} h={9} color={hair} /> : null}
        {r.style === 2 && !hatOn ? <Box x={HX + HS / 2 - 8} y={HY - 20} w={18} h={14} color={hair} /> : null}
        {r.style === 8 && !hatOn ? <path d={`M${HX + HS + DX} ${HY + DY + 18} h8 v52 l-5 6 h-3 Z`} fill={hairLo} /> : null}
        {longFront ? (
          <g fill={hair}>
            <rect x={HX - 1} y={HY + HS} width={C * 2} height={r.style === 9 ? 6 : 34} />
            <rect x={HX + HS - C * 2 + 1} y={HY + HS} width={C * 2} height={r.style === 9 ? 6 : 34} />
          </g>
        ) : null}
        {/* Headwear extras */}
        {r.hat === 1 && !scarf ? <Box x={HX + HS / 2 - 6} y={HY - 12} w={14} h={10} color={shade(hatC, 0.1)} /> : null}
        {r.hat === 2 && !scarf ? <path d={`M${HX - 4} ${HY + 3 * C} H${HX + HS + 4} l-6 8 H${HX + 2} Z`} fill={shade(hatC, -0.25)} /> : null}
        {r.hat === 3 && !scarf ? (
          <g fill="#22232d">
            <path d={`M${HX + 2} ${HY + 2} L${HX + DX + 2} ${HY + DY + 2} L${HX + DX + 8} ${HY + DY + 2} L${HX + 8} ${HY + 2} Z`} />
            <rect x={HX - 5} y={HY + 5 * C} width={7} height={C * 3} />
            <path d={`M${HX + HS + 4} ${HY + 5 * C - 2} l8 -5 v${C * 3} l-8 5 Z`} />
          </g>
        ) : null}
        {r.hat === 4 && !scarf ? (
          <g fill="#f0c45a">
            <rect x={HX - 3} y={HY + 9 * C} width="4" height="4" />
            <rect x={HX + HS + 7} y={HY + 9 * C - 4} width="4" height="4" />
          </g>
        ) : null}
        {/* Edges */}
        <path d={`M${HX} ${HY} H${HX + HS} V${HY + HS} H${HX} Z M${HX} ${HY} L${HX + DX} ${HY + DY} H${HX + HS + DX} V${HY + HS + DY} L${HX + HS} ${HY + HS} M${HX + HS} ${HY} L${HX + HS + DX} ${HY + DY}`} fill="none" stroke="#000" strokeOpacity="0.16" strokeWidth="0.8" />
      </g>
      {ring_}
    </svg>
  );
}
