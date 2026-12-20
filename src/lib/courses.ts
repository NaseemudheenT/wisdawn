/**
 * Wisdawn's courses. Each course lives in its own place: the sky, the skyline and the river
 * behind every page change to that place when the learner is in that course.
 */
export type Scene =
  | "london"
  | "paris"
  | "castle"
  | "madrid"
  | "tech"
  | "edinburgh"
  | "oxford"
  | "cambridge"
  // Around the world: open to every course from the Place Explorer.
  | "delhi"
  | "agra"
  | "kochi"
  | "newyork"
  | "dubai"
  | "arabia"
  | "tokyo"
  | "sydney"
  | "cairo"
  | "rome";

export type CourseKind = "language" | "life" | "science" | "mind";
export type World = "space" | "ocean" | "lab" | "earth" | "business" | "classroom";
export type CourseEnv = "space" | "ocean";

export type Course = {
  id: string;
  flag: string;
  name: string;
  note: string;
  live: boolean;
  href?: string;
  /** The main place of the course's country. */
  scene: Scene;
  /** More places in the same country; the background visits them day by day. */
  places?: Scene[];
  /** A whole world instead of a city skyline (space, the deep ocean, a lab...). */
  world?: World;
  /**
   * A realistic rendered world that replaces the painted places behind the whole app while this course is active
   * (Space and Oceans only; every other course shows its country's painted places).
   */
  env?: CourseEnv;
  country: string;
  kind: CourseKind;
};

export const courses: Course[] = [
  {
    id: "english",
    flag: "🇬🇧",
    name: "English",
    note: "Your course",
    live: true,
    scene: "london",
    places: ["london", "oxford", "cambridge", "edinburgh"],
    country: "United Kingdom",
    kind: "language",
  },
  {
    id: "chess",
    flag: "♟️",
    name: "Chess",
    note: "Play, learn and puzzles",
    live: true,
    href: "/chess",
    scene: "castle",
    country: "The Royal Court",
    kind: "mind",
  },
  {
    id: "french",
    flag: "🇫🇷",
    name: "French",
    note: "A1 starter, in Paris",
    live: true,
    href: "/french",
    scene: "paris",
    country: "France",
    kind: "language",
  },
  {
    id: "spanish",
    flag: "🇪🇸",
    name: "Spanish",
    note: "A1 starter, in Madrid",
    live: true,
    href: "/spanish",
    scene: "madrid",
    country: "Spain",
    kind: "language",
  },
  {
    id: "coding",
    flag: "💻",
    name: "Coding",
    note: "Python basics",
    live: true,
    href: "/coding",
    scene: "tech",
    places: ["tech", "tokyo"],
    country: "Online",
    kind: "life",
  },
  // Real-life courses: each one is taught in the place where it happens.
  { id: "money", flag: "💰", name: "Money & finance", note: "Budgets, saving, interest and risk", live: true, href: "/subjects/money", scene: "newyork", places: ["newyork"], country: "New York's financial district", kind: "life" },
  { id: "business", flag: "🚀", name: "Business", note: "Start, price and grow an idea", live: true, href: "/subjects/business", scene: "dubai", places: ["dubai", "arabia", "newyork"], country: "Dubai", kind: "life" },
  { id: "technology", flag: "🤖", name: "Technology & AI", note: "How computers and AI really work", live: true, href: "/subjects/technology", scene: "tokyo", places: ["tokyo", "tech"], country: "Tokyo", kind: "life" },
  { id: "space", flag: "🪐", name: "Space", note: "Planets, light and how we explore", live: true, href: "/subjects/space", scene: "tech", world: "space", country: "Space", kind: "science", env: "space" },
  { id: "oceans", flag: "🌊", name: "Oceans", note: "From the reef to the deepest trench", live: true, href: "/subjects/oceans", scene: "sydney", world: "ocean", country: "The deep ocean", kind: "science", env: "ocean" },
  { id: "body", flag: "🫀", name: "Human body & health", note: "How your body keeps you alive", live: true, href: "/subjects/body", scene: "london", places: ["london", "cambridge", "oxford"], country: "London", kind: "science" },
  { id: "climate", flag: "🌍", name: "Climate & Earth", note: "Weather, carbon and our planet", live: true, href: "/subjects/climate", scene: "kochi", places: ["kochi", "sydney"], country: "Kochi, Kerala", kind: "science" },
  { id: "civics", flag: "🏛️", name: "Life & society", note: "Rights, law and how countries work", live: true, href: "/subjects/civics", scene: "delhi", places: ["delhi", "agra"], country: "India", kind: "life" },
  { id: "thinking", flag: "🧠", name: "Thinking skills", note: "Logic, decisions and spotting fakes", live: true, href: "/subjects/thinking", scene: "rome", places: ["rome", "cairo"], country: "Rome", kind: "mind" },
  { id: "maths", flag: "📐", name: "Mathematics", note: "Percentages, ratios and probability", live: true, href: "/subjects/maths", scene: "cambridge", places: ["cambridge", "oxford"], country: "Cambridge", kind: "science" },
  { id: "physics", flag: "⚛️", name: "Physics", note: "Motion, forces and electricity", live: true, href: "/subjects/physics", scene: "edinburgh", places: ["edinburgh", "cambridge"], country: "Edinburgh", kind: "science" },
  { id: "chemistry", flag: "🔬", name: "Chemistry", note: "Atoms, acids and reactions", live: true, href: "/subjects/chemistry", scene: "paris", places: ["paris", "london"], country: "Paris", kind: "science" },
  { id: "history", flag: "🗺️", name: "History", note: "Turning points that made our world", live: true, href: "/subjects/history", scene: "rome", places: ["rome", "cairo", "agra", "delhi"], country: "Rome", kind: "life" },
  { id: "study", flag: "📚", name: "Study skills", note: "Memory, focus and exam strategy", live: true, href: "/subjects/study", scene: "oxford", places: ["oxford", "cambridge"], country: "Oxford", kind: "mind" },
  { id: "speaking", flag: "🎤", name: "Public speaking", note: "Talks, voice and confidence", live: true, href: "/subjects/speaking", scene: "london", places: ["london", "newyork"], country: "London", kind: "mind" },
];

/** The place for a course on a given day: its country's places take turns, one a day. */
export function placeForDay(c: Course, day: number): Scene {
  const list = c.places?.length ? c.places : [c.scene];
  return list[Math.abs(day) % list.length];
}

/** The course a page belongs to, from its address. */
export function courseFor(pathname: string): Course {
  const sub = /^\/subjects\/([a-z]+)/.exec(pathname)?.[1];
  if (sub && courses.some((c) => c.id === sub)) return courses.find((c) => c.id === sub)!;
  const id = pathname.startsWith("/chess")
    ? "chess"
    : pathname.startsWith("/french") || pathname.startsWith("/lesson/fr/")
      ? "french"
      : pathname.startsWith("/spanish") || pathname.startsWith("/lesson/es/")
        ? "spanish"
        : pathname.startsWith("/coding") || pathname.startsWith("/lesson/code/")
          ? "coding"
          : "english";
  return courses.find((c) => c.id === id) ?? courses[0];
}

/** Everyone can take up to 3 courses at once; Wisdawn One will allow 5 (once payments are switched on). */
export const FREE_COURSE_LIMIT = 3;
export const ROYAL_COURSE_LIMIT = 5;

/** Combos: courses that belong together, chosen in one tap. */
export const COMBOS: { id: string; icon: string; name: string; note: string; courses: string[] }[] = [
  { id: "world", icon: "🌍", name: "World explorer", note: "English, French and Spanish", courses: ["english", "french", "spanish"] },
  { id: "founder", icon: "🚀", name: "Future founder", note: "Business, money and English", courses: ["business", "money", "english"] },
  { id: "space-eng", icon: "🛰️", name: "Space engineer", note: "Space, technology and coding", courses: ["space", "technology", "coding"] },
  { id: "doctor", icon: "🩺", name: "Future doctor", note: "Human body, thinking skills and English", courses: ["body", "thinking", "english"] },
  { id: "planet", icon: "🌊", name: "Planet protector", note: "Oceans, climate and life & society", courses: ["oceans", "climate", "civics"] },
  { id: "career", icon: "💼", name: "Career ready", note: "English, technology & AI and thinking skills", courses: ["english", "technology", "thinking"] },
  { id: "science", icon: "🔬", name: "Science stream", note: "Mathematics, physics and chemistry", courses: ["maths", "physics", "chemistry"] },
  { id: "exam", icon: "🎯", name: "Exam ready", note: "Study skills, mathematics and English", courses: ["study", "maths", "english"] },
  { id: "leader", icon: "🎤", name: "Future leader", note: "Public speaking, business and history", courses: ["speaking", "business", "history"] },
];
