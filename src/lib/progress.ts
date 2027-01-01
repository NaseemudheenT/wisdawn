import { levels, units } from "@/data/curriculum";
import type { LessonRef, LevelId, ProgressStatus, Unit } from "@/data/types";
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

export type CourseLesson = LessonRef & { unit: Unit; index: number; ready: boolean };

/** Every lesson from Pre-A1 to C2 in teaching order. `ready` lessons have written content. */
export const course: CourseLesson[] = units
  .flatMap((u) => u.chapters.flatMap((c) => c.lessons.map((l) => ({ ...l, unit: u, ready: Boolean(u.ready) }))))
  .map((l, index) => ({ ...l, index }));

/** A unit test or final assessment counts as passed at 70%. */
export const PASS_MARK = 70;

const startUnit: Record<StartLevel, string> = {
  zero: "pre-a1-u1",
  few: "pre-a1-u2",
  simple: "a1-u1",
  confident: "a1-u6",
};

/** Finished with evidence: tests must be passed, not just attempted. */
export function isDone(state: LearnerState, l: LessonRef) {
  const r = state.lessons[l.id];
  if (!r) return false;
  return l.kind === "exam" ? r.best >= PASS_MARK : true;
}

export function startIndex(profile: Profile | null) {
  const unitId = profile?.placedUnit ?? startUnit[profile?.level ?? "zero"];
  return Math.max(0, course.findIndex((l) => l.unit.id === unitId));
}

/** Lessons open in order from the learner's starting point; earlier ones stay open to revisit. */
export function lessonStates(state: LearnerState): Map<string, ProgressStatus> {
  const map = new Map<string, ProgressStatus>();
  const start = startIndex(state.profile);
  let current = course.findIndex((l, i) => i >= start && l.ready && !isDone(state, l));
  if (current === -1) current = course.findIndex((l) => l.ready && !isDone(state, l));
  course.forEach((l, i) => {
    if (!l.ready) map.set(l.id, "soon");
    else if (isDone(state, l)) map.set(l.id, "done");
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
  const status: ProgressStatus = !unit.ready
    ? "soon"
    : done === all.length
      ? "done"
      : all.some((l) => l.status === "current")
        ? "current"
        : all.some((l) => l.status !== "locked")
          ? "open"
          : "locked";
  return { ...unit, chapters, progress, status };
}

export function liveUnits(state: LearnerState) {
  const states = lessonStates(state);
  return units.map((u) => withStates(u, states));
}

export function levelProgress(state: LearnerState, levelId?: LevelId) {
  const id = levelId ?? currentLevelId(state);
  const list = course.filter((l) => l.unit.levelId === id);
  const done = list.filter((l) => isDone(state, l)).length;
  return list.length ? Math.round((done / list.length) * 100) : 0;
}

/** The level the learner is working in now: the level of their next lesson. */
export function currentLevelId(state: LearnerState): LevelId {
  const now = currentLesson(state);
  return now?.unit.levelId ?? "a1";
}

export function finalOf(levelId: LevelId) {
  return course.find((l) => l.unit.levelId === levelId && l.kind === "exam" && /final assessment$/.test(l.title));
}

/** Estimated learning level from passed final assessments. Not an official CEFR result. */
export function estimatedLevel(state: LearnerState) {
  let reached: (typeof levels)[number] | null = null;
  for (const lv of levels) {
    const f = finalOf(lv.id);
    if (f && isDone(state, f)) reached = lv;
  }
  const working = levels.find((l) => l.id === currentLevelId(state))!;
  return { reached, working };
}

export function levelStatus(state: LearnerState, levelId: LevelId): "done" | "current" | "open" | "locked" | "soon" {
  const lv = levels.find((l) => l.id === levelId)!;
  if (!lv.ready) return "soon";
  const f = finalOf(levelId);
  if (f && isDone(state, f)) return "done";
  if (currentLevelId(state) === levelId) return "current";
  return course.some((l) => l.unit.levelId === levelId && state.lessons[l.id]) ? "open" : "locked";
}

/* Streak and activity ---------------------------------------------------- */

/** A streak only counts if you studied today or yesterday. */
export function liveStreak(state: LearnerState, todayKey = dayKey()) {
  if (state.lastActive === todayKey || state.lastActive === addDays(todayKey, -1)) return state.streak;
  if (state.lastActive === addDays(todayKey, -2) && state.freezes > 0) return state.streak;
  return 0;
}

export function studiedToday(state: LearnerState) {
  return state.lastActive === dayKey();
}

export function today(state: LearnerState, todayKey = dayKey()) {
  return state.days[todayKey] ?? { xp: 0, seconds: 0, lessons: 0, correct: 0, answered: 0 };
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

export function weekXp(state: LearnerState) {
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
      make(t, "speed", "Play a game", state.games?.day === t ? state.games.dayPlays : 0, 1, 10),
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
  tone: "gold" | "violet" | "blue" | "green" | "orange" | "indigo" | "cyan";
}

/**
 * Lessons finished in every course the learner state records: English and the language and coding courses (their
 * lesson records, not practice sessions) and the subject lessons (claimed when finished). With the courses they
 * belong to, so badges can count courses explored.
 */
export function lessonsAcrossCourses(state: LearnerState) {
  const english = new Set(course.map((l) => l.id));
  const ids = Object.keys(state.lessons).filter((id) => !id.startsWith("practice"));
  const subjectsDone = state.claimed.filter((c) => c.startsWith("act:subject-")).map((c) => c.slice("act:subject-".length));
  const courses = new Set([
    ...ids.map((id) => (english.has(id) ? "english" : id.split("-")[0])),
    ...subjectsDone.map((id) => `subject:${id.split("-")[0]}`),
  ]);
  return { count: ids.length + subjectsDone.length, courses: courses.size };
}

export function achievements(state: LearnerState): LiveAchievement[] {
  const all = lessonsAcrossCourses(state);
  const g = state.games;
  const topScore = g ? Math.max(0, ...Object.values(g.best)) : 0;
  const u = liveUnits(state);
  const unitDone = (id: string) => (u.find((x) => x.id === id)?.status === "done" ? 1 : 0);
  const preCount = course.filter((l) => l.unit.levelId === "pre-a1").length;
  const preDone = course.filter((l) => l.unit.levelId === "pre-a1" && isDone(state, l)).length;
  const a1Final = finalOf("a1");
  const list: Omit<LiveAchievement, "earned">[] = [
    { id: "first", name: "First step", description: "Finish your first lesson", progress: all.count, target: 1, tone: "violet" },
    { id: "ten", name: "Getting going", description: "Finish 10 lessons", progress: all.count, target: 10, tone: "blue" },
    { id: "explorer", name: "Explorer", description: "Finish a lesson in 3 different courses", progress: all.courses, target: 3, tone: "cyan" },
    { id: "speed1", name: "Quick off the mark", description: "Play your first Speed Round", progress: g?.speedPlays ?? g?.plays ?? 0, target: 1, tone: "orange" },
    { id: "speed20", name: "Lightning", description: "Score 20 in one Speed Round", progress: topScore, target: 20, tone: "gold" },
    { id: "speed25", name: "Speed regular", description: "Play 25 Speed Rounds", progress: g?.speedPlays ?? g?.plays ?? 0, target: 25, tone: "orange" },
    { id: "match30", name: "Sharp eyes", description: "Finish a Word Match in 30 seconds or less", progress: Object.values(g?.match ?? {}).some((sec) => sec > 0 && sec <= 30) ? 1 : 0, target: 1, tone: "blue" },
    { id: "daily5", name: "Every day counts", description: "Play the Daily Five on 5 different days", progress: new Set(Object.keys(g?.daily ?? {}).map((k) => k.split(":")[0])).size, target: 5, tone: "green" },
    { id: "streak3", name: "On a roll", description: "Reach a 3-day streak", progress: state.longestStreak, target: 3, tone: "orange" },
    { id: "streak7", name: "Week one", description: "Reach a 7-day streak", progress: state.longestStreak, target: 7, tone: "orange" },
    { id: "streak30", name: "Unstoppable", description: "Reach a 30-day streak", progress: state.longestStreak, target: 30, tone: "orange" },
    { id: "xp100", name: "Spark", description: "Earn 100 XP", progress: state.xp, target: 100, tone: "gold" },
    { id: "xp1000", name: "Bright mind", description: "Earn 1,000 XP", progress: state.xp, target: 1000, tone: "gold" },
    { id: "perfect", name: "Flawless", description: "Finish a lesson with no mistakes", progress: state.perfect, target: 1, tone: "green" },
    { id: "words50", name: "Word collector", description: "Learn 50 words", progress: state.words.length, target: 50, tone: "indigo" },
    { id: "alphabet", name: "Alphabet complete", description: "Pass Pre-A1 Unit 1: Discovering English", progress: unitDone("pre-a1-u1"), target: 1, tone: "cyan" },
    { id: "sounds", name: "Sound detective", description: "Pass Pre-A1 Unit 2: English sounds", progress: unitDone("pre-a1-u2"), target: 1, tone: "cyan" },
    { id: "foundations", name: "Foundations", description: "Finish every Pre-A1 lesson", progress: preDone, target: preCount, tone: "violet" },
    { id: "beginner", name: "Beginner certified", description: "Pass the A1 final assessment", progress: a1Final && isDone(state, a1Final) ? 1 : 0, target: 1, tone: "gold" },
  ];
  return list.map((a) => ({ ...a, progress: Math.min(a.progress, a.target), earned: a.progress >= a.target }));
}

/* League ----------------------------------------------------------------- */

/** One row of the weekly league. Real learners only: there are no made-up rivals. */
export type LeagueEntry = { name: string; xp: number; you: boolean; rank: number; handle?: string | null; look?: unknown };

/**
 * This week's league. `board` is the real league from the Wisdawn cloud (learners of the same age group, see
 * league_board); without it (signed out or offline) the league honestly shows only the learner.
 */
export function league(state: LearnerState, now: Date, board?: { place: number; handle: string | null; first_name: string | null; look: unknown; xp: number; me: boolean; total: number }[] | null) {
  const wk = weekStart(dayKey(now));
  const [y, m, d] = wk.split("-").map(Number);
  const mine = weekXp(state);
  const myName = state.profile?.name || "You";
  let rows: LeagueEntry[];
  let total: number;
  if (board && board.length) {
    rows = board.map((r) => (r.me ? { name: myName, xp: Math.max(mine, r.xp), you: true, rank: r.place, handle: r.handle, look: state.profile?.look } : { name: r.first_name || r.handle || "Learner", xp: r.xp, you: false, rank: r.place, handle: r.handle, look: r.look }));
    if (!rows.some((r) => r.you)) rows.push({ name: myName, xp: mine, you: true, rank: board[0].total + 1 });
    total = Math.max(board[0].total, rows.length);
  } else {
    rows = [{ name: myName, xp: mine, you: true, rank: 1 }];
    total = 1;
  }
  const msLeft = new Date(y, m - 1, d + 7).getTime() - now.getTime();
  const days = Math.floor(msLeft / 86400000);
  const hours = Math.floor((msLeft % 86400000) / 3600000);
  return { rows, total, live: Boolean(board && board.length), rank: rows.find((r) => r.you)!.rank, endsIn: days > 0 ? `${days}d ${hours}h` : `${hours}h`, promote: 5, week: wk };
}
