"use client";

import { useEffect, useState } from "react";
import { AnimatePresence } from "motion/react";
import { Play } from "lucide-react";
import { releasedFilms, type WisFilm } from "@/lib/wis-films";
import { FilmPlayer, filmDate } from "./film-player";

/** Planet maps for the posters (Solar System Scope, CC BY 4.0, credited on the Terms page; Pluto: NASA). */
const MAPS: Record<string, string> = {
  Mercury: "/worlds/space/maps/2k/mercury.webp",
  Earth: "/worlds/space/maps/2k/earth.webp",
  Mars: "/worlds/space/maps/2k/mars.webp",
  Jupiter: "/worlds/space/maps/2k/jupiter.webp",
  Saturn: "/worlds/space/maps/2k/saturn.webp",
  Uranus: "/worlds/space/maps/2k/uranus.webp",
  Neptune: "/worlds/space/maps/2k/neptune.webp",
  Pluto: "/worlds/space/maps/pluto.webp",
  home: "/worlds/space/maps/2k/earth.webp",
};

/** A film's poster: the world it is most about, lit from one side against deep space (or the black hole's glow). */
function Poster({ film, big }: { film: WisFilm; big?: boolean }) {
  const counts = new Map<string, number>();
  for (const s of film.shots) counts.set(s.name, (counts.get(s.name) ?? 0) + s.ms);
  const star = [...counts.entries()].sort((x, y) => y[1] - x[1])[0][0];
  const map = MAPS[star];
  return (
    <div className="absolute inset-0 overflow-hidden bg-[radial-gradient(120%_90%_at_70%_30%,#1c1660_0%,#090720_55%,#020108_100%)]">
      {map ? (
        <div
          className="absolute rounded-full"
          style={{
            width: big ? "62%" : "78%",
            aspectRatio: "1",
            right: big ? "6%" : "-14%",
            top: "50%",
            transform: "translateY(-50%)",
            backgroundImage: `radial-gradient(circle at 32% 30%, rgba(255,255,255,0.18), rgba(0,0,0,0) 45%), radial-gradient(circle at 70% 70%, rgba(0,0,0,0.88), rgba(0,0,0,0) 62%), url(${map})`,
            backgroundSize: "100% 100%, 100% 100%, 200% 100%",
            backgroundPosition: "center, center, 30% center",
            boxShadow: "0 0 60px 6px rgba(110,150,255,0.25)",
          }}
          aria-hidden
        />
      ) : (
        <div className="absolute right-[8%] top-1/2 aspect-square w-[56%] -translate-y-1/2 rounded-full" style={{ background: "radial-gradient(circle, #000 0 30%, rgba(255,196,120,0.95) 33%, rgba(255,150,70,0.5) 42%, rgba(110,80,255,0.25) 55%, transparent 70%)" }} aria-hidden />
      )}
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(2,1,8,0.92)_0%,rgba(2,1,8,0.55)_45%,rgba(2,1,8,0)_75%)]" />
    </div>
  );
}

/**
 * Wis Films in WisWatch: this month's film, the earlier ones, and the date of the next. A new film arrives on the first
 * day of every month, drawn live by the opening film's engine.
 */
export function FilmsShelf() {
  const [list, setList] = useState<{ films: WisFilm[]; next: WisFilm } | null>(null);
  const [open, setOpen] = useState<WisFilm | null>(null);
  useEffect(() => {
    const t = window.setTimeout(() => setList(releasedFilms(Date.now())), 0);
    return () => window.clearTimeout(t);
  }, []);
  if (!list) return null;
  const [now, ...earlier] = list.films;
  return (
    <section aria-labelledby="wis-films" className="grid gap-3">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="wis-films" className="font-display text-h3 font-[700]">Wis Films</h2>
        <span className="text-caption font-semibold text-fg-2">A new film on the 1st of every month</span>
      </div>
      {now ? (
        <button type="button" onClick={() => setOpen(now)} className="relative isolate h-[clamp(200px,34vw,300px)] overflow-hidden rounded-[28px] text-left text-white shadow-[0_24px_60px_-24px_rgb(40_30_140/0.8)]">
          <Poster film={now} big />
          <div className="relative grid h-full max-w-[min(560px,70%)] content-center gap-2 p-6 sm:p-8">
            <span className="text-caption font-bold tracking-[0.1em] text-white/65">New this month · No. {now.n}</span>
            <span className="font-display text-[clamp(24px,4vw,40px)] font-[700] leading-none">{now.title}</span>
            <span className="text-small text-white/75 sm:text-body">{now.logline}</span>
            <span className="mt-2 inline-flex h-11 w-fit items-center gap-2 rounded-full bg-white px-5 text-small font-bold text-[#1b1670]">
              <Play className="size-4" aria-hidden /> Watch the film
            </span>
          </div>
        </button>
      ) : null}
      <div className="flex gap-3 overflow-x-auto pb-1">
        {earlier.map((f) => (
          <button key={f.id} type="button" onClick={() => setOpen(f)} className="relative isolate h-32 w-56 shrink-0 overflow-hidden rounded-2xl text-left text-white">
            <Poster film={f} />
            <span className="relative grid h-full content-end gap-0.5 p-3">
              <span className="text-caption font-semibold text-white/60">{filmDate(f)}</span>
              <span className="font-bold leading-tight">{f.title}</span>
            </span>
          </button>
        ))}
        <div className="grid h-32 w-56 shrink-0 content-center gap-1 rounded-2xl border-2 border-dashed border-line p-4">
          <span className="text-caption font-semibold text-fg-2">Next film · 1 {filmDate(list.next)}</span>
          <span className="font-bold leading-tight">{list.next.title}</span>
        </div>
      </div>
      <AnimatePresence>{open ? <FilmPlayer key={open.id} film={open} next={list.next} onClose={() => setOpen(null)} /> : null}</AnimatePresence>
    </section>
  );
}
