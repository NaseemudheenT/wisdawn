# Architecture

Status: Phase 01 implements the frontend. Backend sections describe the plan for Phases 02 and 08.

## System overview

```mermaid
flowchart LR
  subgraph Client["Browser / installed PWA"]
    UI["Next.js app (React 19)"]
    Speech["Browser speech APIs (fallback)"]
  end
  subgraph Vercel
    RSC["Server components and route handlers"]
    Actions["Server actions"]
    Cron["Scheduled jobs: streaks, leagues, reminders"]
  end
  DB[("PostgreSQL (Neon)")]
  Blob[("Object storage: audio, images")]
  AI["AI provider (tutor)"]
  STT["Speech provider (recognition, pronunciation)"]
  TTS["Text-to-speech provider"]
  UI --> RSC
  UI --> Actions
  RSC --> DB
  Actions --> DB
  Actions --> AI
  Actions --> STT
  RSC --> Blob
  Cron --> DB
  UI -.fallback.-> Speech
```

## Repository layout

```
src/
  app/                  Routes (App Router)
    (marketing)/        Welcome page
    (auth)/             Sign up, log in, recovery, verification, profile
    onboarding/[step]/  Seven onboarding steps
    (app)/              Learner app: home, learn, practice, speak, library, gamification, account
    lesson/[lessonId]/  Focus-mode lesson player
    admin/              Admin control centre
    design/             Living design system: foundations, components, screen inventory
  components/
    ui/                 Design-system primitives (buttons, fields, overlays, states, progress…)
    shell/              App shell, right rail, theme and screen-state preview
    lesson/             Lesson player and exercise views
    learn/ library/ speak/ gamify/ account/ admin/ onboarding/ auth/ design/ brand/
  data/                 Typed content model + SAMPLE data (replaced by the database later)
  lib/                  Utilities: class merging, brand, navigation, speech, theme, formatting
docs/                   Specs, decisions and logs (this folder)
scripts/                Checks and generators (tokens, contrast, smoke test, screen inventory)
```

## Content-driven learning engine

Lessons are data, not hand-built pages. `src/data/types.ts` defines the content model:

- `Level → Unit → Chapter → LessonRef` for the course map.
- `LessonContent.exercises: Exercise[]` where each exercise is one of: `teach`, `choice` (with optional audio), `multi`,
  `spell`, `blank`, `arrange`, `translate`, `speak`, `write`.
- One player (`components/lesson/player.tsx`) renders any lesson. Adding a lesson means adding data. Adding an exercise
  type means adding one view and one evaluator.

Phase 04 moves this content into the database with versioning; Phase 05 adds the remaining activity types and the
session generator.

## Rendering and caching

- Next.js 16 with **Cache Components** and **Partial Prefetching** enabled. Every Phase 01 route is prerendered (165 static pages).
- Dynamic routes list their parameters with `generateStaticParams` so they prerender.
- Rules that matter with Cache Components: never call `Date.now()`, `new Date()` or `Math.random()` during render in
  client components; read URL search parameters only in effects or inside `<Suspense>`; never pass functions from server
  components to client components.

## State and theming

- Design tokens are CSS variables in `src/app/globals.css`; `.dark` on `<html>` swaps them. An inline script applies
  the saved theme before first paint.
- Screen-state preview: `?state=loading|empty|error|locked` on any route, or the floating Preview control, switches the
  main content into that state through `ScreenState`. In production the data layer drives the same states.

## Planned backend (Phases 02 and 08)

- Data access through server actions and versioned route handlers (`/api/v1/...`) for mobile clients.
- Every reward (XP, streaks, quills, achievements) computed on the server from recorded events, with idempotency keys so
  a repeated submission never awards twice.
- Offline: lessons cached on the device; answers queued with idempotency keys and synced on reconnect.
- Secrets only in server environment variables. Never in `NEXT_PUBLIC_*`.
- Error tracking and performance monitoring wired in Phase 08.

## Environment variables

| Name | Phase | Purpose |
|---|---|---|
| `NEXT_PUBLIC_DESIGN_PREVIEW` | 01 | `true` shows the Preview control. Set `false` to hide it |
| `DATABASE_URL` | 08 | Postgres connection |
| `AUTH_SECRET` | 02 | Session signing |
| `AI_PROVIDER_API_KEY` | 07 | AI tutor (server only) |
| `SPEECH_PROVIDER_API_KEY` | 07 | Speech recognition and pronunciation (server only) |

## Wisdawn 2.0 additions (19 Dec 2026)

- **3D worlds** use three.js through React Three Fiber, loaded only on their pages (`next/dynamic`, no server render). Models are built in code (no external model files). `lib/quality.ts` picks High, Balanced or Efficient from the device and the learner can change it; each world has a text version and works without WebGL.
- **Space** positions come from JPL's mean Keplerian elements solved with Kepler's equation (`data/space.ts`); asteroids orbit in a vertex shader so thousands cost almost nothing on the CPU.
- **Live classes** stay a WebRTC mesh with Supabase Realtime broadcast for signalling. Board changes travel as small operations (`lib/board/doc.ts` `applyOp`) and joiners get the whole board from the host. Polls are tallied by the host. Recording happens only in the host's browser and everyone sees a notice.
- **Dynamic Island** reads live activities from `lib/live-activity.ts`, which any screen can set and clear.
- **Updates**: Vercel deploys from `main`; `/api/version` reports the live commit and `UpdateNotice` offers a reload. Dependabot opens update pull requests; CI (`.github/workflows/ci.yml`) runs the checks, unit tests and build.
