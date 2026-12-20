# Wisdawn visual implementation ledger

Milestones of the visual realism overhaul, with where each piece lives and how it was checked. Companion to
`WISDAWN_VISUAL_AUDIT.md` (what was wrong and what changed) and `docs/ASSET_REGISTER.md` (sources and licences).

## Milestones

| # | Milestone | Status | Where | Checked |
|---|---|---|---|---|
| 1 | Render pipeline: Blender scenes in code, Cycles, publish to AVIF/WebP at 1024/1600/2048 | Done | `scripts/worlds/*.py`, `scripts/worlds/publish.mjs` | Every plate opened and looked at before publishing |
| 2 | Environment engine: typed registry, plates per light, cross-fade, tint, parallax, drift, particles, quality, reduced motion, image fallback | Done | `src/lib/environments.ts`, `src/components/environment/environment-stage.tsx` | Visual tests below |
| 3 | Six light phases from the device clock, override in Settings without reload | Done | `src/lib/light-phase.ts`, Settings › Appearance | Test "worlds change light without reloading" |
| 4 | World choice and visual quality in Settings | Done | `src/lib/world-choice.ts`, `settings-ios.tsx` | Visual tests pin each world through the setting |
| 5 | Old cartoon section scenes removed, rendered worlds in their place | Done | `src/components/art/section-world.tsx`, `globals.css` | All section routes show their plate |
| 6 | Weather only outdoors | Done | `globals.css` | `/classes` screenshot: classroom sharp behind the page |
| 7 | Home world behind start, sign-in and setup | Done | `(marketing)/page.tsx`, `login/page.tsx`, `setup/page.tsx` | Screenshots |
| 8 | NASA maps on the 3D Solar System | Done | `space-scene.tsx`, `public/worlds/space/maps/` | Screenshot; no-WebGL text version test |
| 9 | 3D ocean dive: sea-fan cut-outs on the reef, natural water visibility | Done | `ocean-scene.tsx`, `public/worlds/ocean/sea-fan.webp` | Screenshot |
| 10 | Wis: full-screen voice-only orb; chat on the Wis AI page | Done | `src/components/wis/` | Alt + W at 390 and 1440 px; Esc closes; errors explained |
| 11 | Motion follows Reduce motion app-wide | Done | `providers.tsx` | Visual tests run with reduced motion |
| 12 | Language-city plates | Not started | `public/worlds/language-cities/` (empty) | — |
| 13 | Clickable hotspots on world plates (board, shelves, monitor) | Not started | — | Real interactive objects today: smart board, reader, 3D picks in space and ocean |
| 14 | Separate depth layers per plate | Not started | — | Plates are single images with overlays |

## Plates

| World | Plates | Rendered at | Status |
|---|---|---|---|
| Classroom | day, night | 1600 × 900 | Published (re-rendered so the board shows π) |
| Library | day, night | 1600 × 900 (day), 2048 × 1152 (night) | Published |
| Laboratory | day, night | 1600 × 900 | Published |
| Studio | day, night | 1600 × 900 | Published |
| Space | orbit | 2400 wide | Published |
| Earth | globe | 1600 × 900 | Published |
| Ocean | reef | 1600 × 900 | Published |
| Forest | day, golden, night | 1600 × 900 | Published |
| Home | day, golden, night | 1600 × 900 | Published |
| Business district | day, golden, night | 1600 × 900 | Published |

Plates rendered at 1600 px are scaled up with Lanczos for the 2048 px file.

All 20 plates are published, each at 3 widths in AVIF and WebP (120 files).

## Visual tests

`tests/visual/environments.spec.ts` (Playwright, run against a built app):

```
npm run build && npm start &
BASE_URL=http://localhost:3000 npx playwright test
```

For each of the nine section worlds, by morning and by night, at 320, 360, 390, 768, 1024, 1440 and 1920 px: the
right world is shown, its plate decodes, the world has faded in, nothing scrolls sideways, the Dynamic Island is
centred, and the console has no errors. Also: light changes without a reload, and the Solar System has a text version
when WebGL is missing. Screenshots go to `visual-shots/`; a reduced set (390 and 1440 px) is kept in
`docs/audit/screenshots/`.

## Last run

20 December 2026, against a production build: 20 of 20 tests passed (18 world tests covering 9 worlds × 7 widths ×
morning and night, plus light change without reload and the no-WebGL text version). Also checked: Wis orb at 390 and
1440 px (opens full screen, explains a missing microphone, Esc closes); axe WCAG 2 A/AA on start, sign-in, setup, Wis
AI, Classes, Settings, Books, ocean, space and Climate in light and dark (two issues found and fixed: chip contrast on
Wis AI, a sideways-scrolling list on setup that keyboards could not reach).
