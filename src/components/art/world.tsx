"use client";

import { useId, useSyncExternalStore, type ReactNode } from "react";
import type { Place } from "@/lib/theme";

/**
 * The city on the horizon of every page and the river in front of it.
 * One British city a day (London, Edinburgh, Oxford, Cambridge), coloured by the
 * time of day through CSS variables, so morning haze, midday light, sunset and
 * night windows all come from the same drawing. The river reflects the city,
 * ripples, glitters under the sun or moon, and carries a boat (or swans).
 */

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const usePlace = () =>
  useSyncExternalStore(
    (fn) => {
      const mo = new MutationObserver(fn);
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-place"] });
      return () => mo.disconnect();
    },
    () => (document.documentElement.dataset.place as Place) || "london",
    () => "london" as Place,
  );

/** Background blocks: the ordinary city between the landmarks. */
function Blocks({ seed, from, to, min, max }: { seed: number; from: number; to: number; min: number; max: number }) {
  const r = rng(seed);
  const out: ReactNode[] = [];
  const wins: ReactNode[] = [];
  let x = from;
  let i = 0;
  while (x < to) {
    const w = 24 + r() * 40;
    const h = min + r() * (max - min);
    out.push(<rect key={i} x={x} y={300 - h} width={w} height={h} />);
    if (r() < 0.35) out.push(<rect key={`c${i}`} x={x + w * 0.2} y={300 - h - 8} width={5} height={8} />);
    const n = Math.floor((w * h) / 300);
    for (let k = 0; k < n; k += 1) {
      if (r() < 0.55) wins.push(<rect key={`${i}-${k}`} className={r() < 0.08 ? "w-win-t" : undefined} x={x + 4 + r() * (w - 9)} y={300 - h + 6 + r() * (h - 14)} width="3" height="4" />);
    }
    x += w + 3;
    i += 1;
  }
  return (
    <>
      <g>{out}</g>
      <g className="w-win">{wins}</g>
    </>
  );
}

function London({ id }: { id: string }) {
  const spokes = Array.from({ length: 24 }, (_, i) => (i / 24) * Math.PI * 2);
  return (
    <>
      <g fill={`url(#${id}far)`} opacity="0.9">
        <Blocks seed={11} from={620} to={1460} min={34} max={110} />
        <Blocks seed={5} from={-10} to={300} min={20} max={60} />
      </g>
      <g fill={`url(#${id}mid)`}>
        {/* St Paul's Cathedral */}
        <rect x="738" y="258" width="64" height="42" />
        <rect x="752" y="236" width="36" height="24" />
        <path d="M748 238 A22 24 0 0 1 792 238 Z" />
        <rect x="767" y="202" width="6" height="14" />
        <path d="M770 190 v14 M764 196 h12" className="w-trim-stroke" strokeWidth="2" />
        {/* The Gherkin and the Shard */}
        <path d="M884 300 C880 254 888 220 902 204 C916 220 924 254 920 300 Z" />
        <path d="M1012 300 L1038 110 L1041 102 L1046 110 L1072 300 Z" />
      </g>
      <path className="w-shine" d="M1041 102 L1046 110 L1072 300 L1041 300 Z" />
      <g fill={`url(#${id}near)`}>
        {/* Palace of Westminster and the Elizabeth Tower */}
        <rect x="60" y="180" width="44" height="120" />
        <path d="M58 180 h48 l-4 -8 h-40 Z" />
        {[62, 74, 86, 98].map((px) => (
          <path key={px} d={`M${px} 172 l2 -10 l2 10 Z`} />
        ))}
        <rect x="104" y="236" width="196" height="64" />
        {Array.from({ length: 15 }, (_, i) => 108 + i * 18).map((sx) => (
          <path key={sx} d={`M${sx} 236 l3 -14 l3 14 Z`} />
        ))}
        <rect x="300" y="120" width="36" height="180" />
        <rect x="295" y="128" width="46" height="40" rx="2" />
        <rect x="302" y="92" width="32" height="36" />
        <path d="M298 94 L318 38 L338 94 Z" />
        <rect x="317" y="22" width="2" height="18" />
        {/* Tower Bridge */}
        <path d="M1110 288 Q1160 270 1188 184" stroke={`url(#${id}near)`} strokeWidth="4" fill="none" />
        <path d="M1394 184 Q1420 270 1450 288" stroke={`url(#${id}near)`} strokeWidth="4" fill="none" />
        <rect x="1184" y="166" width="48" height="134" />
        <rect x="1350" y="166" width="48" height="134" />
        <path d="M1180 168 L1208 120 L1236 168 Z M1346 168 L1374 120 L1402 168 Z" />
        {[1182, 1226, 1348, 1392].map((tx) => (
          <path key={tx} d={`M${tx} 168 v-22 l4 -8 l4 8 v22 Z`} />
        ))}
        <rect x="1232" y="174" width="118" height="7" />
        <rect x="1232" y="186" width="118" height="5" />
        <rect x="1232" y="268" width="118" height="8" />
        {/* Westminster Bridge */}
        <rect x="336" y="280" width="230" height="8" />
        {[352, 404, 456, 508].map((ax) => (
          <path key={ax} d={`M${ax} 288 h44 v12 a22 12 0 0 0 -44 0 Z`} />
        ))}
      </g>
      <g className="w-glow">
        <circle cx="318" cy="148" r="13" />
      </g>
      <path d="M318 148 L318 139 M318 148 L324 151" className="w-hands" strokeWidth="2" strokeLinecap="round" />
      <g className="w-win">
        {Array.from({ length: 9 }, (_, i) => (
          <rect key={i} x={116 + i * 20} y="254" width="5" height="12" rx="2" />
        ))}
        {[1196, 1214, 1362, 1380].map((wx) => (
          <rect key={wx} x={wx} y="202" width="6" height="16" rx="3" />
        ))}
      </g>
      {/* The London Eye, turning */}
      <g transform="translate(590 175)">
        <path d="M0 0 L-34 125 M0 0 L-6 125" stroke={`url(#${id}near)`} strokeWidth="5" strokeLinecap="round" />
        <g className="eye-spin">
          <circle r="106" fill="none" className="w-eye" strokeWidth="3" />
          <circle r="96" fill="none" className="w-eye" strokeOpacity="0.45" strokeWidth="1" />
          {spokes.map((a, i) => (
            <g key={i}>
              <line x1="0" y1="0" x2={Math.cos(a) * 106} y2={Math.sin(a) * 106} className="w-eye" strokeOpacity="0.4" strokeWidth="1" />
              <ellipse cx={Math.cos(a) * 112} cy={Math.sin(a) * 112} rx="5" ry="4" className="w-capsule" />
            </g>
          ))}
        </g>
        <circle r="9" fill={`url(#${id}near)`} />
      </g>
      {/* A red bus crossing Westminster Bridge */}
      <g className="bus-drive">
        <rect x="380" y="250" width="54" height="28" rx="5" fill="#d8302b" />
        <rect x="380" y="262" width="54" height="2" fill="#a8221f" />
        {[384, 396, 408, 420].map((bx) => (
          <g key={bx} className="w-buswin">
            <rect x={bx} y="253" width="9" height="6" rx="1.5" />
            <rect x={bx} y="266" width="9" height="6" rx="1.5" />
          </g>
        ))}
        <circle cx="391" cy="279" r="4" fill="#1b1340" />
        <circle cx="423" cy="279" r="4" fill="#1b1340" />
      </g>
    </>
  );
}

function Edinburgh({ id }: { id: string }) {
  const r = rng(7);
  const tenements = Array.from({ length: 13 }, (_, i) => {
    const x = 640 + i * 24;
    const h = 60 + r() * 55 + (12 - i) * 2;
    return { x, h, w: 22 };
  });
  return (
    <>
      {/* Arthur's Seat and the Salisbury Crags */}
      <path fill={`url(#${id}far)`} d="M940 300 C1000 262 1060 205 1130 180 C1170 166 1196 140 1226 146 C1262 154 1282 196 1324 212 C1376 230 1420 248 1470 258 V300 Z" />
      <g fill={`url(#${id}far)`} opacity="0.85">
        <Blocks seed={23} from={-10} to={160} min={24} max={60} />
      </g>
      {/* Calton Hill: the Nelson Monument and the National Monument */}
      <g fill={`url(#${id}mid)`}>
        <path d="M1000 300 C1040 268 1090 252 1140 252 C1192 252 1232 268 1262 300 Z" />
        <rect x="1092" y="198" width="16" height="56" />
        <rect x="1088" y="190" width="24" height="10" />
        <rect x="1096" y="176" width="8" height="14" />
        <rect x="1150" y="226" width="64" height="6" />
        {[1152, 1162, 1172, 1182, 1192, 1202, 1210].map((cx) => (
          <rect key={cx} x={cx} y="232" width="4" height="22" />
        ))}
      </g>
      {/* Old Town tenements stepping down the Royal Mile */}
      <g fill={`url(#${id}mid)`}>
        {tenements.map((t, i) => (
          <g key={i}>
            <rect x={t.x} y={300 - t.h} width={t.w} height={t.h} />
            <path d={`M${t.x} ${300 - t.h} l${t.w / 2} -10 l${t.w / 2} 10 Z`} />
            <rect x={t.x + 4} y={300 - t.h - 16} width="4" height="10" />
          </g>
        ))}
      </g>
      <g className="w-win">
        {tenements.flatMap((t, i) =>
          Array.from({ length: Math.floor(t.h / 14) }, (_, k) => <rect key={`${i}-${k}`} className={k % 5 === 2 ? "w-win-t" : undefined} x={t.x + 6 + (k % 2) * 8} y={300 - t.h + 8 + k * 13} width="3" height="5" />),
        )}
      </g>
      {/* The Castle Rock and Edinburgh Castle */}
      <g fill={`url(#${id}near)`}>
        <path d="M110 300 C140 262 186 238 236 230 C296 222 326 204 378 200 C440 196 482 212 522 232 C562 252 592 276 612 300 Z" />
        <rect x="236" y="176" width="70" height="56" />
        <path d="M236 176 h70 l-6 -10 h-58 Z" />
        <rect x="306" y="160" width="58" height="44" />
        <path d="M306 160 l29 -18 l29 18 Z" />
        <rect x="364" y="184" width="88" height="24" />
        {[368, 380, 392, 404, 416, 428, 440].map((x) => (
          <rect key={x} x={x} y="178" width="7" height="7" />
        ))}
        <path d="M452 208 C470 206 488 212 500 224 L452 224 Z" />
        <rect x="270" y="150" width="14" height="28" />
        <path d="M268 150 h18 l-9 -14 Z" />
        <rect x="341" y="122" width="2" height="22" />
      </g>
      <path d="M343 122 l14 5 l-14 5 Z" fill="#2f5bff" />
      <path className="w-trim-stroke" d="M190 260 C230 250 270 252 300 244 M420 236 C460 240 500 252 540 268" strokeWidth="1.2" fill="none" />
      <g className="w-win">
        {[246, 262, 278, 318, 334, 350, 378, 398, 418].map((x, i) => (
          <rect key={x} x={x} y={i < 3 ? 196 : i < 6 ? 176 : 192} width="4" height="7" rx="2" />
        ))}
      </g>
      {/* The Scott Monument and the Balmoral clock tower */}
      <g fill={`url(#${id}near)`}>
        <path d="M744 300 V238 L750 238 L756 180 L760 112 L764 180 L770 238 L776 238 V300 Z" />
        {[748, 772].map((x) => (
          <path key={x} d={`M${x - 3} 240 l3 -26 l3 26 Z`} />
        ))}
        <path d="M752 200 l2 -16 l2 16 Z M764 200 l2 -16 l2 16 Z" />
        <rect x="830" y="228" width="104" height="72" />
        <rect x="864" y="168" width="34" height="62" />
        <path d="M862 168 h38 l-4 -10 h-30 Z" />
        <path d="M870 158 C870 138 892 138 892 158 Z" />
        <rect x="880" y="124" width="2" height="16" />
      </g>
      <g className="w-glow">
        <circle cx="881" cy="190" r="9" />
      </g>
      <g className="w-win">
        {Array.from({ length: 12 }, (_, i) => (
          <rect key={i} x={838 + (i % 6) * 15} y={240 + Math.floor(i / 6) * 22} width="6" height="10" rx="1" />
        ))}
      </g>
    </>
  );
}

function Oxford({ id }: { id: string }) {
  const r = rng(31);
  const trees = Array.from({ length: 16 }, (_, i) => ({ x: i * 92 + r() * 40, s: 26 + r() * 20 }));
  return (
    <>
      <path fill={`url(#${id}far)`} d="M-10 252 C160 230 320 238 480 244 C660 250 820 228 1000 236 C1180 244 1300 226 1460 238 V300 H-10 Z" />
      <g fill={`url(#${id}far)`}>
        {trees.map((t, i) => (
          <circle key={i} cx={t.x} cy={300 - t.s * 0.7} r={t.s} />
        ))}
      </g>
      <g fill={`url(#${id}mid)`}>
        {/* College ranges with crenellations */}
        {[
          [360, 120, 54],
          [820, 150, 60],
          [1110, 140, 50],
          [60, 160, 48],
        ].map(([x, w, h]) => (
          <g key={x}>
            <rect x={x} y={300 - h} width={w} height={h} />
            {Array.from({ length: Math.floor(w / 12) }, (_, k) => (
              <rect key={k} x={x + k * 12} y={300 - h - 6} width="7" height="6" />
            ))}
          </g>
        ))}
        {/* Small dreaming spires */}
        {[420, 900, 1180, 120].map((x) => (
          <path key={x} d={`M${x - 8} 250 L${x} 186 L${x + 8} 250 Z`} />
        ))}
      </g>
      <g className="w-win">
        {[370, 392, 414, 436, 458, 830, 852, 874, 896, 918, 940, 1120, 1142, 1164, 1186].map((x, i) => (
          <rect key={x} className={i % 6 === 3 ? "w-win-t" : undefined} x={x} y={i < 5 ? 266 : i < 11 ? 262 : 268} width="5" height="10" rx="2.5" />
        ))}
      </g>
      <g fill={`url(#${id}near)`}>
        {/* Tom Tower, Christ Church */}
        <rect x="262" y="206" width="76" height="94" />
        <rect x="276" y="166" width="48" height="42" />
        <path d="M276 166 C276 134 324 134 324 166 Z" />
        <rect x="299" y="114" width="2" height="22" />
        <path d="M262 206 h76 l-4 -6 h-68 Z" />
        {/* The Radcliffe Camera */}
        <rect x="496" y="224" width="128" height="76" />
        <rect x="506" y="212" width="108" height="14" />
        <path d="M512 214 A48 56 0 0 1 608 214 Z" />
        <rect x="552" y="150" width="16" height="12" />
        <path d="M550 152 A10 10 0 0 1 570 152 Z" />
        {/* St Mary's spire */}
        <rect x="704" y="186" width="34" height="114" />
        <path d="M702 186 L721 54 L740 186 Z" />
        {[700, 738].map((x) => (
          <path key={x} d={`M${x} 190 l4 -22 l4 22 Z`} />
        ))}
        {/* Magdalen Tower */}
        <rect x="976" y="146" width="50" height="154" />
        <path d="M974 146 h54 v-8 h-54 Z" />
        {[974, 990, 1006, 1022].map((x) => (
          <path key={x} d={`M${x} 138 l3 -18 l3 18 Z`} />
        ))}
        {/* Magdalen Bridge */}
        <rect x="1060" y="282" width="260" height="8" />
        {[1074, 1130, 1186, 1242].map((x) => (
          <path key={x} d={`M${x} 290 h48 v10 a24 12 0 0 0 -48 0 Z`} />
        ))}
      </g>
      <g className="w-trim-stroke" strokeWidth="1.2">
        {[506, 518, 530, 542, 554, 566, 578, 590, 602, 614].map((x) => (
          <line key={x} x1={x} y1="230" x2={x} y2="296" />
        ))}
      </g>
      <g className="w-glow">
        <circle cx="300" cy="186" r="8" />
      </g>
      <g className="w-win">
        {[984, 1004, 984, 1004].map((x, i) => (
          <rect key={i} x={x} y={i < 2 ? 170 : 220} width="6" height="16" rx="3" />
        ))}
      </g>
    </>
  );
}

function Cambridge({ id }: { id: string }) {
  const r = rng(47);
  const trees = Array.from({ length: 14 }, (_, i) => ({ x: i * 108 + r() * 40, s: 24 + r() * 24 }));
  return (
    <>
      <g fill={`url(#${id}far)`}>
        <path d="M-10 262 C200 248 420 256 640 252 C860 248 1080 260 1460 250 V300 H-10 Z" />
        {trees.map((t, i) => (
          <circle key={i} cx={t.x} cy={300 - t.s * 0.75} r={t.s} />
        ))}
      </g>
      <g fill={`url(#${id}mid)`}>
        {/* Trinity and the Wren Library */}
        <rect x="140" y="236" width="230" height="64" />
        {Array.from({ length: 19 }, (_, k) => (
          <rect key={k} x={140 + k * 12} y="230" width="7" height="6" />
        ))}
        <rect x="236" y="196" width="40" height="44" />
        <path d="M232 196 h48 l-24 -22 Z" />
        {/* The Gibbs Building and Clare College */}
        <rect x="738" y="240" width="170" height="60" />
        <path d="M736 240 L823 214 L910 240 Z" />
        <rect x="960" y="244" width="150" height="56" />
        <rect x="1026" y="214" width="18" height="30" />
        <path d="M1022 216 C1022 200 1048 200 1048 216 Z" />
      </g>
      <g className="w-win">
        {[150, 172, 194, 216, 290, 312, 334, 356, 752, 776, 800, 846, 870, 894, 972, 996, 1020, 1060, 1084].map((x, i) => (
          <rect key={x} className={i % 7 === 4 ? "w-win-t" : undefined} x={x} y={i < 8 ? 254 : 258} width="6" height="14" rx="3" />
        ))}
      </g>
      <g fill={`url(#${id}near)`}>
        {/* King's College Chapel: long body, buttresses and four pinnacles */}
        <rect x="420" y="196" width="300" height="104" />
        <path d="M420 196 h300 l-6 -8 h-288 Z" />
        {[420, 444, 696, 720].map((x) => (
          <g key={x}>
            <rect x={x - 6} y="140" width="12" height="160" />
            <path d={`M${x - 7} 140 l7 -30 l7 30 Z`} />
          </g>
        ))}
        {[470, 500, 530, 560, 590, 620, 650].map((x) => (
          <path key={x} d={`M${x - 2} 196 l2 -12 l2 12 Z`} />
        ))}
        {/* Clare Bridge */}
        <rect x="1150" y="280" width="200" height="8" />
        {[1164, 1220, 1276].map((x) => (
          <path key={x} d={`M${x} 288 h48 v12 a24 12 0 0 0 -48 0 Z`} />
        ))}
        {/* Willows by the river */}
        {[1120, 1380].map((x) => (
          <path key={x} d={`M${x} 300 C${x - 6} 270 ${x - 40} 250 ${x - 44} 290 C${x - 30} 230 ${x + 30} 230 ${x + 44} 290 C${x + 40} 250 ${x + 6} 270 ${x} 300 Z`} />
        ))}
      </g>
      <g className="w-win">
        {[456, 486, 516, 546, 576, 606, 636, 666].map((x, i) => (
          <rect key={x} className={i === 3 ? "w-win-t" : "w-win-soft"} x={x + 2} y="216" width="8" height="58" rx="4" />
        ))}
      </g>
    </>
  );
}

const DRAW: Record<Place, (p: { id: string }) => ReactNode> = { london: London, edinburgh: Edinburgh, oxford: Oxford, cambridge: Cambridge };

export function PlaceSkyline({ place, className }: { place: Place; className?: string }) {
  const id = useId().replace(/:/g, "");
  const Draw = DRAW[place];
  return (
    <svg viewBox="0 0 1440 300" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden>
      <defs>
        {(["far", "mid", "near"] as const).map((k) => (
          <linearGradient key={k} id={`${id}${k}`} x1="0" y1="60" x2="0" y2="300" gradientUnits="userSpaceOnUse">
            <stop offset="0" style={{ stopColor: `var(--w-${k}-hi)` }} />
            <stop offset="1" style={{ stopColor: `var(--w-${k})` }} />
          </linearGradient>
        ))}
        <linearGradient id={`${id}haze`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--w-haze)", stopOpacity: 0 }} />
          <stop offset="1" style={{ stopColor: "var(--w-haze)", stopOpacity: 0.6 }} />
        </linearGradient>
      </defs>
      <Draw id={id} />
      <rect x="0" y="180" width="1440" height="120" fill={`url(#${id}haze)`} />
    </svg>
  );
}

/** A boat for each city: a riverboat on the Thames, punts in Oxford and Cambridge, swans in Edinburgh. */
function Boat({ place }: { place: Place }) {
  if (place === "edinburgh")
    return (
      <svg viewBox="0 0 120 40" className="boat boat-slow" aria-hidden>
        {[0, 52].map((x) => (
          <g key={x} transform={`translate(${x} ${x ? 6 : 0})`}>
            <path d="M8 30 C8 22 22 20 34 22 C40 23 44 26 44 30 Z" fill="#f6f7fb" />
            <path d="M30 23 C28 14 30 6 36 6 C40 6 41 10 38 12 C35 14 34 18 36 24" stroke="#f6f7fb" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M39 9 l5 1.5 l-5 1.5 Z" fill="#ff9a2e" />
          </g>
        ))}
      </svg>
    );
  if (place === "oxford" || place === "cambridge")
    return (
      <svg viewBox="0 0 140 70" className="boat" aria-hidden>
        <path d="M6 54 H130 L124 62 H12 Z" fill="#5a3a22" />
        <path d="M10 52 H126" stroke="#8a5a32" strokeWidth="3" />
        <circle cx="112" cy="20" r="5" fill="#2b3140" />
        <path d="M112 25 V42 M112 30 L104 38 M112 30 L120 24 M112 42 L108 52 M112 42 L116 52" stroke="#2b3140" strokeWidth="3.4" strokeLinecap="round" />
        <path d="M121 6 L100 66" stroke="#c9a36a" strokeWidth="2" />
        <circle cx="40" cy="44" r="5" fill="#e0962b" />
        <path d="M34 52 C34 46 46 46 46 52 Z" fill="#3f5a8f" />
        <circle cx="62" cy="44" r="5" fill="#1fa8e0" />
        <path d="M56 52 C56 46 68 46 68 52 Z" fill="#14a38b" />
      </svg>
    );
  return (
    <svg viewBox="0 0 220 60" className="boat" aria-hidden>
      <path d="M4 40 H210 L196 54 H18 Z" fill="#1d2b5c" />
      <rect x="30" y="22" width="150" height="18" rx="4" fill="#eef0f6" />
      <rect x="40" y="12" width="70" height="12" rx="3" fill="#eef0f6" />
      <g className="boat-win">
        {Array.from({ length: 11 }, (_, i) => (
          <rect key={i} x={38 + i * 13} y="27" width="8" height="7" rx="2" />
        ))}
      </g>
      <rect x="120" y="4" width="4" height="10" fill="#d8302b" />
      <path d="M4 40 H210" stroke="#2f5bff" strokeWidth="2" />
    </svg>
  );
}

/** Embankment lamps (lit at dusk), festive lights in December, the water and its reflections. */
export function World() {
  const place = usePlace();
  const lamps = Array.from({ length: 10 }, (_, i) => i * 10 + 5);
  return (
    <div className="world pointer-events-none absolute inset-x-0 bottom-0" aria-hidden>
      <div className="world-city parallax-near">
        <PlaceSkyline place={place} className="w-skyline block h-full w-full" />
      </div>
      <div className="world-river">
        <div className="embankment">
          {lamps.map((x) => (
            <span key={x} className="lamp" style={{ left: `${x}%` }}>
              <span className="lamp-glow" />
            </span>
          ))}
          <svg className="festive" viewBox="0 0 1000 24" preserveAspectRatio="none">
            {lamps.slice(0, -1).map((x, i) => (
              <g key={x}>
                <path d={`M${x * 10} 2 Q${x * 10 + 50} 18 ${x * 10 + 100} 2`} stroke="#2a2a3a" strokeWidth="0.8" fill="none" />
                {[0.15, 0.3, 0.45, 0.6, 0.75, 0.9].map((t, k) => {
                  const bx = x * 10 + t * 100;
                  const by = 2 + 16 * 4 * t * (1 - t);
                  return <circle key={k} cx={bx} cy={by} r="2.2" className={`bulb bulb-${(i + k) % 4}`} />;
                })}
              </g>
            ))}
          </svg>
        </div>
        <div className="water">
          <div className="water-reflection">
            <PlaceSkyline place={place} className="block h-full w-full" />
          </div>
          <div className="water-ripples" />
          <div className="glitter glitter-sun" />
          <div className="glitter glitter-moon" />
          <div className="boat-lane">
            <Boat place={place} />
          </div>
        </div>
      </div>
    </div>
  );
}
