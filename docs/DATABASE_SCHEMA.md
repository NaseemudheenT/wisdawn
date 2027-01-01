# Database schema

## Live now: the Wisdawn cloud (Supabase), 12 Dec 2026

Migration: `supabase/migrations/20261212000000_wisdawn_cloud.sql`. Tested on PostgreSQL 16 with Supabase-style `auth.uid()`/`auth.jwt()`: every rule below was checked (own rows only, unique Wisdawn ID, owner-only numbers).

| Table / function | Columns | Who can do what |
|---|---|---|
| `profiles` | id (= auth user), handle (unique Wisdawn ID, made by Wisdawn: `^[a-z]{2,12}\.[a-z]{6,24}$`, or the owner's `naseemudheen`; locked by the `profiles_lock_handle` trigger), display_name, look, level, country, discoverable, created_at, updated_at | Each person reads and writes only their own row; nobody can type or change a handle |
| `assign_wisdawn_id(display)` | makes (or returns) the signed-in account's Wisdawn ID: first name + two words, then three; the owner email gets `naseemudheen` | Signed-in accounts |
| `is_wisdawn_owner()` | true only for the owner ID on an owner email | Signed-in accounts |
| `wisdawn_new_id`, `wisdawn_id_name`, `wisdawn_id_words` | helpers (same word lists as `src/lib/wisdawn-id.ts`) | Server only |
| `vaults` | user_id, payload (locked JSON), device, updated_at | Own row only. The payload is locked on the device with the learner's sync password (PBKDF2 310k + AES-256-GCM); the server cannot read it |
| `royal_customers` | user_id, email, plan (monthly/yearly/family/lifetime), source, started_at, ends_at | Learners read their own; only the server (service key, e.g. a payment webhook) writes |
| `app_owners` | email | Not readable by anyone through the API |
| `owner_stats()` | accounts, new this week, synced today, Royal customers, latest 20 sign-ups (ID, name, date) | Signed-in owners only; everyone else gets nothing |

Sign-in: Supabase email one-time code or link (`signInWithOtp`). To show a 6-digit code in the email, add `{{ .Token }}` to the Magic Link email template. Set the Site URL and redirect URL to the live site, e.g. `https://<site>/settings`.

Environment: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (see `.env.example`). Without them the app works on the device alone and Settings says the cloud is not connected.

## Added 19 Dec 2026: classes, reels, credentials

Migrations `20261219000000_classrooms.sql`, `20261219010000_reels.sql`, `20261219020000_credentials.sql` (all included in `supabase/RUN_ME.sql`). Tested on PostgreSQL 16 with stand-ins for Supabase auth and storage.

| Table / function | What it holds | Who can do what |
|---|---|---|
| `classes` | id, owner, name, subject, description, code (6 letters/digits), created_at | Members see their classes; teachers make them with `create_class` |
| `class_members` | class_id, user_id, role (teacher, student, guardian), display_name | Classmates see each other; you can leave; the teacher can remove |
| `class_posts` | announcements, materials, projects (due date), live notes | Members read; teachers write |
| `class_submissions` | a student's work, grade, feedback | The student and the class teachers read; students hand in and edit until marked; only `grade_submission` marks |
| `join_class(code, role, name)`, `create_class(...)`, `grade_submission(...)`, `is_class_member`, `is_class_teacher` | | Signed-in accounts |
| `reels` | owner, class_id, class_only (children), title, subject, description, path, seconds, status (pending, approved, rejected, hidden), reports | Public sees approved reels that aren't class-only; makers see theirs; classmates see their class's; insert only as pending into your own folder |
| `reel_reports` | reel, reporter, reason | One per person; three hide a reel (`reel_reported` trigger) |
| `review_reel(id, status)` | | The class teacher or the Wisdawn owner, never the maker |
| storage bucket `reels` | private, 50 MB, MP4/WebM/MOV | Upload only into your own folder; read only when the reel can be seen |
| `credentials` | holder, holder_name, kind (self-paced, teacher), title, description, criteria, evidence, class_id, issued_by, issued_at, revoked_at | Holder and issuing teacher read; no direct writes |
| `record_self_paced_credential`, `issue_class_credential`, `revoke_credential`, `verify_credential(id)` | | Learners record their own; teachers issue to their students; `verify_credential` is public |

# Full schema (draft for later phases)

## 19 Dec 2026 (evening): no schema change

Wisdawn 2.0 adds no tables. The smart board, reader highlights, notes and bookmarks, quality choice and Wis settings stay on the device (`localStorage`); live-class polls, notes, captions, reactions and attendance travel over the existing Realtime broadcast channel and are not stored.

Status: **draft for review**. The schema is built with migrations in Phase 08 (PostgreSQL + Drizzle). The content
types in `src/data/types.ts` already match the content tables below.

## Core entities

| Table | Key columns | Notes |
|---|---|---|
| users | id, email (unique), email_verified_at, created_at, deleted_at | Soft delete, purged after 14 days |
| profiles | user_id (PK/FK), display_name, handle (unique), avatar_look (json), support_language, accent, spelling_pref, daily_goal_xp, reminder_time, timezone | |
| sessions / accounts | per auth library | Phase 02 decides Auth.js or Better Auth |
| levels | id ('pre-a1'…), code, name, summary, outcomes (json), order | |
| units | id, level_id, number, title, summary, covers (json), milestone, status, version | |
| chapters | id, unit_id, title, order | |
| lessons | id, chapter_id, title, kind, skills (text[]), minutes, xp, order, prerequisites (text[]), status, version | Review workflow statuses |
| exercises | id, lesson_id, kind, order, payload (jsonb), answer_key (jsonb), explanation, difficulty, audio_asset_id, image_asset_id | Validated by kind |
| assets | id, type, file_url, description, alt_text, licence, usage | |
| lesson_attempts | id, user_id, lesson_id, started_at, finished_at, accuracy, xp_awarded, client_attempt_id (unique) | Idempotent |
| answers | id, attempt_id, exercise_id, response (jsonb), correct, first_try, created_at | Source of skill evidence |
| skill_mastery | user_id, skill, level_id, score, evidence_count, updated_at | One row per skill per level |
| vocabulary | id, word, pos, ipa_uk, ipa_us, level, senses (jsonb) | |
| saved_words / review_items | user_id, item_type, item_id, strength, due_at, interval_days, ease | Spaced repetition |
| mistakes | id, user_id, exercise_id, response, correct_streak, resolved_at | |
| tests / test_results | id, kind, level_id, unit_id, pass_rules (jsonb) / user_id, test_id, scores (jsonb), passed | Per-skill scores |
| xp_events | id, user_id, source, source_id, amount, created_at, unique(source, source_id) | Never awarded twice |
| streak_days | user_id, local_date, met_goal, freeze_used | Time-zone aware |
| missions / user_missions | template, period / user_id, mission_id, progress, completed_at, rewarded_at | |
| achievements / user_achievements | id, category, criteria (jsonb), reward / user_id, achievement_id, earned_at | |
| leagues / league_members | id, tier, week_start / league_id, user_id, xp, final_rank | |
| friendships, blocks, challenges | | Privacy rules enforced in queries |
| quill_ledger | id, user_id, amount, reason, ref_id, unique(reason, ref_id) | Reward currency, append-only |
| notifications, notification_prefs | | |
| subscriptions | user_id, plan, provider, status, renews_at | |
| certificates | id, user_id, level_id, issued_at, verification_code, score_report (jsonb) | |
| speaking_sessions, recordings | user_id, scenario_id, transcript, feedback (jsonb) / storage_key, delete_after | Deletable by the user |
| ai_interactions | user_id, kind, prompt_hash, tokens, created_at | No raw private data retained longer than needed |
| admin_users, audit_logs | role / actor_id, action, target, at | Every admin read of learner data is logged |

## Campus chats (migration `20261220000000_campus_chat.sql`, also appended to `supabase/RUN_ME.sql`)

End-to-end encrypted: the server stores only ciphertext.

| Table | Columns | Who can read / write |
|---|---|---|
| `profiles.age_band` | `child` \| `teen` \| `adult` (published by the learner's device) | Used by `can_talk` for safeguarding |
| `chat_keys` | `user_id` PK, `public_key` jsonb (ECDH P-256 JWK), `updated_at` | Read: any signed-in user. Write: own row only |
| `chat_groups` | `id`, `name` (1–60), `created_by`, `created_at` | Read: creator and members. Create/rename/delete: creator |
| `chat_members` | `group_id`, `user_id`, `wrapped_key` (group key encrypted to the member), `iv`, `wrapped_by`, `added_at` | Read: members. Add: the group's creator, only themselves or friends who pass `can_talk`. Remove: the member or the creator |
| `chat_messages` | `id`, `room` (`dm:<a>:<b>` or `g:<group id>`), `sender`, `kind` (`text` \| `call` \| `meeting`), `iv`, `body` (ciphertext), `created_at` | Read and send: only people in the room (`in_chat_room`). Delete: the sender |

Functions: `can_talk(a, b)` (accepted friends, and both adults or both under 18), `is_chat_member(g)`, `in_chat_room(room)`. `chat_messages` is added to the `supabase_realtime` publication so new messages and calls arrive live (Realtime applies the same row rules).

Campus planner, syllabus tracker and school-updates state live on the device (localStorage keys `wisdawn-planner`, `wisdawn-syllabus`, `wisdawn-school-updates`); the chat private key is `wisdawn-chat-key` and travels only inside the password-locked progress backup.

## Wisdawn numbers (migration `20261221000000_wis_number.sql`)
`profiles.wis_number` bigint unique, 10 digits, given by the `profiles_wis_number` trigger and never changed. `find_people(q)` now matches only the exact Wisdawn ID name or the exact number (and returns `wis_number`).

## Campus files and reports (in `20261220000000_campus_chat.sql`)
Private storage bucket `campus-files` (25 MB limit): read and upload only inside rooms the user is in (`in_chat_room` on the first path segment), delete own. Files are encrypted on the device before upload. `chat_reports` (reporter, message_id, room, reason, shown_text): insert by people in the room, read by owners only. `chat_messages.kind` also allows `file`.

## Wisdawn One and notifications (migration `20261221010000_wisdawn_one_and_push.sql`, also in `supabase/RUN_ME.sql`)

- `royal_customers` (table name kept so nothing breaks; it holds Wisdawn One members): adds `stripe_customer`, `stripe_subscription` (unique), `status`; the plan check allows `monthly`, `yearly`, `family`, `teams`. Rows are written only by the Stripe webhook on the server (service role); no email is stored.
- `is_wisdawn_one()`: true when the signed-in user has an active or trialing membership that hasn't ended. Used by the app to raise the course limit to 5 and show the member banner.
- `push_subscriptions` (endpoint primary key, user_id, p256dh, auth, created_at): one row per device that turned on "When Wisdawn is closed". RLS "push: own" lets a user add, read and delete only their own rows; the server sends with the service role and deletes endpoints the push service reports as gone.

## Owner by account (migration `20261225000000_owner_by_account.sql`, also in `supabase/RUN_ME.sql`)

- `app_owner_accounts (user_id uuid primary key → auth.users, added_at)`: RLS on with no policies (only the functions below read it). Holds the owner account @naseem.livelypine (added by the migration from `profiles.handle`).
- `is_app_owner()`: the signed-in account is on that list (or, for older email accounts, its email is in `app_owners`). `is_wisdawn_owner()` now returns the same.
- `owner_stats()`: adds `with_id` and `friendships`; active today counts sign-ins and progress saves.
- `owner_people(q, lim)`: one row per account for the owner (handle, number, name, age group, country, level, joined, last seen, last progress save, Wisdawn One, friends, searchable). Returns nothing to anyone else.
- `find_people(q)`: fixed so a name search never casts text to a number.
- `chat_reports` "owners read" policy uses `is_app_owner()`.
- `vaults.payload` may now be `{ kind: "progress", v: 2, data }` (saved automatically, readable only by its owner under RLS) or an older `{ kind: "encrypted-backup" }`.

## Help and feedback, account deletion (25 Dec 2026)
- `feedback` (id, created_at, user_id → auth.users on delete set null, handle, kind in feedback|problem|privacy|safety|idea, message 3–2000 chars, page, build, done). RLS on, no policies: written only by the server (/api/feedback, service key), read only through `owner_feedback(lim)`; `owner_feedback_done(fid, is_done)` marks a message handled. Both check `is_app_owner()`.
- `account_files(uid)`: service-role only; lists the storage objects an account uploaded (reels folder, chat files it owns) so /api/account/delete can remove them before deleting the auth user (every table row cascades).
- `assign_wisdawn_id(display, wanted default null)`: keeps the ID the device already shows when it is free and well-formed; otherwise a new one.

## Owner powers (25 Dec 2026)
- `reserved_handles(handle)`: IDs nobody can claim through assign_wisdawn_id (the owner's @naseem.livelypine).
- `make_owner(account uuid, owner_handle default 'naseem.livelypine')`: dashboard only (no grant to anon/authenticated). Adds the account to `app_owner_accounts` and gives it the reserved ID.
- `account_suspensions(user_id, until, reason, created_at, created_by)`, `is_suspended(uid)`, `my_suspension()`, `owner_suspend(target, days, why)`, `owner_restore(target)`. Insert policies on chat_messages, friendships, chat_groups and reels require `not is_suspended()`.
- `owner_people` now also returns id, suspended_until, suspended, is_owner.
- `chat_reports.handled`; `owner_reports(lim)`, `owner_report_done(rid, is_done)`, `owner_delete_message(mid)`.
- `announcements(id, created_at, title, body, until, active)`: everyone reads the current one; `owner_announce(title, body, days)`, `owner_end_announcements()`.
- `owner_growth(days)`: per day new accounts, last-seen accounts and message counts (never content).

## 27 Dec 2026: AI gateway — no schema change

The multi-provider AI gateway needs no tables: provider health is kept in server memory and nothing about AI requests
is stored. The owner diagnostics reuse the existing `is_app_owner` database function.

## 27 Dec 2026: Razorpay — no schema change

Razorpay memberships use the existing tables: a `royal_customers` row with `source = 'razorpay'`, `status = 'active'`
and `ends_at` (31 days, or 366 for yearly; an early payment extends from the current end), and a `payment_receipts`
row whose `id` is the Razorpay payment id (so a payment is never counted twice) and `amount_cents` holds paise.

## 27 Dec 2026: account recovery — no schema change

A recovery code is kept only as a SHA-256 hash in the account's Supabase `app_metadata.recovery_hash` (set with the
server key; users can't edit app_metadata) and is cleared when used. One-time sign-in codes are the cloud's own OTPs.

## 27 Dec 2026 (night): film, Wis setup, Wis Films, sign-in — no schema change
- `vaults.payload` (`kind: "progress"`) no longer carries Wisdawn Face's face numbers (`wisdawn-face-*`) or the device lock (`wisdawn-locked-*`): both stay on the device. Older copies are replaced on each device's next save.
- Wis Films are files (`public/audio/films/*.m4a`) and code (`src/lib/wis-films.ts`); nothing is stored in the database.

## 27 Dec 2026 (late night): presence, friends through the server — no schema change
- Presence lives in the auth user's `app_metadata` (written only with the server key from `/api/presence`): `wd_seen` (time), `wd_country`, `wd_city` (adults only), `wd_device`. Only the owner console reads it.
- `profiles` and `friendships` are read and written by server routes with the server key after checking the signed-in user, so the browser no longer needs table grants on `profiles`. Row rules are unchanged.
- Chat replies and reactions are inside the sealed message payload (`re`, `react`); `messages` is unchanged.

## 1 Jan 2027: production reconciliation

- Added supabase/migrations/20270101090000_production_reconciliation.sql to restore authenticated table privileges while leaving RLS enabled, and to create/replace the weekly league table and RPCs. league_weeks remains inaccessible directly to anon/authenticated roles; league reads/writes are mediated by the authenticated RPCs.
- Applied the reconciliation to the connected production project and verified league_submit(date, integer), league_board(date, integer), and authenticated SELECT grants for vaults, profiles, announcements, classes, and class_members. anon still has no SELECT privilege on vaults.
- The security advisor still reports intentionally policy-less server-only tables, mutable search paths on three legacy ID/profile functions, public execution of reel_visible and verify_credential, and SECURITY DEFINER functions that require function-by-function authorization review. These were not bulk-revoked because that could break owner, chat, classroom and credential workflows.
