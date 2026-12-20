"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { courses, type Course } from "@/lib/courses";
import { courseOfPath, learnHref, setActiveCourse } from "@/lib/active-course";
import { islandNotice } from "@/lib/live-activity";
import { addCourse } from "@/lib/my-courses";
import { SCENE_INFO } from "@/lib/scene-pref";
import { CourseIcon } from "@/components/ui/glyph";

const TONE: Record<string, [string, string]> = {
  english: ["#1f6feb", "#3b2fd8"],
  french: ["#2456e8", "#e8344f"],
  spanish: ["#e8361f", "#ffb400"],
  chess: ["#3a2a6e", "#120c2e"],
  coding: ["#00b894", "#0f4c5c"],
  money: ["#1a7f5a", "#0d2b3e"],
  business: ["#b8862b", "#2a1a4a"],
  technology: ["#00a3ff", "#1b1464"],
  space: ["#3b2a8f", "#05030f"],
  oceans: ["#0a8fb8", "#021a33"],
  body: ["#e0485f", "#3a0d2a"],
  climate: ["#2f9e5e", "#0a3a5a"],
  civics: ["#f08a24", "#3d1f6b"],
  thinking: ["#7b61ff", "#1a1040"],
};

/**
 * The course change: a wave of the new course's colours sweeps over the screen, the flag and the place rise
 * in, the app switches everything to the new course underneath, and the wave opens onto the new world.
 * Pages shared by every course (Home, Practice) stay where they are and change their content; a page that
 * belonged to the old course goes to the new course's lessons.
 */
export function CourseSwitch() {
  const router = useRouter();
  const pathname = usePathname();
  const path = useRef(pathname);
  useEffect(() => {
    path.current = pathname;
  }, [pathname]);
  const [to, setTo] = useState<Course | null>(null);
  const [origin, setOrigin] = useState({ x: 50, y: 10 });

  useEffect(() => {
    let last = { x: 50, y: 10 };
    const onDown = (e: PointerEvent) => {
      last = { x: (e.clientX / window.innerWidth) * 100, y: (e.clientY / window.innerHeight) * 100 };
    };
    const onSwitch = (e: Event) => {
      const { id, to: target } = (e as CustomEvent<{ id: string; to?: string }>).detail;
      const c = courses.find((x) => x.id === id);
      if (!c) return;
      setOrigin(last);
      setTo(c);
      const calm = document.documentElement.classList.contains("calm-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.setTimeout(
        () => {
          addCourse(c.id);
          setActiveCourse(c.id);
          islandNotice("", `Now in ${c.name}`);
          const here = path.current;
          const dest = target ?? (courseOfPath(here) && courseOfPath(here) !== c.id ? learnHref(c) : null);
          if (dest && dest !== here) router.push(dest);
        },
        calm ? 0 : 520,
      );
      window.setTimeout(() => setTo(null), calm ? 250 : 1450);
    };
    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("wisdawn:switch-course", onSwitch);
    return () => {
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("wisdawn:switch-course", onSwitch);
    };
  }, [router]);

  const [a, b] = to ? (TONE[to.id] ?? TONE.english) : TONE.english;
  return (
    <AnimatePresence>
      {to ? (
        <motion.div
          key={to.id}
          className="pointer-events-none fixed inset-0 z-[95] grid place-items-center text-white"
          style={{ background: `radial-gradient(120% 120% at ${origin.x}% ${origin.y}%, ${a}, ${b})` }}
          initial={{ clipPath: `circle(0% at ${origin.x}% ${origin.y}%)` }}
          animate={{ clipPath: `circle(150% at ${origin.x}% ${origin.y}%)` }}
          exit={{ clipPath: `circle(0% at 50% 50%)`, opacity: 0.6 }}
          transition={{ duration: 0.55, ease: [0.7, 0, 0.2, 1] }}
          aria-live="assertive"
          role="status"
        >
          {/* light streaks rushing past, like travelling to another place */}
          <div className="course-streaks" aria-hidden />
          <div className="relative text-center">
            <motion.p className="text-[88px] leading-none drop-shadow-[0_10px_30px_rgb(0_0_0/0.35)]" initial={{ scale: 0.3, rotate: -18, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ delay: 0.18, type: "spring", stiffness: 260, damping: 16 }} aria-hidden>
              <CourseIcon id={to.id} size={40} />
            </motion.p>
            <motion.p className="mt-4 font-display text-[44px] font-[800] leading-none [text-shadow:0_6px_30px_rgb(0_0_0/0.3)]" initial={{ y: 24, opacity: 0, letterSpacing: "0.3em" }} animate={{ y: 0, opacity: 1, letterSpacing: "0em" }} transition={{ delay: 0.28, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}>
              {to.name}
            </motion.p>
            <motion.p className="mt-3 inline-flex items-center gap-2 rounded-full bg-white/18 px-4 py-1.5 text-small font-bold backdrop-blur" initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.42 }}>
              <span aria-hidden>{SCENE_INFO[to.scene].icon}</span>
              Your lessons, practice and world are now {to.name}
            </motion.p>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
