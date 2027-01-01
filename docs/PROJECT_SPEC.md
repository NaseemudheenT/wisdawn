# Wisdawn: central project specification

The product's decisions and history. **What the code does today is in `docs/CURRENT_STATE.md`**; the dated
"Update" sections below are history, and where one disagrees with CURRENT_STATE.md (for example "Face ID or a passkey
only", superseded by Wisdawn ID + password on 27 Dec 2026), CURRENT_STATE.md is right. Update both at the end of every
phase, together with `FEATURE_CHECKLIST.md`, `DATABASE_SCHEMA.md` and `DEV_LOG.md`.

## Product

- **Name:** Wisdawn (English + the glow of *aura* and *gloria*). Working name; run a formal trademark and domain check before launch.
- **Mission:** An international learning platform: every subject and many languages, taught by doing, from absolute beginners to advanced (English remains the deepest course, Pre-A1 to C2).
- **Audience:** All ages, from children to seniors, students, professionals and founders; content adapts to the learner's age.
- **Benchmark:** Duolingo's functional quality (lessons, missions, streaks, stories, practice). Wisdawn has its own identity, interface, assets and content.
- **Principle:** Enjoyable enough to come back every day, educationally strong enough that learners become genuinely proficient. Proficiency is proven by assessment evidence per skill, never by XP.

## The 12 phases

The execution order follows the master plan: 01 → 11 → 02 → 03 → 04 → 05/06 → 07 → 08/09 → 10/12.

| Order | Phase | Scope | Status |
|---|---|---|---|
| 1 | 01 Product design | Design system, every screen, navigation, journeys, responsive and accessibility specs | **Complete, awaiting your review** |
| 2 | 11 Visual assets | Illustrations, icon set, avatar system, animation specs, sound library, media pipeline | Not started |
| 3 | 02 Functionality | Accounts, persistence, lesson engine, exercise engine, progress, revision, notifications | Not started |
| 4 | 03 Operating logic | Learner lifecycle, progression, mastery engine, adaptive learning, reward rules, edge cases | Not started |
| 5 | 04 Curriculum | Full Pre-A1 to C2 syllabus and lesson content as structured data | Not started (sample content only) |
| 6 | 05 Activities | Every activity type, 14 games, test system, content-driven generation | Not started (9 exercise types already working) |
| 6 | 06 Gamification | XP, streaks, missions, achievements, leagues, economy, social, server validation | Not started (screens only) |
| 7 | 07 AI and speech | AI tutor, speech recognition, pronunciation feedback, conversation simulator, TTS | Not started (screens only) |
| 8 | 08 Backend | Database, APIs, security, offline sync, tests, deployment | Not started |
| 8 | 09 Admin | Real admin control centre and analytics | Not started (screens only) |
| 9 | 10 Quality and launch | Full QA, security, accessibility, performance, release | Not started |
| 9 | 12 Integration | End-to-end verification of the whole product | Not started |

Rule from the plan: complete each phase, inspect it, test it, and only then move on. Never replace unfinished
functionality with decorative mockups. In Phase 01 every screen is real code with sample data, and any action that
isn't connected yet says so on screen instead of pretending.

## Technology decisions

See `ARCHITECTURE.md` for detail.

| Area | Decision | Why |
|---|---|---|
| Web app | Next.js 16 (App Router, Cache Components), React 19, TypeScript | One codebase for UI and server; first-class on Vercel |
| Styling | Tailwind CSS 4 with CSS-variable design tokens | Light and dark themes from one token set |
| Motion and graphics | `motion` for springs and layout morphs; our own WebGL shaders for the sky; three.js for the 3D chess set | Smooth, native-feeling motion; a real sky without video files |
| Fonts | Bricolage Grotesque (display), Atkinson Hyperlegible Next (text), self-hosted via Fontsource | No runtime font requests; legibility for beginners |
| Hosting | Vercel | Requested; zero-config for Next.js |
| Backend | Next.js route handlers and server actions (TypeScript) instead of a separate FastAPI service | One deploy target on Vercel, shared types, less to operate. Revisit if heavy speech processing needs Python workers |
| Database | Supabase (PostgreSQL + Auth) with SQL migrations in `supabase/migrations` and row-level rules (12 Dec 2026) | The simplest good database for Vercel: accounts, email sign-in and the database in one place |
| Sign-in | No sign-in needed to start (10 Dec 2026). On the device: Wisdawn ID and Face ID/passkey. Optional Wisdawn cloud account by email code (12 Dec 2026) with an end-to-end locked progress vault | Lowest barrier, and the same account on every device for those who want it |
| AI and speech | Provider-agnostic interface; keys only on the server | Replaceable providers, graceful fallback to text |
| Mobile | Responsive web + installable PWA first; React Native/Expo shell later if needed | Fastest path to every device |

## Status, 12 Dec 2026

Live in code: English, Chess, French and Spanish (A1 starters) and Coding (Python basics) courses, the 3D chess set, our own real-time WebGL sky (atmosphere, volumetric clouds, river, stars and moon), the holographic Wisdawn Pass, Wisdawn app icons with a magnifying dock, full-body avatars, the Wisdawn Island in the top bar, 102 features in `FEATURE_CHECKLIST.md`, the AI tutor (needs `ANTHROPIC_API_KEY`), the cloud account and owner live numbers (need the Supabase keys). Code is on GitHub at NaseemudheenT/wisdawn; Vercel deploys from there.

## Status, 13 Dec 2026

The owner's original bright design is back with a living background: real cumulus clouds and river (WebGL with CSS fallback), each course's own city and riverside (eight places, chosen automatically by course or in the Control Center View tile), boats, swans, birds, planes, lanterns and December lights. The top panel is a centred Dynamic Island. Home has a learning plan for every course. The app adapts to the learner's age. Supabase (accounts, friends) and Wisdawn AI are built in; the owner still has to run `supabase/RUN_ME.sql` and set `ANTHROPIC_API_KEY` on Vercel.

## Status, 19 Dec 2026

Wisdawn is now a school as well as a language app: nine real-life subjects, Classes (like Google Classroom), live video classes, Reels, and certificates anyone can check (Open Badges 3.0). The plan is `docs/audit/WISDAWN_SCHOOL_AND_UNIVERSITY_PHASES.md` (Phases 13-22). Owner switches: run `supabase/RUN_ME.sql`; set `ANTHROPIC_API_KEY` (AI tutor, AI reels) and `CREDENTIAL_SIGNING_KEY` (signed badges) on Vercel; add the site address to Supabase Auth redirect URLs. Wisdawn certificates are learning records, not accredited degrees.

## Status, 19 Dec 2026 (Wisdawn 2.0)

Everything is a course: languages, chess, coding, money, business, technology, space, oceans, the body, climate, civics and thinking skills. The active course decides Home, Practice, the Dynamic Island and the background, which visits that course's country (Business goes to Dubai and the Arabian desert). New: 3D ocean and Solar System worlds with quality modes, the Wis assistant, Wisdawn Edits for fact reels, a smart board, Zoom-style live classes (shared board, polls, captions, breakout rooms, consented recording), an e-reader with highlights and notes, automatic certificates, a new app icon with an install manifest, an update notice, Dependabot and CI. See `docs/PHASE_LEDGER.md` for the implementation matrix and what still needs the owner's accounts. Owner switches unchanged: `supabase/RUN_ME.sql`, `ANTHROPIC_API_KEY`, optional `CREDENTIAL_SIGNING_KEY`, Supabase redirect URLs, Vercel deployment protection.

## Status, 20 Dec 2026 (visual realism)

The worlds behind Wisdawn are now 3D renders made for Wisdawn instead of drawings, with six light phases from the learner's clock (dawn to night), a choice of world and a quality setting in Settings. Wis is a full-screen voice orb; text chat lives on the Wis AI page. Sources and licences: `docs/ASSET_REGISTER.md`. Audit and ledger: `docs/audit/WISDAWN_VISUAL_AUDIT.md`, `docs/audit/WISDAWN_VISUAL_IMPLEMENTATION.md`. Course places (cities, Dubai, desert) are still illustrations.

Update, 20 December 2026 (evening): the backgrounds are the painted places of each course's country, outdoors, with only space and the ocean as realistic renders and the library keeping its drawn room. Each course has its own accent colour on the Control Center, menu and island. Wis is a plain control in the top bar, the Control Center and the menu, and opens the full-screen animated orb; there is no floating corner orb. The Study Desk (`/desk`) holds homework, assignments and projects with templates, steps, a word goal, a focus timer, handwriting scan, print and Word download.

## What is real in Phase 01, and what is sample (historical)

Real now:
- Every screen, navigation, responsive layouts, light and dark themes, theme persistence.
- The lesson player: teaching screens, 9 exercise types with real answer checking, feedback, explanations, retry of missed questions, completion with XP and accuracy calculated from your actual answers.
- Browser text-to-speech for listening; browser speech recognition for speaking where the browser supports it (with an honest fallback).
- Cinematic start screen and one-page setup; live 3D motion (parallax stars, tilting cards, floating art).
- Screen-state previews (loading, empty, error, locked) on every screen.

Sample or not connected (labelled in the UI):
- Learner data, curriculum beyond the demo lesson, admin figures, leaderboards: all sample data in `src/data/`.
- Nothing is saved to a server. Accounts, persistence and real XP arrive in Phase 02 and 08.
- The AI tutor and conversation partner don't reply yet (Phase 07). The screens say so.
- Invitations, payments and data export show a notice instead of acting.

## Educational integrity rules

- No invented grammar rules or meanings. British and American spelling and pronunciation are both shown where they differ.
- Pronunciation feedback describes what was heard; it is never presented as an objective score of speaking ability.
- Certificates report results on Wisdawn assessments aligned to CEFR. They are not official CEFR certification.
- Qualified English educators must review the curriculum before strong proficiency claims are made (Phase 10).

## Update 20 Dec 2026 (late)
- One visual system: no emoji; icons are lucide line icons in midnight tiles; flags are drawn.
- Membership is called **Wisdawn One** (route /royal kept so old links work).
- The member card is the **Wisdawn account** card.
- Accounts: Face ID or a passkey only, in setup, sign-in and Settings; no email or password anywhere in the interface. The owner list is still verified on the server. (Superseded 27 Dec 2026: Wisdawn ID + password and "Forgot password?" recovery were added; still no email. See CURRENT_STATE.md.)
- Control Center tile for the view behind the app is called **Place**.

## Update 20 Dec 2026 (night, round 2)
- **Campus** is the learner's private space (`/campus`), placed right after Courses: people (end-to-end encrypted chats, groups, calls), meetings, Study Desk, syllabus tracker, planner with reminders, and their school's or university's notices.
- Side menu order: Home, Learn, Courses, Campus, Practice, Reels, Library, Wis AI.
- Setup has no optional steps; the avatar follows the chosen gender; the account card is shown at the end of setup.
- Courses now include Mathematics, Physics, Chemistry, History, Study skills and Public speaking.

## Update 21 Dec 2026 (round 3)
- Ecosystem apps inside Wisdawn: WisMessage, WisMeeting, WisWatch, WisMusic.
- Identity: Wisdawn ID name (letters only) and Wisdawn number (10 digits); the account card is the pass for adding friends.
- Focus modes, Mac-style Settings, pen tray, Campus Notes, timetable import, revision plan, challenge rounds, seven course categories, 20 live courses.


## Environment variables (set in Vercel, never in code)

| Variable | What it turns on |
| --- | --- |
| `GEMINI_API_KEY`, `OPENROUTER_API_KEY`, `GROQ_API_KEY`, `ANTHROPIC_API_KEY` (any one or more; models and routing in `docs/AI_GATEWAY.md`) | Wis conversations, AI tutor, Writing Tools with AI, reading timetable photos, AI reels |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only jobs: password sign-in and recovery, recording Wisdawn One payments, sending closed-app notifications |
| `AI_HOURLY_BUDGET` (optional) | The most AI answers one server instance gives per hour (default 2400), a guard against a flood of requests |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_MONTHLY`, `STRIPE_PRICE_YEARLY`, `STRIPE_PRICE_FAMILY`, `STRIPE_PRICE_TEAMS` | Wisdawn One checkout; webhook URL `/api/one/webhook` |
| `NEXT_PUBLIC_ONE_TRIAL_DAYS` (optional) | Shows a free-trial line on `/one` |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` | Notifications when Wisdawn is closed (make with `node scripts/make-vapid-keys.mjs`) |
| `CREDENTIAL_SIGNING_KEY` (optional) | Signed certificates |
| `CF_TURN_KEY_ID` + `CF_TURN_API_TOKEN`, or `TURN_URLS` + `TURN_USERNAME` + `TURN_CREDENTIAL` (optional) | A TURN relay so WisMeeting and calls connect on strict school, office and mobile networks |

## Languages (21 Dec 2026)

18 languages: English (full path), French and Spanish (four A1 units each), and German, Italian, Portuguese, Arabic, Hindi, Malayalam, Tamil, Japanese, Chinese, Korean, Russian, Turkish, Indonesian, Swahili and Dutch (an A1 starter unit each, from `src/data/world-languages.ts`). Every course uses the same lesson player and appears under Languages in Courses.

## Address (25 Dec 2026)

Live site: https://wisdawn-mu.vercel.app, the only address (the wisdawn.duckdns.org plan of 21 Dec was dropped). `src/lib/site.ts` holds it; `NEXT_PUBLIC_SITE_URL` overrides it.

## AI gateway (27 Dec 2026)

Wis is one assistant over several AI providers: Gemini first, then Groq, OpenRouter and Anthropic, whichever have keys,
with sequential fallback before the first word only. Gemini is used for adults only (Google's terms exclude under-18
use); free-tier providers never receive personal context. Architecture, variables, privacy rules, tests and limits:
`docs/AI_GATEWAY.md`.

## Razorpay (27 Dec 2026)

Wisdawn One can be paid with Razorpay (UPI, cards, netbanking, wallets) next to Stripe, which is unchanged. The server
makes an order at the owner's price, Razorpay's checkout takes the payment, and the membership turns on only after the
signature checks out and Razorpay confirms the captured payment (browser confirmation and webhook, idempotent).
Variables: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `RAZORPAY_AMOUNT_MONTHLY` / `_YEARLY` /
`_FAMILY` / `_TEAMS` (paise), and `SUPABASE_SERVICE_ROLE_KEY`. Webhook URL: `/api/one/razorpay/webhook`.

## Opening film, Wis setup, Wis Films and sign-in (27 Dec 2026, night)

The first page is a 33-second space film drawn live (three.js) with a recorded narrator and orchestral score; it hands
over to the start screen (living royal logo, name, Start) and then to setup by itself. Setup begins by meeting Wis, who
flies beside every step and can set up by voice (answers understood on the device). WisWatch releases a new Wis Film
on the 1st of every month, drawn by the same engine from a script in `src/lib/wis-films.ts`; soundtracks are recorded by
`scripts/wis-films/make.py` and, from December 2027, by a monthly GitHub workflow. Signing in on any device brings the
account's profile and progress first, then Home; after setup Wisdawn opens freely on the device (lock on request).
Current inventory: `docs/CURRENT_STATE.md`.

## 1 Jan 2027: production reconciliation and voice/menu hardening

A focused repair phase restored the missing authenticated Data API table grants while keeping RLS enabled, and reconciled the weekly league table and its two RPCs. The migration is supabase/migrations/20270101090000_production_reconciliation.sql. These changes were verified against the live database: the league RPCs exist and authenticated SELECT grants are present for vaults, profiles, announcements, classes and class_members. No anonymous vault SELECT grant was added.

Wis voice recognition now requests microphone permission through Wisdawn's permission sheet, avoids opening a second microphone stream for the orb visualiser, displays the learner's recognized words during and after recognition, and reports microphone/service/language errors. Wis chat, tutor dictation and scenario dictation now expose live/final transcript text and actionable error states. Browser speech playback now releases the conversation flow when an utterance fails, rather than leaving the voice interaction stuck. The More panel removes destinations already present in the primary sidebar and presents secondary destinations in a more readable grouped layout. The Speak pronunciation shortcut now points to /pronunciation.

This phase is source- and database-verified, not yet a full public launch sign-off. Browser/device speech tests, end-to-end learner journeys, and all feature acceptance checks remain required. Native browser speech recognition support and availability vary by browser, operating system, locale, network and microphone permission; unsupported environments must retain a working text fallback.
