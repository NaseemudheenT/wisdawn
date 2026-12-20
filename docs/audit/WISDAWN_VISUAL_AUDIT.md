# Wisdawn visual audit

Audit of every background, world and animated scene in Wisdawn, done before the visual realism overhaul
(19–20 December 2026), with what was changed. The rule for this round: real rendered assets and screenshots, not
more drawing code.

## What we found

| Area | Before | Problem |
|---|---|---|
| Section worlds (classroom, library, lab, studio, space, ocean, business, Earth) | CSS and SVG shapes in `section-world.tsx` (`.sw-*` classes, 43 rules and keyframes) | Read as cartoon. No depth, no real light, no time-of-day lighting beyond a colour filter |
| Course places (cities, Dubai, Arabian desert, New York and others) | SVG illustrations in `components/art` | Illustrated style. Kept this round (see "Still to do") |
| Start screen | Sky gradient and drawn hills | Flat |
| Weather | Fog, cloud, rain and snow layers over everything | Fog blurred indoor rooms, space and the reef into beige |
| 3D Solar System | Three.js scene with planets painted by code | Planet surfaces were procedural, not real |
| 3D ocean dive | Three.js scene with caustics, light shafts, kelp, reef, fish, deep-sea animals | Good base; kept |
| Wis | A chat panel that opened over the page | Asked for: a voice-only orb that fills the screen; chat only on the Wis AI page |
| Time of day | Four themes (morning, day, evening, night) | Asked for: six light phases from the local clock, with an override |
| Reduced motion | Respected in CSS, but motion/react animations ignored it | Motion played for people who asked for less |

## What changed

| Area | Now | Where |
|---|---|---|
| Section worlds | Path-traced 3D renders (Blender Cycles) per world, with day and night (and golden hour outside), shown by a reusable environment engine | `src/lib/environments.ts`, `src/components/environment/environment-stage.tsx`, `public/worlds/`, `scripts/worlds/` |
| Light | Six phases: dawn, morning, afternoon, sunset, evening, night, from the device clock. Settings › Appearance › "Light in the worlds" overrides it without a reload | `src/lib/light-phase.ts`, `settings-ios.tsx` |
| World choice | Settings › Appearance › "World behind Wisdawn" pins any world; "Auto" follows the page | `src/lib/world-choice.ts` |
| Quality | Settings › Appearance › "Visual quality": Auto, High, Balanced, Efficient. Efficient and data saver skip the 2048 px plate, stop the slow drift and thin the particles | `environment-stage.tsx` |
| Ambient life | Dust in light (rooms), bubbles (reef), leaves and fireflies (forest), stars and a rare shooting star (space). Paused when the tab is hidden, none under reduced motion | `environment-stage.tsx` |
| Parallax | The plate follows the pointer a little and drifts slowly (Ken Burns). Off under reduced motion | `globals.css` (`.env-parallax`, `.env-drift`) |
| Weather | Only outdoors. Indoor rooms, space, the reef and Earth from orbit are clear | `globals.css` |
| Start screen | The home world (lake, hills and mountains) behind the start screen | `src/app/(marketing)/page.tsx` |
| 3D Solar System | Earth, Mars, Jupiter, Saturn and Neptune now wear NASA's maps. Mercury, Venus (cloud tops) and Uranus stay painted, since NASA's kit has no map for them that matches how they look from space | `space-scene.tsx`, `public/worlds/space/maps/` |
| Wis | Full-screen orb, voice only: "Hey Wis" (opt-in), Alt + W, or the Talk button. Listens, thinks, answers aloud, waits for a follow-up, then steps away. Chat lives on the Wis AI page | `src/components/wis/` |
| Reduced motion | Motion animations now follow the system setting app-wide | `providers.tsx` (`MotionConfig reducedMotion="user"`) |

## Removed or moved (the owner's rule: nothing removed without saying so)

- The cartoon section scenes (CSS/SVG classroom, library, lab, studio, space, ocean, business and Earth drawings, and
  their 43 `.sw-*` style rules) were **deleted** and **replaced** by the rendered worlds.
- Wis chat moved **out of the overlay** and onto the **Wis AI** page (menu). The overlay is now voice only.
- The brand tagline changed to "Learn by doing, in every course."
- Money and Business course pages now show the business district; Climate lessons show the forest; the Climate course
  page shows Earth from orbit.

Second batch (same day, owner's final production order):

- Removed: pointer tilt on cards, staggered card entrances, background drift and parallax, the full-screen sky sweep
  and language overlay, the "Wisdawn AI" page (merged into Wis AI), the illustrated hero scene on Home (each course
  now has a rendered world behind it), the automatic switch of the background to a language's country when the
  interface language changes.
- Changed: the app icon is the owner's W; light and dark switch instantly; Explore opens properly.

## Checks run

- Visual tests (`tests/visual/environments.spec.ts`, Playwright): every world at 320, 360, 390, 768, 1024, 1440 and
  1920 px, by morning and by night; plate decoded; no sideways scroll; Dynamic Island centred; console clean. Light
  change without reload. Solar System text version when WebGL is missing. Results and screenshot list are in
  `WISDAWN_VISUAL_IMPLEMENTATION.md`.
- Wis orb opened with Alt + W at 390 and 1440 px: full screen, one canvas, no text inputs, Esc closes.

## Still to do

- Course places (cities, Dubai, Arabian desert, New York) are still illustrations. They need rendered or photographed
  plates (`public/worlds/language-cities/`).
- Poly Haven HDRIs and ambientCG materials could not be downloaded here (network limits). Adding them would raise the
  realism of every render.
- Plates are single images with overlays (light tint, particles, parallax). Separate depth layers (foreground,
  midground, sky) are not split yet.
- Live video backgrounds: none yet (no licensed footage available).
