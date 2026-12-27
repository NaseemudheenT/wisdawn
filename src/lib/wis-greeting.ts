/**
 * How Wis greets someone when they call it for the first time in a day: by name, for the time of day, with the one
 * thing that matters most right now (today's goal, the streak, the next lesson, what is due for review). Instant and
 * private: built on the device from the learner's own progress, no AI request needed.
 */
import { currentLesson, dailyXpGoal, liveStreak, today } from "./progress";
import type { LearnerState } from "./learner-store";

export function wisGreeting(s: LearnerState | null, now = new Date(), opts: { due?: number; weak?: string | null } = {}): string {
  const h = now.getHours();
  const part = h < 5 ? "Hello" : h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
  const first = s?.profile?.name?.trim().split(/\s+/)[0];
  const hi = `${part}${first ? `, ${first}` : ""}.`;
  if (!s?.profile) return `${hi} I'm Wis. Ask me anything, or tell me what to open.`;
  const goal = dailyXpGoal(s.profile);
  const done = today(s).xp;
  const streak = liveStreak(s);
  const studied = s.lastActive === `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const next = currentLesson(s);
  let line: string;
  if (done >= goal) line = `You've already hit today's goal${streak > 1 ? ` and your streak is ${streak} days` : ""}. Nicely done.`;
  else if (streak > 1 && !studied) line = `Your ${streak}-day streak is waiting for today's lesson.`;
  else if (done > 0) line = `You're ${goal - done} XP from today's goal.`;
  else if (opts.due && opts.due > 2) line = `${opts.due} words are ready for a quick review.`;
  else if (next) line = `Next up: ${next.title}.`;
  else line = "Ready when you are.";
  const nudge = opts.weak && done < goal ? ` Want to practise your ${opts.weak}?` : " What shall we do?";
  return `${hi} ${line}${nudge}`;
}

const KEY = "wisdawn-wis-greeted";
/** Greet once a day, not every time Wis opens. */
export function shouldGreet(now = new Date()) {
  try {
    const d = now.toDateString();
    if (localStorage.getItem(KEY) === d) return false;
    localStorage.setItem(KEY, d);
    return true;
  } catch {
    return false;
  }
}
