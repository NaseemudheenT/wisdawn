/**
 * Who the learner is, from the age they chose in setup, so the app can fit them:
 * children get rhymes, friendly characters and short sessions; teens get games and
 * challenges; adults get work, travel and exam English.
 */
import type { Profile } from "@/lib/learner-store";

export type Audience = "child" | "teen" | "adult" | "senior";

/** Age in whole years on a given day, from a YYYY-MM-DD birth date. */
export function ageFrom(birthDate: string, today = new Date()) {
  const [y, m, d] = birthDate.split("-").map(Number);
  let age = today.getFullYear() - y;
  if (today.getMonth() + 1 < m || (today.getMonth() + 1 === m && today.getDate() < d)) age -= 1;
  return age;
}

/**
 * The one age classification for all of Wisdawn: child under 13, teen 13-17, adult 18-54, senior 55+.
 * The audience (layout, wording, sessions), the age band in settings and the avatar's look all use it.
 */
export const AGE_BANDS = { teen: 13, adult: 18, senior: 55 } as const;
export function audienceForAge(age: number): Audience {
  return age < AGE_BANDS.teen ? "child" : age < AGE_BANDS.adult ? "teen" : age < AGE_BANDS.senior ? "adult" : "senior";
}

/** The age band used across the app (and shown in settings) for an age in years. */
export function ageGroupFor(age: number) {
  return age < 13 ? "Under 13" : age < 18 ? "13–17" : age < 25 ? "18–24" : age < 35 ? "25–34" : age < 45 ? "35–44" : age < 55 ? "45–54" : "55+";
}

/** The avatar's age look for an age in years: child, teen, adult or senior. */
export function avatarAgeFor(age: number) {
  // Same thresholds as the audience (the senior look used to start at 60 while the audience started at 55).
  return (["child", "teen", "adult", "senior"] as const).indexOf(audienceForAge(age));
}

export function audienceOf(p: Pick<Profile, "ageGroup" | "birthDate"> | null | undefined): Audience {
  // With a date of birth the audience follows the learner's real age as they grow up.
  const a = p?.birthDate ? ageGroupFor(ageFrom(p.birthDate)) : (p?.ageGroup ?? "");
  if (a === "Under 13") return "child";
  if (a === "13–17") return "teen";
  if (a === "55+") return "senior";
  return "adult";
}

/** Sensible starting settings for each age; the learner can change any of them later. */
export const audienceDefaults: Record<Audience, { minutes: number; largeText: boolean; note: string }> = {
  child: { minutes: 5, largeText: false, note: "Short, playful lessons with rhymes and friendly characters. A grown-up can help with setup." },
  teen: { minutes: 10, largeText: false, note: "Quick lessons, challenges and a weekly league." },
  adult: { minutes: 10, largeText: false, note: "Everyday, work and travel English at your pace." },
  senior: { minutes: 10, largeText: true, note: "Larger text and a calm pace. Everything can be read aloud." },
};
