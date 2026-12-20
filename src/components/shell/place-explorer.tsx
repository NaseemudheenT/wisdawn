"use client";

import { useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { Check, MapPin, Search, Sparkles, Stamp, X } from "lucide-react";
import { useState } from "react";
import type { Scene } from "@/lib/courses";
import { useActiveCourse, switchCourse } from "@/lib/active-course";
import { COUNTRIES, SCENE_INFO, SCENE_STORY, SCENES_BY_COURSE, setLife, setScene, stampVisited, useLife, useScene, useVisited } from "@/lib/scene-pref";
import { addCourse, myCourseIds } from "@/lib/my-courses";
import { useLearner } from "@/lib/learner-store";
import { useTheme } from "./preview";
import { cn } from "@/lib/cn";
import { Glyph } from "@/components/ui/glyph";

/**
 * The Place Explorer, opened from the View tile: every place in Wisdawn as a journey. The background changes
 * the moment a place is chosen, a short "arrival" plays, and each visit stamps the learner's passport.
 * Places of courses the learner has not chosen can be unlocked by adding that course.
 */
type Group = { id: string; flag: string; name: string; places: Scene[]; note?: string };
const BEYOND = [
  { id: "space", flag: "🪐", name: "Space", line: "Earth, the Moon and the space station from orbit, with the 3D Solar System." },
  { id: "oceans", flag: "🌊", name: "The ocean", line: "A living coral reef and the dive from the surface to the deepest trench." },
];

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
  const [q, setQ] = useState("");
  // Your course's backgrounds come first and alone, so the choice stays simple; the whole world is one tap away.
  const [wide, setWide] = useState(false);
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
  // Your course's places first, then every real place grouped by country (your own country first, then A to Z),
  // then the places that belong to a course (the royal castle, the tech city), then space and the ocean.
  const home = (s?.profile?.country ?? "").toLowerCase();
  const own: Group = { id: current.id, flag: current.flag, name: `${current.name}: your course`, places: SCENES_BY_COURSE[current.id] ?? [current.scene] };
  const countries: Group[] = [...COUNTRIES]
    .sort((a, b) => Number(!home.includes(a.match)) - Number(!home.includes(b.match)))
    .map((c) => ({ id: c.name, flag: c.flag, name: c.name, places: c.places, note: home.includes(c.match) ? "Your country" : undefined }));
  const extra: Group = { id: "course-places", flag: "✨", name: "Course worlds", places: (["castle", "tech"] as Scene[]).filter((p) => !own.places.includes(p)) };
  const needle = q.trim().toLowerCase();
  const match = (p: Scene, g: Group) => !needle || SCENE_INFO[p].name.toLowerCase().includes(needle) || g.name.toLowerCase().includes(needle) || SCENE_STORY[p].sights.some((x) => x.toLowerCase().includes(needle));
  const groups = (wide || needle ? [own, ...countries, extra] : [own]).map((g) => ({ ...g, places: g.places.filter((p) => match(p, g)) })).filter((g) => g.places.length > 0);

  // Choosing a place changes the world behind every page at once: no arrival animation, the panel just closes.
  const visit = (place: Scene) => {
    const owner = Object.entries(SCENES_BY_COURSE).find(([, list]) => list.includes(place) && (place === "castle" || place === "tech"))?.[0];
    if (owner && owner !== current.id) {
      if (!mine.includes(owner)) addCourse(owner);
      setScene(owner, place);
      switchCourse(owner);
    } else setScene(current.id, place);
    stampVisited(place);
    onClose();
  };
  const goBeyond = (id: string) => {
    if (!mine.includes(id)) addCourse(id);
    setScene(id, "auto");
    switchCourse(id);
    onClose();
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
                <h2 className="font-display text-h2 font-[700] leading-tight">{wide ? "Places around the world" : `Places for ${current.name}`}</h2>
                <p className="text-small font-semibold text-fg-2">
                  {inWorld ? `${current.name} takes place in ${current.env === "space" ? "space" : "the ocean"}. Pick a real place to learn there instead.` : `You are in ${SCENE_INFO[here].name}. Choose where your lessons take place.`}
                </p>
              </div>
              {choice !== "auto" && current.env ? (
                <button type="button" onClick={() => { setScene(current.id, "auto"); onClose(); }} className="inline-flex h-9 items-center rounded-full bg-brand px-3 text-small font-bold text-white">
                  Back to {current.env === "space" ? "space" : "the ocean"}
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

            <label className="mt-4 flex h-11 items-center gap-2 rounded-full bg-subtle px-4">
              <Search className="size-4 text-fg-3" aria-hidden />
              <span className="sr-only">Find a place or country</span>
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a place, country or landmark" className="min-w-0 flex-1 bg-transparent text-small font-semibold outline-none placeholder:text-fg-3" />
            </label>

            <div className="mt-5 grid gap-6">
              {groups.map(({ id: gid, flag, name: gname, places, note }) => (
                <section key={gid}>
                  <h3 className="mb-2.5 flex items-center gap-2 font-display text-h3 font-[650]">
                    <Glyph e={flag} size={16} />
                    {gname}
                    {note ? <span className="rounded-full bg-subtle px-2 py-0.5 text-caption font-bold text-fg-2">{note}</span> : null}
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {places.map((p) => {
                      const isHere = !inWorld && p === here;
                      const stamped = visited.includes(p);
                      return (
                        <motion.button
                          key={p}
                          type="button"
                          onClick={() => !isHere && visit(p)}
                          whileTap={{ scale: 0.98 }}
                          aria-current={isHere || undefined}
                          className={cn(
                            "group relative flex flex-col overflow-hidden rounded-[22px] border-2 text-left transition-colors",
                            isHere ? "border-ink" : "border-line hover:border-line-strong",
                          )}
                        >
                          <span className={cn("cc-sky relative block h-28 overflow-hidden", `cc-sky-${phase}`, "cc-wx-clear")}>
                            <span className="cc-sky-orb" aria-hidden />
                            <span className="cc-sky-cloud c1" aria-hidden />
                            <span className="cc-sky-cloud c2" aria-hidden />
                            <span className="absolute bottom-2 left-3 text-[44px] leading-none drop-shadow-[0_4px_10px_rgb(0_0_0/0.3)] transition-transform duration-300 group-hover:scale-110" aria-hidden>
                              {SCENE_INFO[p].icon}
                            </span>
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
                              {isHere ? "You are here" : `Travel to ${SCENE_INFO[p].name}`}
                            </span>
                          </span>
                        </motion.button>
                      );
                    })}
                  </div>
                </section>
              ))}
              {!wide && !needle ? (
                <button type="button" onClick={() => setWide(true)} className="glass inline-flex h-12 items-center justify-center gap-2 rounded-full px-5 font-bold">
                  <MapPin className="size-4" aria-hidden /> Explore places around the world
                </button>
              ) : null}
              {(wide && !needle) || (needle && "space ocean sea reef".includes(needle)) ? (
                <section>
                  <h3 className="mb-2.5 flex items-center gap-2 font-display text-h3 font-[650]">
                    <Glyph e="🌌" size={16} />
                    Beyond the cities
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {BEYOND.map((b) => (
                      <button key={b.id} type="button" onClick={() => goBeyond(b.id)} aria-current={current.id === b.id || undefined} className={cn("flex items-center gap-3 rounded-[22px] border-2 bg-elevated/70 p-4 text-left", current.id === b.id ? "border-ink" : "border-line hover:border-line-strong")}>
                        <span className="text-[40px] leading-none" aria-hidden>
                          <Glyph e={b.flag} size={18} />
                        </span>
                        <span className="min-w-0">
                          <span className="block font-display text-lead font-[650]">{b.name}</span>
                          <span className="block text-small font-medium leading-snug text-fg-2">{b.line}</span>
                          <span className="mt-1 block text-small font-bold text-ink">{current.id === b.id ? "You are here" : `Go to ${b.name.toLowerCase()}`}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                </section>
              ) : null}
            </div>
          </motion.div>

        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}

const noop = () => () => {};
