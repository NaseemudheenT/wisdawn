"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "motion/react";
import { ArrowRight, CalendarCheck, Sparkles } from "lucide-react";
import { TEACHER_LIST, teacherFor, type Teacher, type TeacherId } from "@/lib/teachers";
import { courses } from "@/lib/courses";
import { openWis } from "@/components/wis/wis";
import { BuddyOrb } from "@/components/wis/buddy/buddy-orb";
import "@/components/wis/buddy/wis-buddy.css";
import { TeacherPortrait } from "./teacher-portrait";

/** The world behind each teacher's portrait: drawn for what they teach (no photos, no borrowed art). */
export function TeacherScene({ id }: { id: TeacherId }) {
  if (id === "luna")
    return (
      <svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden>
        <defs>
          <linearGradient id="ts-luna" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1B2B7A" />
            <stop offset="55%" stopColor="#3B4FC4" />
            <stop offset="100%" stopColor="#7C8CF0" />
          </linearGradient>
          <radialGradient id="ts-luna-g" cx="70%" cy="30%" r="50%">
            <stop offset="0%" stopColor="#BFD0FF" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#BFD0FF" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="400" height="260" fill="url(#ts-luna)" />
        <rect width="400" height="260" fill="url(#ts-luna-g)" />
        {/* speech bubbles and letters from many scripts, floating */}
        <g fill="#ffffff" fillOpacity="0.12">
          <rect x="30" y="40" width="92" height="46" rx="18" />
          <path d="M52 84 L48 98 L64 86 Z" />
          <rect x="286" y="120" width="86" height="40" rx="16" />
          <path d="M350 158 L356 170 L340 160 Z" />
        </g>
        <g fill="#E0E7FF" fillOpacity="0.55" fontFamily="var(--font-display)" fontWeight="700">
          <text x="50" y="71" fontSize="20">Hello</text>
          <text x="300" y="147" fontSize="18">Hola</text>
          <text x="300" y="62" fontSize="26" fillOpacity="0.35">Aa</text>
          <text x="40" y="190" fontSize="22" fillOpacity="0.3">Bonjour</text>
          <text x="330" y="226" fontSize="24" fillOpacity="0.3">こんにちは</text>
        </g>
        <path d="M0 230 C80 212 140 222 200 214 C270 206 330 218 400 208 L400 260 L0 260 Z" fill="#0F1A55" opacity="0.6" />
      </svg>
    );
  if (id === "nova")
    return (
      <svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden>
        <defs>
          <radialGradient id="ts-nova" cx="50%" cy="20%" r="90%">
            <stop offset="0%" stopColor="#3B3FA8" />
            <stop offset="55%" stopColor="#151A52" />
            <stop offset="100%" stopColor="#070A22" />
          </radialGradient>
        </defs>
        <rect width="400" height="260" fill="url(#ts-nova)" />
        {/* a lab grid, an atom and a planet */}
        <g stroke="#8EA2FF" strokeOpacity="0.14">
          {Array.from({ length: 11 }, (_, i) => (
            <line key={`v${i}`} x1={i * 40} y1="0" x2={i * 40} y2="260" />
          ))}
          {Array.from({ length: 7 }, (_, i) => (
            <line key={`h${i}`} x1="0" y1={i * 40} x2="400" y2={i * 40} />
          ))}
        </g>
        <g transform="translate(330 70)" fill="none" stroke="#A5B4FC" strokeOpacity="0.55" strokeWidth="1.4">
          <ellipse rx="42" ry="14" />
          <ellipse rx="42" ry="14" transform="rotate(60)" />
          <ellipse rx="42" ry="14" transform="rotate(-60)" />
          <circle r="5" fill="#C7D2FE" stroke="none" />
        </g>
        <circle cx="62" cy="64" r="30" fill="#4F46E5" opacity="0.55" />
        <ellipse cx="62" cy="64" rx="48" ry="9" fill="none" stroke="#C7D2FE" strokeOpacity="0.45" strokeWidth="2" />
        <g fill="#ffffff">
          {[
            [120, 30],
            [210, 18],
            [260, 50],
            [30, 150],
            [370, 170],
            [160, 80],
            [240, 110],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={i % 3 ? 1 : 1.6} opacity={0.7} />
          ))}
        </g>
        <text x="28" y="222" fill="#C7D2FE" fillOpacity="0.35" fontSize="20" fontFamily="var(--font-display)" fontWeight="700">
          E = mc²
        </text>
        <text x="300" y="236" fill="#C7D2FE" fillOpacity="0.3" fontSize="18" fontFamily="var(--font-display)" fontWeight="700">
          f(x)
        </text>
      </svg>
    );
  return (
    <svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden>
      <defs>
        <linearGradient id="ts-ella" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0B3A66" />
          <stop offset="60%" stopColor="#1E6FA8" />
          <stop offset="100%" stopColor="#F3B86B" />
        </linearGradient>
      </defs>
      <rect width="400" height="260" fill="url(#ts-ella)" />
      {/* a city skyline at golden hour and a rising chart */}
      <g fill="#0A2545" opacity="0.75">
        <rect x="0" y="180" width="34" height="80" />
        <rect x="38" y="150" width="28" height="110" />
        <rect x="70" y="196" width="40" height="64" />
        <rect x="290" y="160" width="30" height="100" />
        <rect x="324" y="130" width="26" height="130" />
        <rect x="354" y="176" width="46" height="84" />
      </g>
      <g fill="#FDE68A" opacity="0.5">
        {[
          [44, 160],
          [52, 176],
          [330, 142],
          [338, 160],
          [296, 176],
          [362, 190],
        ].map(([x, y], i) => (
          <rect key={i} x={x} y={y} width="4" height="5" />
        ))}
      </g>
      <polyline points="24,120 80,104 130,112 186,80 240,88 300,52 372,34" fill="none" stroke="#FDE68A" strokeOpacity="0.7" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="372" cy="34" r="5" fill="#FDE68A" />
    </svg>
  );
}

function TeacherCard({ t, recommended }: { t: Teacher; recommended: string | null }) {
  const [hover, setHover] = useState(false);
  return (
    <motion.article
      className="group glass relative flex flex-col overflow-hidden rounded-[26px]"
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 320, damping: 24 }}
      onHoverStart={() => setHover(true)}
      onHoverEnd={() => setHover(false)}
    >
      <div className="relative h-[220px] overflow-hidden">
        <TeacherScene id={t.id} />
        <div className="absolute inset-x-0 bottom-0 flex justify-center">
          <TeacherPortrait id={t.id} mood={hover ? "speaking" : "idle"} size={168} className="drop-shadow-[0_18px_30px_rgb(4_8_30/0.55)] transition-transform duration-500 group-hover:scale-[1.03]" />
        </div>
        <div className="absolute left-3 top-3 rounded-full bg-[#060a1f]/55 px-3 py-1.5 text-white ring-1 ring-white/15 backdrop-blur-md">
          <p className="font-display text-[17px] font-bold leading-none">{t.name}</p>
          <p className="mt-0.5 text-[11.5px] font-semibold text-white/75">{t.role}</p>
        </div>
        {recommended ? (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#F5C451] px-2.5 py-1 text-[11.5px] font-extrabold text-[#2a1d00]">
            <Sparkles className="size-3.5" aria-hidden /> For {recommended}
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-small font-semibold text-fg-2">{t.style}</p>
        <ul className="mt-3 flex flex-wrap gap-1.5" aria-label={`What ${t.name} helps with`}>
          {t.offers.slice(0, 3).map((o) => (
            <li key={o} className="rounded-full bg-subtle px-2.5 py-1 text-caption font-bold text-fg-2">
              {o}
            </li>
          ))}
        </ul>
        <Link href={`/wis?teacher=${t.id}`} className="mt-4 inline-flex h-11 items-center justify-center gap-2 self-start rounded-full px-5 text-small font-bold text-white transition-transform active:scale-[0.97]" style={{ background: `linear-gradient(135deg, ${t.hue}, #4338CA)` }}>
          Start a session with {t.name} <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    </motion.article>
  );
}

/**
 * Home: Wisdawn's AI teaching team. Luna, Nova and Ella each open a real teaching session in Wis AI (the same
 * assistant, with their own way of teaching), and Wis plans the week across all three as the study advisor.
 */
export function TeachingTeam({ courseId }: { courseId?: string }) {
  const c = courses.find((x) => x.id === courseId);
  const lead = teacherFor(courseId, c?.kind);
  return (
    <section aria-labelledby="team-h" className="grid gap-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 id="team-h" className="font-display text-h2 font-[700] leading-tight">
            Your AI teaching team
          </h2>
          <p className="text-small font-semibold text-fg-2">Three AI teachers and Wis, your study advisor. Choose who teaches you today.</p>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {TEACHER_LIST.map((t) => (
          <TeacherCard key={t.id} t={t} recommended={t.id === lead.id && c ? c.name : null} />
        ))}
        <motion.article className="glass relative flex flex-col overflow-hidden rounded-[26px]" whileHover={{ y: -4 }} transition={{ type: "spring", stiffness: 320, damping: 24 }}>
          <div className="wb relative grid h-[220px] place-items-center overflow-hidden bg-[radial-gradient(120%_90%_at_50%_0%,#252a7a_0%,#0c0f33_60%,#05070f_100%)]">
            <span className="wb-blob" style={{ left: "-20%", top: "-20%", width: 220, height: 220, background: "#4F46E5" }} aria-hidden />
            <span className="wb-blob" style={{ right: "-20%", bottom: "-25%", width: 220, height: 220, background: "#0EA5E9" }} aria-hidden />
            <BuddyOrb size={120} />
            <div className="absolute left-3 top-3 rounded-full bg-[#060a1f]/55 px-3 py-1.5 text-white ring-1 ring-white/15 backdrop-blur-md">
              <p className="font-display text-[17px] font-bold leading-none">Wis</p>
              <p className="mt-0.5 text-[11.5px] font-semibold text-white/75">Your study advisor</p>
            </div>
          </div>
          <div className="flex flex-1 flex-col p-4">
            <p className="text-small font-semibold text-fg-2">Plans your week across all three teachers, fits in revision and moves things when you fall behind. You approve every plan.</p>
            <button
              type="button"
              onClick={() => openWis("Be my study advisor: look at my courses and progress, and make me a realistic plan for this week with who teaches each session (Luna for languages, Nova for science and technology, Ella for life skills) and time for revision. Ask me before anything is final.", true)}
              className="mt-auto inline-flex h-11 items-center justify-center gap-2 self-start rounded-full bg-brand px-5 text-small font-bold text-white transition-transform active:scale-[0.97]"
            >
              <CalendarCheck className="size-4" aria-hidden /> Plan my week with Wis
            </button>
          </div>
        </motion.article>
      </div>
    </section>
  );
}
