# Wisdawn as a smart school and university: the phases

Written 19 December 2026 from the owner's order: Wisdawn becomes an all-round modern school and university
(not only languages), with practical teaching, live classes, every country's main languages, reels, up-to-date
knowledge, and credentials people can trust. It continues the earlier roadmap
(`WISDAWN_IMPLEMENTATION_ROADMAP.md`), whose open phases are folded in below.

Statuses: **Done**, **Partly**, **Blocked** (needs something only the owner can give), **Next**.

## The honest line on certificates and degrees
- A degree that every country accepts needs government recognition. In India, online degrees can only be
  given by universities the UGC has entitled (113 for 2025-26, chosen by NAAC or NIRF standing), and they may
  not run them through franchise arrangements. Wisdawn cannot print "degree" on its own certificates.
- What Wisdawn can do now, and what the world does accept as evidence: **verifiable certificates** in the
  open Open Badges 3.0 format (the 1EdTech standard built on W3C Verifiable Credentials), each with a public
  check page, the skills and evidence behind it, and a transcript of everything learnt. Language
  certificates are mapped to the CEFR levels used worldwide.
- The road to degrees: preparation for recognised exams (IELTS, Cambridge, TOEFL, DELF, DELE), and later a
  partnership with a UGC-entitled university or an accreditation application. That is the owner's business
  step; Wisdawn's records are built so they can carry over.

## Phase 13: The look that moves with you (design core)
Status: **Done.** Island centred on every screen size (checked at 320, 390, 768, 1024, 1440 px); worlds for classroom, library, space, ocean, lab, business, Earth and studio, with their own menu, button and island colours; day/evening/night and language/place transitions.
1. The Dynamic Island exactly at the top centre of the screen on every device, lighter and faster (GPU-only
   animation, no layout jumps).
2. Each part of the app has its own world: the background, the accent colours of the menu, the cards and the
   island change with a transition when you move between parts (classroom, library, space, ocean, business
   floor, language cities).
3. A transition when the sky moves between morning, afternoon, evening and night.
4. A transition when the app's language changes, and the background travels to that language's country.
5. A calmer menu: School, Discover and Me groups; rarely used tools inside Tools. Nothing deleted without a list.

## Phase 14: Every country's main languages
Status: **Partly.** 31 languages chosen in Settings, with menus in all of them; sign-in, Home tabs, lesson buttons and the Control Center in seven. Long pages and lessons are still English.
1. The app's main screens in the main language of each major country (about 30 languages), right to left
   where needed. A language is only listed when its screens are translated.
2. Wisdawn's language follows the device the first time.

## Phase 15: The school of real life (subjects)
Status: **Done (first units).** Nine subjects, one unit each (2-3 lessons, labs, a project); next units are listed in each subject as coming.
1. A subject system on the same lesson engine: each subject has units built around doing, not only tests.
2. First subjects: Money and finance, Business, Space, Oceans, Human body and health, Climate and earth,
   Technology and AI, Civics and law, Thinking and science.
3. Practical labs inside lessons: a budget and compound-interest simulator, a small-business planner, an
   orbit and planet-weight lab, an ocean-depth dive, a body-systems explorer, a carbon-footprint calculator.
4. Real projects instead of homework: each unit ends with something you make (a budget, a pitch, a
   mission plan), checked by a rubric.

## Phase 16: Always up to date
Status: **Done; untested live.** NASA, Spaceflight News, Wikipedia and arXiv are wired in; the test computer can't reach them, so the screen's "couldn't load" message is what was seen here.
1. Live knowledge in each subject from open sources: NASA's picture of the day, spaceflight news,
   Wikipedia's featured article and "on this day", new research from arXiv.
2. A "What's new this week" card in each subject. Every item links to its source.

## Phase 17: Classroom (like Google Classroom)
Status: **Done; needs RUN_ME.sql.** Classes, join codes, stream, materials, projects with due dates, hand-in, marking, guardians, teacher certificates. Rules tested on PostgreSQL 16.
1. Teachers make classes with join codes; students join.
2. A class stream, materials, projects with due dates, rubric marking and feedback, a grade book.
3. Guardians can see their child's progress (read-only).
4. Needs one SQL file run in Supabase (the owner's step) so classes work across devices.

## Phase 18: Live classes (like Zoom)
Status: **Done.** Video, voice, screen sharing, whiteboard, chat, raised hands, waiting room, host mute and remove; tested with two browsers. Up to 6 people; no relay server, so some strict networks can't connect; no recording.
1. Video and voice lessons in the browser: camera, microphone, screen share, hand raise, chat,
   a shared whiteboard, the teacher muting and removing.
2. Small classes (up to about 6 people) connect directly between browsers, using Supabase to find each
   other. **Blocked** for big classes and recordings until a video service (LiveKit or similar) is added.

## Phase 19: Reels
Status: **Done; uploads need RUN_ME.sql; AI reels need the AI key.** 25 narrated explainer reels, record/upload with review, reports, children's reels kept to their class.
1. A vertical feed of short lessons: Wisdawn's own animated explainer reels (narrated by the read-aloud
   voice) for every subject, made from real content.
2. Teachers and learners can record or upload their own reels. Safety first: a new reel is seen only by the
   maker and their class until a teacher or the owner approves it; anyone can report a reel.
3. AI teachers: the Guide makes a reel script on any topic (needs the AI key on Vercel).

## Phase 20: Credentials people can check
Status: **Done; signed badges need CREDENTIAL_SIGNING_KEY.** Check pages, teacher-issued certificates, Open Badges 3.0 VC-JWT with did:web, badge-file check, transcript.
1. Certificates as Open Badges 3.0 credentials with a public check page and a downloadable JSON file.
2. A transcript (every course, subject, skill and project) and a shareable skills profile.

## Phase 21: Earlier open work
Status: **Next.** Not started in this round.
1. English A2 to C2 lessons written in full; French, Spanish and Python beyond the basics.
2. Chess like chess.com; human-style guide characters; Wisdawn's own house adverts.
3. Server-checked rewards; institution dashboard; payments (**blocked** until Razorpay or Stripe).

## Phase 22: Quality and launch
Status: **Partly.** Automated WCAG 2.2 AA check (axe) passes on every new page, crawl of 379 pages with 0 problems, browser tests of the new journeys; merged and pushed. The owner's switches are still needed.
1. Accessibility (WCAG 2.2 AA), browser tests for the main journeys, security review.
2. Merge to `main` and deploy. The owner's switches: AI key, deployment protection, `RUN_ME.sql`,
   redirect addresses.
