/**
 * The ocean dive: the five depth zones, the life you can inspect in each, and the physical model behind the
 * readouts. Facts are rounded, widely published values; each organism names where to read more.
 *
 * Model assumptions (shown to learners in the explorer):
 *  - Pressure: 1 atmosphere at the surface plus about 1 atmosphere for every 10 m of seawater.
 *  - Light: open-ocean water that keeps 1% of surface light at 100 m (attenuation k = 0.046 per metre).
 *  - Temperature: a typical tropical open-ocean profile; real values vary with place and season.
 */

export type ZoneId = "sunlight" | "twilight" | "midnight" | "abyss" | "hadal";
export type Zone = { id: ZoneId; name: string; science: string; top: number; bottom: number; summary: string };

export const ZONES: Zone[] = [
  { id: "sunlight", name: "Sunlight zone", science: "Epipelagic", top: 0, bottom: 200, summary: "Enough light for photosynthesis. Most ocean life you know lives here, fed by tiny drifting algae (phytoplankton)." },
  { id: "twilight", name: "Twilight zone", science: "Mesopelagic", top: 200, bottom: 1000, summary: "A dim blue glow fades to nothing. Many animals make their own light, and billions swim up each night to feed." },
  { id: "midnight", name: "Midnight zone", science: "Bathypelagic", top: 1000, bottom: 4000, summary: "No sunlight at all. The only light is bioluminescence. Food arrives as 'marine snow' falling from above." },
  { id: "abyss", name: "Abyss", science: "Abyssopelagic", top: 4000, bottom: 6000, summary: "Near-freezing water over vast muddy plains that cover much of the planet." },
  { id: "hadal", name: "Hadal zone (trenches)", science: "Hadalpelagic", top: 6000, bottom: 10935, summary: "Deep trenches where the plates of the Earth's crust meet. The deepest point is the Challenger Deep, about 10,935 m." },
];

export const MAX_DEPTH = 10935;

export type Organism = {
  id: string;
  name: string;
  science: string;
  depth: number; // where it sits in the dive (m)
  range: string;
  facts: string[];
  why: string;
  source: { title: string; url: string };
};

export const ORGANISMS: Organism[] = [
  {
    id: "kelp",
    name: "Giant kelp",
    science: "Macrocystis pyrifera",
    depth: 18,
    range: "Shallow, cool coasts, to about 40 m",
    facts: ["A seaweed (algae), not a plant, held up by gas-filled floats.", "One of the fastest-growing living things: up to about half a metre a day.", "Kelp forests shelter fish, sea otters and urchins."],
    why: "Kelp forests protect coasts from waves and take up carbon dioxide as they grow.",
    source: { title: "NOAA: What is kelp?", url: "https://oceanservice.noaa.gov/facts/kelp.html" },
  },
  {
    id: "coral",
    name: "Reef-building corals",
    science: "Order Scleractinia",
    depth: 26,
    range: "Warm, clear water, mostly above 50 m",
    facts: ["Each coral is a colony of tiny animals called polyps.", "Algae living inside the polyps make food from sunlight and give corals their colour.", "Reefs cover under 1% of the sea floor but are home to about a quarter of all ocean species."],
    why: "When the water gets too warm, corals push out their algae and turn white (bleaching). Many reefs are at risk as oceans warm.",
    source: { title: "NOAA: Coral reef ecosystems", url: "https://www.noaa.gov/education/resource-collections/marine-life/coral-reef-ecosystems" },
  },
  {
    id: "reef-fish",
    name: "Reef fish school",
    science: "Schooling fishes",
    depth: 34,
    range: "Sunlight zone",
    facts: ["Swimming in a school confuses predators: it is hard to pick out one fish.", "Fish feel the water moving around them with a 'lateral line' along their sides.", "Schools also save energy, like cyclists riding close together."],
    why: "Schooling shows how simple rules followed by many animals create complex group behaviour.",
    source: { title: "Smithsonian Ocean: Fish", url: "https://ocean.si.edu/ocean-life/fish" },
  },
  {
    id: "lanternfish",
    name: "Lanternfish",
    science: "Family Myctophidae",
    depth: 420,
    range: "Twilight zone by day, near the surface at night",
    facts: ["Among the most numerous fish on Earth.", "Rows of light organs (photophores) on the belly match the faint light from above, hiding the fish's shadow.", "Each night they rise hundreds of metres to feed: part of the largest daily migration of animals on the planet."],
    why: "Their nightly migration carries carbon from the surface into the deep sea.",
    source: { title: "NOAA Ocean Exploration: Vertical migration", url: "https://oceanexplorer.noaa.gov/facts/vertical-migration.html" },
  },
  {
    id: "vampire-squid",
    name: "Vampire squid",
    science: "Vampyroteuthis infernalis",
    depth: 780,
    range: "About 600–1,200 m, where the water has very little oxygen",
    facts: ["Not a vampire: it eats marine snow, catching it with sticky filaments.", "It can turn its webbed arms inside out like a cloak when threatened.", "It survives in water with very little oxygen, where most predators cannot."],
    why: "It shows how life adapts to the low-oxygen layers of the ocean.",
    source: { title: "MBARI: Vampire squid", url: "https://www.mbari.org/animal/vampire-squid/" },
  },
  {
    id: "atolla",
    name: "Atolla jellyfish",
    science: "Atolla wyvillei",
    depth: 1350,
    range: "About 1,000–4,000 m",
    facts: ["Deep red, which looks black where no red light reaches.", "When attacked it flashes a ring of blue light, the 'burglar alarm'.", "The flashing may call bigger predators to eat its attacker."],
    why: "Its light display inspired camera lures that helped scientists film the giant squid in 2012.",
    source: { title: "Smithsonian Ocean: Bioluminescence", url: "https://ocean.si.edu/ocean-life/fish/bioluminescence" },
  },
  {
    id: "anglerfish",
    name: "Deep-sea anglerfish",
    science: "Order Lophiiformes, e.g. the black seadevil",
    depth: 1900,
    range: "About 300–4,000 m",
    facts: ["The first spine of its back fin is a 'fishing rod' tipped with a sac of glowing bacteria (the esca).", "Its dark skin absorbs light, an ultra-black camouflage.", "Males are dwarfs a few centimetres long; in some species they fuse to the female for life."],
    why: "Food is rare in the dark, so anglerfish wait and lure instead of chasing.",
    source: { title: "MBARI: Deep-sea anglerfish", url: "https://www.mbari.org/animal/deep-sea-anglerfish" },
  },
  {
    id: "vent",
    name: "Hydrothermal vent and tube worms",
    science: "Black smoker; Riftia pachyptila",
    depth: 2500,
    range: "Mid-ocean ridges, mostly 2,000–3,700 m",
    facts: ["Discovered in 1977 by the submersible Alvin near the Galápagos.", "Water heated by magma comes out at up to about 400 °C, black with minerals.", "Giant tube worms (up to 2 m) have no mouth or gut: bacteria inside them make food from chemicals (chemosynthesis)."],
    why: "Life here runs on chemical energy instead of sunlight, which changed ideas about where life could exist, even on other worlds.",
    source: { title: "NOAA Ocean Exploration: Hydrothermal vents", url: "https://oceanexplorer.noaa.gov/facts/hydrothermal-vents.html" },
  },
  {
    id: "sea-pig",
    name: "Sea pig",
    science: "Scotoplanes spp.",
    depth: 4700,
    range: "Sea floor, about 1,000–6,000 m",
    facts: ["A see-through sea cucumber, about 8–17 cm long, that walks on long, stilt-like tube feet.", "It digs decaying food out of the mud with ten tentacles around its mouth.", "Huge groups gather to feed near sunken whale carcasses."],
    why: "Animals like sea pigs recycle the food that sinks to the sea floor.",
    source: { title: "MBARI: Sea pig", url: "https://www.mbari.org/animal/sea-pig/" },
  },
  {
    id: "tripod-fish",
    name: "Tripod fish",
    science: "Bathypterois grallator",
    depth: 5100,
    range: "Sea floor, about 900–4,700 m",
    facts: ["It props itself up on long, stiff fin rays, facing into the current.", "A blind ambush predator: feelers on its front fins sense small animals drifting by.", "Standing above the mud puts it where the current brings food."],
    why: "Waiting instead of hunting saves energy where food is scarce.",
    source: { title: "NOAA Ocean Exploration: Tripod fish", url: "https://oceanexplorer.noaa.gov/okeanos/explorations/ex1907/background/plan/media/tripod-fish.html" },
  },
  {
    id: "snailfish",
    name: "Hadal snailfish",
    science: "Pseudoliparis spp.",
    depth: 8100,
    range: "Ocean trenches, about 6,000–8,300 m",
    facts: ["Soft, scaleless and jelly-like: their bodies are built for crushing pressure.", "A snailfish filmed at 8,336 m in the Izu-Ogasawara Trench (2022) is the deepest fish ever recorded.", "Compounds that protect fish cells from pressure reach their limit at about 8,400 m, so fish probably cannot live much deeper."],
    why: "Snailfish show the limits of how deep backboned animals can live.",
    source: { title: "University of Western Australia: Deepest fish ever recorded", url: "https://uwa.edu.au/news/article/2023/april/scientists-break-new-record-after-finding-worlds-deepest-fish" },
  },
  {
    id: "challenger",
    name: "Challenger Deep",
    science: "Mariana Trench",
    depth: 10900,
    range: "About 10,935 m",
    facts: ["The deepest known point in the ocean.", "First reached in 1960 by Jacques Piccard and Don Walsh in the Trieste.", "The pressure here is over a thousand times that at the surface."],
    why: "More people have walked on the Moon than have visited the Challenger Deep.",
    source: { title: "NOAA: How deep is the ocean?", url: "https://oceanservice.noaa.gov/facts/oceandepth.html" },
  },
];

export const zoneAt = (depth: number) => ZONES.find((z) => depth < z.bottom) ?? ZONES[ZONES.length - 1];

/** Pressure in atmospheres (about 1 atm per 10 m of seawater, plus the air above). */
export const pressureAtm = (depth: number) => 1 + Math.max(0, depth) / 10;

/** Share of surface light left, in percent (k = 0.046 per metre: 1% at 100 m). */
export const lightPercent = (depth: number) => 100 * Math.exp(-0.046 * Math.max(0, depth));

/** Typical tropical open-ocean temperature (°C) at a depth. */
const TEMPS: [number, number][] = [
  [0, 26],
  [100, 24],
  [200, 18],
  [500, 9],
  [1000, 5],
  [2000, 3],
  [4000, 2],
  [6000, 1.5],
  [10935, 2.5],
];
export function temperatureC(depth: number) {
  const d = Math.max(0, Math.min(MAX_DEPTH, depth));
  for (let i = 1; i < TEMPS.length; i++) {
    const [d1, t1] = TEMPS[i];
    const [d0, t0] = TEMPS[i - 1];
    if (d <= d1) return t0 + ((t1 - t0) * (d - d0)) / (d1 - d0);
  }
  return TEMPS[TEMPS.length - 1][1];
}

/**
 * Depth (m) to height in the 3D scene: each zone gets a similar stretch of the dive so the deep zones
 * are not ten times longer to travel through.
 */
const BANDS: [number, number][] = [
  [0, 0],
  [200, 70],
  [1000, 150],
  [4000, 235],
  [6000, 300],
  [10935, 380],
];
export function depthToY(depth: number) {
  const d = Math.max(0, Math.min(MAX_DEPTH, depth));
  for (let i = 1; i < BANDS.length; i++) {
    const [d1, y1] = BANDS[i];
    const [d0, y0] = BANDS[i - 1];
    if (d <= d1) return -(y0 + ((y1 - y0) * (d - d0)) / (d1 - d0));
  }
  return -BANDS[BANDS.length - 1][1];
}
export function yToDepth(y: number) {
  const h = Math.max(0, Math.min(BANDS[BANDS.length - 1][1], -y));
  for (let i = 1; i < BANDS.length; i++) {
    const [d1, y1] = BANDS[i];
    const [d0, y0] = BANDS[i - 1];
    if (h <= y1) return d0 + ((d1 - d0) * (h - y0)) / (y1 - y0);
  }
  return MAX_DEPTH;
}
