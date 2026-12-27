# Wisdawn asset register

Every image, map and model used by the worlds behind Wisdawn, where it came from, its licence and what credit it needs.
Nothing here is hot-linked: every file is in this repository and served from `public/`.

Last updated: 20 December 2026.

## How the world plates are made

The world backgrounds (classroom, library, laboratory, studio, home, forest, ocean, business district, Earth, space) are
**3D renders made for Wisdawn**. Each is a Blender scene built in code (`scripts/worlds/<world>.py`), rendered with
Cycles (path tracing, physical sky, volumetric light, OIDN denoiser, AgX colour), then published by
`scripts/worlds/publish.mjs` as AVIF and WebP at 1024, 1600 and 2048 px wide into `public/worlds/<world>/`.

Because they are rendered from our own scenes, Wisdawn owns them outright. They contain no copyrighted game, film or
brand material. To change a world, edit its script and render again:

```
python scripts/worlds/classroom.py --variant day --samples 32 --w 2048 --h 1152 --out renders
node scripts/worlds/publish.mjs renders classroom-day
```

(`python` is Blender 4.5 installed as the `bpy` module.)

## Third-party sources

| File (worlds-src/) | What it is | Source | Licence and credit | Used in |
|---|---|---|---|---|
| `nasa-tycho-star-map.jpg` | All-sky star map | NASA 3D Resources, github.com/nasa/NASA-3D-Resources ("Tycho Star Map") | NASA media: free to use, no copyright, credit NASA; may not imply NASA endorsement or use NASA logos | Space and Earth plates (sky) |
| `nasa-moon.jpg` | Full-Moon photograph | NASA 3D Resources ("Moon") | As above | Space plate (Moon) |
| `nasa-iss.glb` | International Space Station model | NASA 3D Resources ("International Space Station") | As above | Space plate |
| `nasa-mars.jpg`, `nasa-jupiter.jpg`, `nasa-saturn.jpg`, `nasa-neptune.jpg` | Planet surface maps | NASA 3D Resources ("Mars", "Jupiter", "Saturn", "Neptune") | As above | 3D Solar System (`public/worlds/space/maps/`) |
| `nasa-blue-marble.jpg` | Earth, day | NASA Visible Earth "Blue Marble", as copied in the MIT-licensed `vasturiano/three-globe` examples | NASA imagery, credit NASA. The three-globe repo does not state the original file, so the exact Blue Marble edition is unconfirmed | Space and Earth plates, classroom globe, 3D Solar System Earth |
| `nasa-earth-night.jpg` | Earth at night (city lights) | NASA "Earth at Night" (Black Marble), via `vasturiano/three-globe` examples | As above, same caveat | Space and Earth plates |
| `nasa-earth-water.png` | Ocean mask for sea glint | Derived from NASA land/ocean data, via `vasturiano/three-globe` examples | As above, same caveat | Space and Earth plates |

Credit line shown in the app and docs: **"Earth, Moon, planet and star imagery: NASA."** Wisdawn does not use the NASA
insignia, the NASA logotype or any wording that suggests NASA endorses Wisdawn.

Files evaluated and **not** used (kept out of the repository): NASA Apollo Earth photo, NASA Hubble model, NASA Venus
radar map (it shows the surface in false colour, while Venus seen from space is cloud; the 3D Solar System paints the
cloud tops instead), a blurred Milky Way glow derived from the Tycho map.

## Made for Wisdawn (original, owned by Wisdawn)

| File (worlds-src/generated/) | What it is | Made with | Used in |
|---|---|---|---|
| `lesson-photosynthesis.svg/.png` | Slide on the classroom screen | Drawn in SVG | Classroom |
| `periodic-table.svg/.png` | Periodic table poster, all 118 elements | Generated in code from element data | Laboratory |
| `lab-chart.svg/.png` | Experiment chart on the lab whiteboard | SVG | Laboratory |
| `studio-timeline.svg/.png` | Edit timeline on the studio monitor | SVG | Studio |
| `space/earth-*` | Earth's night side from orbit with city lights, atmosphere and stars | Drawn in 2D from NASA Earth at Night and Blue Marble (public domain, NASA media guidelines, no NASA logo) by `scripts/worlds/night_earth.py` | Space plate |
| (composited into `space/orbit`, plate removed 20 Dec) | The Milky Way band with dust lanes and a warm core, rose and teal nebulae, and the star field | Generated in code from layered noise (`scripts/worlds/stars.py`, `galaxy_layer`, `star_layer`); original, no photo used | Space plate |
| `leaves-broadleaf.png`, `leaves-autumn.png`, `twigs-green.png`, `twigs-palm.png`, `pine-needles.png`, `fern-frond.png`, `palm-fronds.png`, `sea-fan.png` | Leaf, twig, frond and sea-fan cut-outs for tree and coral cards | Drawn in code (Pillow) | Forest, home, business, ocean, classroom (trees outside) |

Fonts inside renders: the font built into Blender (free to use in renders) and DejaVu Sans Oblique on the classroom
whiteboard (Bitstream Vera licence, free to embed).

## Rendered plates (public/worlds/)

Since 20 December 2026 (owner's direction) only space (`space/orbit`, plus the NASA planet maps) and the ocean
(`ocean/reef`, plus the sea-fan cut-out) are published. The other rendered worlds were removed from `public/`;
their Blender scripts stay in `scripts/worlds/` for the next visual phase.

Status of each plate is kept in `docs/audit/WISDAWN_VISUAL_IMPLEMENTATION.md`. Each plate is one file per width and
format: `<plate>-1024|1600|2048.avif|webp`.

## Missing assets, and why

- **Poly Haven, ambientCG and Pexels files.** This build environment can only reach package registries and GitHub,
  so their HDRIs, textures and photos could not be downloaded. The worlds use procedural materials and our own
  renders instead. Adding Poly Haven HDRIs (CC0) and ambientCG materials (CC0) to the Blender scenes is the next
  quality step; the scripts already load images from `worlds-src/`, so a downloaded file can be dropped in.
- **Stock video.** No licensed video footage was available, so no world uses live video yet. Reels keep their own
  videos.
- **AI-generated images.** No image-generation tool was available.
- **Language-city plates** (`public/worlds/language-cities/`). Not rendered this round; city courses still use the
  existing illustrated places.

## Added 27 Dec 2026 (opening film)

| File | What | Source | Licence | Used in |
| --- | --- | --- | --- | --- |
| `public/worlds/space/maps/pluto.webp` | Pluto surface map | NASA 3D Resources ("Pluto", New Horizons), github.com/nasa/NASA-3D-Resources | NASA media: free to use, credit NASA, no endorsement implied | Opening film |
| `public/worlds/space/maps/stars.webp` | All-sky star map (Milky Way) | NASA 3D Resources ("Tycho Star Map") | As above | Opening film sky |

Mercury (with crater relief), Venus, Uranus, Earth's clouds, the moons, Saturn's ring structure and the nebulae are
generated in code (`src/components/intro/cosmos.ts`). The black hole, atmospheres, big bang and orb are drawn by
shaders and canvas code. The sound effects are synthesised in the browser; the score and narration are recorded (below).
Stock photos the owner sent as references (Getty Images, iStock and similar) are **not** used: they are licensed images.

## Added 27 Dec 2026 (opening film, round 4)

| File | What | Source | Licence | Used in |
| --- | --- | --- | --- | --- |
| `public/worlds/space/maps/{4k,2k}/{mercury,earth,mars,jupiter,saturn,neptune,moon}.webp` | Planet and Moon maps (4096 or 2048 wide, resized and converted to WebP) | Solar System Scope, solarsystemscope.com/textures (based on NASA imagery); copies taken from github.com/TU-Dublin-Computer-Science/solar-xr, whose REFERENCES.md names that source | CC BY 4.0, credited on the Terms page ("Space imagery credits") | Opening film |
| `public/worlds/space/maps/{4k,2k}/saturn-ring.webp` | Saturn's ring profile (colour and transparency) | Solar System Scope, as above | CC BY 4.0, credited | Opening film |
| `public/worlds/space/maps/{4k,2k}/io.webp`, `titan.webp` | Io and Titan maps | NASA 3D Resources ("Jupiter - Io (A)", "Saturn - Titan") | NASA media, credit NASA | Opening film |

The black hole is now ray traced in a shader (no image). A redrawn logo tried on 27 Dec 2026 was withdrawn the same day;
the ribbon W from the opening film is the logo everywhere again.

## Added 27 Dec 2026 (opening film, round 6)

| File | What | Source | Licence | Used in |
| --- | --- | --- | --- | --- |
| `public/audio/intro-film.m4a` (made from `scripts/intro-score/intro-score.m4a`) | The film's finished mix: orchestral score, narration and sound effects (37.7 s, AAC) | Composed for Wisdawn in `scripts/intro-score/compose.py`; instruments played by FluidSynth from the MuseScore General soundfont; voice by the Kokoro-82M model (voice "af_heart") | Original work. MuseScore General: MIT. Kokoro-82M: Apache 2.0 | Opening film |
| `public/audio/films/*.m4a` | Wis Films soundtracks: original score and narration for each monthly film | Composed for Wisdawn in `scripts/wis-films/make.py`; MuseScore General soundfont; Kokoro-82M voice "af_heart" | Original work. MuseScore General: MIT. Kokoro-82M: Apache 2.0 | WisWatch, Wis Films |
