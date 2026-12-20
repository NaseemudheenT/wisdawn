/**
 * Wisdawn's environments: the scene registry for the environment engine.
 *
 * Every world is a set of rendered plates (photoreal images made in Blender from scripts/worlds/*.py, plus NASA
 * imagery for space and Earth), shipped as AVIF and WebP at several widths in public/worlds/<id>/. For each light
 * phase a world names the plate to show and an optional colour grade (warm at dawn and sunset, cool at night), so
 * the light changes without a reload. Each world also chooses its gentle ambient motion and particles.
 */
import type { LightPhase } from "./light-phase";

export type EnvId = "home" | "classroom" | "library" | "space" | "ocean" | "forest" | "laboratory" | "business" | "earth" | "studio";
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

const interior = (day: string, night: string): Record<LightPhase, Look> => ({
  dawn: { plate: day, tint: "#ffb27a", tintOpacity: 0.18, blend: "soft-light", brightness: 0.92 },
  morning: { plate: day },
  afternoon: { plate: day, tint: "#fff1d6", tintOpacity: 0.08, blend: "soft-light" },
  sunset: { plate: day, tint: "#ff9a4d", tintOpacity: 0.26, blend: "soft-light", brightness: 0.95 },
  evening: { plate: night, tint: "#ffb066", tintOpacity: 0.1, blend: "soft-light" },
  night: { plate: night },
});
const exterior = (day: string, golden: string, night: string): Record<LightPhase, Look> => ({
  dawn: { plate: golden, tint: "#b9a6ff", tintOpacity: 0.14, blend: "soft-light" },
  morning: { plate: day, tint: "#fff3dc", tintOpacity: 0.08, blend: "soft-light" },
  afternoon: { plate: day },
  sunset: { plate: golden },
  evening: { plate: night, tint: "#ff9b5a", tintOpacity: 0.12, blend: "soft-light" },
  night: { plate: night },
});
const timeless = (plate: string): Record<LightPhase, Look> => ({ dawn: { plate }, morning: { plate }, afternoon: { plate }, sunset: { plate }, evening: { plate }, night: { plate } });

export const ENVIRONMENTS: Record<EnvId, Environment> = {
  home: {
    id: "home",
    name: "The Wisdawn World",
    summary: "A lakeside campus of glass and timber among trees and hills, from dawn to starlight.",
    dark: false,
    plates: ["day", "golden", "night"],
    looks: exterior("day", "golden", "night"),
    focus: "50% 55%",
    focusMobile: "62% 55%",
    particles: "none",
    drift: true,
    scrim: 0.12,
    base: "#7a9cc4",
    credit: "Rendered for Wisdawn in Blender (scripts/worlds/home.py)",
  },
  classroom: {
    id: "classroom",
    name: "Classroom",
    summary: "A bright international classroom with tall windows, desks, a teacher's area and an interactive display.",
    dark: false,
    plates: ["day", "night"],
    looks: interior("day", "night"),
    focus: "45% 50%",
    focusMobile: "58% 50%",
    particles: "dust",
    drift: true,
    scrim: 0.16,
    base: "#c9c2b6",
    credit: "Rendered for Wisdawn in Blender (scripts/worlds/classroom.py)",
  },
  library: {
    id: "library",
    name: "Library",
    summary: "Tall shelves of books, reading tables and lamps, and daylight through arched windows.",
    dark: true,
    plates: ["day", "night"],
    looks: interior("day", "night"),
    focus: "50% 50%",
    focusMobile: "50% 50%",
    particles: "dust",
    drift: true,
    scrim: 0.3,
    base: "#3a2a1c",
    credit: "Rendered for Wisdawn in Blender (scripts/worlds/library.py)",
  },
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
  forest: {
    id: "forest",
    name: "Forest",
    summary: "Tall trees, ferns and moss, with morning mist and sunlight through the leaves.",
    dark: true,
    plates: ["day", "golden", "night"],
    looks: exterior("day", "golden", "night"),
    focus: "50% 55%",
    focusMobile: "50% 55%",
    particles: "leaves",
    drift: true,
    scrim: 0.22,
    base: "#1f2f1c",
    credit: "Rendered for Wisdawn in Blender (scripts/worlds/forest.py)",
  },
  laboratory: {
    id: "laboratory",
    name: "Science laboratory",
    summary: "Benches, microscopes, glassware and molecular models in a modern laboratory.",
    dark: false,
    plates: ["day", "night"],
    looks: interior("day", "night"),
    focus: "50% 50%",
    focusMobile: "55% 50%",
    particles: "dust",
    drift: true,
    scrim: 0.16,
    base: "#c7ced3",
    credit: "Rendered for Wisdawn in Blender (scripts/worlds/laboratory.py)",
  },
  business: {
    id: "business",
    name: "Business district",
    summary: "Glass towers, a waterfront plaza and offices at the edge of the desert.",
    dark: true,
    plates: ["day", "golden", "night"],
    looks: exterior("day", "golden", "night"),
    focus: "50% 50%",
    focusMobile: "50% 50%",
    particles: "none",
    drift: true,
    scrim: 0.24,
    base: "#2b3446",
    credit: "Rendered for Wisdawn in Blender (scripts/worlds/business.py)",
  },
  earth: {
    id: "earth",
    name: "Earth and climate",
    summary: "The whole Earth from space: oceans, continents, weather systems and the thin atmosphere.",
    dark: true,
    plates: ["globe"],
    looks: timeless("globe"),
    focus: "65% 50%",
    focusMobile: "70% 45%",
    particles: "sparkle",
    drift: true,
    scrim: 0.18,
    base: "#02040b",
    credit: "Rendered for Wisdawn in Blender with NASA's Blue Marble and Earth at Night maps (scripts/worlds/earth.py)",
  },
  studio: {
    id: "studio",
    name: "Creator studio",
    summary: "A calm recording studio: camera, ring light, softboxes, microphone and an editing desk.",
    dark: true,
    plates: ["day", "night"],
    looks: interior("day", "night"),
    focus: "50% 50%",
    focusMobile: "55% 50%",
    particles: "none",
    drift: true,
    scrim: 0.26,
    base: "#1d1a22",
    credit: "Rendered for Wisdawn in Blender (scripts/worlds/studio.py)",
  },
};

export const lookFor = (env: Environment, phase: LightPhase): Look => env.looks[phase] ?? env.looks.morning;

/** The environment for a course's or page's world name (the lab is drawn as the laboratory). */
export const envIdFor = (world: string): EnvId => (world === "lab" ? "laboratory" : world in ENVIRONMENTS ? (world as EnvId) : "home");
