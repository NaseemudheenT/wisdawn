"use client";

import { useAudioOutputs } from "@/lib/audio-devices";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { clearActivity, useActivities } from "@/lib/live-activity";
import { Phone, PhoneOff } from "lucide-react";
import { useActiveCourse } from "@/lib/active-course";
import { courseNext } from "@/lib/course-next";
import { CreditIcon, StreakIcon } from "@/components/art/symbols";
import { cn } from "@/lib/cn";
import { useLearner } from "@/lib/learner-store";
import { currentLesson, dailyXpGoal, liveStreak, missions, studiedToday } from "@/lib/progress";
import { dayKey } from "@/lib/dates";
import { weatherNames } from "@/lib/theme";
import { useTheme } from "./preview";
import { readClock, subscribeClock, WEATHER_ICON } from "./sky-chip";
import { setAmbient, useAmbient } from "@/components/studio/ambient";
import { stopFocus, useFocus } from "@/lib/focus";
import { readLiveWeather } from "@/lib/live-weather";
import { CourseIcon, Glyph } from "@/components/ui/glyph";

/**
 * The Wisdawn Island: a live capsule in the middle of the top panel, like the Dynamic Island on a phone.
 * It keeps one fixed width (so the panel around it never jumps) and changes between live activities inside:
 * a running focus timer always comes first, then rewards waiting, the clock with the weather (the real
 * temperature when live weather is on), today's goal, the streak, music playing and the next lesson.
 * It bursts with "+XP" the moment points are earned and opens into a live panel when tapped, with sounds.
 * Pointing at it pauses it; it never moves with Calm motion.
 */

type Activity = { key: string; lead: ReactNode; text: ReactNode; label: string };

function Ring({ value, size = 20, stroke = 3 }: { value: number; size?: number; stroke?: number }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgb(255 255 255 / 0.18)" strokeWidth={stroke} />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="url(#island-ring)" strokeWidth={stroke} strokeLinecap="round" strokeDasharray={`${c * Math.min(1, value)} ${c}`} />
    </svg>
  );
}

/**
 * `embedded`: the island inside the Control Center on feature pages. It fills the panel's width and its
 * live panel opens in place below it instead of floating.
 */
export function DynamicIsland({ className, embedded = false }: { className?: string; embedded?: boolean }) {
  const s = useLearner();
  const { weather, phase } = useTheme();
  const now = useSyncExternalStore(subscribeClock, readClock, () => "");
  const [time, date] = now.split("|");
  const [clock, ampm] = (time ?? "").split(" ");
  const short = clock ?? "";
  const [index, setIndex] = useState(0);
  const [hover, setHover] = useState(false);
  const [open, setOpen] = useState(false);
  const [burst, setBurst] = useState<{ xp: number; n: number } | null>(null);
  // Short device alerts: headphones connected or removed (the island keeps watching the outputs).
  useAudioOutputs();
  const [notice, setNotice] = useState<{ icon: string; text: string; n: number } | null>(null);
  useEffect(() => {
    let t = 0;
    const on = (e: Event) => {
      const d = (e as CustomEvent<{ type: string; label: string; headphones: boolean }>).detail;
      const what = d.headphones ? d.label : d.label || "Sound output";
      setNotice({ icon: d.headphones ? "🎧" : "🔊", text: d.type === "connected" ? `${what} connected` : `${what} removed`, n: Date.now() });
      window.clearTimeout(t);
      t = window.setTimeout(() => setNotice(null), 3200);
    };
    const onNotice = (e: Event) => {
      const d = (e as CustomEvent<{ icon: string; text: string }>).detail;
      setNotice({ icon: d.icon, text: d.text, n: Date.now() });
      window.clearTimeout(t);
      t = window.setTimeout(() => setNotice(null), 3200);
    };
    window.addEventListener("wisdawn:audio-device", on);
    window.addEventListener("wisdawn:island-notice", onNotice);
    return () => {
      window.removeEventListener("wisdawn:audio-device", on);
      window.removeEventListener("wisdawn:island-notice", onNotice);
      window.clearTimeout(t);
    };
  }, []);
  const root = useRef<HTMLDivElement>(null);
  const lastXp = useRef<number | null>(null);

  const goal = dailyXpGoal(s?.profile ?? null);
  const today = s ? (s.days[dayKey()]?.xp ?? 0) : 0;
  const streak = s ? liveStreak(s) : 0;
  const lit = s ? studiedToday(s) : false;
  const course = useActiveCourse();
  const live = useActivities();
  const ringing = live.some((x) => x.id === "call-in");
  useEffect(() => {
    if (!ringing) return;
    const t = window.setTimeout(() => setOpen(true), 0);
    return () => window.clearTimeout(t);
  }, [ringing]);
  // What's next in the course the learner is in now (English uses its lesson path).
  const next = useMemo(() => {
    if (!s) return null;
    if (course.id === "english") {
      const l = currentLesson(s);
      return l ? { title: l.title, href: `/lesson/${l.id}`, sub: "English" } : null;
    }
    const n = courseNext(course.id, s);
    return n ? { title: n.title, href: n.href, sub: course.name } : null;
  }, [s, course.id, course.name]);
  const ready = useMemo(() => {
    if (!s) return 0;
    const m = missions(s);
    return [...m.daily, ...m.weekly, ...m.monthly].filter((x) => x.done && !x.claimed).length;
  }, [s]);
  const icon = phase === "night" && weather === "clear" ? "🌙" : WEATHER_ICON[weather];
  const amb = useAmbient();
  const focus = useFocus();
  // Only the shown text needs the real temperature; it is read when the clock ticks.
  const liveWx = now ? readLiveWeather() : null;
  const temp = liveWx ? `${liveWx.temp}°` : null;
  const mm = String(Math.floor(focus.left / 60)).padStart(2, "0");
  const ss = String(focus.left % 60).padStart(2, "0");

  const activities: Activity[] = [];
  if (ready) activities.push({ key: "rewards", lead: <Glyph e="🎁" size={15} />, text: `${ready} reward${ready > 1 ? "s" : ""} ready`, label: `${ready} rewards ready to claim` });
  activities.push({
    key: "clock",
    lead: <Glyph e={icon} size={15} />,
    text: (
      <span className="tabular">
        {short}
        <span className="ml-0.5 text-[10px] font-extrabold opacity-70">{ampm}</span>
        {temp ? <span className="ml-1.5 opacity-85">{temp}</span> : null}
      </span>
    ),
    label: `${time}, ${weatherNames[weather]}${temp ? `, ${temp}` : ""}`,
  });
  activities.push({
    key: "goal",
    lead: <Ring value={today / goal} />,
    text: (
      <span className="tabular">
        {today}
        <span className="opacity-60">/{goal} XP</span>
      </span>
    ),
    label: `${today} of ${goal} XP today`,
  });
  activities.push({
    key: "streak",
    lead: <StreakIcon lit={lit} />,
    text: streak ? `${streak}-day streak` : "Start a streak",
    label: streak ? `${streak}-day streak` : "No streak yet",
  });
  if (amb.on) activities.push({ key: "music", lead: <span className="island-eq" aria-hidden><i /><i /><i /></span>, text: "Calm music", label: "Calm music is playing" });
  if (next) activities.unshift({ key: `next-${course.id}`, lead: <CourseIcon id={course.id} size={14} />, text: <span className="truncate">{next.title}</span>, label: `${course.name}: next is ${next.title}` });

  const focusing = focus.mode !== "idle";
  const shown = notice
    ? { key: `notice-${notice.n}`, lead: notice.icon ? <Glyph e={notice.icon} size={15} /> : <span className="island-dot" />, text: <span className="island-burst-text truncate">{notice.text}</span>, label: notice.text }
    : burst
    ? { key: `burst-${burst.n}`, lead: <Glyph e="✨" size={15} />, text: <span className="island-burst-text">+{burst.xp} XP</span>, label: `You earned ${burst.xp} XP` }
    : live[0]
      ? {
          key: `live-${live[0].id}`,
          lead: live[0].progress !== undefined ? <Ring value={live[0].progress} /> : <span className="text-[15px] leading-none">{live[0].icon}</span>,
          text: <span className="truncate">{live[0].title}{live[0].detail ? <span className="ml-1.5 opacity-75">{live[0].detail}</span> : null}</span>,
          label: `${live[0].title}${live[0].detail ? `, ${live[0].detail}` : ""}`,
        }
    : focusing
      ? { key: "focus", lead: <Ring value={1 - focus.left / Math.max(1, focus.length)} />, text: <span className="tabular">{focus.mode === "break" ? "Break" : "Focus"} {mm}:{ss}</span>, label: `${focus.mode === "break" ? "Break" : "Focus"}: ${mm}:${ss} left` }
      : activities[index % activities.length];
  const toggleOpen = () => {
    setOpen((o) => !o);
  };

  // Move to the next activity every few seconds, unless the learner is looking at it.
  useEffect(() => {
    if (hover || open || burst) return;
    const calm = document.documentElement.classList.contains("calm-motion") || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm) return;
    const id = window.setInterval(() => setIndex((i) => i + 1), 6500);
    return () => window.clearInterval(id);
  }, [hover, open, burst]);

  // Points just earned: show them for a moment.
  const xp = s?.xp ?? null;
  useEffect(() => {
    const prev = lastXp.current;
    lastXp.current = xp;
    if (prev === null || xp === null || xp <= prev) return;
    const gained = xp - prev;
    const t1 = window.setTimeout(() => {
      setBurst({ xp: gained, n: Date.now() });
    }, 0);
    const t2 = window.setTimeout(() => setBurst(null), 2800);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [xp]);

  // Close the panel on Escape or a click elsewhere.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: PointerEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  // Before the clock is known (the first frame after a reload) the capsule already has its exact shape and size,
  // so it never shows as a square box.
  if (!now) return <span className={cn("island island-rim block rounded-full", embedded ? "h-[46px] w-full" : "h-[38px] w-[124px] min-[420px]:w-[150px] sm:w-[184px]", className)} aria-hidden />;

  return (
    <div ref={root} className={cn("relative", className)} onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)}>
      <svg width="0" height="0" className="absolute" aria-hidden>
        <defs>
          <linearGradient id="island-ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffd36b" />
            <stop offset="1" stopColor="#ff9f5a" />
          </linearGradient>
        </defs>
      </svg>
      <button
        type="button"
        onClick={toggleOpen}
        aria-expanded={open}
        aria-controls="island-panel"
        aria-label={`${shown.label}. Open the live panel`}
        className={cn(
          "island island-rim flex items-center justify-center overflow-hidden rounded-full px-3 text-[14px] font-bold text-white transition-transform active:scale-95",
          embedded ? "h-[46px] w-full" : "h-[38px] w-[124px] min-[420px]:w-[150px] sm:w-[184px]",
          burst && "is-burst",
        )}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={shown.key}
            className="flex min-w-0 max-w-full items-center gap-2 whitespace-nowrap"
            initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
            transition={{ duration: 0.32, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <span className="grid size-5 shrink-0 place-items-center">{shown.lead}</span>
            <span className="min-w-0 truncate">{shown.text}</span>
          </motion.span>
        </AnimatePresence>
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            id="island-panel"
            role="dialog"
            aria-label="Live panel"
            className={cn(
              "island island-panel z-50 rounded-[30px] p-4 text-white",
              embedded ? "relative mt-2 w-full" : "absolute left-1/2 top-[calc(100%+10px)] w-[330px]",
            )}
            initial={embedded ? { opacity: 0, scaleY: 0.6, y: -10 } : { opacity: 0, scaleX: 0.42, scaleY: 0.2, x: "-50%", y: -18 }}
            animate={embedded ? { opacity: 1, scaleY: 1, y: 0 } : { opacity: 1, scaleX: 1, scaleY: 1, x: "-50%", y: 0 }}
            exit={embedded ? { opacity: 0, scaleY: 0.6, y: -10 } : { opacity: 0, scaleX: 0.42, scaleY: 0.2, x: "-50%", y: -18 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            style={{ transformOrigin: "50% 0%" }}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-display text-[34px] font-[700] leading-none tabular">
                  {short}
                  <span className="ml-0.5 text-[14px] font-extrabold opacity-70">{ampm}</span>
                </p>
                <p className="mt-1 text-small font-semibold text-white/65">{date}</p>
              </div>
              <div className="text-right">
                <p className="leading-none"><Glyph e={icon} size={28} /></p>
                <p className="mt-1 text-small font-semibold text-white/65">
                  {temp ? `${temp} ` : ""}
                  {weatherNames[weather]}
                </p>
                {liveWx ? <p className="text-[10.5px] font-bold text-white/50">Live, your location</p> : null}
              </div>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2">
              <div className="island-tile">
                <span className="relative grid place-items-center">
                  <Ring value={today / goal} size={44} stroke={5} />
                  <span className="absolute text-[11px] font-extrabold tabular">{Math.min(100, Math.round((today / goal) * 100))}%</span>
                </span>
                <span className="text-[11px] font-bold text-white/65">
                  {today}/{goal} XP
                </span>
              </div>
              <div className="island-tile">
                <span className="grid h-11 place-items-center text-[26px]">
                  <StreakIcon lit={lit} />
                </span>
                <span className="text-[11px] font-bold text-white/65">{streak ? `${streak}-day streak` : "No streak yet"}</span>
              </div>
              <div className="island-tile">
                <span className="grid h-11 place-items-center">
                  <CreditIcon />
                </span>
                <span className="text-[11px] font-bold text-white/65">{s?.quills ?? 0} credits</span>
              </div>
            </div>
            {live.length ? (
              <ul className="mt-3 grid gap-2" aria-label="Happening now">
                {live.map((a) => (
                  <li key={a.id}>
                    {a.id === "call-in" ? (
                      <div className="flex items-center gap-3 rounded-2xl bg-white/10 px-3.5 py-2.5 ring-1 ring-white/12">
                        <Glyph e={a.icon} size={20} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-small font-bold">{a.title}</span>
                          <span className="block truncate text-[11.5px] text-white/65">WisTalk</span>
                        </span>
                        <button type="button" onClick={() => clearActivity("call-in")} className="grid size-10 place-items-center rounded-full bg-[#ff3b30] text-white" aria-label="Decline">
                          <PhoneOff className="size-[18px]" aria-hidden />
                        </button>
                        <Link href={a.href ?? "#"} onClick={() => { clearActivity("call-in"); setOpen(false); }} className="grid size-10 place-items-center rounded-full bg-[#34c759] text-white" aria-label="Answer">
                          <Phone className="size-[18px]" aria-hidden />
                        </Link>
                      </div>
                    ) : (
                    <Link href={a.href ?? "#"} onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-2xl bg-white/10 px-3.5 py-2.5 text-small font-bold ring-1 ring-white/12 hover:bg-white/15">
                      <Glyph e={a.icon} size={18} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate">{a.title}</span>
                        {a.detail ? <span className="block truncate text-[11.5px] text-white/65">{a.detail}</span> : null}
                        {a.progress !== undefined ? (
                          <span className="mt-1 block h-1 overflow-hidden rounded-full bg-white/15">
                            <span className="block h-full rounded-full bg-white" style={{ width: `${Math.round(Math.min(1, Math.max(0, a.progress)) * 100)}%` }} />
                          </span>
                        ) : null}
                      </span>
                      <span aria-hidden>›</span>
                    </Link>
                    )}
                  </li>
                ))}
              </ul>
            ) : null}
            {focusing || amb.on ? (
              <div className="mt-3 grid gap-2">
                {focusing ? (
                  <div className="flex items-center justify-between rounded-2xl bg-white/10 px-3.5 py-2.5 text-small font-bold ring-1 ring-white/12">
                    <span className="tabular inline-flex items-center gap-1"><Glyph e="⏱" size={13} /> {focus.mode === "break" ? "Break" : "Focus"} · {mm}:{ss} left</span>
                    <button type="button" onClick={() => stopFocus()} className="rounded-full bg-white/15 px-3 py-1 text-[12px] hover:bg-white/25">Stop</button>
                  </div>
                ) : null}
                {amb.on ? (
                  <div className="flex items-center justify-between rounded-2xl bg-white/10 px-3.5 py-2.5 text-small font-bold ring-1 ring-white/12">
                    <span className="flex items-center gap-2"><span className="island-eq" aria-hidden><i /><i /><i /></span> Calm music playing</span>
                    <button type="button" onClick={() => setAmbient({ on: false })} className="rounded-full bg-white/15 px-3 py-1 text-[12px] hover:bg-white/25">Pause</button>
                  </div>
                ) : null}
              </div>
            ) : null}
            {ready ? (
              <Link href="/quests" onClick={() => setOpen(false)} className="mt-3 flex items-center justify-between rounded-2xl bg-white/10 px-3.5 py-2.5 text-small font-bold ring-1 ring-white/12 hover:bg-white/15">
                <span className="inline-flex items-center gap-1.5"><Glyph e="🎁" size={14} /> {ready} reward{ready > 1 ? "s" : ""} ready to claim</span>
                <span aria-hidden>›</span>
              </Link>
            ) : null}
            {next ? (
              <Link href={next.href} onClick={() => setOpen(false)} className="island-go mt-3 flex items-center justify-between gap-3 rounded-2xl px-4 py-3 font-bold">
                <span className="min-w-0">
                  <span className="block text-[11px] font-extrabold tracking-wide text-white/75">CONTINUE {next.sub.toUpperCase()}</span>
                  <span className="block truncate">{next.title}</span>
                </span>
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white text-[#3b24c8]" aria-hidden>
                  ▶
                </span>
              </Link>
            ) : null}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
