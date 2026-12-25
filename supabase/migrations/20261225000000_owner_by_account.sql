-- Owner by account. Wisdawn accounts are Face ID / passkey only (no email), so the owner list now also holds
-- account ids. The owner account is @naseem.livelypine. Owner rights are checked here, in the database, on every
-- request: never from a Wisdawn ID typed in the app or a flag in the browser.
-- Safe to run more than once.

create table if not exists public.app_owner_accounts (
  user_id uuid primary key references auth.users on delete cascade,
  added_at timestamptz not null default now()
);
alter table public.app_owner_accounts enable row level security;
-- No policies: nobody reads or changes this list through the app. Only the functions below look at it.

-- Is the signed-in account an owner?
create or replace function public.is_app_owner()
returns boolean language sql stable security definer set search_path = public as $$
  select auth.uid() is not null and (
    exists (select 1 from public.app_owner_accounts where user_id = auth.uid())
    or exists (select 1 from public.app_owners where coalesce(auth.jwt() ->> 'email', '') <> '' and email = lower(auth.jwt() ->> 'email'))
  );
$$;
revoke all on function public.is_app_owner() from public, anon;
grant execute on function public.is_app_owner() to authenticated;

-- The owner is added with public.make_owner('<account code>') from the Supabase SQL editor (see below).
-- A public Wisdawn ID is never proof of ownership, so nothing here grants owner rights by ID.

-- The owner console's old question now uses the same owner list.
create or replace function public.is_wisdawn_owner()
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_app_owner();
$$;
grant execute on function public.is_wisdawn_owner() to authenticated;

-- Live numbers for the owner console.
create or replace function public.owner_stats()
returns json language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_app_owner() then
    return null;
  end if;
  return json_build_object(
    'users', (select count(*) from auth.users),
    'new_7d', (select count(*) from auth.users where created_at > now() - interval '7 days'),
    'active_1d', (select count(*) from auth.users where last_sign_in_at > now() - interval '1 day')
                 + (select count(*) from public.vaults v join auth.users u on u.id = v.user_id
                    where v.updated_at > now() - interval '1 day' and (u.last_sign_in_at is null or u.last_sign_in_at <= now() - interval '1 day')),
    'royal', (select count(*) from public.royal_customers where (ends_at is null or ends_at > now()) and coalesce(status, 'active') in ('active', 'trialing')),
    'with_id', (select count(*) from public.profiles where handle is not null),
    'friendships', (select count(*) from public.friendships where status = 'accepted'),
    'latest', coalesce((
      select json_agg(r) from (
        select p.handle, p.display_name, u.created_at
        from auth.users u left join public.profiles p on p.id = u.id
        order by u.created_at desc limit 20
      ) r
    ), '[]'::json)
  );
end;
$$;
revoke all on function public.owner_stats() from public, anon;
grant execute on function public.owner_stats() to authenticated;

-- Who uses Wisdawn: one row per account, newest activity first. Owner only. Never messages, never progress
-- details (those are locked on each learner's device), never keys.
drop function if exists public.owner_people(text, int);
create or replace function public.owner_people(q text default '', lim int default 300)
returns table (handle text, wis_number bigint, display_name text, age_band text, country text, level text,
               joined timestamptz, last_seen timestamptz, synced timestamptz, member boolean, friends int, discoverable boolean)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_app_owner() then
    return;
  end if;
  return query
    select p.handle, p.wis_number, p.display_name, p.age_band, p.country, p.level,
           u.created_at, u.last_sign_in_at, v.updated_at,
           exists (select 1 from public.royal_customers r where r.user_id = u.id and (r.ends_at is null or r.ends_at > now())
                   and coalesce(r.status, 'active') in ('active', 'trialing')),
           (select count(*)::int from public.friendships f where f.status = 'accepted' and u.id in (f.requester, f.addressee)),
           coalesce(p.discoverable, false)
    from auth.users u
    left join public.profiles p on p.id = u.id
    left join public.vaults v on v.user_id = u.id
    where coalesce(q, '') = ''
       or p.handle ilike '%' || q || '%'
       or p.display_name ilike '%' || q || '%'
       or p.wis_number::text like regexp_replace(q, '\s', '', 'g') || '%'
    order by greatest(coalesce(u.last_sign_in_at, u.created_at), coalesce(v.updated_at, u.created_at)) desc
    limit least(greatest(coalesce(lim, 300), 1), 1000);
end;
$$;
revoke all on function public.owner_people(text, int) from public, anon;
grant execute on function public.owner_people(text, int) to authenticated;

-- Reports in WisMessage: owners read them through the same owner list.
drop policy if exists "reports: owners read" on public.chat_reports;
create policy "reports: owners read" on public.chat_reports for select to authenticated using (public.is_app_owner());

-- Moving to the cloud keeps the Wisdawn ID the device already shows (if nobody else has it), so the owner keeps
-- @naseem.livelypine. Otherwise the cloud makes a new one. IDs still can't be changed once given.
drop function if exists public.assign_wisdawn_id(text);
create or replace function public.assign_wisdawn_id(display text, wanted text default null)
returns text language plpgsql volatile security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  is_owner boolean := exists (select 1 from public.app_owners where coalesce(auth.jwt() ->> 'email', '') <> '' and email = lower(auth.jwt() ->> 'email'));
  current_id text;
  owner_taken boolean;
  w text := lower(trim(leading '@' from coalesce(wanted, '')));
begin
  if me is null then
    raise exception 'Sign in first.';
  end if;
  perform set_config('wisdawn.assigning', '1', true);
  insert into public.profiles (id, display_name) values (me, left(display, 60))
    on conflict (id) do update set display_name = coalesce(public.profiles.display_name, excluded.display_name);
  select handle into current_id from public.profiles where id = me;
  if is_owner then
    select exists (select 1 from public.profiles where handle = 'naseemudheen' and id <> me) into owner_taken;
    if not owner_taken then
      update public.profiles set handle = 'naseemudheen', updated_at = now() where id = me;
      return 'naseemudheen';
    end if;
  end if;
  if current_id is not null and current_id <> 'naseemudheen' and current_id ~ '^[a-z]{2,12}\.[a-z]{6,24}$' then
    return current_id;
  end if;
  if w ~ '^[a-z]{2,12}\.[a-z]{6,24}$' and not exists (select 1 from public.profiles where handle = w) then
    begin
      update public.profiles set handle = w, updated_at = now() where id = me;
      return w;
    exception when unique_violation then
      null;
    end;
  end if;
  current_id := public.wisdawn_new_id(coalesce(display, ''));
  update public.profiles set handle = current_id, updated_at = now() where id = me;
  return current_id;
end;
$$;
revoke all on function public.assign_wisdawn_id(text, text) from public, anon;
grant execute on function public.assign_wisdawn_id(text, text) to authenticated;
