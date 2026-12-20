/**
 * Wisdawn's environments: the scene registry for the environment engine.
 *
 * Every world is a set of rendered plates (photoreal images made in Blender from scripts/worlds/*.py, plus NASA
 * imagery for space and Earth), shipped as AVIF and WebP at several widths in public/worlds/<id>/. For each light
 * phase a world names the plate to show and an optional colour grade (warm at dawn and sunset, cool at night), so
 * the light changes without a reload. Each world also chooses its gentle ambient motion and particles.
 */
import type { LightPhase } from "./light-phase";

/** Space and the ocean are the two rendered, realistic worlds; every other part of Wisdawn uses the painted places. */
export type EnvId = "space" | "ocean";
export type Particles = "dust" | "bubbles" | "fireflies" | "leaves" | "sparkle" | "none";
export type Look = {
  plate: string;
  /** a colour laid over the plate (dawn warmth, sunset gold, a deeper night) */
  tint?: string;
  tintOpacity?: number;
  blend?: "soft-light" | "multiply" | "screen" | "overlay" | "color";
  brightness?: number;
};
export type Environment = {
  id: EnvId;
  name: string;
  summary: string;
  /** the page sits on dark glass in this world */
  dark: boolean;
  plates: string[];
  looks: Record<LightPhase, Look>;
  /** what to keep in view when the image is cropped: desktop, then phones */
  focus: string;
  focusMobile: string;
  particles: Particles;
  /** slow camera drift (Ken Burns) and pointer parallax */
  drift: boolean;
  /** how much to dim the plate behind the interface, 0 to 1 */
  scrim: number;
  /** the fallback colour while the plate loads or if it cannot be shown */
  base: string;
  credit: string;
};

export const PLATE_WIDTHS = [1024, 1600, 2048] as const;
export const plateSrc = (env: EnvId, plate: string, w: number, ext: "avif" | "webp") => `/worlds/${env}/${plate}-${w}.${ext}`;

const timeless = (plate: string): Record<LightPhase, Look> => ({ dawn: { plate }, morning: { plate }, afternoon: { plate }, sunset: { plate }, evening: { plate }, night: { plate } });

export const ENVIRONMENTS: Record<EnvId, Environment> = {
  space: {
    id: "space",
    name: "Space",
    summary: "Earth from orbit with the International Space Station, the Moon and the Milky Way.",
    dark: true,
    plates: ["orbit"],
    looks: timeless("orbit"),
    focus: "60% 60%",
    focusMobile: "70% 62%",
    particles: "sparkle",
    drift: true,
    scrim: 0.18,
    base: "#03050d",
    credit: "Rendered for Wisdawn in Blender with NASA's Blue Marble, Earth at Night, Tycho star map, Moon and ISS model (scripts/worlds/space.py)",
  },
  ocean: {
    id: "ocean",
    name: "Ocean",
    summary: "A coral reef under shafts of sunlight, with fish, kelp and the blue beyond.",
    dark: true,
    plates: ["reef"],
    looks: { ...timeless("reef"), evening: { plate: "reef", tint: "#06122e", tintOpacity: 0.35, blend: "multiply" }, night: { plate: "reef", tint: "#030a22", tintOpacity: 0.55, blend: "multiply" } },
    focus: "50% 50%",
    focusMobile: "50% 50%",
    particles: "bubbles",
    drift: true,
    scrim: 0.22,
    base: "#063052",
    credit: "Rendered for Wisdawn in Blender (scripts/worlds/ocean.py)",
  },
};

export const lookFor = (env: Environment, phase: LightPhase): Look => env.looks[phase] ?? env.looks.morning;

/** The environment for a course's or page's world name (the lab is drawn as the laboratory). */
export const envIdFor = (world: string): EnvId | null => (world in ENVIRONMENTS ? (world as EnvId) : null);
