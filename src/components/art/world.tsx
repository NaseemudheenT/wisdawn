"use client";

import { WaterCanvas } from "./water";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { courseFor, type Scene } from "@/lib/courses";
import { useScene } from "@/lib/scene-pref";
import { RiverLife } from "./river-life";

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

const DRAW: Record<Scene, (p: { id: string }) => ReactNode> = {
  london: London,
  paris: Paris,
  castle: Castle,
  madrid: Madrid,
  tech: Tech,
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
  const course = courseFor(usePathname()).scene;
  const choice = useScene();
  const place = choice === "auto" ? course : choice;
  const lamps = Array.from({ length: 10 }, (_, i) => i * 10 + 5);
  return (
    <div
      className="world pointer-events-none absolute inset-x-0 bottom-0"
      aria-hidden
    >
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
        </div>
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
    </div>
  );
}
