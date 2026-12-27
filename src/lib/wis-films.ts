/**
 * Wis Films: a new short space film every month, drawn live by the same engine as Wisdawn's opening film
 * (src/components/intro/cosmos.ts), so every film has the same look: the ray-traced black hole, the planets on their
 * 4K maps, the sunrise over Earth, the big bang. Each film is a script: a run of slow shots, one narrated line per
 * shot, and an ending. One film is released on the first day of each month (UTC), automatically, by date: the year's
 * twelve stories are written here, and each later year retells them with new camera angles (`variant`).
 *
 * Every film's score and narration are recorded once by scripts/wis-films/make.py into
 * public/audio/films/<id>.m4a (the GitHub workflow .github/workflows/wis-films.yml makes next month's before it is
 * due). If a film's recording is missing, the player reads the lines with the device's voice over a soft pad.
 *
 * The facts in the lines are checked against NASA's planet pages; keep them simple and true.
 */
import type { Planet } from "@/components/intro/cosmos";

export type FilmShotName = "blackhole" | "home" | Planet;
export type FilmShot = { name: FilmShotName; ms: number; say?: string };
export type FilmStory = { title: string; logline: string; shots: FilmShot[]; ending: "bang" | "fade" };
export type WisFilm = FilmStory & {
  /** "2027-01" */
  id: string;
  /** 1 for the first film, counting up each month */
  n: number;
  /** The first moment it can be watched (ms since 1970, UTC). */
  release: number;
  /** Changes the camera angles from one retelling to the next. */
  variant: number;
};

/** The first film was released in December 2026; then one on the first day of every month. */
export const FIRST_FILM = { year: 2026, month: 12 };

/** The twelve stories, one for each month of the year. */
export const STORIES: FilmStory[] = [
  {
    title: "Worlds of Fire",
    logline: "The two planets closest to the Sun, where the days are longer than you would ever guess.",
    ending: "fade",
    shots: [
      { name: "blackhole", ms: 5600, say: "Close to the Sun, the light is fierce." },
      { name: "Mercury", ms: 6200, say: "Mercury has almost no air to hold the heat. By day it bakes. By night it freezes." },
      { name: "Venus", ms: 6600, say: "Venus is wrapped in thick clouds that trap the Sun's heat. It is the hottest planet of all." },
      { name: "Venus", ms: 5200, say: "And Venus turns so slowly that its day is longer than its year." },
      { name: "Earth", ms: 6000, say: "Just a little further out, our own world is just right for life." },
    ],
  },
  {
    title: "The Red Planet",
    logline: "Mars: rust-red dust, the tallest volcano we know of, and the robots exploring it for us.",
    ending: "fade",
    shots: [
      { name: "Earth", ms: 5600, say: "From our blue world, a small red light has always caught our eye." },
      { name: "Mars", ms: 6800, say: "Mars is red because its dust is full of rust." },
      { name: "Mars", ms: 6200, say: "It holds Olympus Mons, the tallest volcano we know of, about two and a half times the height of Everest." },
      { name: "Mars", ms: 6000, say: "Today, robots roll across its plains, looking for signs that water once flowed there." },
      { name: "Jupiter", ms: 5200, say: "Beyond Mars, the giants are waiting." },
    ],
  },
  {
    title: "Giants of Gas",
    logline: "Jupiter and Saturn, the largest planets, with storms and rings bigger than worlds.",
    ending: "fade",
    shots: [
      { name: "Jupiter", ms: 7000, say: "Jupiter is so big that all the other planets could fit inside it." },
      { name: "Jupiter", ms: 6000, say: "Its Great Red Spot is a storm wider than the whole Earth, raging for hundreds of years." },
      { name: "Saturn", ms: 7200, say: "Saturn's rings are made of countless pieces of ice and rock." },
      { name: "Saturn", ms: 6000, say: "And Saturn is so light for its size that it would float in a big enough bath of water." },
    ],
  },
  {
    title: "The Ice Giants",
    logline: "Uranus and Neptune, cold and blue, far out in the dark.",
    ending: "fade",
    shots: [
      { name: "Saturn", ms: 5200, say: "Past Saturn, the Sun is only a bright star." },
      { name: "Uranus", ms: 7000, say: "Uranus spins on its side, as if something once knocked it over." },
      { name: "Uranus", ms: 5600, say: "Its blue-green colour comes from methane gas in its air." },
      { name: "Neptune", ms: 7200, say: "Neptune has the fastest winds in the solar system, faster than the speed of sound on Earth." },
      { name: "Pluto", ms: 5600, say: "And beyond them all, a small world keeps a cold, quiet watch." },
    ],
  },
  {
    title: "Edge of the Light",
    logline: "A journey to Pluto, where sunlight takes hours to arrive.",
    ending: "fade",
    shots: [
      { name: "Neptune", ms: 6000, say: "Out here, sunlight is faint and old." },
      { name: "Pluto", ms: 7400, say: "Sunlight takes about five and a half hours to reach Pluto." },
      { name: "Pluto", ms: 6400, say: "In 2015, a spacecraft called New Horizons flew past and found a heart of nitrogen ice." },
      { name: "blackhole", ms: 6400, say: "Beyond Pluto, the dark goes on, full of questions." },
    ],
  },
  {
    title: "Into the Dark",
    logline: "What a black hole is, and why not even light can get away from one.",
    ending: "fade",
    shots: [
      { name: "blackhole", ms: 7600, say: "Many black holes are what is left when a giant star collapses into itself." },
      { name: "blackhole", ms: 7000, say: "Its pull is so strong that past its edge, not even light can escape." },
      { name: "blackhole", ms: 7000, say: "The glowing ring is gas and dust, spinning so fast it glows hot before it falls in." },
      { name: "Earth", ms: 6000, say: "Far away and safe, we keep looking, and learning." },
    ],
  },
  {
    title: "Rings and Moons",
    logline: "The Moon, Io and Titan: three moons, three very different worlds.",
    ending: "fade",
    shots: [
      { name: "Earth", ms: 6800, say: "Our Moon is about three hundred and eighty-four thousand kilometres away." },
      { name: "Jupiter", ms: 7000, say: "Jupiter's moon Io is the most volcanic place we know, with hundreds of active volcanoes." },
      { name: "Saturn", ms: 7200, say: "Saturn's moon Titan has rivers, lakes and rain, not of water, but of methane." },
      { name: "Saturn", ms: 5800, say: "Every moon is a world of its own, waiting to be understood." },
    ],
  },
  {
    title: "Our Pale Blue Home",
    logline: "Earth, the only world we know with life, seen as the Sun rises over its edge.",
    ending: "bang",
    shots: [
      { name: "Earth", ms: 7000, say: "Seen from space, Earth is mostly ocean, wrapped in a thin blue layer of air." },
      { name: "Earth", ms: 6400, say: "That thin air keeps us warm, and keeps us safe." },
      { name: "Mars", ms: 5000, say: "Of all the worlds we have visited, it is the only one we know with life." },
      { name: "home", ms: 7000, say: "Every sunrise is a new day to learn something." },
    ],
  },
  {
    title: "The Long Journey",
    logline: "From the Sun to Pluto in one slow flight past every planet.",
    ending: "fade",
    shots: [
      { name: "Mercury", ms: 4600, say: "A journey across the solar system begins near the Sun." },
      { name: "Venus", ms: 4200 },
      { name: "Earth", ms: 4800, say: "Past home." },
      { name: "Mars", ms: 4200 },
      { name: "Jupiter", ms: 5000, say: "Past the giants." },
      { name: "Saturn", ms: 5200 },
      { name: "Uranus", ms: 4400, say: "Into the cold." },
      { name: "Neptune", ms: 4400 },
      { name: "Pluto", ms: 5600, say: "Light makes this trip in about five and a half hours. The New Horizons spacecraft took nine and a half years." },
    ],
  },
  {
    title: "Storms",
    logline: "The wildest weather in the solar system, from Venus to Neptune.",
    ending: "fade",
    shots: [
      { name: "Venus", ms: 6600, say: "On Venus, clouds of acid race around the whole planet in just a few days." },
      { name: "Jupiter", ms: 7000, say: "On Jupiter, a single storm has been spinning for hundreds of years." },
      { name: "Neptune", ms: 7000, say: "On Neptune, the winds blow faster than anywhere else we know." },
      { name: "Earth", ms: 6000, say: "Here at home, scientists study these storms to understand our own weather." },
    ],
  },
  {
    title: "Cold Worlds",
    logline: "Ice caps, frozen hearts and endless winters.",
    ending: "fade",
    shots: [
      { name: "Mars", ms: 6600, say: "Mars has ice caps at its poles, made of water ice and frozen carbon dioxide." },
      { name: "Uranus", ms: 6600, say: "On Uranus, each pole spends about forty-two years in darkness." },
      { name: "Pluto", ms: 7000, say: "On Pluto, it is so cold that nitrogen, the gas that makes up most of our air, freezes into ice." },
      { name: "Neptune", ms: 5600, say: "Cold, far and beautiful." },
    ],
  },
  {
    title: "Where It Began",
    logline: "From a single moment of light to every star, planet and person.",
    ending: "bang",
    shots: [
      { name: "blackhole", ms: 6600, say: "Everything we can see began about fourteen billion years ago." },
      { name: "Jupiter", ms: 5400, say: "Stars were born, and around them, planets." },
      { name: "Earth", ms: 6000, say: "On one of those planets, life began to wonder." },
      { name: "home", ms: 7000, say: "And now, the story continues with you." },
    ],
  },
];

const monthIndex = (y: number, m: number) => y * 12 + (m - 1);

/** The film released in a given month (1-based month), or null before the first film. */
export function filmFor(year: number, month: number): WisFilm | null {
  const n = monthIndex(year, month) - monthIndex(FIRST_FILM.year, FIRST_FILM.month) + 1;
  if (n < 1) return null;
  const story = STORIES[(n - 1) % STORIES.length];
  const id = `${year}-${String(month).padStart(2, "0")}`;
  return { ...story, id, n, release: Date.UTC(year, month - 1, 1), variant: Math.floor((n - 1) / STORIES.length) };
}

/** Every film released by `now` (newest first), and the next one to come. */
export function releasedFilms(now: number): { films: WisFilm[]; next: WisFilm } {
  const d = new Date(now);
  const films: WisFilm[] = [];
  let y = d.getUTCFullYear();
  let m = d.getUTCMonth() + 1;
  for (let f = filmFor(y, m); f; f = filmFor(y, m)) {
    films.push(f);
    m -= 1;
    if (m < 1) {
      m = 12;
      y -= 1;
    }
  }
  const ny = d.getUTCMonth() === 11 ? d.getUTCFullYear() + 1 : d.getUTCFullYear();
  const nm = d.getUTCMonth() === 11 ? 1 : d.getUTCMonth() + 2;
  const next = filmFor(ny, nm) ?? filmFor(FIRST_FILM.year, FIRST_FILM.month)!;
  return { films, next };
}

/** How long a film runs (ms): its shots, plus the big bang or a slow fade at the end. */
export const filmLength = (f: FilmStory) => f.shots.reduce((a, s) => a + s.ms, 0) + (f.ending === "bang" ? 2600 : 2500);

/** When each line is on screen (ms from the start of the film): from just after its shot starts until the next shot. */
export function filmLines(f: FilmStory): [string, number, number][] {
  const out: [string, number, number][] = [];
  let at = 0;
  for (const s of f.shots) {
    if (s.say) out.push([s.say, at + 700, at + s.ms + 300]);
    at += s.ms;
  }
  return out;
}
