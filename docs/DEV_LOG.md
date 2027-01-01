# Development log

## 2026-12-10: Phase 01 (design), then redesign to the reference image

- Chose the name **Proverba** after checking existing language apps (Lexora, Fluentera, Eloqa and others are taken). Renamed to **Englora** at the product owner's request the same evening (Voxora, Lumora, Linguara are taken; Vocara is too close to Vocera).
- Scaffolded Next.js 16.5 (App Router, Cache Components, Partial Prefetching), React 19, TypeScript, Tailwind 4.
- Built tokens, 25+ components, app shell, 83 screens across sections A–K, admin console and a living design system at `/design`.
- Built a working lesson player: teaching screens, 9 exercise types, feedback, explanations, retry, completion with XP and accuracy from real answers.
- Wrote docs: project spec, architecture, design system, screen inventory (generated), navigation map, journeys, responsive spec, accessibility checklist, feature checklist, database draft.
- Product owner sent a reference image and asked for a simple start page without login. Re-skinned the whole app to a deep-space neon glass style: new emblem logo, original SVG illustrations, glossy icon tiles, gradient actions; dark became the default theme.
- Checks: `npm run build` (165 static pages), ESLint clean, TypeScript clean, contrast AA in both themes, 155 routes load with no console errors, lesson played end to end in desktop and phone sizes.
- Blocked: pushing to `foundernaseem/app` (the GitHub account linked to Claude has no write access yet), therefore Vercel deployment is also waiting.

Next: Phase 11 (visual assets) per the agreed order, once Phase 01 is reviewed.

## 2026-12-10 (late): Englora, no sign-in, cinematic start, live 3D

- Renamed to **Englora**.
- Product owner removed sign-in entirely: deleted the auth screens; Start now leads to a one-page setup (level, goals, daily time), then Home.
- Start screen is a timed sequence: emblem turns into view, name rises letter by letter, tagline, then the Start button (about 3 s; instant with Reduce motion).
- Live 3D across the site: two drifting, twinkling star layers with pointer parallax, cards that tilt toward the pointer, floating illustrations.
- Desktop focus: lesson outline panel on wide screens, Learn hero with progress ring, laptop-width fixes.

## 2026-12-11: Real product pass

- New brand mark (speech bubble with a rounded E and a gold spark), lowercase rounded wordmark, favicon.
- Duolingo-style rounded type: Fredoka for headings, Nunito for text.
- London everywhere: night and morning skylines; the day/night switch shows a sun or moon and the new theme spreads out from it.
- Profile setup is now shown once and asks for name, avatar, language, country, age, level, goals and daily goal.
- Real tracking stored on the device (`src/lib/learner-store.ts`): XP, streak, freezes, gems, lessons, words, mistakes, history, missions, achievements, league, certificate.
- Learn page rebuilt as a winding lesson path with unit banners, start bubble, popovers and unit chests.
- Wrote the full Pre-A1 course: 50 lessons, 468 exercises, unit exams and a final assessment (`src/data/content/pre-a1.ts`), validated by `npm run check:content`.
- Practice sessions and skill labs; real dictionary lookups.
- Removed screens that could not work without a server (friends, challenges, subscription, flashcards, notebook) and the Preview control; internal tools are hidden from the public build.
- Tested: type check, lint, contrast, content check, build, crawl, full browser journey.

## 2026-12-11 (later): Wisdawn

- Renamed to **Wisdawn** (wisdom + dawn): a daily learning platform. English is the first course; more languages, chess and coding follow. Course switcher added to the sidebar.
- New mark: a sun rising behind a W-shaped horizon on a dawn-sky tile; lowercase rounded wordmark; new favicon and touch icon.
- Live sky behind the whole app: a real sunrise (warm low sun climbing and brightening, turning rays, dawn glow), volumetric clouds made with SVG fractal noise drifting at two depths, birds; at night a moonrise (amber low, silver high), drifting twinkling stars, thin clouds and shooting stars. Theme switch replays the rise.
- Living streak flame (three flickering layers, glow, sparks) and a full-screen streak celebration with a rolling counter and the week filling in.
- Confetti and counting-up numbers on lesson complete; gem bursts when claiming missions and chests.
- Progress tracking: 20-week activity map, monthly streak calendar and personal bests.

## 2026-12-11 (evening): The course

- New logo: dawn over still water (a half sun with its reflection, a morning star) on a round badge. Name unchanged. Favicon and touch icon regenerated.
- Course rebuilt to the master course specification: seven levels (Pre-A1 to C2), 61 units, 376 lessons, each level with outcomes, grammar, vocabulary and pronunciation syllabi and a completion task.
- Teaching engine: every lesson opens with a brief (what you will learn, why it matters, where you will use it); new screen types for guided discovery, rule tables, mistakes to avoid and model dialogues with voices; writing tasks are checked against named criteria and done twice (attempt, feedback, improved attempt); the end screen states what the learner can now do.
- Pre-A1 reshaped to the spec's 6 units (72 lessons). A1 written in full (69 lessons): every grammar point taught by discovery, then rule, mistakes, practice and use; a dialogue, reading or listening and a real-world task in every unit.
- Tests count only at 70% or more. Level report with estimated level, test results and next steps. Certificates for Pre-A1 and A1.
- The night sky shows the moon in its real phase for the date, lit on the correct side, with earthshine.
- Learn page groups units by level; levels still being written show their syllabus as an outline.
- Content check now validates every answer key, duplicate options, word banks and that every model answer passes its own criteria: 141 playable lessons, 1,311 exercises, 0 problems.

## 2026-12-11 (night): A professional finish

- Objects redrawn to look real: a polished gold cup on a stone plinth with a brass plate, an oak chest with iron bands, rivets and a brass lock, a gold crown with cut gems, and the tutor as a glass orb holding the Wisdawn sunrise (replacing the cartoon robot).
- Learn path: lessons are glossy medallions with depth and a soft shadow; unit banners use deep, rich tones with a sunrise motif; an "Up next" card replaces the mascot.
- Leaderboard podium in real gold, silver and bronze. The moon's unlit side now blends into the night sky, leaving a clean crescent.

## 2026-12-11 (late): Real sky, London on every page, high-tech palette

- Sun: white-hot disc with layered bloom, soft crepuscular rays and a faint lens flare (no cartoon rays).
- Moon: real surface (seas in their true positions, rayed craters, regolith grain, limb darkening) in tonight's real phase with earthshine.
- Clouds move at real speeds (near clouds faster than far ones) and billow gently; a third cloud bank at night.
- The London skyline (Westminster and the Elizabeth Tower, the Eye turning, a red bus crossing Westminster Bridge, St Paul's, the Gherkin, the Shard, Tower Bridge) now stands on the horizon of every page, lit by the sky with depth and haze, by day and by night.
- Pink and magenta removed everywhere: new palette of indigo, electric blue, cyan, teal, emerald, amber and gold (levels C1 and C2 are now amber and gold; errors are a true red).
- Avatars redrawn as studio portraits: shaded skin, real eyes with catchlights, brows, nose, lips, four hair styles, realistic hair colours, collared tops.
- Readability: cards are more solid (light 90%, dark 80%) with a stronger blur, so text stays crisp over the sky and skyline.
- Checked: contrast pairs pass, 1,311 exercises 0 problems, 240 pages 0 problems, full learner journey with no errors.

## 2026-12-11 (night, later): Living sky, weather, books, studio, new brand

- Sky follows the learner's own clock and time zone: morning (sunrise in the east), day (high sun, deep blue), evening (sunset in the west, gold horizon, first stars) and night (real moon phase). Auto is the default; Day and Night fix it. The top-bar switch only shows when the theme is set by hand.
- Weather changes every two days in a fixed, playful pattern (clear, cloudy, rain, snow, fog, thunderstorm), or the learner picks one in Settings. Rain falls in slanted streaks with splashes, storms flash with lightning bolts, snow drifts and settles on the skyline, fog rolls through London, heavy clouds roll in.
- Calm music and nature sounds made live with Web Audio: soft chords and piano notes, plus birds, breeze, wind, rain, thunder and crickets that follow the sky. Headphones button in the top bar; volumes in Settings and the Studio.
- New brand mark: a sun rising out of an open book on an electric-blue tile; favicon and install icons regenerated.
- Avatars rebuilt in a clean, friendly flat style with a full builder: skin, eyes, eyebrows, mouth, 12 hair styles (including headscarf) and 10 colours, facial hair, glasses, headwear, five tops in ten colours, ten backgrounds, and "Surprise me".
- Lesson buttons on the path are glass: tinted, see-through colour with a gloss highlight and the 3D edge underneath.
- Books: five classics retold by level (Aesop's Fables A1; Alice in Wonderland and The Happy Prince A2; The Red-Headed League and A Christmas Carol B1) on wooden shelves as 3D hardbacks. The reader is an open book in the middle of the page with paper texture, drop caps, 3D page turns with a paper sound, read-aloud in a British voice that lights up each word and turns pages by itself, tap-a-word meanings, chapters, text size, reading speed and a saved place.
- Studio: a writing desk on lined paper for poems, stories, journals and letters, with a daily idea, syllables per line, a rhyme/synonym/meaning finder, read-aloud, teacher's checks and saved pieces; calm music; four rhythm chants with a beat ("listen, then your turn").
- Checked: 1,311 exercises 0 problems, 247 pages 0 problems, full journey with no page errors.

## 2026-12-11 (late): Your own books, voice training, Control Center, iPhone-style Settings, 50 new features

Design and world
- One world behind every page: the city changes every day (London, Edinburgh, Oxford, Cambridge) with a real river at the bottom: skyline reflections, ripples, sun and moon glitter on the water, a riverboat, punt or swans, embankment lamps that light at dusk, and festive bulbs in December.
- Sun and moon travel real arcs across the sky through the day; rainbows after some rain; planes with contrails by day and blinking lights by night; autumn leaves and spring petals; cloud cover that varies (few, some, many) with a daily wind.
- New logo: a happy sun rising out of an open book on an electric-blue tile; the wordmark's i is dotted with the sun. Favicon and install icons regenerated.
- Friendlier avatars: bright open smiles, sparkle eyes, softer brows.
- Lesson buttons are the same frosted glass in morning, day, evening and night.
- Control Center (top bar): live sky tile, weather, calm music, city, 25-minute focus timer, music and nature volumes, sound effects, larger text, calm motion, today's goal ring and streak, quick links. Opaque frosted glass that stays readable over any sky.
- Settings rebuilt like iPhone Settings: profile card, grouped rows with coloured icons, expanding pickers and switches.
- Keyboard shortcuts for the whole app (press ?).

Books and voice
- My books: drop or choose EPUB, PDF (text), TXT, HTML or Markdown files; they appear in a glass folder and open in the same book reader with page turns, read-aloud, tap-a-word and a saved place. Stored on the device (IndexedDB).
- Speak along: read the visible paragraphs aloud and every word is marked right or missed, with a score.
- Reading a chapter earns XP once you have had time to read it; save any word from a book to My words.

Learning tools (/tools)
- Daily challenge, Lightning round (60 s), Mock exam (30 questions, 20 min, score by unit), Placement test (adaptive, moves your start).
- Smart review: Leitner flashcards of mistakes and words (1, 2, 4, 8, 16 days); My words with meanings and strength.
- Notebook (notes per lesson, bookmarks from the path) and Lesson handbook (46 rules and 60 common-mistake cards, searchable, with spoken examples).
- Sound trainer (20 minimal pairs: hear, choose, then say it) and Dictation (listen, write, word-by-word marking).
- Word of the day on Home, study plan finish date in the level report, printable progress report, writing XP in the Studio.
- Certificate codes with a checksum and a /verify page.

Checked: typecheck, lint, tokens, contrast, 1,311 exercises 0 problems; build 303 pages; 260 routes 0 problems; full learner journey and a new end-to-end test of every new feature (upload a book, read it, flashcards, notes, verify a certificate, shortcuts, mobile widths) with no page errors.

## 2026-12-12: Chess set like a real one

- The product owner asked for a real chess-set look (like Apple's Chess), with glass pieces, while keeping the app's night glow.
- Rebuilt the 3D board: wood, marble and brushed-metal boards drawn with their own grain and veins (each square shows its own part), plus Royal and Midnight glow; the frame carries engraved letters and numbers.
- Pieces: new Staunton shapes; knights are carved horse heads with a ridged mane and eyes; rooks have six battlements. Sets: Wood, Marble, Metal (silver and bronze), Glass (see-through, with refraction) and Royal (pearl and onyx with gold collars).
- Studio backdrop, soft spotlight and shadows; camera moved back so the whole board and its edges are in view.
- Night: light squares and light pieces are dimmed, gold and glass glow softly, lights moved so no bright flare spots show.
- Saved board and piece choices are checked; old saved names fall back to Wood.
- Checked: typecheck, lint, content (1,311 exercises, 0 problems), build, 274 routes 0 problems, setup journey, screenshots of all six main combinations by day and night.

## 2026-12-12: Wisdawn cloud account (Supabase) and GitHub

- The whole app is now in the GitHub repository NaseemudheenT/wisdawn (main).
- Cloud account: Settings → Wisdawn account. Sign in with an email code or link; the same account on every device; the Wisdawn ID is claimed so nobody else can take it.
- Progress moves between devices through a vault that is locked on the device with the learner's own sync password (AES-256-GCM) before it is sent: the server stores only locked data.
- Owner console → Live users: accounts, new this week, synced today, Royal customers and the latest sign-ups, for owner emails only.
- Database migration with row-level rules, tested on PostgreSQL 16. `.env.example` lists every setting.
- Until the Supabase keys are added on Vercel, Settings and the owner console say plainly that the cloud is not connected.
- Checked: typecheck, lint, content, build; an end-to-end test against a stand-in Supabase server (email code, sign in, save, wrong password refused, restore on a wiped device brings the progress back, no page errors).

## 2026-12-12: Seven chess sets in 2D and 3D, from the owner's reference picture

- Sets: Classic Wooden, Glass Premium, Marble Luxury, Modern Minimalist, Metal Premium (gold band), Futuristic Neon (glowing grid), Wisdawn Royal. Choosing a set brings its matching pieces; pieces can then be mixed.
- 2D board rebuilt: a framed board with A–H and 1–8 engraved on the frame, and Wisdawn's own drawn Staunton pieces (SVG) in eight finishes, replacing the text symbols.
- 3D: matching boards and pieces, a charcoal studio backdrop by day, higher three-quarter camera with the whole board in view, felt hidden under glass and neon pieces.

## 2026-12-12: Chess sets closer to the owner's reference picture

- Pieces rebuilt in tall tournament Staunton proportions (king about 1.6 squares high); slimmer knight head.
- The 3D board is now a wide 4:3 view from about 45°, filling the frame like a photograph of a set; stepped frame lips on wood, marble and minimalist boards; walnut and maple wood; clear crystal glass pieces on polished glass tiles.
- "Chess sets" gallery under the board, laid out like the reference sheet: pictures rendered from our own 3D board, serif captions between gold lines; choosing one changes the board and its pieces.
- Checked: typecheck, lint, content, build, 274 routes 0 problems, setup journey, chess on desktop and phone, a move on the 2D board.

## 2026-12-12: French course goes live

- New: /french and /lesson/fr/[id]. Content in `src/data/french.ts` (greetings and politeness; être, nationalities and articles; numbers and the café; places, directions and avoir). Progress in `src/lib/french-progress.ts`.
- The lesson player now takes the lesson's language (`lang`) and its home (`home`): voices, dialogue lines, speech recognition and the source text follow it. English is unchanged (en-GB).
- `speak()` now falls back to any voice of the same language before English, so French is never read by an English voice when a French one exists.
- Checked: typecheck, lint, every French question answerable (172), build, 274 + 21 routes 0 problems, the setup journey, and a full French lesson played in the browser (French voice used, later lessons locked, progress saved, next lesson offered).

## 2026-12-12: Spanish and Coding go live

- Shared course engine `src/data/content/lang-course.ts` (buildCourse) and `src/lib/course-progress.ts`; registry `src/data/short-courses.ts`; pages /french, /spanish, /coding; lessons at /lesson/<fr|es|code>/<id>, one shared route helper. French ids unchanged, so saved progress carries over.
- Spanish (`src/data/spanish.ts`) in Madrid; Coding (`src/data/coding.ts`) in a tech city; new skylines in `world.tsx`.
- Lesson player: a code style (typewriter face, kept indentation, no listen buttons), translation text marked with its language.
- Checked: typecheck, lint, every question answerable in all three courses, 45 code snippets run in Python 3 and compared with the answers, build, 337 pages 0 problems, one lesson of each course played in the browser.

## 2026-12-12: Liquid glass and the Daylight Dial

- `src/components/ui/daylight-dial.tsx`: the owner's chosen Daylight Dial (credit kept). Small changes to pass this project's checks: onProgress removed from the inherited div props, the frame loop's settings refreshed after render, size taken from props without setting state in an effect, typed roundRect.
- `src/components/shell/theme-dial.tsx` wraps it for the app theme; used in the Control Center sky tile (with an Auto chip) and in Settings → Appearance.
- Liquid glass: new --lg-* tokens, the glass utility, the floating menu, top bar and Control Center, and liquid button variants in `button.tsx`.
- Checked: typecheck, lint, content, build, 337 pages 0 problems, the setup journey, the dial switching day to night and back in the browser.

## 2026-12-12: Menu panels in the owner's chosen style

- Took only the menu design from the owner's reference: glossy glass rail with a light top-left edge and a shaded bottom-right edge, and a white pill that glides behind the current page (spring easing). Applied to the sidebar, the top bar (now a pill, with an iridescent orb in the search field and round glass icon buttons) and the phone dock (now floating). Tips show labels in the narrow sidebar.
- Checked: typecheck, lint, build, 337 pages 0 problems, the pill lines up with the current page on desktop and phone, by day and night.

## 2026-12-12: Shorter panels, thick glass, slim side rail with hover peek

- Side panel: a slim glass icon rail by default (tips show labels). Resting the pointer on it for a moment slides the full panel out over the page; moving away slides it back. The pin button keeps the full panel open and the page makes room; the choice is remembered (`wisdawn-menu-open`).
- Both panels are shorter: the side panel hugs its content, the top bar is slimmer with 38px glass icon buttons.
- Every card and panel uses thick liquid glass: bevelled rim (light top-left, shade bottom-right), gloss band, inner glow, lifted shadow.
- Checked: typecheck, lint, build, 337 pages 0 problems, setup journey, rail / peek / pin / reload by day and night, the gliding pill lines up in every state.

## 2026-12-12: Real sky, Wisdawn Pass, app icons, dock, full-body avatars, the island

- Studied the owner's reference (a filmed sky, which is a video) and built our own procedural sky instead: `sky-engine.ts` + `sky-shaders.ts` + `sky-canvas.tsx`. Pass 1 draws the air with single scattering (Rayleigh, Mie, ozone) into a small texture when the time of day or weather changes. Pass 2 ray-marches volumetric clouds on a spherical shell (self-shadowing, multiple-scattering approximation, aerial haze), cirrus, and the river (wind waves, Fresnel, glitter; it mirrors the previous frame's sky). Pass 3 at full resolution adds stars, the Milky Way, the moon, the sun's disc and bloom, light shafts and lens flare. The sun keeps its fixed place on screen; its "real" height sets the light's colour. About 30 fps on computers, 20 on phones, drops to the lighter version if a device cannot keep up, pauses when hidden, one still frame with Calm motion. Software rendering and no WebGL keep the CSS sky. Replaced `cloud-canvas.tsx` and `water.tsx`.
- Wisdawn Pass (`wisdawn-pass.tsx`, `my-pass.tsx`, `/card`): `motion` springs for tilt and flip, CSS foil masked by our own shard and crest patterns, QR from the `qrcode` package (drawn as SVG cells), share link.
- App icons (`app-icons.tsx`) with our own glyphs; side dock magnification (`useMagnify` in the app shell: cosine bump, neighbours slide apart, icon under the pointer stays put); the hover peek was removed because hover now magnifies (the pin still opens the full panel). More menu is a launcher grid.
- Full-body avatar (`avatar-figure.tsx`): PersonAvatar gained `part="head"` so the figure reuses the learner's own face and hair. Animated light ring on round avatars.
- Wisdawn Island (`dynamic-island.tsx`) replaces the clock chip; the bar folds into the island on scroll instead of hiding.
- Fixed the boot script referencing an undefined variable.
- Checked: typecheck, lint, content check, build, 339 pages 0 problems, lab renders of every time of day and weather, phone size, card tilt and flip, dock magnification, island states.

## 13 Dec 2026: the owner's design back, and the app adapts to age

- Reverted the WebGL sky, cotton clouds and app-icon tiles to the original painted sky (`world.tsx`, `sky.tsx`, `water.tsx`, `cloud-canvas.tsx`) and bold lucide icons, as the owner asked. Kept the theme boot fix.
- Theme choices now include each phase (`ThemeChoice = auto | light | dark | Phase`); the switch cycles morning → day → evening → night.
- Supabase: `src/utils/supabase/{client,server,middleware}.ts`, `src/proxy.ts`, `supabase-config.ts` (publishable key only). Friends migration + `RUN_ME.sql` tested twice on PostgreSQL 16.
- Chess: three.js removed; `Board2D`, full screen, `chess-lessons.ts` with `check-chess` in the content check.
- Wisdawn AI: `/api/assistant` streams the Messages API with the web search tool (retries without it), `assistant-chat.tsx`.
- Age: `AudienceSync` sets `<html data-audience>`; `useAudience()` and `PRAISE` in `use-audience.ts`; `audience-corner.tsx` on the dashboard; age CSS at the end of `globals.css`.
- Sound: `unlockAudio()` on first tap, `ctx.resume()` before each sound, new coin/pop/whoosh/switch/levelup sounds.
- Checked: typecheck, lint, tokens, contrast, content (141 lessons, 0 problems), chess (14 lessons, 0 problems), build; screenshots of each age's dashboard and each course's city at different times of day, no page errors.

## 13 Dec 2026 (later): island top panel, living background, learning plan

- Top bar: `TopBar` in `app-shell.tsx` is a centred `w-fit` capsule; `.island-side` groups fold with max-width/opacity transitions (`data-compact`), entrance `island-open` clip-path animation (fill backwards so dropdowns are not clipped), conic rim `--rim-turn`.
- Clouds: new side-view cumulus shader in `cloud-canvas.tsx` (decks of heaps from round puffs, lobe lighting, soft height cap), 10 fps. Tested on a standalone bench (`/tmp/cloudlab`) at four times of day and two weathers.
- River: new wave model in `water.tsx`; reflection layers flipped around their centre with masks from the bottom (they used to flip out of the water).
- `river-life.tsx` (boats per place, swans, lanterns), `street.tsx` (embankment per place + festive lights), sky details back in `sky.tsx`, places Edinburgh/Oxford/Cambridge restored from commit 16abde8 into `world.tsx`; `Scene` gained those three.
- `scene-pref.ts` (`wisdawn-scene`, `wisdawn-life`), View tile in the Control Center; `no-life` class applied before paint.
- `learning-plan.ts` + `learning-plan.tsx` + `data/course-foundations.ts`; the dashboard's old Up next list is now part of the plan. `/chess?lesson=<id>` opens a lesson.
- Checked: typecheck, lint, content, chess, build; screenshots of all eight places day and night, the plan per course, the folded island, phone width (no overflow), no page errors.

## 13 Dec 2026 (evening): owner's fix list

- Sound: `sfx.ts` compressor + master gain, `navigator.audioSession.type = "playback"`, `wireUiSounds()` (capture-phase click listener; a control's own sound wins via `lastPlay`).
- Control Center: weather picker rendered inside the module list right after `weather` (`Fragment`), `WeatherPicker` with `live-weather.ts`; `theme.ts` Auto weather and the boot script use fresh live weather; Sky tile uses `ThemeToggle` scaled 1.5; `theme-dial.tsx` removed; View tile uses `SCENES_BY_COURSE` with per-course keys `wisdawn-scene-<course>`.
- Island: fixed `w-[150px] sm:w-[184px]`, no `layout` animation, focus/music/live-temperature activities, `pop`/`close` sounds.
- Background: `cloud-canvas.tsx` removed (original SVG clouds shown again), swans removed, the "city holds still" rule replaced by Calm-motion pausing, `Traffic` in `street.tsx`.
- IDs: `wisdawn-id.ts`, accounts migrate old IDs on load, setup shows a read-only ID; `20261214000000_wisdawn_ids.sql` (+ RUN_ME.sql): `assign_wisdawn_id`, `is_wisdawn_owner`, handle lock trigger, regeneration of all old IDs, owner-ID guard. Tested on PostgreSQL 16: two people named Amira get different IDs, edits and typed owner IDs are ignored, no duplicates.
- Avatars: `avatar.tsx` gradients (skin, hair, iris, lips), real eyes, noses, face shapes, freckles; new `AvatarEditor` (stage, `CATS`, close-up face previews, `randomLook`); `QrMark` with avatar centre (level H), decoded with zxing at 120–180 px.

## 13 Dec 2026 (night): the phased plan, Phases 0 to 6 and the start of Phase 8

- Phase 0: `docs/audit/WISDAWN_IMPLEMENTATION_ROADMAP.md` (12 phases with an honest audit). `scripts/content-stats.mts` counts content per course.
- Audio: `wireUiSounds()` removed and every button, menu, tab, card, dial and navigation sound taken out; `sfx.ts` keeps learning sounds only (right, wrong, complete, chess). `speech.ts` is one controller: no overlap (token per job), sentence chunks for long texts, `pauseSpeech/resumeSpeech/replaySpeech/stopSpeech`, `subscribeSpeech`, `audioProblem()` events. `SpeechBar` (floating player, stops on page change and when the app is hidden). Reader, studio, dialogues and stories use it.
- Sky: planes and birds removed; clouds unchanged.
- Sign-in: `login-panel.tsx` has three choices (Face ID with set-up, passkey with "make one", create account), each explained first. Email sign-in stays in Settings → Wisdawn cloud.
- Setup: course chosen first (`Profile.courses`, `my-courses.ts`), course-worded levels, `Profile.appLanguage`, gender optional; notifications offered after setup.
- Permissions: `permissions.ts` (`explainThenAsk`) and `PermissionSheet`; microphone before every speech-recognition start; notifications in setup and Settings.
- Shell: route-aware Control Center (`placement="side"` with the island embedded on non-Home pages), `PlaceExplorer` (passport stamps `wisdawn-visited`, arrival animation), Wisdawn sky tile (`cc-sky-*`, `cc-wx-*` CSS) replacing the Apple-style card (`weather-card.tsx` deleted), menu label/tile staggered animations, card entrance (`card-in`) for every `.glass` in `#main`.
- Home: hero + `HomeTabs` (Today / Progress / Explore); Continue follows the main course.
- River: `Water` in `river-life.tsx` (Kelvin wake arms, wash, foam, hull rings, bow wave, glints); old dashed wakes removed.
- Library: `book-import.ts` accepts EPUB, PDF and TXT only, sniffs file headers, needs 400+ words, Wisdawn cover colours and a motif from the text; fly-in animation and highlight; reader board takes the book's colours and the paper follows the sky phase.
- Learning brain: `learning-engine.ts` (FSRS 4.5 weights, `recordEvidence`, `skillState` with six states, `classifyMistake`, `hintFor`, `dueItems`, `weakestSkill`); lesson player records evidence, shows the mistake type, four-step hints with a later check, re-teaches after two misses in a row. `SkillsPanel` on Home → Progress and /profile/stats.
- Guide: `guide-modes.ts` (nine modes) sent to `/api/assistant` with the learner's weakest skill and common mistake.
- Languages: `languages.ts` registry, `data/i18n.ts` (hi, ml, ta, ar, es, fr for menus, sign-in, Home tabs, lesson buttons, Control Center), `i18n.ts` (`useT`, `LanguageSync`); right-to-left applies to page content.
- Checked: `npm run check`, build, crawl of 339 pages (0 problems), seeded pages in English, Malayalam and Arabic with no errors; tests of login, setup course choice, side Control Center with island, Place Explorer, sky tile, boat water, book picker types and the hint ladder.

## 19 Dec 2026: top bar, course switching, headphones, Face ID, world places

- Top bar: the island is back on every page and the Control Center sits between the stats and the bell as before (`cc-slot`). On feature pages, when the bar folds on scroll, the Control Center stays and joins the island as a round second bubble (`ControlCenter merged`, `.cc-merged`); on Home it folds away with the sides. The side handle and the island inside the panel were removed.
- Active course (`active-course.ts`): `useActiveCourse()` (address first, then the stored choice, then the main course), `switchCourse()` and `CourseSwitch` (colour wave from the tap, flag, name, streaks). Home hero (`HeroScene place`), Continue, level card, plan, the Learn tab (`learnHref`), Practice (`practicePool(s, skill, courseId)`, `courseQuestions`, labs per course, chess practice), practice sessions (course voice via `lang`), the background and the View follow it. Switcher in the full menu, the slim menu (flag button) and the mobile More sheet.
- Sound output (`audio-devices.ts`): outputs from `enumerateDevices`, headphones by name, `devicechange` alerts in the island, read-aloud pauses when headphones are removed, Control Center tile with test sound and output choice (Web Audio `setSinkId`).
- Face ID: the login page signs in automatically (device Face ID asks at once; camera sign-in opens when the camera is already allowed). Camera face sign-in (`face-sign-in.ts`, `camera-face.tsx`, `@vladmandic/face-api` models in `public/models/face`): explanation, camera permission, hold still and blink, 128-number descriptor on the device only, match under 0.48. Tested: models load, the camera opens and scans in the test browser (its fake camera shows no picture); detection, eye shape and matching checked on sample photos (same person 0.21, different people 0.51).
- World places (`world-places.tsx`): New Delhi, Agra, Kochi, New York, Dubai, Tokyo, Sydney, Cairo, Rome with street lamps, extras and traffic; `WORLD_SCENES`, Around the world group in the Place Explorer with the learner's country first.
- Checked: `npm run check`, build, crawl of 339 pages (0 problems), key pages with French active and in Malayalam (0 errors), renders of all nine new places.

## 19 Dec 2026 (later): Wisdawn as a school and university (Phases 13-20)

- Phase 13, design: top bar is a three-column grid with the island in the true centre (`app-shell.tsx`); worlds per section (`sections.ts`, `section-world.tsx`: classroom, library, space, ocean, lab, business, Earth, studio) that tint the menu, buttons and island and switch dark worlds to dark glass; phase and language/place sweeps (`transitions.tsx`). Phones: the bell moves into More (a dot shows waiting rewards), the island is narrower under 360 px, stats show from laptop width; `.dock-icon` moved to the components layer so `lg:hidden` works (the duplicate More button on desktop is gone). Buttons in each world meet 4.5:1 (`--btn`).
- Phase 14: 31 interface languages (`languages.ts`, `data/i18n.ts`), menus in all of them.
- Phases 15-16: nine subjects (`data/subjects.ts`), eleven labs (`subjects/labs.tsx`), lessons Learn → Try it → Check → Real world, unit projects, live knowledge (`live-knowledge.tsx`, `/api/research`).
- Phase 17, Classes (`/classes`, `lib/classes.ts`, `classes/classroom.tsx`, migration `20261219000000_classrooms.sql`): make a class (join code), join as student or guardian, stream, materials, projects with due dates, hand-in, grades and feedback, people. Cloud calls time out after 12 s with a clear message.
- Phase 18, Live (`/live`, `lib/live-room.ts`, `live/live-class.tsx`): WebRTC mesh, signalling over Supabase Realtime broadcast (`live:<room>`), lobby with camera check, waiting room, admit/deny, video grid, spotlight for screen share, whiteboard, chat, raised hands, speaking ring, host mute and remove, up to 6 people. Fixed: an effect returned `scrollIntoView()` (now a promise in Chrome), which crashed the chat.
- Phase 19, Reels (`/reels`, `data/reels.ts`, `lib/reels.ts`, `reels/reels-hub.tsx`, `/api/reel-script`, migration `20261219010000_reels.sql`): For you (25 narrated explainers from the lessons, think-about-it question, like, save, share, learn link), Community (approved videos, report), Make (AI teacher, record or upload, review queue, your reels). Studio world. Fixed: start overlay under the tap zones; card scrolled sideways on focus (`overflow-clip`); page wider than phones (`grid-cols-1`).
- Phase 20, Credentials (`lib/open-badges.ts`, `/api/credentials/sign`, `/api/credentials/verify`, `/api/did` at `/.well-known/did.json`, `lib/credentials.ts`, `lib/earned.ts`, `account/credentials.tsx`, `/transcript`, migration `20261219020000_credentials.sql`): checkable records (self-paced or teacher), public check page (`/verify?id=`), signed Open Badges 3.0 VC-JWT (EdDSA, did:web), badge-file check, printable transcript. Key script: `scripts/make-signing-key.mjs`.
- Checked: SQL rules for classes, reels and credentials on PostgreSQL 16 (stand-ins for Supabase auth and storage); live class with two browsers (video both ways, chat, hand, whiteboard, mute, remove); reels on desktop and phone; signing, tamper and wrong-site checks; axe WCAG 2.2 AA on every new page; `npm run check`; build; crawl of 379 pages (0 problems); top bar at five screen sizes.

## 19 Dec 2026 (evening): Wisdawn 2.0, courses only, worlds, Wis, board, live classes, reader, icon

- Courses, not subjects: every subject is now a course (`courses.ts`: money, business, technology, space, oceans, body, climate, civics, thinking) with its own places and kind; `/courses` (`courses-hall.tsx`) replaces `/subjects`, which redirects there. Home (`SubjectPlan`), Practice (`CoursePractice`), the Island and the background all follow the active course. Courses with real places now show those places everywhere in the course (Business: Dubai, the Arabian desert, New York; Money: New York; Technology: Tokyo; Thinking: Rome, Cairo); only courses without places use a whole world (space, ocean, lab, Earth). The generic business-district backdrop is no longer used by any course.
- Ages: `audience.ts` `AGE_BANDS` (teen 13, adult 18, senior 55) shared by the avatar.
- Quality modes (`quality.ts`): High, Balanced, Efficient, picked from the device (software graphics gets Efficient) and changeable in each 3D world.
- Ocean dive (`/explore/ocean`, `worlds/ocean/*`, `data/ocean.ts`): React Three Fiber scene from the surface to the Challenger Deep, 12 animals with sourced facts, readouts for pressure, light and temperature, text version.
- Space (`/explore/space`, `worlds/space/*`, `data/space.ts`): the planets placed for the date shown from JPL's approximate-position elements (unit tests check the Jan 2025 Mars and Dec 2024 Jupiter oppositions and Earth's perihelion), time speeds from real time to a year a second, painted planets, Saturn's rings, Earth's cloud layer and Moon, an asteroid belt of thousands of rocks moved on the GPU, distance from Earth and light time, labels that are buttons, text version.
- Places: Arabian desert at evening (`Arabia` in `world-places.tsx`: dunes, caravan, desert camp with lanterns, a grand mosque with domes and minarets, a gateway carved with eight-pointed stars); Dubai towers get a glass reflection and lights on the Burj Khalifa.
- Dynamic Island (`live-activity.ts`, `course-next.ts`, `dynamic-island.tsx`): shows what is happening now (lesson step, live class, ocean and space, reel making, certificates) and the active course's next step; Continue follows the course.
- Wis (`wis-intents.ts`, `wis/wis.tsx`, `/wis`): hidden until called (Alt+W, the menu, or opt-in "Hey Wis"), orb, voice and text, opens features, switches course, time of day, language, time anywhere, date, music, focus, answers questions.
- Reels: Wisdawn Edits (`reels/edits.tsx`) makes fact reels with no camera into a real WebM; Real videos tab (`/api/nasa-videos`); camera recording removed from reels.
- Certificates are given automatically (`auto-credentials.tsx`) and live under the profile, not in the main menu; the owner console is shown only to the owner (`useIsOwner`, server check).
- Smart board (`lib/board/expr.ts`, `lib/board/doc.ts`, `board/smart-board.tsx`, `/board`): pen with stylus pressure and palm rejection, highlighter, eraser, line, arrow, box, circle, text with maths symbols, sticky notes, graphs of functions (safe expression parser), five page styles, pages, undo and redo (clear is undoable), PNG export, saved on the device.
- Live classes (`live-room.ts`, `live-class.tsx`): the shared smart board (students write only with permission), reactions, polls, live captions (speech recognition per speaker), shared notes, attendance as CSV, recording with notice to everyone (host's screen capture with mixed audio, downloaded), room lock, breakout rooms with timer and auto-readmission, permissions for unmute, screen share, board and chat.
- Reader (`book-reader.tsx`, `lib/reader-notes.ts`): highlights in four colours snapped to whole words, notes, bookmarks with a ribbon, search, paper/sepia/night pages, minutes left, swipe to turn, notes saved as a text file.
- Icon (`markParts` in `art/brand.tsx`, `scripts/make-icons.mts`, `src/app/manifest.ts`): new dawn icon with halo, glitter path, pearl W and glass sheen; install manifest with maskable and Apple icons and shortcuts.
- Automatic updates: `/api/version` and `UpdateNotice` (island notice and reload offer when a new version is live); `.github/dependabot.yml` and `.github/workflows/ci.yml` (check, unit tests, build).
- Tests: Vitest unit tests in `tests/unit` (Wis, expression parser, board, orbits, reader notes: 22 tests).
- Checked: `npm run check`, `npm test`, build, crawl of 384 pages (0 problems), axe WCAG 2 A/AA on board, space, ocean, Wis, courses, reader, live, reels and settings in light and dark (0 violations), browser tests of the board, a two-person live class (board permission, poll, notes, lock, attendance), the space world, the reader and the desert scenes.

## 20 Dec 2026: visual realism overhaul (rendered worlds, light phases, Wis orb)

- Rendered worlds: every section world is now a path-traced 3D render made for Wisdawn (Blender Cycles, physical sky, volumetric light, OIDN, AgX), built in code in `scripts/worlds/` and published as AVIF and WebP at 1024, 1600 and 2048 px by `scripts/worlds/publish.mjs` into `public/worlds/`. Worlds: home (lake, hills, mountains), classroom, library, laboratory, studio, space (Earth, Moon and the ISS from orbit with NASA maps and model), Earth from orbit, coral reef, forest and the business district, with day and night (and golden hour outdoors).
- Environment engine (`lib/environments.ts`, `environment/environment-stage.tsx`): typed registry; plate per light phase with a 1.4 s cross-fade; tint per phase; pointer parallax and slow drift; dust, bubbles, leaves, fireflies, stars and a rare shooting star; pauses when hidden; quality and data saver choose sizes; nothing moves under Reduce motion; a plate that fails to load is hidden, never replaced silently. The plate is picked only in the browser, so the learner's clock decides and no wrong plate is downloaded first.
- Light phases (`lib/light-phase.ts`): dawn, morning, afternoon, sunset, evening, night from the device clock; Settings › Appearance › "Light in the worlds" overrides without a reload. Also "World behind Wisdawn" (pin any world) and "Visual quality".
- Removed and replaced: the cartoon CSS/SVG section scenes in `section-world.tsx` and their 43 `.sw-*` rules. Weather now only shows outdoors (it fogged rooms, space and the reef). The first paint of a world no longer waits for an entrance animation; switching worlds cross-fades without a full-screen blur.
- Home world behind the start screen, sign-in and setup.
- 3D Solar System: Earth, Mars, Jupiter, Saturn and Neptune wear NASA maps (`public/worlds/space/maps/`). 3D ocean: sea fans are branching cut-outs instead of solid cards, and the water has natural visibility.
- Wis: a full-screen, voice-only orb (`wis/wis.tsx`, `wis/orb.tsx`, `wis/brain.ts`) opened by opt-in "Hey Wis", Alt + W or the Talk button; it listens, answers aloud, waits for a follow-up and steps away; when the microphone or speech service fails it says why and stays open. Chat is on the Wis AI page only (`wis/wis-home.tsx`), menu label "Wis AI".
- Motion follows Reduce motion app-wide (`MotionConfig reducedMotion="user"`).
- Docs: `docs/ASSET_REGISTER.md`, `docs/audit/WISDAWN_VISUAL_AUDIT.md`, `docs/audit/WISDAWN_VISUAL_IMPLEMENTATION.md`.
- Tests: Playwright visual tests (`playwright.config.ts`, `tests/visual/environments.spec.ts`).
- Not possible here: Poly Haven, ambientCG and Pexels downloads (network allowlist), stock or live video, image generation. Not done yet: language-city plates, hotspots on plates, separate depth layers.

## 20 Dec 2026 (later): final production order, first batch

- App icon: the owner's W mark (two interlocking Vs) on a dawn-blue tile, drawn as `scripts/brand/app-icon.svg`; `scripts/make-icons.mts` now builds `icon.svg`, the favicon, the Apple icon and the install icons (with a smaller mark inside the maskable safe zone) from it. The brand mark inside the app is unchanged, as asked.
- Light and dark switch instantly: the circle sweep (View Transition) is gone and colour transitions pause for the one frame of the switch (`html.theme-instant`).
- One AI, Wis: the "Wisdawn AI" page (`assistant-chat.tsx`) is removed; its teaching modes (Teacher, Conversation, Examiner, Coach, Storyteller, Interviewer, Debate, Revision, Problem solver) are now on the Wis AI page; `/assistant` redirects to `/wis`; the AI service always answers as Wis.
- Every course has a rendered world (`env` in `lib/courses.ts`): English, French, Spanish, chess and Life & society in the library; coding, technology and the human body in the laboratory; money and business in the business district; space, oceans, climate (forest) as before; thinking skills in the classroom. Explore still lets a learner pick a real place, and offers "Back to the library" (or the course's world).
- Explore in the Control Center works: it was rendered inside the glass top bar, whose backdrop filter trapped the "fixed" overlay in a 50 px strip; it now renders into the page body.
- Less motion (the owner asked to remove unwanted motion): removed card tilt toward the pointer, staggered card entrances, background drift and pointer parallax, the full-screen sky sweep at each time-of-day change and the full-screen language overlay; switching world is a 0.5 s fade.
- Setup: after Start, a panel shows each step as it really runs (Wisdawn ID, Face ID if chosen, profile and age, interface language, course, downloading the course world's picture, daily reminder) and opens Home when the last one finishes.
- Phones: a one-time notice says Wisdawn is made for tablets and computers, with "Continue on this phone".
- Forest night is now an original bioluminescent forest (glowing moss, fern tips, fungus on trunks, lantern flowers, a dark stream, fireflies and drifting light seeds in blue mist).

## 20 Dec 2026 (afternoon): back to the painted places, Study Desk, Wis everywhere

- Owner's direction: everything outdoors, in the painted London style. The rendered indoor and city worlds (home, classroom, library, laboratory, studio, business district, Earth, forest) were removed with their plates; only space and the ocean stay realistic renders. Every course shows its country's painted places again (London for English, Paris for French, Dubai for Business...), the Home hero scene is back, and the drawn library room is gone too ("no indoor").
- The Arabian desert has no river now: layered sand dunes fill the front, gold by day, amber at sunset, blue-violet at night.
- Explore: places grouped by country (your own country first, then A to Z), a search field, course worlds, and Space and the Ocean under "Beyond the cities"; choosing a place is instant (no arrival animation).
- Study Desk (`/desk`, in the menu): homework, assignments, essays, projects and slides from any school or university, with a due date, typed writing on lined paper, the pen and shape tools of the smart board for drawing and handwriting, attached files (PDFs, photos, documents, kept on the device), reading a photo of handwriting into typed text on the device (Tesseract, self-hosted in `/ocr`, copied by `scripts/copy-ocr.mjs`), Print and Ask Wis. Its world is a snowy winter evening outdoors.
- Wis: a living orb in the bottom-right corner of every page and in the top bar; tapping it lets you talk while you keep working (full screen is one tap away). New abilities: switches (sound effects, larger text, calm motion, Hey Wis, live city), weather, space or ocean worlds, greetings, who founded Wisdawn (Naseem, NN). It can read the page you are on when you ask about it. A broader wake phrase, and a "Hey Wis" step in setup that asks for the microphone.
- Face ID: in setup it is now requested straight from the Start tap (Safari refuses the prompt after other steps have run). Tested end to end with a virtual biometric authenticator: set up in setup, lock screen in a new session, unlock.
- Library: the + opens the device's file picker directly (a native label, which iPad needs); the extra instruction text was removed. The shelf follows the course: English readers for English, textbooks made from each course's own lessons for the others.
- Calm music on iPad: plays through an audio element and asks for "playback" audio, so the silent switch no longer mutes it; lock-screen controls. Spotify, Apple Music and YouTube Music open from the music tile.
- Settings icons all sit on the same midnight-blue tile as Face ID.
- A Back button on inner pages; the side menu folds to icons while you scroll down and opens again when you scroll up.

## 20 Dec 2026 (afternoon, continued): ID card as the key, curriculum, music moods

- Wisdawn ID card as the key to live classes: everyone joins as their Wisdawn ID (the one on their card) and the host sees "@id" on every knock; hosts tap "Scan ID card" to check a guest's card with the camera, which lets that person in now or the moment they knock; "Class code" shows the room as a QR code, and guests tap "Scan the class code" to join. Friends: "Scan a friend's Wisdawn ID card" opens their card to add them. Scanning runs on the device (jsQR, `components/ui/qr-scanner.tsx`), with a photo fallback when the camera isn't allowed.
- The Wisdawn curriculum on the Courses page (`data/catalogue.ts`): 191 subjects and languages in 10 divisions, Languages first and grouped by continent (Europe, Asia, Africa, the Americas, Oceania), then Science, Mathematics, Computer Science and Technology, Law and Government, Business and Finance, Humanities, Space and Ocean, Creative and Professional, Practical and Life. Search across all of it. The 14 courses with full lessons are marked ready and open at once; the rest say "in preparation" and offer to learn with Wis now. Nothing is shown as complete when it isn't.
- More music: Wisdawn's generated piano now has five moods (Calm, Focus, Dawn, Night, Joy), chosen in the Control Center or by asking Wis ("play focus music").

## 20 Dec 2026 (evening): Wis like every other control, the library room back, course colours

- Wis: the floating orb in the bottom-right corner is removed (owner's request). Wis is now a plain icon in the top bar, a plain "Wis" tile in the Control Center and a plain entry in the menu, like every other control; any of them opens the full-screen orb, which now has tilted orbital rings with travelling lights, a holographic shimmer across the sphere and a scanning arc while Wis thinks. "Hey Wis" and Alt+W still open it.
- The library keeps its drawn indoor room (owner's request): shelves of books, warm lamps that glow at night and drifting dust behind the Books, Stories, Dictionary and Words pages. Everywhere else stays outdoors.
- Course colours: each course has its own accent (English navy and red, Spanish red and gold, Business gold, Technology violet, Human body rose...) that tints the Control Center, the menu panel, the island and the buttons on its painted places. Space, the ocean, the library and the desk keep their own.
- The Control Center's "View" tile is now "Background": it opens only the current course's backgrounds, with "Explore places around the world" as a separate step, so the choice stays simple.
- Space: a new render with an original Milky Way (a blue-white band with dark dust lanes and a warm core), rose and teal nebulae and a denser star field, generated in code. The compositor now keeps the raw render so the sky can be redone without rendering again.
- Ocean: the water is a vivid, clear lagoon turquoise (original, inspired by tropical reefs).
- Desert: shadowed lee faces on every dune, wind ripples, footprints, dry scrub and stones, sand that glints in the sun, heat shimmer by day and sand blowing off the crests.
- Every painted place: soft sun shafts when the sun is low (not in rain, snow, fog or cloud) and a mist at the foot of the city that takes the colour of the hour.
- Study Desk: a starting layout for each kind of work (essay, homework, assignment, project, slides, revision), suggested steps with a progress bar in the list, a word goal with progress, writing tools (heading, bullet, numbered, tick box, line, date), a 25/5 focus timer, reading time, and Download as a Word document, plain text or PDF (through Print).

## 20 Dec 2026 (afternoon): guided setup with Wis, passkey-only accounts, intro film, live space and ocean

- Setup is now a conversation with Wis, one question per screen: language, name (with the live Wisdawn ID), birthday (age-fitted, with a guardian note under 13), gender (optional), country (guessed from the time zone) and first language, where they learn, their school, college or university (searched online), hobbies, dream, first course (recommended from the dream and hobbies), level, goals, minutes, best time of day, avatar, and the account.
- School and university lookup: `/api/institution` searches Wikidata, OpenStreetMap (Nominatim) and the open Universities list, merges and caches the results; the learner picks theirs (shown as "Verified on …") or keeps what they typed ("Added as you typed it"). Not testable from the build machine (no outside network); checked after deploy.
- Accounts: Face ID or passkey only, no email or password. With the Wisdawn cloud (Supabase Auth passkeys, beta) the account is a permanent cloud user (anonymous sign-in + passkey) that opens on any device; until the owner switches on "Anonymous sign-ins" and "Passkeys" in Supabase, the account is made on the device and locked with the same key, and setup says so. The sign-in page tries the cloud passkey first. Existing email sign-in for old accounts (and the owner check) is kept.
- Wis knows the learner (age, school, hobbies, dream, study time) and answers questions about them; without the AI key it answers general questions from Wikipedia through `/api/knowledge`, with the source.
- New learners see the Wisdawn intro film after setup (ten scenes, personalised, music and narrator, skip any time); it is also in Settings.
- Space: a new plate of Earth's night side from orbit (NASA Earth at Night + Blue Marble, drawn in 2D by `scripts/worlds/night_earth.py`) with city lights, a blue atmosphere and a deep star field; the old orbit plate files were removed from `public/` (the script stays). Live: comets and a satellite cross the sky. Ocean: swaying light shafts, caustics and a school of fish.
- New Wis orb: a 3D shell of light points around a plasma core, orbit rings and a scanning band while thinking.
- Music: plays straight to the speakers (the iPad route through an audio element could stay silent), is louder and fuller (a soft pad under the piano, first notes at once), and the Control Center's bars follow the real output level. The Spotify, Apple Music and YouTube Music links are removed (owner's request).
- Scrolling down moves the side menu away; the island, Wis and the Control Center stay as bubbles on every page, Home included.
- Course-only: the reels feed and the Home plan show only the active course.
- The course menu scrolls when the list is long.

## 20 Dec 2026 (evening, round 2): Face ID and passkey only, wake words, one reel feed, courses, score, outfits

- Sign-in page: Face ID and passkey only (plus "Create my account", which opens setup, where each person's one account is made). Removed from the sign-in page: camera face sign-in, "set up Face ID for someone else", and "make a passkey here" (owner's request: Face ID and passkey only; keys are made in setup).
- Face ID fix: Wisdawn no longer opens a Face ID prompt by itself when the page loads (Safari refuses prompts that don't come from a tap, which looked like "Face ID is broken"). The cloud's sign-in challenge is fetched when the page opens, so one tap goes straight to Face ID, and the result opens either the cloud account or the device account.
- Face ID or the passkey is now asked before deleting everything, resetting progress, removing an account, or removing Face ID or a passkey.
- Wis: "Wis", "Hey Wis" and "Hello Wis" all work. On iPad, listening only starts after a tap, so the wake word now waits for the next touch instead of switching itself off; only a microphone the learner blocked turns it off. The Control Center's Wis tile has a "Say Wis" switch. "What's the weather?" gives the real weather (Open-Meteo) for the learner's place.
- Reels: one Instagram-style feed that mixes the course's fact reels, real NASA footage for the course and approved community videos; it starts at once (muted until the first tap). Removed: the "For you / Real videos / Community" tabs, the course and topic chips (space, ocean, moon…) and "Tap to start watching" (owner's request). Saved and Make are buttons at the top.
- Setup courses: Combos (World explorer, Future founder, Space engineer, Future doctor, Planet protector, Career ready), Languages, and Subjects and skills; up to 3 courses, the first is where Wisdawn starts. Royal is described as allowing 5 once payments are switched on. The course menu also stops at 3.
- Wisdawn Score (0–1000): knowledge, accuracy, mastery, consistency and breadth, from real activity only. On Home and on the owner's ID card.
- ID card: the back is now a clean scan code printed on a pearl card (no box or border), with the avatar in the middle; the front shows the Score.
- Control Center switches and "success" buttons are midnight blue instead of green. The time-of-day dial no longer throws a glow; a ring around it fills to the time of day.
- Avatar: the head and body breathe as one, so the neck never separates. New bottoms (shorts, skirt, dress, long coat) and colours, and 28 ready-made outfits (school uniforms, business suits, skirt suits, coats, lab coat, dresses, sports kits…), up to 20 shown for each age and gender. New avatars start dressed in an outfit that fits; accessories stay the learner's choice.
- `docs/IDENTITY.md`: Wisdawn's fixed identity (what it is, what it does, who it is for, what it promises, how it earns) and 20 features for founders, business people and employees, with sources.

## 20 Dec 2026 (night): the ID card on a lanyard; the top panel centred and the side menu fixed

- The Wisdawn ID card now hangs from a lanyard: the owner's Lanyard Badge component (`src/components/ui/lanyard-badge.tsx`, kept exactly as supplied, with two lint rules switched off in its header for its deliberate ref and effect patterns). Wisdawn's own faces (`src/components/account/lanyard-pass.tsx`): the front shows the avatar, name, Wisdawn ID, country, Score, serial and a small scan code; the back is a large scan code printed straight on the card with the avatar in the middle. Midnight-blue strap printed "learn · create · connect" and "WISDAWN ID". Drag to swing, flick to spin, tap or "Show back" to turn it over. Used on the profile and on shared card links.
- Scrolling: the side menu stays where it is (the change that hid it on scroll is undone, as the owner asked). Only the top panel folds away; the island, Wis and the Control Center stay as small bubbles.
- The top panel is balanced around the island: search and the stats on the left, the controls on the right, so the whole panel sits in the centre with the island at the exact top centre.


## 20 Dec 2026 (late): one tidy system, no emoji, Wisdawn One, Place, Face ID reasons

- No emoji anywhere in the interface. `src/components/ui/glyph.tsx` turns every emoji in Wisdawn's content into a Wisdawn icon (lucide line icons in a midnight tile) or a drawn flag; course flags are drawn flags or course icons. A unit test (`tests/unit/glyph.test.ts`) fails if any emoji in the code has no Wisdawn icon.
- More ("Everything in Wisdawn") is rearranged into Learn, Courses, Create and explore, Wisdawn One and Account. Removed from More (owner's request): the Discover group and Achievements. Wis AI is no longer repeated in More (it stays in the side menu). Achievements still save automatically and their page still exists; the profile's link to it is removed too, and earned badges show on the profile under "Earned".
- Wisdawn Royal is renamed **Wisdawn One** and rebuilt: up to 5 courses, unlimited Wis, Pro design and export without the "Made with Wisdawn" mark, longer and larger meetings, certificates, mock exams, personal practice, the whole library, offline learning and more, with monthly, yearly, family and schools-and-teams plans. Payments stay closed ("Opening soon") until a real payment provider's checkout links are set; nothing is charged before that.
- The account card is the **Wisdawn account** card (not an ID card): strap and chip say WISDAWN ACCOUNT, and the "Show front / Show back" button above it is removed (tap or swing the card to turn it). Wording in Friends, live classes and shared links changed from "ID card" and "Wisdawn Pass" to "Wisdawn account card".
- Control Center: "Background" is now **Place**; "Live city" is "Live details".
- Places: Edinburgh's castle, its walls and the Calton Hill monuments are now drawn standing on the rock and the hill (they looked as if they were flying). Edinburgh gained St Giles' crown steeple, the crags of the Castle Rock and the trees of Princes Street Gardens. Every place now has trees along its waterfront, matched to the country: palms in Dubai, Cairo and Kochi, cherry blossom in Tokyo, cypresses in Rome and Madrid, broad trees elsewhere (none in the desert or the tech city).
- No email anywhere: Settings → Wisdawn account signs in with Face ID or a passkey and can add Face ID or a passkey to the signed-in account; the email-code form is removed. The owner console's messages no longer mention email. The owner list is still checked on the server.
- Face ID: when Face ID or a passkey fails, Wisdawn now says why in plain words, with the device's own error name (for example NotAllowedError: the prompt was closed, timed out, or iCloud Keychain is off on the iPad; SecurityError: not on Wisdawn's own address; or the page is open inside another app's browser). Shown in setup, on the sign-in page and on the lock screen.

## 20 Dec 2026 (night, round 2): Campus, stricter setup, more courses, a friendlier Wis

- **Campus** (new, `/campus`, in the menu right after Courses; on phones it replaces Classes in the bottom bar): the learner's private space with six views.
  - Today: next classes, exams, deadlines and meetings; notices from their school's or university's own website; syllabus progress and the nearest exam; quick actions.
  - People: friends, private chats and groups, end-to-end encrypted on the device (ECDH P-256 + AES-GCM; the cloud stores only ciphertext), voice and video calls (WebRTC rooms; the friend gets a ringing message with Answer). Only accepted friends can talk; young learners only with other young learners.
  - Meetings: start now, join by code, schedule with a reminder and a copied invite link; Classes linked.
  - Desk: the Study Desk.
  - Syllabus: ready syllabuses (NCERT chapter lists for CBSE Class 10, Class 12 PCM and PCB after the 2023-24 rationalisation; a typical first year of engineering) or paste your own; every topic goes Not started → Studied → Revised; exam dates; "Ask Wis" on any topic.
  - Planner: month calendar of classes (weekly timetable), exams, deadlines, events, meetings and reminders, with Study Desk due dates included; reminders fire once at the chosen time.
- School and university updates: `/api/institution/news` reads the institution's public website (its RSS/Atom feed, or notice-like links on its home page). Private, loopback and link-local addresses and every redirect are refused; reads are time- and size-limited. Campus checks every 30 minutes while Wisdawn is open and notifies new notices.
- Menu tidy (owner's order to arrange everything): the side menu is Home, Learn, Courses, Campus, Practice, Reels, Library, Wis AI. Study Desk and Classes moved from the side menu into Campus and the More menu's new Campus group (they are not removed). "Friends" in More is now "Add friends"; chats are in Campus.
- Setup: every step is required, no Skip (gender, country, school with class and stream, hobbies, dream with your own words). The avatar follows the gender chosen: male avatars get men's hair, beards, trousers, shorts and coats; female avatars women's hair, skirts and dresses and no beard ("Prefer not to say" and Non-binary see everything). The account is made in setup with Face ID or a passkey; the new Wisdawn account card then drops in on its lanyard with "Start Wisdawn". The Face ID button uses the Wisdawn face-scan glyph and animates while scanning.
- More courses, with real lessons and projects: Mathematics, Physics, Chemistry, History, Study skills and Public speaking (3 lessons, 13–17 checked questions and a project each), and three new combos: Science stream, Exam ready, Future leader.
- Wis without the AI service: talks like a friend (how are you, feelings, exam nerves, jokes, thanks, who are you), does sums safely, and only uses the encyclopedia for real questions about the world, with a relevance check and cleaner two-sentence answers. Someone who may be in danger is pointed to people and helplines. With `ANTHROPIC_API_KEY` set on Vercel, Wis answers everything with the AI service.

## 20–21 Dec 2026 (night, round 3): ecosystem, Focus, Mac-style Settings, pen tray, Notes, more courses

- Ecosystem names: **WisMessage** (encrypted chats, groups, calls), **WisMeeting** (meetings), **WisWatch** (was Reels), **WisMusic** (Control Center music).
- Wisdawn IDs: the ID name stays letters only (amira.silverlark); every account also gets a unique **10-digit Wisdawn number** (digits only) from the cloud (`20261221000000_wis_number.sql`). Friends are found by the exact ID name or the exact number, or by scanning the account card; names can't be browsed. The card shows the number (a device number until the cloud gives one). Fixed: Friends and "Add from card" treated passkey accounts (no email) as signed out.
- Focus modes in the Control Center, as on a phone: Do Not Disturb, Study, Reading, Sleep, Personal, each for an hour, until this evening or until turned off. Alerts a mode doesn't allow are held back (Study and Reading let planner reminders through; Personal lets messages and calls through). The Focus shows on the Dynamic Island. The old 25-minute tile is now "Focus timer".
- Dynamic Island: shows the Focus that's on, the next class, exam or meeting within the hour (with a countdown), and incoming calls with Decline and Answer buttons (it opens by itself when a call rings).
- WisMessage: send photos, videos, files and whole folders (up to 24 MB each), encrypted on the device with the room's key before upload (`campus-files` storage bucket, room-only access). Campus rules (no adult content of any kind, no violence, bullying or sharing others' photos) are agreed before the first upload; any message can be reported (`chat_reports`, readable by owners only).
- Campus Notes: write, dictate (speech to text) or upload notes, PDFs, photos, videos and folders; stored on the device (IndexedDB) and read inside Wisdawn (PDF viewer, images, video, read-aloud for text).
- Planner: import a timetable or test schedule by pasting, speaking or uploading a text file ("Monday 9:00 Physics, 11:00 Maths", "15/01 Physics unit test") into weekly classes and dated exams with reminders. Syllabus: "Make my revision plan" spreads unrevised topics one a day until the exam, as 6 pm reminders. Today: a weekly report.
- Settings rebuilt like System Settings on a Mac: a sidebar with search, the Wisdawn Account at the top, and panes (Learning, Appearance, Sound, Notifications, Privacy and data, Library, About); on phones the list opens each pane. Removed (owner's order to make Settings professional and to use real Face ID only): camera face sign-in (blink-to-sign-in). Added: "Check Face ID on this device", which opens the device's own Face ID/Touch ID once and reports exactly what the device said.
- Smart board: an Apple-Notes-like pen tray (pen with pressure, fineliner, marker, eraser, pencil; tap the chosen tool again for thickness; colour ring with any colour; + for text, notes, shapes and graphs), floating over the page. Marker and pencil strokes are now one smooth path.
- Lessons: the Check step is now a **challenge round** (20-second timer, three lives, combo multiplier, points, one to three stars, bonus XP once, keys 1–3).
- Courses: grouped into seven categories (Languages; Sciences; Maths and computing; History and society; Life and career skills; Mind and strategy; Creative arts) with category tabs and search; four more courses with lessons and projects: Biology, Economics, Geography, Art and design (20 live courses). The "Wisdawn curriculum" catalogue of titles-only subjects was removed from the Courses page (owner's order).
- Visuals: light glass icons (soft colour per icon, bright rim, inner highlight) for Campus, Settings and course icons; natural rain (depth, varied angles and speeds, wind gusts) on the page and in the Control Center; a still hologram look for WisMeeting and call tiles only.

## 21 Dec 2026 (round 4): AI writing, timetable photos, image safety, payments, closed-app notifications, sharing

- **Writing Tools** (Notes, WisMessage, Study Desk): Proofread, Rewrite, Friendly, Professional, Concise, Summary, Key points, List, Table. Uses Wisdawn AI (`/api/write`) when `ANTHROPIC_API_KEY` is set, and on-device rules otherwise (typos, missing apostrophes, capitals, spacing, tone words, central-sentence summaries), labelled "on this device".
- **Timetable photo**: Planner, Import, Photo. Reads with Wisdawn AI vision (`/api/vision/timetable`) when the key is set; otherwise with the on-device text reader (Tesseract). Checked here with a printed timetable photo: all 4 lines read and parsed.
- **Adult image blocking**: every photo and video in WisMessage is checked on the device (NSFWJS MobileNetV2, bundled) before it is sent, and again after it is opened; blocked items aren't sent or are hidden. Nothing is uploaded for the check. Thresholds in `src/lib/image-safety.ts`.
- **Wisdawn One payments**: `/royal` is now `/one` (permanent redirect). Join buttons open Stripe Checkout (`/api/one/checkout`) when Stripe is set up; the signed webhook (`/api/one/webhook`) records the membership; `is_wisdawn_one()` turns on 5 courses and the member banner. Without Stripe the buttons say "Opening soon". No fake checkout.
- **Notifications when Wisdawn is closed**: Web Push with a service worker (`public/sw.js`), Settings, Notifications, "When Wisdawn is closed". New messages and calls send a generic notice (no message text) to the other members' devices via `/api/push/notify`, which checks the sender is in the chat. Needs VAPID keys (`node scripts/make-vapid-keys.mjs`) and the service role key.
- **Sharing**: a share sheet with a picture card (made on the device), the phone's own share menu, WhatsApp, X, Facebook, LinkedIn, Telegram, Save picture, Copy link and Email. Used by the account card and the end of each Challenge round.
- **Owner console**: a Services card shows which services are on (yes or no only) and what each still needs. "Royal customers" now reads "Wisdawn One members". The chess set "Wisdawn Royal" is renamed "Wisdawn Crown" so the old premium name doesn't appear anywhere.
- **Avatars**: exact copies of Apple's Memoji were not made (Apple's own design); the Wisdawn avatars stay original.

## 21 Dec 2026 (round 5): Liquid Glass icons and controls, no pink, 15 new languages, Writing Tools redesign

- **Liquid Glass icons** (from the owner's reference images): every app icon tile is now a light glass body with a soft bloom, a sharp rim along the top and bottom, and the symbol in two layers (a frosted slab behind a crisp white line). Used in the menu rail, the phone tab bar, the More menu, Settings, Campus, course tiles, Writing Tools and notifications. Colours are light blues, teal, green, violet and amber.
- **No pink**: every pink and magenta in the interface was replaced (island colours for English, French, Technology, Human body and the studio; rings, sunsets, buttons, hearts, the teen theme). Pen colours and highlighter colours that people choose for their own notes are kept.
- **Glass controls**: switches sink into the surface and the knob turns into a clear glass lens while pressed; notices now drop in under the top bar as glass banners (icon, title, "now", text). The selected place in the menu is a clear glass lens at night.
- **Long names fit**: the account card (front and back), the shared card, Settings (sidebar and account card) and the profile heading shrink long names to fit; Home greets by first name. The Settings sidebar no longer spills over the page with a long name. On small phones the island is narrower so the top bar's buttons all fit.
- **Writing Tools redesign**: a glass panel with "Describe your change" (Wisdawn AI), Proofread and Rewrite as big buttons, tone rows and shape rows with glass icons; the result marks the words that changed, with Replace, Try again and Copy. Proofreading on the device now fixes missing apostrophes (cant, dont, im).
- **15 new language courses**, each an A1 starter unit (three lessons and a unit review, in the language's own script with a "say it" guide): German, Italian, Portuguese (Brazil), Arabic, Hindi, Malayalam, Tamil, Japanese, Chinese, Korean, Russian, Turkish, Indonesian, Swahili and Dutch. Pages at `/languages/<name>`, lessons at `/lesson/<code>/...`. New drawn flags: Germany, Netherlands, Russia, Indonesia, Türkiye, South Korea, Kenya. Courses without their own painted city yet use the modern city.
- **Avatars**: exact copies of Apple's Memoji were not made (Apple's own design).

## 21 Dec 2026: the domain is wisdawn.duckdns.org

- `src/lib/site.ts` holds the address (`NEXT_PUBLIC_SITE_URL` overrides it). Page previews (`metadataBase`), shared cards, QR codes on account cards, meeting and class invites, reel links, certificate links and certificate signing (did:web on the live site) all use it.
- `CANONICAL_HOST=wisdawn.duckdns.org` in Vercel sends every visit to wisdawn-mu.vercel.app to the same page on the new address. It is off until the owner sets it, so the old address keeps working while the domain is being connected.
- Owner steps: DuckDNS A record to Vercel's IP (no IPv6), add the domain in Vercel, Supabase Auth Site URL and redirect URLs, Supabase passkey relying party, Stripe webhook URL.

## 25 Dec 2026 (launch day): owner console, passkey-only accounts, WisMeeting invites, Wis as a friend, Smooth mode

- **Address**: back to https://wisdawn-mu.vercel.app only (the duckdns plan is dropped).
- **Owner console** for the account @naseem.livelypine, checked by the database (`is_app_owner()`, table `app_owner_accounts`), never by an ID typed in the browser. Settings shows "Owner console" to the owner. Tabs: People (everyone who uses Wisdawn, live: name, Wisdawn ID and number, age group, country, last active, joined, friends, Wisdawn One; search, filters, export), Setup check, Services, Poster studio, Brand kit, This device.
- **Setup check** (`/api/setup-check`, yes/no only): Supabase anonymous sign-ins, passkeys, database tables and functions, files storage and the owner row. On 25 Dec the live Supabase project reported anonymous sign-ins OFF and passkeys OFF, which is why accounts stayed on one device and friends/WisMessage couldn't connect.
- **SQL**: `supabase/RUN_ME.sql` is now truly safe to run again (tested twice and on a fresh database in a local Postgres 16 with a Supabase-like auth schema). Fixed: re-running failed on the handle-shape constraint and on find_people's return type; find_people crashed for any search that wasn't a 10-digit number (SQL doesn't short-circuit the number cast). Tested in that database: the owner sees people and stats, another account sees nothing; search by ID name, @name and spaced number; friend request, accept, a message read by the friend.
- **Accounts**: email sign-in code removed; progress now saves to the account automatically (no sync password) and comes back on a new device after Face ID sign-in; older password saves can still be opened. The device remembers the last account ("Welcome back, Face ID").
- **WisMeeting**: Invite people (friends list, search by Wisdawn ID or number, Add friend), "Start and invite", invites for scheduled meetings; the invite arrives in WisMessage and rings the friend's device (Dynamic Island, notification). TURN relay support for strict networks (`/api/ice`: Cloudflare Realtime TURN or any TURN service).
- **Wis**: a new friend engine (`src/lib/wis-friend.ts`): greetings in many languages, how are you, feelings, Wis's own favourites, remembers your name and likes on this device, jokes, riddles you can guess, fun facts, coin, dice, rock-paper-scissors, recommendations, follow-ups. "Hey Wis" alone is a hello (it used to open the help list) and "thank you" gets a reply. Friend is the default Wis mode (with the AI key it's told never to turn small talk into a lesson).
- **Smart search**: the top search no longer sends everything to the dictionary ("hello" used to open the dictionary entry): pages, courses, people (ID or number), questions and talk (to Wis), and single words (dictionary).
- **Smooth mode** (Settings → Appearance, on by default): the painted city's 100+ twinkling windows, festive bulbs, the turning Eye and boat ripples hold still (they repainted large drawings every moment), the river reflection never animates, glass blurs are lighter; rain no longer reads styles every frame; the river draws at 20 frames a second. In a test on an iPad-sized screen with a slowed processor, running animations fell from 246 to 50 and the courses page's slowest frames from 1150 ms to 183 ms.
- **Avatars**: Wisdawn's own avatars get a soft 3D look (rounded light, forehead and cheek highlights, a shine on the nose, the fringe's soft shadow, a soft shadow under the chin). Apple's Memoji designs were not copied.
- **Courses audit**: all 39 courses open; every language starts its first lesson; all 55 subject lessons load with their content (checked one by one).
- **Later on 25 Dec**: WisMessage is renamed **WisTalk** (chat, voice and video calls in one place). The account card's QR codes are on the back only, two of them: "Add me" and "WisTalk me" (finds the person in WisTalk); the front shows a contactless mark and "Turn over to connect". Opening someone's card for the first time on a device plays a short "You just met" moment (two lights meet and ripple out, their avatar and name rise in; tap to skip; calm with reduced motion). **Offline**: a network-first service worker keeps visited pages, the app's code and pictures on the device, so Wisdawn opens and lessons run with no internet (tested: /courses opened offline after one visit; a page never opened shows a clear offline page); it never caches API answers, chats or account data, and shows "You're offline" / "Back online". Setup check now tells a wrong server key apart from missing tables; new Supabase secret keys (sb_secret_…) are sent on the apikey header only. The Settings rows for the account card and the owner console sit inside a proper group.
- **WisTalk gets its own place in the menu** (`/wistalk`): chats and groups with a search box and a Chats/Groups switch, voice and video calls, end-to-end locked, real friends only (added by Wisdawn ID or card). **Campus is for learning only**: its tab is now "Study groups" (group chats for classes, projects and revision) and WisMeeting for study meetings; personal chats moved to WisTalk. The account card is back to **one QR code, on the back only** (the front has none). Notifications and Wis ("open my chats") go to WisTalk.
- **IDs move to the cloud unchanged**: assign_wisdawn_id(display, wanted) keeps the Wisdawn ID the device already shows when nobody else has it (tested in a local copy of the database: @naseem.livelypine kept; a second account asking for it gets a new ID; old one-argument calls still work).

## 25 Dec 2026, launch round (final order)
- **Automatic updates**: open pages check /api/version every 5 minutes and on return; a newer build switches over by itself on the next page opened, or after a minute away (never in lessons, tests, calls, meetings, setup or while typing). "Update now" in the notice; Settings > About > Version shows the build and a manual check. The service worker is never cached.
- **Formalities**: privacy policy and terms rewritten for cloud accounts, WisTalk, the owner console, payments and AI; new Child safety and Help and feedback pages; robots.txt, sitemap.xml, share image (opengraph-image) and share metadata; security headers (nosniff, frame protection, referrer, permissions, HSTS; no x-powered-by).
- **Help and feedback** without email: /api/feedback stores messages in `feedback` (server key only), the owner reads them in Owner console > Messages. The unowned support@wisdawn.app address was removed.
- **Delete account**: Settings > Wisdawn account > Delete account (type DELETE + Face ID) removes the account, its files and every linked row (/api/account/delete, account_files()).
- **Eight new country scenes**: Rio, Beijing, Seoul, Moscow, Istanbul, Bali and Jakarta, Kilimanjaro and Nairobi, Amsterdam; the Portuguese, Chinese, Korean, Russian, Turkish, Indonesian, Swahili and Dutch courses now use them instead of the tech city.
- **Place-aware weather**: Auto weather follows the climate of the place behind the page in three-hour spells (lib/climate.ts), identical in the first-paint script and the app (unit-tested).
- **WisMovie theatre** in WisWatch: Cinema (curtains, seats) and Planetarium (dome under a turning sky), with 4D effects (room light from the film's colours, rumble on deep sounds, light in the air). Tested with a local test film: plays, switches modes, 4D toggle keeps the sound, next film, Esc.
- **WisTalk list**: last-message previews and times, newest first, unread counts kept across reloads and while away, unread badge on WisTalk in the menu. Previews stay on the device (never in the cloud copy).
- **Page transitions**: pages dissolve and rise into focus (React ViewTransition), lighter in Smooth mode, a fade with Reduce motion.
- **Teaching style** for subject lessons: guess first, one idea at a time with a think-about-it moment, the reveal, and real-life examples as cards to turn over.
- **No sign-in prompts**: WisTalk, friends, WisMeeting invites and card scans share one account gate. Accounts made in setup stay signed in; a cloud account opens with one Face ID tap ("Continue as @id"); a device-only account moves to the cloud with one tap, keeping its ID. Setup buttons read "Use Face ID" / "Use Passkey"; the login page offers "I'm new to Wisdawn" instead of "Create my account".
- **WisTalk profiles**: typing a Wisdawn ID or number in WisTalk's search shows the real profile with Message, Voice, Video and Meet (or Add friend / Accept); the chat header opens the profile and has a Meet button.
- **WisMovie library**: Earth in 4K, Deep space, The Sun, Oceans shelves from NASA's library; HD (~large) by default, 4K original when NASA published the film in 4K; the planetarium shows space only.
- **Arabian desert**: dromedary caravan with riders on a lead rope, swaying as it walks; date palms with ringed trunks, arching fronds and date clusters; an oasis pool.
- **Speed**: measured on a 4x slowed CPU, rainy Home went from 3 s stalls to a steady 100–133 ms worst frame; WisWatch from 234 running animations to 33.

## 25 Dec 2026, speed pass (whole app)
- Measured all 83 app pages on a 4x slower CPU in Smooth mode: median worst frame 67 ms, median 29 fps.
- Fixed the slow ones:
  - Study Desk: the full-screen snow repainted every frame; it now moves as a layer (6 → 27 fps).
  - Profile: the glass logo re-measured the page every frame (31% of all work); it now uses a ResizeObserver and, in Smooth mode, plays once instead of looping. The account card's physics sleeps when at rest or off screen and wakes on touch, flip or resize (tested: flips to the QR side and swings after sleeping).
  - Space and ocean worlds: automatic resolution control lowers sharpness when frames slow down and raises it again when there is room.
  - Dust in section worlds moves as a layer too.
- Navigation between main pages: about 0.2–0.3 s at normal speed.
- Played the first lesson of all 19 language courses and English from start to finish: every one reaches its completion screen with no errors.
- New-user wording translated: "I'm new to Wisdawn" in Hindi, Malayalam, Tamil, Arabic, Spanish and French.

## 25 Dec 2026, after the database went live
- The owner ran supabase/RUN_ME.sql on production (20 tables, RLS on all). Anonymous sign-ins and passkeys are still off in Supabase Auth.
- **Security fix**: RUN_ME no longer makes the holder of @naseem.livelypine the owner (a public ID is not proof). The ID is reserved (reserved_handles; assign_wisdawn_id never grants it), and the owner is set with `select public.make_owner('<account code>');` in the Supabase SQL editor, which only the dashboard can run. The Owner console shows the code and the line to a signed-in person under "I am the owner"; everyone else sees only a locked page (no numbers, no setup details).
- **Owner powers** (all checked by the database): Overview with 30-day growth chart (new accounts, last-seen, message counts), People with pause (7 days, 30 days, until restored) and restore, Reports (handled, delete message, pause sender), Announcements to everyone (banner in the app), Messages, Setup check. A paused account can still read but can't send messages, ask for friends, make groups or post reels (RLS); WisTalk tells them why.
- **Message rules** on the device before sending: respectful romance between adults is fine; explicit sexual content, requests for intimate photos, threats and self-harm encouragement are stopped; under-18s also can't send flirting, phone numbers, addresses, other-app handles or meet-up requests. Terms and Child safety updated.
- **Card page**: /card without a shared link shows your own Wisdawn account card instead of "No account here".
- **Interface language**: 11 more interface words (Campus, search, Settings and its sections, Close) in all 31 app languages; Settings explains that the app language is separate from the languages you learn.
- Tested locally (fresh database, RUN_ME three times): an account asking for @naseem.livelypine gets a different ID and can't run make_owner; make_owner gives the owner the list entry and the ID; pause blocks friend requests; restore lifts it; non-owners get "owner only".

## 2026-12-25 — Launch directive round
- Speed: background helpers (weather engine, reminders, update notice, banners, offline cache) load after the page is ready; top menu panel no longer folds on scroll and the island no longer rotates by itself (fixes the panel opening/closing on its own).
- Institutions: worldwide universities list (Hipo, 10k+), Wikidata schools and colleges with spelling tolerance and acronyms; "My school isn't listed" form (name, type, country, state, city, optional website shown as added by the learner, never as official); role (student / teacher or staff), year, course, section/department, academic year, term system and graduation year.
- WisTalk: Wisdawn Connect card (copy/share ID, accept/decline requests), encrypted voice messages, typing and online status over private Realtime channels (migration 20261225040000_talk_live.sql).
- Avatar: new Wisdawn Persona 3D-style portrait for every bust avatar; top-right avatar opens a centred account panel on tap and the avatar studio (/avatar) on triple tap.
- Festivals: region-aware calendar (Christmas, New Year, Eid, Ramadan, Diwali, Holi, Lunar New Year, Onam, national days and more) with native-language greetings and original animated illustrations.
- Calmer icon colours: one blue/indigo family instead of rainbow hues.

## 2026-12-25 — Launch fixes (afternoon)
- WisTalk: added to the phone/iPad bottom bar (it was only in the desktop menu and More), the Friends page and the profile menu; clear "couldn't connect" and "database update needed" states with Try again.
- Account deletion: the deleted account is now also removed from the device (progress, avatar, chat key), so it can't come back; deletion works without the server key through delete_my_account() (migration 20261225050000).
- Top menu panel and the top-bar avatar restored exactly as before (scroll fold, island activities, avatar opens the profile); the avatar tap panel was removed. Avatar studio is reachable from the profile menu.
- Avatar: Wisdawn Voxel, a blocky 3D avatar of Wisdawn's own design, for every bust avatar (replaces the Persona drawing).
- Payments: Wisdawn receipt printer; Stripe invoice.paid writes payment_receipts (migration 20261225060000) and Wisdawn One shows "Your receipts".
- Icons: Apple-style colour for each part of Wisdawn. Time of day: changes play as a time-lapse through each phase, with blending colours.

## 2026-12-25 — Evening: owner ID, smart board eraser, avatars at scale
- Owner: the owner console's "I am the owner" line now gives the permanent ID @wisdawn.founder (make_owner already took the ID as its second value; tested locally: assigned, reserved, refused to others, not callable by app users).
- Smart board: precise eraser (cuts only the touched ink; lines, arrows, boxes and circles become cuttable strokes; text, notes and graphs go whole), "Erase part / Erase whole" and three sizes, a round preview at the real size, one undo step per eraser drag, faster drawing (cached page). New page ops setPage and batch.
- Avatars (founder's 3D Avatar Studio, merged from GitHub): every small avatar is now a picture drawn once by one shared hidden 3D renderer (was one WebGL canvas per avatar, which breaks after ~16 and slows pages); three.js loads only when needed. Avatar Studio adds undo/redo, Surprise me, reset, male/female base and front/side/back views, and loads the founder's GLB models from public/assets/avatars/manifest.json when they are uploaded (built-in character until then).
- Verified: every database function call (31) matches RUN_ME.sql names, parameters and permissions; every table used has RLS and policies; both storage buckets exist.

## 2026-12-25 20:35 IST: Night-time Control Center fix, phone stop screen, name only
- Fixed: at night the sky icons' star layer (`.cc-sky-night::before`, absolute inset 0) spread over the Places panel and the Control Center because the icons were not positioned, so every tap there was swallowed. Skies are now their own positioning box (in the components layer, so `absolute` still wins) and the star layer ignores taps. Verified: Places opens, "Explore places around the world" lists every country, search finds Japan, travelling to Tokyo changes the place, on desktop and phone size, no errors.
- Changed (requested): phones now get a screen that cannot be dismissed, "Wisdawn doesn't work on phones", with the link to copy. The old "Continue on this phone" button is removed. Tablets (shorter side 600px or more), laptops and desktops are unaffected.
- Changed (requested): the "Learn by doing, in every course" tagline is removed everywhere (landing page, page titles, share image, app manifest, intro film slide title). The name shows as just "Wisdawn".
- The /owner "I am the owner" line now also removes any other account from the owner list before making the signed-in account @wisdawn.founder.
- Checks: npm run check (0 errors), build OK, vitest 72 passed, Playwright 12 passed.
- 20:45 IST (requested): the phone screen no longer shows the address or a "Copy the link" button; it shows only the message.

## 2026-12-25 21:45 IST: Owner console hologram and locks, hidden console, IDs, island, board tray, meeting codes, fixed worlds, no pink
- Owner console: every touch draws a hologram flash (iridescent edge, scan line, grid, ripple) in its own layer; number tiles tilt toward the pointer, count up to the real value and carry their own tinted glass (class `oc-tile`; `.holo-tile` already belongs to WisMeeting video tiles). Tabs have Apple-style coloured icons, panels rise in, number keys 1 to 0 switch tabs. New Insights (last 7 days against the week before, best day, seen per day, share with an ID, share on Wisdawn One) and a 30-day CSV download, all from owner_stats and owner_growth.
- Doors closed: the console re-checks ownership with the server every minute and on tab focus; it locks after 10 quiet minutes and opens again only with a passkey/Face ID sign-in that the server confirms as the owner. /api/setup-check now answers only the owner (Bearer token checked with is_app_owner). Non-owners get the normal 404 screen on /owner with the tab title "Wisdawn"; /owner removed from robots.txt; menus and search already hid it.
- Wisdawn IDs: fixed IDs being made from the placeholder name "Learner" (IdSync ran at sign-in, before setup saved the name). IdSync now only reads the cloud ID after setup; assignWisdawnId refuses the placeholder; supabase/FIX_IDS.sql (migration 20261225090000) replaces placeholder IDs with ones from the real name and fills the profile name. Tested on local Postgres. The "@" before IDs is removed everywhere; new WisdawnIdChip and two-tone IdText.
- Dynamic Island: the first-frame placeholder had no rounded corners and was 2px short, so a reload showed a square box. Fixed.
- Smart board: new light glass pen tray, tools drawn in full, eraser no longer pink, marker visible, thickness and colour buttons next to the tools, matching menus. Eraser test still passes.
- Meetings: "Meeting code" card makes a code first (shown as K7QM-2XPA), copy code or link, start, or make a new one; scheduled meetings get their own copy-code button.
- Space and Oceans keep their world behind every feature (desk, library, classes, reels no longer swap scenes); a world pinned in Settings still wins.
- No pink: 28 pink colours replaced (festival art, subject colours, avatar blush, board notes, reader highlight now orange, Wis orb, chalk); only flag and vehicle reds remain.
- Checks: npm run check (0 errors), build OK, vitest 72, Playwright 12, crawl 92 pages (11 known /admin and /design 404s).

## 2026-12-25 22:50 IST: Full audit (courses, languages, lessons), person profiles, passkeys carry the Wisdawn ID
- Audit, all run locally: 350 course pages (39 courses x Home, Learn, Practice, Courses, Speak, Words, Review and each course's own page): no crashes, no console errors, no broken files, no overflow. 31 interface languages render Home and Settings with the right lang and direction, no errors; translations complete for the 40 core strings (the rest of the app is English in every language). First lesson of all 18 short courses plus English opens and plays. New scripts/check-courses.mts (in npm run check) validates every short course and subject: 18 courses, 120 lessons, 1197 exercises; 29 subjects, 85 lessons, 201 questions; 0 problems.
- Fixed: world-language lessons (/lesson/de/... etc.) and /languages/<id> were treated as English (courseOfPath), switching the app to the English course; now each maps to its own course. /learn sends a learner who isn't taking English to their own course page.
- Fixed: in right-to-left languages English text showed its punctuation at the start; lines now take their direction from their first letter (unicode-bidi: plaintext).
- Owner console: hologram restyled in Wisdawn's own colours (island rim conic, brand violet/blue glow); live date and time to the second; tapping a person opens a full profile from the new owner_person function (account, Wisdawn ID and number, account code, sign-in method, joined/last signed in/last saved, profile, Wisdawn One plan and payments, activity counts, safety, friends) with pause/restore. Message text and progress stay locked and are never shown.
- Passkeys: every new passkey is named with the account's Wisdawn ID (display name "Name (ID)"); the key stays bound to the account code. Unit test added.
- Supabase: supabase/LATEST_UPDATE.sql bundles the ID fix and owner_person (run once). Tested on local Postgres.
- Checks: npm run check 0 errors, build OK, vitest 75, Playwright 12.

## 2026-12-25 23:15 IST: No fake people anywhere, real league, WisTalk profiles published automatically, contact-card profile view
- Removed the made-up "practice rivals" (14 invented names with invented XP) from the weekly league on /leagues and the Home rail. New real league: league_weeks table (closed) + league_submit / league_board (migration 20261225110000): signed-in learners publish only their week's XP and race real learners of their own age group (children with children, teens with teens, adults with adults), first name and Wisdawn ID only; suspended accounts left out. Signed out, the league honestly shows only the learner. Tested on local Postgres (ranking, XP never goes down, old weeks refused, age groups apart).
- Lanyard badge defaults no longer carry an invented person. Swept screens for invented counts, ratings, testimonials or people: none left (admin/design pages with sample figures stay 404 in production).
- WisTalk: the public profile (name, avatar, level, country, age group) was only sent when the Friends page was opened, so people showed in WisTalk without their avatar or age group (which decides who may chat). New ProfileSync publishes it after sign-in and whenever it changes, keeping the "findable" choice. Clearer message when a friend's chat lock isn't made yet.
- WisTalk and Friends search: results are rows; tapping opens a contact-card profile (avatar grows into the header with a spring, name, ID, Wisdawn number, level, country, copy buttons) with Add friend / Accept / Request sent / Message, Voice, Video, Meet. Escape and Close work; focus moves into the card.
- supabase/LATEST_UPDATE.sql now holds the ID fix, owner_person and the real league (one run). Applies cleanly on a fresh database.
- Checks: npm run check 0 errors, build OK, vitest 75, Playwright 12, crawl 92 pages (11 known 404s).

## 2026-12-26 07:20 IST: One account per person, ID reveal with QR, simpler sign-in, legendary intro, modern WisMovie
- One account per person: "Add an account" removed from Settings (older extra accounts on a device are still listed so they can be removed); the sign-in page offers "Create your Wisdawn" only on a device without an account; the delete dialog offers an encrypted backup first, to restore into a new account. Honest limit: without email or phone, one account per person is enforced per device.
- Account flow: the intro page's Start goes straight to setup on a new device (sign in on a device with its account). Setup's last step now reserves the Wisdawn ID in the cloud first (anonymous account + assign_wisdawn_id, founder claim kept), reveals it (letters decode inside rings of light) with the account's scan code (QR, avatar in the middle), then locks it: Face ID/Touch ID/Windows Hello, Wisdawn Face (camera) or a passkey, each made then and named with that ID. Walked through end to end with a virtual authenticator.
- Sign-in page: a device with its account shows the account (avatar, name, ID) and one button, "Open with Face ID" (or Wisdawn Face, or passkey); "Use a passkey from another device" is a small link. A new device: "Create your Wisdawn" or "I already have a Wisdawn account".
- Fixed: the launch fresh-start reset wiped a brand-new visitor's in-progress setup and sent them to the start page (it treated setup's temporary account as old data). It now acts only on a finished profile, a named account or a cloud session.
- Intro film: plays in silence (music pauses and comes back after; narrator optional). New opening: thousands of stars fly in from deep space across the whole screen and assemble into "Wisdawn" with a burst of light and a shockwave, then shimmer as a constellation (canvas, reduced motion shows the word). Drifting aurora and star field behind every scene; finale with the Wis orb in rings of light. The feature cards and the essay-writing scene are unchanged.
- WisMovie: planetarium removed (requested). Modern cinema: screen powers on with a beam of light, WisMovie opening title with a cinematic whoosh and boom (Web Audio, follows the mute button), LED-lit recliner rows, "Up next" poster strip, shelves in the top bar: Earth in 4K, Space discovery, Black holes, Galaxies, the Sun, Mars, Oceans (real NASA films).
- Checks: npm run check 0 errors, build OK, vitest 75, Playwright 12, crawl 92 pages (11 known 404s).

## 26 Dec 2026: games, events and deeper subjects
- Speed Round (/games/speed) for every course; subjects with few questions play a sprint with a time bonus scaled by right answers.
- Weekly event (five themes, changes every Monday) and a daily "Play a Speed Round" mission; cards on Practice, chess Practice and Home.
- Language rounds: listening questions play their sound (only when the device has a voice for the language), meaning questions are read, and every world language adds both directions of the words it teaches. Emoji in content render as Wisdawn icons.
- Subjects: every lesson now checks at least four things (121 to 220 questions, src/data/subject-checks.ts).
- Badges count lessons in every course (they counted English only); new: Explorer, Quick off the mark, Lightning, Speed regular.
- Content checker no longer counts the ten extra subjects twice: the real catalogue is 19 subjects, 55 lessons.

## 26 Dec 2026: passkeys fixed
- Setup now saves the person's name on the device account in the cloud path (it stayed "Learner", which hid the account on the sign-in page); old accounts are repaired from the learner profile (IdSync).
- The device remembers that its account lives in the cloud (markCloudAccount), so a signed-out account signs in with its passkey; the WisTalk/Friends gate never makes a second cloud account or a second passkey, and no longer opens empty anonymous accounts in the background.
- Sign-in challenges refresh before they expire; an expired or missing challenge asks for one more tap instead of a wrong "not on this device" message.
- Wrong Supabase passkey site (relying party ID) is detected before the device refuses, with the exact setting to change, shown on the sign-in page, the gate and the owner's setup check ("Passkeys on this address").
- Tested against a stand-in for the Supabase passkey service with a Chrome virtual authenticator: setup creates the cloud key with the right ID, sign-out, then "Open with my passkey" opens Home.

## 26 Dec 2026: the games arcade
- /games: Speed Round, Word Match (/games/match: six pairs from the course, against the clock, stars for no mistakes, fastest time kept) and Daily Five (/games/daily: five seeded questions, the same for everyone that day, one try, shareable result strip). Chess links to its own games. Games is in the main menu.
- Records per game (learner-store GameStats: speedPlays, match, daily); every game counts for the streak, "Play a game" mission and Game Week.
- New badges: Sharp eyes (Word Match in 30 seconds), Every day counts (Daily Five on 5 days).

## 26 Dec 2026: learning by doing, and the account card
- Every subject lesson has a "Do it" step: a real task (steps to tick, notes saved with the account in LearnerState.work, +15 XP once). Tasks in src/data/subject-practice.ts; heat or tools always "with an adult".
- Ten new hands-on labs (src/components/subjects/labs-more.tsx): percent, ratio, motion, forces, Ohm's law and cost, pH scale, supply and demand, longitude and time zones, rule of thirds, inflation. 22 of 55 lessons now have a lab (was 11). Shared lab parts in lab-parts.tsx.
- Setup's account step: a tilting account card with foil light, avatar, name, decoding ID and scan code; a three-step strip; one big recommended lock for this device (Face ID, else passkey) with the other two below.
- Fixed a missing colour token: "good" classes (right answers, ticks) did nothing; they use "ok" now (29 places).

## 26 Dec 2026: passkeys, second pass
- Live check (/status, public, cached a minute): the Supabase sign-in service answers, passkeys are on, and the passkey site is wisdawn-mu.vercel.app (correct).
- When the cloud refuses a new key, that same key now locks the account on this device (adoptKey, recognised by its user handle); before, Wisdawn asked for a second key right after a network wait, which Safari refuses.
- The registration challenge is refreshed before it expires while setup stays open, so a late tap still makes the key in the cloud.

## 26 Dec 2026: the real cause, Supabase blocked in India
- The founder saw "connecting" everywhere in Safari and Chrome. Indian internet providers have DNS-blocked *.supabase.co since February 2026, so browser calls to the project hang; server calls from Vercel work (the /status page confirmed passkeys are on and made for wisdawn-mu.vercel.app).
- The browser now reaches Supabase through Wisdawn's own address: /sb/* is rewritten to the project (next.config.ts) and the browser client's fetch sends every Supabase call there (src/utils/supabase/client.ts, viaWisdawn for signed file links). The session cookie name and passkeys are unchanged.
- Still direct: realtime (WisTalk live messages, calls, meetings) uses a WebSocket that Vercel can't forward. Fix later with a Supabase custom domain or a WebSocket-capable proxy.

## 26 Dec 2026: scanning an account card works everywhere
- Every card's scan code now opens /connect (public, any device). Before, it opened /card, which phones blocked and which sent any device without an account straight to setup, losing the person who was scanned.
- /connect shows the person's card. Signed in: add them. New here: "Create your Wisdawn" or "I already have a Wisdawn account"; Wisdawn remembers the card (lib/pending-connect.ts, a week) and offers "Connect with {name}?" once they're in (PendingConnectPrompt). On a phone: the card, the ID to copy, and where to open Wisdawn.
- Old /card?n= links forward to /connect; the in-app scanner reads both.
- The WisTalk/Friends gate never makes a nameless account on a device without one ("New to Wisdawn? Create your account"); "@" removed from its button.
- The phone notice re-checks on every page change.

## 26 Dec 2026: the new Wisdawn logo
- Chosen by the founder from five options (option 5, "3D animated, blue"), then polished: a glossy 3D W (ice-white through blue to violet, real depth, gloss and glints) in a soft spotlight above a dawn-lit horizon, under a drifting aurora, on a midnight squircle with a fine double rim.
- One logo everywhere: the shared Emblem (components/art/brand.tsx), the favicon (src/app/icon.svg, favicon.ico), install icons (public/icons, maskable full-bleed), the Apple icon, the share picture, the menu's glass animation and the account card in setup.
- Motion (globals.css .wis-logo, 36 px and up): pops in with a small bounce, the aurora drifts, pointing lifts it and sends a shine across; still with reduced motion.
- Replaced: the old W app icon (two interlocking V's on blue) and the dawn-over-the-sea emblem; the wordmark's sun dot is now a small diamond of light.

## 27 Dec 2026: camera fixed, password sign-in, polished logo
- Wisdawn Face: the camera turned off the moment scanning began (the effect re-ran on each phase change and its clean-up stopped the camera), so the picture went black. Each start is now one session that runs until the scan ends or the sheet closes; clear messages for a busy or missing camera. Tested with a simulated camera: live and playing after 8 seconds.
- Password sign-in, still no email: lock the account with a password in setup or Settings, sign in with Wisdawn ID + password on the sign-in page (and from the chats/meetings gate). The server (/api/password, service key) attaches a private login name made from the Wisdawn ID on Wisdawn's own address and confirms it, so no mail is sent; Supabase keeps the password hashed. The status page shows whether the server key is set.
- Passkey "connecting": the browser's phone step (QR, then Bluetooth) is the OS's; Wisdawn now explains it where it happens and in the error, and always offers the password instead.
- Logo: a glowing ring platform under the 3D W, a third aurora band, deeper shadow and brighter glints; the ring pulses gently.

## 27 Dec 2026 (later): Wis wakes reliably, speaks naturally; pro face scan; cel-shaded logo
- "Hey Wis" / "Wis": the listener now uses live (interim) results, so Wis comes the moment it hears its name, also in Safari; accepts the usual mishearings ("wiz", "whis", "wes", and "with"/"this"/"wish" only at the start); restarts at once when the browser stops listening, also after switching tabs (it used to stay off); backs off when the speech service is unreachable; listens in the person's own English (en-IN, en-US). Safari explains Dictation when it's off. A small glowing dot shows Wis is listening, and the orb offers "Turn on Hey Wis". Tested with a simulated speech engine: "hey wiz who is your founder", "wis" then "what time is it", and "hey with" then "who made you" all open Wis and answer; "I wish I could go" does not.
- Founder: Wis says "Wisdawn was founded by Naseem." everywhere (built-in answer and AI instructions); the AI is told to share nothing else about him.
- Voice: Wis picks the clearest, warmest natural voice on the device (novelty and robotic macOS voices are never used), speaks slightly brighter, and the Wis page has a voice picker with "Hear it". Spoken replies are short, natural sentences without lists or links; captions under the orb show what you said and what Wis says.
- Status page: a "Wis AI" row checks the AI key and model for real (no tokens used).
- Wisdawn Face: the spinning gradient ring is replaced by a lens bezel of 72 fine ticks that light up step by step, corner brackets that follow the face, and a soft scan line. (The green Pac-Man seen in test pictures is Chrome's built-in fake camera used by automated tests, not the app.)
- Logo: glints (the white dots) removed; cel-shaded W with a crisp light band, crisp shade and bright rim light, a fine instrument dial that turns slowly behind it.
- Follow-up: the logo is now the W alone (dial lines and the ring under it removed). Wisdawn Face uses midnight blue for "done" (ticks, overlay, Face ID glyph); no green left in the face flow. Screenshot checked with a neutral stand-in camera picture.

## 27 Dec 2026: multi-provider AI gateway
- New `src/lib/server/ai/` gateway (Gemini → Groq → OpenRouter → Anthropic), see `docs/AI_GATEWAY.md`. Wis, the tutor, Writing Tools, timetable photos and AI reels use it; the old direct Anthropic calls are gone (only the adapters call provider APIs).
- Kept: Wis's instructions and founder rule, learner context, guide modes, voice mode, screen context, history, the SEARCH/SOURCES stream protocol, the 503 built-in fallback.
- Added: adults-only Gemini (Google's terms), personal context withheld from free tiers, honest "no live search" note plus a Wikipedia lookup with a cited source, per-visitor limits, owner-only `/api/ai/health` and the owner console panel, an hourly real test answer on /status (no provider names), privacy page update, `scripts/ai-smoke.mts` for real keys.
- Tests: 21 new mocked gateway tests (102 total) pass; `npm run check`, build, smoke (571/584 routes 200, the rest intentional redirects/404s) and Playwright (12) pass. Not yet verified with real keys in production.
- Wisdawn Face: full-screen guided set-up in midnight blue (intro with the face glyph and Get started, a large camera circle whose tick bezel lights step by step and glows toward where the head turns, a Done screen). Fixed the camera circle being opened before it appeared.

- Razorpay for Wisdawn One (Stripe untouched): `src/lib/server/razorpay.ts`, `/api/one/razorpay/order|verify|webhook`, a "Pay with UPI or card" checkout on the plan buttons, owner console row, privacy line. Membership turns on only after Razorpay's signature and Razorpay's own record of the captured payment match the order and amount. Off until the owner's keys and prices are on Vercel. 3 tests.

## 27 Dec 2026: getting back into an account (no email)
- For people whose passkey won't work or who forgot their password. Sign-in page: "Forgot your password or passkey not working?" with two ways in: a one-time code from a device that is still signed in (Settings → "Sign in on another device" shows a code and a QR code; the QR opens /login?signin=…), or a saved recovery code. Then a new password and a fresh recovery code. Settings has "Recovery code". The owner console (Live tab) can make a one-time code for someone who lost every device, after checking who they are.
- Server: `src/lib/server/account-recovery.ts`, `/api/account/device-code`, `/recovery-code`, `/recover`, `/owner-signin-code`. One-time codes come from the cloud's own OTP (generate_link on the account's private login name, confirmed by the server, so no email is sent); recovery codes (about 100 bits) are stored only as a SHA-256 hash in app_metadata and work once; the same answer for every wrong ID or code; 5 tries per 15 minutes per visitor. No schema change.
- Tests: 3 unit tests (hash-only storage, single use, no email, generic errors, limits, strangers refused) and a browser run of the whole flow with the cloud mocked (code → new password → recovery code → in). Not yet tried against the real cloud.
- Follow-up: the way back in now appears only when needed: a "Forgot password?" link under the password field (sign-in page and the device-account sign-in), not a separate card. After a reset the person goes straight on; saving a recovery code is optional. Browser test re-run: hidden at first, reset works, recovery code not forced.
- Wisdawn Score (0–1000) on Home → Progress: learning, consistency, accuracy, daily goals and breadth, seven tiers (Starter to Legend), progress to the next tier and the one most useful next step; links to achievements, leaderboard and daily quests (all already in the app). Rises with real learning only; a missed day costs little. 2 tests.
- Wis remembers more of each conversation (up to 17 earlier turns are sent, the server keeps at most 20 messages / 40,000 characters).

## 27 Dec 2026 (afternoon): live keys, search, cleaner sign-in, light logo
- Verified in production: both AI services accept the keys and gave real test answers (status page, hourly probe).
- Wis: Google Search grounding for questions about today (news, prices, scores, weather), with Google's search suggestions shown as its terms require; a personal greeting built on the device (time of day, goal, streak, next lesson); Wis knows the learner's weakest skill from this device.
- Sign-in messages are short and calm, without technical error codes.
- Setting a password on an older account whose Wisdawn ID wasn't in the cloud now reserves the ID automatically and carries on (no "isn't reserved yet" stop). "Passkey not working?" on the account gate opens the password reset directly (/login?reset=1).
- Logo: light sky-blue tile; aurora and the shade across the front removed; the W gets a crisp ink outline, cel shading and a fine engraved line; the animated glass logo and the install splash match.
- Logo, final for today: the W folded like a ribbon (sky-blue falling strokes, royal-blue rising strokes) with depth and a soft shadow on the light sky-blue tile; the engraved line and ink outline inside the W are gone. Supersedes the earlier light-blue version (5f9a286).
- An account that only ever lived on this device now joins the cloud when its owner sets a password; an account already in the cloud but signed out is sent to "Forgot password?" instead of getting a second account.

## 27 Dec 2026: the grand intro (first page)
- `src/components/intro/grand-intro.tsx`: on black, dust drifts in blue smoke, an electric orb forms where the logo will be (white-hot core, five tilted rings of light, comets with trails, sparks), collapses, flashes with a shockwave and embers, and the logo assembles from its parts (tile, depth, four ribbon strokes flying home, a shine). The name rises letter by letter, the black falls away to the living sky, then "Learn anything. Live it." and Start. Canvas at the screen's resolution (device pixel ratio up to 2, so 4K on 4K screens); no video download.
- Sound made in the browser (no music, keeping the earlier no-music rule): drone, electric crackles, riser, impact with hall echo, shimmer, and "Welcome to Wisdawn" in the clearest natural voice on the device. Plays after a tap (browsers block sound before one); "Tap anywhere for sound" and Skip are shown. Shorter on later visits; reduced motion shows the final screen.
- Checked with frame captures at 2.2 s to 11.5 s; check, 114 tests and 12 Playwright tests pass.

## 27 Dec 2026: the 20-second cosmic opening film (first page)
- `src/components/intro/cosmos.ts` (three.js): a supermassive black hole drawn by a shader (lensed stars and a purple-blue nebula, an accretion disk brighter on its approaching side, the far side bent over the shadow, a photon ring), then the planets racing past one by one from Mercury to Pluto (NASA maps already in the app for Earth, Mars, Jupiter, Saturn and Neptune; Mercury, Venus, Uranus and Pluto painted in code from their real colours; atmospheres, Saturn's and Uranus's rings, speed streaks, space haze), a dive into Earth and the big bang (7,000 particles and a white flash).
- `grand-intro.tsx`: "Tap to begin" (sound needs a tap; it starts silently after 3 s), then the orb, the W alone forming from its parts, the name, a swell and Start. Start plays the liquid-glass logo animation round the W while night turns to day like a time-lapse into the living sky, then goes on. Always the whole film, no Skip; reduced motion shows the last frame. Sound in sync: black-hole rumble, a panned whoosh per planet, riser and double impact for the big bang, crackles, impact, shimmer, swell, and "Welcome to Wisdawn" (no error toast if a device has no voice).
- The user's stock photos (Getty, iStock and similar) are not used: they are licensed images. The visuals are drawn in code in that style, with NASA imagery.
- Film, round 2: NASA's real all-sky star map (Tycho, Milky Way) as the sky, NASA's Pluto map, a distant sun with lens glare and an anamorphic streak, a tracking camera that turns toward each planet as it passes (Saturn's rings fill the frame), and an original cinematic score made in the browser (a choir-like pad in C minor on the black hole, a driving pulse as the chords climb under the planets, deep hits on the big bang and as the W forms, and a rising E-flat major swell for Start). No copyrighted music or images.
- Film, round 3 (owner: "slow cinematic, no speed", "no planet names", "no edge line", Hollywood-level): rebuilt as a slow space documentary of about 35 s. One slow motion-control camera move per world with 1 s cross-dissolves (two WebGL canvases take turns), time-lapse motion (planets turning, Earth's clouds drifting, the black hole's disk swirling), no speed streaks or whooshes. New realism: atmospheres computed as real scattering (soft glow on the sunlit limb only; the old full-circle outline is gone), sunlight glinting off Earth's oceans, Mercury with lit crater relief, Saturn's real ring structure (C, B, Cassini Division, A, Encke Gap) lit by the Sun with the planet's shadow across it, Uranus seen pole-on with faint rings, moons for scale (the Moon, Io, Titan) placed for parallax, nebulae in blues and violets baked once on the GPU, the Sun rising over Earth's edge with a lens flare until the light fills the frame, then a slow-motion big bang. Widescreen bars, vignette and film grain. Calmer original score (warm sine and triangle chords through a slowly breathing filter, a soft bell for each world). Planet titles removed. Logo, name and Start animate more slowly; the Start time-lapse is longer.
- Film, round 4 (owner: more sound, "it is breaking", better logo, real black hole, 4K, remove "Best with sound on", a story of how Wisdawn formed): the black hole is ray traced (light bent round a Schwarzschild hole, Doppler-bright disk, NASA's star map and the nebulae lensed into an Einstein ring); planets use 4K or 2K maps by screen (Solar System Scope, CC BY 4.0, credited on the Terms page; NASA for Io and Titan); every texture is uploaded and every shader built before the film starts, so no shot stutters. Seven story lines ("In the beginning, there was only darkness." ... "Knowledge became wisdom. And wisdom, a new dawn." ... "Now it begins with you."). The score is rendered offline (OfflineAudioContext) while the opening screen waits and played as one buffer in sync, with a compressor and limiter (measured: peak 0.96, no clipped samples); new strings, felt-piano phrases and deep hits. "Best with sound on" removed. New logo: a wider folded-ribbon W (thick falling strokes, fine rising folds), installed in the icon, PWA icons, Apple icon, favicon, in-app emblem, glass logo and the film.
- 27 Dec, hardening (owner forwarded an external review of an older branch, and the error "Your Wisdawn ID couldn't be saved in the cloud just now"): the password route now reserves the Wisdawn ID on the server (`src/lib/server/wisdawn-id.ts`) and explains every refusal (taken by another account, reserved, no name, database update missing, cloud unreachable) instead of one misleading message; the browser retries a dropped connection once and marks the saved ID as reserved. AI routes use `guardAI` (own-site only, size limit before reading, minute and day limits per visitor, hourly budget, refusal counts in the owner's AI panel). The Stripe webhook checks every write and answers 500 on failure so Stripe retries; malformed events get 400; out-of-order subscription events are recorded. Docs: `docs/CURRENT_STATE.md` is the one current inventory; README, PROJECT_SPEC, PHASE_LEDGER, IDENTITY and FEATURE_CHECKLIST corrected. Review points already done in `main`: the multi-provider AI gateway (the review inspected the old `feat/wis-multi-provider-ai` branch).
- 27 Dec, film round 5 (owner: "the calm space music is not there", wants a light voice-over, "start it is lagging"): sound could stay locked because the first touch (pointerdown) is not a user activation on touch screens and Safari, and later taps were ignored once the player existed; now every tap, click, touchend or key unlocks it (with Safari's silent-sample trick) and the score starts only when the audio is really running, from the picture's position. The film waits on "Tap to begin" with a loading line until all maps, shaders and the rendered score are ready (12 s cap); maps upload only to the canvas that draws them; the black hole uses fewer ray steps at a 4.5 MP cap; film grain moves by transform (no repaint); after Start the cosmos stops drawing and releases its WebGL contexts, and the night-to-day time-lapse cross-fades layers instead of repainting a gradient. Voice-over: the seven story lines and "Welcome to Wisdawn." spoken softly on cue (verified in Chrome), the music bus ducking under each. Score: slow celesta arpeggio across the planets, piano in the black hole, less rumble and air; measured peak 0.97, no clipping.
- 27 Dec, evening: the owner asked to keep the logo that formed in the start-page film: the earlier ribbon W is restored in the app icon, PWA and Apple icons, favicon, in-app emblem, glass logo and the film (the redrawn version is withdrawn). Whole-app sweep as a signed-up learner: 56 main pages loaded and reloaded with no page errors, no blank screens and no server errors (apart from outside services this test machine can't reach); `/explore` and `/languages` now redirect instead of showing "not found".

## 27 Dec 2026, night: opening film round 6 (owner: soft dubbed voice, real calm music, slower camera, no "preparing film"; then "cut the whole scene of break", "use this logo itself", "backgrounds lite dark", "the logo have to live")
- Narration recorded with the Kokoro-82M open voice model (voice af_heart, slow and soft, "Wiz-dawn"), over an original orchestral score played with real instrument samples (MuseScore General soundfont), mixed with the music dipping under each line: `scripts/intro-score/compose.py` writes `public/audio/intro-score.m4a`. The browser's voice is now only a fallback.
- Camera moves 40% slower and calmer; the black-hole push is gentler.
- "Preparing the film" and the loading line are gone; "Tap to begin" shimmers (after Motion Primitives' Text Shimmer on 21st.dev) and the story lines arrive word by word out of a blur (after Aceternity's Text Generate Effect on 21st.dev).
- A floor-breaking finale (W falling onto a stone floor that shatters into slabs and chips) was built and then removed the same evening at the owner's request, together with the electric orb before it. After the big bang the film now fades into the start screen on a soft dark background; at the owner's request (19:19) it matched the Start button, but the owner meant the logo's background, so the screen went back to soft dark navy.
- The logo is the ribbon W on its light sky-blue tile everywhere (icons, favicon, in-app, glass logo, film); the white-W-and-sun variant tried in between was withdrawn. On the start screen it builds itself and stays alive: it floats over its shadow, a sheen passes every few seconds, its glow breathes and it leans towards the pointer (still for reduced-motion visitors).
- Logo (owner, 19:29: "the logo background" should match the Start button): the tile now uses the Start button's own violet-to-blue gradient; the ribbon W turns white (falling strokes) and soft periwinkle (rising strokes) with indigo depth, so it reads like the button's white text. Regenerated: `src/app/icon.svg`, PWA icons, maskable and Apple icons (full-bleed), favicon, `brand.tsx`, the glass logo (dark glass, violet plate), the film's living logo; the install splash background is the same violet.
- Logo, final design (owner, 19:37 to 19:44: "very confused, you solve it", "royal tech modern, fully stunning", the dot must not sit still: it has to roam round the W all the time): a platinum ribbon W on a deep royal tile; a small gold light with a fading trail circles the W, passing behind it at the top and in front at the bottom; its orbit slowly tilts, widens and changes pace so it roams. Live on the start screen (JavaScript, every frame) and in the in-app emblem from 36 px (SVG animation); hidden for reduced motion and on small or static copies; app icons and favicon carry no light. A static gold sun tried in between was dropped. New generator `scripts/brand/make-logo.py` writes every logo file; `scripts/make-icons.mts` now runs it.

## 27 Dec 2026, night: film start, headphones, hand-off (owner: "after let begin it have to start soon", "tell to wear the headphone with stunning professional animation", "the moon clip fastly moved", "after start wait for the full logo animation then go to setup automatically")
- The sound effects are now baked once with the score and narration into `public/audio/intro-film.m4a` (`scripts/intro-score/bake.py`, run in a real browser); the film only decodes it instead of mixing 38 s of audio on the device. The recorded score and narration moved to `scripts/intro-score/intro-score.m4a` (source for the bake).
- The film waits only for the star map, Mercury and the sound (at most 7 s, was 12 s for everything); the other maps load during the black hole.
- After "Tap to begin": a 3 s "Put on your headphones" moment (headphones drawn in light with a glow, sound rings opening from the ear cups, the words arriving out of a blur, "The film is made for sound"), dissolving into the film.
- Far moons (the Moon, Io, Titan) are held mostly to the frame, keeping a little parallax, so they drift slowly instead of sweeping across.
- 3.6 s after the logo is complete, Wisdawn presses Start by itself: the same transformation, then setup (or sign-in for a device that already has an account). Start still works sooner.

## 27 Dec 2026, night: setup with Wis first, a flying Wis and voice (owner: "first Wis setup", "you remain a lit flying orb on every page till the setup", "by voice command they can set up fast")
- Setup now opens on "Meet Wis": a large living Wis orb, "Talk to Wis" or "I'll tap", and the "Hey Wis" choice (moved here from the account step), with Wisdawn's language below. Plain note: the browser turns voice into text; Wisdawn keeps only the answers, never a recording.
- From the next step until setup is done, Wis is a small glowing orb that flies to a new place beside the card at every step (on phones it keeps to the corner), floats, shows what it heard, and can be tapped to talk or to stop (`src/components/setup/wis-guide.tsx`).
- With voice on, Wis asks each question aloud, listens, fills in the answer and moves on by itself: name, birthday (words or numbers), gender, country and first language, where they learn, hobbies, dream, courses or a combo, level, minutes and time of day; "next", "back", "repeat" and "stop listening" work everywhere. Answers are understood on the device with no AI service (`src/components/setup/wis-voice.ts`, 6 unit tests). School search, the avatar and locking the account stay taps (Wis says so). If speech can't play or never reports its end, Wis carries on anyway; if the microphone is refused, Wis says so and waits for a tap.
- Checked with a scripted voice in a real browser: from "Talk to Wis" to the account step with no taps.

## 27 Dec 2026, night: Wis Films (owner: "the Wis movie: exactly the same visuals; Wis has to create and release a movie every month automatically; code it, all the tools")
- `src/lib/wis-films.ts`: twelve original film scripts (shots, one narrated line per shot, ending), one released on the 1st of every month by date (first: December 2026, "Worlds of Fire"); later years retell them with new camera angles.
- `cosmos.ts` takes a film plan (shots, a fade or big-bang ending, a seed for per-shot camera angles); the opening film is unchanged.
- `src/components/films/film-player.tsx` (full screen, title card with Play, word-by-word lines, recorded score, end card with the next film) and `films-shelf.tsx` (this month's film, earlier films, the next film's date) at the top of WisWatch.
- `scripts/wis-films/export.mts` and `make.py` record each film's score and narration (same instruments, voice and mix as the opening film); December 2026 to November 2027 recorded. `.github/workflows/wis-films.yml` records next month's on the 20th and commits it.
- Checked in a real browser: WisWatch shows the film, the title card loads, Play runs the shots with their lines.

## 27 Dec 2026, night: sign-in that gets people in, fast (owner: "make Face ID work fully and log in fast after seeing the face", "the password is still not working", "make the passkey work really and fast")
- Checked the cloud's sign-in settings (public settings endpoint): email/password sign-in, anonymous sign-in and passkeys are all on, so the provider was not the problem.
- Found the real fault: after signing in with a password (or a passkey from another device, or a sign-in code) on a device that didn't hold the profile, Wisdawn sent people to `/settings?restore=1`, which nothing handled; the app then sent them to setup as if new. The automatic sync only brought progress down when the cloud copy had more XP, so a new account (0 XP) never came back, and the empty device could then save over the account's copy.
- Now every cloud sign-in goes through `enterAfterCloudSignIn()` (`src/lib/enter-cloud.ts`): the account's saved profile and progress come down first (`restoreAfterSignIn()` in `src/lib/cloud.ts`, at most 7 s), the device opens its own account for that Wisdawn ID (`adoptCloudAccount()`, keeping anyone else's account on the device), then straight to Home.
- The automatic sync never writes over an account's saved profile with a device that has none, or has someone else's (`reconcileProgress()`), and setup saves the new profile to the account the moment it finishes.
- Wisdawn Face (camera): the face models start loading when the sign-in page opens (and while the camera opens), the browser keeps them for 30 days, sign-in reads the face three times then checks it at once (a stranger is told straight away), and the blink is watched with the light eye reading many times a second, so a quick blink is caught; the account opens 250 ms after the match.
- Device Face ID / Touch ID opens Home 150 ms after the device confirms (was 450 ms).
- 3 unit tests for opening the signed-in account on a device.
- Owner, 20:53: "after the account is created, no need of a passkey again to open the app; let them explore freely" and "the Wisdawn ID they see under their name is their permanent ID". After the one setup, Wisdawn opens straight away on the device: Start goes to Home, the sign-in page goes to Home when the device holds the account, and the lock screen shows only after the learner chooses "Lock now" (it then stays until Face ID or the passkey unlocks it, also across visits). Face ID, passkeys and the password are for signing in on other devices. The name step shows "Your permanent Wisdawn ID" as they type (the same ID is reserved at the end of setup).
- Privacy fix found on the way: Wisdawn Face's face numbers (and the new lock flag) were included in the automatic cloud progress copy and sealed backups; they are now kept on the device only, as promised.

## 27 Dec 2026, late night: production pass (owner: "finish all the production")
- Every prerendered route requested from a production build: 571 of 586 answer 200; the rest are the internal /admin and /design pages (hidden on purpose, 404) and intended redirects (/assistant, /explore, /languages, /subjects).
- 55 pages crawled twice each (load and reload) on a desktop browser: no page errors, no console errors, no blank pages; the only failed call is NASA's video list, which this sandbox can't reach (it works on the live site).
- iPad size: home, WisWatch, courses, settings, setup and the start page fit the screen with no sideways scrolling.
- Fixed: on phones the "Wisdawn doesn't work on phones" notice could sit off to one side on wide pages (the browser's layout grew wider than the screen); it now fills exactly the part of the screen the phone shows.
- Docs brought up to date: FEATURE_CHECKLIST, PROJECT_SPEC, DATABASE_SCHEMA, CURRENT_STATE.

## 27 Dec 2026, late night: the owner's order at 21:37 (owner console, friends, chat, time-lapse, Face, setup, WisWatch)
- "permission denied for table profiles": the browser's direct reads and writes of `profiles` (publishing the profile, the Wisdawn number, the cloud handle) failed where table grants were missing. They now go through `/api/me/profile`; friend requests and accepts through `/api/friends`; suggestions through `/api/friends/suggest` (all check the signed-in user on the server, then use the server key). The direct path stays as a fallback.
- Suggestions: discoverable, with a name and handle, active in the last 120 days, not already friends or asked, not suspended, same age circle (teen with teen, adult with adult; children none), same country first, and IDs like test/demo/bot/robot left out. Friends shows them as "People you might know".
- Owner console: every account from the cloud's user list with its profile, country (city for adults), device, last visit, joined date and membership; filters (real, on now, today, this week, members, unfinished); swipe left to delete (confirmation first; the owner's own and other owner accounts can't be deleted); "Remove those older than a week" for unfinished anonymous sign-ups. Feedback messages swipe to delete too. Presence is sent every few minutes while the app is visible; the privacy page says so.
- Chat and WisTalk: reply to a message (swipe right or Reply; the quote scrolls to the original), reactions (six icons, press and hold or React; tap your own to take it back), copy, date dividers, grouped bubbles with tails, a reply bar above the box, new messages spring in. Reactions never count as unread or ping.
- Time-lapse: 2.6 s a step (3.4 s at night); the page turns dark only at evening; sky, glow and colours blend over 2.4 to 3.4 s; the water now eases its colours and gets a warm sun column in the evening.
- Biometrics: the sign-in page and the lock screen start Wisdawn Face by themselves and open as soon as the face matches; "Lock now" also works for Wisdawn Face accounts; the account step puts Wisdawn Face first on devices with a camera.
- Setup: the "Meet Wis" voice guide is removed at the owner's request (`wis-guide.tsx`, `wis-voice.ts` and its 6 tests deleted); the step-by-step pages are back, keeping the permanent Wisdawn ID label, the faster sign-in and the save at the end.
- WisWatch: subject chips for real footage, real footage first in the feed (Wis explainers only in "For you"), a loading state and "Try again" when NASA's list can't be reached.
- Found and fixed while checking in a browser: the clock, weather or scene refresh could cut a time-lapse short (it now carries on to the end and shows the newest sky last); the Sky Dial could turn back to the phase the sky was passing through and undo a two-step change (controls now read where the sky is heading); a plain light/dark switch stays instant but a change of time of day no longer flips the page dark in one frame; panels blend in about a second and text turns once its panel is half-way, so words never fade into their panel.
- Owner console: the list joins the database's list with the server's list of every account, so someone with no profile row yet still appears (as an unfinished sign-up), and either list alone is enough; opening a profile with missing details no longer crashes the console; a swipe no longer also opens the profile underneath.
- Checked in a real browser with the cloud served by the test (no real accounts touched): friends suggestions, the owner list (country, city for adults, device, on now), long swipe asks to delete, short swipe shows Delete then asks, the time-lapse to evening (warm sun on the water), setup's old pages with the permanent ID, WisWatch chips and retry. Chat replies and reactions are covered by unit tests (3) and type checks; a live chat between two real accounts has not been tried here.


## 29 Dec 2026: the time-of-day toggle
- The Sky Dial waited for the knob to stop spinning before it changed the sky, so each tap took 0.7 to 1 s to do anything. It now commits the moment it is tapped, turned or released, while the knob turns there (the sky starts moving in about 0.1 to 0.3 s in the test browser). Quick double taps land on the right time of day.
- The time-lapse no longer puts a colour transition on every element of the page, which made the page stall for up to a second after a turn; panels blend in about half a second and their text follows, and the sky, city and water still blend slowly.

## 29 Dec 2026: adding friends and calling in WisTalk
- WisTalk's search finds people on Wisdawn by name as well as by exact Wisdawn ID or number (teens and adults by name; young children only by exact ID or number; always findable people in the same age circle, never suspended accounts or yourself). It runs on Wisdawn's server (`/api/friends/find`), with the database's own search as the fallback. Each person found has a one-tap Add (or Accept if they asked you), with the result shown at once. 1 new unit test.
- Accounts with no age group recorded count as adults for suggestions, as they already did for chatting (the database's can_talk rule), so they get suggestions too.
- Calling a friend from a chat lets them straight into the call when they answer (no knock for the caller to approve); group calls and meetings still ask.
- The status page shows whether the call relay (TURN) is set up; without it, calls connect on most networks but not on some strict mobile, school and office networks.

## 1 Jan 2027: WIS, the learning buddy widget (design)
- New floating widget on every app page except Wis AI, WisTalk, live calls, chess, coding, studio and the owner console (`src/components/wis/buddy/`): a glowing orb button in the corner opens with a spring into a welcome card ("Hi, I'm WIS", "Your learning buddy.", "Let's learn"), which grows into the full widget: small orb and status in the header, minimise and close, "What are we learning today?", four quick actions (Explain simply, Quiz me, Make a plan, Practice speaking) and the "Give WIS a task…" box with a microphone that turns into a send arrow as you type.
- The orb is SVG and CSS: aurora sphere, light core, halo, glossy highlight, sparkles, blinking eyes that lean towards the pointer, a smile that widens on hover, squash on tap; thinking (ring and bouncing dots), speaking (pulses and sound bars), listening, celebrating (confetti, jump, gold glow). Reduce motion gives a still, glowing version.
- Nothing pretends to answer: a task, "Quiz me" and "Make a plan" go to Wis (the real assistant) in its corner panel, the microphone opens Wis's voice, "Practice speaking" opens the speaking page, "Explain simply" starts the sentence in the box. Other parts of Wisdawn can make WIS celebrate with the `wisdawn:wis-buddy` event (not wired to achievements yet).
- Keyboard: focus moves into the widget when it opens, Tab stays inside, Escape closes and returns focus to the orb button.
- Colours keep the no-pink rule: the aurora runs blue, indigo, violet, lilac and cyan, with gold for celebrations.
- Design preview of every state at `/wis/states` (sample lines from `src/data/wis-buddy-demo.ts`, labelled as a preview).
- Checked in a browser at 1440, 820 and 390 px wide: opening, focus, typing (send appears), hand-off to Wis, Escape. At 390 px the page is wider than the screen because of the existing sky background, not the widget (phones see the phone notice).

## 1 Jan 2027 (evening): the AI teaching team, a richer WIS orb, real snow, navigation check
- Luna (languages and communication), Nova (science and technology) and Ella (life skills and success) are Wisdawn's three AI teachers (`src/lib/teachers.ts`), with Wis as the study advisor. They are built into the existing Wis AI, not a second system: the Wis AI route adds the chosen teacher's instructions (personality, method, the shape of a session: topic, objectives, time, teaching, practice, summary, revision task) on top of Wis's own, so the same safety, age and AI-service rules apply. Each says plainly that they are an AI teacher, never a human.
- Original illustrated portraits (`src/components/teachers/teacher-portrait.tsx`, SVG): distinct faces, hair, glasses and Wisdawn jackets; idle (blinks, breathes), speaking, thinking and celebrating. Drawn scenes behind each (languages, a science lab with an atom and a planet, a city at golden hour with a rising chart).
- Home: "Your AI teaching team" cards (the teacher for the active course is marked), each opening a session at /wis?teacher=…; the Wis card asks Wis to plan the week across all three (you approve it). Wis AI: a switcher (Wis, Luna, Nova, Ella), the teacher's portrait follows the conversation, quick session starters, and each teacher keeps a separate conversation on the device.
- WIS orb: a second nebula turning the other way inside the sphere, a fresnel edge glow and an orbit with two lights on big orbs.
- Snow: three depth layers with soft sprites (far, small and slow; middle; a few large out-of-focus flakes near the lens), two wobbles per flake, gusts that carry near flakes furthest, a slight streak on quick flakes.
- Navigation (the reported Dynamic Panel problem): every menu item tested in a browser, 10 on desktop and 6 on tablet: each opened its own page with no other panel; More opened only the More sheet and closed with Escape; Back worked. No fault found in the current menu, so nothing was changed there.
- Not done: photorealistic 3D teachers, full-body poses, image cards across every page, new course content, virtual labs and cinematic chapter openings.

## 1 Jan 2027 (night): the owner's new-year order
- The teaching team left Home (the owner wants it in Wis AI, not on the dashboard). Wis AI now opens with "Wis, your AI learning team": tabs and picture cards for Wis (the orb, never a robot), Luna, Nova and Ella with Chat now, and an Advisor card (Talk now) that asks Wis for a week plan you approve.
- Wis has no face: the WIS widget uses Wisdawn's original living orb, now with an aurora halo around the rim, stars drifting inside the glass, reflected dawn light at the bottom, trails behind the orbit lights, a soft lens glow, and a gold celebrating state.
- Wis controls the app's volume: "turn the volume down", "louder", "mute", "unmute", "volume 40". The app's own volume (a web page can't change the computer's system volume) now scales learning sounds, read-aloud voices, your music, the ambient music and any video or audio playing. 2 unit tests.
- Wis's instructions: answer like the best assistants (warm, natural, remembers the conversation, direct answer first, then reasoning in order, checks maths), and tell people they can ask Wis to do things in the app.
- Home: "Explore our worlds" picture tiles (Language, Science, Space, Ocean, Business, Technology). Space and Ocean use Wisdawn's own renders (from NASA maps, and Blender); the others are drawn for Wisdawn.
- Menu and dock, Apple-style: the sliding round highlight behind the open page is gone; the icons still magnify under the pointer, and a small glowing dot marks the open page.
- Not possible here: photo-real 3D teachers or Wismoji avatars (they need real 3D character models, which can't be generated in this workspace without looking uncanny).

## 1 Jan 2027 (late): daytime fix, the virtual classroom, the new Home cards, a tidier More
- Day and night: the interface (cards, text, icons, menus) now switches between light and dark in one frame, all together; only the sky, city and water blend slowly. Before, for a moment after the time-of-day toggle, cards turned light while their text was still white, so nothing could be read.
- Virtual classroom (/classroom): the AI teacher stands in a lit studio (dawn key light, volumetric beam, reflective floor, drifting dust) beside a smart board and teaches a real lesson written for you: objectives and length, three or four parts with board points and an example (each read aloud while the portrait speaks), practice questions with feedback from the teacher, a summary and a revision task you can save (kept on this device, listed under "Your revision tasks") or hand to Wis to plan. You can ask the teacher questions at any time. The lesson format is parsed by `src/lib/classroom.ts` (2 tests). Reached from Wis AI ("Join class" on each teacher), Home ("Join a class") and More ("Virtual classroom").
- Home, following the owner's sample (our greeting, background and menu kept): picture cards (Continue learning, Watch now, Chat with Wis AI, Join a class), Your learning dashboard (overall progress ring from real achievement progress, courses, achievements, quills), Today's plan (from the course plan), Explore our worlds, a WisWatch card, Quick tools (study plan, notes, flashcards, dictionary, pronunciation, focus mode) and a goal strip (next achievement, weekly lessons, level and streak). All numbers are the learner's own; nothing is invented.
- More: removed from the menu (the pages stay): Campus and WisTalk (already in the main menu) and the Courses group (French, Spanish, Coding, Chess: all on the Courses page). Added Virtual classroom.
- Home rebuilt to the owner's sample layout (our background, menu and greeting card kept): under Wisdawn's own greeting card come the four picture cards, Your learning dashboard beside Today's plan, Explore our worlds, the WisWatch banner and the goal strip. The right column now starts with "Wis, your AI learning team" (Wis as the orb, Luna, Nova and Ella with Join class, and the Advisor), then Quick tools, then the Wisdawn Score, streak, event and missions. The background now holds still: looping movement behind the page (drifting clouds, twinkling, boats, the water's ripples) is paused, while the time of day, sky colours and weather still change.
