"use client";

import Link from "next/link";
import { useMemo, type ReactNode } from "react";
import { motion } from "motion/react";
import { ArrowRight, BookOpenCheck, CalendarDays, CheckCircle2, FileText, Flame, Sparkles, Gift, Languages, Layers3, Mic, NotebookPen, Play, Target, Timer, Trophy, Zap } from "lucide-react";
import type { LearnerState } from "@/lib/learner-store";
import { achievements, liveStreak, sumDays } from "@/lib/progress";
import { buildPlan, readChessDone, schedule, type PlanStep } from "@/lib/learning-plan";
import { London } from "@/components/art/scenes";
import { WisOrb } from "@/components/wis/orb";
import { TeacherPortrait } from "@/components/teachers/teacher-portrait";
import { TeacherScene } from "@/components/teachers/teaching-team";
import type { TeacherId } from "@/lib/teachers";
import { PLAN_ID } from "./learning-plan";
import { startFocus } from "@/lib/focus";
import { myCourseIds } from "@/lib/my-courses";

const lift = { whileHover: { y: -4 }, whileTap: { scale: 0.98 }, transition: { type: "spring" as const, stiffness: 360, damping: 24 } };

/** One picture card with a title, a line and a round play button, like the cards on a streaming service. */
function PictureCard({ href, title, line, art, play = true }: { href: string; title: string; line: string; art: ReactNode; play?: boolean }) {
  return (
    <motion.div {...lift}>
      <Link href={href} className="group relative block h-[132px] overflow-hidden rounded-[22px] ring-1 ring-white/15 shadow-[0_18px_36px_-22px_rgb(4_8_30/0.9)] outline-none focus-visible:ring-4 focus-visible:ring-[#60A5FA]">
        <span className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-[1.05]">{art}</span>
        <span className="absolute inset-0 bg-[linear-gradient(95deg,rgb(6_10_34/0.88)_0%,rgb(6_10_34/0.55)_45%,rgb(6_10_34/0.05)_80%)]" aria-hidden />
        <span className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/10 to-transparent" aria-hidden />
        <span className="absolute left-4 top-4 max-w-[70%] text-white">
          <span className="block font-display text-[18px] font-bold leading-tight drop-shadow">{title}</span>
          <span className="mt-0.5 block text-[12.5px] font-semibold text-white/80">{line}</span>
        </span>
        {play ? (
          <span className="absolute bottom-3 right-3 grid size-10 place-items-center rounded-full bg-[#060a1f]/70 text-white ring-1 ring-white/30 backdrop-blur-md transition-transform group-hover:scale-110">
            <Play className="ml-0.5 size-4" fill="currentColor" aria-hidden />
          </span>
        ) : null}
      </Link>
    </motion.div>
  );
}

/** The four picture cards under the greeting: continue, watch, Wis AI and a class with an AI teacher. */
export function ActionCards({ continueHref, continueLine, continueTitle = "Continue learning" }: { continueHref: string; continueLine: string; continueTitle?: string }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <PictureCard href={continueHref} title={continueTitle} line={continueLine} art={<div className="absolute inset-0 [&>div]:h-full [&_svg]:h-full"><London time="evening" height="100%" celestial={false} /></div>} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <PictureCard href="/reels" title="Watch now" line="Real footage on WisWatch" art={<img src="/worlds/space/earth-1024.webp" alt="" className="absolute inset-0 size-full object-cover object-[50%_80%]" loading="lazy" decoding="async" />} />
      <PictureCard
        href="/wis"
        title="Chat with Wis AI"
        line="Your AI assistant"
        art={
          <span className="absolute inset-0 grid place-items-center bg-[radial-gradient(120%_100%_at_75%_40%,#2b2f8f_0%,#0c0f33_55%,#05070f_100%)]">
            <span className="absolute right-[6%] top-1/2 -translate-y-1/2">
              <WisOrb state="idle" size={84} />
            </span>
          </span>
        }
      />
      <PictureCard
        href="/classroom"
        title="Join a class"
        line="Learn with an AI teacher"
        art={
          <span className="absolute inset-0">
            <TeacherScene id="nova" />
            <span className="absolute bottom-0 right-[4%] flex items-end">
              <TeacherPortrait id="luna" size={70} />
              <TeacherPortrait id="nova" size={78} className="-ml-5" />
              <TeacherPortrait id="ella" size={70} className="-ml-5" />
            </span>
          </span>
        }
      />
    </div>
  );
}

/** The ring of overall progress, with courses, achievements and quills beside it. */
export function LearningDashboard({ s }: { s: LearnerState }) {
  const list = achievements(s);
  const earned = list.filter((a) => a.earned).length;
  const overall = list.length ? Math.round((list.reduce((t, a) => t + Math.min(1, a.progress / a.target), 0) / list.length) * 100) : 0;
  const courses = myCourseIds(s.profile).length;
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <section className="glass @container rounded-[24px] p-5" aria-labelledby="dash-h">
      <div className="flex items-center justify-between gap-3">
        <h2 id="dash-h" className="inline-flex items-center gap-2 font-display text-h3 font-bold leading-tight">
          <Layers3 className="size-5 shrink-0 text-[#60A5FA]" aria-hidden /> Your learning dashboard
        </h2>
        <Link href="/achievements" className="inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-subtle px-3 text-caption font-bold text-fg-2 hover:text-fg">
          Details <ArrowRight className="size-3.5" aria-hidden />
        </Link>
      </div>
      <div className="mt-4 grid items-center gap-3 @xs:grid-cols-[auto_1fr]">
        <div className="relative mx-auto grid size-[112px] place-items-center">
          <svg viewBox="0 0 120 120" className="absolute inset-0 -rotate-90" aria-hidden>
            <defs>
              <linearGradient id="fc-ring" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#34D399" />
                <stop offset="100%" stopColor="#22D3EE" />
              </linearGradient>
            </defs>
            <circle cx="60" cy="60" r={r} fill="none" stroke="currentColor" strokeOpacity="0.12" strokeWidth="10" />
            <motion.circle cx="60" cy="60" r={r} fill="none" stroke="url(#fc-ring)" strokeWidth="10" strokeLinecap="round" strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - overall / 100) }} transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }} />
          </svg>
          <span className="text-center">
            <span className="block font-display text-[26px] font-bold leading-none">{overall}%</span>
            <span className="block text-[10px] font-bold leading-tight text-fg-3">Overall
              <br />
              progress</span>
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[
            { icon: <BookOpenCheck className="size-7 text-[#60A5FA]" aria-hidden />, value: courses, label: courses === 1 ? "Course" : "Courses", href: "/courses" },
            { icon: <Trophy className="size-7 text-[#F5C451]" aria-hidden />, value: earned, label: "Achievements", href: "/achievements" },
            { icon: <Gift className="size-7 text-[#A78BFA]" aria-hidden />, value: s.quills.toLocaleString("en-GB"), label: "Quills", href: "/rewards" },
          ].map((t) => (
            <Link key={t.label} href={t.href} className="grid min-w-0 justify-items-center gap-1 rounded-2xl bg-subtle/80 px-1 py-3.5 text-center ring-1 ring-white/5 transition-colors hover:bg-subtle">
              {t.icon}
              <span className="font-display text-[24px] font-bold leading-none">{t.value}</span>
              <span className="text-[11px] font-bold leading-tight text-fg-3">{t.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Today's plan: the first few steps of the active course's plan for today, with their minutes. */
export function TodaysPlan({ s, courseId }: { s: LearnerState; courseId: string }) {
  const id = PLAN_ID[courseId] ?? "english";
  const steps = useMemo<PlanStep[]>(() => {
    const plan = buildPlan(id, s, id === "chess" ? readChessDone() : []);
    const days = schedule(plan.steps, s.profile?.dailyMinutes ?? 10, new Date());
    return (days[0]?.steps ?? plan.steps.filter((x) => !x.done)).slice(0, 3);
  }, [id, s]);
  const icons = [<CheckCircle2 key="a" className="size-5 text-[#34D399]" aria-hidden />, <Target key="b" className="size-5 text-[#A78BFA]" aria-hidden />, <Play key="c" className="size-5 text-[#60A5FA]" aria-hidden />];
  return (
    <section className="glass rounded-[24px] p-5" aria-labelledby="plan-today-h">
      <div className="flex items-center justify-between gap-3">
        <h2 id="plan-today-h" className="inline-flex items-center gap-2 font-display text-h3 font-bold">
          <CalendarDays className="size-5 text-[#60A5FA]" aria-hidden /> Today&apos;s plan
        </h2>
        <Link href="/campus?tab=planner" className="inline-flex h-8 items-center gap-1 rounded-full bg-subtle px-3 text-caption font-bold text-fg-2 hover:text-fg">
          View schedule <ArrowRight className="size-3.5" aria-hidden />
        </Link>
      </div>
      <ul className="mt-3 grid gap-1.5">
        {steps.length ? (
          steps.map((st, i) => (
            <li key={st.id}>
              <Link href={st.href} className="flex items-center gap-3 rounded-2xl px-2.5 py-2.5 transition-colors hover:bg-subtle">
                {icons[i % icons.length]}
                <span className="min-w-0 flex-1 truncate font-bold">{st.title}</span>
                <span className="shrink-0 text-small font-bold text-fg-3">{st.minutes} min</span>
              </Link>
            </li>
          ))
        ) : (
          <li className="px-2.5 py-3 text-small font-semibold text-fg-2">Everything for today is done. Well done!</li>
        )}
        <li>
          <Link href="/reels" className="flex items-center gap-3 rounded-2xl px-2.5 py-2.5 transition-colors hover:bg-subtle">
            <Play className="size-5 text-[#22D3EE]" aria-hidden />
            <span className="min-w-0 flex-1 truncate font-bold">WisWatch: real footage from space</span>
            <span className="shrink-0 text-small font-bold text-fg-3">10 min</span>
          </Link>
        </li>
      </ul>
    </section>
  );
}

/** The WisWatch card: real footage, one tap away. */
export function WisWatchCard() {
  return (
    <motion.section {...lift} className="relative overflow-hidden rounded-[24px] ring-1 ring-white/15" aria-labelledby="ww-h">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/worlds/space/earth-1600.webp" alt="" className="absolute inset-0 size-full object-cover object-[60%_70%]" loading="lazy" decoding="async" />
      <span className="absolute inset-0 bg-[linear-gradient(100deg,rgb(6_10_34/0.9)_0%,rgb(6_10_34/0.5)_50%,rgb(6_10_34/0.1)_100%)]" aria-hidden />
      <div className="relative flex h-full min-h-[150px] flex-col p-5 text-white sm:max-w-[60%]">
        <h2 id="ww-h" className="inline-flex items-center gap-2 font-display text-h3 font-bold">
          <span className="grid size-7 place-items-center rounded-full bg-[#3B82F6]">
            <Play className="ml-0.5 size-3.5" fill="currentColor" aria-hidden />
          </span>
          WisWatch
        </h2>
        <p className="mt-1 text-small font-semibold text-white/80">Learn through real videos from space, Earth and the ocean.</p>
        <Link href="/reels" className="mt-auto inline-flex h-10 w-fit items-center gap-2 rounded-full bg-[linear-gradient(135deg,#3B82F6,#6366F1)] px-5 text-small font-bold shadow-[0_10px_26px_-12px_rgb(99_102_241/0.9)]">
          Watch now <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    </motion.section>
  );
}

/** Quick tools, as glossy tiles. */
export function QuickTools() {
  const tools: { label: string; href?: string; run?: () => void; icon: ReactNode; tint: string }[] = [
    { label: "Study plan", href: "/campus?tab=planner", icon: <CalendarDays className="size-5" aria-hidden />, tint: "#8B5CF6" },
    { label: "Notes", href: "/notebook", icon: <NotebookPen className="size-5" aria-hidden />, tint: "#F59E0B" },
    { label: "Flashcards", href: "/review", icon: <FileText className="size-5" aria-hidden />, tint: "#3B82F6" },
    { label: "Dictionary", href: "/dictionary", icon: <Languages className="size-5" aria-hidden />, tint: "#EAB308" },
    { label: "Pronunciation", href: "/pronunciation", icon: <Mic className="size-5" aria-hidden />, tint: "#EC7A3B" },
    { label: "Focus mode", run: () => startFocus(25), icon: <Timer className="size-5" aria-hidden />, tint: "#10B981" },
  ];
  const tile = "grid justify-items-center gap-2 rounded-2xl bg-subtle/80 px-2 py-3.5 text-center text-[12.5px] font-bold ring-1 ring-white/5 transition-colors hover:bg-subtle";
  return (
    <section className="glass rounded-[24px] p-5" aria-labelledby="tools-h">
      <h2 id="tools-h" className="inline-flex items-center gap-2 font-display text-h3 font-bold">
        <Zap className="size-5 text-[#F5C451]" fill="currentColor" aria-hidden /> Quick tools
      </h2>
      <div className="mt-3 grid grid-cols-3 gap-2.5">
        {tools.map((t) => {
          const icon = (
            <span className="grid size-10 place-items-center rounded-xl text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.45),0_8px_16px_-8px_rgb(0_0_0/0.5)]" style={{ background: `linear-gradient(160deg, ${t.tint}, color-mix(in oklab, ${t.tint} 60%, #000))` }}>
              {t.icon}
            </span>
          );
          return t.href ? (
            <Link key={t.label} href={t.href} className={tile}>
              {icon}
              {t.label}
            </Link>
          ) : (
            <button key={t.label} type="button" onClick={t.run} className={tile}>
              {icon}
              {t.label}
            </button>
          );
        })}
      </div>
    </section>
  );
}

/** The strip at the bottom: next achievement, this week's lessons and the current level. */
export function GoalStrip({ s, levelName }: { s: LearnerState; levelName: string }) {
  const next = achievements(s).find((a) => !a.earned);
  const week = sumDays(s, 7);
  const weekGoal = Math.max(5, (s.profile?.dailyMinutes ?? 10) >= 20 ? 10 : 7);
  const streak = liveStreak(s);
  const items: { icon: ReactNode; title: string; line: string }[] = [
    { icon: <Gift className="size-7 text-[#F5C451]" aria-hidden />, title: next ? `Next: ${next.name}` : "All achievements earned", line: next ? next.description : "Amazing work." },
    { icon: <Target className="size-7 text-[#22D3EE]" aria-hidden />, title: "Weekly goal", line: `${Math.min(week.lessons, weekGoal)} / ${weekGoal} lessons` },
    { icon: streak > 0 ? <Flame className="size-7 text-[#FB923C]" aria-hidden /> : <Trophy className="size-7 text-[#F5C451]" aria-hidden />, title: levelName, line: streak > 0 ? `${streak}-day streak` : "Your level now" },
  ];
  return (
    <section className="glass grid gap-3 rounded-[24px] p-4 sm:grid-cols-3 sm:divide-x sm:divide-line" aria-label="Your goals">
      {items.map((it) => (
        <div key={it.title} className="flex items-center gap-3 px-2">
          {it.icon}
          <span className="min-w-0">
            <span className="block truncate font-bold">{it.title}</span>
            <span className="block truncate text-small font-semibold text-fg-2">{it.line}</span>
          </span>
        </div>
      ))}
    </section>
  );
}

/** The right-hand panel from the sample: Wis (the orb) and the three AI teachers, with the advisor below. */
export function TeamRail() {
  const people: { id: TeacherId | null; name: string; line: string }[] = [
    { id: null, name: "Wis", line: "Your AI assistant" },
    { id: "luna", name: "Luna", line: "Languages" },
    { id: "nova", name: "Nova", line: "Science" },
    { id: "ella", name: "Ella", line: "Life skills" },
  ];
  return (
    <section className="glass rounded-[28px] p-4" aria-labelledby="team-rail-h">
      <div className="text-center">
        <h2 id="team-rail-h" className="inline-flex items-center gap-2 font-display text-[26px] font-bold leading-none">
          <Sparkles className="size-6 text-[#F5C451]" aria-hidden /> Wis
        </h2>
        <p className="mt-1 text-small font-semibold text-fg-2">Your AI learning team</p>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2.5">
        {people.map((p) => (
          <motion.div key={p.name} {...lift} className="overflow-hidden rounded-[18px] ring-1 ring-white/10">
            <Link href={p.id ? `/classroom?teacher=${p.id}` : "/wis"} className="block">
              <span className="relative block h-[104px] overflow-hidden">
                {p.id ? (
                  <>
                    <TeacherScene id={p.id} />
                    <span className="absolute inset-x-0 bottom-0 flex justify-center">
                      <TeacherPortrait id={p.id} size={84} />
                    </span>
                  </>
                ) : (
                  <span className="grid size-full place-items-center bg-[radial-gradient(120%_90%_at_50%_0%,#252a7a_0%,#0c0f33_60%,#05070f_100%)]">
                    <WisOrb state="idle" size={64} />
                  </span>
                )}
              </span>
              <span className="block bg-[#0b1233] px-3 py-2.5 text-white">
                <span className="block font-display text-[16px] font-bold leading-none">{p.name}</span>
                <span className="mt-0.5 block text-[11.5px] font-semibold text-white/70">{p.line}</span>
                <span className="mt-2 inline-flex h-7 items-center gap-1 rounded-full bg-[linear-gradient(135deg,#3B82F6,#4338CA)] px-2.5 text-[11.5px] font-bold">
                  {p.id ? "Join class" : "Chat now"} <ArrowRight className="size-3" aria-hidden />
                </span>
              </span>
            </Link>
          </motion.div>
        ))}
      </div>
      <Link href="/wis" className="mt-2.5 flex items-center gap-3 rounded-[18px] bg-[linear-gradient(120deg,#101a4d,#0a0f2e)] p-3 text-white ring-1 ring-white/10 transition-transform hover:-translate-y-0.5">
        <span className="-my-3 shrink-0">
          <WisOrb state="idle" size={50} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-display text-[17px] font-bold leading-tight">Advisor</span>
          <span className="block text-[12px] font-semibold text-white/75">Plan your studies, reach your goals</span>
        </span>
        <span className="inline-flex h-8 items-center gap-1 rounded-full bg-[linear-gradient(135deg,#3B82F6,#6366F1)] px-3 text-[12px] font-bold">
          Talk now <ArrowRight className="size-3.5" aria-hidden />
        </span>
      </Link>
    </section>
  );
}
