# Feature checklist

The full history of features, grouped by area. For what the code does today in one place, see `docs/CURRENT_STATE.md`.

Status: ✅ implemented and tested · 🟡 partly built · ⏳ not started.
"Tested" means: production build passes, every route loads without errors in Chrome, every lesson's answer key is
validated (`npm run check:content`), and an automated browser plays the whole journey (start, setup, three lessons,
missions, practice, every account page, theme switch).

## Brand, design and shell
| Feature | Status |
|---|---|
| Wisdawn brand: sunrise-behind-a-W mark, lowercase rounded wordmark, favicon and touch icon | ✅ |
| Course switcher (English live; more languages, chess and coding announced) | ✅ |
| Rounded type system (Fredoka display, Nunito text, Atkinson for IPA) | ✅ |
| Night theme (default) and London-morning day theme; animated sun/moon switch; circular theme reveal | ✅ |
| London skyline art in night and morning versions (Elizabeth Tower, London Eye, Tower Bridge, the Shard, red bus) | ✅ |
| Live sky: sunrise with volumetric clouds and birds by day; moonrise, stars and shooting stars by night | ✅ |
| Live 3D: pointer parallax, tilting cards, floating art (all motion off with Reduce motion) | ✅ |
| Living streak flame, streak celebration, confetti, counting-up results, gem bursts | ✅ |
| Cinematic start screen: emblem, then name letter by letter, then Start | ✅ |
| Desktop-first layout with sidebar, top bar and right panel; phone layout with bottom bar | ✅ |

## Learner flow and tracking (stored on the device, no account)
| Feature | Status |
|---|---|
| Profile setup shown once: name, avatar builder, language, country, age, level, goals, daily goal | ✅ |
| Returning learners: Start becomes Continue and goes straight to Home; /setup redirects to Home | ✅ |
| Edit profile, change daily goal, sound effects, theme, download progress, reset, delete everything | ✅ |
| XP, daily goal, streak (with streak freezes), gems, words learned, accuracy, minutes, history | ✅ |
| Activity map (20 weeks), monthly streak calendar, personal bests | ✅ |
| Lessons unlock in order from the chosen starting level; earlier units stay open | ✅ |
| Mistakes saved with the learner's answer, correct answer and explanation; mark as fixed | ✅ |
| Daily, weekly and monthly missions with gem rewards; unit chests | ✅ |
| 12 achievements computed from real activity | ✅ |
| Weekly practice league (practice rivals; real learners need online accounts) | 🟡 |
| Shop: streak freezes for gems | ✅ |
| Pre-A1 certificate after the final assessment (print or save as PDF) | ✅ |
| Notifications built from real state (rewards ready, streak at risk, mistakes, achievements) | ✅ |
| Sync across devices, online accounts | ⏳ Phase 08 |

## Learning content
| Feature | Status |
|---|---|
| Lesson player: teaching screens, 8 exercise types, feedback, retry, completion, sound effects | ✅ |
| Teaching method from the master course spec: lesson brief (what, why, where), guided discovery ("Notice the pattern"), rule tables, mistakes to avoid, model dialogues, reading, real-world tasks with criteria feedback and a second attempt, "You can now…" can-do statements | ✅ |
| Pass mark of 70% on unit tests and final assessments; a test only counts once passed | ✅ |
| Full course map Pre-A1 to C2 (61 units, 376 lessons) with outcomes, grammar, vocabulary and pronunciation syllabi and a completion task per level | ✅ |
| Pre-A1 Foundations: 6 units, 72 lessons, all written | ✅ |
| A1 Beginner: 9 units, 69 lessons, all written (grammar by discovery, dialogues, readings, tasks, unit tests, final assessment) | ✅ |
| Level report: estimated level ("not an official CEFR result"), tests taken, recommended next steps | ✅ |
| Certificates for Pre-A1 and A1 (print or save as PDF) | ✅ |
| Practice session (mixed) and 9 skill labs drawing on finished lessons | ✅ |
| Dictionary: any English word, with pronunciation audio and examples (Free Dictionary API) | ✅ |
| Listening via browser text-to-speech (en-GB); speaking via browser speech recognition | ✅ |
| Stories and grammar reference | 🟡 (one complete story and one complete grammar topic) |
| A2 to C2 lesson content | ⏳ course maps and lesson titles are live; lessons are being written (shown as "In preparation") |
| Placement test | ⏳ setup question sets the starting unit for now |
| AI tutor and conversation partner | ⏳ Phase 07 (screens built, marked "coming soon") |

## Internal tools
| Feature | Status |
|---|---|
| Admin panel and design-system gallery | 🟡 built; hidden from the public site unless `WISDAWN_INTERNAL=true` |

## Sky, sound and creative features (11 Dec 2026)

| Feature | Status |
|---|---|
| Sky follows the learner's clock: morning, day, evening, night (Auto); Day/Night by hand | ✅ |
| Top-bar day/night switch hidden in Auto | ✅ |
| Weather every two days: clear, cloudy, rain, snow, fog, thunderstorm; choose in Settings | ✅ |
| Calm music and nature sounds following the sky | ✅ |
| New brand mark and icons | ✅ |
| Full avatar builder (face, hair, facial hair, glasses, headwear, clothes, background) | ✅ |
| Glass lesson buttons | ✅ |
| Books: 5 graded classics, 3D shelf, open-book reader, page turns, read-aloud with word highlight, tap for meaning, saved place | ✅ |
| Studio: poems/stories/journals/letters, rhyme finder, syllables, checks, saved pieces; rhythm chants | ✅ |

## 50 new features (11 Dec 2026, late)

Learning (25)
- [x] 1. Placement test that adapts and moves your starting unit (/placement)
- [x] 2. Daily challenge, the same ten questions all day, with gems (/tools/daily)
- [x] 3. Lightning round, 60 seconds, personal best (/tools/lightning)
- [x] 4. Mock exam, 30 questions in 20 minutes, score per unit (/tools/mock-exam)
- [x] 5. Smart review with spaced repetition (/review)
- [x] 6. Flashcards that turn over in 3D
- [x] 7. My words with meanings, audio and strength (/words)
- [x] 8. Save any word from a book to My words
- [x] 9. Word of the day on Home, with Listen and Save
- [x] 10. Notebook with notes per lesson (/notebook)
- [x] 11. Bookmark lessons from the path
- [x] 12. Lesson handbook: every rule from the lessons, searchable (/handbook)
- [x] 13. Common-mistake cards in the handbook
- [x] 14. Sound trainer with 20 minimal pairs (/pronunciation)
- [x] 15. Say-it check with speech recognition in the sound trainer
- [x] 16. Dictation with word-by-word marking (/dictation)
- [x] 17. Your own books: EPUB, PDF, TXT, HTML, Markdown (/books)
- [x] 18. Read your books in the Wisdawn reader with read-aloud
- [x] 19. Speak along: read aloud and get each word marked
- [x] 20. XP for finished chapters
- [x] 21. XP for writing in the Studio
- [x] 22. Study plan with a finish date
- [x] 23. Printable progress report
- [x] 24. Certificate codes and verification (/verify)
- [x] 25. Focus timer (25/5) that logs study time

Design and animation (25)
- [x] 26. New logo and app icons
- [x] 27. Sun-dot wordmark, also on the start screen
- [x] 28. A different city every day (London, Edinburgh, Oxford, Cambridge)
- [x] 29. River with reflections and ripples
- [x] 30. Sun and moon glitter on the water
- [x] 31. Riverboat, punt and swans
- [x] 32. Embankment lamps that light at dusk
- [x] 33. Festive bulbs in December
- [x] 34. Sun and moon on real arcs through the day
- [x] 35. Rainbows after rain
- [x] 36. Planes with contrails; blinking lights at night
- [x] 37. Autumn leaves and spring petals
- [x] 38. Few, some or many clouds, with daily wind
- [x] 39. Snow settling on roofs
- [x] 40. Control Center with live sky tile
- [x] 41. iPhone-style Settings
- [x] 42. Time, weather and city chip in the top bar
- [x] 43. Glass lesson buttons in every theme
- [x] 44. Friendlier avatar faces
- [x] 45. Glass folder for your books, with animation
- [x] 46. Larger text option
- [x] 47. Calm motion option
- [x] 48. Keyboard shortcuts overlay
- [x] 49. Tools hub with colour-coded tools
- [x] 50. Clean print layout for reports and certificates

## 20 more features (12 Dec 2026), making 70

- [x] 51. Real 3D chess set: Staunton pieces (horse-head knights with manes, castle rooks, mitre bishops), soft studio light and shadows, gliding moves
- [x] 52. Seven chess sets in 2D and 3D: Classic Wooden, Glass Premium, Marble Luxury, Modern Minimalist, Metal Premium, Futuristic Neon, Wisdawn Crown (was "Wisdawn Royal")
- [x] 53. Eight piece finishes to mix with any board: Ivory & ebony, Glass, Gold & black, Matte, Neon, Wood, Marble, Royal pearl; drawn 2D pieces of our own
- [x] 54. Night glow on the chess board (bloom, gold light, glowing rim)
- [x] 55. A 15-lesson chess course with ten engine-checked puzzles
- [x] 56. The background follows the course (London for English, a royal castle for Chess, Paris ready)
- [x] 57. Famous-building avatar backgrounds
- [x] 58. The Elizabeth Tower clock shows your real time
- [x] 59. Date of birth and gender in setup; age worked out every day
- [x] 60. Age-aware app: greetings, avatar age, pace, words, home suggestions
- [x] 61. Birthday wishes on Home
- [x] 62. Wisdawn ID from your name (letters and . _ - ~, no numbers)
- [x] 63. One-step Face ID or passkey sign-in at setup; sign in from the first page
- [x] 64. Daily reminder notifications at your chosen time
- [x] 65. AES-256 encrypted backups with restore
- [x] 66. Privacy policy and Terms of use
- [x] 67. Floating glass menu and top bar; the top bar hides while you scroll down
- [x] 68. Sing-along rhymes with words that light up
- [x] 69. Swipe right to delete with Undo
- [x] 70. Live spelling and grammar check with one-tap fixes

## Cloud (12 Dec 2026)

- [x] 71. Wisdawn account: email code or link sign-in, the same account on every device (needs the Supabase keys on the live site)
- [x] 72. Wisdawn ID reserved for you across everyone
- [x] 73. End-to-end locked cloud vault for progress (sync password, AES-256-GCM)
- [x] 74. Owner console live numbers: accounts, new this week, synced today, Wisdawn One members, latest sign-ups

## Chess gallery (12 Dec 2026)

- [x] 75. Chess sets gallery with rendered pictures of every set, like a printed catalogue

## French course (12 Dec 2026)

- [x] 76. French A1 starter course: 4 units, 16 lessons and 4 unit reviews (172 questions), set in Paris
- [x] 77. Lessons speak and listen in French (fr-FR voice and speech recognition), with pronunciation hints
- [x] 78. French lessons open one at a time; a unit review must be passed (70%) to open the next unit
- [x] 79. The course switcher opens French, and the Paris skyline shows behind the French course and its lessons

## Spanish and Coding (12 Dec 2026)

- [x] 80. Spanish A1 starter course: 4 units, 16 lessons and 4 unit reviews (172 questions), set in Madrid, with a Spanish voice (es-ES)
- [x] 81. Madrid skyline: Cuatro Torres, Royal Palace, Almudena, Puerta de Alcalá, Metropolis
- [x] 82. Coding course, Python basics: 4 units, 16 lessons and 4 unit reviews (138 questions); every "what does it show?" answer checked by running real Python
- [x] 83. Code lessons show code in a typewriter face with indentation kept, and programs to put in order line by line
- [x] 84. Tech city skyline for Coding: glass towers, data dome, cable bridge
- [x] 85. All short courses share one engine: lessons open one at a time, unit reviews (70%) open the next unit, each course has its own guide character

## Liquid glass and the Daylight Dial (12 Dec 2026)

- [x] 86. Daylight Dial day/night switch (Louis Studios component) in the Control Center and in Settings → Appearance; Auto chip gives control back to the clock
- [x] 87. Liquid glass panels everywhere: clearer frosted fill, a bright rim of light along the top, corner sheen and depth (day and night)
- [x] 88. Coloured liquid-glass buttons: violet, clear, tinted, gold, red and green; solid fallback for people who turn on reduced transparency

## Menu panels (12 Dec 2026)

- [x] 89. Menu panels in the owner's chosen style: glossy glass rail with a gliding white pill (sidebar, top bar, phone dock)
- [x] 90. Slim side rail by default with tips; the full panel glides out on hover and can be pinned open
- [x] 91. Shorter panels and thick liquid glass on every card

## Real sky, Wisdawn Pass, app icons, island (12 Dec 2026)

- [~] 92. (Replaced 13 Dec by the original painted sky, at the owner's request) Our own WebGL sky engine: real atmospheric scattering (Rayleigh, Mie and ozone) for every time of day, so dawn is gold, noon deep blue and dusk rose and orange
- [~] 93. (Replaced 13 Dec) Volumetric clouds on a layer that curves with the Earth, lit by the sun or moon (self-shadowing, silver linings, darker bases), drifting with the wind; high cirrus streaks; every weather (clear, cloudy, rain, storm, snow, fog)
- [~] 94. (Replaced 13 Dec) The river mirrors the sky and clouds (Fresnel, wind waves, a glitter path under the sun or moon)
- [~] 95. (Replaced 13 Dec) Night sky: twinkling stars of different colours, the Milky Way with dust lanes, the full moon with its real seas and Tycho's rays, London's light glowing on low cloud
- [~] 96. (Replaced 13 Dec) Sun bloom, light shafts through gaps in the cloud and a faint lens flare; light CSS sky on devices without a graphics chip or WebGL
- [x] 97. The Wisdawn Pass: every learner's holographic member card (tilt, security hologram, guilloché, gold seal chip, flip) with a QR code that opens a shareable /card page
- [~] 98. (Replaced 13 Dec by bold icons) Our own app icons: glossy squircle tiles with Wisdawn-drawn glyphs for every main page, in the side dock, phone dock and the More launcher
- [x] 99. The side dock magnifies like the macOS dock, with a hop when an icon is opened and a dot under the open page
- [x] 100. Full-body avatars in the Wisdawn style (same face and hair, the chosen top, trousers and trainers), on the profile and as a preview in the avatar builder
- [x] 101. A living ring of light around round avatars
- [x] 102. The Wisdawn Island in the top bar: a live capsule that morphs between the clock and weather, today's goal, the streak, rewards and the next lesson, bursts with "+XP", opens into a live panel, and folds the bar into just the island while scrolling

## Owner's design back, Supabase, friends, AI, chess 2D, ages (13 Dec 2026)

- [x] 103. The original bright design is back: painted London sky and river, and each course's own city (Paris, Madrid, the royal castle, the tech skyline) in morning, day, evening and night
- [x] 104. Bold icons everywhere (side dock, phone dock, More, Control Center) in place of app tiles
- [x] 105. The time-of-day switch steps through morning, day, evening and night; Auto (follows the clock) in the Control Center and Settings
- [x] 106. New dawn emblem: the W on the horizon with its reflection and a flat gold sun; the sun sits exactly over the "i" in the wordmark
- [x] 107. Liquid-glass logo reveal on the intro and as the side-panel logo; tapping the logo opens and closes the side panel
- [x] 108. The island is colourful with a turning rim; the clock never shows seconds
- [x] 109. Control Center: move, remove and add back tiles; time-of-day chips; Today, Shortcuts and Lock tiles
- [x] 110. Supabase connected (@supabase/ssr cookies, proxy refresh); one re-runnable setup file (supabase/RUN_ME.sql)
- [x] 111. Friends: find people by name or @handle, requests, accept or decline, remove, and a "Let people find me" switch; add a friend from their Pass
- [x] 112. The Wisdawn Pass shows no streaks or stats: name, handle, country, member since, serial; QR on the back; share and Find friends
- [x] 113. Chess is 2D only: see-through board over our sky, full-screen play, 14 Duolingo-style lessons with Leo, sound and demo moves
- [x] 114. Wisdawn AI: chat about any subject in any language, can be renamed, searches the web with sources, Listen, Copy, Stop; knows Wisdawn was founded by NN, Naseemudheen
- [x] 115. The whole app adapts to the learner's age (child, teen, adult, senior): dashboard section (learning friends and stars, daily challenge, 10-minute plan, large read-aloud start), greetings, praise and correction in lessons, button style, text size and motion
- [x] 116. Sound wakes on the first tap so every sound plays (also after the phone locks); new sounds for the time-of-day switch, XP coins and the Control Center

## Living background, island top panel, learning plan (13 Dec 2026, later)

- [x] 117. The top panel is one Dynamic Island in the middle: it opens out of the island on load, folds back into it while scrolling down, opens on scroll up, hover or keyboard; search opens inside it; a ring of colour runs round its edge
- [~] 118. (Replaced 13 Dec at the owner's request by the original clouds, item 129) Real cumulus clouds: flat shaded bases, heaped sunlit tops, silver edges near the sun, gold at sunset, moonlit at night; smaller and hazier towards the horizon (no more cut-off cloud tops)
- [x] 119. Real river: long swells, crossing waves and fine ripples, sky-bright wave faces, a glitter path under the sun or moon, and the city mirrored in the water (the reflection was hidden before; fixed)
- [x] 120. Life on the river, different in every place: tour boat (London, Edinburgh, tech city), bateau-mouche (Paris), rowing boats (Madrid, Edinburgh), royal barge (castle), punts (Oxford, Cambridge), sail boats, swans, lanterns after dark, all bobbing with reflections and wakes
- [x] 121. Each place has its own riverside: London dolphin lamps and red phone boxes; Paris lantern posts, book stalls and café umbrellas; Madrid three-globe lamps and orange trees; castle torches and banners; tech light bars and drones; Edinburgh gas lamps and post boxes; Oxford and Cambridge willows and bicycles
- [x] 122. Restored: the plane (contrail by day, blinking lights at night), birds, shooting stars, Edinburgh, Oxford and Cambridge skylines, December festive lights along the river
- [x] 123. Control Center Place tile (was View, then Background): choose the city behind the app (My course, London, Paris, Madrid, Royal castle, Tech city, Edinburgh, Oxford, Cambridge) and switch Live details on or off
- [x] 124. Smart learning plan on Home for every course (English, French, Spanish, Chess, Coding): now learning, next lesson with what you will learn, why it matters and where you will use it, a schedule for the coming days at your own pace, and the ladder of units that builds the foundation

## Owner's fixes: sounds, Control Center, island, Wisdawn ID, avatars (13 Dec 2026, evening)

- [x] 125. Sounds everywhere: one soft sound for every button, switch, tab and link; clearer, louder sounds through a compressor; plays on iPhone even with the silent switch (audio session "playback")
- [x] 126. Control Center: the weather choices open right under the Weather tile (they used to appear at the very bottom); "Use my local weather" shows the real sky and temperature (Open-Meteo, location asked once, rounded to ~1 km)
- [x] 127. Sky tile: one big switch that steps morning → day → evening → night, plus Auto; the emoji buttons and the two-way dial are gone (Settings uses the same switch)
- [x] 128. View tile shows the places of the course you are in (English: London, Edinburgh, Oxford, Cambridge; French: Paris; Spanish: Madrid; Chess: the royal castle; Coding: the tech city), remembered per course; "Live city" switch
- [x] 129. The original Wisdawn clouds are back (the shader clouds removed); the water stays
- [x] 130. No swans on the river, only boats; the city moves again (London Eye turns, the bus crosses the bridge, windows light up) and each place has its own traffic (buses and cabs, cars and scooters, carriages, light pods, cyclists) with lights at night
- [x] 131. Dynamic Island keeps one width (no more jumping), plays sounds when opened and closed, and shows every live activity: focus timer, calm music, live weather and temperature, goal, streak, rewards, next lesson
- [x] 132. Wisdawn ID made by Wisdawn: first name + two words, letters only, no numbers (e.g. amira.silverlark), unique across all accounts, never editable; every old ID replaced; the owner ID @naseemudheen is reserved for the owner email and is the only key to the owner console
- [x] 133. Avatar maker in the phone-avatar style: big stage, a row of 19 categories, every option shown on your own avatar (face details close up); new face shapes, real eyes with coloured irises, eye colour, noses, freckles, more skin tones, hair colours and mouths; shaded skin and glossy hair
- [x] 134. The Pass scan code: round dots, rounded corner eyes and your avatar in the middle (high error correction; tested readable at 120 px)

## Phased plan: Phases 0 to 6, Phase 8 started (13 Dec 2026, night)

- [x] Roadmap and audit (`docs/audit/WISDAWN_IMPLEMENTATION_ROADMAP.md`)
- [x] Silent buttons, menus, cards and navigation; learning audio with Pause, Resume, Replay, Stop and clear errors
- [x] Planes and birds removed from the sky
- [x] Login: Face ID, passkey, create account only
- [x] Setup: choose a course (only chosen courses show), Wisdawn's language, gender optional
- [x] Permission sheets for notifications and the microphone
- [x] Control Center at the side of feature pages with the island inside; Home keeps the island on top
- [x] Wisdawn sky tile; View tile and Place Explorer with passport stamps
- [x] Home: hero plus Today, Progress and Explore tabs
- [x] Menu panel animations; one card entrance everywhere
- [x] Real water around boats
- [x] Book picker: only real books, Wisdawn covers, fly-in animation, reader follows the sky
- [x] Learning brain: FSRS memory, eight skills with six mastery states, mistake types, four-step hints, re-teaching
- [x] Guide with nine teaching modes
- [~] Interface languages: menus, sign-in, Home tabs, lesson buttons in six languages; lessons and long pages still English
- [ ] Phase 7: English A2 to C2 lesson content, more French, Spanish and Python
- [ ] Phase 9: chess.com-style chess
- [ ] Phase 10: human-style guide characters, house ads, avatar and scan code polish
- [ ] Phase 11: server-checked rewards, teacher, class and guardian views (live classrooms and payments need accounts)
- [ ] Phase 12: accessibility pass, browser tests, launch

## 19 Dec 2026

- [x] Island and Control Center back in the top bar; on feature pages they join when the bar folds on scroll
- [x] Switching course moves the whole app (Home, Learn, Practice, sessions, background) with a course-change transition
- [x] Headphones and speakers in the Control Center; island alerts; read-aloud pauses when headphones come off
- [x] Automatic sign-in on return; camera face sign-in with permission, blink check, kept on the device
- [x] Around the world: nine real places with their landmarks

## 19 Dec 2026: school and university

- [x] Island in the exact top centre on every screen size; worlds per section with their own colours and transitions
- [~] 31 interface languages (menus in all; more screens in seven; lessons still English)
- [x] Nine real-life subjects with labs, checks, real-world links and projects; live knowledge feeds
- [x] Classes like Google Classroom (needs RUN_ME.sql)
- [x] Live video classes like Zoom, up to 6 people (no recording, no relay server)
- [x] Reels: narrated explainers, community videos with review and reports, AI teacher reels (AI key)
- [x] Checkable certificates, teacher certificates, signed Open Badges 3.0 (signing key), transcript
- [ ] Phase 21: English A2-C2, chess.com-style chess, guide characters, house ads, server-checked rewards

## 19 Dec 2026: Wisdawn 2.0

- [x] Courses only: subjects became courses; /subjects redirects to /courses; the course decides Home, Practice, the Island and the background
- [x] Backgrounds visit the course country's places day by day (Dubai and the Arabian desert for Business)
- [x] Quality modes High, Balanced, Efficient
- [x] Ocean dive in 3D with sourced animals and a text version
- [x] Solar System in 3D with real planet positions, time controls, asteroid belt and a text version
- [x] Arabian desert at evening with Islamic geometric design; glass Dubai
- [x] Dynamic Island shows live activities and the course's next step
- [x] Wis assistant (Alt+W, menu, opt-in "Hey Wis"), voice and text
- [x] Wisdawn Edits: fact reels with no camera; Real videos (NASA)
- [x] Certificates given automatically; kept in the profile; owner console only for the owner
- [x] Smart board with pen pressure, shapes, text, notes, graphs, pages, undo, export
- [x] Live classes: shared board with permission, reactions, polls, captions, notes, attendance, consented recording, lock, breakout rooms, permissions
- [x] Reader: highlights, notes, bookmarks, search, night and sepia pages, time left, swipe, export
- [x] New app icon and install manifest
- [x] Update notice when a new version is live; Dependabot and CI
- [x] Premium: Wisdawn One at /one (/royal redirects) with perks and four plans; Stripe Checkout + signed webhook + membership check are built; taking payments needs the owner's Stripe keys and prices
- [ ] TURN relay for live classes behind strict networks; more than 6 people needs a media server
- [ ] English A2-C2, chess.com-style chess, guide characters

## Visual realism (20 Dec 2026)

- [x] Rendered 3D worlds for every section, AVIF and WebP at three sizes, with sources in the asset register
- [x] Environment engine: light per phase, cross-fade, parallax, drift, ambient particles, quality, data saver, reduced motion, failed-image handling
- [x] Six light phases from the device clock, with an override in Settings that applies without a reload
- [x] World and visual-quality choices in Settings
- [x] Weather only outdoors
- [x] Home world behind start, sign-in and setup
- [x] NASA planet maps in the 3D Solar System; sea-fan cut-outs in the 3D ocean
- [x] Wis as a full-screen voice-only orb; chat on the Wis AI page
- [x] Playwright visual tests at seven widths, day and night, no-WebGL fallback
- [ ] Language-city plates (cities, Dubai, Arabian desert) as renders or photos
- [ ] Poly Haven HDRIs and ambientCG materials in the renders (needs network access to those sites)
- [ ] Clickable objects on the world plates; separate depth layers
- [ ] Live video backgrounds (needs licensed footage)
- [x] App icon from the owner's W mark
- [x] Instant light and dark switching
- [x] One AI identity (Wis) with teaching modes
- [x] Every course has its own rendered world; Explore works
- [x] Setup shows the real steps it runs
- [x] Full course catalogue (languages by continent, sciences, maths, computing, law, business, humanities, creative, life skills) with honest availability
- [ ] Full lessons for the catalogue courses still in preparation
- [ ] Regional English (British, American, Australian, Canadian) throughout the English course
- [ ] Social: friend groups with server-made room codes, chat, voice and video calls with age safeguards
- [x] Wisdawn ID card as the key in live classes (scan to admit, class code QR) and to add friends
- [x] Study Desk for homework, assignments and projects
- [x] Five music moods
- [ ] ID card checked by the server for groups and calls (needs authenticated realtime channels)
- [x] Wis as a plain control (top bar, Control Center, menu) that opens the full animated orb; no floating corner orb
- [x] Drawn indoor library behind the library pages
- [x] Course accent colours on the Control Center, menu, island and buttons
- [x] Background picker shows the course's own backgrounds first
- [x] Space with an original Milky Way and nebulae; vivid turquoise ocean
- [x] Desert detail (lee shadows, ripples, scrub, glints, heat shimmer); sun shafts and mist on every painted place
- [x] Study Desk templates, steps, word goal, writing tools, focus timer, Word and text download
- [x] Guided setup with Wis (name, birthday, gender, country, school/university lookup, hobbies, dream, course, rhythm, avatar)
- [x] Passkey or Face ID account only (cloud passkeys when switched on in Supabase; device account until then)
- [x] Intro film for new learners (also in Settings)
- [x] Night-Earth space plate; live comets and satellite; live ocean shafts, caustics, fish
- [x] Music audible and metered; music app links removed
- [x] Side menu hides on scroll; island, Wis and Control Center stay
- [x] Reels and Home plan follow the active course
- [ ] Owner: switch on Supabase "Anonymous sign-ins" and "Passkeys" (relying party = the site's domain)
- [x] Sign-in: Face ID and passkey only; prompts only from a tap; one-prompt cloud or device sign-in
- [x] Face ID or passkey before deleting data, accounts or keys
- [x] Wake words "Wis", "Hey Wis", "Hello Wis"; "Say Wis" switch; real weather answers
- [x] Reels: one mixed feed, starts at once
- [x] Setup: combos, languages, subjects; up to 3 courses
- [x] Wisdawn Score on Home and the ID card
- [x] Borderless scan code on the card back; midnight-blue switches; dial ring
- [x] Avatar outfits (28 presets, age and gender fitted), neck fixed
- [x] Identity statement and 20-feature plan for professionals (docs/IDENTITY.md)
- [ ] Payments (Wisdawn One, Pro design export, marketplace, creator payouts): needs a payment provider, KYC and payout rules
- [ ] End-to-end encrypted chat and calls between friends (design ready in the plan; needs the cloud tables)
- [ ] Design studio (Canva-like) with "Made with Wisdawn" mark


## 20 Dec 2026 (late)
- [x] No emoji in the interface: Wisdawn icons and drawn flags, with a test that checks every emoji has one
- [x] More rearranged (Learn, Courses, Create and explore, Wisdawn One, Account); Discover and Achievements removed from it
- [x] Wisdawn One membership page (perks, plans); payments closed until a provider is connected
- [x] Wisdawn account card: no show front/back button; "ID card" and "Pass" wording replaced
- [x] Control Center "Place"; Edinburgh buildings grounded; waterfront trees for every country
- [x] Settings sign-in with Face ID or a passkey only; add a key to the signed-in account; no email form
- [x] Face ID and passkey failures explained in plain words with the device's error name
- [ ] Face ID on the owner's iPad: needs the owner to try again and send the new message shown, if it still fails

## 20 Dec 2026 (night, round 2)
- [x] Campus page after Courses: Today, People, Meetings, Desk, Syllabus, Planner
- [x] End-to-end encrypted chats and groups between friends, with safeguarding (needs the Campus database update to be run)
- [x] Voice and video calls from a chat, with a ringing message and Answer
- [x] Meetings: start, join by code, schedule with reminder and invite link
- [x] Syllabus tracker with CBSE 10, CBSE 12 PCM/PCB and first-year engineering, or pasted syllabus
- [x] Planner with weekly timetable, exams, deadlines, events and reminders
- [x] School and university notices from the institution's website, with notifications while Wisdawn is open
- [x] Setup: no skips, avatar follows gender, account card shown at the end
- [x] Six new courses with lessons and projects; three new combos
- [x] Wis conversation without the AI service; arithmetic; relevant encyclopedia answers only
- [ ] Notifications to a closed app (needs Web Push with a server key)
- [x] Wis speaking like ChatGPT everywhere (gateway live with the owner's Gemini and OpenRouter keys, verified on /status on 27 Dec 2026)

## 21 Dec 2026 (round 3)
- [x] WisMessage, WisMeeting, WisWatch, WisMusic names
- [x] 10-digit Wisdawn number; find friends by exact ID name or number (needs the Wisdawn numbers database update)
- [x] Focus modes in the Control Center, on the Dynamic Island and in every alert
- [x] Island: next class or exam, Focus, incoming call with Answer and Decline
- [x] Encrypted photos, videos, files and folders in chats; Campus rules; reports (needs the Campus database update)
- [x] Campus Notes (write, dictate, upload, read in app)
- [x] Timetable and test schedule import (paste, speak, text file); revision plan; weekly report
- [x] Mac-style Settings; Face ID check; camera face sign-in removed
- [x] Pen tray (pen, fineliner, marker, eraser, pencil, colours, shapes)
- [x] Challenge round in every subject lesson
- [x] Course categories and search; Biology, Economics, Geography, Art and design
- [ ] Reading a photo of a timetable (needs an image-reading service or the AI key)
- [ ] Automatic detection of adult images (needs a moderation service); rules and reports are in place

## Round 5 (21 Dec 2026)

- [x] Liquid Glass icon tiles everywhere (two-layer symbol, light colours, no pink)
- [x] Glass switches (lens knob while pressed) and glass notification banners
- [x] Long names shrink to fit on the account card, Settings and profile; Home greets by first name
- [x] Writing Tools redesign: Describe your change (Wisdawn AI), change marks, Try again
- [x] 15 new language courses with an A1 starter unit each (German, Italian, Portuguese, Arabic, Hindi, Malayalam, Tamil, Japanese, Chinese, Korean, Russian, Turkish, Indonesian, Swahili, Dutch)
- [ ] More units for the new languages, painted cities for Brazil, China, Korea, Russia, Türkiye, Indonesia, East Africa and the Netherlands

## Launch day (25 Dec 2026)

- [x] Owner console for @naseem.livelypine (database-checked), People tab, Setup check, owner row in Settings
- [x] RUN_ME.sql safe to re-run; people search fixed; owner, search and chat rules tested in a local Postgres
- [x] Progress saved to the account automatically; device remembers the last account (a password became optional on 27 Dec 2026)
- [x] WisMeeting: invite friends by Wisdawn ID or number, invites ring the friend; TURN relay support
- [x] Wis talks like a friend (default mode), remembers name and likes; smart search in the top bar
- [x] Smooth mode on by default; soft 3D avatars
- [ ] Owner: switch on Supabase anonymous sign-ins and passkeys, run RUN_ME.sql (Setup check shows each step)

## Launch day, final round (25 Dec 2026)
- [x] Automatic updates (switch over on the next page, never mid-lesson or mid-call); version and manual check in Settings > About
- [x] Privacy policy, terms, child safety, help and feedback pages; robots, sitemap, share image, security headers
- [x] Help and feedback without email; owner console Messages tab
- [x] Delete account (Face ID + typed confirmation)
- [x] One-tap account gate in WisTalk, friends, WisMeeting invites and card scans (no "Sign in" / "Create account")
- [x] WisTalk: search anyone by Wisdawn ID or number, real profile card with Message, Voice, Video, Meet; Meet button and profile in chats; previews, times, unread counts and menu badge
- [x] WisMovie theatre: library of real NASA films (Earth in 4K, deep space, the Sun, oceans), HD by default and 4K originals where NASA published them; Cinema and Planetarium; 4D effects
- [x] Eight new country scenes; Arabian caravan and date palms redrawn; climate-aware weather
- [x] Page transitions; guess-first lesson flow in subject lessons
- [x] Rain drawn in four layers; Smooth mode pauses cloud billow and drops the cloud edge filter on cloudy days; WisWatch builds only nearby reels
- [x] Anonymous sign-ins, passkeys and email/password are on in the Wisdawn cloud (checked on 27 Dec 2026 through the cloud's public settings)

## AI gateway (27 Dec 2026)
- [x] Central provider-agnostic gateway in `src/lib/server/ai` (Gemini, Groq, OpenRouter, Anthropic adapters) — 21 mocked tests pass
- [x] Sequential fallback before the first word, bounded retries, timeouts, cancellation
- [x] Wis, tutor, Writing Tools, timetable photos and AI reels all use the gateway; no direct provider calls elsewhere
- [x] SEARCH / SOURCES protocol unchanged; Wikipedia lookup as an honest independent source
- [x] Gemini adults only; personal context withheld from free tiers; privacy page updated
- [x] Owner-only AI diagnostics (`/api/ai/health`, owner console Live tab); public status without provider names
- [x] Per-visitor request limits on AI routes
- [x] Verified in production with real keys (27 Dec 2026, /status)

## Razorpay (27 Dec 2026)
- [x] Order, checkout, server confirmation and webhook for Wisdawn One; signature and amount checks; idempotent receipts — 3 tests pass
- [ ] Live payments (needs the owner's Razorpay account, KYC, keys and prices on Vercel)

## Getting back in (27 Dec 2026)
- [x] One-time code / QR from a signed-in device, recovery codes, owner-made code, then a new password — tests pass with the cloud mocked
- [ ] Tried against the real Wisdawn cloud (first real use)

## Hardening (27 Dec 2026, from the external review)
- [x] AI routes: own-site only, size limits before reading, per-visitor minute and day limits, hourly budget, refusals counted for the owner — 5 tests pass
- [x] Stripe webhook: every write checked (500 so Stripe retries), malformed events refused, out-of-order events recorded, duplicates harmless — 7 tests pass
- [x] Setting a password reserves the Wisdawn ID on the server with a plain reason for every refusal (no more "check your connection" for a missing name or a taken ID) — 8 tests pass
- [x] One current inventory: `docs/CURRENT_STATE.md`; README, PROJECT_SPEC, PHASE_LEDGER and IDENTITY corrected and pointed to it
- [ ] AI limits shared across server instances (needs a database table or Vercel KV)

## Opening film, logo, Wis setup, Wis Films and sign-in (27 Dec 2026, evening and night)
- [x] Opening film: ray-traced black hole, slow documentary planet shots on 4K/2K maps, sunrise over Earth, slow-motion big bang; then the start screen on soft dark navy; floor-break finale and electric orb removed at the owner's request
- [x] Recorded narration (Kokoro-82M) and orchestral score (MuseScore General) with the sound effects baked into one file (`public/audio/intro-film.m4a`); starts once the opening shots and sound are ready; animated "Put on your headphones" after the tap; moons drift slowly; carries on to setup by itself 3.6 s after the logo
- [x] Logo: platinum ribbon W on a deep royal tile; a gold light roams round the W on the start screen and the in-app emblem (36 px and up); static icons without it; one generator (`scripts/brand/make-logo.py`)
- [x] ~~Setup opens on "Meet Wis"; Wis flies beside every setup step~~ removed later the same night at the owner's request; setup is the step-by-step pages again
- [x] Wis Films: a new film on the 1st of each month in WisWatch, drawn live by the film engine from a script (12 stories), recorded score and narration for Dec 2026 to Nov 2027 (3 tests); monthly recording workflow `.github/workflows/wis-films.yml`
- [ ] Wis Films workflow's first run on GitHub (needs "Read and write permissions" for workflows if the repository restricts them)
- [x] Sign-in on any device (password, passkey from another device, sign-in code) restores the account's profile and progress first, then Home (browser run with the cloud mocked: Home in about 1 s); the automatic sync never writes over a saved profile with an empty or someone else's device (4 tests)
- [x] After the one setup Wisdawn opens freely on that device; the lock screen only after "Lock now"
- [x] Wisdawn Face: models preloaded and cached, three readings then an immediate match, quick blink detection; face numbers kept on the device only (no longer in the cloud progress copy or sealed backups)
- [x] Permanent Wisdawn ID shown under the name as it is typed
- [ ] Face ID, passkeys and Wisdawn Face tried on the owner's real devices after these changes

## Owner's order, 27 Dec 2026, 21:37
- [x] "permission denied for table profiles": profile reads and writes, friend requests and suggestions go through server routes (3 tests)
- [x] "People you might know": real, recently active, discoverable people in the same age circle only; children get none
- [x] Owner console: every real account with country (city for adults), device, last visit and who is on now; swipe left to delete an account or a feedback message; clear unfinished sign-ups older than a week
- [x] Chat and WisTalk: replies, reactions (icons), copy, date dividers, grouped bubbles, swipe right to reply
- [x] Time-lapse: slower steps, colours and the evening sun on the water blend in; dark only from evening
- [x] Lock screen and sign-in page unlock with Wisdawn Face (camera) automatically; Wisdawn Face offered first on laptops and tablets
- [x] WisWatch: subject chips (Space, Earth, Mars, Moon, Black holes, the Sun, Deep space, Oceans, Technology), real footage first, loading state and "Try again"
- [x] Setup back to the step-by-step pages (Wis guide removed)
- [ ] Owner console and presence seen with real visitors on the live site
- [ ] Wisdawn Face tried on the owner's own laptop and tablet

## Production repair phase — 1 Jan 2027

- [x] Restore authenticated Data API table grants while retaining RLS; verified grants for vaults, profiles, announcements, classes and class_members.
- [x] Reconcile weekly league table and RPC definitions; verified both RPCs exist in production.
- [x] Make Wis greeting use its supplied date consistently for streak and daily XP calculations.
- [x] Remove the duplicate/invalid practice-session destination from More.
- [x] Remove primary-sidebar destinations from the More menu and improve secondary navigation grouping/layout.
- [x] Correct the Speak pronunciation shortcut to /pronunciation.
- [x] Add consistent microphone permission, transcript display and error feedback to Wis, Wis chat, tutor dictation and scenario dictation.
- [x] Remove Wis's duplicate microphone stream used only for orb animation.
- [x] Ensure speech playback errors release the voice conversation flow.
- [ ] Run npm run check, npm test, npm run build and Playwright on the repair branch.
- [ ] Test microphone and speech output on Chrome, Edge and Safari on actual devices; verify unsupported/browser-denied fallback.
- [ ] Complete all learner, teacher, social, classroom, AI, media, payment and account recovery end-to-end acceptance journeys.
- [ ] Re-run production HTTP/DB error logs and verify vault sync with a real signed-in account on two devices.
