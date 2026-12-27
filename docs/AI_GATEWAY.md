# Wisdawn AI gateway (27 Dec 2026)

One assistant, Wis, backed by interchangeable AI providers. Every AI feature goes through `src/lib/server/ai/`;
only the provider adapters there call provider APIs.

## Architecture

| File | Role |
| --- | --- |
| `types.ts` | Shared request (`AIRequest`) and normalised stream events (`text`, `search`, `sources`, `usage`, `done`) |
| `config.ts` | Environment variables, provider order, default models |
| `errors.ts` | Safe error classes (`auth`, `invalid_model`, `rate_limit`, `timeout`, `network`, `server`, `blocked`, `empty`, `aborted`, `config`); raw provider bodies are never kept |
| `stream.ts` | Server-sent-events parser; the Wis text stream with the unchanged `\u001eSEARCH` / `\u001eSOURCES` markers; plain text stream for the tutor |
| `providers/gemini.ts` | Google Gemini API, `streamGenerateContent?alt=sse`, key in `x-goog-api-key` |
| `providers/groq.ts`, `providers/openrouter.ts` | Chat Completions (shared `openai-compatible.ts`), `<think>` blocks removed |
| `providers/anthropic.ts` | Anthropic Messages API, the only provider with real web search (`web_search` tool) |
| `router.ts` | Eligibility, sequential fallback, bounded retries, timeouts, cancellation |
| `health.ts` | In-memory last outcome per provider, last provider that answered, light checks, logs |
| `audience.ts` | Adult / minor / unknown from the learner's age or age group |
| `index.ts` | Public exports, `askAI`, `aiReady`, public `aiStatus` |

Consumers: `/api/assistant` (Wis), `/api/tutor`, `/api/write` (Writing Tools), `/api/vision/timetable`, `/api/reel-script`.
Owner diagnostics: `/api/ai/health` (owner only, `is_app_owner` checked by the database from the caller's token) and the
"Wis AI providers" panel in the owner console (Live tab). Public: `/status` shows whether the AI services accept the key
(no tokens) and an hourly real test answer per service, named "main" / "backup" only.

## Order and fallback

Gemini → Groq → OpenRouter → Anthropic (`AI_PRIMARY_PROVIDER` moves one to the front). Only providers with a key take
part. Providers are tried one at a time. Before the first word, a temporary failure (network, 5xx, timeout, a rate limit
with Retry-After ≤ 2 s) is retried up to `AI_MAX_ATTEMPTS` (default 2) and then the next provider is tried; `auth`,
`invalid_model`, `invalid_request` and `blocked` move on at once. After the first word has been sent, the answer is never
restarted elsewhere: a later failure ends it cleanly. Closing Wis aborts the request and stops any fallback. If every
provider fails the routes answer 503 `ai-unavailable`; with no provider set up they answer 503 `not-configured` and the
app uses its built-in helper, as before.

## Safety and privacy rules

- **Gemini is adults only.** Google's Gemini API Additional Terms (effective 23 Mar 2026) require users to be 18+ and
  forbid use in apps directed at or likely to be accessed by under-18s. Learners under 18 or of unknown age are never
  routed to Gemini; Writing Tools, timetable photos and reels (no age known) skip it. Because Wisdawn is for all ages,
  the owner should review Google's terms (or ask Google) before relying on Gemini at all.
- **Free tiers may use requests for training.** Gemini's unpaid tier (unless `GEMINI_BILLING=paid`) and OpenRouter's
  free models are treated as such: they never receive the `personal` part of a request (name, where the learner
  studies, their dream in their own words, private screens: chats, meetings, friends, account).
- Keys are read only on the server; no client component imports `src/lib/server` (enforced by a test).
- Logs carry provider, model, outcome, timing and token counts only: no message content, no keys.
- Request limits: Wis 30/min, tutor 30/min, Writing Tools 20/min, reels 8/min, timetable photos 6/min per visitor
  (in-memory per server instance); max 20 messages, 6,000 characters each, 40,000 in total; output capped by
  `AI_MAX_OUTPUT_TOKENS`.
- Search: Gemini's Google Search grounding is on for questions that need today's facts (news, prices, scores, weather,
  who holds a post now, "search"); Google's search suggestions are shown unchanged with those answers in a sandboxed
  frame (the `\u001eSUGGEST` part of the stream, base64 HTML, before `SOURCES`), as Google's terms require.
  `GEMINI_SEARCH=off` switches it off. Providers without search are told to say they can't check live information. For knowledge
  questions Wis does its own Wikipedia lookup and cites it (the `SEARCH` marker and a Wikipedia source).

## Environment variables

| Variable | Default | Meaning |
| --- | --- | --- |
| `GEMINI_API_KEY` | – | Google AI Studio key |
| `GEMINI_MODEL` | `gemini-3.5-flash-lite` | Google's recommended fast model (stable) |
| `GEMINI_BILLING` | free | `paid` once billing is on (then personal context is allowed) |
| `GEMINI_SEARCH` | on | `off` disables Google Search grounding (see above) |
| `GROQ_API_KEY` / `GROQ_MODEL` | – / `llama-3.3-70b-versatile` | Groq |
| `OPENROUTER_API_KEY` / `OPENROUTER_MODEL` | – / `openrouter/free` | OpenRouter; the default is the Free Models Router (no token cost). A paid model must be set on purpose |
| `ANTHROPIC_API_KEY`, `ASSISTANT_MODEL`, `TUTOR_MODEL` | – / `claude-sonnet-5-5`, `claude-haiku-5-5` | Optional last fallback |
| `AI_PRIMARY_PROVIDER` | `gemini` | First provider to try |
| `AI_FALLBACK_ENABLED` | `true` | `false` = only the first eligible provider |
| `AI_DISABLED_PROVIDERS` | – | Comma list, e.g. `groq,anthropic` |
| `AI_REQUEST_TIMEOUT_MS` | `25000` | Time to the first word, per attempt |
| `AI_MAX_OUTPUT_TOKENS` | `4096` | Upper limit for any request |
| `AI_MAX_ATTEMPTS` | `2` | Tries per provider for temporary failures |

## Tests

- `npm run test` runs `tests/unit/ai-gateway.test.ts`: every provider API is mocked (no credits). Covers success,
  each fallback step, all failing, missing keys, invalid configuration, auth failure, rate limits, timeouts,
  cancellation, stream parsing/completion/errors, no failover after the first word, the SEARCH and SOURCES markers,
  the tutor and assistant routes, adults-only Gemini, personal-context minimisation and no secrets in responses or
  client code.
- Real keys, manually: `GEMINI_API_KEY=… OPENROUTER_API_KEY=… npx tsx --tsconfig tsconfig.json scripts/ai-smoke.mts`.

## Deploying

Add the keys in Vercel (Production) from a terminal, `npx vercel env add GEMINI_API_KEY production`, then redeploy.
Check `/status` (no tokens + hourly test answer) and the owner console's "Test a real answer".

## Known limits

- Health and "last served" are per server instance (memory) and reset on restarts.
- The age used for routing comes from the learner's own profile: a safeguard, not proof of age.
- Rate limits are per instance, best effort.
- OpenRouter's free router picks a different free model each time; quality and availability vary, and free models
  have their own rate limits.
- Live web search only through Gemini (adults) or Anthropic; learners under 18 get Wikipedia lookups and an honest note.
