# Proverba

**English, from your first letter to full fluency.** A complete English course from absolute beginner (Pre-A1) to
proficient (C2): structured lessons, practice labs, stories, speaking with an AI tutor, missions, leagues, and
progress measured skill by skill.

Current phase: **01, product design** (complete, awaiting review), with the deep-space neon redesign from the
reference image. See `docs/PROJECT_SPEC.md` for the 12-phase plan and status.

## Run it locally

Requirements: Node.js 22 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
```

Production build: `npm run build && npm start`.

## Useful scripts

| Command | What it does |
|---|---|
| `npm run check` | TypeScript, ESLint, token drift and colour-contrast checks |
| `npm run smoke` | With the app running, requests every page and expects HTTP 200 |
| `npm run docs:inventory` | Regenerates `docs/design/SCREEN_INVENTORY.md` from `src/data/screens.ts` |

## Where to look

- `/` start page (no login) → **Start learning** goes straight into the app.
- `/home`, `/learn`, `/lesson/short-vowels-a-e` (the working lesson), `/practice`, `/speak`, `/quests`, `/leagues`, `/profile`.
- `/design` foundations, `/design/components` live components, `/design/screens` every screen with state previews.
- `/admin` the admin console (sample figures).

## Deploy to Vercel

Import the GitHub repository in Vercel. It's detected as Next.js with no settings to change. Optionally set
`NEXT_PUBLIC_DESIGN_PREVIEW=false` to hide the Preview control.

## Docs

`docs/PROJECT_SPEC.md` · `docs/ARCHITECTURE.md` · `docs/FEATURE_CHECKLIST.md` · `docs/DATABASE_SCHEMA.md` ·
`docs/DEV_LOG.md` · `docs/design/` (design system, screen inventory, navigation map, journeys, responsive, accessibility, Phase 01 report)
