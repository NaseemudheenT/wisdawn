<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:proverba-project-rules -->

## Proverba project rules

- Read `docs/PROJECT_SPEC.md` first. Update it, `docs/FEATURE_CHECKLIST.md`, `docs/DATABASE_SCHEMA.md` and `docs/DEV_LOG.md` at the end of every phase.
- Never replace working functionality with mockups. If something isn't connected yet, the UI must say so.
- Sample data lives only in `src/data/`. Screens must not hard-code learner data.
- Cache Components rules: no `Date.now()`/`Math.random()` during render, no `useSearchParams` outside Suspense, no functions passed from server to client components, `generateStaticParams` for dynamic routes.
- Run `npm run check` and `npm run build` before committing.

<!-- END:proverba-project-rules -->
