# Wisdawn 2.0: phase ledger

What was asked for, what is built, how it was checked, and what still needs something only the owner can provide.
The tables below are dated history (from 19 Dec 2026). **Today's state and today's owner dependencies are in
`docs/CURRENT_STATE.md`**: since then Wis moved to a multi-provider gateway (Gemini, Groq, OpenRouter, Anthropic; live
with the owner's Gemini and OpenRouter keys), sign-in gained Wisdawn ID + password with recovery (still no email), and
Razorpay was added next to Stripe.

## Implementation matrix

| Area | Built | Where | Checked |
|---|---|---|---|
| Courses only | Subjects became courses; `/subjects` redirects to `/courses`; the course decides Home, Practice, Island, background | `lib/courses.ts`, `courses/courses-hall.tsx`, `lib/active-course.ts` | Browser: switching to Space moves Home, Practice and the world |
| Country places | Backgrounds visit the course country day by day; Business: Dubai, Arabian desert, New York | `art/world.tsx`, `art/world-places.tsx`, `placeForDay` | Renders at evening, night and day |
| Arabian desert, glass Dubai | Dunes, caravan, camp lanterns, grand mosque, eight-pointed-star gateway; tower reflections | `Arabia`, `Dubai` in `world-places.tsx` | Renders |
| Quality modes | High, Balanced, Efficient from the device, changeable | `lib/quality.ts` | Software graphics picks Efficient |
| Ocean world | 3D dive to 10,935 m, 12 sourced animals, readouts, text version | `worlds/ocean/*`, `data/ocean.ts` | Screenshots in every zone, 0 errors |
| Space world | Planets for the date shown (JPL elements), time controls, asteroid belt, Earth's Moon, distances and light time, text version | `worlds/space/*`, `data/space.ts` | Unit tests against known oppositions and perihelion; screenshots |
| Dynamic Island | Live activities and the course's next step | `lib/live-activity.ts`, `lib/course-next.ts`, `shell/dynamic-island.tsx` | Lesson, ocean, space, live class |
| Wis | Called by Alt+W, the menu, or opt-in "Hey Wis"; voice and text; commands and answers | `lib/wis-intents.ts`, `wis/*` | Unit tests; browser commands |
| Reels | Wisdawn Edits (no camera) to WebM; Real videos from NASA | `reels/edits.tsx`, `/api/nasa-videos` | A 2.2 MB WebM made in the browser |
| Certificates | Given automatically; in the profile; signed Open Badges when the key is set | `account/auto-credentials.tsx` | Earlier phase tests |
| Owner console | Only shown to the owner after a server check | `lib/cloud.ts` `useIsOwner` | Hidden for learners |
| Smart board | Pen pressure, palm rejection, shapes, text, notes, graphs, pages, undo, export | `lib/board/*`, `board/smart-board.tsx`, `/board` | Unit tests; browser test of every tool |
| Live classes | Shared board with permission, reactions, polls, captions, notes, attendance CSV, consented recording, lock, breakout rooms, permissions | `lib/live-room.ts`, `live/live-class.tsx` | Two-person and locked-out third-person test |
| Reader | Highlights, notes, bookmarks, search, sepia and night, time left, swipe, export | `library/book-reader.tsx`, `lib/reader-notes.ts` | Unit tests; browser test |
| App icon | New dawn icon, install manifest, maskable and Apple icons | `art/brand.tsx`, `scripts/make-icons.mts`, `app/manifest.ts` | Rendered at 1024 and 64 px |
| Updates | Update notice when a new version is live; Dependabot; CI | `/api/version`, `shell/update-notice.tsx`, `.github/*` | Type-checked; CI runs on GitHub |
| Accessibility | axe WCAG 2 A/AA on the new pages, light and dark | n/a | 0 violations |

## External dependency register

| Needs | Why | Who | Without it |
|---|---|---|---|
| Run `supabase/RUN_ME.sql` | Accounts, classes, reels, credentials, owner check | Owner, in Supabase | Device-only mode; cloud features say they are not connected |
| `ANTHROPIC_API_KEY` on Vercel | Wisdawn AI, Wis answers, AI reels | Owner | Wis falls back to an encyclopedia summary with its source |
| `CREDENTIAL_SIGNING_KEY` on Vercel (optional) | Signed Open Badges | Owner (`node scripts/make-signing-key.mjs`) | Records are still checkable on the verify page |
| Supabase Auth redirect URL | Email sign-in on the live site | Owner | Email links fail |
| Vercel deployment protection off for the public site | Learners can open it | Owner | Visitors see a Vercel sign-in |
| A payment provider account (Stripe, Razorpay, app stores), then `NEXT_PUBLIC_ROYAL_MONTHLY_URL`, `_YEARLY_URL`, `_FAMILY_URL` (and optional `_PRICE`) on Vercel | Selling Royal (Premium) | Owner | The Royal page shows the plans with "Opening soon" and takes no money; Royal perks are not locked yet |
| A TURN relay service | Live classes on strict networks | Owner | Most home networks connect directly; some school or office networks will not |
| A media server (SFU) | Live classes over 6 people | Owner | Up to 6 people per room |
| GitHub `workflows` permission for the app | Pushing CI changes | Owner | Add `.github/workflows/ci.yml` by hand |

## Honest limits

- The 3D worlds are drawn in code in the browser. They are detailed and lit, but they are not film renders; on phones and older computers Efficient mode keeps them smooth.
- Frame rates were measured only with software graphics in the test machine (about 10 fps for space on Balanced); real graphics chips are many times faster.
- "Hey Wis" uses the browser's speech recognition; in Chrome the audio is processed by Google. It is off until the learner turns it on.
- Wisdawn certificates are learning records, not accredited degrees.

## 20 Dec 2026: visual realism overhaul

| Area | Built | Where | Checked |
|---|---|---|---|
| Rendered worlds | Blender Cycles renders of home, classroom, library, lab, studio, space, Earth, reef, forest, business district; day, night, golden hour | `scripts/worlds/`, `public/worlds/` | Each plate looked at before publishing |
| Environment engine | Registry, light phases, cross-fade, parallax, particles, quality, data saver, reduced motion | `lib/environments.ts`, `environment/environment-stage.tsx`, `lib/light-phase.ts` | Playwright: 9 worlds × 7 widths × day and night |
| Settings | Light in the worlds, World behind Wisdawn, Visual quality | `account/settings-ios.tsx` | Light change without reload test |
| Wis | Full-screen voice orb; chat on Wis AI page | `wis/*` | Browser: Alt + W, Esc, error messages |
| 3D worlds | NASA planet maps; reef sea fans | `worlds/space/space-scene.tsx`, `worlds/ocean/ocean-scene.tsx` | Screenshots, no-WebGL test |

Owner dependencies: none new. Poly Haven and ambientCG files (CC0) can be added later by downloading them into `worlds-src/` and pointing the scene scripts at them; the machine used for this round could not reach those sites.

