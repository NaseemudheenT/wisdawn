/**
 * Who the learner is, from the age they chose in setup, so the app can fit them:
 * children get rhymes, friendly characters and short sessions; teens get games and
 * challenges; adults get work, travel and exam English.
 */
import type { Profile } from "@/lib/learner-store";

export type Audience = "child" | "teen" | "adult" | "senior";

export function audienceOf(p: Pick<Profile, "ageGroup"> | null | undefined): Audience {
  const a = p?.ageGroup ?? "";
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
