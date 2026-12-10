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
