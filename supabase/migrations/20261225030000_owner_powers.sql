-- ============================================================================================================
-- Owner powers (25 Dec 2026): safe owner registration, suspensions, reports, announcements, growth.
-- Every owner function checks public.is_app_owner() on the server. Safe to run more than once.
-- ============================================================================================================

-- 1. Reserved Wisdawn IDs: nobody can claim the owner's ID by asking for it. The owner gets it through
--    make_owner(), which only the Supabase dashboard (SQL editor) can run.
create table if not exists public.reserved_handles (handle text primary key);
alter table public.reserved_handles enable row level security;
insert into public.reserved_handles (handle) values ('naseem.livelypine') on conflict do nothing;

create or replace function public.assign_wisdawn_id(display text, wanted text default null)
returns text language plpgsql volatile security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  current_id text;
  w text := lower(trim(leading '@' from coalesce(wanted, '')));
begin
  if me is null then
    raise exception 'Sign in first.';
  end if;
  perform set_config('wisdawn.assigning', '1', true);
  insert into public.profiles (id, display_name) values (me, left(display, 60))
    on conflict (id) do update set display_name = coalesce(public.profiles.display_name, excluded.display_name);
  select handle into current_id from public.profiles where id = me;
  if current_id is not null and current_id ~ '^[a-z]{2,12}\.[a-z]{6,24}$' then
    return current_id;
  end if;
  -- Keep the ID this device already shows, when it is well formed, free and not reserved.
  if w ~ '^[a-z]{2,12}\.[a-z]{6,24}$'
     and not exists (select 1 from public.profiles where handle = w)
     and not exists (select 1 from public.reserved_handles where handle = w) then
    begin
      update public.profiles set handle = w, updated_at = now() where id = me;
      return w;
    exception when unique_violation then
      null;
    end;
  end if;
  loop
    current_id := public.wisdawn_new_id(coalesce(display, ''));
    exit when not exists (select 1 from public.reserved_handles where handle = current_id);
  end loop;
  update public.profiles set handle = current_id, updated_at = now() where id = me;
  return current_id;
end;
$$;
revoke all on function public.assign_wisdawn_id(text, text) from public, anon;
grant execute on function public.assign_wisdawn_id(text, text) to authenticated;

-- make_owner: run once in the Supabase SQL editor with the account code shown in the app
-- (Owner console page while signed in). Adds the account to the owner list and gives it its reserved ID.
create or replace function public.make_owner(account uuid, owner_handle text default 'naseem.livelypine')
returns text language plpgsql volatile security definer set search_path = public as $$
declare
  h text := lower(trim(leading '@' from owner_handle));
begin
  if not exists (select 1 from auth.users where id = account) then
    raise exception 'No Wisdawn account has that code.';
  end if;
  insert into public.app_owner_accounts (user_id) values (account) on conflict do nothing;
  perform set_config('wisdawn.assigning', '1', true);
  insert into public.profiles (id) values (account) on conflict (id) do nothing;
  -- Free the ID if another account somehow holds it, then give it to the owner.
  update public.profiles set handle = null where handle = h and id <> account;
  update public.profiles set handle = h, updated_at = now() where id = account;
  insert into public.reserved_handles (handle) values (h) on conflict do nothing;
  return 'Owner set: @' || h;
end;
$$;
revoke all on function public.make_owner(uuid, text) from public, anon, authenticated;

-- 2. Suspensions: a suspended account can't send messages, ask for friends, make groups or post reels.
create table if not exists public.account_suspensions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  until timestamptz,
  reason text check (reason is null or char_length(reason) <= 300),
  created_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete set null
);
alter table public.account_suspensions enable row level security;

create or replace function public.is_suspended(uid uuid default auth.uid())
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.account_suspensions s where s.user_id = uid and (s.until is null or s.until > now()));
$$;
revoke all on function public.is_suspended(uuid) from public, anon;
grant execute on function public.is_suspended(uuid) to authenticated;

drop policy if exists "messages: send in my rooms" on public.chat_messages;
create policy "messages: send in my rooms" on public.chat_messages for insert to authenticated
  with check (sender = auth.uid() and public.in_chat_room(room) and not public.is_suspended());
drop policy if exists "friends: ask" on public.friendships;
create policy "friends: ask" on public.friendships for insert
  with check (auth.uid() = requester and status = 'pending' and not public.is_suspended());
drop policy if exists "groups: create" on public.chat_groups;
create policy "groups: create" on public.chat_groups for insert to authenticated
  with check (created_by = auth.uid() and not public.is_suspended());
drop policy if exists reels_insert on public.reels;
create policy reels_insert on public.reels for insert to authenticated
  with check (
    owner = auth.uid() and status = 'pending' and reports = 0 and reviewed_by is null and reviewed_at is null
    and (class_id is null or public.is_class_member(class_id))
    and split_part(path, '/', 1) = auth.uid()::text
    and not public.is_suspended()
  );

-- My own suspension (so the app can explain it), and the owner's controls.
create or replace function public.my_suspension()
returns table (until timestamptz, reason text) language sql stable security definer set search_path = public as $$
  select s.until, s.reason from public.account_suspensions s where s.user_id = auth.uid() and (s.until is null or s.until > now());
$$;
revoke all on function public.my_suspension() from public, anon;
grant execute on function public.my_suspension() to authenticated;

create or replace function public.owner_suspend(target uuid, days int default null, why text default null)
returns void language plpgsql volatile security definer set search_path = public as $$
begin
  if not public.is_app_owner() then raise exception 'owner only'; end if;
  if exists (select 1 from public.app_owner_accounts where user_id = target) then raise exception 'An owner account cannot be suspended.'; end if;
  insert into public.account_suspensions (user_id, until, reason, created_by)
    values (target, case when days is null then null else now() + make_interval(days => days) end, left(why, 300), auth.uid())
    on conflict (user_id) do update set until = excluded.until, reason = excluded.reason, created_at = now(), created_by = auth.uid();
end;
$$;
revoke all on function public.owner_suspend(uuid, int, text) from public, anon;
grant execute on function public.owner_suspend(uuid, int, text) to authenticated;

create or replace function public.owner_restore(target uuid)
returns void language plpgsql volatile security definer set search_path = public as $$
begin
  if not public.is_app_owner() then raise exception 'owner only'; end if;
  delete from public.account_suspensions where user_id = target;
end;
$$;
revoke all on function public.owner_restore(uuid) from public, anon;
grant execute on function public.owner_restore(uuid) to authenticated;

-- 3. People, now with the account code and suspension (owner only).
drop function if exists public.owner_people(text, int);
create or replace function public.owner_people(q text default '', lim int default 300)
returns table (id uuid, handle text, wis_number bigint, display_name text, age_band text, country text, level text,
               joined timestamptz, last_seen timestamptz, synced timestamptz, member boolean, friends int, discoverable boolean,
               suspended_until timestamptz, suspended boolean, is_owner boolean)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_app_owner() then
    return;
  end if;
  return query
    select u.id, p.handle, p.wis_number, p.display_name, p.age_band, p.country, p.level,
           u.created_at, u.last_sign_in_at, v.updated_at,
           exists (select 1 from public.royal_customers r where r.user_id = u.id and (r.ends_at is null or r.ends_at > now())
                   and coalesce(r.status, 'active') in ('active', 'trialing')),
           (select count(*)::int from public.friendships f where f.status = 'accepted' and u.id in (f.requester, f.addressee)),
           coalesce(p.discoverable, false),
           s.until,
           (s.user_id is not null and (s.until is null or s.until > now())),
           exists (select 1 from public.app_owner_accounts o where o.user_id = u.id)
    from auth.users u
    left join public.profiles p on p.id = u.id
    left join public.vaults v on v.user_id = u.id
    left join public.account_suspensions s on s.user_id = u.id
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

-- 4. Reports: the owner sees what was reported (the reason, and the message text only if the reporter chose to
--    include it), who reported it and who sent it; can mark it handled, delete the message or suspend.
alter table public.chat_reports add column if not exists handled boolean not null default false;

create or replace function public.owner_reports(lim int default 200)
returns table (id uuid, created_at timestamptz, reason text, shown_text text, room text, handled boolean,
               reporter_handle text, sender_id uuid, sender_handle text, message_id uuid)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_app_owner() then raise exception 'owner only'; end if;
  return query
    select r.id, r.created_at, r.reason, r.shown_text, r.room, r.handled,
           rp.handle, m.sender, sp.handle, r.message_id
    from public.chat_reports r
    left join public.profiles rp on rp.id = r.reporter
    left join public.chat_messages m on m.id = r.message_id
    left join public.profiles sp on sp.id = m.sender
    order by r.handled, r.created_at desc
    limit greatest(1, least(lim, 1000));
end;
$$;
revoke all on function public.owner_reports(int) from public, anon;
grant execute on function public.owner_reports(int) to authenticated;

create or replace function public.owner_report_done(rid uuid, is_done boolean default true)
returns void language plpgsql volatile security definer set search_path = public as $$
begin
  if not public.is_app_owner() then raise exception 'owner only'; end if;
  update public.chat_reports set handled = is_done where id = rid;
end;
$$;
revoke all on function public.owner_report_done(uuid, boolean) from public, anon;
grant execute on function public.owner_report_done(uuid, boolean) to authenticated;

create or replace function public.owner_delete_message(mid uuid)
returns void language plpgsql volatile security definer set search_path = public as $$
begin
  if not public.is_app_owner() then raise exception 'owner only'; end if;
  delete from public.chat_messages where id = mid;
  update public.chat_reports set handled = true where message_id = mid;
end;
$$;
revoke all on function public.owner_delete_message(uuid) from public, anon;
grant execute on function public.owner_delete_message(uuid) to authenticated;

-- 5. Announcements: the owner writes, everyone sees the current one in the app.
create table if not exists public.announcements (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  title text not null check (char_length(title) between 2 and 80),
  body text check (body is null or char_length(body) <= 400),
  until timestamptz,
  active boolean not null default true
);
alter table public.announcements enable row level security;
drop policy if exists "announcements: everyone reads current" on public.announcements;
create policy "announcements: everyone reads current" on public.announcements for select to anon, authenticated
  using (active and (until is null or until > now()));

create or replace function public.owner_announce(title text, body text default null, days int default 7)
returns bigint language plpgsql volatile security definer set search_path = public as $$
declare nid bigint;
begin
  if not public.is_app_owner() then raise exception 'owner only'; end if;
  update public.announcements set active = false where active;
  insert into public.announcements (title, body, until) values (left(title, 80), left(body, 400), now() + make_interval(days => greatest(1, least(coalesce(days, 7), 90))))
    returning id into nid;
  return nid;
end;
$$;
revoke all on function public.owner_announce(text, text, int) from public, anon;
grant execute on function public.owner_announce(text, text, int) to authenticated;

create or replace function public.owner_end_announcements()
returns void language plpgsql volatile security definer set search_path = public as $$
begin
  if not public.is_app_owner() then raise exception 'owner only'; end if;
  update public.announcements set active = false where active;
end;
$$;
revoke all on function public.owner_end_announcements() from public, anon;
grant execute on function public.owner_end_announcements() to authenticated;

-- 6. Growth: new accounts, active accounts and message volume per day (counts only; never content).
create or replace function public.owner_growth(days int default 30)
returns table (day date, signups int, active int, messages int)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_app_owner() then raise exception 'owner only'; end if;
  return query
    with d as (select generate_series((now() - make_interval(days => greatest(1, least(days, 180)) - 1))::date, now()::date, interval '1 day')::date as day)
    select d.day,
           (select count(*)::int from auth.users u where u.created_at::date = d.day),
           (select count(*)::int from auth.users u left join public.vaults v on v.user_id = u.id
             where u.last_sign_in_at::date = d.day or v.updated_at::date = d.day),
           (select count(*)::int from public.chat_messages m where m.created_at::date = d.day)
    from d order by d.day;
end;
$$;
revoke all on function public.owner_growth(int) from public, anon;
grant execute on function public.owner_growth(int) to authenticated;
