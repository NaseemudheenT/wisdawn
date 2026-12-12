import type { PieceSet } from "./board-3d-themes";

/**
 * Wisdawn's own drawn Staunton pieces for the 2D board (45 × 45 units), with a finish for
 * each set: ivory and ebony, glass, gold, matte, neon, wood, marble and royal pearl.
 */

const BASE =
  "M10.5 39.5h24a1.6 1.6 0 0 0 1.6-1.6v-1.2a2.2 2.2 0 0 0-2.2-2.2H11.1a2.2 2.2 0 0 0-2.2 2.2v1.2a1.6 1.6 0 0 0 1.6 1.6z";

const SHAPES: Record<string, string[]> = {
  p: [
    BASE,
    "M13.5 34.6c1-3.6 3.6-5.8 5.6-6.8h6.8c2 1 4.6 3.2 5.6 6.8z",
    "M19 28c0-3 1.4-5.8 1.7-7.7h3.6c.3 1.9 1.7 4.7 1.7 7.7z",
    "M16.8 20.4c0-1.3 1-2.2 2.3-2.2h6.8c1.3 0 2.3.9 2.3 2.2s-1 2.2-2.3 2.2h-6.8c-1.3 0-2.3-.9-2.3-2.2z",
    "M22.5 8a5.4 5.4 0 1 1 0 10.8 5.4 5.4 0 0 1 0-10.8z",
  ],
  r: [
    BASE,
    "M12.3 34.6c1-2.6 3-4.2 5.2-4.7h10c2.2.5 4.2 2.1 5.2 4.7z",
    "M16.3 30.3l1.3-13.8h9.8l1.3 13.8z",
    "M14.6 16.9c0-1.2.9-2 2-2h11.8c1.1 0 2 .8 2 2s-.9 2-2 2H16.6c-1.1 0-2-.8-2-2z",
    "M14.2 14.9V7.6h3.4v2.7h3.1V7.6h3.6v2.7h3.1V7.6h3.4v7.3z",
  ],
  b: [
    BASE,
    "M12.8 34.6c1-2.8 3.2-4.4 5.4-5h8.6c2.2.6 4.4 2.2 5.4 5z",
    "M18.6 29.6c.5-3 1.4-5.6 1.9-8h4c.5 2.4 1.4 5 1.9 8z",
    "M15.8 21c0-1.2.9-2 2-2h9.4c1.1 0 2 .8 2 2s-.9 2-2 2h-9.4c-1.1 0-2-.8-2-2z",
    "M22.5 6.4c-4.1 3-6.6 6.9-6.6 10.3 0 1.4.6 2.3 1.6 2.3h10c1 0 1.6-.9 1.6-2.3 0-3.4-2.5-7.3-6.6-10.3z",
    "M22.5 2.6a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6z",
  ],
  n: [
    BASE,
    "M12.8 34.6c1-2.6 3-4.2 5.2-4.7h10c2.2.5 4.2 2.1 5.2 4.7z",
    "M16.6 30c-.6-3.2.6-5.6 2.7-7.6 1.4-1.4 1.3-2.9.1-3.7-1.7.9-4 1.7-5.8 1.4-1.5-.2-2.3-1.5-1.8-2.8.6-1.8 2.7-3.6 4.7-5.6 1.4-1.4 2.2-3 2.6-4.7l1.5-1.9.7 2.1c2.6.3 5.2 1.7 7 4.1 2.4 3.2 3.2 7.5 2.8 11.7-.3 2.9-.7 5.1-.3 8z",
  ],
  q: [
    BASE,
    "M12.3 34.6c1-2.8 3.3-4.6 5.7-5.2h9c2.4.6 4.7 2.4 5.7 5.2z",
    "M17.4 30.6c.6-5 1.6-9.6 3-14h4.2c1.4 4.4 2.4 9 3 14z",
    "M15.4 17.2c0-1.2.9-2 2-2h10.2c1.1 0 2 .8 2 2s-.9 2-2 2H17.4c-1.1 0-2-.8-2-2z",
    "M14.6 15.6 13 8l2.8 3.3L17.5 6l2.5 4.3L22.5 5l2.5 5.3L27.5 6l1.7 5.3L32 8l-1.6 7.6z",
    "M13 6.3a1.6 1.6 0 1 1 0 3.2 1.6 1.6 0 0 1 0-3.2zM17.5 4.3a1.6 1.6 0 1 1 0 3.2 1.6 1.6 0 0 1 0-3.2zM22.5 3.2a1.7 1.7 0 1 1 0 3.4 1.7 1.7 0 0 1 0-3.4zM27.5 4.3a1.6 1.6 0 1 1 0 3.2 1.6 1.6 0 0 1 0-3.2zM32 6.3a1.6 1.6 0 1 1 0 3.2 1.6 1.6 0 0 1 0-3.2z",
  ],
  k: [
    BASE,
    "M12.3 34.6c1-2.8 3.3-4.6 5.7-5.2h9c2.4.6 4.7 2.4 5.7 5.2z",
    "M17.4 30.6c.6-5 1.6-9.6 3-14h4.2c1.4 4.4 2.4 9 3 14z",
    "M15.4 17.2c0-1.2.9-2 2-2h10.2c1.1 0 2 .8 2 2s-.9 2-2 2H17.4c-1.1 0-2-.8-2-2z",
    "M15.6 15.2c-.6-3.6 2-6.6 6.9-6.6s7.5 3 6.9 6.6z",
    "M21.4 1.4h2.2v2.3h2.3v2.2h-2.3v3.4h-2.2V5.9h-2.3V3.7h2.3z",
  ],
};

/** Small details drawn over the body: the bishop's cut, the knight's eye and mane. */
const DETAIL: Record<string, string> = {
  b: "M24.6 10.2l-3.9 4.6",
  n: "M22.8 9.4c3.4 1.2 6.3 4.6 6.8 10.1",
};

type Finish = {
  top: string;
  mid: string;
  low: string;
  line: string;
  detail: string;
  glow?: string;
  alpha?: number;
};

const FINISH: Record<PieceSet, { w: Finish; b: Finish }> = {
  classic: {
    w: {
      top: "#fffaf0",
      mid: "#eadfc6",
      low: "#c4ae84",
      line: "#5c4626",
      detail: "#7a6240",
    },
    b: {
      top: "#4a4a50",
      mid: "#18181b",
      low: "#050506",
      line: "#000000",
      detail: "#6a6a72",
    },
  },
  glass: {
    w: {
      top: "#ffffff",
      mid: "#e6f6fb",
      low: "#b9dbe6",
      line: "#ffffff",
      detail: "#ffffff",
      alpha: 0.62,
    },
    b: {
      top: "#5a6470",
      mid: "#20252c",
      low: "#0b0d10",
      line: "#9fb3c4",
      detail: "#9fb3c4",
      alpha: 0.82,
    },
  },
  gold: {
    w: {
      top: "#fff0b3",
      mid: "#e0aa3e",
      low: "#8a5a12",
      line: "#5e3d0b",
      detail: "#fff4c4",
    },
    b: {
      top: "#4a4a50",
      mid: "#141416",
      low: "#040405",
      line: "#6a6a72",
      detail: "#d9aa45",
    },
  },
  matte: {
    w: {
      top: "#f7f7f5",
      mid: "#e6e6e2",
      low: "#c9c9c3",
      line: "#7d7d78",
      detail: "#9a9a95",
    },
    b: {
      top: "#36363a",
      mid: "#1e1e21",
      low: "#121214",
      line: "#5a5a60",
      detail: "#6a6a70",
    },
  },
  neon: {
    w: {
      top: "#ffffff",
      mid: "#bfe8ff",
      low: "#5cc4ff",
      line: "#e8f8ff",
      detail: "#ffffff",
      glow: "#33bbff",
    },
    b: {
      top: "#2a4f86",
      mid: "#0e2342",
      low: "#06142a",
      line: "#3aa6ff",
      detail: "#3aa6ff",
      glow: "#1f6fd1",
    },
  },
  wood: {
    w: {
      top: "#f4d6a4",
      mid: "#dcb379",
      low: "#a9773f",
      line: "#5c3a16",
      detail: "#7a5228",
    },
    b: {
      top: "#6b3a1e",
      mid: "#3b2014",
      low: "#1a0c05",
      line: "#0d0602",
      detail: "#8a5a34",
    },
  },
  marble: {
    w: {
      top: "#ffffff",
      mid: "#eceae4",
      low: "#c8c6bf",
      line: "#6f7377",
      detail: "#9aa1a5",
    },
    b: {
      top: "#4b525a",
      mid: "#23272b",
      low: "#0f1113",
      line: "#000000",
      detail: "#8c9a9c",
    },
  },
  royal: {
    w: {
      top: "#ffffff",
      mid: "#f4eee2",
      low: "#d9cfba",
      line: "#b8862a",
      detail: "#d4a537",
    },
    b: {
      top: "#3a3444",
      mid: "#15151d",
      low: "#060609",
      line: "#d4a537",
      detail: "#d4a537",
    },
  },
};

export function PieceSvg({
  type,
  white,
  set,
  id,
}: {
  type: string;
  white: boolean;
  set: PieceSet;
  id: string;
}) {
  const f = FINISH[set][white ? "w" : "b"];
  const g = `${id}-${set}-${white ? "w" : "b"}`;
  return (
    <svg
      viewBox="0 0 45 45"
      className="chess-svg"
      aria-hidden
      style={
        f.glow
          ? {
              filter: `drop-shadow(0 0 3px ${f.glow}) drop-shadow(0 0 8px ${f.glow})`,
            }
          : undefined
      }
    >
      <defs>
        <linearGradient id={g} x1="0.15" y1="0" x2="0.85" y2="1">
          <stop offset="0" stopColor={f.top} />
          <stop offset="0.45" stopColor={f.mid} />
          <stop offset="1" stopColor={f.low} />
        </linearGradient>
      </defs>
      <g
        fill={`url(#${g})`}
        stroke={f.line}
        strokeWidth={0.9}
        strokeLinejoin="round"
        fillOpacity={f.alpha ?? 1}
      >
        {SHAPES[type].map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
      {DETAIL[type] ? (
        <path
          d={DETAIL[type]}
          fill="none"
          stroke={f.detail}
          strokeWidth={1.1}
          strokeLinecap="round"
          opacity={0.85}
        />
      ) : null}
      {type === "n" ? (
        <circle cx={17.6} cy={12.6} r={1} fill={f.detail} />
      ) : null}
    </svg>
  );
}
