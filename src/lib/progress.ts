import { units } from "@/data/curriculum";
import type { LessonRef, ProgressStatus, Unit } from "@/data/types";
import { addDays, dayKey } from "./dates";
import type { LearnerState, Profile, StartLevel } from "./learner-store";

/* Daily goal ------------------------------------------------------------- */

export const dailyGoals = [
  { minutes: 5, xp: 20, label: "Casual" },
  { minutes: 10, xp: 30, label: "Regular" },
  { minutes: 15, xp: 50, label: "Serious" },
  { minutes: 20, xp: 70, label: "Intense" },
];

export function dailyXpGoal(profile: Profile | null) {
  return dailyGoals.find((g) => g.minutes === profile?.dailyMinutes)?.xp ?? 30;
}

/* Course order and lesson states ----------------------------------------- */

export type CourseLesson = LessonRef & { unit: Unit; index: number };

export const course: CourseLesson[] = units.flatMap((u) => u.chapters.flatMap((c) => c.lessons.map((l) => ({ ...l, unit: u })))).map((l, index) => ({ ...l, index }));

const startUnit: Record<StartLevel, string> = {
  zero: "pre-a1-u1",
  few: "pre-a1-u2",
  simple: "pre-a1-u5",
  confident: "pre-a1-u7",
};

export function startIndex(profile: Profile | null) {
  const unitId = startUnit[profile?.level ?? "zero"];
  return Math.max(0, course.findIndex((l) => l.unit.id === unitId));
}

/** Lessons open in order from the learner's starting point; earlier ones stay open to revisit. */
export function lessonStates(state: LearnerState): Map<string, ProgressStatus> {
  const map = new Map<string, ProgressStatus>();
  const start = startIndex(state.profile);
  let current = course.findIndex((l, i) => i >= start && !state.lessons[l.id]);
  if (current === -1) current = course.findIndex((l) => !state.lessons[l.id]);
  course.forEach((l, i) => {
    if (state.lessons[l.id]) map.set(l.id, "done");
    else if (i === current) map.set(l.id, "current");
    else if (i < start || i < current) map.set(l.id, "open");
    else map.set(l.id, "locked");
  });
  return map;
}

export function currentLesson(state: LearnerState) {
  const states = lessonStates(state);
  return course.find((l) => states.get(l.id) === "current") ?? null;
}

export function withStates(unit: Unit, states: Map<string, ProgressStatus>): Unit {
  const chapters = unit.chapters.map((c) => ({ ...c, lessons: c.lessons.map((l) => ({ ...l, status: states.get(l.id) ?? "locked" })) }));
  const all = chapters.flatMap((c) => c.lessons);
  const done = all.filter((l) => l.status === "done").length;
  const progress = Math.round((done / all.length) * 100);
  const status: ProgressStatus =
    done === all.length ? "done" : all.some((l) => l.status === "current") ? "current" : all.some((l) => l.status !== "locked") ? "open" : "locked";
  return { ...unit, chapters, progress, status };
}

export function liveUnits(state: LearnerState) {
  const states = lessonStates(state);
  return units.map((u) => withStates(u, states));
}

export function levelProgress(state: LearnerState) {
  const done = course.filter((l) => state.lessons[l.id]).length;
  return Math.round((done / course.length) * 100);
}

/* Streak and activity ---------------------------------------------------- */

/** A streak only counts if you studied today or yesterday. */
export function liveStreak(state: LearnerState) {
  const today = dayKey();
  if (state.lastActive === today || state.lastActive === addDays(today, -1)) return state.streak;
  if (state.lastActive === addDays(today, -2) && state.freezes > 0) return state.streak;
  return 0;
}

export function studiedToday(state: LearnerState) {
  return state.lastActive === dayKey();
}

export function today(state: LearnerState) {
  return state.days[dayKey()] ?? { xp: 0, seconds: 0, lessons: 0, correct: 0, answered: 0 };
}

const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function lastDays(state: LearnerState, n: number) {
  const goal = dailyXpGoal(state.profile);
  const t = dayKey();
  return Array.from({ length: n }, (_, i) => {
    const key = addDays(t, i - n + 1);
    const [y, m, d] = key.split("-").map(Number);
    const log = state.days[key];
    return {
      key,
      day: dayNames[new Date(y, m - 1, d).getDay()],
      date: d,
      xp: log?.xp ?? 0,
      minutes: Math.round((log?.seconds ?? 0) / 60),
      lessons: log?.lessons ?? 0,
      met: (log?.xp ?? 0) >= goal,
      today: key === t,
    };
  });
}

export function sumDays(state: LearnerState, n: number) {
  return lastDays(state, n).reduce(
    (a, d) => ({ xp: a.xp + d.xp, minutes: a.minutes + d.minutes, lessons: a.lessons + d.lessons, active: a.active + (d.xp > 0 ? 1 : 0) }),
    { xp: 0, minutes: 0, lessons: 0, active: 0 },
  );
}

export function accuracy(state: LearnerState) {
  let c = 0;
  let a = 0;
  for (const d of Object.values(state.days)) {
    c += d.correct;
    a += d.answered;
  }
  return a ? Math.round((c / a) * 100) : 0;
}

export function totalMinutes(state: LearnerState) {
  return Math.round(Object.values(state.days).reduce((a, d) => a + d.seconds, 0) / 60);
}

/** Monday of this week, for weekly missions and the league. */
export function weekStart(key = dayKey()) {
  const [y, m, d] = key.split("-").map(Number);
  const dow = (new Date(y, m - 1, d).getDay() + 6) % 7;
  return addDays(key, -dow);
}

function weekXp(state: LearnerState) {
  const start = weekStart();
  return Object.entries(state.days)
    .filter(([k]) => k >= start)
    .reduce((a, [, d]) => a + d.xp, 0);
}

function daysSince(state: LearnerState, from: string) {
  return Object.entries(state.days).filter(([k, d]) => k >= from && d.xp > 0);
}

/* Missions --------------------------------------------------------------- */

export interface LiveMission {
  key: string;
  title: string;
  progress: number;
  target: number;
  reward: number;
  done: boolean;
  claimed: boolean;
}

export function missions(state: LearnerState) {
  const t = dayKey();
  const d = today(state);
  const goal = dailyXpGoal(state.profile);
  const wk = weekStart();
  const month = t.slice(0, 7);
  const monthDays = daysSince(state, `${month}-01`);
  const monthXp = monthDays.reduce((a, [, x]) => a + x.xp, 0);
  const weekDays = daysSince(state, wk);
  const weekLessons = weekDays.reduce((a, [, x]) => a + x.lessons, 0);
  const wordsThisMonth = state.words.length;
  const unitsDone = liveUnits(state).filter((u) => u.status === "done").length;

  const make = (period: string, id: string, title: string, progress: number, target: number, reward: number): LiveMission => {
    const key = `${period}:${id}`;
    return { key, title, progress: Math.min(progress, target), target, reward, done: progress >= target, claimed: state.claimed.includes(key) };
  };

  return {
    daily: [
      make(t, "xp", `Earn ${goal} XP`, d.xp, goal, 10),
      make(t, "lessons", "Complete 2 lessons", d.lessons, 2, 10),
      make(t, "correct", "Get 15 answers right", d.correct, 15, 15),
    ],
    weekly: [
      make(wk, "xp", "Earn 250 XP this week", weekXp(state), 250, 40),
      make(wk, "days", "Study on 5 days", weekDays.length, 5, 50),
      make(wk, "lessons", "Complete 10 lessons", weekLessons, 10, 40),
    ],
    monthly: [
      make(month, "xp", "Earn 1,000 XP this month", monthXp, 1000, 120),
      make(month, "days", "Study on 20 days", monthDays.length, 20, 120),
      make(month, "words", "Learn 100 words", wordsThisMonth, 100, 100),
      make(month, "unit", "Finish a whole unit", unitsDone, 1, 80),
    ],
  };
}

/* Achievements ----------------------------------------------------------- */

export interface LiveAchievement {
  id: string;
  name: string;
  description: string;
  progress: number;
  target: number;
  earned: boolean;
  tone: "gold" | "violet" | "blue" | "green" | "orange" | "pink" | "cyan";
}

export function achievements(state: LearnerState): LiveAchievement[] {
  const lessonsDone = Object.keys(state.lessons).length;
  const u = liveUnits(state);
  const list: Omit<LiveAchievement, "earned">[] = [
    { id: "first", name: "First step", description: "Finish your first lesson", progress: lessonsDone, target: 1, tone: "violet" },
    { id: "ten", name: "Getting going", description: "Finish 10 lessons", progress: lessonsDone, target: 10, tone: "blue" },
    { id: "streak3", name: "On a roll", description: "Reach a 3-day streak", progress: state.longestStreak, target: 3, tone: "orange" },
    { id: "streak7", name: "Week one", description: "Reach a 7-day streak", progress: state.longestStreak, target: 7, tone: "orange" },
    { id: "streak30", name: "Unstoppable", description: "Reach a 30-day streak", progress: state.longestStreak, target: 30, tone: "orange" },
    { id: "xp100", name: "Spark", description: "Earn 100 XP", progress: state.xp, target: 100, tone: "gold" },
    { id: "xp1000", name: "Bright mind", description: "Earn 1,000 XP", progress: state.xp, target: 1000, tone: "gold" },
    { id: "perfect", name: "Flawless", description: "Finish a lesson with no mistakes", progress: state.perfect, target: 1, tone: "green" },
    { id: "words50", name: "Word collector", description: "Learn 50 words", progress: state.words.length, target: 50, tone: "pink" },
    { id: "alphabet", name: "Alphabet complete", description: "Finish Unit 1: Meet the alphabet", progress: u[0].status === "done" ? 1 : 0, target: 1, tone: "cyan" },
    { id: "sounds", name: "Sound detective", description: "Finish Unit 2: Letter sounds", progress: u[1].status === "done" ? 1 : 0, target: 1, tone: "cyan" },
    { id: "foundations", name: "Foundations", description: "Finish every Pre-A1 lesson", progress: lessonsDone, target: course.length, tone: "violet" },
  ];
  return list.map((a) => ({ ...a, progress: Math.min(a.progress, a.target), earned: a.progress >= a.target }));
}

/* League ----------------------------------------------------------------- */

const rivals = [
  "Oliver Bennett",
  "Amara Okafor",
  "Kenji Watanabe",
  "Lucía Ortega",
  "Mehmet Yılmaz",
  "Priya Nair",
  "Thanh Nguyen",
  "Jonas Becker",
  "Fatima Zahra",
  "Diego Santos",
  "Hana Kim",
  "Chloe Martin",
  "Omar Haddad",
  "Isla Campbell",
];

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0) / 4294967296;
}

/** Weekly practice league: you race practice rivals whose XP builds through the week. */
export function league(state: LearnerState, now: Date) {
  const wk = weekStart(dayKey(now));
  const [y, m, d] = wk.split("-").map(Number);
  const elapsed = Math.min(1, Math.max(0.04, (now.getTime() - new Date(y, m - 1, d).getTime()) / (7 * 86400000)));
  const others = rivals.map((name) => {
    const target = 30 + Math.round(hash(wk + name) * 300);
    return { name, xp: Math.round(target * elapsed), you: false };
  });
  const me = { name: state.profile?.name || "You", xp: weekXp(state), you: true };
  const rows = [...others, me].sort((a, b) => b.xp - a.xp || (a.you ? -1 : 1)).map((r, i) => ({ ...r, rank: i + 1 }));
  const msLeft = new Date(y, m - 1, d + 7).getTime() - now.getTime();
  const days = Math.floor(msLeft / 86400000);
  const hours = Math.floor((msLeft % 86400000) / 3600000);
  return { rows, rank: rows.find((r) => r.you)!.rank, endsIn: days > 0 ? `${days}d ${hours}h` : `${hours}h`, promote: 5 };
}
