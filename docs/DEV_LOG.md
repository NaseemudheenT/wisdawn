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
