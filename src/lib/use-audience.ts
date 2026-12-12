"use client";

import { audienceOf, type Audience } from "./audience";
import { useLearner } from "./learner-store";

/** Who is learning right now (child, teen, adult or senior), for screens that adapt their words and pace. */
export function useAudience(): Audience {
  const s = useLearner();
  return s?.profile ? audienceOf(s.profile) : "adult";
}

/** How each age likes to be praised and corrected. */
export const PRAISE: Record<Audience, { right: string[]; wrong: string }> = {
  child: { right: ["Yay! Super star!", "Amazing!", "You did it!", "Woohoo!", "Brilliant!"], wrong: "Oops! Let's look again" },
  teen: { right: ["Nailed it!", "Spot on!", "Easy win!", "Boom, correct!", "Too good!"], wrong: "Close one" },
  adult: { right: ["Correct", "That's right", "Exactly", "Well done", "Nicely done"], wrong: "Not quite" },
  senior: { right: ["Well done", "That's right", "Very good", "Correct", "Excellent"], wrong: "Not quite: here is the answer" },
};
