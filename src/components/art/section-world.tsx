"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { sectionOf, type Section } from "@/lib/sections";
import { useActiveCourse } from "@/lib/active-course";
import { EnvironmentStage } from "@/components/environment/environment-stage";
import { useWorldChoice } from "@/lib/world-choice";
import { useScene } from "@/lib/scene-pref";
import type { EnvId } from "@/lib/environments";

/**
 * The world behind each part of Wisdawn. Each course has a rendered environment (`env` in lib/courses.ts) that
 * fills the app while it is active; pages with a world of their own (classes, books, reels...) keep theirs, and a
 * place picked in Explore shows that place instead. Worlds are drawn by the environment engine. A world chosen in Settings applies everywhere. Moving
 * between worlds is a short cross-fade, and <html data-section> retints the menu, the cards and the
 * Dynamic Island to match.
 */
export function SectionWorld() {
  const pathname = usePathname();
  const course = useActiveCourse();
  // Pages with their own world keep it; everywhere else the active course decides (Space puts the whole
  // app in space, Oceans under the sea, Money in the financial district).
  const own = sectionOf(pathname);
  const chosen = useWorldChoice();
  // The course's own world (library for languages, laboratory for coding, ...) unless the learner chose one of
  // the course's real places in Explore, which then shows instead.
  const placeChoice = useScene(course.id);
  const courseWorld: Section = placeChoice === "auto" ? (course.env ?? course.world ?? "city") : "city";
  const auto: Section = own === "city" ? courseWorld : own;
  const section: Section = chosen === "auto" || chosen === "home" ? auto : (SECTION_OF[chosen] ?? auto);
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
    // No entrance animation on first paint: the world is simply there. Changing worlds cross-fades.
    <AnimatePresence initial={false}>
      {section !== "city" ? (
        <motion.div
          key={section}
          className="section-world pointer-events-none absolute inset-0 overflow-hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          aria-hidden
        >
          <EnvironmentStage id={ENV_OF[section]} />
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

const DARK: Section[] = ["space", "ocean", "library", "business", "earth", "studio", "forest"];
const ENV_OF: Record<Exclude<Section, "city">, EnvId> = {
  classroom: "classroom",
  library: "library",
  space: "space",
  ocean: "ocean",
  lab: "laboratory",
  business: "business",
  earth: "earth",
  studio: "studio",
  forest: "forest",
};
const SECTION_OF: Partial<Record<EnvId, Section>> = { classroom: "classroom", library: "library", space: "space", ocean: "ocean", laboratory: "lab", business: "business", earth: "earth", studio: "studio", forest: "forest" };
