# Feature checklist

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
