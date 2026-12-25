"use client";

import { useId, type ReactNode } from "react";

/**
 * Wisdawn Persona: the Wisdawn avatar as a soft 3D cartoon portrait, drawn by Wisdawn in code. Natural proportions
 * (a narrow oval face, almond eyes with brown irises and highlights, thick brows, a real nose and lips), studio
 * lighting from the upper left, short textured hair with a swept quiff, a boxed beard, and layered clothes (a dark
 * jacket with wide lapels over an open blue collared shirt and a white tee), on a muted backdrop with a pale halo.
 * Every option from the avatar editor still applies (skin, hair style and colour, eyes, brows, nose, mouth, facial
 * hair, glasses, headwear, clothes, age, face shape, freckles), so saved avatars keep their choices.
 * Soft shadows use blur filters only at larger sizes, so lists of small avatars stay fast.
 */
export type PersonaLook = {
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
function shade(h: string, t: number) {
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

/** Face outline from a few measurements, symmetric around x = 100. */
function facePath(hw: number, jw: number, chinY: number, chinW: number) {
  const L = (x: number) => 200 - x;
  const R = (x: number) => x;
  return [
    `M100 40`,
    `C${R(121)} 40 ${R(100 + hw - 1)} 53 ${R(100 + hw)} 74`,
    `C${R(100 + hw + 1)} 92 ${R(100 + hw - 3)} 107 ${R(100 + jw)} 119`,
    `C${R(100 + jw - 7)} 130 ${R(100 + chinW + 4)} ${chinY} 100 ${chinY}`,
    `C${L(100 + chinW + 4)} ${chinY} ${L(100 + jw - 7)} 130 ${L(100 + jw)} 119`,
    `C${L(100 + hw - 3)} 107 ${L(100 + hw + 1)} 92 ${L(100 + hw)} 74`,
    `C${L(100 + hw - 1)} 53 ${L(121)} 40 100 40 Z`,
  ].join(" ");
}
const FACES: [number, number, number, number][] = [
  [37, 27, 138, 9], // Oval
  [39, 31, 136, 13], // Round
  [37.5, 32, 137, 15], // Square
  [38, 24, 139, 6], // Heart
  [35, 26, 142, 9], // Long
];

const MIRROR = "matrix(-1 0 0 1 200 0)";

export function Persona({ r, size, ring, className, title }: { r: PersonaLook; size: number; ring?: boolean; className?: string; title?: string }) {
  const id = useId().replace(/:/g, "");
  const u = (k: string) => `url(#${id}${k})`;
  const hq = size >= 72;
  const soft = hq ? u("blur") : undefined;
  const softer = hq ? u("blur2") : undefined;

  const child = r.age === 0;
  const teen = r.age === 1;
  const senior = r.age === 3;
  const facial = child ? 0 : teen ? Math.min(r.facial, 1) : r.facial;
  const scarf = r.style === 11;
  const lashes = [1, 2, 8, 9, 11].includes(r.style);

  const skin = r.skin;
  const skinHi = shade(skin, 0.2);
  const skinLo = shade(skin, -0.17);
  const skinDeep = shade(skin, -0.32);
  const hair = r.hair;
  const hairHi = shade(hair, luma(hair) < 60 ? 0.3 : 0.22);
  const hairLo = shade(hair, -0.38);
  const lip = mix(shade(skin, -0.22), "#b5463a", 0.32);
  const lipLo = shade(lip, -0.3);

  // Backdrop: a muted, deeper wash with a pale halo of the chosen colour (as in the founder's reference).
  const darkBg = luma(r.bg) < 110;
  const halo = darkBg ? shade(r.bg, 0.5) : shade(r.bg, 0.22);
  const wash = darkBg ? r.bg : mix(mix(r.bg, "#2f6f7c", 0.5), shade(r.bg, -0.55), 0.35);

  const [hw, jw, chinY, chinW] = child ? FACES[1] : (FACES[r.face] ?? FACES[0]);
  const face = facePath(hw, jw, chinY, chinW);
  const ex = 18; // eye offset from centre
  const ey = child ? 80 : 77;
  const es = child ? 1.18 : 1;

  // Clothes colours
  const coat = r.topKind === 4 ? (luma(r.top) > 200 ? "#2c3442" : r.top) : r.top;
  const coatHi = shade(coat, 0.16);
  const coatLo = shade(coat, -0.3);
  const shirt = r.topKind === 4 ? "#5b8fdc" : r.top;
  const shirtLo = shade(shirt, -0.22);
  const shirtHi = shade(shirt, 0.18);

  return (
    <svg viewBox="0 0 200 200" width={size} height={size} className={className} role="img" aria-label={title ?? "Avatar"}>
      <defs>
        <radialGradient id={`${id}halo`} cx="45%" cy="40%" r="60%">
          <stop offset="0" stopColor={shade(halo, 0.25)} />
          <stop offset="1" stopColor={halo} />
        </radialGradient>
        <radialGradient id={`${id}wash`} cx="50%" cy="35%" r="75%">
          <stop offset="0" stopColor={shade(wash, 0.08)} />
          <stop offset="1" stopColor={shade(wash, -0.12)} />
        </radialGradient>
        <radialGradient id={`${id}sk`} cx="44%" cy="40%" r="62%">
          <stop offset="0" stopColor={mix(skinHi, "#ffb48a", 0.18)} />
          <stop offset="0.42" stopColor={mix(skin, "#e08a5c", 0.12)} />
          <stop offset="0.8" stopColor={skinLo} />
          <stop offset="1" stopColor={skinDeep} />
        </radialGradient>
        <linearGradient id={`${id}nk`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={skinDeep} />
          <stop offset="0.45" stopColor={skinLo} />
          <stop offset="1" stopColor={skin} />
        </linearGradient>
        <linearGradient id={`${id}nks`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0.18" />
          <stop offset="0.35" stopColor="#000" stopOpacity="0" />
          <stop offset="0.7" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.22" />
        </linearGradient>
        <radialGradient id={`${id}ear`} cx="40%" cy="40%" r="70%">
          <stop offset="0" stopColor={skin} />
          <stop offset="1" stopColor={skinLo} />
        </radialGradient>
        <radialGradient id={`${id}tip`} cx="40%" cy="35%" r="65%">
          <stop offset="0" stopColor={shade(skin, 0.3)} />
          <stop offset="0.45" stopColor={shade(skin, 0.06)} />
          <stop offset="0.85" stopColor={skin} stopOpacity="0.85" />
          <stop offset="1" stopColor={skinLo} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}ala`} cx="45%" cy="40%" r="60%">
          <stop offset="0" stopColor={shade(skin, 0.08)} />
          <stop offset="0.8" stopColor={skin} />
          <stop offset="1" stopColor={skinLo} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}alaR`} cx="45%" cy="40%" r="60%">
          <stop offset="0" stopColor={skin} />
          <stop offset="0.8" stopColor={skinLo} />
          <stop offset="1" stopColor={skinDeep} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}hr`} x1="0.15" y1="0" x2="0.85" y2="1">
          <stop offset="0" stopColor={hairHi} />
          <stop offset="0.4" stopColor={hair} />
          <stop offset="1" stopColor={hairLo} />
        </linearGradient>
        <linearGradient id={`${id}bd`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={shade(hair, 0.14)} />
          <stop offset="0.6" stopColor={hair} />
          <stop offset="1" stopColor={shade(hair, -0.25)} />
        </linearGradient>
        <radialGradient id={`${id}ir`} cx="50%" cy="55%" r="55%">
          <stop offset="0" stopColor={shade(r.iris, 0.4)} />
          <stop offset="0.55" stopColor={r.iris} />
          <stop offset="1" stopColor={shade(r.iris, -0.55)} />
        </radialGradient>
        <linearGradient id={`${id}scl`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d8c8c0" />
          <stop offset="0.45" stopColor="#f8f4f1" />
          <stop offset="1" stopColor="#efe8e4" />
        </linearGradient>
        <linearGradient id={`${id}ct`} x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0" stopColor={coatHi} />
          <stop offset="0.55" stopColor={coat} />
          <stop offset="1" stopColor={coatLo} />
        </linearGradient>
        <linearGradient id={`${id}lp`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={shade(coat, 0.1)} />
          <stop offset="1" stopColor={shade(coat, -0.18)} />
        </linearGradient>
        <linearGradient id={`${id}sh`} x1="0" y1="0" x2="0.5" y2="1">
          <stop offset="0" stopColor={shirtHi} />
          <stop offset="1" stopColor={shirtLo} />
        </linearGradient>
        <linearGradient id={`${id}tee`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d9dadb" />
          <stop offset="0.3" stopColor="#f4f4f2" />
          <stop offset="1" stopColor="#e6e7e8" />
        </linearGradient>
        <linearGradient id={`${id}lipU`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={lip} />
          <stop offset="1" stopColor={lipLo} />
        </linearGradient>
        <linearGradient id={`${id}lipL`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={shade(lip, 0.08)} />
          <stop offset="1" stopColor={lip} />
        </linearGradient>
        <pattern id={`${id}stub`} width="2.4" height="2.4" patternUnits="userSpaceOnUse">
          <circle cx="1.2" cy="1.2" r="0.5" fill={hairLo} />
        </pattern>
        <pattern id={`${id}tex`} width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(20)">
          <path d="M0 1.5 h3" stroke={hairLo} strokeWidth="0.5" opacity="0.5" />
        </pattern>
        <clipPath id={`${id}fc`}>
          <path d={face} transform="translate(100 90) scale(1.028 1.024) translate(-100 -90)" />
        </clipPath>
        <clipPath id={`${id}c`}>
          <circle cx="100" cy="100" r="100" />
        </clipPath>
        {hq ? (
          <>
            <filter id={`${id}blur`} x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="1.6" />
            </filter>
            <filter id={`${id}blur2`} x="-10%" y="-10%" width="120%" height="120%">
              <feGaussianBlur stdDeviation="0.35" />
            </filter>
          </>
        ) : null}
      </defs>

      <g clipPath={u("c")}>
        <rect width="200" height="200" fill={u("wash")} />
        <circle cx="100" cy="107" r="80" fill={u("halo")} />

        {/* Hair and headscarf behind the head */}
        {scarf ? <path d="M54 92 C52 50 76 30 100 30 C124 30 148 50 146 92 C148 126 156 150 170 176 L30 176 C44 150 52 126 54 92 Z" fill={shade(r.top, -0.12)} /> : <BackHair style={r.style} fill={u("hr")} />}

        {/* Clothes */}
        <Clothes kind={r.topKind} u={u} coatLo={coatLo} shirtLo={shirtLo} child={child} scarf={scarf} scarfColor={r.top} />

        {/* Neck, with the shadow the jaw casts */}
        {!scarf ? (
          <g>
            <path d="M82 110 L81 166 C92 171 108 171 119 166 L118 110 Z" fill={u("nk")} />
            <path d="M82 110 L81 166 C92 171 108 171 119 166 L118 110 Z" fill={u("nks")} />
            {!child ? <path d="M92 150 C96 154 104 154 108 150" stroke={skinLo} strokeWidth="1.2" fill="none" opacity="0.35" /> : null}
          </g>
        ) : null}

        <g transform="translate(100 96) scale(1.02) translate(-100 -96)">
        {/* Ears */}
        {!scarf ? (
          <g>
            {[0, 1].map((m) => (
              <g key={m} transform={m ? MIRROR : undefined}>
                <ellipse cx={100 - hw - 1} cy={88} rx="6.5" ry="11" fill={u("ear")} />
                <path d={`M${100 - hw - 3.5} 81 C${100 - hw - 6} 86 ${100 - hw - 5} 93 ${100 - hw - 2} 96`} stroke={skinDeep} strokeWidth="1.5" fill="none" opacity="0.55" />
                <path d={`M${100 - hw + 1} 84 C${100 - hw - 2} 87 ${100 - hw - 2} 91 ${100 - hw} 94`} stroke={skinDeep} strokeWidth="1" fill="none" opacity="0.35" />
              </g>
            ))}
          </g>
        ) : null}

        {/* Cranium (shows on short and bald styles) and face */}
        <ellipse cx="100" cy="64" rx={hw - 0.5} ry="28" fill={u("sk")} />
        <path d={face} fill={u("sk")} />
        {scarf ? <path d="M58 90 C56 56 76 38 100 38 C124 38 144 56 142 90 C140 66 124 52 100 52 C76 52 60 66 58 90 Z" fill={shade(r.top, -0.12)} /> : null}

        {/* Lighting: forehead and cheek light, temple and jaw shade */}
        <g filter={soft}>
          <ellipse cx="96" cy="56" rx="18" ry="7" fill="#fff" opacity={hq ? 0.16 : 0.08} />
          <ellipse cx={100 - ex - 2} cy={ey + 15} rx="10" ry="6" fill="#fff" opacity={hq ? 0.12 : 0.06} />
          <ellipse cx={100 + ex + 2} cy={ey + 15} rx="9" ry="6" fill="#fff" opacity={hq ? 0.08 : 0.04} />
          <ellipse cx={100 - ex - 1} cy={ey + 17} rx="8" ry="4.5" fill="#e8705a" opacity={child ? 0.22 : 0.1} />
          <ellipse cx={100 + ex + 1} cy={ey + 17} rx="8" ry="4.5" fill="#e8705a" opacity={child ? 0.22 : 0.1} />
          <path d={`M${100 - hw + 6} 92 C${100 - hw + 12} 102 ${100 - jw + 8} 110 ${100 - jw + 14} 114`} stroke={skinDeep} strokeWidth="6" fill="none" opacity="0.14" />
          <path d={`M${100 + hw - 6} 92 C${100 + hw - 12} 102 ${100 + jw - 8} 110 ${100 + jw - 14} 114`} stroke={skinDeep} strokeWidth="6" fill="none" opacity="0.2" />
          <ellipse cx="100" cy="130" rx="16" ry="5" fill="#fff" opacity="0.08" />
          <path d={`M${200 - (100 + hw)} 76 C${200 - (100 + hw) + 4} 90 ${200 - (100 + jw) + 2} 110 ${200 - (100 + jw) + 6} 118`} stroke={skinDeep} strokeWidth="5" fill="none" opacity="0.18" />
          <path d={`M${100 + hw} 76 C${100 + hw - 4} 90 ${100 + jw - 2} 110 ${100 + jw - 6} 118`} stroke={skinDeep} strokeWidth="6" fill="none" opacity="0.26" />
        </g>
        {r.freckles ? (
          <g fill={skinDeep} opacity="0.55">
            {[[86, 92], [90, 95], [94, 92], [106, 92], [110, 95], [114, 92], ...(r.freckles > 1 ? [[97, 88], [103, 88], [82, 96], [118, 96], [88, 89], [112, 89]] : [])].map(([x, y]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r="0.8" />
            ))}
          </g>
        ) : null}

        {/* Eyes: socket shade, almond whites, brown irises with highlights, lids */}
        <g>
          {[0, 1].map((m) => (
            <g key={m} transform={m ? MIRROR : undefined}>
              <ellipse cx={100 - ex} cy={ey - 4} rx={13 * es} ry={7} fill={skinDeep} opacity="0.16" filter={soft} />
              <Eye clip={`${id}e${m}`} cx={100 - ex} cy={ey} s={es} u={u} skinLo={skinLo} lashes={lashes} />
            </g>
          ))}
          {/* Highlights stay on the same side in both eyes (light from the upper left) */}
          {[100 - ex, 100 + ex].map((cx) => (
            <g key={cx} fill="#fff">
              <circle cx={cx + 2.4 * es} cy={ey - 2.2 * es} r={1.7 * es} />
              <circle cx={cx - 1.6 * es} cy={ey + 2 * es} r={0.7 * es} opacity="0.8" />
            </g>
          ))}
        </g>
        {senior ? (
          <g stroke={skinDeep} strokeWidth="0.9" fill="none" opacity="0.5">
            <path d={`M${100 - ex - 15} ${ey} l-4 -2 M${100 - ex - 15} ${ey + 3} l-4 1`} />
            <path d={`M${100 + ex + 15} ${ey} l4 -2 M${100 + ex + 15} ${ey + 3} l4 1`} />
            <path d="M86 50 C94 48 106 48 114 50 M88 55 C95 53.5 105 53.5 112 55" />
          </g>
        ) : null}

        {/* Brows */}
        <g fill={shade(hair, -0.15)} filter={softer}>
          {[0, 1].map((m) => (
            <path key={m} transform={m ? MIRROR : undefined} d={browPath(r.brows, ey)} />
          ))}
        </g>

        {/* Nose */}
        <Nose kind={r.nose} child={child} skin={skin} skinLo={skinLo} skinDeep={skinDeep} skinHi={skinHi} soft={soft} u={u} />

        {/* Mouth */}
        <g transform="translate(100 111) scale(1.12 1) translate(-100 -111)">
          <Mouth kind={r.mouth} u={u} lipLo={lipLo} skinLo={skinLo} />
        </g>

        {/* Facial hair */}
        {facial === 1 ? <path d={beardPath(3)} fill={u("stub")} opacity="0.7" clipPath={u("fc")} /> : null}
        {facial >= 3 ? (
          <g filter={softer} clipPath={u("fc")}>
            <path d={beardPath(facial)} fill={u("bd")} />
            <path d={beardPath(facial)} fill={u("tex")} />
            <path d="M100 118 C97 120 97 124 100 126 C103 124 103 120 100 118 Z" fill={hairLo} opacity="0.25" />
          </g>
        ) : null}
        {facial >= 2 ? (
          <g filter={softer}>
            <path d="M83.4 110.4 C86.4 104.8 93.4 102.4 100 104.2 C106.6 102.4 113.6 104.8 116.6 110.4 C112.4 108.4 106.4 107.6 100 108.2 C93.6 107.6 87.6 108.4 83.4 110.4 Z" fill={u("bd")} />
            {facial >= 3 ? <path d="M83.4 110.4 L82.6 114.6 L85.4 114 Z M116.6 110.4 L117.4 114.6 L114.6 114 Z" fill={u("bd")} /> : null}
          </g>
        ) : null}

        {/* Hair on top */}
        {!scarf ? <FrontHair style={r.style} u={u} hair={hair} hi={hairHi} lo={hairLo} skinDeep={skinDeep} soft={soft} hw={hw} /> : null}

        {/* Long front locks fall over the shoulders */}
        {!scarf && (r.style === 1 || r.style === 9) ? <FrontLocks style={r.style} fill={u("hr")} lo={hairLo} /> : null}

        {r.glasses ? <Glasses kind={r.glasses} ey={ey} ex={ex} /> : null}
        {r.hat && !scarf ? <Hat kind={r.hat} color={r.top} ey={ey} hw={hw} /> : null}
        </g>
      </g>
      {ring ? <circle cx="100" cy="100" r="97" fill="none" stroke="#fff" strokeWidth="6" opacity="0.9" /> : null}
    </svg>
  );
}

function Eye({ clip, cx, cy, s, u, skinLo, lashes }: { clip: string; cx: number; cy: number; s: number; u: (k: string) => string; skinLo: string; lashes: boolean }) {
  const w = 10.4 * s;
  const up = 6 * s;
  const dn = 5 * s;
  const white = `M${cx - w} ${cy + 0.4} C${cx - w * 0.6} ${cy - up} ${cx + w * 0.5} ${cy - up} ${cx + w} ${cy - 0.6} C${cx + w * 0.55} ${cy + dn} ${cx - w * 0.6} ${cy + dn} ${cx - w} ${cy + 0.4} Z`;
  return (
    <g>
      <defs>
        <clipPath id={clip}>
          <path d={white} />
        </clipPath>
      </defs>
      <path d={white} fill={u("scl")} />
      <g clipPath={`url(#${clip})`}>
        <circle cx={cx + 0.4} cy={cy + 0.4} r={5.5 * s} fill={u("ir")} />
        <circle cx={cx + 0.4} cy={cy + 0.4} r={5.5 * s} fill="none" stroke="#1d0f08" strokeOpacity="0.6" strokeWidth={0.7 * s} />
        <circle cx={cx + 0.4} cy={cy + 0.4} r={2.5 * s} fill="#140a05" />
        {/* The upper lid's shadow across the top of the eye */}
        <path d={`M${cx - w} ${cy - up} H${cx + w} V${cy - up * 0.42} C${cx + w * 0.4} ${cy - up * 0.62} ${cx - w * 0.4} ${cy - up * 0.62} ${cx - w} ${cy - up * 0.42} Z`} fill="#000" opacity="0.18" />
      </g>
      {/* Upper lid line and crease */}
      <path d={`M${cx - w - 0.6} ${cy + 0.6} C${cx - w * 0.6} ${cy - up - 0.4} ${cx + w * 0.5} ${cy - up - 0.4} ${cx + w + 0.6} ${cy - 0.8}`} stroke="#24150e" strokeWidth={lashes ? 2.3 : 1.7} fill="none" strokeLinecap="round" />
      {lashes ? <path d={`M${cx + w + 0.2} ${cy - 1} l2.6 -2.2 M${cx + w - 2.4} ${cy - 3.4} l2 -2.6`} stroke="#24150e" strokeWidth="1.3" strokeLinecap="round" /> : null}
      <path d={`M${cx - w * 0.75} ${cy - up - 2.6} C${cx - w * 0.3} ${cy - up - 5} ${cx + w * 0.4} ${cy - up - 5} ${cx + w * 0.85} ${cy - up - 2.2}`} stroke={skinLo} strokeWidth="1.1" fill="none" opacity="0.8" strokeLinecap="round" />
      <path d={`M${cx - w * 0.8} ${cy + 2.2} C${cx - w * 0.3} ${cy + dn + 1.6} ${cx + w * 0.4} ${cy + dn + 1.4} ${cx + w * 0.8} ${cy + 1.6}`} stroke={skinLo} strokeWidth="0.9" fill="none" opacity="0.75" strokeLinecap="round" />
    </g>
  );
}

/** Left brow (the right one is mirrored): thick and nearly level, with a gentle arch, tapering at the outer end. */
function browPath(kind: number, ey: number) {
  const y = ey - 16;
  const a = kind === 1 ? 2 : 0;
  const d = kind === 2 ? 1 : kind === 3 ? -2.2 : 0;
  return `M96.4 ${y + 0.2} C91 ${y - 1.2 - a * 0.5} 85 ${y - 1.8 - a} 79.5 ${y - 1.6 - a} C75 ${y - 1.4 - a} 71 ${y + 0.2} 67.4 ${y + 3.4} C71.4 ${y + 2.6 - a * 0.5} 75.2 ${y + 3.2 - a + d * 0.7} 79.5 ${y + 3.6 - a + d} C85 ${y + 4 - a + d} 91 ${y + 4.6 + d} 96.4 ${y + 5.2 + d} Z`;
}

function Nose({ kind, child, skin, skinLo, skinDeep, skinHi, soft, u }: { kind: number; child: boolean; skin: string; skinLo: string; skinDeep: string; skinHi: string; soft?: string; u: (k: string) => string }) {
  // 0 Soft, 1 Button, 2 Straight, 3 Wide, 4 Small, 5 Pointed. Modelled as a 3D form lit from the upper left.
  const w = child ? 0.82 : [1, 0.9, 0.96, 1.18, 0.86, 0.94][kind] ?? 1;
  const tip = child ? 94 : kind === 2 || kind === 5 ? 97 : 96;
  const len = tip - 76;
  void skin;
  return (
    <g>
      {/* Bridge: shadowed right side, light down the left of centre */}
      <path d={`M103 ${tip - len} C104 ${tip - len * 0.6} 106 ${tip - 9} 109 ${tip - 1} C106.4 ${tip - 4} 104 ${tip - 5} 102 ${tip - 5.4} Z`} fill={skinDeep} opacity="0.5" filter={soft} />
      <path d={`M97.4 ${tip - len} C96.6 ${tip - len * 0.6} 95.4 ${tip - 9} 93.6 ${tip - 2} C95 ${tip - 3.6} 96.4 ${tip - 4.4} 97.8 ${tip - 5} Z`} fill={skinLo} opacity="0.32" filter={soft} />
      <path d={`M99.2 ${tip - len + 2} C98.8 ${tip - len * 0.55} 98.6 ${tip - 9} 98.8 ${tip - 4.4}`} stroke={skinHi} strokeWidth="3.4" fill="none" opacity="0.6" strokeLinecap="round" filter={soft} />
      {/* Nostril wings */}
      <ellipse cx={100 - 8.4 * w} cy={tip + 0.6} rx={3.8 * w} ry="3.4" fill={u("ala")} />
      <ellipse cx={100 + 8.4 * w} cy={tip + 0.6} rx={3.8 * w} ry="3.4" fill={u("alaR")} />
      <path d={`M${100 - 11.6 * w} ${tip + 2.6} C${100 - 12.4 * w} ${tip - 1} ${100 - 10 * w} ${tip - 3.4} ${100 - 7 * w} ${tip - 2.6}`} stroke={skinDeep} strokeWidth="1" fill="none" opacity="0.6" strokeLinecap="round" />
      <path d={`M${100 + 11.6 * w} ${tip + 2.6} C${100 + 12.4 * w} ${tip - 1} ${100 + 10 * w} ${tip - 3.4} ${100 + 7 * w} ${tip - 2.6}`} stroke={skinDeep} strokeWidth="1.1" fill="none" opacity="0.7" strokeLinecap="round" />
      {/* Rounded tip with a soft highlight */}
      <ellipse cx="100" cy={tip - 0.6} rx={6.6 * w} ry={kind === 5 ? 4.8 : 5.4} fill={u("tip")} />
      {/* Nostrils and the shadow under the nose */}
      <ellipse cx={100 - 4.6 * w} cy={tip + 3.6} rx={2.4 * w} ry="1.2" fill="#3e1d14" opacity="0.6" filter={soft ? undefined : undefined} />
      <ellipse cx={100 + 4.6 * w} cy={tip + 3.6} rx={2.4 * w} ry="1.2" fill="#3e1d14" opacity="0.65" />
      <path d={`M${100 - 2.2 * w} ${tip + 3.8} Q100 ${tip + 5} ${100 + 2.2 * w} ${tip + 3.8}`} stroke={skinLo} strokeWidth="1" fill="none" opacity="0.6" />
      <ellipse cx="100.6" cy={tip + 6} rx={9.6 * w} ry="2.2" fill={skinDeep} opacity="0.42" filter={soft} />
      {/* Philtrum */}
      <path d={`M98 ${tip + 6.4} L97.6 ${tip + 11.4} M102 ${tip + 6.4} L102.4 ${tip + 11.4}`} stroke={skinLo} strokeWidth="1.1" opacity="0.4" filter={soft} />
    </g>
  );
}

function Mouth({ kind, u, lipLo, skinLo }: { kind: number; u: (k: string) => string; lipLo: string; skinLo: string }) {
  // 0 Big smile, 1 Smile, 2 Grin, 3 Laugh, 4 Smirk, 5 Calm, 6 Soft smile
  const y = 111;
  if (kind === 0 || kind === 2 || kind === 3) {
    const open = kind === 3 ? 9 : kind === 0 ? 7 : 5;
    return (
      <g>
        <path d={`M87 ${y - 1} C93 ${y + 0.2} 107 ${y + 0.2} 113 ${y - 1} C110 ${y + open} 90 ${y + open} 87 ${y - 1} Z`} fill="#4a1d18" />
        <path d={`M88.4 ${y - 0.4} C94 ${y + 0.8} 106 ${y + 0.8} 111.6 ${y - 0.4} L110.6 ${y + 2.4} C104 ${y + 3.6} 96 ${y + 3.6} 89.4 ${y + 2.4} Z`} fill="#fbfaf7" />
        <path d={`M87 ${y - 1} C91 ${y - 3} 96 ${y - 3.2} 100 ${y - 2.4} C104 ${y - 3.2} 109 ${y - 3} 113 ${y - 1}`} stroke={lipLo} strokeWidth="1.6" fill="none" strokeLinecap="round" />
        <path d={`M90 ${y + open - 1.4} C96 ${y + open + 1.6} 104 ${y + open + 1.6} 110 ${y + open - 1.4}`} stroke={u("lipL")} strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <path d={`M85.6 ${y - 2.6} q-1.6 1.4 -0.6 3.4 M114.4 ${y - 2.6} q1.6 1.4 0.6 3.4`} stroke={skinLo} strokeWidth="1" fill="none" opacity="0.7" />
      </g>
    );
  }
  const lift = kind === 4 ? 1 : kind === 5 ? 0 : kind === 1 ? 1.6 : 1;
  const right = kind === 4 ? 2.2 : lift;
  return (
    <g>
      {/* Upper lip with its cupid's bow, then the fuller lower lip */}
      <path d={`M87.6 ${y - lift} C91.6 ${y - 2} 96 ${y - 2.8} 100 ${y - 1.8} C104 ${y - 2.8} 108.4 ${y - 2} 112.4 ${y - right} C108 ${y + 0.4} 104 ${y + 0.6} 100 ${y + 0.6} C96 ${y + 0.6} 92 ${y + 0.4} 87.6 ${y - lift} Z`} fill={u("lipU")} />
      <path d={`M89 ${y - lift + 0.6} C93 ${y + 0.8} 107 ${y + 0.8} 111 ${y - right + 0.6} C108 ${y + 5.2} 92 ${y + 5.2} 89 ${y - lift + 0.6} Z`} fill={u("lipL")} />
      <ellipse cx="99" cy={y + 2.6} rx="4.6" ry="1.1" fill="#fff" opacity="0.22" />
      <path d={`M87.6 ${y - lift} C93 ${y + 0.9} 107 ${y + 0.9} 112.4 ${y - right}`} stroke={lipLo} strokeWidth="1" fill="none" strokeLinecap="round" />
      <path d={`M86.4 ${y - lift - 1.2} q-0.8 1.2 0 2.4 M113.6 ${y - right - 1.2} q0.8 1.2 0 2.4`} stroke={skinLo} strokeWidth="0.9" fill="none" opacity="0.6" />
      <path d={`M93 ${y + 6.6} C97 ${y + 7.6} 103 ${y + 7.6} 107 ${y + 6.6}`} stroke={skinLo} strokeWidth="1.2" fill="none" opacity="0.45" />
    </g>
  );
}

/** Short boxed beard (3) like the reference, or a fuller beard (4); also the area stubble (1) fills. */
function beardPath(kind: number) {
  if (kind === 4)
    return "M62 76 C60 98 64 118 74 130 C82 141 92 147 100 147 C108 147 118 141 126 130 C136 118 140 98 138 76 L135 80 C134 92 130 100 123 104 C118 106 115 108 113 111 C110 116 106 118 100 118 C94 118 90 116 87 111 C85 108 82 106 77 104 C70 100 66 92 65 80 Z";
  return "M62.8 80 C62.4 92 64 104 68 113 C72 122 79 129.4 87 133.6 C91 135.8 95.6 137 100 137 C104.4 137 109 135.8 113 133.6 C121 129.4 128 122 132 113 C136 104 137.6 92 137.2 80 L134.8 80.6 C134.2 90 132.6 98 128 104 C124.4 108 120 110.6 116 112.4 C112 117.2 106.6 119.4 100 119.4 C93.4 119.4 88 117.2 84 112.4 C80 110.6 75.6 108 72 104 C67.4 98 65.8 90 65.2 80.6 Z";
}

function Clothes({ kind, u, coatLo, shirtLo, child, scarf, scarfColor }: { kind: number; u: (k: string) => string; coatLo: string; shirtLo: string; child: boolean; scarf: boolean; scarfColor: string }) {
  const body = "M-2 202 L-2 176 C8 160 28 150 50 145 C62 142 72 137 80 130 L120 130 C128 137 138 142 150 145 C172 150 192 160 202 176 L202 202 Z";
  const shoulders = (
    <g>
      <ellipse cx="40" cy="160" rx="34" ry="9" fill="#fff" opacity="0.07" />
      <ellipse cx="162" cy="162" rx="30" ry="8" fill="#000" opacity="0.08" />
    </g>
  );
  if (scarf)
    return (
      <g>
        <path d={body} fill={shade(scarfColor, -0.28)} />
        <path d="M58 146 C72 170 128 170 142 146 C152 154 158 164 162 178 C132 196 68 196 38 178 C42 164 48 154 58 146 Z" fill={shade(scarfColor, -0.12)} />
      </g>
    );
  if (kind === 4)
    return (
      <g>
        <path d={body} fill={u("ct")} />
        {shoulders}
        {/* The shirt and the tee in the opening */}
        <path d="M80 130 L68 152 L80 202 L120 202 L132 152 L120 130 Z" fill={u("sh")} />
        <path d="M86 202 L87 165 C94 169.6 106 169.6 113 165 L114 202 Z" fill={u("tee")} />
        <path d="M87 165 C94 170.4 106 170.4 113 165" stroke="#cfd0d2" strokeWidth="2" fill="none" />
        <path d="M100 172 V202" stroke="#000" strokeOpacity="0.05" strokeWidth="6" />
        {/* Shirt collar: band behind the neck and two spread points */}
        <path d="M81 124 C88 130 112 130 119 124 L120 131 C112 137 88 137 80 131 Z" fill={shirtLo} />
        {[0, 1].map((m) => (
          <g key={m} transform={m ? MIRROR : undefined}>
            <path d="M81 121 C78 132 72 146 66 160 L75 168 L91 172 C89 160 87 146 85 132 Z" fill={u("sh")} />
            <path d="M81 121 C78 132 72 146 66 160" stroke="#fff" strokeOpacity="0.3" strokeWidth="1.1" fill="none" />
            <path d="M85 132 C87 146 89 160 91 172" stroke={shade(shirtLo, -0.25)} strokeOpacity="0.55" strokeWidth="1" fill="none" />
            <path d="M75 168 L91 172" stroke="#000" strokeOpacity="0.15" strokeWidth="1.2" />
          </g>
        ))}
        {/* Jacket collar standing at the neck, then wide lapels */}
        {[0, 1].map((m) => (
          <g key={`l${m}`} transform={m ? MIRROR : undefined}>
            <path d="M77 124 C72 130 66 138 62 148 L69 152 C72 144 76 137 81 131 Z" fill={u("lp")} />
            <path d="M62 148 C60 154 58 160 57 166 L66 172 L64 176 L82 202 L94 202 C88 186 82 170 78 156 C76 150 74 146 69 152 Z" fill={u("lp")} />
            <path d="M57 166 L66 172 L64 176 L82 202" stroke="#fff" strokeOpacity="0.12" strokeWidth="1.2" fill="none" />
            <path d="M69 152 C74 146 76 150 78 156 C82 170 88 186 94 202" stroke={coatLo} strokeWidth="1.4" fill="none" />
          </g>
        ))}
      </g>
    );
  if (kind === 1)
    return (
      <g>
        <path d={body} fill={u("ct")} />
        {shoulders}
        <path d="M62 140 C66 126 134 126 138 140 C132 152 120 156 100 156 C80 156 68 152 62 140 Z" fill={coatLo} />
        <path d="M74 140 C80 148 120 148 126 140" stroke={shade(coatLo, -0.25)} strokeWidth="2" fill="none" />
        <path d="M92 152 C91 162 90 172 91 182 M108 152 C109 162 110 172 109 182" stroke="#f4f4f2" strokeWidth="2" strokeLinecap="round" fill="none" />
        <circle cx="91" cy="184" r="2" fill="#d9dadb" />
        <circle cx="109" cy="184" r="2" fill="#d9dadb" />
      </g>
    );
  if (kind === 2)
    return (
      <g>
        <path d={body} fill={u("ct")} />
        {shoulders}
        <path d="M86 202 L87 160 C94 166 106 166 113 160 L114 202 Z" fill={u("tee")} opacity={child ? 0 : 1} />
        {[0, 1].map((m) => (
          <g key={m} transform={m ? MIRROR : undefined}>
            <path d="M80 128 C78 136 75 146 72 156 L82 164 L94 170 C90 156 86 144 84 132 Z" fill={u("ct")} />
            <path d="M80 128 C78 136 75 146 72 156 L82 164 L94 170" stroke="#fff" strokeOpacity="0.2" strokeWidth="1" fill="none" />
          </g>
        ))}
        <path d="M100 170 V202" stroke={coatLo} strokeWidth="1.2" opacity="0.6" />
        {[178, 190].map((y) => (
          <circle key={y} cx="103" cy={y} r="1.4" fill="#f4f4f2" />
        ))}
      </g>
    );
  if (kind === 3)
    return (
      <g>
        <path d={body} fill={u("ct")} />
        {shoulders}
        <path d="M80 130 C88 142 112 142 120 130 L124 134 C114 148 86 148 76 134 Z" fill={coatLo} />
        <path d="M78 134 C88 146 112 146 122 134" stroke="#fff" strokeOpacity="0.12" strokeWidth="1" fill="none" />
        <path d="M20 190 C70 182 130 182 180 190" stroke="#000" strokeOpacity="0.08" strokeWidth="3" fill="none" />
      </g>
    );
  return (
    <g>
      <path d={body} fill={u("ct")} />
      {shoulders}
      <path d="M80 130 C88 140 112 140 120 130 L122 133 C114 146 86 146 78 133 Z" fill={coatLo} />
    </g>
  );
}

function BackHair({ style, fill }: { style: number; fill: string }) {
  if (style === 10) return <ellipse cx="100" cy="72" rx="62" ry="56" fill={fill} />;
  if (style === 9) return <path d="M56 84 C54 50 76 30 100 30 C124 30 146 50 144 84 C146 104 146 120 140 130 L60 130 C54 120 54 104 56 84 Z" fill={fill} />;
  if (style === 8) return <path d="M134 56 C158 66 162 104 152 140 C146 156 140 164 136 168 C138 140 138 108 130 80 Z" fill={fill} />;
  if (style === 1) return <path d="M58 80 C56 48 76 28 100 28 C124 28 144 48 142 80 C144 112 148 142 156 176 L44 176 C52 142 56 112 58 80 Z" fill={fill} />;
  return null;
}

function FrontLocks({ style, fill, lo }: { style: number; fill: string; lo: string }) {
  const bottom = style === 9 ? 130 : 172;
  return (
    <g>
      {[0, 1].map((m) => (
        <g key={m} transform={m ? MIRROR : undefined}>
          <path d={`M63 68 C55 94 54 ${bottom - 34} 62 ${bottom} C66 ${bottom + 1} 70 ${bottom - 1} 73 ${bottom - 4} C66 ${bottom - 34} 65 98 69 76 Z`} fill={fill} />
          <path d={`M63 82 C60 100 60 ${bottom - 26} 63 ${bottom - 4}`} stroke={lo} strokeWidth="1" fill="none" opacity="0.4" />
        </g>
      ))}
    </g>
  );
}

function FrontHair({ style, u, hair, hi, lo, skinDeep, soft, hw }: { style: number; u: (k: string) => string; hair: string; hi: string; lo: string; skinDeep: string; soft?: string; hw: number }) {
  const fill = u("hr");
  const L = 100 - hw;
  const R = 100 + hw;
  // 0 Short, 1 Long, 2 Bun, 3 Curly, 4 Bald, 5 Buzz, 6 Quiff, 7 Side part, 8 Ponytail, 9 Bob, 10 Afro, 11 Headscarf
  if (style === 4) return <ellipse cx="90" cy="46" rx="14" ry="5" fill="#fff" opacity="0.2" />;
  if (style === 5)
    return (
      <g>
        <path d={`M${L + 1} 80 C${L - 2} 58 ${L + 12} 36 100 36 C${R - 12} 36 ${R + 2} 58 ${R - 1} 80 C${R - 3} 66 ${R - 8} 56 ${R - 14} 52 C112 49 88 49 ${L + 14} 52 C${L + 8} 56 ${L + 3} 66 ${L + 1} 80 Z`} fill={hair} opacity="0.88" />
        <path d={`M${L + 1} 80 C${L - 2} 58 ${L + 12} 36 100 36 C${R - 12} 36 ${R + 2} 58 ${R - 1} 80 C${R - 3} 66 ${R - 8} 56 ${R - 14} 52 C112 49 88 49 ${L + 14} 52 C${L + 8} 56 ${L + 3} 66 ${L + 1} 80 Z`} fill={u("stub")} />
      </g>
    );
  if (style === 3)
    return (
      <g>
        {[[66, 66, 11], [72, 50, 12], [86, 40, 13], [102, 36, 14], [118, 40, 13], [130, 50, 12], [135, 66, 11], [62, 80, 7], [138, 80, 7], [94, 48, 10], [110, 47, 10]].map(([x, y, rr]) => (
          <g key={`${x}-${y}`}>
            <circle cx={x} cy={y} r={rr} fill={fill} />
            <path d={`M${x - rr * 0.5} ${y - rr * 0.2} a${rr * 0.5} ${rr * 0.5} 0 0 1 ${rr * 0.8} -${rr * 0.3}`} stroke={hi} strokeWidth="1.4" fill="none" opacity="0.5" />
          </g>
        ))}
      </g>
    );
  if (style === 10)
    return (
      <g>
        {Array.from({ length: 16 }, (_, k) => {
          const a = Math.PI * (0.92 + (k / 15) * 1.16);
          return <circle key={k} cx={100 + Math.cos(a) * 50} cy={78 + Math.sin(a) * 42} r="15" fill={fill} />;
        })}
        <path d="M66 70 C76 56 124 56 134 70" stroke={lo} strokeWidth="3" fill="none" opacity="0.3" />
      </g>
    );
  if (style === 2 || style === 8)
    return (
      <g>
        {style === 2 ? (
          <g>
            <circle cx="100" cy="24" r="14" fill={fill} />
            <path d="M90 22 C94 16 106 16 110 22" stroke={hi} strokeWidth="1.6" fill="none" opacity="0.5" />
          </g>
        ) : null}
        <path d={`M${L} 82 C${L - 3} 54 ${L + 14} 34 100 34 C${R - 14} 34 ${R + 3} 54 ${R} 82 C${R - 3} 66 ${R - 10} 54 ${R - 20} 50 C110 47 90 47 ${L + 20} 50 C${L + 10} 54 ${L + 3} 66 ${L} 82 Z`} fill={fill} />
        <path d={`M${L + 10} 56 C80 42 120 42 ${R - 10} 56 M${L + 16} 50 C86 40 114 40 ${R - 16} 50`} stroke={hi} strokeWidth="1.4" fill="none" opacity="0.45" />
      </g>
    );
  if (style === 1 || style === 9)
    return (
      <g>
        <path d={`M${L - 1} 86 C${L - 5} 56 ${L + 10} 34 100 33 C${R - 8} 32 ${R + 4} 52 ${R + 1} 86 C${R - 2} 70 ${R - 8} 60 ${R - 16} 55 C${R - 30} 60 ${L + 32} 62 ${L + 14} 64 C${L + 6} 70 ${L + 1} 78 ${L - 1} 86 Z`} fill={fill} />
        <path d={`M${L + 14} 64 C92 58 106 50 ${R - 16} 46`} stroke={lo} strokeWidth="1.4" fill="none" opacity="0.5" />
        <path d={`M${L + 8} 52 C84 40 108 36 ${R - 12} 42`} stroke={hi} strokeWidth="2" fill="none" opacity="0.45" strokeLinecap="round" />
      </g>
    );

  // Short (0), Quiff (6) and Side part (7): close sides, a rounded dome, and layered locks lifted at the front
  // and swept back, each lit on its top edge (the reference's 3D hair).
  const lift = style === 6 ? 0 : style === 7 ? 8 : 5;
  const y = (v: number) => v + lift * Math.max(0, 1 - (v - 10) / 52);
  const x = (v: number) => (v < 100 ? L + (v - 63) : R + (v - 137));
  const lock = (d: string, f: string, op = 1) => <path d={d} fill={f} opacity={op} />;
  return (
    <g>
      <path d={`M${L + 8} 64 C${L + 16} 54 90 ${y(50)} 100 ${y(50)} C112 ${y(50)} ${R - 14} 54 ${R - 7} 62`} stroke={skinDeep} strokeWidth="7" fill="none" opacity="0.3" filter={soft} />
      {/* Dome */}
      <path
        d={`M${x(56)} 82 C${x(52)} 66 ${x(52)} ${y(50)} ${x(57)} ${y(40)} C${x(62)} ${y(28)} 74 ${y(18)} 90 ${y(14)} C104 ${y(10)} 120 ${y(12)} 130 ${y(18)} C${x(138)} ${y(24)} ${x(142)} ${y(34)} ${x(142)} ${y(46)} C${x(142)} 58 ${x(141)} 70 ${x(139)} 82 C${x(137)} 72 ${x(134)} 63 ${x(130)} 57 C124 ${y(52)} 116 ${y(50)} 108 ${y(50)} C100 ${y(50)} 92 ${y(49)} 84 ${y(51)} C76 ${y(53)} ${x(70)} 57 ${x(66)} 62 C${x(62)} 68 ${x(59)} 75 ${x(56)} 82 Z`}
        fill={fill}
      />
      {/* Locks */}
      {lock(`M${x(58)} 78 C${x(55)} 62 ${x(58)} ${y(45)} ${x(68)} ${y(34)} C74 ${y(28)} 82 ${y(24)} 90 ${y(22)} C80 ${y(30)} ${x(72)} ${y(40)} ${x(68)} ${y(52)} C${x(66)} 60 ${x(64)} 68 ${x(62)} 78 Z`, hi, 0.34)}
      {lock(`M${x(69)} ${y(57)} C${x(70)} ${y(41)} 80 ${y(27)} 96 ${y(19)} C106 ${y(15)} 116 ${y(14)} 123 ${y(16)} C110 ${y(20)} 98 ${y(26)} 90 ${y(34)} C82 ${y(42)} 77 ${y(50)} 73 ${y(58)} Z`, hi, 0.5)}
      {lock(`M82 ${y(51)} C86 ${y(38)} 96 ${y(28)} 110 ${y(22)} C120 ${y(18)} 130 ${y(20)} ${x(136)} ${y(26)} C126 ${y(26)} 114 ${y(30)} 104 ${y(36)} C96 ${y(41)} 90 ${y(46)} 86 ${y(51)} Z`, hi, 0.38)}
      {lock(`M98 ${y(50)} C104 ${y(40)} 114 ${y(33)} 126 ${y(31)} C${x(134)} ${y(30)} ${x(140)} ${y(34)} ${x(142)} ${y(40)} C${x(134)} ${y(38)} 124 ${y(39)} 116 ${y(42)} C108 ${y(45)} 102 ${y(48)} 98 ${y(50)} Z`, hi, 0.28)}
      {lock(`M112 ${y(14)} C124 ${y(14)} ${x(134)} ${y(20)} ${x(140)} ${y(30)} C${x(141)} ${y(34)} ${x(142)} ${y(40)} ${x(142)} ${y(44)} C${x(138)} ${y(34)} 130 ${y(26)} 120 ${y(22)} C116 ${y(20)} 114 ${y(17)} 112 ${y(14)} Z`, lo, 0.4)}
      {lock(`M${x(118)} ${y(52)} C${x(124)} ${y(46)} ${x(132)} ${y(44)} ${x(140)} ${y(48)} C${x(141)} ${y(56)} ${x(140)} 64 ${x(139)} 72 C${x(136)} 64 ${x(132)} 58 ${x(126)} 55 Z`, lo, 0.3)}
      {/* Separation (dark) and sheen (light) along the locks */}
      <g stroke={lo} fill="none" strokeLinecap="round" opacity="0.7">
        <path d={`M${x(73)} ${y(58)} C77 ${y(48)} 84 ${y(38)} 92 ${y(32)} C100 ${y(26)} 110 ${y(21)} 122 ${y(17)}`} strokeWidth="1.3" />
        <path d={`M86 ${y(51)} C92 ${y(44)} 100 ${y(38)} 108 ${y(34)} C116 ${y(30)} 126 ${y(27)} ${x(136)} ${y(26)}`} strokeWidth="1.2" />
        <path d={`M98 ${y(50)} C106 ${y(45)} 114 ${y(42)} 122 ${y(40)} C${x(130)} ${y(38)} ${x(137)} ${y(38)} ${x(142)} ${y(41)}`} strokeWidth="1.1" />
        <path d={`M${x(62)} 78 C${x(64)} 66 ${x(67)} ${y(52)} ${x(71)} ${y(42)} C76 ${y(33)} 82 ${y(27)} 90 ${y(22)}`} strokeWidth="1" />
      </g>
      <g stroke={hi} fill="none" strokeLinecap="round" opacity="0.6">
        <path d={`M${x(71)} ${y(50)} C${x(73)} ${y(39)} 82 ${y(29)} 96 ${y(22)}`} strokeWidth="1.8" />
        <path d={`M86 ${y(46)} C92 ${y(37)} 100 ${y(31)} 112 ${y(26)}`} strokeWidth="1.5" />
        <path d={`M102 ${y(47)} C108 ${y(40)} 116 ${y(36)} 126 ${y(34)}`} strokeWidth="1.2" />
        <path d={`M${x(59)} 66 C${x(59)} ${y(54)} ${x(62)} ${y(44)} ${x(68)} ${y(37)}`} strokeWidth="1.2" />
        <path d={`M100 ${y(16)} C110 ${y(13)} 120 ${y(14)} 128 ${y(18)}`} strokeWidth="1.1" />
      </g>
      {style === 7 ? <path d={`M${x(78)} ${y(52)} C${x(76)} ${y(42)} ${x(75)} ${y(32)} ${x(77)} ${y(24)}`} stroke={lo} strokeWidth="1.6" fill="none" opacity="0.7" /> : null}
    </g>
  );
}

function Glasses({ kind, ey, ex }: { kind: number; ey: number; ex: number }) {
  const sun = kind === 3;
  const frame = sun ? "#16171d" : "#272833";
  return (
    <g fill={sun ? "rgb(18 20 28 / 0.86)" : "rgb(255 255 255 / 0.1)"} stroke={frame} strokeWidth="2.2">
      {kind === 2 ? (
        <>
          <rect x={100 - ex - 13} y={ey - 9} width="26" height="17" rx="4" />
          <rect x={100 + ex - 13} y={ey - 9} width="26" height="17" rx="4" />
        </>
      ) : (
        <>
          <circle cx={100 - ex} cy={ey} r="12" />
          <circle cx={100 + ex} cy={ey} r="12" />
        </>
      )}
      <path d={`M${100 - ex + 12} ${ey - 1} Q100 ${ey - 4} ${100 + ex - 12} ${ey - 1}`} fill="none" />
      <path d={`M${100 - ex - 12} ${ey - 1} L${100 - ex - 21} ${ey - 3} M${100 + ex + 12} ${ey - 1} L${100 + ex + 21} ${ey - 3}`} fill="none" />
    </g>
  );
}

function Hat({ kind, color, ey, hw }: { kind: number; color: string; ey: number; hw: number }): ReactNode {
  // 1 Beanie, 2 Cap, 3 Headphones, 4 Earrings
  if (kind === 1)
    return (
      <g>
        <path d="M60 64 C58 34 78 18 100 18 C122 18 142 34 140 64 Z" fill={color} />
        <path d="M60 64 C58 34 78 18 100 18 C122 18 142 34 140 64 Z" fill="#000" opacity="0.08" />
        <rect x="58" y="56" width="84" height="14" rx="7" fill={shade(color, -0.2)} />
      </g>
    );
  if (kind === 2)
    return (
      <g>
        <path d="M62 60 C62 36 80 22 100 22 C120 22 138 36 138 60 Z" fill={color} />
        <path d="M62 58 C92 52 132 52 162 62 C150 68 120 66 62 64 Z" fill={shade(color, -0.25)} />
        <circle cx="100" cy="23" r="2.4" fill={shade(color, -0.3)} />
      </g>
    );
  if (kind === 3)
    return (
      <g>
        <path d="M58 88 C56 46 76 26 100 26 C124 26 144 46 142 88" stroke="#22232d" strokeWidth="6" fill="none" />
        <rect x={100 - hw - 10} y={ey + 1} width="14" height="24" rx="6" fill="#22232d" />
        <rect x={100 + hw - 4} y={ey + 1} width="14" height="24" rx="6" fill="#22232d" />
      </g>
    );
  return (
    <g fill="#f0c45a">
      <circle cx={100 - hw - 1} cy="99" r="2.4" />
      <circle cx={100 + hw + 1} cy="99" r="2.4" />
    </g>
  );
}
