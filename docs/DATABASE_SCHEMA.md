# Database schema (draft)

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
