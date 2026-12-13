# Wisdawn: phases to a finished product

Written 13 December 2026, from the four product prompts and the owner's own list. Each phase ends with
`npm run check`, a production build, a crawl of every page and a merge to `main` (no force pushes), so the
live app moves forward one finished phase at a time.

Status words are honest: **Done** (built and tested), **Partly** (works, with a named gap), **Blocked**
(needs something only the owner can give), **Next** (not started yet).

## Where the app stands today (Phase 0 audit)

| Area | Status | Notes |
|---|---|---|
| Pages | Done | 339 addresses crawl with no errors (82 page files, many with many lessons). |
| English course | Partly | Pre-A1 and A1 fully taught (141 lessons). A2 to C2 have a full outline (235 lessons) but no lesson content yet. |
| French, Spanish | Partly | A1 starter: about 20 lessons each. |
| Coding | Partly | Python basics: about 20 lessons. |
| Chess | Partly | 14 lessons, play against the computer, puzzles. Needs the chess.com-style redesign. |
| Teaching | Done for the engine | Mastery per skill, FSRS memory, mistake types, hint ladder, re-teaching, nine Guide modes. |
| Age adaptation | Partly | Five age groups adapt words and characters. The prompts ask for seven age bands. |
| Interface languages | Partly | Registry; main screens in six languages; lessons still English. |
| Sound | Done | Buttons are silent; learning speech has one controller (Phase 1). |
| Sign-in | Done | Face ID, passkey and new account only; email sign-in moved to Settings. |
| Permissions | Done | Wisdawn explains notifications and the microphone before the browser asks. |
| AI tutor | Blocked | `ANTHROPIC_API_KEY` is not set on Vercel, so the tutor uses its offline answers. |
| Cloud accounts | Blocked | `supabase/RUN_ME.sql` must be run once in Supabase, and the Vercel address added to Auth redirect URLs. |
| Public access | Blocked | Vercel deployment protection is on, so visitors see a Vercel sign-in. |
| Live classrooms, payments | Blocked | Need LiveKit, Razorpay or Stripe accounts. |

## The phases

### Phase 1: Foundations (sound, sky, sign-in, setup)
1. Every button, menu, tab, card and page change silent. **Done**
2. One controller for learning speech: no overlap; Pause, Resume, Replay and Stop in a floating player; long texts read in sentences; a clear message when a voice is missing; speech stops when you leave the page. **Done**
3. Remove the planes and the birds; keep the clouds exactly as they are. **Done**
4. Login page with only three choices: Face ID, passkey, create an account. After that, setup (or Home for a returning learner). **Done**
5. Setup: gender optional; choose your course the Duolingo way (only that course appears); choose the app's language. **Done**
6. Clear permission screens: notifications, microphone (speaking practice), camera (Face ID), each explained before the browser asks. **Done** (Face ID uses the device's own sensor; Wisdawn never opens the camera)

### Phase 2: The operating system (shell)
1. Control Center on the side of every page except Home, with the Dynamic Island inside it; on Home the island stays in the top bar. **Done**
2. Control Center sky tile back to Wisdawn's own animated sky (not the Apple-style weather card). **Done**
3. View tile shows only the current place; tapping it opens a Place Explorer: every place for the course, with its story, as an adventure. **Done**
4. One card style everywhere, taken from the setup page cards (same corners, border, lift and press animation). **Done**
5. Menu panel with a smooth slide, staggered items and a moving highlight. **Done**
6. Home made calm: a clear "continue" card, today's plan, and the rest behind tabs instead of everything at once. **Done**

### Phase 3: The living background
1. Real water around the boats: bow wave, V-shaped wake, ripples and light glints that follow each boat. **Done**
2. More detail on buildings: windows that light up at dusk, chimneys, flags, small moving life. **Next**

### Phase 4: The library
1. The "+" button opens the phone or laptop file picker that accepts only book files (EPUB, PDF, TXT).
2. Anything that is not a book is refused with a clear message.
3. An uploaded book joins the library at once, with a cover and colours made to match Wisdawn, and opens with a page-turn animation. **Done** (items 1 and 2 too)

### Phase 5: The learning brain
1. A skill model: every skill has a state (not started, learning, developing, nearly mastered, mastered, needs revision) built from evidence, kept separate from XP.
2. Mistake types: each wrong answer is classed (spelling, grammar form, word choice, listening, meaning, careless) so the next practice targets it.
3. Spaced repetition on the FSRS idea: each item has a due date that grows when you remember and shrinks when you forget.
4. Adaptive difficulty: the next question gets easier or harder from your last answers, inside each lesson.
5. A short placement check that decides where each learner starts. **Partly** (items 1 to 4 **Done**; the placement test exists for English)

### Phase 6: Teaching like a great teacher
1. Teach first, then test: every new idea starts with a small explanation and an example before any question.
2. Hints in four steps (a nudge, a rule, a worked example, the answer with the reason), then one check question.
3. The Wisdawn Guide in modes: Teacher, Conversation partner, Examiner, Coach, Storyteller, Interviewer, Debate partner, Revision partner, Problem-solving mentor.
4. Role-play: real situations (café, interview, doctor, travel) with feedback on each turn. **Partly** (items 1 to 3 **Done**; role-play runs in the Guide's Interviewer and Conversation modes once the AI key is set)
5. Teaching adapts to age and to ability separately.

### Phase 7: Courses and languages
1. A course registry the Duolingo way: pick what to learn and the language it is taught in; only chosen courses show.
2. English A2 written in full, then B1, B2, C1, C2 (235 lessons, written in stages).
3. French and Spanish beyond A1; Python beyond basics.
4. New subjects as courses: maths, science, computer science, with the same lesson engine.

### Phase 8: The app in many languages
1. A language registry (interface, course, explanation, spoken language kept separate).
2. Core screens translated, starting with Hindi, Arabic, Spanish, French, Malayalam, Tamil.
3. Right-to-left layout for Arabic and Urdu. A language is only listed once its screens are translated. **Partly** (menus, sign-in, Home tabs and lesson buttons in Hindi, Malayalam, Tamil, Arabic, Spanish, French)

### Phase 9: Chess like chess.com
1. Board, pieces, move animation, sounds, move list, clocks, evaluation bar, review with best moves.

### Phase 10: Characters and the finished-product feel
1. Human-style guide characters.
2. House adverts for Wisdawn Royal (our own, no third-party ad network until the owner chooses one).
3. Avatar and Pass scan code polish.

### Phase 11: Teachers, families and schools
1. Rewards checked on the server so XP cannot be faked.
2. Teacher classes, guardian view, institution dashboard.
3. Live classrooms (**blocked** until a LiveKit account) and payments (**blocked** until Razorpay or Stripe).

### Phase 12: Quality and launch
1. Accessibility to WCAG 2.2 AA; keyboard and screen-reader passes.
2. Browser tests for the main journeys.
3. Security review (owner checks on the server, no secrets in the browser).
4. Final merge to `main`, deployed on Vercel. The owner's four switches (API key, deployment protection, `RUN_ME.sql`, redirect URLs) make it fully live.

## Rules kept in every phase
- No feature is removed without the owner knowing; anything replaced is listed in the report.
- No secret keys in the app, no passwords or tokens typed by Claude, no force pushes.
- The founder: Wisdawn was founded by Naseemudheen (NN).
