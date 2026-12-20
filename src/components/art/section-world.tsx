"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { sectionOf, type Section } from "@/lib/sections";
import { useActiveCourse } from "@/lib/active-course";
import { EnvironmentStage } from "@/components/environment/environment-stage";
import { useWorldChoice } from "@/lib/world-choice";
import { useScene } from "@/lib/scene-pref";

/**
 * The world behind each part of Wisdawn. The painted places of the active course's country (London and its
 * river for English, Paris for French, Dubai for Business...) are the default everywhere, drawn by World under the
 * live sky. Everything in Wisdawn is outdoors: only space and the ocean (realistic renders) and the Study Desk's
 * snowy winter evening replace the city. A world pinned in Settings applies everywhere; <html data-section> retints the menu, the
 * cards and the Dynamic Island to match.
 */
export function SectionWorld() {
  const pathname = usePathname();
  const course = useActiveCourse();
  const own = sectionOf(pathname);
  const chosen = useWorldChoice();
  // Space and Oceans put the whole app in space or under the sea, unless the learner picked a place in Explore.
  const placeChoice = useScene(course.id);
  const courseWorld: Section = placeChoice === "auto" && course.env ? course.env : "city";
  const auto: Section = own === "city" ? courseWorld : own;
  const section: Section = chosen === "auto" ? auto : chosen;
  useEffect(() => {
    document.documentElement.dataset.section = section;
    // Dark worlds switch the page itself to dark glass so every word stays readable.
    const main = document.getElementById("main");
    const dark = DARK.includes(section);
    main?.classList.toggle("dark", dark);
    main?.classList.toggle("world-dark", dark);
  }, [section, pathname]);
  const drawn = section === "space" || section === "ocean" || section === "desk";
  return (
    <AnimatePresence initial={false}>
      {drawn ? (
        <motion.div
          key={section}
          className="section-world pointer-events-none absolute inset-0 overflow-hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          aria-hidden
        >
          {section === "desk" ? <Desk /> : <EnvironmentStage id={section === "space" ? "space" : "ocean"} />}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

const DARK: Section[] = ["space", "ocean", "desk"];

/*
 * The Study Desk: a calm winter evening outdoors. Snow falls over soft white hills and pine woods, an old stone
 * college on the hill glows with warm windows, and the moon lights the frost. Painted like the city places.
 */
function Desk() {
  return (
    <div className="absolute inset-0 bg-[linear-gradient(180deg,#0e1640_0%,#22306e_48%,#5a6aa8_78%,#9aa7d4_100%)]">
      <span className="absolute right-[16%] top-[12%] size-[min(9vw,110px)] rounded-full bg-[#fff8e6] shadow-[0_0_80px_30px_rgb(255_248_230/0.35)]" />
      <div className="desk-stars absolute inset-x-0 top-0 h-[45%]" />
      <svg className="absolute inset-x-0 bottom-0 h-[62%] w-full" viewBox="0 0 1440 560" preserveAspectRatio="xMidYMax slice" aria-hidden>
        <defs>
          <linearGradient id="dk-far" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#c9d3f2" />
            <stop offset="1" stopColor="#8e9ccc" />
          </linearGradient>
          <linearGradient id="dk-mid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#e6ecff" />
            <stop offset="1" stopColor="#aab6e0" />
          </linearGradient>
          <linearGradient id="dk-near" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f7f9ff" />
            <stop offset="1" stopColor="#cdd6f2" />
          </linearGradient>
        </defs>
        {/* far snowy ridges */}
        <path d="M0 300 C180 230 330 250 480 270 C640 220 820 210 980 250 C1140 220 1300 230 1440 260 V560 H0 Z" fill="url(#dk-far)" />
        {/* the old college on the hill: towers, a hall, warm windows */}
        <g fill="#2a2f5a">
          <path d="M880 250 V170 L902 140 L924 170 V250 Z" />
          <path d="M960 250 V150 L986 112 L1012 150 V250 Z" />
          <rect x="904" y="190" width="70" height="62" />
          <path d="M904 190 L939 162 L974 190 Z" />
          <path d="M1012 250 V196 H1080 V250 Z" />
          <path d="M1012 196 L1046 172 L1080 196 Z" />
        </g>
        <g fill="#ffd27a" className="desk-windows">
          {[[912, 205], [930, 205], [948, 205], [912, 228], [948, 228], [976, 170], [988, 200], [1022, 210], [1044, 210], [1064, 210], [890, 200]].map(([x, y]) => (
            <rect key={`${x}-${y}`} x={x} y={y} width="8" height="12" rx="4" />
          ))}
        </g>
        <path d="M860 252 C900 244 1000 244 1100 252" stroke="#f2f5ff" strokeWidth="6" fill="none" />
        {/* pine woods */}
        <g fill="#1c2a4f">
          {[60, 120, 170, 240, 300, 1180, 1230, 1290, 1350, 1400].map((x, i) => (
            <path key={x} d={`M${x} ${330 - (i % 3) * 14} l-26 70 h16 l-20 46 h60 l-20 -46 h16 Z`} />
          ))}
        </g>
        <g fill="#eef3ff" opacity="0.9">
          {[60, 120, 170, 240, 300, 1180, 1230, 1290, 1350, 1400].map((x, i) => (
            <path key={x} d={`M${x} ${330 - (i % 3) * 14} l-10 26 q10 -6 20 0 Z`} />
          ))}
        </g>
        {/* middle and near snow fields */}
        <path d="M0 400 C220 350 420 372 640 392 C860 410 1080 360 1440 380 V560 H0 Z" fill="url(#dk-mid)" />
        <path d="M0 470 C260 440 520 456 760 470 C1000 484 1220 450 1440 462 V560 H0 Z" fill="url(#dk-near)" />
        {/* a lantern path up the hill */}
        <g fill="#ffd27a">
          {[420, 520, 640, 760, 860].map((x, i) => (
            <circle key={x} cx={x} cy={470 - i * 18} r="4" className="desk-lamp" />
          ))}
        </g>
      </svg>
      <div className="desk-snow absolute inset-0" />
      <div className="desk-snow desk-snow-far absolute inset-0" />
    </div>
  );
}
