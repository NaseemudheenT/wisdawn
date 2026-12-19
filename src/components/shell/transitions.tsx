"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { languageByCode } from "@/lib/languages";
import { readActiveCourseId } from "@/lib/active-course";
import { readLearner } from "@/lib/learner-store";
import { myCourseIds } from "@/lib/my-courses";
import { SCENE_INFO, setScene } from "@/lib/scene-pref";
import type { Scene } from "@/lib/courses";

const PHASE_WORD: Record<string, string> = { morning: "Good morning", day: "Good afternoon", evening: "Good evening", night: "Good night" };

/** The place each language's country is drawn as (where Wisdawn has it). */
export const LANGUAGE_PLACE: Partial<Record<string, Scene>> = {
  hi: "delhi",
  ml: "kochi",
  ta: "kochi",
  te: "delhi",
  kn: "kochi",
  mr: "delhi",
  bn: "delhi",
  gu: "delhi",
  pa: "delhi",
  ur: "delhi",
  ar: "dubai",
  ja: "tokyo",
  it: "rome",
};

/**
 * Two moments of change across the whole app:
 * - when the sky moves to morning, afternoon, evening or night, a wash of the new sky sweeps out from the sun's
 *   side and the greeting changes;
 * - when Wisdawn's language changes, the new language's name rises in its own script and the background
 *   travels to that language's country (Hindi to New Delhi, Malayalam to Kochi, Arabic to Dubai…).
 */
export function Transitions() {
  const [phase, setPhase] = useState<string | null>(null);
  const [lang, setLang] = useState<string | null>(null);
  const first = useRef(true);

  useEffect(() => {
    const html = document.documentElement;
    let last = html.dataset.phase;
    const calm = () => html.classList.contains("calm-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches;
    const obs = new MutationObserver(() => {
      const now = html.dataset.phase;
      if (!now || now === last) return;
      last = now;
      if (first.current || calm()) return;
      setPhase(now);
      window.setTimeout(() => setPhase(null), 1500);
    });
    obs.observe(html, { attributes: true, attributeFilter: ["data-phase"] });
    const t = window.setTimeout(() => (first.current = false), 1500);
    const onLang = (e: Event) => {
      const code = String((e as CustomEvent).detail);
      const place = LANGUAGE_PLACE[code];
      if (place) {
        const s = readLearner();
        const course = readActiveCourseId() ?? myCourseIds(s.profile)[0] ?? "english";
        setScene(course, place);
      }
      if (calm()) return;
      setLang(code);
      window.setTimeout(() => setLang(null), 1700);
    };
    window.addEventListener("wisdawn:language", onLang);
    return () => {
      obs.disconnect();
      window.clearTimeout(t);
      window.removeEventListener("wisdawn:language", onLang);
    };
  }, []);

  const l = lang ? languageByCode(lang) : null;
  const place = lang ? LANGUAGE_PLACE[lang] : undefined;
  return (
    <AnimatePresence>
      {phase ? (
        <motion.div
          key={`p-${phase}`}
          className={`pointer-events-none fixed inset-0 z-[96] grid place-items-center cc-sky-${phase}`}
          initial={{ clipPath: "circle(0% at 82% 12%)", opacity: 0.9 }}
          animate={{ clipPath: "circle(160% at 82% 12%)", opacity: [0.9, 0.85, 0] }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.4, ease: [0.4, 0, 0.2, 1], opacity: { times: [0, 0.55, 1], duration: 1.4 } }}
          aria-live="polite"
        >
          <motion.p className="font-display text-[40px] font-[800] text-white [text-shadow:0_6px_30px_rgb(0_0_0/0.3)]" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15 }}>
            {PHASE_WORD[phase] ?? ""}
          </motion.p>
        </motion.div>
      ) : null}
      {l ? (
        <motion.div
          key={`l-${l.code}`}
          className="pointer-events-none fixed inset-0 z-[96] grid place-items-center bg-[radial-gradient(120%_120%_at_50%_0%,#5b3fd8,#1a1452)] text-white"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 1, 0] }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.6, times: [0, 0.2, 0.75, 1] }}
          aria-live="polite"
        >
          <div className="text-center" dir={l.dir}>
            <motion.p className="font-display text-[64px] font-[800] leading-none" initial={{ scale: 0.6, opacity: 0, filter: "blur(8px)" }} animate={{ scale: 1, opacity: 1, filter: "blur(0px)" }} transition={{ delay: 0.15, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}>
              {l.native}
            </motion.p>
            <motion.p className="mt-3 text-small font-bold text-white/85" initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.4 }}>
              {place ? `${SCENE_INFO[place].icon} ${SCENE_INFO[place].name}` : l.english}
            </motion.p>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
