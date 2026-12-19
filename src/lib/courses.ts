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
  | "tokyo"
  | "sydney"
  | "cairo"
  | "rome";

export type Course = {
  id: string;
  flag: string;
  name: string;
  note: string;
  live: boolean;
  href?: string;
  scene: Scene;
  country: string;
};

export const courses: Course[] = [
  {
    id: "english",
    flag: "🇬🇧",
    name: "English",
    note: "Your course",
    live: true,
    scene: "london",
    country: "United Kingdom",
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
  },
  {
    id: "coding",
    flag: "💻",
    name: "Coding",
    note: "Python basics",
    live: true,
    href: "/coding",
    scene: "tech",
    country: "Online",
  },
];

/** The course a page belongs to, from its address. */
export function courseFor(pathname: string): Course {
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
