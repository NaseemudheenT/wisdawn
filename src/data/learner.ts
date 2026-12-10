import type { Skill } from "./types";

/** SAMPLE learner used by Phase 01 screens. Replaced by the signed-in account in Phase 02. */
export const learner = {
  name: "Sara Ahmed",
  firstName: "Sara",
  handle: "sara.learns",
  initials: "SA",
  look: { style: 1, skin: 1, hair: 1, shirt: 0 },
  email: "sara@example.com",
  joined: "October 2026",
  goal: "Speak confidently at work",
  supportLanguage: "Hindi",
  accent: "No preference",
  level: "Pre-A1",
  streak: 12,
  longestStreak: 21,
  streakFreezes: 1,
  xpToday: 30,
  dailyGoalXp: 50,
  totalXp: 2340,
  quills: 185,
  wordsLearned: 86,
  lessonsDone: 19,
  accuracy: 87,
  minutesThisWeek: 96,
  leagueTier: "Pen",
  leagueRank: 4,
  reminderTime: "7:30 pm",
};

export const skillScores: Record<Skill, { score: number; trend: number; evidence: number }> = {
  vocabulary: { score: 62, trend: 6, evidence: 214 },
  grammar: { score: 41, trend: 3, evidence: 58 },
  spelling: { score: 70, trend: 8, evidence: 176 },
  reading: { score: 55, trend: 4, evidence: 91 },
  listening: { score: 48, trend: 5, evidence: 132 },
  pronunciation: { score: 37, trend: 2, evidence: 64 },
  speaking: { score: 29, trend: 1, evidence: 22 },
  writing: { score: 33, trend: 2, evidence: 31 },
};

/** Last 7 days, oldest first. */
export const weekActivity = [
  { day: "Thu", xp: 45, minutes: 14, met: false },
  { day: "Fri", xp: 60, minutes: 18, met: true },
  { day: "Sat", xp: 20, minutes: 6, met: false },
  { day: "Sun", xp: 75, minutes: 22, met: true },
  { day: "Mon", xp: 55, minutes: 16, met: true },
  { day: "Tue", xp: 50, minutes: 15, met: true },
  { day: "Wed", xp: 30, minutes: 9, met: false },
];

/** December 2026 streak calendar: day number → studied. */
export const streakCalendar = Array.from({ length: 31 }, (_, i) => {
  const day = i + 1;
  const studied = day <= 10 && day !== 3 ? true : false;
  return { day, studied, frozen: day === 3, today: day === 10 };
});

export const courseHistory = [
  { title: "Short vowels: a and e", unit: "Unit 2", when: "Today", xp: 0, result: "In progress" },
  { title: "Hear the first sound", unit: "Unit 2", when: "Yesterday", xp: 15, result: "92%" },
  { title: "A letter's name and its sound", unit: "Unit 2", when: "Tuesday", xp: 15, result: "88%" },
  { title: "Unit 1 exam", unit: "Unit 1", when: "Monday", xp: 40, result: "Passed, 84%" },
  { title: "Alphabet mastery challenge", unit: "Unit 1", when: "Sunday", xp: 30, result: "Mastered" },
  { title: "Consonant letters", unit: "Unit 1", when: "4 Dec", xp: 15, result: "95%" },
];

export const savedWords = [
  { word: "achieve", type: "verb", meaning: "to succeed in doing something after effort", level: "B1", strength: 2, due: "Today" },
  { word: "bag", type: "noun", meaning: "a container for carrying things", level: "Pre-A1", strength: 4, due: "In 6 days" },
  { word: "though", type: "conjunction", meaning: "despite the fact that", level: "B1", strength: 1, due: "Today" },
  { word: "map", type: "noun", meaning: "a drawing of an area showing roads, places and features", level: "Pre-A1", strength: 3, due: "Tomorrow" },
  { word: "pen", type: "noun", meaning: "a tool for writing with ink", level: "Pre-A1", strength: 5, due: "In 14 days" },
  { word: "colleague", type: "noun", meaning: "a person you work with", level: "A2", strength: 1, due: "Today" },
  { word: "receipt", type: "noun", meaning: "a piece of paper that shows you have paid", level: "A2", strength: 2, due: "Tomorrow" },
  { word: "though", type: "adverb", meaning: "however (often at the end of a sentence)", level: "B1", strength: 1, due: "Today" },
];

export const mistakes = [
  {
    id: "m1",
    skill: "pronunciation" as Skill,
    prompt: "Which word has the short a sound?",
    yours: "cake",
    correct: "hat",
    why: "In cake, the silent e makes the a say its name /eɪ/. Hat has the short sound /æ/.",
    seen: 2,
    when: "Today",
  },
  {
    id: "m2",
    skill: "spelling" as Skill,
    prompt: "Listen and type the word",
    yours: "mep",
    correct: "map",
    why: "The middle sound is short a /æ/, spelled with the letter a.",
    seen: 1,
    when: "Yesterday",
  },
  {
    id: "m3",
    skill: "grammar" as Skill,
    prompt: "She ___ English every day.",
    yours: "study",
    correct: "studies",
    why: "With he, she or it in the present simple, add -s. A consonant + y becomes -ies.",
    seen: 3,
    when: "Monday",
  },
  {
    id: "m4",
    skill: "listening" as Skill,
    prompt: "Which word did you hear?",
    yours: "bad",
    correct: "bed",
    why: "Bed has short e /e/; bad has short a /æ/. Short a opens the mouth wider.",
    seen: 1,
    when: "Monday",
  },
  {
    id: "m5",
    skill: "vocabulary" as Skill,
    prompt: "Choose the word that means a person you work with",
    yours: "college",
    correct: "colleague",
    why: "College is a place of study. Colleague /ˈkɒliːɡ/ is a person you work with.",
    seen: 2,
    when: "6 Dec",
  },
];

export const notifications = [
  { id: "n1", kind: "streak", title: "Your 12-day streak is safe today", body: "You met your goal before 8 pm. Nice and steady.", when: "2 h ago", unread: true },
  { id: "n2", kind: "review", title: "5 words are ready to review", body: "A 3-minute review now helps them stick for longer.", when: "5 h ago", unread: true },
  { id: "n3", kind: "achievement", title: "Achievement unlocked: Alphabet complete", body: "You can name and write all 26 letters.", when: "Monday", unread: false },
  { id: "n4", kind: "league", title: "You moved up to 4th in the Pen league", body: "The top 7 move up to Marker on Sunday.", when: "Monday", unread: false },
  { id: "n5", kind: "security", title: "New sign-in on Chrome, Windows", body: "If this wasn't you, change your password.", when: "3 Dec", unread: false },
];
