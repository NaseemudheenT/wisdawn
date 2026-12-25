"use client";

import { useSyncExternalStore } from "react";
import type { Scene } from "./courses";

/**
 * The view behind every page. Each course has its own places (English: London, Edinburgh, Oxford, Cambridge;
 * French: Paris; Spanish: Madrid; Chess: the royal castle; Coding: the tech city). "auto" shows the course's own
 * place; a place chosen in the Control Center is remembered for that course only. "Live details" (boats, swans, birds, planes,
 * lanterns) can be switched off for a quieter background.
 */
export const SCENE_KEY = "wisdawn-scene";
export const LIFE_KEY = "wisdawn-life";
export type SceneChoice = "auto" | Scene;

export const SCENE_INFO: Record<Scene, { name: string; icon: string }> = {
  london: { name: "London", icon: "🇬🇧" },
  edinburgh: { name: "Edinburgh", icon: "🏰" },
  oxford: { name: "Oxford", icon: "🎓" },
  cambridge: { name: "Cambridge", icon: "🚣" },
  paris: { name: "Paris", icon: "🇫🇷" },
  madrid: { name: "Madrid", icon: "🇪🇸" },
  castle: { name: "Royal castle", icon: "👑" },
  tech: { name: "Tech city", icon: "🌆" },
  delhi: { name: "New Delhi", icon: "🇮🇳" },
  agra: { name: "Agra", icon: "🕌" },
  kochi: { name: "Kochi, Kerala", icon: "🌴" },
  newyork: { name: "New York", icon: "🗽" },
  dubai: { name: "Dubai", icon: "🇦🇪" },
  arabia: { name: "Arabian desert", icon: "🐪" },
  tokyo: { name: "Tokyo", icon: "🗼" },
  sydney: { name: "Sydney", icon: "🇦🇺" },
  cairo: { name: "Cairo", icon: "🇪🇬" },
  rome: { name: "Rome", icon: "🇮🇹" },
  rio: { name: "Rio de Janeiro", icon: "🇧🇷" },
  beijing: { name: "Beijing", icon: "🇨🇳" },
  seoul: { name: "Seoul", icon: "🇰🇷" },
  moscow: { name: "Moscow", icon: "🇷🇺" },
  istanbul: { name: "Istanbul", icon: "🇹🇷" },
  bali: { name: "Bali and Jakarta", icon: "🇮🇩" },
  kilimanjaro: { name: "Kilimanjaro and Nairobi", icon: "🇰🇪" },
  amsterdam: { name: "Amsterdam", icon: "🇳🇱" },
};

/** Real places around the world, open to every course (the castle and the tech city belong to their courses). */
export const WORLD_SCENES: Scene[] = ["london", "oxford", "cambridge", "edinburgh", "paris", "madrid", "delhi", "agra", "kochi", "newyork", "dubai", "arabia", "tokyo", "sydney", "cairo", "rome", "rio", "beijing", "seoul", "moscow", "istanbul", "bali", "kilimanjaro", "amsterdam"];

/** The country of each real place, in the order Explore lists countries. */
export const COUNTRIES: { name: string; flag: string; match: string; places: Scene[] }[] = [
  { name: "Australia", flag: "🇦🇺", match: "australia", places: ["sydney"] },
  { name: "Brazil", flag: "🇧🇷", match: "brazil", places: ["rio"] },
  { name: "China", flag: "🇨🇳", match: "china", places: ["beijing"] },
  { name: "Egypt", flag: "🇪🇬", match: "egypt", places: ["cairo"] },
  { name: "France", flag: "🇫🇷", match: "france", places: ["paris"] },
  { name: "India", flag: "🇮🇳", match: "india", places: ["delhi", "agra", "kochi"] },
  { name: "Indonesia", flag: "🇮🇩", match: "indonesia", places: ["bali"] },
  { name: "Italy", flag: "🇮🇹", match: "italy", places: ["rome"] },
  { name: "Japan", flag: "🇯🇵", match: "japan", places: ["tokyo"] },
  { name: "Kenya and Tanzania", flag: "🇰🇪", match: "africa", places: ["kilimanjaro"] },
  { name: "The Netherlands", flag: "🇳🇱", match: "netherlands", places: ["amsterdam"] },
  { name: "Russia", flag: "🇷🇺", match: "russia", places: ["moscow"] },
  { name: "South Korea", flag: "🇰🇷", match: "korea", places: ["seoul"] },
  { name: "Spain", flag: "🇪🇸", match: "spain", places: ["madrid"] },
  { name: "Türkiye", flag: "🇹🇷", match: "rkiye", places: ["istanbul"] },
  { name: "United Arab Emirates", flag: "🇦🇪", match: "emirates", places: ["dubai", "arabia"] },
  { name: "United Kingdom", flag: "🇬🇧", match: "kingdom", places: ["london", "oxford", "cambridge", "edinburgh"] },
  { name: "United States", flag: "🇺🇸", match: "united states", places: ["newyork"] },
];

/** What each place is, for the Place Explorer: a line to read and the sights in the drawing. */
export const SCENE_STORY: Record<Scene, { line: string; sights: string[]; course: string }> = {
  london: { line: "The Thames runs past Big Ben while the London Eye turns and red buses cross the bridge.", sights: ["Big Ben", "London Eye", "Tower Bridge", "The Thames"], course: "english" },
  edinburgh: { line: "A castle on an old volcano looks down on the Old Town and the Scott Monument.", sights: ["Castle Rock", "Old Town", "Scott Monument", "Arthur's Seat"], course: "english" },
  oxford: { line: "The city of dreaming spires, where colleges have taught for nine hundred years.", sights: ["Radcliffe Camera", "College spires", "Willows", "Punts"], course: "english" },
  cambridge: { line: "Punts drift along the river behind King's College Chapel.", sights: ["King's College Chapel", "The Backs", "Punts", "Bridges"], course: "english" },
  paris: { line: "Boats glide along the Seine under the Eiffel Tower.", sights: ["Eiffel Tower", "The Seine", "Bateaux-mouches", "Rooftops"], course: "french" },
  madrid: { line: "From the Cuatro Torres to the Royal Palace and the Puerta de Alcalá.", sights: ["Royal Palace", "Puerta de Alcalá", "Cuatro Torres", "Plazas"], course: "spanish" },
  castle: { line: "The royal castle above a still lake, home of every chess piece.", sights: ["Castle towers", "Torches", "Banners", "The lake"], course: "chess" },
  tech: { line: "Glass towers, a data dome and a cable bridge, with drones over the bay.", sights: ["Data dome", "Glass towers", "Cable bridge", "Drones"], course: "coding" },
  delhi: { line: "India's capital: India Gate on Kartavya Path, the Qutub Minar, the Lotus Temple and Rashtrapati Bhavan.", sights: ["India Gate", "Qutub Minar", "Lotus Temple", "Rashtrapati Bhavan"], course: "world" },
  agra: { line: "The white marble Taj Mahal and its four minarets by the Yamuna, with the red walls of Agra Fort.", sights: ["Taj Mahal", "Minarets", "Agra Fort", "Yamuna"], course: "world" },
  kochi: { line: "Kerala's harbour city: Chinese fishing nets on the shore, St Francis Church and coconut palms.", sights: ["Chinese fishing nets", "St Francis Church", "Coconut palms", "Backwaters"], course: "world" },
  newyork: { line: "The Statue of Liberty faces Manhattan's towers and the Brooklyn Bridge.", sights: ["Statue of Liberty", "Empire State", "One World Trade", "Brooklyn Bridge"], course: "world" },
  dubai: { line: "The Burj Khalifa, the world's tallest building, the Burj Al Arab sail and the Dubai Frame.", sights: ["Burj Khalifa", "Burj Al Arab", "Dubai Frame", "Museum of the Future"], course: "world" },
  arabia: { line: "Golden dunes at evening: a camel caravan on the ridge, a desert camp with lanterns, date palms, and a grand mosque's domes and minarets beyond a gateway carved with eight-pointed stars.", sights: ["Dunes", "Camel caravan", "Desert camp", "Domes and minarets", "Islamic geometric stars"], course: "world" },
  tokyo: { line: "Mount Fuji behind the city, Tokyo Tower, the Skytree and a five-storey pagoda.", sights: ["Mount Fuji", "Tokyo Tower", "Skytree", "Pagoda"], course: "world" },
  sydney: { line: "The Opera House sails and the Harbour Bridge arch over Sydney Harbour.", sights: ["Opera House", "Harbour Bridge", "Sydney Tower", "The harbour"], course: "world" },
  cairo: { line: "The Pyramids of Giza and the Sphinx, with the Cairo Tower and minarets by the Nile.", sights: ["Pyramids of Giza", "The Sphinx", "Cairo Tower", "The Nile"], course: "world" },
  rome: { line: "The Colosseum, the dome of St Peter's and umbrella pines over the Tiber.", sights: ["Colosseum", "St Peter's", "Vittoriano", "Umbrella pines"], course: "world" },
  rio: { line: "Sugarloaf Mountain and its cable car, Christ the Redeemer on Corcovado, and palms along Copacabana.", sights: ["Sugarloaf Mountain", "Christ the Redeemer", "Copacabana", "Cable car"], course: "portuguese" },
  beijing: { line: "The Great Wall winds over the hills behind the Temple of Heaven and a painted gateway.", sights: ["Great Wall", "Temple of Heaven", "Paifang gateway", "Willows"], course: "chinese" },
  seoul: { line: "N Seoul Tower on Namsan, the peaks of Bukhansan and Gwanghwamun Gate.", sights: ["N Seoul Tower", "Bukhansan", "Gwanghwamun", "Pines"], course: "korean" },
  moscow: { line: "The Kremlin wall and Spasskaya Tower, with the onion domes of St Basil's Cathedral.", sights: ["Kremlin", "Spasskaya Tower", "St Basil's Cathedral", "Birches"], course: "russian" },
  istanbul: { line: "Domes and minarets over the old city, the Galata Tower and the bridge across the Bosphorus.", sights: ["Domes and minarets", "Galata Tower", "Bosphorus Bridge", "Cypresses"], course: "turkish" },
  bali: { line: "A volcano above rice terraces, a split temple gate and a tiered meru, with Jakarta's Monas beyond.", sights: ["Volcano", "Rice terraces", "Candi bentar", "Monas"], course: "indonesian" },
  kilimanjaro: { line: "Snow on Kilimanjaro above the savanna, with acacias, giraffes and Nairobi's towers.", sights: ["Mount Kilimanjaro", "Acacias", "Giraffes", "Nairobi"], course: "swahili" },
  amsterdam: { line: "Tall canal houses with stepped and bell gables, an arched bridge, bicycles and windmills.", sights: ["Canal houses", "Gables", "Arched bridge", "Windmills"], course: "dutch" },
};

const VISITED_KEY = "wisdawn-visited";
/** Places the learner has visited (their passport stamps). */
export function readVisited(): Scene[] {
  try {
    return JSON.parse(localStorage.getItem(VISITED_KEY) ?? "[]") as Scene[];
  } catch {
    return [];
  }
}
export function stampVisited(p: Scene) {
  const v = readVisited();
  if (v.includes(p)) return;
  try {
    localStorage.setItem(VISITED_KEY, JSON.stringify([...v, p]));
  } catch {}
  listeners.forEach((l) => l());
}
let visitedRaw = "";
let visitedSnap: Scene[] = [];
export function useVisited(): Scene[] {
  return useSyncExternalStore(
    subscribe,
    () => {
      const raw = (typeof localStorage !== "undefined" && localStorage.getItem(VISITED_KEY)) || "[]";
      if (raw !== visitedRaw) {
        visitedRaw = raw;
        visitedSnap = readVisited();
      }
      return visitedSnap;
    },
    () => visitedSnap,
  );
}

/** The places each course can be seen in. The first one is the course's own. */
export const SCENES_BY_COURSE: Record<string, Scene[]> = {
  english: ["london", "edinburgh", "oxford", "cambridge"],
  french: ["paris"],
  spanish: ["madrid"],
  chess: ["castle"],
  coding: ["tech"],
};

const keyFor = (course: string) => `${SCENE_KEY}-${course}`;

const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
function readSceneFor(course: string): SceneChoice {
  try {
    const v = localStorage.getItem(keyFor(course)) as SceneChoice | null;
    return v && (v === "auto" || (SCENES_BY_COURSE[course] ?? []).includes(v) || WORLD_SCENES.includes(v)) ? v : "auto";
  } catch {
    return "auto";
  }
}
function readLife(): boolean {
  try {
    return localStorage.getItem(LIFE_KEY) !== "0";
  } catch {
    return true;
  }
}

export function setScene(course: string, v: SceneChoice) {
  try {
    localStorage.setItem(keyFor(course), v);
  } catch {}
  listeners.forEach((l) => l());
}

export function setLife(on: boolean) {
  try {
    localStorage.setItem(LIFE_KEY, on ? "1" : "0");
  } catch {}
  document.documentElement.classList.toggle("no-life", !on);
  listeners.forEach((l) => l());
}

/** The place chosen for this course ("auto" = the course's own place). */
export function useScene(course: string): SceneChoice {
  return useSyncExternalStore(subscribe, () => readSceneFor(course), () => "auto");
}

export function useLife(): boolean {
  return useSyncExternalStore(subscribe, readLife, () => true);
}
