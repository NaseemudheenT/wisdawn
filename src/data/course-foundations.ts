/**
 * How each course builds a strong foundation, step by step. Shown with the learning plan on Home so every
 * learner knows what they are building and why the order matters.
 */
export const FOUNDATIONS: Record<string, { name: string; flag: string; ladder: string; promise: string }> = {
  english: {
    name: "English",
    flag: "🇬🇧",
    ladder: "Sounds → words → sentences → conversations → real life, from Pre-A1 to C2",
    promise: "Each unit uses what the last one taught, so nothing is left shaky and every level ends with a test you pass with evidence.",
  },
  fr: {
    name: "French",
    flag: "🇫🇷",
    ladder: "Greetings → yourself → people → everyday Paris",
    promise: "You start with what you'll say first in France and add one small, useful piece at a time.",
  },
  es: {
    name: "Spanish",
    flag: "🇪🇸",
    ladder: "Greetings → yourself → people → everyday Madrid",
    promise: "Short lessons in the order you'll need them, each one ready to use the same day.",
  },
  code: {
    name: "Coding",
    flag: "💻",
    ladder: "Values → variables → decisions → loops → your own small programs",
    promise: "Every idea is a building block for the next, the same order real programmers learned in.",
  },
  chess: {
    name: "Chess",
    flag: "♟️",
    ladder: "The board → each piece → check and mate → openings → tactics → endgames",
    promise: "You learn how every piece moves before strategy, so later ideas make sense straight away.",
  },
};
