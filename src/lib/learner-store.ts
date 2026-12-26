import { useSyncExternalStore } from "react";

/**
 * The learner's progress, kept on this device (no account needed).
 * One JSON record in localStorage; every screen reads it through useLearner().
 */

export const STORE_KEY = "wisdawn-learner";

export type Look = import("@/components/art/avatar").AvatarLook;
export type StartLevel = "zero" | "few" | "simple" | "confident";

export interface Profile {
  name: string;
  look: Look;
  nativeLanguage: string;
  country: string;
  ageGroup: string;
  /** Date of birth, YYYY-MM-DD. The age (and so the age group) is worked out from it every day. */
  birthDate?: string;
  gender?: "female" | "male" | "nonbinary" | "unsaid";
  level: StartLevel;
  goals: string[];
  dailyMinutes: number;
  joined: string; // YYYY-MM-DD
  /** Set by the placement test: the unit to start from. */
  placedUnit?: string;
  /** The courses this learner chose, main course first. Only these show in the app (others can be added). */
  courses?: string[];
  /** The language Wisdawn's own screens use (a code from the language registry). */
  appLanguage?: string;
  /** What the learner told Wisdawn about themselves in setup, so every part of Wisdawn (and Wis) fits them. */
  about?: AboutMe;
}

/** A school, college or university, as found online (verified) or as the learner typed it. */
export interface Institution {
  name: string;
  kind?: "school" | "college" | "university" | "institute";
  city?: string;
  region?: string;
  country?: string;
  website?: string;
  founded?: string;
  /** Found in a public source (Wikidata, OpenStreetMap or the open universities list). */
  verified: boolean;
  source?: string;
  sourceUrl?: string;
}

export interface AboutMe {
  /** What they do now. */
  status?: "school" | "college" | "university" | "working" | "self";
  institution?: Institution;
  /** Class, grade or year, e.g. "Class 10", "Year 2". */
  year?: string;
  /** Main subject, stream or degree, e.g. "Science (PCM)", "Computer Science". */
  subject?: string;
  /** Student or teacher at the institution. */
  role?: "student" | "teacher";
  /** School: section or division, e.g. "B". College/university: department or faculty. */
  section?: string;
  department?: string;
  /** e.g. "2026–27". Not every system has one, so it's optional. */
  academicYear?: string;
  /** How the year is divided where they study (not every institution uses semesters). */
  termSystem?: "semesters" | "trimesters" | "quarters" | "years" | "none";
  term?: string;
  graduationYear?: string;
  hobbies?: string[];
  /** Their dream, in a word ("Doctor") and in their own words. */
  dream?: string;
  dreamWords?: string;
  /** When they like to study: morning, afternoon, evening or night. */
  studyTime?: "morning" | "afternoon" | "evening" | "night";
  /** How they like to learn. */
  style?: string[];
}

export interface DayLog {
  xp: number;
  seconds: number;
  lessons: number;
  correct: number;
  answered: number;
}

export interface LessonRecord {
  best: number; // best accuracy, 0–100
  xp: number;
  times: number;
  last: string;
}

export interface MistakeRecord {
  id: string;
  lessonId: string;
  prompt: string;
  yours: string;
  correct: string;
  why: string;
  when: string;
  seen: number;
}

export interface HistoryItem {
  lessonId: string;
  title: string;
  date: string;
  xp: number;
  accuracy: number;
}

export interface LearnerState {
  v: 1;
  profile: Profile | null;
  xp: number;
  quills: number;
  streak: number;
  longestStreak: number;
  lastActive: string | null;
  freezes: number;
  days: Record<string, DayLog>;
  lessons: Record<string, LessonRecord>;
  history: HistoryItem[];
  words: string[];
  mistakes: MistakeRecord[];
  claimed: string[];
  perfect: number;
  sound: boolean;
  /** Games (the Speed Round): best score per course, and rounds played today and this week. */
  games?: GameStats;
  /** The learner's own work for "Do it" tasks, by lesson: what they wrote, the steps they ticked, when they finished. */
  work?: Record<string, LessonWork>;
}

export type LessonWork = { text: string; steps: number[]; done?: string };

export interface GameStats {
  /** Best Speed Round score per course. */
  best: Record<string, number>;
  /** Games of every kind played (Speed Round, Word Match, Daily Five). */
  plays: number;
  /** Speed Rounds played. */
  speedPlays?: number;
  /** Fastest Word Match per course, in seconds (lower is better). */
  match?: Record<string, number>;
  /** Daily Five results by "day:course": answers right, out of, and the right/wrong marks in order. */
  daily?: Record<string, { right: number; of: number; marks: string }>;
  day: string;
  dayPlays: number;
  week: string;
  weekPlays: number;
  weekBest: number;
}

export const emptyState = (): LearnerState => ({
  v: 1,
  profile: null,
  xp: 0,
  quills: 0,
  streak: 0,
  longestStreak: 0,
  lastActive: null,
  freezes: 0,
  days: {},
  lessons: {},
  history: [],
  words: [],
  mistakes: [],
  claimed: [],
  perfect: 0,
  sound: true,
});

import { addDays, dayKey } from "./dates";
export { addDays, dayKey };

/* Store plumbing --------------------------------------------------------- */

let cache: LearnerState | undefined;
const listeners = new Set<() => void>();

function load(): LearnerState {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return emptyState();
    return { ...emptyState(), ...(JSON.parse(raw) as Partial<LearnerState>) };
  } catch {
    return emptyState();
  }
}

function getSnapshot(): LearnerState {
  if (cache === undefined) cache = load();
  return cache;
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORE_KEY) {
      cache = load();
      listeners.forEach((l) => l());
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", onStorage);
  };
}

function commit(next: LearnerState) {
  cache = next;
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(next));
  } catch {}
  listeners.forEach((l) => l());
}

/** null while the page is still rendering on the server or hydrating. */
export function useLearner(): LearnerState | null {
  return useSyncExternalStore(subscribe, getSnapshot, () => null);
}

export function readLearner() {
  return getSnapshot();
}

/* Actions ---------------------------------------------------------------- */

export function saveProfile(profile: Profile) {
  const s = getSnapshot();
  commit({ ...s, profile });
}

/** Change a few profile fields without touching the rest. */
export function updateProfile(patch: Partial<Profile>) {
  const s = getSnapshot();
  if (!s.profile) return;
  commit({ ...s, profile: { ...s.profile, ...patch } });
}

export function setSound(on: boolean) {
  commit({ ...getSnapshot(), sound: on });
}

export function resetProgress() {
  const s = getSnapshot();
  commit({ ...emptyState(), profile: s.profile, sound: s.sound });
}

export function forgetEverything() {
  commit(emptyState());
}

export function addQuills(amount: number) {
  const s = getSnapshot();
  commit({ ...s, quills: Math.max(0, s.quills + amount) });
}

export function claim(key: string, quills: number) {
  const s = getSnapshot();
  if (s.claimed.includes(key)) return false;
  commit({ ...s, claimed: [...s.claimed, key], quills: s.quills + quills });
  return true;
}

export function buyFreeze(cost: number) {
  const s = getSnapshot();
  if (s.quills < cost || s.freezes >= 2) return false;
  commit({ ...s, quills: s.quills - cost, freezes: s.freezes + 1 });
  return true;
}

export interface LessonOutcome {
  lessonId: string;
  title: string;
  xp: number;
  correct: number;
  answered: number;
  seconds: number;
  words: string[];
  mistakes: Omit<MistakeRecord, "id" | "when" | "seen">[];
}

export interface LessonSummary {
  streakBefore: number;
  streakAfter: number;
  streakExtended: boolean;
  goalMetNow: boolean;
  xpToday: number;
  quillsEarned: number;
  firstTime: boolean;
}

/** Saves a finished lesson and updates XP, streak, words, mistakes and the day log. */
export function recordLesson(o: LessonOutcome, dailyGoal: number): LessonSummary {
  const s = getSnapshot();
  const today = dayKey();
  const yesterday = addDays(today, -1);
  const twoDaysAgo = addDays(today, -2);
  const accuracy = o.answered ? Math.round((o.correct / o.answered) * 100) : 100;

  let streak = s.streak;
  let freezes = s.freezes;
  if (s.lastActive === today) {
    // already counted today
  } else if (s.lastActive === yesterday) {
    streak += 1;
  } else if (s.lastActive === twoDaysAgo && freezes > 0) {
    // a streak freeze covers one missed day
    freezes -= 1;
    streak += 1;
  } else {
    streak = 1;
  }

  const before = s.days[today] ?? { xp: 0, seconds: 0, lessons: 0, correct: 0, answered: 0 };
  const day: DayLog = {
    xp: before.xp + o.xp,
    seconds: before.seconds + o.seconds,
    lessons: before.lessons + 1,
    correct: before.correct + o.correct,
    answered: before.answered + o.answered,
  };
  const goalMetNow = before.xp < dailyGoal && day.xp >= dailyGoal;

  const prev = s.lessons[o.lessonId];
  const firstTime = !prev;
  const perfect = o.answered > 0 && o.correct === o.answered;
  const quillsEarned = (firstTime ? 5 : 2) + (perfect ? 5 : 0) + (goalMetNow ? 10 : 0);

  const mistakes = [...s.mistakes];
  for (const m of o.mistakes) {
    const existing = mistakes.find((x) => x.prompt === m.prompt && x.correct === m.correct);
    if (existing) {
      existing.seen += 1;
      existing.when = today;
      existing.yours = m.yours;
    } else {
      mistakes.unshift({ ...m, id: `${o.lessonId}-${mistakes.length}-${today}`, when: today, seen: 1 });
    }
  }

  commit({
    ...s,
    xp: s.xp + o.xp,
    quills: s.quills + quillsEarned,
    streak,
    freezes,
    longestStreak: Math.max(s.longestStreak, streak),
    lastActive: today,
    days: { ...s.days, [today]: day },
    lessons: {
      ...s.lessons,
      [o.lessonId]: {
        best: Math.max(prev?.best ?? 0, accuracy),
        xp: (prev?.xp ?? 0) + o.xp,
        times: (prev?.times ?? 0) + 1,
        last: today,
      },
    },
    history: [{ lessonId: o.lessonId, title: o.title, date: today, xp: o.xp, accuracy }, ...s.history].slice(0, 200),
    words: Array.from(new Set([...s.words, ...o.words.map((w) => w.toLowerCase())])),
    mistakes: mistakes.slice(0, 200),
    perfect: s.perfect + (perfect ? 1 : 0),
  });

  return {
    streakBefore: s.lastActive === today || s.lastActive === yesterday ? s.streak : 0,
    streakAfter: streak,
    streakExtended: s.lastActive !== today,
    goalMetNow,
    xpToday: day.xp,
    quillsEarned,
    firstTime,
  };
}

/** A corrected mistake leaves the list. */
export function resolveMistake(id: string) {
  const s = getSnapshot();
  commit({ ...s, mistakes: s.mistakes.filter((m) => m.id !== id) });
}

/**
 * Counts learning done outside lessons (reading a chapter, writing a piece, a focus
 * session): adds XP and study time to today and keeps the streak going.
 * One reward per key, so the same chapter or piece is not counted twice.
 */
export function logActivity(o: { key: string; title: string; xp: number; seconds: number; words?: string[] }) {
  const s = getSnapshot();
  if (s.claimed.includes(`act:${o.key}`)) return false;
  const today = dayKey();
  const yesterday = addDays(today, -1);
  const twoDaysAgo = addDays(today, -2);
  let streak = s.streak;
  let freezes = s.freezes;
  if (s.lastActive === today) {
    // already counted today
  } else if (s.lastActive === yesterday) streak += 1;
  else if (s.lastActive === twoDaysAgo && freezes > 0) {
    freezes -= 1;
    streak += 1;
  } else streak = 1;
  const before = s.days[today] ?? { xp: 0, seconds: 0, lessons: 0, correct: 0, answered: 0 };
  commit({
    ...s,
    xp: s.xp + o.xp,
    streak,
    freezes,
    longestStreak: Math.max(s.longestStreak, streak),
    lastActive: today,
    days: { ...s.days, [today]: { ...before, xp: before.xp + o.xp, seconds: before.seconds + o.seconds } },
    history: [{ lessonId: `act-${o.key}`, title: o.title, date: today, xp: o.xp, accuracy: 100 }, ...s.history].slice(0, 200),
    words: o.words ? Array.from(new Set([...s.words, ...o.words.map((w) => w.toLowerCase())])) : s.words,
    claimed: [...s.claimed, `act:${o.key}`],
  });
  return true;
}

/**
 * A finished Speed Round: its XP (one per right answer, up to 30), its answers counted in today's log (so they
 * count for the daily missions too), the streak kept, and the best score for that course saved.
 */
export type GameKind = "speed" | "match" | "daily";
const GAME_TITLE: Record<GameKind, string> = { speed: "Speed Round", match: "Word Match", daily: "Daily Five" };

/**
 * Saves one game: XP for the right answers (Speed Round up to 30, Word Match one per pair, Daily Five two per
 * answer), the streak, today's numbers and the game's own record. `score` is points for a Speed Round, seconds
 * for a Word Match (faster is better) and answers right for a Daily Five (which also keeps `marks`).
 */
export function recordGame(o: { course: string; score: number; correct: number; answered: number; seconds: number; week: string; game?: GameKind; marks?: string }) {
  const kind: GameKind = o.game ?? "speed";
  const s = getSnapshot();
  const today = dayKey();
  const yesterday = addDays(today, -1);
  const twoDaysAgo = addDays(today, -2);
  let streak = s.streak;
  let freezes = s.freezes;
  const xp = kind === "daily" ? Math.max(0, o.correct) * 2 : Math.min(30, Math.max(0, o.correct));
  if (xp > 0) {
    if (s.lastActive === today) {
      // already counted today
    } else if (s.lastActive === yesterday) streak += 1;
    else if (s.lastActive === twoDaysAgo && freezes > 0) {
      freezes -= 1;
      streak += 1;
    } else streak = 1;
  }
  const before = s.days[today] ?? { xp: 0, seconds: 0, lessons: 0, correct: 0, answered: 0 };
  const g: GameStats = s.games ?? { best: {}, plays: 0, day: "", dayPlays: 0, week: "", weekPlays: 0, weekBest: 0 };
  const sameWeek = g.week === o.week;
  const prevBest = kind === "speed" ? (g.best[o.course] ?? 0) : kind === "match" ? (g.match?.[o.course] ?? 0) : 0;
  const isBest = kind === "speed" ? o.score > prevBest : kind === "match" ? o.correct > 0 && (!prevBest || o.score < prevBest) : false;
  const daily = kind === "daily" ? { ...(g.daily ?? {}), [`${today}:${o.course}`]: { right: o.correct, of: o.answered, marks: o.marks ?? "" } } : g.daily;
  const games: GameStats = {
    best: kind === "speed" ? { ...g.best, [o.course]: Math.max(prevBest, o.score) } : g.best,
    plays: g.plays + 1,
    // before Word Match and Daily Five existed, every game played was a Speed Round
    speedPlays: (g.speedPlays ?? g.plays) + (kind === "speed" ? 1 : 0),
    match: kind === "match" && isBest ? { ...(g.match ?? {}), [o.course]: o.score } : g.match,
    // keep the last 60 daily results
    daily: daily ? Object.fromEntries(Object.entries(daily).sort(([a], [b]) => (a < b ? 1 : -1)).slice(0, 60)) : undefined,
    day: today,
    dayPlays: g.day === today ? g.dayPlays + 1 : 1,
    week: o.week,
    weekPlays: sameWeek ? g.weekPlays + 1 : 1,
    weekBest: kind === "speed" ? (sameWeek ? Math.max(g.weekBest, o.score) : o.score) : sameWeek ? g.weekBest : 0,
  };
  commit({
    ...s,
    xp: s.xp + xp,
    streak: xp > 0 ? streak : s.streak,
    freezes,
    longestStreak: Math.max(s.longestStreak, xp > 0 ? streak : s.streak),
    lastActive: xp > 0 ? today : s.lastActive,
    days: { ...s.days, [today]: { ...before, xp: before.xp + xp, seconds: before.seconds + o.seconds, correct: before.correct + o.correct, answered: before.answered + o.answered } },
    history: xp > 0 ? [{ lessonId: `game-${kind}-${o.course}`, title: GAME_TITLE[kind], date: today, xp, accuracy: o.answered ? Math.round((o.correct / o.answered) * 100) : 0 }, ...s.history].slice(0, 200) : s.history,
    games,
  });
  return { xp, best: isBest, prevBest };
}

/** Saves the learner's work on a lesson's real task (kept with their account, so it follows them). */
export function saveWork(lessonId: string, patch: Partial<LessonWork>) {
  const s = getSnapshot();
  const prev: LessonWork = s.work?.[lessonId] ?? { text: "", steps: [] };
  commit({ ...s, work: { ...(s.work ?? {}), [lessonId]: { ...prev, ...patch, text: (patch.text ?? prev.text).slice(0, 4000) } } });
}

/** Adds a word to "My words" from anywhere (reader, dictionary, word of the day). */
export function addWord(word: string) {
  const s = getSnapshot();
  const w = word.toLowerCase().trim();
  if (!w || s.words.includes(w)) return false;
  commit({ ...s, words: [...s.words, w] });
  return true;
}
