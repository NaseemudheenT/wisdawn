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
