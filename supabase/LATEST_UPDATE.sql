-- Wisdawn update, 25 December 2026. Run this whole file once in the Supabase SQL Editor.
-- 1. Wisdawn IDs follow the real name (replaces only IDs made from the placeholder "Learner").
-- Wisdawn IDs follow the person's real name.
-- An account that was given an ID from the placeholder name "Learner" (before its real name was saved) gets a
-- new ID made from its real name the next time Wisdawn asks, and its profile name is filled in. Every other ID
-- stays exactly as it is: IDs are still made only by Wisdawn and never typed.
create or replace function public.assign_wisdawn_id(display text, wanted text default null)
returns text language plpgsql volatile security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  current_id text;
  w text := lower(trim(leading '@' from coalesce(wanted, '')));
  clean text := nullif(trim(coalesce(display, '')), '');
  real_name boolean := clean is not null and lower(clean) <> 'learner';
  want_part text := public.wisdawn_id_name(coalesce(clean, ''));
  placeholder boolean;
begin
  if me is null then
    raise exception 'Sign in first.';
  end if;
  perform set_config('wisdawn.assigning', '1', true);
  insert into public.profiles (id, display_name) values (me, left(clean, 60))
    on conflict (id) do update set display_name = case
      when real_name and (public.profiles.display_name is null or lower(public.profiles.display_name) = 'learner') then left(clean, 60)
      else public.profiles.display_name end;
  select handle into current_id from public.profiles where id = me;
  -- An ID made from the placeholder, while a real name is now known, is replaced.
  placeholder := real_name and want_part <> 'learner';
  if current_id is not null and current_id ~ '^[a-z]{2,12}\.[a-z]{6,24}$'
     and not (placeholder and split_part(current_id, '.', 1) = 'learner') then
    return current_id;
  end if;
  -- Keep the ID this device already shows, when it is well formed, free, not reserved and not a placeholder.
  if w ~ '^[a-z]{2,12}\.[a-z]{6,24}$'
     and not (placeholder and split_part(w, '.', 1) = 'learner')
     and not exists (select 1 from public.profiles where handle = w and id <> me)
     and not exists (select 1 from public.reserved_handles where handle = w) then
    begin
      update public.profiles set handle = w, updated_at = now() where id = me;
      return w;
    exception when unique_violation then
      null;
    end;
  end if;
  loop
    current_id := public.wisdawn_new_id(coalesce(clean, ''));
    exit when not exists (select 1 from public.reserved_handles where handle = current_id);
  end loop;
  update public.profiles set handle = current_id, updated_at = now() where id = me;
  return current_id;
end;
$$;
revoke all on function public.assign_wisdawn_id(text, text) from public, anon;
grant execute on function public.assign_wisdawn_id(text, text) to authenticated;
notify pgrst, 'reload schema';

-- 2. Owner console: full details for one account (owner only).
-- Owner console: everything about one account, for the owner only (checked by the database with is_app_owner).
-- Returns the account's real details: profile, sign-in, Wisdawn One and receipts, friends, and activity counts
-- (how many messages, groups, reports, reels and files, never their content: messages are end-to-end locked).
create or replace function public.owner_person(uid uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  r jsonb;
begin
  if not public.is_app_owner() then
    raise exception 'owner only';
  end if;
  select jsonb_build_object(
    'id', u.id,
    'created_at', u.created_at,
    'last_sign_in_at', u.last_sign_in_at,
    'email', u.email,
    'phone', u.phone,
    'is_anonymous', coalesce(u.is_anonymous, false),
    'providers', coalesce(u.raw_app_meta_data -> 'providers', '[]'::jsonb),
    'profile', (select to_jsonb(p) - 'look' from public.profiles p where p.id = uid),
    'look', (select p.look from public.profiles p where p.id = uid),
    'synced', (select v.updated_at from public.vaults v where v.user_id = uid),
    'membership', (select to_jsonb(rc) - 'stripe_customer' - 'stripe_subscription' - 'email'
                   from public.royal_customers rc where rc.user_id = uid order by rc.started_at desc nulls last limit 1),
    'receipts', jsonb_build_object(
      'count', (select count(*) from public.payment_receipts pr where pr.user_id = uid),
      'last', (select max(pr.paid_at) from public.payment_receipts pr where pr.user_id = uid),
      'totals', coalesce((select jsonb_object_agg(t.currency, t.total) from (
                  select upper(pr.currency) as currency, sum(pr.amount_cents) as total
                  from public.payment_receipts pr where pr.user_id = uid group by upper(pr.currency)) t), '{}'::jsonb)),
    'messages', jsonb_build_object(
      'count', (select count(*) from public.chat_messages m where m.sender = uid),
      'last', (select max(m.created_at) from public.chat_messages m where m.sender = uid)),
    'groups', (select count(*) from public.chat_members cm where cm.user_id = uid),
    'friends', coalesce((select jsonb_agg(jsonb_build_object('id', o.id, 'handle', o.handle, 'name', o.display_name, 'since', f.created_at) order by f.created_at desc)
                from public.friendships f
                join public.profiles o on o.id = case when f.requester = uid then f.addressee else f.requester end
                where f.status = 'accepted' and uid in (f.requester, f.addressee)), '[]'::jsonb),
    'pending_requests', (select count(*) from public.friendships f where f.status = 'pending' and uid in (f.requester, f.addressee)),
    'reports_made', (select count(*) from public.chat_reports cr where cr.reporter = uid),
    'reports_against', (select count(*) from public.chat_reports cr join public.chat_messages m on m.id = cr.message_id where m.sender = uid),
    'feedback', (select count(*) from public.feedback fb where fb.user_id = uid),
    'reels', (select count(*) from public.reels rl where rl.owner = uid),
    'files', (select jsonb_build_object('count', count(*), 'bytes', coalesce(sum((o.metadata ->> 'size')::bigint), 0))
              from storage.objects o where o.owner_id = uid::text),
    'suspension', (select to_jsonb(s) - 'created_by' from public.account_suspensions s where s.user_id = uid),
    'is_owner', exists (select 1 from public.app_owner_accounts a where a.user_id = uid)
  ) into r
  from auth.users u where u.id = uid;
  return r;
end;
$$;
revoke all on function public.owner_person(uuid) from public, anon;
grant execute on function public.owner_person(uuid) to authenticated;
notify pgrst, 'reload schema';

-- 3. A real weekly league of real learners (no made-up players).
-- A real weekly league: every signed-in learner publishes only one number, their XP for the week, and races the
-- real Wisdawn learners of their own age group (children with children, teens with teens, adults with adults).
-- No made-up rivals. The table is closed; only these two functions read or write it.
create table if not exists public.league_weeks (
  user_id uuid not null references auth.users (id) on delete cascade,
  week date not null,
  xp int not null default 0 check (xp >= 0 and xp <= 50000),
  updated_at timestamptz not null default now(),
  primary key (user_id, week)
);
alter table public.league_weeks enable row level security;
revoke all on public.league_weeks from anon, authenticated;
grant all on public.league_weeks to service_role;

-- Save my XP for this week (the week a learner's own calendar is in; a day either side allows for time zones).
create or replace function public.league_submit(wk date, points int)
returns void language plpgsql volatile security definer set search_path = public as $$
begin
  if auth.uid() is null then
    raise exception 'Sign in first.';
  end if;
  if wk < current_date - 8 or wk > current_date + 1 then
    return;
  end if;
  insert into public.league_weeks (user_id, week, xp, updated_at)
  values (auth.uid(), wk, least(greatest(coalesce(points, 0), 0), 50000), now())
  on conflict (user_id, week) do update set xp = greatest(public.league_weeks.xp, excluded.xp), updated_at = now();
end;
$$;
revoke all on function public.league_submit(date, int) from public, anon;
grant execute on function public.league_submit(date, int) to authenticated;

-- This week's league for me: the top learners of my age group plus my own place. First names and Wisdawn IDs only.
create or replace function public.league_board(wk date, lim int default 30)
returns table (place int, handle text, first_name text, look jsonb, country text, xp int, me boolean, total int)
language plpgsql stable security definer set search_path = public as $$
declare
  my_band text;
begin
  if auth.uid() is null then
    return;
  end if;
  select coalesce(p.age_band, 'adult') into my_band from public.profiles p where p.id = auth.uid();
  my_band := coalesce(my_band, 'adult');
  return query
    with ranked as (
      select lw.user_id, lw.xp, p.handle, split_part(coalesce(p.display_name, ''), ' ', 1) as first_name, p.look, p.country,
             row_number() over (order by lw.xp desc, lw.updated_at asc)::int as place,
             count(*) over ()::int as total
      from public.league_weeks lw
      join public.profiles p on p.id = lw.user_id
      left join public.account_suspensions s on s.user_id = lw.user_id and (s.until is null or s.until > now())
      where lw.week = wk and coalesce(p.age_band, 'adult') = my_band and s.user_id is null
        and (lw.xp > 0 or lw.user_id = auth.uid())
    )
    select r.place, r.handle, nullif(r.first_name, ''), r.look, r.country, r.xp, r.user_id = auth.uid(), r.total
    from ranked r
    where r.place <= least(greatest(coalesce(lim, 30), 3), 100) or r.user_id = auth.uid()
    order by r.place;
end;
$$;
revoke all on function public.league_board(date, int) from public, anon;
grant execute on function public.league_board(date, int) to authenticated;
notify pgrst, 'reload schema';
