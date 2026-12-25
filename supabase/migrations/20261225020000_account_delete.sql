-- Delete my account (25 Dec 2026). The server (service key only) lists the files an account uploaded so it can
-- remove them before deleting the account; every table row then goes with the account (on delete cascade).
create or replace function public.account_files(uid uuid)
returns table (bucket_id text, name text)
language sql stable security definer set search_path = public, storage as $$
  select o.bucket_id, o.name from storage.objects o
  where o.owner_id = uid::text or (o.bucket_id = 'reels' and (storage.foldername(o.name))[1] = uid::text)
$$;
revoke all on function public.account_files(uuid) from public, anon, authenticated;
grant execute on function public.account_files(uuid) to service_role;
