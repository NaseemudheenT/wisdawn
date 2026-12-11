"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  Award,
  BarChart3,
  Bell,
  BookA,
  CalendarDays,
  Check,
  ChevronRight,
  Clock,
  Download,
  Flame,
  Gem,
  History,
  ListChecks,
  Medal,
  Pencil,
  Printer,
  RotateCcw,
  Settings,
  Shield,
  ShoppingBag,
  Star,
  Target,
  Trash2,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { skillMeta } from "@/data/curriculum";
import type { Skill } from "@/data/types";
import {
  buyFreeze,
  forgetEverything,
  resetProgress,
  resolveMistake,
  saveProfile,
  setSound,
  STORE_KEY,
  useLearner,
  type LearnerState,
} from "@/lib/learner-store";
import { addDays, dayKey } from "@/lib/dates";
import {
  accuracy,
  achievements,
  course,
  dailyXpGoal,
  estimatedLevel,
  finalOf,
  isDone,
  lessonStates,
  PASS_MARK,
  weekStart,
  dailyGoals,
  lastDays,
  league,
  liveStreak,
  missions,
  studiedToday,
  totalMinutes,
} from "@/lib/progress";
import { Button } from "@/components/ui/button";
import { Dialog, useToast } from "@/components/ui/overlays";
import { Input, Segmented, Switch } from "@/components/ui/fields";
import { ProgressBar } from "@/components/ui/primitives";
import { Chest, Crown, GlowIcon, PersonAvatar, Trophy as TrophyArt, type GlowTone } from "@/components/art/objects";
import { Emblem } from "@/components/art/brand";
import { useTheme } from "@/components/shell/preview";
import { phaseNames, weatherChangesOn, weatherNames, type Weather } from "@/lib/theme";
import { AmbientSwitch } from "@/components/studio/ambient";
import { MissionRow } from "@/components/home/rail";
import { playSfx } from "@/lib/sfx";

/* Shared ------------------------------------------------------------------ */

export function useLive() {
  return useLearner();
}

function Loading() {
  return <div className="h-80 animate-pulse rounded-xl bg-subtle" aria-busy="true" />;
}

export function lessonsDone(s: LearnerState) {
  return course.filter((l) => isDone(s, l)).length;
}

function Panel({ title, action, children, className }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("glass rounded-xl p-5 sm:p-6", className)}>
      {title ? (
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="font-display text-h3 font-[600]">{title}</h2>
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}

function BigStat({ tone, icon, value, label }: { tone: GlowTone; icon: ReactNode; value: ReactNode; label: string }) {
  return (
    <div className="glass flex items-center gap-3 rounded-xl p-4" data-tilt="8">
      <GlowIcon tone={tone} size={46}>
        {icon}
      </GlowIcon>
      <div className="min-w-0">
        <p className="font-display text-h2 font-[700] leading-none tabular">{value}</p>
        <p className="mt-1 text-small font-semibold text-fg-2">{label}</p>
      </div>
    </div>
  );
}

const monthName = (key: string) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
};
const niceDate = (key: string) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
};

/* Profile ------------------------------------------------------------------ */

export function ProfileView() {
  const s = useLearner();
  if (!s?.profile) return <Loading />;
  const p = s.profile;
  const earned = achievements(s).filter((a) => a.earned);
  const menu: { href: string; label: string; icon: typeof Bell; tone: GlowTone }[] = [
    { href: "/profile/stats", label: "Progress", icon: BarChart3, tone: "blue" },
    { href: "/profile/history", label: "History", icon: History, tone: "violet" },
    { href: "/quests", label: "Missions", icon: ListChecks, tone: "gold" },
    { href: "/achievements", label: "Achievements", icon: Medal, tone: "orange" },
    { href: "/rewards", label: "Shop", icon: ShoppingBag, tone: "cyan" },
    { href: "/certificates", label: "Certificates", icon: Award, tone: "green" },
    { href: "/settings", label: "Settings", icon: Settings, tone: "indigo" },
  ];
  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="flex min-w-0 flex-col gap-6">
        <section className="glass relative overflow-hidden rounded-xl p-6 sm:p-8">
          <div className="pointer-events-none absolute -right-16 -top-20 size-72 rounded-full bg-[radial-gradient(circle,rgb(124_77_255/0.35),transparent_65%)]" aria-hidden />
          <div className="relative flex flex-col items-start gap-5 sm:flex-row sm:items-center">
            <PersonAvatar name={p.name} look={p.look} size={120} ring />
            <div className="min-w-0 flex-1">
              <h1 className="font-display text-display font-[700] leading-none">{p.name}</h1>
              <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-small font-semibold text-fg-2">
                <span className="flex items-center gap-1.5">
                  <CalendarDays className="size-4" aria-hidden />
                  Joined {monthName(p.joined)}
                </span>
                {p.country ? <span>{p.country}</span> : null}
                {p.nativeLanguage ? <span>Speaks {p.nativeLanguage}</span> : null}
              </p>
            </div>
            <Link href="/setup?edit=1" className="inline-flex h-11 items-center gap-2 rounded-xl border-2 border-line px-4 font-bold text-fg-2 transition-colors hover:border-line-strong hover:text-fg">
              <Pencil className="size-4" aria-hidden /> Edit profile
            </Link>
          </div>
        </section>
        <section aria-label="Statistics" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <BigStat tone="orange" icon={<Flame className="size-full" fill="currentColor" aria-hidden />} value={liveStreak(s)} label="Day streak" />
          <BigStat tone="gold" icon={<Zap className="size-full" fill="currentColor" aria-hidden />} value={s.xp.toLocaleString("en-GB")} label="Total XP" />
          <BigStat tone="violet" icon={<Star className="size-full" fill="currentColor" aria-hidden />} value={lessonsDone(s)} label="Lessons" />
          <BigStat tone="indigo" icon={<BookA className="size-full" aria-hidden />} value={s.words.length} label="Words" />
        </section>
        <Panel title="Achievements" action={<Link href="/achievements" className="text-small font-bold text-ink hover:underline">View all</Link>}>
          {earned.length ? (
            <ul className="flex flex-wrap gap-4">
              {earned.slice(0, 8).map((a) => (
                <li key={a.id} className="flex w-24 flex-col items-center gap-2 text-center">
                  <GlowIcon tone={a.tone} size={64}>
                    <Medal className="size-full" aria-hidden />
                  </GlowIcon>
                  <span className="text-caption font-bold leading-tight">{a.name}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-fg-2">Finish your first lesson to earn your first badge.</p>
          )}
        </Panel>
      </div>
      <nav aria-label="Profile" className="glass h-fit divide-y divide-line overflow-hidden rounded-xl">
        {menu.map((m) => (
          <Link key={m.href} href={m.href} className="flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-subtle">
            <GlowIcon tone={m.tone} size={38}>
              <m.icon className="size-full" aria-hidden />
            </GlowIcon>
            <span className="flex-1 font-bold">{m.label}</span>
            <ChevronRight className="size-5 text-fg-3" aria-hidden />
          </Link>
        ))}
      </nav>
    </div>
  );
}

/* Progress ------------------------------------------------------------------ */

/** Progress report: estimated level, unit test results and recommended next steps. */
function LevelReport({ s }: { s: LearnerState }) {
  const { reached, working } = estimatedLevel(s);
  const states = lessonStates(s);
  const tests = course.filter((l) => l.kind === "exam" && l.ready);
  const taken = tests.filter((t) => s.lessons[t.id]);
  const next = course.find((l) => states.get(l.id) === "current");
  const failed = taken.filter((t) => s.lessons[t.id].best < PASS_MARK);
  const steps: string[] = [];
  const code = (id: string) => (id === "pre-a1" ? "Pre-A1" : id.toUpperCase());
  const testName = (t: (typeof tests)[number]) => (t.title.includes(code(t.unit.levelId)) ? t.title : `${code(t.unit.levelId)} ${t.title}`);
  if (failed.length) steps.push(`Retake the ${testName(failed[0])}: you need ${PASS_MARK}% to pass.`);
  if (s.mistakes.length) steps.push(`Review your ${s.mistakes.length} saved ${s.mistakes.length === 1 ? "mistake" : "mistakes"}, then do a practice session.`);
  if (next) steps.push(`Next lesson: ${next.title} (Unit ${next.unit.number}: ${next.unit.title}).`);
  if (!steps.length) steps.push("Keep your streak going with one lesson a day.");
  return (
    <Panel title="Level report">
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="rounded-xl bg-subtle p-4">
          <p className="text-small font-bold text-fg-2">Estimated level</p>
          <p className="font-display text-display font-[700] leading-none">{reached ? reached.code : "Starting"}</p>
          <p className="mt-1 text-small font-semibold text-fg-2">
            {reached ? `${reached.name} completed` : "No level completed yet"}. Working on {working.code} {working.name}.
          </p>
          <p className="mt-2 text-caption font-semibold text-fg-3">Based on your Wisdawn assessments. Not an official CEFR result.</p>
        </div>
        <div className="rounded-xl bg-subtle p-4">
          <p className="mb-2 text-small font-bold text-fg-2">Tests taken</p>
          {taken.length ? (
            <ul className="grid max-h-40 gap-1.5 overflow-y-auto">
              {taken.map((t) => {
                const best = s.lessons[t.id].best;
                return (
                  <li key={t.id} className="flex items-center justify-between gap-2 text-small font-semibold">
                    <span className="truncate">{testName(t)}</span>
                    <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-caption font-bold tabular", best >= PASS_MARK ? "bg-ok-soft text-ok" : "bg-warn-soft text-warn")}>{best}%</span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-small font-semibold text-fg-2">No unit tests taken yet.</p>
          )}
        </div>
        <div className="rounded-xl bg-subtle p-4">
          <p className="mb-2 text-small font-bold text-fg-2">Recommended next steps</p>
          <ol className="grid list-decimal gap-1.5 pl-5 text-small font-semibold">
            {steps.slice(0, 3).map((st) => (
              <li key={st}>{st}</li>
            ))}
          </ol>
        </div>
      </div>
    </Panel>
  );
}

function ActivityMap({ s }: { s: LearnerState }) {
  const today = dayKey();
  const weeks = 20;
  const start = addDays(weekStart(today), -(weeks - 1) * 7);
  const goal = dailyXpGoal(s.profile);
  const level = (xp: number) => (xp === 0 ? 0 : xp < goal / 2 ? 1 : xp < goal ? 2 : xp < goal * 2 ? 3 : 4);
  const shades = ["bg-muted", "bg-[#c9b8ff] dark:bg-[#3d2f8f]", "bg-[#9d82ff] dark:bg-[#5b44d1]", "bg-[#6f4dff] dark:bg-[#7c5cff]", "bg-[#4326d9] dark:bg-[#b09aff]"];
  const months: { col: number; label: string }[] = [];
  for (let w = 0; w < weeks; w++) {
    const k = addDays(start, w * 7);
    const [y, m, d] = k.split("-").map(Number);
    if (d <= 7) months.push({ col: w, label: new Date(y, m - 1, d).toLocaleDateString("en-GB", { month: "short" }) });
  }
  return (
    <div className="overflow-x-auto">
      <div className="inline-grid gap-1" style={{ gridTemplateColumns: `28px repeat(${weeks}, 16px)` }}>
        <span />
        {Array.from({ length: weeks }, (_, w) => (
          <span key={w} className="h-4 text-caption font-bold text-fg-3">
            {months.find((m) => m.col === w)?.label ?? ""}
          </span>
        ))}
        {["Mon", "", "Wed", "", "Fri", "", "Sun"].map((label, d) => (
          <div key={d} className="contents">
            <span className="text-caption font-bold leading-4 text-fg-3">{label}</span>
            {Array.from({ length: weeks }, (_, w) => {
              const k = addDays(start, w * 7 + d);
              if (k > today) return <span key={w} className="size-4" />;
              const xp = s.days[k]?.xp ?? 0;
              return <span key={w} title={`${k}: ${xp} XP`} className={cn("size-4 rounded-[4px]", shades[level(xp)], k === today && "ring-2 ring-ink ring-offset-1 ring-offset-canvas")} />;
            })}
          </div>
        ))}
      </div>
      <p className="mt-3 flex items-center gap-1.5 text-caption font-semibold text-fg-2">
        Less
        {shades.map((c) => (
          <span key={c} className={cn("size-3.5 rounded-[3px]", c)} />
        ))}
        More
      </p>
    </div>
  );
}

function MonthCalendar({ s }: { s: LearnerState }) {
  const today = dayKey();
  const [y, m] = today.split("-").map(Number);
  const first = new Date(y, m - 1, 1);
  const lead = (first.getDay() + 6) % 7;
  const days = new Date(y, m, 0).getDate();
  const studied = Array.from({ length: days }, (_, i) => `${today.slice(0, 8)}${String(i + 1).padStart(2, "0")}`).filter((k) => (s.days[k]?.xp ?? 0) > 0).length;
  return (
    <div>
      <p className="mb-3 flex items-center justify-between font-bold">
        {first.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}
        <span className="flex items-center gap-1 text-small text-flame">
          <Flame className="size-4" fill="currentColor" aria-hidden /> {studied} {studied === 1 ? "day" : "days"}
        </span>
      </p>
      <div className="grid grid-cols-7 gap-1.5 text-center">
        {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
          <span key={i} className="text-caption font-bold text-fg-3">
            {d}
          </span>
        ))}
        {Array.from({ length: lead }, (_, i) => (
          <span key={`l${i}`} />
        ))}
        {Array.from({ length: days }, (_, i) => {
          const k = `${today.slice(0, 8)}${String(i + 1).padStart(2, "0")}`;
          const on = (s.days[k]?.xp ?? 0) > 0;
          return (
            <span
              key={k}
              className={cn(
                "grid aspect-square place-items-center rounded-full text-small font-bold tabular",
                on ? "bg-[linear-gradient(160deg,#ffb84d,#ff6a2b)] text-white" : k > today ? "text-fg-3/50" : "text-fg-2",
                k === today && !on && "ring-2 ring-flame",
              )}
            >
              {i + 1}
            </span>
          );
        })}
      </div>
    </div>
  );
}

export function StatsView() {
  const s = useLearner();
  const [range, setRange] = useState<"7" | "30">("7");
  if (!s?.profile) return <Loading />;
  const days = lastDays(s, Number(range));
  const max = Math.max(10, ...days.map((d) => d.xp));
  const skillCounts = new Map<Skill, number>();
  for (const l of course) if (s.lessons[l.id]) for (const sk of l.skills) skillCounts.set(sk, (skillCounts.get(sk) ?? 0) + 1);
  const skills = (Object.keys(skillMeta) as Skill[]).map((k) => ({ k, n: skillCounts.get(k) ?? 0 }));
  const maxSkill = Math.max(1, ...skills.map((x) => x.n));
  const any = lessonsDone(s) > 0;
  const ready = course.filter((l) => l.ready).length;

  return (
    <div className="grid gap-6">
      <section aria-label="Totals" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <BigStat tone="orange" icon={<Flame className="size-full" fill="currentColor" aria-hidden />} value={s.longestStreak} label="Longest streak" />
        <BigStat tone="green" icon={<Target className="size-full" aria-hidden />} value={any ? `${accuracy(s)}%` : "–"} label="Accuracy" />
        <BigStat tone="cyan" icon={<Clock className="size-full" aria-hidden />} value={`${totalMinutes(s)} min`} label="Time learning" />
        <BigStat tone="violet" icon={<Star className="size-full" fill="currentColor" aria-hidden />} value={`${lessonsDone(s)}/${ready}`} label="Lessons done" />
      </section>
      <LevelReport s={s} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Panel title="Activity">
          <ActivityMap s={s} />
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: "Days studied", value: Object.values(s.days).filter((d) => d.xp > 0).length },
              { label: "Best day", value: `${Math.max(0, ...Object.values(s.days).map((d) => d.xp))} XP` },
              { label: "Perfect lessons", value: s.perfect },
              { label: "Current streak", value: liveStreak(s) },
            ].map((b) => (
              <div key={b.label} className="rounded-xl bg-subtle p-3">
                <p className="font-display text-h3 font-[700] tabular">{b.value}</p>
                <p className="text-caption font-bold text-fg-2">{b.label}</p>
              </div>
            ))}
          </div>
        </Panel>
        <Panel title="Streak calendar">
          <MonthCalendar s={s} />
        </Panel>
      </div>
      <Panel title="XP earned" action={<Segmented label="Range" value={range} onChange={setRange} options={[{ value: "7", label: "7 days" }, { value: "30", label: "30 days" }]} />}>
        <div className="flex h-56 items-end gap-1.5" role="img" aria-label={`XP per day over the last ${range} days`}>
          {days.map((d) => (
            <div key={d.key} className="group flex h-full flex-1 flex-col items-center justify-end gap-1.5">
              <span className="text-caption font-bold text-fg-2 opacity-0 tabular transition-opacity group-hover:opacity-100">{d.xp}</span>
              <div
                className={cn("w-full rounded-t-md transition-[height] duration-500", d.met ? "bg-[linear-gradient(180deg,#ffd25e,#ffa31a)]" : "bg-[linear-gradient(180deg,#8b6bff,#5b6cff)]", d.xp === 0 && "bg-muted")}
                style={{ height: `${Math.max(3, (d.xp / max) * 100)}%` }}
              />
              {range === "7" || d.date % 5 === 0 || d.today ? <span className={cn("text-caption font-bold", d.today ? "text-fg" : "text-fg-3")}>{range === "7" ? d.day : d.date}</span> : <span className="text-caption">&nbsp;</span>}
            </div>
          ))}
        </div>
        <p className="mt-3 flex items-center gap-4 text-caption font-semibold text-fg-2">
          <span className="flex items-center gap-1.5"><span className="size-3 rounded bg-[#ffb02e]" /> Daily goal met</span>
          <span className="flex items-center gap-1.5"><span className="size-3 rounded bg-[#6f6bff]" /> Practised</span>
        </p>
      </Panel>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Skills practised">
          <ul className="grid gap-3">
            {skills.map(({ k, n }) => (
              <li key={k} className="grid grid-cols-[120px_1fr_32px] items-center gap-3">
                <span className="text-small font-bold">{skillMeta[k].label}</span>
                <ProgressBar value={n} max={maxSkill} color={skillMeta[k].color} label={skillMeta[k].label} />
                <span className="text-right text-small font-bold text-fg-2 tabular">{n}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-caption font-semibold text-fg-3">Number of finished lessons that trained each skill.</p>
        </Panel>
        <Panel title={`Words learned (${s.words.length})`}>
          {s.words.length ? (
            <ul className="flex max-h-72 flex-wrap gap-2 overflow-y-auto">
              {[...s.words].sort().map((w) => (
                <li key={w} className="rounded-full bg-subtle px-3 py-1 text-small font-bold">
                  {w}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-fg-2">Words from your lessons will collect here.</p>
          )}
        </Panel>
      </div>
    </div>
  );
}

export function HistoryView() {
  const s = useLearner();
  if (!s?.profile) return <Loading />;
  if (!s.history.length) return <Empty icon={<History className="size-full" aria-hidden />} title="No lessons yet" body="Every lesson you finish will appear here with your score." action={{ href: "/learn", label: "Start learning" }} />;
  const groups = new Map<string, typeof s.history>();
  for (const h of s.history) groups.set(h.date, [...(groups.get(h.date) ?? []), h]);
  return (
    <div className="grid gap-6">
      {[...groups.entries()].map(([date, items]) => (
        <section key={date}>
          <h2 className="mb-2 text-small font-bold text-fg-2">{niceDate(date)}</h2>
          <ul className="glass divide-y divide-line overflow-hidden rounded-xl">
            {items.map((h, i) => (
              <li key={`${h.lessonId}-${i}`} className="flex items-center gap-4 px-5 py-3.5">
                <span className={cn("grid size-10 shrink-0 place-items-center rounded-full", h.accuracy === 100 ? "bg-gold" : "bg-ok-strong text-white")}>
                  {h.accuracy === 100 ? <Star className="size-5" fill="currentColor" aria-hidden /> : <Check className="size-5" strokeWidth={3} aria-hidden />}
                </span>
                <Link href={h.lessonId.startsWith("practice") ? "/practice-session" : `/lesson/${h.lessonId}`} className="min-w-0 flex-1 font-bold hover:underline">
                  {h.title}
                </Link>
                <span className="text-small font-bold text-fg-2 tabular">{h.accuracy}%</span>
                <span className="w-16 text-right text-small font-bold text-[#e8a200] tabular dark:text-[#ffd25e]">+{h.xp} XP</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

/* Missions, achievements, league ------------------------------------------- */

export function QuestsView() {
  const s = useLearner();
  const [tab, setTab] = useState<"daily" | "weekly" | "monthly">("daily");
  if (!s?.profile) return <Loading />;
  const m = missions(s);
  const list = m[tab];
  const done = list.filter((x) => x.done).length;
  return (
    <div className="grid gap-6">
      <section className="relative overflow-hidden rounded-xl bg-[linear-gradient(120deg,#7c4dff,#3f7bff)] p-6 text-white shadow-[0_6px_0_#3523b8] sm:p-8">
        <div className="relative z-10 max-w-md">
          <p className="font-display text-h1 font-[700]">Missions</p>
          <p className="mt-1 font-semibold text-white/85">Complete missions to win gems. New daily missions every morning.</p>
          <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/20 px-4 py-1.5 font-bold">
            {done}/{list.length} complete
          </p>
        </div>
        <Chest size={150} className="absolute -bottom-3 right-4 animate-float sm:right-10" />
      </section>
      <Segmented label="Period" value={tab} onChange={setTab} options={[{ value: "daily", label: "Daily" }, { value: "weekly", label: "Weekly" }, { value: "monthly", label: "Monthly" }]} className="self-start" />
      <Panel>
        <ul className="grid gap-5">
          {list.map((x) => (
            <MissionRow key={x.key} m={x} />
          ))}
        </ul>
      </Panel>
    </div>
  );
}

export function AchievementsView() {
  const s = useLearner();
  if (!s?.profile) return <Loading />;
  const list = achievements(s);
  const earned = list.filter((a) => a.earned).length;
  return (
    <>
      <p className="mb-5 font-bold text-fg-2">
        {earned} of {list.length} earned
      </p>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((a) => (
          <li key={a.id} data-tilt="8" className={cn("glass flex flex-col items-center gap-3 rounded-xl p-5 text-center", !a.earned && "opacity-75")}>
            <div className={cn(!a.earned && "grayscale")}>
              <GlowIcon tone={a.tone} size={72}>
                <Medal className="size-full" aria-hidden />
              </GlowIcon>
            </div>
            <div>
              <p className="font-display text-h3 font-[600]">{a.name}</p>
              <p className="text-small font-semibold text-fg-2">{a.description}</p>
            </div>
            {a.earned ? (
              <span className="flex items-center gap-1 rounded-full bg-ok-soft px-3 py-1 text-caption font-bold text-ok">
                <Check className="size-3.5" strokeWidth={3} aria-hidden /> Earned
              </span>
            ) : (
              <div className="flex w-full items-center gap-2">
                <ProgressBar value={a.progress} max={a.target} size="sm" label={a.name} />
                <span className="shrink-0 text-caption font-bold text-fg-2 tabular">
                  {a.progress}/{a.target}
                </span>
              </div>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

export function LeagueView() {
  const s = useLearner();
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const t = window.setTimeout(() => setNow(new Date()), 0);
    return () => window.clearTimeout(t);
  }, []);
  if (!s?.profile || !now) return <Loading />;
  const l = league(s, now);
  const podium = [l.rows[1], l.rows[0], l.rows[2]];
  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0">
        <div className="glass mb-6 flex items-end justify-center gap-4 rounded-xl px-4 pb-0 pt-8">
          {podium.map((r, i) => (
            <div key={r.name} className="flex w-32 flex-col items-center">
              {r.rank === 1 ? <Crown size={44} className="mb-1 animate-float" /> : null}
              <PersonAvatar name={r.name} size={r.rank === 1 ? 72 : 60} ring={r.you} look={r.you ? s.profile!.look : undefined} />
              <p className="mt-2 w-full truncate text-center text-small font-bold">{r.you ? "You" : r.name.split(" ")[0]}</p>
              <p className="text-caption font-bold text-fg-2 tabular">{r.xp} XP</p>
              <div
                className={cn(
                  "mt-2 grid w-full place-items-center rounded-t-lg font-display text-h1 font-[600] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.55),inset_0_-10px_18px_rgb(0_0_0/0.18)] [text-shadow:0_2px_3px_rgb(0_0_0/0.35)]",
                  i === 1
                    ? "h-28 bg-[linear-gradient(90deg,#8a5c06_0%,#e3ad24_18%,#fff1b0_34%,#f2c230_48%,#b07a0b_72%,#e3ad24_88%,#7a5005_100%)]"
                    : i === 0
                      ? "h-20 bg-[linear-gradient(90deg,#6b7385_0%,#c3cad8_20%,#f4f6fb_36%,#c9cfdb_52%,#8a92a5_76%,#b9c0ce_90%,#5f6676_100%)]"
                      : "h-14 bg-[linear-gradient(90deg,#6e3a17_0%,#c27a45_20%,#f2c19a_36%,#cf8a55_52%,#8f4f25_76%,#bb7444_90%,#5c2f12_100%)]",
                )}
              >
                {r.rank}
              </div>
            </div>
          ))}
        </div>
        <ol className="glass divide-y divide-line overflow-hidden rounded-xl">
          {l.rows.map((r) => (
            <li key={r.name} className={cn("flex items-center gap-4 px-5 py-3", r.you && "bg-ink-soft", r.rank === l.promote && "border-b-2 border-b-ok-strong")}>
              <span className={cn("w-6 text-center font-display text-h3 font-[700] tabular", r.rank <= l.promote ? "text-ok" : "text-fg-3")}>{r.rank}</span>
              <PersonAvatar name={r.name} size={40} look={r.you ? s.profile!.look : undefined} />
              <span className="flex-1 truncate font-bold">{r.you ? `${r.name} (you)` : r.name}</span>
              <span className="font-bold text-fg-2 tabular">{r.xp} XP</span>
            </li>
          ))}
        </ol>
      </div>
      <aside className="flex h-fit flex-col gap-4">
        <Panel>
          <div className="flex items-center gap-3">
            <TrophyArt size={64} />
            <div>
              <p className="font-display text-h2 font-[700]">#{l.rank}</p>
              <p className="text-small font-semibold text-fg-2">Your place this week</p>
            </div>
          </div>
          <p className="mt-4 text-small font-semibold text-fg-2">
            Top {l.promote} finish the week in the green zone. The league resets every Monday. Ends in {l.endsIn}.
          </p>
        </Panel>
        <Panel>
          <p className="text-small font-semibold text-fg-2">You are racing practice rivals. Live leagues with real learners open with online accounts.</p>
        </Panel>
      </aside>
    </div>
  );
}

/* Mistakes, notifications ---------------------------------------------------- */

function Empty({ icon, title, body, action }: { icon: ReactNode; title: string; body: string; action?: { href: string; label: string } }) {
  return (
    <div className="glass flex flex-col items-center gap-3 rounded-xl px-6 py-14 text-center">
      <GlowIcon tone="violet" size={64}>
        {icon}
      </GlowIcon>
      <p className="font-display text-h2 font-[600]">{title}</p>
      <p className="max-w-[44ch] text-fg-2">{body}</p>
      {action ? (
        <Link href={action.href} className="mt-2 inline-flex h-12 items-center rounded-xl bg-brand px-6 font-bold text-white glow">
          {action.label}
        </Link>
      ) : null}
    </div>
  );
}

export function MistakesView() {
  const s = useLearner();
  if (!s?.profile) return <Loading />;
  if (!s.mistakes.length) return <Empty icon={<Check className="size-full" aria-hidden />} title="No mistakes to review" body="When you get an answer wrong, it lands here with an explanation so you can fix it." action={{ href: "/learn", label: "Keep learning" }} />;
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="font-bold text-fg-2">{s.mistakes.length} to review</p>
        <Link href="/practice-session" className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand px-5 font-bold text-white glow">
          <RotateCcw className="size-4" aria-hidden /> Practice session
        </Link>
      </div>
      <ul className="grid gap-3">
        {s.mistakes.map((m) => (
          <li key={m.id} className="glass rounded-xl p-5">
            <p className="font-display text-h3 font-[600]">{m.prompt}</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <p className="rounded-lg bg-bad-soft px-4 py-2.5 text-small">
                <span className="block font-bold text-bad">Your answer</span>
                <span className="font-semibold">{m.yours || "(skipped)"}</span>
              </p>
              <p className="rounded-lg bg-ok-soft px-4 py-2.5 text-small">
                <span className="block font-bold text-ok">Correct answer</span>
                <span className="font-semibold">{m.correct}</span>
              </p>
            </div>
            {m.why ? <p className="mt-3 text-small font-semibold text-fg-2">{m.why}</p> : null}
            <div className="mt-3 flex items-center justify-between">
              <span className="text-caption font-semibold text-fg-3">{m.seen > 1 ? `Missed ${m.seen} times` : "Missed once"}</span>
              <Button size="sm" variant="secondary" icon={<Check aria-hidden />} onClick={() => resolveMistake(m.id)}>
                Got it
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

export function NotificationsView() {
  const s = useLearner();
  if (!s?.profile) return <Loading />;
  const items: { icon: ReactNode; tone: GlowTone; title: string; body: string; href: string }[] = [];
  const m = missions(s);
  const ready = [...m.daily, ...m.weekly, ...m.monthly].filter((x) => x.done && !x.claimed);
  if (ready.length) items.push({ icon: <Gem className="size-full" aria-hidden />, tone: "cyan", title: `${ready.length} ${ready.length === 1 ? "reward is" : "rewards are"} ready`, body: "Claim your gems on the Missions page.", href: "/quests" });
  if (liveStreak(s) > 0 && !studiedToday(s)) items.push({ icon: <Flame className="size-full" fill="currentColor" aria-hidden />, tone: "orange", title: `Keep your ${liveStreak(s)}-day streak`, body: "One lesson today keeps it alive.", href: "/learn" });
  if (s.mistakes.length) items.push({ icon: <RotateCcw className="size-full" aria-hidden />, tone: "gold", title: `${s.mistakes.length} ${s.mistakes.length === 1 ? "mistake" : "mistakes"} to review`, body: "Fix them now while they are fresh.", href: "/mistakes" });
  for (const a of achievements(s).filter((x) => x.earned)) items.push({ icon: <Medal className="size-full" aria-hidden />, tone: a.tone, title: `Achievement: ${a.name}`, body: a.description, href: "/achievements" });
  items.push({ icon: <Emblem size={30} glow={false} />, tone: "violet", title: `Welcome to Wisdawn, ${s.profile.name}!`, body: "Your course starts with the path on the Learn page.", href: "/learn" });
  return (
    <ul className="glass divide-y divide-line overflow-hidden rounded-xl">
      {items.map((n) => (
        <li key={n.title}>
          <Link href={n.href} className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-subtle">
            <GlowIcon tone={n.tone} size={44}>
              {n.icon}
            </GlowIcon>
            <span className="min-w-0 flex-1">
              <span className="block font-bold">{n.title}</span>
              <span className="block text-small font-semibold text-fg-2">{n.body}</span>
            </span>
            <ChevronRight className="size-5 text-fg-3" aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  );
}

/* Shop, certificates --------------------------------------------------------- */

export function ShopView() {
  const s = useLearner();
  const { toast } = useToast();
  if (!s?.profile) return <Loading />;
  const cost = 50;
  const full = s.freezes >= 2;
  return (
    <div className="grid gap-6">
      <section className="glass flex items-center gap-4 rounded-xl p-6">
        <GlowIcon tone="cyan" size={60}>
          <Gem className="size-full" aria-hidden />
        </GlowIcon>
        <div>
          <p className="font-display text-display font-[700] leading-none tabular">{s.quills}</p>
          <p className="font-semibold text-fg-2">gems to spend</p>
        </div>
        <p className="ml-auto hidden max-w-[32ch] text-small font-semibold text-fg-2 sm:block">Earn gems by finishing lessons, perfect scores, daily goals, missions and unit chests.</p>
      </section>
      <ul className="grid gap-4 md:grid-cols-2">
        <li className="glass flex flex-col gap-4 rounded-xl p-6">
          <div className="flex items-center gap-4">
            <GlowIcon tone="blue" size={64}>
              <Shield className="size-full" aria-hidden />
            </GlowIcon>
            <div>
              <p className="font-display text-h2 font-[600]">Streak freeze</p>
              <p className="text-small font-semibold text-fg-2">Keeps your streak safe if you miss a day. Hold up to 2.</p>
            </div>
          </div>
          <div className="mt-auto flex items-center justify-between">
            <span className="text-small font-bold text-fg-2">Equipped: {s.freezes}/2</span>
            <Button
              disabled={full || s.quills < cost}
              icon={<Gem aria-hidden />}
              onClick={() => {
                if (buyFreeze(cost)) {
                  playSfx("correct");
                  toast({ title: "Streak freeze equipped", tone: "ok" });
                }
              }}
            >
              {full ? "Full" : `${cost}`}
            </Button>
          </div>
        </li>
      </ul>
    </div>
  );
}

function CertificateCard({ s, levelId, title }: { s: LearnerState; levelId: "pre-a1" | "a1"; title: string }) {
  const final = finalOf(levelId);
  const result = final ? s.lessons[final.id] : undefined;
  const list = course.filter((l) => l.unit.levelId === levelId);
  const done = list.filter((l) => isDone(s, l)).length;
  const passed = Boolean(result && result.best >= PASS_MARK);
  const code = levelId === "pre-a1" ? "Pre-A1" : "A1";
  if (passed) {
    return (
      <section className="certificate relative overflow-hidden rounded-xl border-4 border-[#ffcf4d] bg-[#fffdf5] p-8 text-center text-[#1b1740] shadow-[0_20px_60px_-20px_rgb(0_0_0/0.5)] sm:p-12">
        <Emblem size={64} className="mx-auto" />
        <p className="mt-4 text-small font-bold tracking-wide text-[#6a5fa8]">Wisdawn certificate of achievement</p>
        <p className="mt-6 font-display text-h1 font-[700]">{s.profile!.name}</p>
        <p className="mt-2 font-semibold">has completed</p>
        <p className="mt-2 font-display text-h2 font-[700] text-[#4b2fe0]">
          {code} {title}
        </p>
        <p className="mt-4 text-small font-semibold text-[#5a5680]">
          Final assessment score {result!.best}% on {niceDate(result!.last)}. Estimated learning level, not an official CEFR certificate.
        </p>
        <Button className="mt-8 print:hidden" icon={<Printer aria-hidden />} onClick={() => window.print()}>
          Print or save as PDF
        </Button>
      </section>
    );
  }
  return (
    <Panel>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <Crown size={72} className="animate-float" />
        <div className="flex-1">
          <p className="font-display text-h2 font-[600]">
            {code} {title}
          </p>
          <p className="text-fg-2">Finish the level and score {PASS_MARK}% or more in the {code} final assessment to earn this certificate.</p>
          <div className="mt-3 flex items-center gap-3">
            <ProgressBar value={done} max={list.length} label={`${code} progress`} />
            <span className="shrink-0 text-small font-bold text-fg-2 tabular">
              {done}/{list.length}
            </span>
          </div>
        </div>
      </div>
    </Panel>
  );
}

export function CertificatesView() {
  const s = useLearner();
  if (!s?.profile) return <Loading />;
  return (
    <div className="grid gap-6">
      <CertificateCard s={s} levelId="pre-a1" title="Foundations" />
      <CertificateCard s={s} levelId="a1" title="Beginner" />
      <Panel>
        <p className="font-display text-h3 font-[600]">A2 to C2</p>
        <p className="mt-1 text-fg-2">Certificates for higher levels open as those levels are published.</p>
      </Panel>
    </div>
  );
}

/* Settings ------------------------------------------------------------------- */

const weatherIcons: Record<Weather, string> = { clear: "☀️", cloudy: "☁️", rain: "🌧️", snow: "❄️", fog: "🌫️", storm: "⛈️" };

/** Appearance: Auto follows the learner's clock and time zone; Day and Night fix it and show the top-bar switch. */
function AppearancePanel({ sound }: { sound: boolean }) {
  const { theme, setTheme, phase, weather, weatherChoice, setWeather } = useTheme();
  const zone = useMemo(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone.replace(/_/g, " ");
    } catch {
      return "your time zone";
    }
  }, []);
  const until = useMemo(() => weatherChangesOn(new Date()).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }), []);
  return (
    <Panel title="Appearance and sound">
      <div className="grid gap-6">
        <div className="grid gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-bold">Sky and theme</p>
              <p className="text-small font-semibold text-fg-2">
                {theme === "auto"
                  ? `Auto follows your clock (${zone}): morning, day, evening and night arrive on their own. Now: ${phaseNames[phase].toLowerCase()}.`
                  : "The switch in the top bar changes between day and night."}
              </p>
            </div>
            <Segmented
              label="Sky and theme"
              value={theme}
              onChange={(t) => setTheme(t)}
              options={[
                { value: "auto", label: "Auto" },
                { value: "light", label: "Day" },
                { value: "dark", label: "Night" },
              ]}
            />
          </div>
        </div>
        <div className="grid gap-3">
          <div>
            <p className="font-bold">Weather</p>
            <p className="text-small font-semibold text-fg-2">
              {weatherChoice === "auto" ? `Changes every two days. Now: ${weatherNames[weather].toLowerCase()}, until ${until}.` : `Always ${weatherNames[weather].toLowerCase()}.`}
            </p>
          </div>
          <div role="radiogroup" aria-label="Weather" className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
            {(["auto", "clear", "cloudy", "rain", "snow", "fog", "storm"] as const).map((w) => (
              <button
                key={w}
                type="button"
                role="radio"
                aria-checked={weatherChoice === w}
                onClick={() => setWeather(w)}
                className={cn("flex flex-col items-center gap-1 rounded-xl border-2 px-2 py-2.5 text-small font-bold transition-colors", weatherChoice === w ? "border-ink bg-ink-soft" : "border-line hover:border-line-strong")}
              >
                <span className="text-h3" aria-hidden>
                  {w === "auto" ? "🔄" : weatherIcons[w]}
                </span>
                {w === "auto" ? "Auto" : weatherNames[w].replace("Thunderstorm", "Storm").replace("Clear skies", "Clear")}
              </button>
            ))}
          </div>
        </div>
        <Switch checked={sound} onChange={(v) => setSound(v)} label="Sound effects" description="Short sounds for right and wrong answers" />
        <AmbientSwitch />
      </div>
    </Panel>
  );
}

export function SettingsView() {
  const s = useLearner();
  const router = useRouter();
  const { toast } = useToast();
  const [resetOpen, setResetOpen] = useState(false);
  const [wipeOpen, setWipeOpen] = useState(false);
  const [confirm, setConfirm] = useState("");
  const exportHref = useMemo(() => (s ? `data:application/json;charset=utf-8,${encodeURIComponent(JSON.stringify(s, null, 2))}` : "#"), [s]);
  if (!s?.profile) return <Loading />;
  const p = s.profile;

  return (
    <div className="grid gap-5">
      <Panel title="Profile" action={<Link href="/setup?edit=1" className="inline-flex h-10 items-center gap-2 rounded-xl border-2 border-line px-4 text-small font-bold hover:border-line-strong"><Pencil className="size-4" aria-hidden /> Edit</Link>}>
        <div className="flex items-center gap-4">
          <PersonAvatar name={p.name} look={p.look} size={64} ring />
          <div>
            <p className="font-display text-h3 font-[600]">{p.name}</p>
            <p className="text-small font-semibold text-fg-2">{[p.country, p.nativeLanguage, p.ageGroup].filter(Boolean).join(", ") || "Add more details in Edit"}</p>
          </div>
        </div>
      </Panel>
      <Panel title="Daily goal">
        <div role="radiogroup" aria-label="Daily goal" className="grid gap-2.5 sm:grid-cols-4">
          {dailyGoals.map((g) => (
            <button
              key={g.minutes}
              type="button"
              role="radio"
              aria-checked={p.dailyMinutes === g.minutes}
              onClick={() => {
                saveProfile({ ...p, dailyMinutes: g.minutes });
                toast({ title: `Daily goal: ${g.label}`, body: `${g.xp} XP a day`, tone: "ok" });
              }}
              className={cn("rounded-xl border-2 px-3 py-3 text-center transition-colors", p.dailyMinutes === g.minutes ? "border-ink bg-ink-soft" : "border-line hover:border-line-strong")}
            >
              <span className="block font-bold">{g.label}</span>
              <span className="block text-caption font-semibold text-fg-2">{g.xp} XP a day</span>
            </button>
          ))}
        </div>
      </Panel>
      <AppearancePanel sound={s.sound} />
      <Panel title="Your data">
        <p className="text-small font-semibold text-fg-2">Your progress is saved in this browser on this device. Download a copy to keep it safe.</p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <a href={exportHref} download="wisdawn-progress.json" className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border-2 border-line px-5 font-bold hover:border-line-strong">
            <Download className="size-4" aria-hidden /> Download my progress
          </a>
          <Button variant="ghost" className="text-bad hover:bg-bad-soft hover:text-bad sm:ml-auto" icon={<RotateCcw aria-hidden />} onClick={() => setResetOpen(true)}>
            Reset progress
          </Button>
          <Button variant="ghost" className="text-bad hover:bg-bad-soft hover:text-bad" icon={<Trash2 aria-hidden />} onClick={() => setWipeOpen(true)}>
            Delete everything
          </Button>
        </div>
      </Panel>
      <a href="mailto:support@wisdawn.app" className="glass flex items-center gap-4 rounded-xl px-5 py-4 font-bold hover:border-line-strong">
        <Bell className="size-5 text-ink" aria-hidden /> Help and feedback
        <ChevronRight className="ml-auto size-5 text-fg-3" aria-hidden />
      </a>

      <Dialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Reset all progress?"
        description="Your XP, streak, lessons, gems and mistakes on this device will be cleared. Your profile stays."
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setResetOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              disabled={confirm !== "RESET"}
              onClick={() => {
                resetProgress();
                setResetOpen(false);
                setConfirm("");
                toast({ title: "Progress reset", tone: "warn" });
              }}
            >
              Reset
            </Button>
          </>
        }
      >
        <label className="grid gap-1.5 pb-2">
          <span className="text-small font-bold">Type RESET to confirm</span>
          <Input value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="off" />
        </label>
      </Dialog>
      <Dialog
        open={wipeOpen}
        onClose={() => setWipeOpen(false)}
        title="Delete everything?"
        description="Your profile and all progress on this device will be deleted. You will start again from the beginning."
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setWipeOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                forgetEverything();
                try {
                  localStorage.removeItem(STORE_KEY);
                } catch {}
                router.replace("/");
              }}
            >
              Delete
            </Button>
          </>
        }
      />
    </div>
  );
}
