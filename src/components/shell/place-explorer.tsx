"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { Check, MapPin, Sparkles, Stamp, X } from "lucide-react";
import { courses, type Course, type Scene } from "@/lib/courses";
import { useActiveCourse, switchCourse } from "@/lib/active-course";
import { SCENE_INFO, SCENE_STORY, SCENES_BY_COURSE, WORLD_SCENES, setLife, setScene, stampVisited, useLife, useScene, useVisited } from "@/lib/scene-pref";
import { addCourse, myCourseIds } from "@/lib/my-courses";
import { useLearner } from "@/lib/learner-store";
import { useTheme } from "./preview";
import { cn } from "@/lib/cn";
import { SECTION_NAME } from "@/lib/sections";

const ENV_LABEL = Object.fromEntries(Object.entries(SECTION_NAME).map(([k, v]) => [k, v.toLowerCase()])) as Record<string, string>;

/**
 * The Place Explorer, opened from the View tile: every place in Wisdawn as a journey. The background changes
 * the moment a place is chosen, a short "arrival" plays, and each visit stamps the learner's passport.
 * Places of courses the learner has not chosen can be unlocked by adding that course.
 */
const SCENE_COUNTRY: Partial<Record<Scene, string>> = {
  delhi: "india",
  agra: "india",
  kochi: "india",
  newyork: "united states",
  dubai: "emirates",
  arabia: "emirates",
  tokyo: "japan",
  sydney: "australia",
  cairo: "egypt",
  rome: "italy",
};

const WORLD: Course = { id: "world", flag: "🌍", name: "Around the world", note: "Real places and their landmarks", live: true, scene: "delhi", country: "World", kind: "life" };

export function PlaceExplorer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const current = useActiveCourse();
  const s = useLearner();
  const mine = myCourseIds(s?.profile);
  const choice = useScene(current.id);
  const here: Scene = choice === "auto" ? current.scene : choice;
  // While the course's own world is showing, no place is "here".
  const inWorld = choice === "auto" && Boolean(current.env);
  const visited = useVisited();
  const life = useLife();
  const { phase } = useTheme();
  const [arrive, setArrive] = useState<Scene | null>(null);
  const inBrowser = useSyncExternalStore(noop, () => true, () => false);

  useEffect(() => {
    if (!open) return;
    // The place they are in counts as visited.
    if (!inWorld) stampVisited(here);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, here, inWorld, onClose]);

  const all = Object.keys(SCENE_INFO) as Scene[];
  const groups = courses
    .filter((c) => c.live)
    .sort((a, b) => Number(!mine.includes(a.id)) - Number(!mine.includes(b.id)) || Number(b.id === current.id) - Number(a.id === current.id))
    .map((c) => ({ course: c, places: SCENES_BY_COURSE[c.id] ?? [c.scene], unlocked: mine.includes(c.id) }));
  // Around the world: real countries and their landmarks, open to every course (the lessons stay the same).
  // The learner's own country comes first.
  const home = (s?.profile?.country ?? "").toLowerCase();
  const worldOrder = [...WORLD_SCENES].sort((a, b) => Number(!home.includes(SCENE_COUNTRY[a] ?? "~")) - Number(!home.includes(SCENE_COUNTRY[b] ?? "~")));
  groups.splice(1, 0, { course: WORLD, places: worldOrder, unlocked: true });

  const visit = (place: Scene, courseId: string) => {
    if (courseId === "world") {
      setScene(current.id, place);
      stampVisited(place);
      setArrive(place);
      window.setTimeout(() => {
        setArrive(null);
        onClose();
      }, 1500);
      return;
    }
    const c = courses.find((x) => x.id === courseId)!;
    if (!mine.includes(courseId)) addCourse(courseId);
    setScene(courseId, place);
    stampVisited(place);
    setArrive(place);
    window.setTimeout(() => {
      setArrive(null);
      onClose();
      if (courseId !== current.id) switchCourse(c.id);
    }, 1500);
  };

  // Rendered into <body>: inside the glass top bar a "fixed" overlay would be trapped in the bar's 50 px box
  // (backdrop filters make a new containing block), which is why Explore used to open as an invisible strip.
  if (!inBrowser) return null;
  return createPortal(
    <AnimatePresence>
      {open ? (
        <motion.div
          key="explorer"
          className="fixed inset-0 z-[70] overflow-y-auto bg-[#0b1230]/40 backdrop-blur-[3px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-label="Explore places"
          onClick={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            className="mx-auto my-4 w-[min(980px,calc(100vw-24px))] rounded-[30px] p-4 sm:my-8 sm:p-6 glass no-card-in"
            initial={{ y: 40, scale: 0.97, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 30, scale: 0.98, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
            <header className="flex flex-wrap items-center gap-3">
              <span className={cn("grid size-12 place-items-center rounded-2xl text-white", `cc-sky-${phase}`)}>
                <MapPin className="size-6" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="font-display text-h2 font-[700] leading-tight">Explore Wisdawn</h2>
                <p className="text-small font-semibold text-fg-2">
                  {choice === "auto" && current.env
                    ? `${current.name} takes place in the ${ENV_LABEL[current.env]}. Pick a real place to learn there instead.`
                    : `You are in ${SCENE_INFO[here].name}. Choose where your lessons take place.`}
                </p>
              </div>
              {choice !== "auto" && current.env ? (
                <button type="button" onClick={() => { setScene(current.id, "auto"); onClose(); }} className="inline-flex h-9 items-center rounded-full bg-brand px-3 text-small font-bold text-white">
                  Back to the {ENV_LABEL[current.env]}
                </button>
              ) : null}
              <span className="inline-flex h-9 items-center gap-1.5 rounded-full bg-hl-soft px-3 text-small font-bold">
                <Stamp className="size-4" aria-hidden />
                Passport {visited.filter((v) => all.includes(v)).length}/{all.length}
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={life}
                onClick={() => setLife(!life)}
                className={cn("inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-small font-bold transition-colors", life ? "bg-brand text-white" : "bg-subtle text-fg-2")}
                title="Boats, lanterns, traffic and lights"
              >
                <Sparkles className="size-4" aria-hidden />
                Live city {life ? "on" : "off"}
              </button>
              <button type="button" onClick={onClose} aria-label="Close" className="grid size-10 place-items-center rounded-full bg-subtle hover:bg-muted">
                <X className="size-5" aria-hidden />
              </button>
            </header>

            <div className="mt-5 grid gap-6">
              {groups.map(({ course, places, unlocked }) => (
                <section key={course.id}>
                  <h3 className="mb-2.5 flex items-center gap-2 font-display text-h3 font-[650]">
                    <span aria-hidden>{course.flag}</span>
                    {course.name}
                    {!unlocked ? <span className="rounded-full bg-subtle px-2 py-0.5 text-caption font-bold text-fg-2">Not in your courses</span> : null}
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {places.map((p, i) => {
                      const isHere = !inWorld && p === here && (course.id === current.id || course.id === "world");
                      const stamped = visited.includes(p);
                      return (
                        <motion.button
                          key={p}
                          type="button"
                          onClick={() => !isHere && visit(p, course.id)}
                          initial={{ opacity: 0, y: 16 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.05 * i + 0.05, type: "spring", stiffness: 320, damping: 28 }}
                          whileHover={{ y: -4 }}
                          whileTap={{ scale: 0.98 }}
                          aria-current={isHere || undefined}
                          className={cn(
                            "group relative flex flex-col overflow-hidden rounded-[22px] border-2 text-left transition-colors",
                            isHere ? "border-ink" : "border-line hover:border-line-strong",
                            !unlocked && "opacity-80",
                          )}
                        >
                          <span className={cn("cc-sky relative block h-28 overflow-hidden", `cc-sky-${phase}`, "cc-wx-clear")}>
                            <span className="cc-sky-orb" aria-hidden />
                            <span className="cc-sky-cloud c1" aria-hidden />
                            <span className="cc-sky-cloud c2" aria-hidden />
                            <span className="absolute bottom-2 left-3 text-[44px] leading-none drop-shadow-[0_4px_10px_rgb(0_0_0/0.3)] transition-transform duration-300 group-hover:scale-110" aria-hidden>
                              {SCENE_INFO[p].icon}
                            </span>
                            {course.id === "world" && home.includes(SCENE_COUNTRY[p] ?? "~") ? (
                              <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-bold text-[#1c1f5e]">Your country</span>
                            ) : null}
                            {stamped ? (
                              <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-bold text-[#1c1f5e]">
                                <Stamp className="size-3" aria-hidden />
                                Stamped
                              </span>
                            ) : null}
                          </span>
                          <span className="flex flex-1 flex-col gap-2 bg-elevated/70 p-3">
                            <span className="flex items-center justify-between gap-2">
                              <span className="font-display text-lead font-[650]">{SCENE_INFO[p].name}</span>
                              {isHere ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-ink px-2 py-0.5 text-[11px] font-bold text-white">
                                  <Check className="size-3" strokeWidth={3} aria-hidden />
                                  Here
                                </span>
                              ) : null}
                            </span>
                            <span className="text-small font-medium leading-snug text-fg-2">{SCENE_STORY[p].line}</span>
                            <span className="flex flex-wrap gap-1">
                              {SCENE_STORY[p].sights.map((x) => (
                                <span key={x} className="rounded-full bg-subtle px-2 py-0.5 text-[11px] font-bold text-fg-2">
                                  {x}
                                </span>
                              ))}
                            </span>
                            <span className={cn("mt-auto pt-1 text-small font-bold", isHere ? "text-fg-3" : "text-ink")}>
                              {isHere ? "You are here" : unlocked ? `Travel to ${SCENE_INFO[p].name}` : `Add ${course.name} and travel`}
                            </span>
                          </span>
                        </motion.button>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          </motion.div>

          {/* Arrival: the sky sweeps across, the place's name appears, then the new view is behind every page. */}
          <AnimatePresence>
            {arrive ? (
              <motion.div
                key="arrive"
                className={cn("fixed inset-0 z-[80] grid place-items-center text-white", `cc-sky-${phase}`)}
                initial={{ clipPath: "circle(0% at 50% 50%)" }}
                animate={{ clipPath: "circle(75% at 50% 50%)" }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                aria-live="assertive"
              >
                <motion.div className="text-center" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.25 }}>
                  <p className="text-[64px] leading-none" aria-hidden>
                    {SCENE_INFO[arrive].icon}
                  </p>
                  <p className="mt-3 text-small font-bold uppercase tracking-[0.2em] text-white/80">Welcome to</p>
                  <p className="font-display text-[44px] font-[700] leading-tight [text-shadow:0_4px_24px_rgb(0_0_0/0.3)]">{SCENE_INFO[arrive].name}</p>
                  <p className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-small font-bold">
                    <Stamp className="size-4" aria-hidden />
                    Passport stamped
                  </p>
                </motion.div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}

const noop = () => () => {};
