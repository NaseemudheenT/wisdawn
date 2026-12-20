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
export type CourseEnv = "classroom" | "library" | "space" | "ocean" | "lab" | "business" | "earth" | "studio" | "forest";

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
   * The rendered environment behind the whole app while this course is active (unless the learner picks one of
   * the course's places in Explore, or pins a world in Settings): languages study in the library, coding and
   * technology in the laboratory, money and business in the business district, and so on.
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
    env: "library",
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
    env: "library",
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
    env: "library",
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
    env: "library",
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
    env: "lab",
  },
  // Real-life courses: each one is taught in the place where it happens.
  { id: "money", flag: "💰", name: "Money & finance", note: "Budgets, saving, interest and risk", live: true, href: "/subjects/money", scene: "newyork", places: ["newyork"], country: "New York's financial district", kind: "life", env: "business" },
  { id: "business", flag: "🚀", name: "Business", note: "Start, price and grow an idea", live: true, href: "/subjects/business", scene: "dubai", places: ["dubai", "arabia", "newyork"], country: "Dubai", kind: "life", env: "business" },
  { id: "technology", flag: "🤖", name: "Technology & AI", note: "How computers and AI really work", live: true, href: "/subjects/technology", scene: "tokyo", places: ["tokyo", "tech"], country: "Tokyo", kind: "life", env: "lab" },
  { id: "space", flag: "🪐", name: "Space", note: "Planets, light and how we explore", live: true, href: "/subjects/space", scene: "tech", world: "space", country: "Space", kind: "science", env: "space" },
  { id: "oceans", flag: "🌊", name: "Oceans", note: "From the reef to the deepest trench", live: true, href: "/subjects/oceans", scene: "sydney", world: "ocean", country: "The deep ocean", kind: "science", env: "ocean" },
  { id: "body", flag: "🫀", name: "Human body & health", note: "How your body keeps you alive", live: true, href: "/subjects/body", scene: "london", world: "lab", country: "The lab", kind: "science", env: "lab" },
  { id: "climate", flag: "🌍", name: "Climate & Earth", note: "Weather, carbon and our planet", live: true, href: "/subjects/climate", scene: "kochi", world: "earth", country: "Planet Earth", kind: "science", env: "forest" },
  { id: "civics", flag: "🏛️", name: "Life & society", note: "Rights, law and how countries work", live: true, href: "/subjects/civics", scene: "delhi", places: ["delhi", "agra"], country: "India", kind: "life", env: "library" },
  { id: "thinking", flag: "🧠", name: "Thinking skills", note: "Logic, decisions and spotting fakes", live: true, href: "/subjects/thinking", scene: "rome", places: ["rome", "cairo"], country: "Rome", kind: "mind", env: "classroom" },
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
