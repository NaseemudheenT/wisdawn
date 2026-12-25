import type { Scene } from "./courses";
import type { Season, Weather } from "./theme";

/**
 * Each place has its own climate. When weather is on Auto (and real local weather isn't switched on), the sky
 * over the place behind the page follows that place's season: fog over Delhi in winter, snow in Moscow, dry
 * clear skies in Dubai, warm showers in Bali, rain in London. The weather changes every three hours and is the
 * same for everyone at the same hour, so it feels like a real place rather than a random effect.
 *
 * Weights: [clear, cloudy, rain, snow, fog, storm] for winter, spring, summer, autumn (northern seasons; places
 * in the south are listed by their own seasons).
 */
type W = [number, number, number, number, number, number];
type Climate = Record<Season, W>;

const KINDS: Weather[] = ["clear", "cloudy", "rain", "snow", "fog", "storm"];

const MARITIME: Climate = { winter: [3, 4, 3, 1, 2, 0], spring: [4, 4, 3, 0, 1, 0], summer: [6, 3, 2, 0, 0, 1], autumn: [3, 4, 4, 0, 2, 0] };
const CONTINENTAL_COLD: Climate = { winter: [3, 3, 0, 6, 1, 0], spring: [4, 4, 2, 1, 1, 0], summer: [6, 3, 2, 0, 0, 1], autumn: [3, 4, 3, 1, 2, 0] };
const MEDITERRANEAN: Climate = { winter: [5, 3, 3, 0, 1, 0], spring: [6, 3, 1, 0, 0, 0], summer: [10, 1, 0, 0, 0, 1], autumn: [6, 3, 2, 0, 0, 1] };
const DESERT: Climate = { winter: [9, 2, 0, 0, 1, 0], spring: [9, 1, 0, 0, 1, 0], summer: [10, 0, 0, 0, 1, 0], autumn: [9, 1, 0, 0, 1, 0] };
const TROPICAL: Climate = { winter: [6, 3, 2, 0, 0, 1], spring: [5, 3, 3, 0, 0, 1], summer: [3, 3, 4, 0, 0, 2], autumn: [4, 3, 3, 0, 0, 2] };
const MONSOON_NORTH: Climate = { winter: [4, 2, 0, 0, 5, 0], spring: [9, 1, 0, 0, 0, 1], summer: [2, 3, 5, 0, 0, 2], autumn: [7, 2, 1, 0, 1, 0] };
const EAST_ASIA: Climate = { winter: [6, 3, 0, 2, 1, 0], spring: [5, 3, 2, 0, 1, 0], summer: [3, 3, 4, 0, 0, 2], autumn: [7, 2, 1, 0, 0, 0] };
const TEMPERATE: Climate = { winter: [4, 4, 2, 2, 1, 0], spring: [5, 3, 3, 0, 0, 0], summer: [6, 2, 2, 0, 0, 2], autumn: [5, 3, 3, 0, 1, 0] };
const HIGHLAND: Climate = { winter: [7, 3, 1, 0, 1, 0], spring: [4, 3, 4, 0, 1, 1], summer: [7, 3, 0, 0, 1, 0], autumn: [5, 3, 3, 0, 0, 1] };
const STEADY: Climate = { winter: [5, 3, 2, 1, 1, 0], spring: [5, 3, 2, 0, 1, 0], summer: [6, 3, 2, 0, 0, 0], autumn: [5, 3, 2, 0, 1, 0] };

export const CLIMATE: Record<Scene, Climate> = {
  london: MARITIME,
  edinburgh: MARITIME,
  oxford: MARITIME,
  cambridge: MARITIME,
  amsterdam: MARITIME,
  paris: TEMPERATE,
  newyork: TEMPERATE,
  istanbul: MEDITERRANEAN,
  madrid: MEDITERRANEAN,
  rome: MEDITERRANEAN,
  castle: TEMPERATE,
  tech: STEADY,
  moscow: CONTINENTAL_COLD,
  beijing: EAST_ASIA,
  seoul: EAST_ASIA,
  tokyo: EAST_ASIA,
  dubai: DESERT,
  arabia: DESERT,
  cairo: DESERT,
  delhi: MONSOON_NORTH,
  agra: MONSOON_NORTH,
  kochi: TROPICAL,
  bali: TROPICAL,
  rio: TROPICAL,
  sydney: MEDITERRANEAN,
  kilimanjaro: HIGHLAND,
};

/** Places south of the equator have their seasons the other way round. */
const SOUTH = new Set<Scene>(["sydney", "rio", "bali", "kilimanjaro"]);
const FLIP: Record<Season, Season> = { winter: "summer", spring: "autumn", summer: "winter", autumn: "spring" };

export const SCENE_ORDER = Object.keys(CLIMATE) as Scene[];

/** The weather over a place at a given time (changes every three hours). */
export function climateWeather(scene: string, season: Season, day: number, hour: number): Weather {
  const s = (scene in CLIMATE ? scene : "london") as Scene;
  const weights = CLIMATE[s][SOUTH.has(s) ? FLIP[season] : season];
  const idx = SCENE_ORDER.indexOf(s);
  const block = day * 8 + Math.floor(hour / 3);
  const r = (((block * 2654435761 + idx * 40503) % 1000) + 1000) % 1000 / 1000;
  const total = weights.reduce((a, b) => a + b, 0);
  let acc = 0;
  for (let k = 0; k < weights.length; k++) {
    acc += weights[k] / total;
    if (r < acc) return KINDS[k];
  }
  return "clear";
}

/** A compact copy for the boot script, so the first paint already shows the right weather. */
export function climateTable(): { order: string[]; south: string[]; w: Record<string, Record<Season, W>> } {
  return { order: SCENE_ORDER, south: [...SOUTH], w: CLIMATE };
}
