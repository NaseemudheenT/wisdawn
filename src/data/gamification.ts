/** SAMPLE gamification data. Real rules and server-side validation arrive in Phases 03 and 06. */

export interface Mission {
  id: string;
  title: string;
  progress: number;
  target: number;
  reward: number; // quills
  unit?: string;
}

export const dailyMissions: Mission[] = [
  { id: "d1", title: "Finish 3 lessons", progress: 1, target: 3, reward: 15 },
  { id: "d2", title: "Learn 10 new words", progress: 6, target: 10, reward: 10 },
  { id: "d3", title: "Do 1 listening exercise", progress: 1, target: 1, reward: 10 },
  { id: "d4", title: "Correct 5 earlier mistakes", progress: 0, target: 5, reward: 15 },
];

export const weeklyMissions: Mission[] = [
  { id: "w1", title: "Finish Unit 2: Letter sounds", progress: 6, target: 15, reward: 60, unit: "lessons" },
  { id: "w2", title: "Complete 3 speaking sessions", progress: 1, target: 3, reward: 40 },
  { id: "w3", title: "Score 80% or more on a review test", progress: 0, target: 1, reward: 40 },
  { id: "w4", title: "Study on 5 days this week", progress: 4, target: 5, reward: 50, unit: "days" },
];

export const monthlyMissions: Mission[] = [
  { id: "m1", title: "Finish Pre-A1 Units 2 and 3", progress: 6, target: 29, reward: 150, unit: "lessons" },
  { id: "m2", title: "Learn 200 new words", progress: 86, target: 200, reward: 120 },
  { id: "m3", title: "Study on 20 days", progress: 10, target: 20, reward: 120, unit: "days" },
  { id: "m4", title: "Pass 2 unit exams", progress: 1, target: 2, reward: 100 },
];

export const leagueTiers = ["Pencil", "Pen", "Marker", "Ink", "Quill", "Press", "Laureate"] as const;

export const league = {
  tier: "Pen",
  tierIndex: 1,
  endsIn: "2 days 6 hours",
  promote: 7,
  demote: 5,
  size: 30,
  standings: [
    { rank: 1, name: "Kenji Watanabe", initials: "KW", xp: 612 },
    { rank: 2, name: "Lucía Ortega", initials: "LO", xp: 540 },
    { rank: 3, name: "Amara Okafor", initials: "AO", xp: 498 },
    { rank: 4, name: "Sara Ahmed", initials: "SA", xp: 455, you: true },
    { rank: 5, name: "Mehmet Yılmaz", initials: "MY", xp: 430 },
    { rank: 6, name: "Priya Nair", initials: "PN", xp: 402 },
    { rank: 7, name: "Thanh Nguyen", initials: "TN", xp: 388 },
    { rank: 8, name: "Jonas Becker", initials: "JB", xp: 371 },
    { rank: 9, name: "Fatima Zahra", initials: "FZ", xp: 340 },
    { rank: 10, name: "Diego Santos", initials: "DS", xp: 322 },
    { rank: 11, name: "Hana Kim", initials: "HK", xp: 301 },
    { rank: 12, name: "Omar Haddad", initials: "OH", xp: 290 },
  ],
};

export type AchievementCategory =
  | "First steps"
  | "Vocabulary"
  | "Grammar"
  | "Reading"
  | "Listening"
  | "Speaking"
  | "Writing"
  | "Consistency"
  | "Assessment"
  | "Mastery"
  | "Professional English";

export interface Achievement {
  id: string;
  name: string;
  category: AchievementCategory;
  description: string;
  criteria: string;
  reward: number;
  progress: number;
  target: number;
  earned?: string;
}

export const achievements: Achievement[] = [
  { id: "a1", name: "First page", category: "First steps", description: "Finished your first lesson.", criteria: "Complete 1 lesson", reward: 10, progress: 1, target: 1, earned: "2 Oct" },
  { id: "a2", name: "Alphabet complete", category: "Mastery", description: "Named and wrote all 26 letters.", criteria: "Pass the Unit 1 exam", reward: 30, progress: 1, target: 1, earned: "Monday" },
  { id: "a3", name: "Week one", category: "Consistency", description: "Studied seven days in a row.", criteria: "Reach a 7-day streak", reward: 20, progress: 7, target: 7, earned: "1 Dec" },
  { id: "a4", name: "Fortnight", category: "Consistency", description: "Two weeks without a break.", criteria: "Reach a 14-day streak", reward: 30, progress: 12, target: 14 },
  { id: "a5", name: "Hundred words", category: "Vocabulary", description: "Your first 100 English words.", criteria: "Learn 100 words", reward: 40, progress: 86, target: 100 },
  { id: "a6", name: "Sharp ears", category: "Listening", description: "Twenty listening answers right in a row.", criteria: "20 correct listening answers in a row", reward: 25, progress: 14, target: 20 },
  { id: "a7", name: "First words out loud", category: "Speaking", description: "Completed your first speaking session.", criteria: "Finish 1 speaking session", reward: 15, progress: 1, target: 1, earned: "28 Nov" },
  { id: "a8", name: "Clean copy", category: "Writing", description: "Ten sentences with no corrections.", criteria: "Write 10 sentences with no errors", reward: 25, progress: 3, target: 10 },
  { id: "a9", name: "Rule maker", category: "Grammar", description: "Mastered five grammar topics.", criteria: "Reach mastery on 5 grammar topics", reward: 40, progress: 1, target: 5 },
  { id: "a10", name: "Page turner", category: "Reading", description: "Read five graded stories.", criteria: "Finish 5 stories", reward: 25, progress: 2, target: 5 },
  { id: "a11", name: "Top marks", category: "Assessment", description: "Scored 100% on a unit exam.", criteria: "100% on any unit exam", reward: 50, progress: 0, target: 1 },
  { id: "a12", name: "Ready for work", category: "Professional English", description: "Completed the job interview mission.", criteria: "Finish the job interview simulation at B1 or above", reward: 60, progress: 0, target: 1 },
];

export const friends = [
  { name: "Priya Nair", initials: "PN", level: "A2", streak: 33, xpWeek: 402, status: "Studied today" },
  { name: "Jonas Becker", initials: "JB", level: "B1", streak: 9, xpWeek: 371, status: "Studied today" },
  { name: "Hana Kim", initials: "HK", level: "A1", streak: 2, xpWeek: 301, status: "Last seen yesterday" },
  { name: "Diego Santos", initials: "DS", level: "B2", streak: 58, xpWeek: 322, status: "Studied today" },
];

export const challengeInvites = [
  { from: "Priya Nair", initials: "PN", title: "Spelling Arena: best of 10 words", expires: "Ends tonight" },
  { from: "Jonas Becker", initials: "JB", title: "Most XP by Sunday", expires: "Ends in 4 days" },
];

export const rewards = [
  { id: "r1", name: "Streak freeze", description: "Keeps your streak if you miss one day. You can hold 2.", cost: 50, kind: "utility" },
  { id: "r2", name: "Optional hint pack", description: "5 extra hints for practice sessions. Lessons always include free hints.", cost: 30, kind: "utility" },
  { id: "r3", name: "Midnight ink theme", description: "A deep blue profile theme.", cost: 120, kind: "cosmetic" },
  { id: "r4", name: "Highlighter theme", description: "A bright yellow-on-ink profile theme.", cost: 120, kind: "cosmetic" },
  { id: "r5", name: "Laurel avatar frame", description: "A frame for your profile picture.", cost: 200, kind: "cosmetic" },
  { id: "r6", name: "Weekend speed challenge", description: "Entry to a timed challenge with a bonus reward.", cost: 40, kind: "challenge" },
];

export const certificates = [
  { id: "c-pre", level: "Pre-A1", title: "Foundations", status: "in-progress" as const, progress: 18, requirement: "Pass all 8 unit exams and the Pre-A1 final assessment" },
  { id: "c-a1", level: "A1", title: "Beginner", status: "locked" as const, progress: 0, requirement: "Complete Pre-A1, then pass the A1 final assessment" },
  { id: "c-a2", level: "A2", title: "Elementary", status: "locked" as const, progress: 0, requirement: "Complete A1, then pass the A2 final assessment" },
];
