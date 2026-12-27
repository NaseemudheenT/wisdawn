# Wisdawn: current state (the one inventory)

Updated 27 Dec 2026. This file is the single, current description of what the code does. The other documents keep
their dated history; where any of them disagrees with this file, this file is right. Update it whenever something
below changes.

## The product

An international learning platform for tablets and computers, for all ages: courses (languages, sciences,
money, business, technology, thinking skills and more), lessons that teach by doing, practice, books, reels, live
classes, Campus (study chats, groups, meetings), WisTalk (messages and calls with real users), certificates, and Wis,
the built-in AI assistant. Live address: https://wisdawn-mu.vercel.app (Vercel deploys `main`).

## Accounts and sign-in (no email anywhere)

| What | How it works | Where |
| --- | --- | --- |
| Wisdawn ID | Made by the server from the person's name (letters only, never editable), unique across all accounts; a digits-only Wisdawn number too | `supabase/LATEST_UPDATE.sql` `assign_wisdawn_id`, `src/lib/accounts.ts` |
| Face ID (Wisdawn Face) and passkeys | WebAuthn passkeys; the camera face check runs on the device | `src/lib/accounts.ts`, `src/components/account/camera-face.tsx` |
| Wisdawn ID + password | Supabase keeps the password under a private, never-shown login name; the server sets it, reserving the ID in the cloud first if needed, with a plain-words reason for every refusal | `src/app/api/password`, `src/lib/server/wisdawn-id.ts`, `src/lib/password-login.ts` |
| Getting back in (only after "Forgot password?") | One-time code or QR from a signed-in device, a recovery code, or a code made by the owner; then a new password | `src/app/api/account/*`, `src/components/account/recovery.tsx` |
| Owner | The reserved ID wisdawn.founder; owner rights are checked on the server every time (`is_app_owner` / `is_wisdawn_owner`), never from a client flag | `src/lib/server/owner.ts`, `src/lib/cloud.ts` |

## Wis and AI

One server-side gateway (`src/lib/server/ai`, details in `docs/AI_GATEWAY.md`): Gemini first, then Groq, OpenRouter
and Anthropic, whichever have keys, with fallback before the first word, retries, timeouts and cancellation. Live on
27 Dec 2026 with the owner's Gemini and OpenRouter keys (verified on `/status`). Gemini is used for adults only;
free tiers never receive personal context.

Abuse protection on every AI route (`src/lib/server/rate-limit.ts` `guardAI`): calls only from Wisdawn's own pages,
request-size limits checked before the body is read, per-visitor limits per minute and per day, an hourly safety
budget per server instance (`AI_HOURLY_BUDGET`, default 2400), output caps (`maxTokens`) and timeouts. Refusals are
counted, without addresses, in the owner console's AI panel. Limits are kept in each server instance's memory (best
effort); a shared store (a database table or Vercel KV) would make them exact across instances.

## Payments (Wisdawn One)

| Provider | State |
| --- | --- |
| Stripe | Checkout and webhook (`/api/one/webhook`): signature checked; every database write checked, so a failed write answers 500 and Stripe retries; upserts make repeated events harmless; out-of-order subscription events are recorded; malformed events refused. Tests: `tests/unit/stripe-webhook.test.ts` |
| Razorpay | Built (orders, checkout, signature and amount checks, webhook, idempotent receipts); live once the owner adds the Razorpay keys and prices on Vercel |

## The opening film (landing page)

About 33 seconds, drawn live in the browser (three.js and canvas) up to 4K: a ray-traced black hole with NASA's star
map lensed round it, Mercury to Pluto in slow documentary shots on 4K/2K planet maps (Solar System Scope, CC BY 4.0,
credited on the Terms page; NASA), a sunrise over Earth and a slow-motion big bang. It opens on "Tap to begin"; the tap
brings a short animated "Put on your headphones" moment (headphones drawn in light, sound rings, words out of a blur),
then the film. As the big bang fades, the start screen comes in on a soft dark navy background: the logo builds
itself and stays alive (a gold light circles the W), then the name, "Learn anything. Live it." and Start. If nobody
presses Start, Wisdawn carries on by itself 3.6 s after the logo is complete (the same night-to-day transformation),
on to setup or sign-in. Seven story lines and "Welcome to Wisdawn" are spoken by a soft narrator (Kokoro-82M,
Apache 2.0, voice af_heart) over an original orchestral score (FluidSynth, MuseScore General soundfont, MIT), made by
`scripts/intro-score/compose.py`; `scripts/intro-score/bake.py` mixes in the film's sound effects in a real browser
and writes the finished `public/audio/intro-film.m4a`, so the film only downloads and decodes it (the browser mixes
a synthesized score and reads the lines itself only if that file can't load). The film starts as soon as the star
map, Mercury and the sound are ready (later maps load while it plays; at most 7 s); sound unlocks on any tap, click
or key. Far moons drift slowly with the camera. Once the space film has faded out, or after Start, it releases the
graphics card. Files: `src/components/intro/*`. (The electric orb and a floor-breaking finale were tried on
27 Dec 2026 and removed at the owner's request.)

## Wis Films (WisWatch)

A new short space film on the 1st of every month (UTC), released automatically by date, at the top of WisWatch
(`src/components/films/films-shelf.tsx`). Each film is drawn live by the opening film's engine (`cosmos.ts`, which now
takes a film plan: shots, ending, and a seed that gives every shot its own camera angle), so it has the same look.
Twelve original stories are written in `src/lib/wis-films.ts` (facts kept simple and checked against NASA's planet
pages); the first came out in December 2026, and each later year retells them with new angles. Each film's score and
narration are recorded by `scripts/wis-films/make.py` into `public/audio/films/<id>.m4a` (December 2026 to November
2027 are recorded); `.github/workflows/wis-films.yml` records next month's on the 20th and commits it (needs
"Read and write permissions" for workflows if the repository restricts the token). Without a recording, the player
reads the lines with the device's voice over a soft pad. The player opens on a title card with Play and ends on the
next film's title and date.

## Setup

Setup is the step-by-step pages (name with the permanent Wisdawn ID shown as it is typed, birthday, country and
language, school, interests, courses, level, avatar, account). The "Setup with Wis" voice guide was removed on
27 Dec 2026 at the owner's request ("no need of Wis while setup, like the old setup pages"). On laptops and tablets
with a camera, the account step offers Wisdawn Face first. File: `src/components/setup/welcome-flow.tsx`.

## Friends and the owner's view of the world

Profiles are read and written through the server (`/api/me/profile`, `/api/friends`, `/api/friends/suggest`), so the
browser no longer needs table rights on `profiles` (this removed "permission denied for table profiles"). "People you
might know" lists only real, recently active, discoverable people in the same age circle (teens with teens, adults with
adults; children get no suggestions), same country first; placeholder and test-looking IDs are left out
(`src/lib/server/people.ts`). While someone uses Wisdawn signed in, the app says so every few minutes
(`/api/presence`): last visit, country (city for adults only, from Vercel's network headers, never GPS) and device,
kept in the account's `app_metadata`. The owner console lists every real account with where and when they were last on
Wisdawn, who is on now, and swipe-left to delete an account or a feedback message (with a confirmation); unfinished
anonymous sign-ups older than a week can be cleared in one go. Every owner route checks `is_app_owner` on the server.

## Chat and WisTalk

Replies (swipe a message right, or Reply), six reactions drawn as icons (press and hold, or React), copy, date
dividers and grouped bubbles. Replies and reactions travel inside the locked message, so the server sees none of them.

## Time-lapse

The time-lapse runs the day through slowly (about 2.6 s a step, longer at night): the sky, the sun's glow on the water
in the evening and the night colours blend over two to three seconds instead of switching, and the page only turns
dark once evening arrives.

## Signing in

After the one setup, Wisdawn opens straight away on that device (no Face ID or passkey each time); the lock screen
appears only after the learner chooses "Lock now". On another device, people sign in with Face ID or a passkey, a
Wisdawn ID and password, or a sign-in code; the account's profile and progress come down first and they go straight
to Home (`src/lib/enter-cloud.ts`, `restoreAfterSignIn()` in `src/lib/cloud.ts`). Wisdawn Face (camera) recognises
a face in about a second after its models have loaded once; its face numbers never leave the device.

## Brand

A platinum ribbon W (falling strokes white, rising strokes soft periwinkle, indigo depth, soft shadow) on a deep royal
tile, a richer version of the Start button's violet-to-blue (#4b25d9, #2f2bb4, #173aa6). Where the logo is alive (the
in-app emblem from 36 px and the start screen) a small gold light circles the W all the time, behind it at the top
and in front at the bottom, its orbit slowly tilting so it roams; static icons carry no light. One generator draws
it all: `scripts/brand/make-logo.py` writes the app icon, PWA, maskable and Apple icons, favicon, the emblem artwork
in `src/components/art/brand.tsx` and the glass logo's mark (`src/components/brand/glass-logo.tsx`); the film's
living logo (`grand-intro.tsx`) uses the same colours. (Earlier versions on 27 Dec 2026, all withdrawn: the light
sky-blue tile with blue strokes, a redrawn folded ribbon, a white W with a gold sun, the Start-button tile.)

## Cloud and database

Supabase (Postgres, Auth, Storage, Realtime) with row-level security on every table (`docs/DATABASE_SCHEMA.md`).
Browsers reach it through Wisdawn's `/sb/*` proxy (Supabase is blocked in India). Server-only key:
`SUPABASE_SERVICE_ROLE_KEY`. `supabase/RUN_ME.sql` was run on 25 Dec 2026; `supabase/LATEST_UPDATE.sql` holds the
later changes.

## Environment variables (Vercel, never in code)

Listed with what each turns on in `docs/PROJECT_SPEC.md` ("Environment variables"), plus `AI_HOURLY_BUDGET`
(optional) and the Razorpay variables in its "Razorpay" section.

## How it is checked

`npm run check` (types, lint, tokens, contrast, content), `npm test` (Vitest unit tests), `npm run build`, Playwright
journeys (`npx playwright test`), `npm run smoke` (every page returns 200), and `/status` on the live site (cloud,
password sign-in, Wis AI with an hourly real test answer).

## Not finished, and why

- Razorpay live payments: the owner's Razorpay account, KYC, keys and prices.
- Long-term Wis memory beyond a conversation: a paid Gemini tier (`GEMINI_BILLING=paid`) or another provider that
  doesn't train on requests.
- WisTalk realtime in India may need a custom domain or relay for Supabase Realtime.
- Live classes over 6 people need a media server (SFU); strict networks need a TURN relay.
- Certificates are learning records, not accredited degrees.
