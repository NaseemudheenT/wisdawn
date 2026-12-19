/**
 * The Solar System for Wisdawn's space world.
 *
 * Orbits use the mean Keplerian elements of JPL's "Approximate Positions of the Planets" (Standish), valid for
 * 1800–2050 to within a fraction of a degree, which is far finer than the screen can show. Physical facts come
 * from NASA's Planetary Fact Sheet. Planets are placed by their heliocentric ecliptic longitude; the small
 * tilts of their orbits are left out of the picture.
 */
export type Planet = {
  id: string;
  name: string;
  /** semi-major axis (AU), eccentricity, mean longitude at J2000 and its rate (deg, deg per century), longitude of perihelion (deg) */
  a: number;
  e: number;
  L0: number;
  Ldot: number;
  peri: number;
  radiusKm: number;
  tilt: number;
  /** sidereal day in hours; negative means it spins backwards */
  dayHours: number;
  meanTempC: number;
  gravity: number;
  kind: "rocky" | "gas" | "ice";
  colors: string[];
  facts: string[];
  ring?: boolean;
};

export const SOURCES = {
  orbits: { label: "NASA JPL Solar System Dynamics: approximate positions of the planets", url: "https://ssd.jpl.nasa.gov/planets/approx_pos.html" },
  facts: { label: "NASA Planetary Fact Sheet", url: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/" },
  belt: { label: "NASA Science: Asteroids", url: "https://science.nasa.gov/solar-system/asteroids/" },
};

export const PLANETS: Planet[] = [
  {
    id: "mercury", name: "Mercury", a: 0.38709927, e: 0.20563593, L0: 252.2503235, Ldot: 149472.67411175, peri: 77.45779628,
    radiusKm: 2440, tilt: 0.03, dayHours: 1407.6, meanTempC: 167, gravity: 3.7, kind: "rocky", colors: ["#8c8680", "#b1aba3", "#5f5a55"],
    facts: ["The smallest planet and the closest to the Sun: a year lasts 88 Earth days.", "With almost no air to hold heat, days reach about 430 °C and nights fall to about −180 °C."],
  },
  {
    id: "venus", name: "Venus", a: 0.72333566, e: 0.00677672, L0: 181.9790995, Ldot: 58517.81538729, peri: 131.60246718,
    radiusKm: 6052, tilt: 177.4, dayHours: -5832.5, meanTempC: 464, gravity: 8.9, kind: "rocky", colors: ["#e8cf9a", "#d9b273", "#f3e2bd"],
    facts: ["The hottest planet: thick carbon-dioxide air traps heat at about 464 °C, hot enough to melt lead.", "It spins backwards, and so slowly that its day is longer than its year."],
  },
  {
    id: "earth", name: "Earth", a: 1.00000261, e: 0.01671123, L0: 100.46457166, Ldot: 35999.37244981, peri: 102.93768193,
    radiusKm: 6371, tilt: 23.4, dayHours: 23.9, meanTempC: 15, gravity: 9.8, kind: "rocky", colors: ["#1d5fa8", "#2f8f5c", "#e9e4d4"],
    facts: ["The only world known to have life and liquid water on its surface.", "Its 23.4° tilt, not its distance from the Sun, is what gives us seasons."],
  },
  {
    id: "mars", name: "Mars", a: 1.52371034, e: 0.0933941, L0: -4.55343205, Ldot: 19140.30268499, peri: -23.94362959,
    radiusKm: 3390, tilt: 25.2, dayHours: 24.6, meanTempC: -65, gravity: 3.7, kind: "rocky", colors: ["#b5532e", "#d2794a", "#7d3a22"],
    facts: ["Its red colour is iron oxide, rust, in the dust and rocks.", "Olympus Mons is the tallest volcano known in the Solar System, about two and a half times the height of Everest."],
  },
  {
    id: "jupiter", name: "Jupiter", a: 5.202887, e: 0.04838624, L0: 34.39644051, Ldot: 3034.74612775, peri: 14.72847983,
    radiusKm: 69911, tilt: 3.1, dayHours: 9.9, meanTempC: -110, gravity: 23.1, kind: "gas", colors: ["#efe6d6", "#d2b08a", "#f6efe2", "#b98d68"],
    facts: ["More than twice as massive as all the other planets put together.", "The Great Red Spot is a storm wider than Earth that has been watched for centuries."],
  },
  {
    id: "saturn", name: "Saturn", a: 9.53667594, e: 0.05386179, L0: 49.95424423, Ldot: 1222.49362201, peri: 92.59887831,
    radiusKm: 58232, tilt: 26.7, dayHours: 10.7, meanTempC: -140, gravity: 9.0, kind: "gas", colors: ["#e3d3a8", "#c9ad78", "#f1e6c8"], ring: true,
    facts: ["Its rings are made of countless pieces of ice and rock, from dust grains to boulders.", "It is the least dense planet: on average it is lighter than water."],
  },
  {
    id: "uranus", name: "Uranus", a: 19.18916464, e: 0.04725744, L0: 313.23810451, Ldot: 428.48202785, peri: 170.9542763,
    radiusKm: 25362, tilt: 97.8, dayHours: -17.2, meanTempC: -195, gravity: 8.7, kind: "ice", colors: ["#9fd8e0", "#b9e6ea", "#86c6d2"],
    facts: ["It rolls around the Sun on its side, tilted about 98°.", "Methane in its air absorbs red light, which is why it looks blue-green."],
  },
  {
    id: "neptune", name: "Neptune", a: 30.06992276, e: 0.00859048, L0: -55.12002969, Ldot: 218.45945325, peri: 44.96476227,
    radiusKm: 24622, tilt: 28.3, dayHours: 16.1, meanTempC: -200, gravity: 11.0, kind: "ice", colors: ["#3a64c8", "#5482e0", "#2b4ea3"],
    facts: ["The windiest planet: winds have been measured at more than 2,000 km/h.", "It was found in 1846 by mathematics, from the way it tugged on Uranus, before anyone saw it."],
  },
];

export const SUN_FACTS = [
  "The Sun holds about 99.8% of all the mass in the Solar System.",
  "Its light takes about 8 minutes 20 seconds to reach Earth.",
];
export const BELT = { inner: 2.2, outer: 3.2, facts: ["Most asteroids orbit between Mars and Jupiter, between about 2.2 and 3.2 AU from the Sun.", "Despite the films, they are far apart: spacecraft fly through the belt without dodging anything."] };

export const AU_KM = 149_597_870.7;
export const LIGHT_KM_S = 299_792.458;
const RAD = Math.PI / 180;
const J2000 = Date.UTC(2000, 0, 1, 12);

/** Centuries since J2000 for a JavaScript time in ms. */
export const centuries = (ms: number) => (ms - J2000) / (36525 * 86400000);

/** Heliocentric position in the ecliptic plane: x, y in AU, the distance r in AU and the longitude in degrees. */
export function position(p: Pick<Planet, "a" | "e" | "L0" | "Ldot" | "peri">, ms: number) {
  const T = centuries(ms);
  const L = p.L0 + p.Ldot * T;
  let M = ((L - p.peri) % 360) * RAD;
  if (M > Math.PI) M -= 2 * Math.PI;
  if (M < -Math.PI) M += 2 * Math.PI;
  let E = M + p.e * Math.sin(M);
  for (let i = 0; i < 8; i++) E -= (E - p.e * Math.sin(E) - M) / (1 - p.e * Math.cos(E));
  const xv = p.a * (Math.cos(E) - p.e);
  const yv = p.a * Math.sqrt(1 - p.e * p.e) * Math.sin(E);
  const v = Math.atan2(yv, xv);
  const r = Math.hypot(xv, yv);
  const lon = ((v / RAD + p.peri) % 360 + 360) % 360;
  return { x: r * Math.cos(lon * RAD), y: r * Math.sin(lon * RAD), r, lon };
}

/** Orbital period in days from the rate of mean longitude. */
export const periodDays = (p: Pick<Planet, "Ldot">) => (360 / p.Ldot) * 36525;

/** Straight-line distance between two planets in AU at a moment. */
export function distanceAU(a: Planet, b: Planet, ms: number) {
  const pa = position(a, ms);
  const pb = position(b, ms);
  return Math.hypot(pa.x - pb.x, pa.y - pb.y);
}

/** Minutes light takes to cross a distance in AU. */
export const lightMinutes = (au: number) => (au * AU_KM) / LIGHT_KM_S / 60;

/** Where things sit in the 3D scene: distances are compressed so Mercury and Neptune both fit on screen. */
export const sceneRadius = (au: number) => 7 + 11 * Math.sqrt(au);
/** Planet sizes are enlarged and compressed (a true-scale Earth would be invisible next to the Sun). */
export const sceneSize = (km: number) => 0.32 + 0.55 * Math.cbrt(km / 6371);
