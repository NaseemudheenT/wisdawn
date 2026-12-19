"use client";

import { useEffect, useMemo } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { sectionOf, type Section } from "@/lib/sections";
import { useActiveCourse } from "@/lib/active-course";

/**
 * The world behind each part of Wisdawn. The course city is the default (drawn by World); the classroom, the
 * library, space, the ocean, the lab, the business district and planet Earth each have their own scene. Moving
 * between them cross-fades with a soft zoom, and <html data-section> retints the menu, the cards and the
 * Dynamic Island to match.
 */
export function SectionWorld() {
  const pathname = usePathname();
  const course = useActiveCourse();
  // Pages with their own world keep it; everywhere else the active course decides (Space puts the whole
  // app in space, Oceans under the sea, Money in the financial district).
  const own = sectionOf(pathname);
  const section: Section = own === "city" && course.world ? course.world : own;
  useEffect(() => {
    document.documentElement.dataset.section = section;
    // Dark worlds (space, the ocean, the library, the business district at dusk, Earth from orbit) switch the
    // page itself to dark glass so every word stays readable; the frame around it keeps the time of day.
    const main = document.getElementById("main");
    const dark = DARK.includes(section);
    main?.classList.toggle("dark", dark);
    main?.classList.toggle("world-dark", dark);
  }, [section, pathname]);
  return (
    <AnimatePresence>
      {section !== "city" ? (
        <motion.div
          key={section}
          className="section-world pointer-events-none absolute inset-0 overflow-hidden"
          initial={{ opacity: 0, scale: 1.08, filter: "blur(10px)" }}
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          exit={{ opacity: 0, scale: 0.96, filter: "blur(8px)" }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          aria-hidden
        >
          <Scene section={section} />
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

const DARK: Section[] = ["space", "ocean", "library", "business", "earth", "studio"];

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function Scene({ section }: { section: Exclude<Section, "city"> }) {
  switch (section) {
    case "space":
      return <Space />;
    case "ocean":
      return <Ocean />;
    case "classroom":
      return <Classroom />;
    case "library":
      return <Library />;
    case "lab":
      return <Lab />;
    case "business":
      return <Business />;
    case "earth":
      return <Earth />;
    case "studio":
      return <Studio />;
  }
}

/* Space: deep sky, nebulae, a ringed planet, the Moon going round the Earth, and a comet. */
function Space() {
  const stars = useMemo(() => {
    const r = rng(7);
    return Array.from({ length: 140 }, () => ({ x: r() * 100, y: r() * 100, s: r() < 0.1 ? 2.2 : 1 + r(), d: r() * 4 }));
  }, []);
  return (
    <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_70%_10%,#2a1660_0%,#0b0a2a_45%,#03040f_100%)]">
      <div className="absolute inset-0 bg-[radial-gradient(40%_30%_at_20%_70%,rgb(255_80_160/0.18),transparent),radial-gradient(35%_28%_at_80%_30%,rgb(80_160_255/0.2),transparent)]" />
      {stars.map((st, i) => (
        <span key={i} className="sw-star" style={{ left: `${st.x}%`, top: `${st.y}%`, width: st.s, height: st.s, animationDelay: `${st.d}s` }} />
      ))}
      <svg className="absolute right-[8%] top-[14%] w-[min(34vw,360px)]" viewBox="0 0 200 120">
        <defs>
          <radialGradient id="sw-sat" cx="0.35" cy="0.35">
            <stop offset="0" stopColor="#ffe3a8" />
            <stop offset="1" stopColor="#c58a3a" />
          </radialGradient>
        </defs>
        <ellipse cx="100" cy="60" rx="92" ry="20" fill="none" stroke="#e8c98a" strokeOpacity="0.7" strokeWidth="5" transform="rotate(-14 100 60)" />
        <circle cx="100" cy="60" r="38" fill="url(#sw-sat)" />
        <path d="M14 70 A92 20 -14 0 0 186 46" fill="none" stroke="#f3dcaa" strokeOpacity="0.9" strokeWidth="5" transform="rotate(-14 100 60)" />
      </svg>
      <div className="absolute bottom-[12%] left-[10%] size-[min(26vw,260px)]">
        <div className="size-full rounded-full bg-[radial-gradient(circle_at_35%_35%,#7fd3ff,#1f6fd6_45%,#0a2a6a)] shadow-[0_0_60px_10px_rgb(80_160_255/0.35)]" />
        <div className="sw-orbit absolute -inset-[40%]">
          <span className="absolute left-1/2 top-0 size-[14%] -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_35%_35%,#fff,#b9bcc8)]" />
        </div>
      </div>
      <span className="sw-comet" />
    </div>
  );
}

/* Ocean: sunlight from the surface, rays, rising bubbles, a school of fish, a whale and swaying kelp. */
function Ocean() {
  const bubbles = useMemo(() => {
    const r = rng(11);
    return Array.from({ length: 26 }, () => ({ x: r() * 100, s: 4 + r() * 10, d: r() * 9, t: 7 + r() * 8 }));
  }, []);
  return (
    <div className="absolute inset-0 bg-[linear-gradient(180deg,#7fe0ff_0%,#1aa0d8_18%,#0a5e9c_45%,#06325e_75%,#031a35_100%)]">
      <div className="sw-rays absolute inset-0" />
      {bubbles.map((b, i) => (
        <span key={i} className="sw-bubble" style={{ left: `${b.x}%`, width: b.s, height: b.s, animationDelay: `${b.d}s`, animationDuration: `${b.t}s` }} />
      ))}
      <svg className="sw-whale absolute top-[30%] w-[min(40vw,460px)]" viewBox="0 0 300 110" fill="#03213f" opacity="0.55">
        <path d="M10 60 C40 20 140 10 210 40 C240 52 260 50 276 30 C280 46 276 60 266 66 C280 74 290 90 294 104 C276 92 260 86 244 84 C200 100 120 104 70 90 C40 82 18 76 10 60 Z" />
      </svg>
      {[0, 1, 2].map((k) => (
        <svg key={k} className="sw-fish absolute w-[120px]" style={{ top: `${44 + k * 9}%`, animationDelay: `${-k * 6}s` }} viewBox="0 0 120 40" fill="#bdf3ff" opacity="0.6">
          {[0, 1, 2, 3, 4].map((f) => (
            <path key={f} transform={`translate(${f * 22} ${(f % 2) * 12})`} d="M0 8 C6 2 14 2 18 8 C14 14 6 14 0 8 Z M18 8 L24 3 L24 13 Z" />
          ))}
        </svg>
      ))}
      <svg className="absolute bottom-0 left-0 h-[34vh] w-full" viewBox="0 0 1440 300" preserveAspectRatio="none">
        {Array.from({ length: 22 }, (_, i) => (
          <path key={i} className="sw-kelp" style={{ animationDelay: `${-(i % 5) * 0.7}s`, transformOrigin: `${30 + i * 66}px 300px` }} d={`M${30 + i * 66} 300 C${10 + i * 66} 220 ${60 + i * 66} 160 ${30 + i * 66} ${90 + (i % 4) * 25}`} stroke="#0d6b4f" strokeWidth="10" fill="none" strokeLinecap="round" opacity="0.75" />
        ))}
        <path d="M0 300 V270 C200 250 400 285 620 268 C860 250 1100 285 1440 262 V300 Z" fill="#06213d" />
      </svg>
    </div>
  );
}

/* Classroom: a wall, a big window showing the sky of the time of day, a board with today's lesson, a clock,
   a globe and rows of desks. A beam of sunlight moves across the room. */
function Classroom() {
  return (
    <div className="absolute inset-0 bg-[linear-gradient(180deg,#f3e6d0_0%,#e9d6b8_62%,#b98d5d_62%,#a27748_100%)] dark:bg-[linear-gradient(180deg,#2b2436_0%,#231d2e_62%,#3b2a1f_62%,#2e2018_100%)]">
      <div className="sw-window absolute left-[6%] top-[10%] h-[42%] w-[24%] overflow-hidden rounded-md border-[10px] border-[#8a6a45] dark:border-[#4a3a2a]">
        <div className="sky-in-window absolute inset-0" />
        <div className="absolute inset-y-0 left-1/2 w-[8px] -translate-x-1/2 bg-[#8a6a45] dark:bg-[#4a3a2a]" />
        <div className="absolute inset-x-0 top-1/2 h-[8px] -translate-y-1/2 bg-[#8a6a45] dark:bg-[#4a3a2a]" />
      </div>
      <div className="absolute left-[36%] top-[12%] h-[36%] w-[46%] rounded-md border-[10px] border-[#9b7a52] bg-[#1f4d3a] shadow-[inset_0_0_60px_rgb(0_0_0/0.35)] dark:border-[#4a3a2a]">
        <svg className="absolute inset-0 size-full" viewBox="0 0 400 200" preserveAspectRatio="xMidYMid meet">
          <g fill="none" stroke="#f4f1e6" strokeWidth="2.2" strokeLinecap="round" opacity="0.85" className="sw-chalk">
            <path d="M40 50 h90 M40 80 h150 M40 110 h120" />
            <circle cx="300" cy="90" r="40" />
            <path d="M300 50 v80 M260 90 h80" opacity="0.6" />
            <path d="M40 150 q30 -20 60 0 t60 0 t60 0" />
          </g>
        </svg>
      </div>
      <div className="absolute right-[7%] top-[13%] size-[min(8vw,80px)] rounded-full border-[6px] border-[#5a4632] bg-[#fffaf0]">
        <span className="sw-hand-long absolute left-1/2 top-1/2 h-[40%] w-[3px] origin-bottom -translate-x-1/2 -translate-y-full rounded bg-[#2a2a2a]" />
        <span className="absolute left-1/2 top-1/2 h-[28%] w-[4px] origin-bottom -translate-x-1/2 -translate-y-full rotate-[120deg] rounded bg-[#2a2a2a]" />
      </div>
      <svg className="absolute bottom-0 left-0 h-[42%] w-full" viewBox="0 0 1440 300" preserveAspectRatio="xMidYMax slice" fill="#7a5532" opacity="0.9">
        {[0, 1, 2].map((row) =>
          Array.from({ length: 6 }, (_, c) => {
            const x = 90 + c * 220 + row * 40;
            const y = 120 + row * 60;
            return (
              <g key={`${row}-${c}`}>
                <rect x={x} y={y} width={150 - row * -10} height="14" rx="3" />
                <rect x={x + 10} y={y + 14} width="8" height={60 - row * 10} />
                <rect x={x + 130} y={y + 14} width="8" height={60 - row * 10} />
              </g>
            );
          }),
        )}
      </svg>
      <div className="sw-beam absolute inset-0" />
    </div>
  );
}

/* Library: tall shelves of coloured books, warm lamps that glow brighter at night, and drifting dust. */
function Library() {
  const shelves = useMemo(() => {
    const r = rng(23);
    const colours = ["#8c2f39", "#2f5d8c", "#3f7d4a", "#b8862a", "#5b3f8c", "#a4512b", "#2b6b6b", "#7a6a2b"];
    return Array.from({ length: 7 }, (_, row) => {
      const books: { x: number; w: number; h: number; c: string }[] = [];
      let x = 0;
      while (x < 1440) {
        const w = 14 + r() * 16;
        books.push({ x, w, h: 60 + r() * 26, c: colours[Math.floor(r() * colours.length)] });
        x += w + 2;
      }
      return { y: 40 + row * 130, books };
    });
  }, []);
  return (
    <div className="absolute inset-0 bg-[linear-gradient(180deg,#3a2416,#26170d)]">
      <svg className="absolute inset-0 size-full" viewBox="0 0 1440 960" preserveAspectRatio="xMidYMid slice">
        {shelves.map((sh, i) => (
          <g key={i}>
            {sh.books.map((b, k) => (
              <rect key={k} x={b.x} y={sh.y + 96 - b.h} width={b.w} height={b.h} fill={b.c} opacity="0.85" rx="2" />
            ))}
            <rect x="0" y={sh.y + 96} width="1440" height="14" fill="#5a3a22" />
          </g>
        ))}
      </svg>
      <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_40%,transparent,rgb(20_10_4/0.75))]" />
      {[20, 50, 80].map((x, i) => (
        <span key={x} className="sw-lamp" style={{ left: `${x}%`, animationDelay: `${i * 0.7}s` }} />
      ))}
      <div className="sw-dust absolute inset-0" />
    </div>
  );
}

/* Lab: a clean grid, a slowly turning DNA helix and glassware with bubbling liquid. */
function Lab() {
  return (
    <div className="absolute inset-0 bg-[linear-gradient(160deg,#eaf6ff,#d6e8f7_55%,#c3d9ee)] dark:bg-[linear-gradient(160deg,#0b1a2b,#0e2236_55%,#081626)]">
      <div className="absolute inset-0 bg-[linear-gradient(rgb(40_120_200/0.08)_1px,transparent_1px),linear-gradient(90deg,rgb(40_120_200/0.08)_1px,transparent_1px)] bg-[size:40px_40px]" />
      <svg className="sw-helix absolute right-[8%] top-[10%] h-[70%]" viewBox="0 0 80 400">
        {Array.from({ length: 20 }, (_, i) => {
          const y = 10 + i * 19;
          const a = Math.sin(i * 0.6) * 30;
          return (
            <g key={i}>
              <line x1={40 - a} y1={y} x2={40 + a} y2={y} stroke="#7aa6d6" strokeWidth="2" opacity="0.6" />
              <circle cx={40 - a} cy={y} r="5" fill="#2f9bff" />
              <circle cx={40 + a} cy={y} r="5" fill="#ff6fa5" />
            </g>
          );
        })}
      </svg>
      <svg className="absolute bottom-[6%] left-[8%] w-[min(40vw,420px)]" viewBox="0 0 300 160">
        <path d="M30 20 h30 v40 l30 80 h-90 l30 -80 Z" fill="rgb(255 255 255 / 0.35)" stroke="#6b8fb6" strokeWidth="2" />
        <path d="M14 120 l12 -30 h38 l12 30 Z" fill="#2fd4a0" opacity="0.8" />
        <rect x="140" y="40" width="34" height="100" rx="6" fill="rgb(255 255 255 / 0.35)" stroke="#6b8fb6" strokeWidth="2" />
        <rect x="142" y="90" width="30" height="48" rx="5" fill="#7a5cff" opacity="0.8" />
        <path d="M220 60 h30 v30 a30 30 0 1 1 -30 0 Z" fill="rgb(255 255 255 / 0.35)" stroke="#6b8fb6" strokeWidth="2" />
        <circle cx="235" cy="122" r="22" fill="#ffb020" opacity="0.8" />
        {[0, 1, 2, 3].map((k) => (
          <circle key={k} className="sw-labbubble" style={{ animationDelay: `${k * 0.5}s` }} cx={44 + k * 4} cy="110" r="3" fill="#fff" />
        ))}
      </svg>
    </div>
  );
}

/* Business district: glass towers at dusk with a market ticker running past. */
function Business() {
  const towers = useMemo(() => {
    const r = rng(41);
    return Array.from({ length: 16 }, (_, i) => ({ x: i * 92 + r() * 20, w: 56 + r() * 30, h: 180 + r() * 360 }));
  }, []);
  return (
    <div className="absolute inset-0 bg-[linear-gradient(180deg,#1b2a5a_0%,#5a3f8c_45%,#f08a5d_80%,#ffc46b_100%)] dark:bg-[linear-gradient(180deg,#050a22,#121a44_60%,#2a1f4a)]">
      <svg className="absolute bottom-0 left-0 h-[70%] w-full" viewBox="0 0 1440 600" preserveAspectRatio="xMidYMax slice">
        {towers.map((t, i) => (
          <g key={i}>
            <rect x={t.x} y={600 - t.h} width={t.w} height={t.h} fill="#141c3c" opacity="0.92" />
            {Array.from({ length: Math.floor(t.h / 22) }, (_, k) => (
              <rect key={k} className={k % 6 === 2 ? "sw-win" : undefined} x={t.x + 6} y={600 - t.h + 10 + k * 22} width={t.w - 12} height="5" fill="#ffd27a" opacity={k % 3 ? 0.35 : 0.6} />
            ))}
          </g>
        ))}
      </svg>
      <div className="absolute inset-x-0 bottom-[30%] h-7 overflow-hidden bg-black/45 backdrop-blur-sm">
        <div className="sw-ticker flex h-full items-center gap-10 whitespace-nowrap text-[13px] font-bold text-white/90">
          {["Revenue", "Profit", "Interest", "Savings", "Inflation", "Budget", "Cash flow", "Assets", "Shares", "Dividends", "Revenue", "Profit", "Interest", "Savings", "Inflation", "Budget"].map((w, i) => (
            <span key={i}>
              {w} <span className={i % 3 ? "text-[#4cd964]" : "text-[#ff6b6b]"}>{i % 3 ? "▲" : "▼"}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* Planet Earth: the blue planet turning in its glow of atmosphere. */
function Earth() {
  return (
    <div className="absolute inset-0 bg-[radial-gradient(80%_70%_at_50%_100%,#0a3a7a,#04112e_60%,#020617)]">
      <div className="absolute left-1/2 top-[58%] size-[min(80vw,820px)] -translate-x-1/2 rounded-full shadow-[0_0_120px_30px_rgb(80_170_255/0.35)]">
        <div className="sw-earth size-full overflow-hidden rounded-full" />
      </div>
    </div>
  );
}

/* Studio (reels): a dark stage with sweeping spotlights and soft lens lights. */
function Studio() {
  const r = rng(29);
  const lights = Array.from({ length: 18 }, () => ({ x: r() * 100, y: r() * 100, s: 30 + r() * 90, d: r() * 8, h: r() > 0.5 ? "#ff5a8a" : "#7c6cf0" }));
  return (
    <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_0%,#2a1236_0%,#120a1c_55%,#07050c_100%)]">
      {lights.map((l, i) => (
        <span key={i} className="sw-bokeh" style={{ left: `${l.x}%`, top: `${l.y}%`, width: l.s, height: l.s, background: l.h, animationDelay: `${-l.d}s` }} />
      ))}
      <span className="sw-spot sw-spot-a" />
      <span className="sw-spot sw-spot-b" />
      <div className="absolute inset-x-0 bottom-0 h-[22%] bg-[linear-gradient(to_top,#05030a,transparent)]" />
    </div>
  );
}
