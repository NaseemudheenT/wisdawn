# Wisdawn

Wisdawn is an international learning platform in your browser: languages (English, French, Spanish),
chess, coding, money, business, technology, space, oceans, the human body, climate, civics and thinking skills.
Each course has its own world and its own country: the background, Home, Practice and the Dynamic Island all
follow the course you are in.

## What is inside

- Lessons that teach, let you try, check you and connect to the real world, with a learning brain that spaces
  reviews and re-teaches what you miss.
- 3D worlds: the Solar System with every planet where it is today, and an ocean dive to the bottom of the
  Challenger Deep. Quality adapts to the device.
- Wis, the built-in AI assistant (Gemini, Groq, OpenRouter or Anthropic behind one gateway), called with Alt+W, the
  menu or "Hey Wis" (opt-in), by voice or text.
- One Wisdawn account with no email: Face ID, a passkey, or a Wisdawn ID and password, with a way back in only
  after "Forgot password?".
- WisTalk and Campus for messages, calls, groups and study meetings; Wisdawn One membership (Stripe, Razorpay).
- Live classes like Zoom with a shared smart board, polls, captions, breakout rooms and recording that tells
  everyone; Classes like Google Classroom.
- A smart board with pen pressure, shapes, text, sticky notes and graphs.
- A book reader with highlights, notes, bookmarks, search and night pages.
- Reels: short explainers, real NASA videos, and Wisdawn Edits for making fact reels with no camera.
- Certificates given automatically, checkable by anyone, as signed Open Badges 3.0 when the key is set.
- 31 interface languages, light and dark themes, a sky that follows the time of day.

## Run it locally

Requirements: Node.js 22.6 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
```

Production build: `npm run build && npm start`.

## Scripts

| Command | What it does |
|---|---|
| `npm run check` | TypeScript, ESLint, design tokens, colour contrast, lesson and chess content |
| `npm test` | Unit tests (Vitest) |
| `npm run build` | Production build |
| `npm run smoke` | With the app running, requests every page and expects HTTP 200 |
| `npm run icons` | Rebuilds the app icons from the emblem artwork |

## Setting up the cloud (owner)

1. In Supabase, run `supabase/RUN_ME.sql` once (done on 25 Dec 2026), then `supabase/LATEST_UPDATE.sql` once.
2. In Vercel, set the keys you have: `GEMINI_API_KEY` and/or `OPENROUTER_API_KEY`, `GROQ_API_KEY`, `ANTHROPIC_API_KEY`
   (Wis AI), `SUPABASE_SERVICE_ROLE_KEY` (password sign-in, payments, notifications), the Stripe or Razorpay keys
   (Wisdawn One) and, optionally, `CREDENTIAL_SIGNING_KEY` (signed badges; make one with
   `node scripts/make-signing-key.mjs`). The full list is in `docs/PROJECT_SPEC.md`. Never put secret keys in code.
3. Check `/status` on the live site: it tests the cloud, password sign-in and Wis AI.

## Documentation

- `docs/CURRENT_STATE.md`: what the code does today (the one current inventory; it wins over older notes)
- `docs/PROJECT_SPEC.md`: the product, its decisions and environment variables
- `docs/PHASE_LEDGER.md`: what is built, how it was checked, and what needs the owner's accounts
- `docs/ARCHITECTURE.md`, `docs/DATABASE_SCHEMA.md`, `docs/FEATURE_CHECKLIST.md`, `docs/DEV_LOG.md`

Vercel deploys automatically from the `main` branch; open pages offer a reload when a new version is live.
