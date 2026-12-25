-- ============================================================================================================
-- App access to the tables (25 Dec 2026). Newer Supabase projects don't give the app's roles access to tables
-- made in the SQL Editor, so signed-in people got "permission denied" (WisTalk said it needed its database
-- update). This gives the standard Supabase access back. Row-level security, which is on for every Wisdawn
-- table, still decides exactly which rows each account can read or change. Safe to run more than once.
-- ============================================================================================================
grant usage on schema public to anon, authenticated, service_role;

-- Signed-in accounts (including the anonymous accounts made at setup): access governed row by row by RLS.
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- The server (service key only, never in the app): full access for its jobs (webhooks, deletion, owner tools).
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;

-- Receipts are written only by the server.
revoke insert, update, delete on public.payment_receipts from authenticated;

-- Tables made later get the same access.
alter default privileges in schema public grant select, insert, update, delete on tables to authenticated;
alter default privileges in schema public grant usage, select on sequences to authenticated;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;

-- Ask the Data API to pick up the change now.
notify pgrst, 'reload schema';
