import type { Audience } from "./types";

const ADULT_GROUPS = /^(18|19|[2-9]\d)/;

/**
 * Who is asking, from what the learner told Wisdawn (their age, or their age group). Unknown counts as not adult, so
 * a request never reaches a provider whose terms exclude under-18 use (Gemini) unless the learner is known to be 18+.
 * This comes from the learner's own profile on their device, so it is a safeguard, not proof of age.
 */
export function audienceOf(l?: { ageGroup?: string; about?: { age?: number } }): Audience {
  const age = typeof l?.about?.age === "number" ? l.about.age : NaN;
  if (Number.isFinite(age)) return age >= 18 ? "adult" : "minor";
  const g = String(l?.ageGroup ?? "").trim();
  if (!g) return "unknown";
  if (ADULT_GROUPS.test(g)) return "adult";
  return "minor";
}
