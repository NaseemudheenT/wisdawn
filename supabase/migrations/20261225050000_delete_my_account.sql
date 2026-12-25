-- ============================================================================================================
-- Delete my account (25 Dec 2026): lets a signed-in account delete itself and its files without the server key.
-- Both functions act only on auth.uid(), the account that is signed in. Safe to run more than once.
-- ============================================================================================================

-- The signed-in account's own files (so the app can remove them through Storage before the account goes).
create or replace function public.my_files()
returns table (bucket_id text, name text)
language sql stable security definer set search_path = public, storage as $$
  select o.bucket_id, o.name from storage.objects o
  where auth.uid() is not null
    and (o.owner_id = auth.uid()::text or (o.bucket_id = 'reels' and (storage.foldername(o.name))[1] = auth.uid()::text))
$$;
revoke all on function public.my_files() from public, anon;
grant execute on function public.my_files() to authenticated;

-- Deletes the signed-in account for good. Every row linked to it goes with it (the tables cascade).
create or replace function public.delete_my_account()
returns void
language plpgsql security definer set search_path = public, auth as $$
declare
  me uuid := auth.uid();
begin
  if me is null then
    raise exception 'Sign in to your Wisdawn account first.' using errcode = '28000';
  end if;
  delete from auth.users where id = me;
end;
$$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
