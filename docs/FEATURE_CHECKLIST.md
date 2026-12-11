# Feature checklist

Status: ✅ implemented and tested · 🟡 partly built · ⏳ not started.
"Tested" means: production build passes, every route loads without errors in Chrome, every lesson's answer key is
validated (`npm run check:content`), and an automated browser plays the whole journey (start, setup, three lessons,
missions, practice, every account page, theme switch).

## Brand, design and shell
| Feature | Status |
|---|---|
| Englora brand: speech-bubble E mark, lowercase rounded wordmark, favicon | ✅ |
| Rounded type system (Fredoka display, Nunito text, Atkinson for IPA) | ✅ |
| Night theme (default) and London-morning day theme; animated sun/moon switch; circular theme reveal | ✅ |
| London skyline art in night and morning versions (Elizabeth Tower, London Eye, Tower Bridge, the Shard, red bus) | ✅ |
| Live 3D: drifting stars or clouds, pointer parallax, tilting cards, floating art (off with Reduce motion) | ✅ |
| Cinematic start screen: emblem, then name letter by letter, then Start | ✅ |
| Desktop-first layout with sidebar, top bar and right panel; phone layout with bottom bar | ✅ |

## Learner flow and tracking (stored on the device, no account)
| Feature | Status |
|---|---|
| Profile setup shown once: name, avatar builder, language, country, age, level, goals, daily goal | ✅ |
| Returning learners: Start becomes Continue and goes straight to Home; /setup redirects to Home | ✅ |
| Edit profile, change daily goal, sound effects, theme, download progress, reset, delete everything | ✅ |
| XP, daily goal, streak (with streak freezes), gems, words learned, accuracy, minutes, history | ✅ |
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
| Pre-A1 course: 8 units, 50 lessons, 468 exercises (British English, London examples), unit exams, final assessment | ✅ |
| Practice session (mixed) and 9 skill labs drawing on finished lessons | ✅ |
| Dictionary: any English word, with pronunciation audio and examples (Free Dictionary API) | ✅ |
| Listening via browser text-to-speech (en-GB); speaking via browser speech recognition | ✅ |
| Stories and grammar reference | 🟡 (one complete story and one complete grammar topic) |
| A1 to C2 courses | ⏳ Phase 04 |
| AI tutor and conversation partner | ⏳ Phase 07 (screens built, marked "coming soon") |

## Internal tools
| Feature | Status |
|---|---|
| Admin panel and design-system gallery | 🟡 built; hidden from the public site unless `ENGLORA_INTERNAL=true` |
