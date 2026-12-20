"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, FlaskConical, Hammer, Radio } from "lucide-react";
import { subjects, subjectLessonKey } from "@/data/subjects";
import { useLearner } from "@/lib/learner-store";
import { Glyph } from "@/components/ui/glyph";

/** The hall of subjects: the school of real life, each subject a door with your progress on it. */
export function SubjectsHall() {
  const s = useLearner();
  const done = (id: string) => Boolean(s?.claimed.includes(`act:${subjectLessonKey(id)}`));
  return (
    <div className="grid gap-8">
      <section className="glass relative overflow-hidden rounded-xl p-6 sm:p-8">
        <p className="text-small font-bold text-ink">The school of real life</p>
        <h1 className="mt-1 font-display text-h1 font-[700] sm:text-display">Learn what life really asks of you</h1>
        <p className="mt-2 max-w-[62ch] text-lead font-semibold text-fg-2">
          Money, business, space, the oceans, your body, the planet, technology, the law and clear thinking. Every lesson
          has a lab where you try it yourself, and every unit ends with a project you make.
        </p>
        <ul className="mt-5 flex flex-wrap gap-2 text-small font-bold">
          <li className="inline-flex items-center gap-1.5 rounded-full bg-ink-soft px-3 py-1.5 text-ink">
            <FlaskConical className="size-4" aria-hidden /> Hands-on labs
          </li>
          <li className="inline-flex items-center gap-1.5 rounded-full bg-ink-soft px-3 py-1.5 text-ink">
            <Hammer className="size-4" aria-hidden /> Real projects, not homework
          </li>
          <li className="inline-flex items-center gap-1.5 rounded-full bg-ink-soft px-3 py-1.5 text-ink">
            <Radio className="size-4" aria-hidden /> Live news and research
          </li>
        </ul>
      </section>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {subjects.map((sub, i) => {
          const lessons = sub.units.flatMap((u) => u.lessons);
          const n = lessons.filter((l) => done(l.id)).length;
          return (
            <motion.li key={sub.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04, type: "spring", stiffness: 260, damping: 26 }}>
              <Link href={`/subjects/${sub.id}`} className="group glass flex h-full flex-col overflow-hidden rounded-xl">
                <span className="relative flex h-28 items-end p-4 text-white" style={{ background: `linear-gradient(135deg, ${sub.colour[0]}, ${sub.colour[1]})` }}>
                  <span className="absolute right-4 top-3 text-[54px] leading-none transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110" aria-hidden>
                    <Glyph e={sub.icon} size={26} />
                  </span>
                  <span className="font-display text-h2 font-[750] [text-shadow:0_2px_12px_rgb(0_0_0/0.25)]">{sub.name}</span>
                </span>
                <span className="flex flex-1 flex-col gap-3 p-4">
                  <span className="text-small font-semibold text-fg-2">{sub.tagline}</span>
                  <span className="mt-auto flex items-center gap-3">
                    <span className="h-2 flex-1 overflow-hidden rounded-full bg-fg/10">
                      <span className="block h-full rounded-full" style={{ width: `${(n / lessons.length) * 100}%`, background: sub.colour[0] }} />
                    </span>
                    <span className="text-caption font-bold text-fg-2">
                      {n}/{lessons.length}
                    </span>
                    <ArrowRight className="size-4 text-fg-3 transition-transform group-hover:translate-x-1" aria-hidden />
                  </span>
                </span>
              </Link>
            </motion.li>
          );
        })}
      </ul>
    </div>
  );
}
