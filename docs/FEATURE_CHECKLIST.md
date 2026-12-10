# Feature checklist

Status: ✅ implemented and tested · 🎨 screen designed and built, not connected to real data · ⏳ not started.
"Tested" in Phase 01 means: production build passes, every route loads without errors in Chrome, and the lesson flow
is played end to end by an automated browser script.

## Phase 01: design (this phase)
| Feature | Status |
|---|---|
| Design tokens, light and dark (dark default) themes, theme switch without flash | ✅ |
| Component library (buttons, fields, selection, overlays, states, progress, badges, avatars, icon tiles) | ✅ |
| Logo, wordmark, app icon, original illustrations | ✅ |
| 83 screens across sections A–K with loading/empty/error/locked previews | ✅ |
| Responsive layouts (phone, tablet, desktop) | ✅ |
| Navigation map, user journeys, responsive spec, accessibility checklist, screen inventory | ✅ |

## Learning engine (Phases 02–05)
| Feature | Status |
|---|---|
| Lesson player: teaching, 9 exercise types, answer checking, feedback, explanations, retry, completion | ✅ (client-side) |
| Listening via browser text-to-speech; speaking via browser speech recognition with fallback | ✅ (browser APIs) |
| Content model (levels, units, chapters, lessons, exercises) | ✅ (types + sample data) |
| Persisting progress, XP, streaks | ⏳ Phase 02/08 |
| Accounts: sign up, log in, verification, recovery, social sign-in | 🎨 (validation works; no backend) |
| Placement test (adaptive) | 🎨 (3-question working sample) |
| Mastery engine, adaptive recommendations | ⏳ Phase 03 |
| Full Pre-A1 to C2 curriculum content | ⏳ Phase 04 (Pre-A1 map + 1 full lesson + sample content) |
| Remaining activity types, 14 games, test generator | ⏳ Phase 05 |

## Practice, library, speaking
| Feature | Status |
|---|---|
| Practice hub, 9 labs | 🎨 |
| Stories with reader, glossary, audio, questions | ✅ for "Ben's first day"; others 🎨 |
| Dictionary, flashcards (rating flow), notebook (notes add/delete), mistakes, grammar topic | 🎨 with working interactions |
| AI tutor and conversation simulator | 🎨 (clearly marked not connected; Phase 07) |

## Gamification and account
| Feature | Status |
|---|---|
| Missions (daily/weekly/monthly), achievements, leaderboard with podium, rewards shop, friends, certificates | 🎨 |
| Progress analytics, profile, history, notifications inbox | 🎨 |
| Settings, notification settings, privacy (recording deletion dialog), subscription | 🎨 |
| Server-side reward rules, anti-cheat | ⏳ Phase 06 |

## Platform
| Feature | Status |
|---|---|
| Admin dashboard, curriculum, lessons, assessments, content, learners, analytics, reports | 🎨 (sample figures, labelled) |
| Database, APIs, security, offline sync | ⏳ Phase 08 |
| GitHub repository and Vercel deployment | ⏳ waiting for push access to foundernaseem/app |
| QA, accessibility audit, launch | ⏳ Phase 10/12 |
