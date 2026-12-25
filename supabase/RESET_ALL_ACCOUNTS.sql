-- ============================================================================================================
-- WISDAWN FRESH START: DELETES EVERY ACCOUNT AND EVERYTHING IN THEM. THIS CANNOT BE UNDONE.
-- Run it once, before launch, in Supabase -> SQL Editor. Afterwards Wisdawn has no accounts at all.
--
-- Deleted: every account (sign-ins, passkeys), Wisdawn IDs, profiles, saved progress copies, friends, chats,
-- groups, chat keys, reports, reels, classes, credentials, push subscriptions, memberships, owner list,
-- feedback, announcements and pauses.
-- Kept: the database setup itself (tables, rules, functions), reserved IDs (so @wisdawn.founder stays yours to
-- claim with make_owner), and payment receipts (without account links, as accounting requires).
-- Files: empty the two storage buckets yourself in Supabase -> Storage (campus-files and reels -> "Empty bucket");
-- Supabase doesn't allow deleting stored files from SQL.
-- ============================================================================================================
begin;
delete from public.chat_reports;
delete from public.reel_reports;
delete from public.feedback;
delete from public.announcements;
delete from public.account_suspensions;
delete from auth.users;            -- every other account table goes with it (they cascade)
commit;

select
  (select count(*) from auth.users) as accounts_left,
  (select count(*) from public.profiles) as profiles_left,
  (select count(*) from public.chat_messages) as messages_left;
