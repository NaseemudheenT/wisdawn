"use client";

import { WaterCanvas } from "./water";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { type Scene } from "@/lib/courses";
import { Agra, Arabia, Cairo, Delhi, Dubai, Kochi, NewYork, Rome, Sydney, Tokyo } from "./world-places";
import { Amsterdam, Bali, Beijing, Istanbul, Kilimanjaro, Moscow, Rio, Seoul } from "./world-places-2";
import { useActiveCourse, useDayNumber } from "@/lib/active-course";
import { placeForDay } from "@/lib/courses";
import { SCENE_SEEN_KEY } from "@/lib/theme";
import { useScene } from "@/lib/scene-pref";
import { RiverLife } from "./river-life";
import { Embankment } from "./street";

/**
 * London on the horizon of every page and the Thames in front of it, coloured by the
 * time of day through CSS variables, so morning haze, midday light, sunset and night
 * windows all come from the same drawing. The river mirrors the sky and the city,
 * moves in slow ripples and glitters under the sun or the moon.
 */

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Background blocks: the ordinary city between the landmarks. */
function Blocks({
  seed,
  from,
  to,
  min,
  max,
}: {
  seed: number;
  from: number;
  to: number;
  min: number;
  max: number;
}) {
  const r = rng(seed);
  const out: ReactNode[] = [];
  const wins: ReactNode[] = [];
  let x = from;
  let i = 0;
  while (x < to) {
    const w = 24 + r() * 40;
    const h = min + r() * (max - min);
    out.push(<rect key={i} x={x} y={300 - h} width={w} height={h} />);
    if (r() < 0.35)
      out.push(
        <rect
          key={`c${i}`}
          x={x + w * 0.2}
          y={300 - h - 8}
          width={5}
          height={8}
        />,
      );
    const n = Math.floor((w * h) / 300);
    for (let k = 0; k < n; k += 1) {
      if (r() < 0.55)
        wins.push(
          <rect
            key={`${i}-${k}`}
            className={r() < 0.08 ? "w-win-t" : undefined}
            x={x + 4 + r() * (w - 9)}
            y={300 - h + 6 + r() * (h - 14)}
            width="3"
            height="4"
          />,
        );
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
        {/* Wider screens see more of the city: Battersea to the west, Canary Wharf to the east */}
        <Blocks seed={23} from={-1500} to={-10} min={22} max={70} />
        <Blocks seed={31} from={1460} to={2940} min={26} max={90} />
        {/* Battersea Power Station */}
        <rect x="-420" y="226" width="150" height="74" />
        {[-416, -392, -298, -274].map((cx) => (
          <rect key={cx} x={cx} y="150" width="12" height="80" />
        ))}
        {/* Canary Wharf: One Canada Square and its neighbours */}
        <rect x="1720" y="96" width="46" height="204" />
        <path d="M1720 96 L1743 72 L1766 96 Z" />
        <rect x="1776" y="140" width="40" height="160" />
        <rect x="1680" y="150" width="34" height="150" />
        {/* The Royal Albert Hall, far to the west */}
        <path d="M-260 300 V262 A58 26 0 0 1 -144 262 V300 Z" />
        <path d="M-252 262 A50 30 0 0 1 -152 262 Z" />
        {/* The O2, far to the east, with its masts */}
        <path d="M1520 300 A80 40 0 0 1 1680 300 Z" />
        {[1536, 1562, 1588, 1612, 1638, 1664].map((mx) => (
          <rect
            key={mx}
            x={mx}
            y={mx < 1600 ? 244 - (mx - 1536) / 6 : 244 - (1664 - mx) / 6}
            width="2"
            height="56"
          />
        ))}
        {/* The BT Tower */}
        <rect x="684" y="120" width="12" height="180" />
        <rect x="680" y="128" width="20" height="26" rx="4" />
        <rect x="689" y="96" width="2" height="26" />
      </g>
      <g fill={`url(#${id}mid)`}>
        {/* St Paul's Cathedral */}
        <rect x="738" y="258" width="64" height="42" />
        <rect x="752" y="236" width="36" height="24" />
        <path d="M748 238 A22 24 0 0 1 792 238 Z" />
        <rect x="767" y="202" width="6" height="14" />
        <path
          d="M770 190 v14 M764 196 h12"
          className="w-trim-stroke"
          strokeWidth="2"
        />
        {/* Nelson's Column in Trafalgar Square */}
        <rect x="428" y="196" width="7" height="104" />
        <rect x="424" y="192" width="15" height="6" />
        <path d="M429 192 v-9 a2.5 3 0 0 1 5 0 v9 Z" />
        <rect x="418" y="286" width="27" height="14" />
        {/* The Tower of London: the White Tower and its four corner turrets */}
        <rect x="814" y="248" width="54" height="52" />
        {[812, 830, 848, 862].map((tx, i) => (
          <g key={tx}>
            <rect
              x={tx}
              y={i === 1 || i === 2 ? 244 : 234}
              width="8"
              height="18"
            />
            {i === 0 || i === 3 ? (
              <path d={`M${tx - 1} 234 q5 -10 10 0 Z`} />
            ) : null}
          </g>
        ))}
        {/* Westminster Abbey, its two west towers */}
        <rect x="8" y="214" width="16" height="86" />
        <rect x="34" y="214" width="16" height="86" />
        <rect x="22" y="240" width="14" height="60" />
        <path d="M8 214 l8 -12 l8 12 Z M34 214 l8 -12 l8 12 Z" />
        {/* The Walkie-Talkie: wider at the top */}
        <path d="M950 300 L954 196 C960 176 990 172 1000 178 L996 300 Z" />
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
        <path
          d="M1110 288 Q1160 270 1188 184"
          stroke={`url(#${id}near)`}
          strokeWidth="4"
          fill="none"
        />
        <path
          d="M1394 184 Q1420 270 1450 288"
          stroke={`url(#${id}near)`}
          strokeWidth="4"
          fill="none"
        />
        <rect x="1184" y="166" width="48" height="134" />
        <rect x="1350" y="166" width="48" height="134" />
        <path d="M1180 168 L1208 120 L1236 168 Z M1346 168 L1374 120 L1402 168 Z" />
        {[1182, 1226, 1348, 1392].map((tx) => (
          <path key={tx} d={`M${tx} 168 v-22 l4 -8 l4 8 v22 Z`} />
        ))}
        <rect x="1232" y="174" width="118" height="7" />
        <rect x="1232" y="186" width="118" height="5" />
        <rect x="1232" y="268" width="118" height="8" />
        {/* Cleopatra's Needle on the Embankment */}
        <path d="M712 300 L714 252 L717 246 L720 252 L722 300 Z" />
        <rect x="708" y="292" width="18" height="8" />
        {/* Westminster Bridge */}
        <rect x="336" y="280" width="230" height="8" />
        {[352, 404, 456, 508].map((ax) => (
          <path key={ax} d={`M${ax} 288 h44 v12 a22 12 0 0 0 -44 0 Z`} />
        ))}
      </g>
      <g className="w-glow">
        <circle cx="318" cy="148" r="13" />
      </g>
      {/* The clock on the Elizabeth Tower shows the learner's real time */}
      <line
        x1="318"
        y1="148"
        x2="318"
        y2="141.5"
        className="w-hands"
        strokeWidth="2.2"
        strokeLinecap="round"
        style={{
          transform: "rotate(var(--clock-h, 0deg))",
          transformOrigin: "318px 148px",
          transformBox: "view-box",
        }}
      />
      <line
        x1="318"
        y1="148"
        x2="318"
        y2="138"
        className="w-hands"
        strokeWidth="1.5"
        strokeLinecap="round"
        style={{
          transform: "rotate(var(--clock-m, 0deg))",
          transformOrigin: "318px 148px",
          transformBox: "view-box",
        }}
      />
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
        <path
          d="M0 0 L-34 125 M0 0 L-6 125"
          stroke={`url(#${id}near)`}
          strokeWidth="5"
          strokeLinecap="round"
        />
        <g className="eye-spin">
          <circle r="106" fill="none" className="w-eye" strokeWidth="3" />
          <circle
            r="96"
            fill="none"
            className="w-eye"
            strokeOpacity="0.45"
            strokeWidth="1"
          />
          {spokes.map((a, i) => (
            <g key={i}>
              <line
                x1="0"
                y1="0"
                x2={(Math.cos(a) * 106).toFixed(2)}
                y2={(Math.sin(a) * 106).toFixed(2)}
                className="w-eye"
                strokeOpacity="0.4"
                strokeWidth="1"
              />
              <ellipse
                cx={(Math.cos(a) * 112).toFixed(2)}
                cy={(Math.sin(a) * 112).toFixed(2)}
                rx="5"
                ry="4"
                className="w-capsule"
              />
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

/** Chess: a royal castle above a still lake, with forests and hills behind it. */
function Castle({ id }: { id: string }) {
  const r = rng(77);
  const trees = Array.from({ length: 70 }, (_, i) => ({
    x: -1500 + i * 64 + r() * 40,
    s: 14 + r() * 16,
  }));
  const merlons = (x0: number, x1: number, y: number) =>
    Array.from({ length: Math.floor((x1 - x0) / 12) }, (_, i) => (
      <rect key={`${x0}-${i}`} x={x0 + i * 12} y={y - 8} width="7" height="8" />
    ));
  return (
    <>
      <path
        fill={`url(#${id}far)`}
        opacity="0.85"
        d="M-1500 300 V236 Q-1100 196 -700 228 T100 214 T900 206 T1700 222 T2940 214 V300 Z"
      />
      <g fill={`url(#${id}mid)`}>
        {trees.map((t, i) => (
          <path
            key={i}
            d={`M${t.x} 300 V${284 - t.s} l${t.s / 2} -${t.s} l${t.s / 2} ${t.s} V300 Z`}
          />
        ))}
        {/* The chapel on the hill */}
        <rect x="1040" y="226" width="40" height="74" />
        <path d="M1036 228 L1060 196 L1084 228 Z" />
        <rect x="1086" y="190" width="14" height="110" />
        <path d="M1083 192 L1093 150 L1103 192 Z" />
      </g>
      <g fill={`url(#${id}near)`}>
        {/* Curtain wall with battlements */}
        <rect x="520" y="226" width="420" height="74" />
        {merlons(520, 940, 226)}
        {/* Round corner towers with pointed roofs and banners */}
        {[506, 902].map((tx) => (
          <g key={tx}>
            <rect x={tx} y="168" width="52" height="132" />
            <path d={`M${tx - 6} 170 L${tx + 26} 104 L${tx + 58} 170 Z`} />
            <rect x={tx + 25} y="78" width="2" height="28" />
            <path d={`M${tx + 27} 80 l18 6 l-18 6 Z`} className="castle-flag" />
          </g>
        ))}
        {/* The great keep */}
        <rect x="660" y="120" width="140" height="180" />
        {merlons(660, 800, 120)}
        <rect x="700" y="70" width="60" height="54" />
        {merlons(700, 760, 70)}
        <rect x="729" y="20" width="2" height="44" />
        <path d="M731 22 l26 8 l-26 8 Z" className="castle-flag" />
        {/* Gate */}
        <path
          d="M710 300 V262 a20 20 0 0 1 40 0 V300 Z"
          fill="#0b1030"
          opacity="0.55"
        />
      </g>
      <g className="w-win">
        {[690, 720, 750, 780].map((wx) => (
          <rect key={wx} x={wx - 4} y="150" width="7" height="14" rx="3.5" />
        ))}
        {[716, 744].map((wx) => (
          <rect key={wx} x={wx - 3} y="88" width="6" height="12" rx="3" />
        ))}
        {[528, 924].map((wx) => (
          <rect key={wx} x={wx} y="196" width="6" height="12" rx="3" />
        ))}
      </g>
    </>
  );
}

/** French: Paris along the Seine. Ready for the French course. */
function Paris({ id }: { id: string }) {
  return (
    <>
      <g fill={`url(#${id}far)`} opacity="0.9">
        <Blocks seed={41} from={-1500} to={2940} min={30} max={70} />
        {/* Sacré-Cœur on Montmartre */}
        <path d="M120 300 V214 Q200 190 280 214 V300 Z" />
        <rect x="180" y="176" width="40" height="40" />
        <path d="M176 178 A24 30 0 0 1 224 178 Z" />
        <rect x="198" y="132" width="4" height="18" />
      </g>
      <g fill={`url(#${id}mid)`}>
        {/* Arc de Triomphe */}
        <path d="M380 300 V196 H500 V300 H462 V256 A22 22 0 0 0 418 256 V300 Z" />
        <rect x="376" y="188" width="128" height="10" />
        {/* Notre-Dame: two square towers and the nave */}
        <rect x="780" y="196" width="34" height="104" />
        <rect x="846" y="196" width="34" height="104" />
        <rect x="814" y="226" width="32" height="74" />
        <rect x="880" y="232" width="120" height="68" />
        <path d="M940 232 L944 176 L948 232 Z" />
      </g>
      <g fill={`url(#${id}near)`}>
        {/* The Eiffel Tower */}
        <path d="M1086 300 C1110 250 1130 190 1144 90 L1150 30 L1156 90 C1170 190 1190 250 1214 300 H1186 C1172 270 1162 260 1150 260 C1138 260 1128 270 1114 300 Z" />
        <rect x="1118" y="196" width="64" height="7" />
        <rect x="1136" y="124" width="28" height="5" />
        <rect x="1149" y="10" width="2" height="22" />
        {/* Pont Neuf */}
        <rect x="560" y="280" width="200" height="8" />
        {[576, 640, 704].map((ax) => (
          <path key={ax} d={`M${ax} 288 h48 v12 a24 12 0 0 0 -48 0 Z`} />
        ))}
      </g>
      <g className="w-win">
        {[1146].map((x) => (
          <rect key={x} x={x} y="60" width="8" height="6" rx="3" />
        ))}
      </g>
    </>
  );
}

/** Spanish: Madrid, from the Cuatro Torres to the Royal Palace and the Puerta de Alcalá. */
function Madrid({ id }: { id: string }) {
  const balusters = (x0: number, x1: number, y: number) =>
    Array.from({ length: Math.floor((x1 - x0) / 10) }, (_, i) => (
      <rect key={`${x0}-${i}`} x={x0 + i * 10} y={y - 6} width="5" height="6" />
    ));
  return (
    <>
      <g fill={`url(#${id}far)`} opacity="0.9">
        <Blocks seed={57} from={-1500} to={2940} min={28} max={66} />
        {/* Cuatro Torres: the four towers of the business district */}
        <rect x="70" y="74" width="34" height="226" />
        <path d="M66 78 H108 V64 H66 Z M74 64 V50 H100 V64" />
        <rect x="118" y="88" width="30" height="212" />
        <rect x="114" y="80" width="38" height="10" rx="5" />
        <path d="M162 300 V98 Q177 84 192 98 V300 Z" />
        <path d="M206 300 V70 L244 92 V300 Z" />
      </g>
      <g fill={`url(#${id}mid)`}>
        {/* The Royal Palace: a long classical front with a raised centre */}
        <rect x="360" y="222" width="420" height="78" />
        {balusters(360, 780, 222)}
        <rect x="510" y="196" width="120" height="30" />
        {balusters(510, 630, 196)}
        <path d="M540 198 L570 178 L600 198 Z" />
        {/* Almudena Cathedral: a dome on a drum */}
        <rect x="810" y="214" width="96" height="86" />
        <rect x="834" y="186" width="48" height="30" />
        <path d="M830 188 A28 30 0 0 1 886 188 Z" />
        <rect x="855" y="140" width="6" height="20" />
        <path d="M852 160 h12 v-6 h-12 Z" />
      </g>
      <g fill={`url(#${id}near)`}>
        {/* Puerta de Alcalá: five openings, three of them arches, and a crowned attic */}
        <path d="M960 300 V232 H1200 V300 H1170 V262 H1152 V300 H1132 V262 A12 12 0 0 0 1108 262 V300 H1092 V262 A12 12 0 0 0 1068 262 V300 H1052 V262 A12 12 0 0 0 1028 262 V300 H1008 V262 H990 V300 Z" />
        <rect x="952" y="224" width="256" height="10" />
        <rect x="1030" y="204" width="100" height="22" />
        <path d="M1046 206 L1080 186 L1114 206 Z" />
        {/* The Metropolis building with its dome and winged figure */}
        <path d="M1270 300 V196 Q1270 186 1280 184 H1340 V300 Z" />
        <rect x="1276" y="166" width="58" height="20" />
        <path d="M1272 168 A33 32 0 0 1 1338 168 Z" />
        <rect x="1302" y="122" width="6" height="16" />
        <path d="M1305 124 l-12 -8 l10 2 Z M1305 124 l12 -8 l-10 2 Z" />
      </g>
      <g className="w-win">
        {[80, 90, 126, 136, 170, 180, 214, 226].map((x, i) => (
          <rect key={x} x={x} y={120 + (i % 3) * 40} width="4" height="5" />
        ))}
        {[392, 432, 472, 668, 708, 748].map((x) => (
          <rect key={x} x={x} y="246" width="8" height="14" rx="4" />
        ))}
      </g>
    </>
  );
}

/** Coding: a modern tech city of glass towers, a data dome and a cable bridge. */
function Tech({ id }: { id: string }) {
  const r = rng(303);
  const towers = Array.from({ length: 9 }, (_, i) => ({
    x: 120 + i * 140 + r() * 40,
    w: 36 + r() * 30,
    h: 120 + r() * 150,
  }));
  return (
    <>
      <g fill={`url(#${id}far)`} opacity="0.9">
        <Blocks seed={91} from={-1500} to={2940} min={40} max={90} />
      </g>
      <g fill={`url(#${id}mid)`}>
        {towers.map((t, i) => (
          <path
            key={i}
            d={
              i % 3 === 0
                ? `M${t.x} 300 V${300 - t.h + 14} Q${t.x + t.w / 2} ${300 - t.h - 10} ${t.x + t.w} ${300 - t.h + 14} V300 Z`
                : i % 3 === 1
                  ? `M${t.x} 300 V${300 - t.h} L${t.x + t.w} ${300 - t.h + 24} V300 Z`
                  : `M${t.x} 300 V${300 - t.h} H${t.x + t.w} V300 Z`
            }
          />
        ))}
        {/* A communications tower */}
        <rect x="1006" y="80" width="8" height="220" />
        <ellipse cx="1010" cy="120" rx="22" ry="9" />
        <rect x="1009" y="40" width="2" height="42" />
      </g>
      <g fill={`url(#${id}near)`}>
        {/* The data dome */}
        <path d="M560 300 A90 74 0 0 1 740 300 Z" />
        {/* A cable bridge over the river */}
        <rect x="200" y="282" width="360" height="6" />
        <rect x="372" y="196" width="8" height="92" />
        {[210, 250, 290, 330, 420, 460, 500, 540].map((bx) => (
          <path
            key={bx}
            d={`M376 200 L${bx} 284`}
            stroke={`url(#${id}near)`}
            strokeWidth="1.2"
            fill="none"
            opacity="0.8"
          />
        ))}
      </g>
      <g className="w-win">
        {towers.flatMap((t, i) =>
          Array.from({ length: Math.floor(t.h / 26) }, (_, k) => (
            <rect
              key={`${i}-${k}`}
              className={k % 4 === 1 ? "w-win-t" : undefined}
              x={t.x + 6}
              y={300 - t.h + 26 + k * 24}
              width={t.w - 12}
              height="3"
            />
          )),
        )}
        <circle cx="1010" cy="38" r="3" />
      </g>
    </>
  );
}

/** Edinburgh: the Castle Rock, the Old Town, the Scott Monument and Arthur's Seat (restored). */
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
      {/* the monuments are drawn first and reach down into the hill, so they always stand on it */}
      <g fill={`url(#${id}mid)`}>
        <rect x="1092" y="198" width="16" height="80" />
        <rect x="1088" y="190" width="24" height="10" />
        <rect x="1096" y="176" width="8" height="14" />
        <rect x="1150" y="226" width="64" height="6" />
        {[1152, 1162, 1172, 1182, 1192, 1202, 1210].map((cx) => (
          <rect key={cx} x={cx} y="232" width="4" height="46" />
        ))}
        <path d="M1000 300 C1040 268 1090 256 1140 256 C1192 256 1232 268 1262 300 Z" />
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
        {/* the castle's walls are drawn first and run down into the rock, so nothing floats */}
        <rect x="236" y="176" width="70" height="80" />
        <path d="M236 176 h70 l-6 -10 h-58 Z" />
        <rect x="306" y="160" width="58" height="90" />
        <path d="M306 160 l29 -18 l29 18 Z" />
        <rect x="364" y="184" width="88" height="60" />
        <path d="M110 300 C140 262 186 238 236 230 C296 222 326 210 378 204 C440 198 482 212 522 232 C562 252 592 276 612 300 Z" />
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
      {/* St Giles' Cathedral and its crown steeple, rising out of the Old Town */}
      <g fill={`url(#${id}mid)`}>
        <rect x="690" y="176" width="26" height="124" />
        <path d="M688 178 Q703 146 718 178 L713 178 Q703 158 693 178 Z" />
        <path d="M700 152 l3 -16 l3 16 Z" />
        <rect x="716" y="214" width="40" height="86" />
        <path d="M716 214 l20 -12 l20 12 Z" />
      </g>
      {/* the volcanic crags of the Castle Rock, and the trees of Princes Street Gardens below it */}
      <g className="w-trim-stroke" fill="none" strokeWidth="1" opacity="0.7">
        <path d="M150 288 l14 -14 l8 6 l12 -16 M200 270 l10 -12 l8 4 l14 -18 M470 222 l14 8 l6 -6 l18 14 M520 246 l12 6 l8 -4 l16 14 M560 270 l10 4 l6 -2 l14 12" />
      </g>
      <g fill={`url(#${id}near)`}>
        {[128, 150, 176, 548, 574, 600, 626].map((x, i) => (
          <g key={x}>
            <rect x={x - 1.5} y={282 - (i % 3) * 3} width="3" height={18 + (i % 3) * 3} />
            <circle cx={x} cy={280 - (i % 3) * 3} r={9 + (i % 2) * 3} />
            <circle cx={x - 6} cy={286 - (i % 3) * 3} r={7} />
            <circle cx={x + 6} cy={285 - (i % 3) * 3} r={7} />
          </g>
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


const DRAW: Record<Scene, (p: { id: string }) => ReactNode> = {
  london: London,
  paris: Paris,
  castle: Castle,
  madrid: Madrid,
  tech: Tech,
  edinburgh: Edinburgh,
  oxford: Oxford,
  cambridge: Cambridge,
  delhi: Delhi,
  agra: Agra,
  kochi: Kochi,
  newyork: NewYork,
  dubai: Dubai,
  arabia: Arabia,
  tokyo: Tokyo,
  sydney: Sydney,
  cairo: Cairo,
  rome: Rome,
  rio: Rio,
  beijing: Beijing,
  seoul: Seoul,
  moscow: Moscow,
  istanbul: Istanbul,
  bali: Bali,
  kilimanjaro: Kilimanjaro,
  amsterdam: Amsterdam,
};

/**
 * On very wide screens "slice" would crop the top of the skyline (the London Eye and the
 * Elizabeth Tower got cut). There the whole drawing is shown instead ("meet") and the extra
 * districts drawn beyond the edges fill the sides.
 */
function useFit(ref: React.RefObject<SVGSVGElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      el.setAttribute(
        "preserveAspectRatio",
        height > 0 && width / height > 1440 / 300
          ? "xMidYMax meet"
          : "xMidYMax slice",
      );
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
}

/** The trees along each waterfront, chosen for the country: palms in Dubai, Cairo and Kochi, cherry blossom in Tokyo, cypresses in Rome. */
type Foliage = "round" | "palm" | "blossom" | "cypress";
const FOLIAGE: Partial<Record<Scene, Foliage | null>> = {
  dubai: "palm",
  cairo: "palm",
  kochi: "palm",
  tokyo: "blossom",
  rome: "cypress",
  madrid: "cypress",
  arabia: null,
  tech: null,
  rio: "palm",
  bali: "palm",
  istanbul: "cypress",
  kilimanjaro: null,
  beijing: "round",
  seoul: "round",
  moscow: "round",
  amsterdam: "round",
};

const TREE_SPOTS = (() => {
  const r = rng(91);
  const out: { x: number; h: number; s: number }[] = [];
  for (let x = -380; x < 1820; ) {
    const n = 2 + Math.floor(r() * 3);
    for (let k = 0; k < n; k++) out.push({ x: x + k * (11 + r() * 6), h: 0.8 + r() * 0.5, s: r() });
    x += 120 + r() * 160;
  }
  return out;
})();

function Tree({ kind, x, h, s, fill }: { kind: Foliage; x: number; h: number; s: number; fill: string }) {
  const base = 300;
  if (kind === "palm") {
    const top = base - 34 * h;
    const lean = (s - 0.5) * 8;
    return (
      <g fill={fill}>
        <path d={`M${x - 1.4} ${base} Q${x + lean * 0.4} ${base - 18 * h} ${x + lean} ${top} l2.2 0 Q${x + lean * 0.4 + 2} ${base - 18 * h} ${x + 1.4} ${base} Z`} />
        {[-1, 1].flatMap((d) => [
          <path key={`a${d}`} d={`M${x + lean} ${top} q${d * 7} -6 ${d * 15} 2 q${-d * 7} -3 ${-d * 15} -1 Z`} />,
          <path key={`b${d}`} d={`M${x + lean} ${top} q${d * 5} -9 ${d * 11} -10 q${-d * 4} 3 ${-d * 11} 9 Z`} />,
        ])}
      </g>
    );
  }
  if (kind === "cypress") {
    return (
      <g fill={fill}>
        <path d={`M${x} ${base - 38 * h} C${x + 6} ${base - 26 * h} ${x + 6} ${base - 6} ${x + 1.5} ${base} h-3 C${x - 6} ${base - 6} ${x - 6} ${base - 26 * h} ${x} ${base - 38 * h} Z`} />
      </g>
    );
  }
  const r = 7 + 4 * h;
  const cy = base - 10 - r * 0.9;
  return (
    <g>
      <g fill={fill}>
        <rect x={x - 1.3} y={cy} width="2.6" height={base - cy} />
        <circle cx={x} cy={cy - r * 0.3} r={r} />
        <circle cx={x - r * 0.7} cy={cy + r * 0.2} r={r * 0.75} />
        <circle cx={x + r * 0.7} cy={cy + r * 0.25} r={r * 0.72} />
      </g>
      {kind === "blossom" ? (
        <g fill="var(--w-blossom, #f6e7d6)" opacity="0.45">
          <circle cx={x - r * 0.3} cy={cy - r * 0.5} r={r * 0.55} />
          <circle cx={x + r * 0.5} cy={cy} r={r * 0.45} />
        </g>
      ) : null}
    </g>
  );
}

function Waterfront({ place, id }: { place: Scene; id: string }) {
  const kind = place in FOLIAGE ? FOLIAGE[place] : "round";
  if (!kind) return null;
  return (
    <g opacity="0.95">
      {TREE_SPOTS.map((t, i) => (
        <Tree key={i} kind={kind} x={t.x} h={t.h} s={t.s} fill={`url(#${id}near)`} />
      ))}
    </g>
  );
}

export function PlaceSkyline({
  place,
  className,
}: {
  place: Scene;
  className?: string;
}) {
  const id = useId().replace(/:/g, "");
  const Draw = DRAW[place];
  const ref = useRef<SVGSVGElement>(null);
  useFit(ref);
  return (
    <svg
      ref={ref}
      viewBox="0 0 1440 300"
      preserveAspectRatio="xMidYMax slice"
      overflow="visible"
      className={className}
      aria-hidden
    >
      <defs>
        {(["far", "mid", "near"] as const).map((k) => (
          <linearGradient
            key={k}
            id={`${id}${k}`}
            x1="0"
            y1="60"
            x2="0"
            y2="300"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0" style={{ stopColor: `var(--w-${k}-hi)` }} />
            <stop offset="1" style={{ stopColor: `var(--w-${k})` }} />
          </linearGradient>
        ))}
        <linearGradient id={`${id}haze`} x1="0" y1="0" x2="0" y2="1">
          <stop
            offset="0"
            style={{ stopColor: "var(--w-haze)", stopOpacity: 0 }}
          />
          <stop
            offset="1"
            style={{ stopColor: "var(--w-haze)", stopOpacity: 0.6 }}
          />
        </linearGradient>
      </defs>
      <Draw id={id} />
      <Waterfront place={place} id={id} />
      <rect
        x="-1600"
        y="180"
        width="4640"
        height="120"
        fill={`url(#${id}haze)`}
      />
    </svg>
  );
}

/** Slow ripples: short highlights that get longer and further apart towards the viewer. */
const RIPPLES = (() => {
  const r = rng(2026);
  return Array.from({ length: 70 }, () => {
    const depth = r(); // 0 at the far bank, 1 at the bottom of the screen
    const y = 4 + depth * depth * 94;
    return {
      x: r() * 100,
      y,
      w: 0.6 + depth * 5 * (0.4 + r()),
      o: 0.08 + depth * 0.16 * r() + 0.05,
      d: (r() * 6).toFixed(2),
      s: 6 + r() * 6,
    };
  });
})();

function Ripples() {
  return (
    <svg
      className="water-ripples"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden
    >
      {RIPPLES.map((p, i) => (
        <line
          key={i}
          x1={p.x}
          x2={p.x + p.w}
          y1={p.y}
          y2={p.y}
          stroke="var(--w-ripple)"
          strokeWidth={0.35 + (p.y / 100) * 0.9}
          strokeLinecap="round"
          strokeOpacity={p.o}
          vectorEffect="non-scaling-stroke"
          className="ripple"
          style={{ animationDelay: `-${p.d}s`, animationDuration: `${p.s}s` }}
        />
      ))}
    </svg>
  );
}

/** Keeps the tower clock on the learner's own time. */
function useTowerClock() {
  useEffect(() => {
    const set = () => {
      const n = new Date();
      const m = n.getMinutes() + n.getSeconds() / 60;
      document.documentElement.style.setProperty("--clock-m", `${m * 6}deg`);
      document.documentElement.style.setProperty(
        "--clock-h",
        `${((n.getHours() % 12) + m / 60) * 30}deg`,
      );
    };
    set();
    const id = window.setInterval(set, 10000);
    return () => window.clearInterval(id);
  }, []);
}

export function World() {
  useTowerClock();
  // The place follows the course (London for English, the royal castle for Chess), unless a city
  // was chosen in the Control Center.
  const course = useActiveCourse();
  const choice = useScene(course.id);
  const day = useDayNumber();
  const place = choice === "auto" ? placeForDay(course, day) : choice;
  // Tell the sky which place it is over, so Auto weather follows that place's climate.
  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.scene === place) return;
    root.dataset.scene = place;
    try {
      localStorage.setItem(SCENE_SEEN_KEY, place);
    } catch {}
    window.dispatchEvent(new Event("wisdawn:scene"));
  }, [place]);
  return (
    <div
      className="world pointer-events-none absolute inset-x-0 bottom-0"
      aria-hidden
    >
      <div className="world-city parallax-near">
        <PlaceSkyline place={place} className="w-skyline block h-full w-full" />
        {/* air between us and the far city: a low mist that takes the colour of the hour */}
        <div className="world-haze" />
      </div>
      {place === "arabia" ? (
        <div className="world-river">
          {/* heat shimmer over the far sand, and fine sand blowing off the crests */}
          <div className="desert-haze" />
          <DesertSands />
          <div className="desert-drift" />
        </div>
      ) : (
      <div className="world-river">
        <Embankment place={place} />
        <div className="water">
          <WaterCanvas />
          <div className="water-sky" />
          <div className="water-reflection">
            <PlaceSkyline place={place} className="block h-full w-full" />
          </div>
          <div className="water-reflection water-reflection-2">
            <PlaceSkyline place={place} className="block h-full w-full" />
          </div>
          <Ripples />
          <RiverLife scene={place} />
          <div className="glitter glitter-sun" />
          <div className="glitter glitter-moon" />
        </div>
      </div>
      )}
    </div>
  );
}

/**
 * The desert has no river: smooth sand dunes fill the front, layer on layer, with soft light on one face and
 * shadow on the other. Their colours follow the sky (gold by day, amber at sunset, blue-violet at night).
 */
function DesertSands() {
  // Each dune: its body, and the shadowed lee face that falls away from the sharp crest.
  const dunes = [
    { k: 1, body: "M0 20 C150 4 290 10 420 22 C560 4 700 -6 860 14 C1010 0 1180 4 1290 16 C1360 8 1410 10 1440 14 V200 H0 Z", lee: "M700 -2 C760 8 820 16 860 14 C820 24 760 26 700 -2 Z M1180 4 C1230 10 1270 14 1290 16 C1260 22 1220 20 1180 4 Z" },
    { k: 2, body: "M0 60 C140 34 320 28 520 56 C640 72 720 38 880 28 C1040 18 1220 44 1440 38 V200 H0 Z", lee: "M880 28 C960 34 1020 52 1060 76 C990 70 930 56 880 28 Z M320 30 C390 38 450 50 490 66 C430 62 370 50 320 30 Z" },
    { k: 3, body: "M0 110 C200 78 380 68 560 96 C760 126 900 78 1100 72 C1260 68 1360 86 1440 94 V200 H0 Z", lee: "M1100 72 C1180 82 1240 100 1270 124 C1200 116 1140 98 1100 72 Z M380 70 C450 80 500 96 530 116 C470 110 420 94 380 70 Z" },
    { k: 4, body: "M0 168 C240 134 460 130 700 150 C920 168 1140 126 1440 138 V200 H0 Z", lee: "M460 132 C560 138 640 152 690 176 C600 172 520 158 460 132 Z M1140 128 C1240 136 1320 154 1360 176 C1270 170 1200 154 1140 128 Z" },
  ];
  return (
    <svg className="desert-sands absolute inset-0 block h-full w-full" viewBox="0 0 1440 200" preserveAspectRatio="none" aria-hidden>
      <defs>
        {dunes.map(({ k }) => (
          <linearGradient key={k} id={`dune-${k}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={`var(--dune-${k}-lit)`} />
            <stop offset="0.55" stopColor={`var(--dune-${k}-mid)`} />
            <stop offset="1" stopColor={`var(--dune-${k}-shade)`} />
          </linearGradient>
        ))}
        {/* wind ripples: fine parallel waves pressed into the sand */}
        <pattern id="dune-ripples" width="64" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-4)">
          <path d="M0 5 C10 2 22 2 32 5 C42 8 54 8 64 5" fill="none" stroke="var(--dune-ripple)" strokeWidth="1.1" />
        </pattern>
        <linearGradient id="dune-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.35" stopColor="#fff" stopOpacity="1" />
        </linearGradient>
        <mask id="dune-ripple-mask">
          <rect width="1440" height="200" fill="url(#dune-fade)" />
        </mask>
      </defs>
      {dunes.map(({ k, body, lee }) => (
        <g key={k}>
          <path d={body} fill={`url(#dune-${k})`} />
          <path d={lee} className="desert-lee" />
          {k >= 3 ? <path d={body} fill="url(#dune-ripples)" mask="url(#dune-ripple-mask)" opacity={k === 4 ? 0.55 : 0.35} /> : null}
        </g>
      ))}
      {/* the sharp crest lines that make dunes read as dunes */}
      <g fill="none" strokeLinecap="round" className="desert-crests">
        <path d="M700 -2 C760 8 820 16 860 14" />
        <path d="M520 56 C640 72 720 38 880 28" />
        <path d="M560 96 C760 126 900 78 1100 72" />
        <path d="M240 148 C460 130 600 138 700 150" />
        <path d="M1000 140 C1080 130 1120 127 1140 128" />
      </g>
      {/* footprints winding down the near dune */}
      <g className="desert-steps">
        {Array.from({ length: 14 }, (_, i) => {
          const t = i / 13;
          const x = 980 + t * 220 + Math.sin(t * 5) * 18;
          const y = 142 + t * 52;
          return <ellipse key={i} cx={x + (i % 2 ? 4 : -4)} cy={y} rx={2.2 + t * 1.6} ry={1 + t * 0.6} />;
        })}
      </g>
      {/* dry desert scrub and a few stones */}
      <g className="desert-scrub">
        {[
          [150, 176, 1],
          [212, 184, 0.7],
          [1330, 168, 0.9],
          [1390, 182, 1.2],
          [820, 190, 0.8],
        ].map(([x, y, s]) => (
          <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
            <path d="M0 0 C-2 -8 -8 -12 -12 -14 M0 0 C1 -9 4 -14 8 -18 M0 0 C-1 -6 -1 -12 0 -16 M0 0 C3 -5 9 -8 14 -9 M0 0 C-4 -4 -10 -5 -15 -5" />
          </g>
        ))}
        {[
          [300, 190, 7],
          [1250, 186, 5],
          [640, 194, 4],
        ].map(([x, y, r]) => (
          <ellipse key={x} cx={x} cy={y} rx={r} ry={r * 0.55} className="desert-stone" />
        ))}
      </g>
      {/* sand catching the sun */}
      <g className="desert-spark">
        {[
          [260, 120],
          [610, 164],
          [890, 110],
          [1180, 160],
          [1300, 120],
          [420, 186],
          [1040, 184],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="1.2" style={{ animationDelay: `${i * 0.7}s` }} />
        ))}
      </g>
    </svg>
  );
}
