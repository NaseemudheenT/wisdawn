-- Wisdawn: everything the cloud needs, in one go.
-- Supabase dashboard → SQL Editor → New query → paste all of this → Run. Safe to run again.

-- Wisdawn cloud: accounts, Wisdawn IDs, the locked progress vault, Royal customers and the
-- owner's live numbers. Run once in the Supabase SQL editor (or `supabase db push`).

-- Profiles: one per account. The Wisdawn ID (handle) is unique across everyone.
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  handle text unique check (handle ~ '^[a-z][a-z._~-]{2,23}$'),
  display_name text check (char_length(display_name) <= 60),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
drop policy if exists "profiles: read own" on public.profiles;
create policy "profiles: read own" on public.profiles for select using (auth.uid() = id);
drop policy if exists "profiles: add own" on public.profiles;
create policy "profiles: add own" on public.profiles for insert with check (auth.uid() = id);
drop policy if exists "profiles: change own" on public.profiles;
create policy "profiles: change own" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);
drop policy if exists "profiles: remove own" on public.profiles;
create policy "profiles: remove own" on public.profiles for delete using (auth.uid() = id);

-- Is a Wisdawn ID free? Answers yes or no without showing anyone's profile.
create or replace function public.handle_available(h text)
returns boolean language sql stable security definer set search_path = public as $$
  select not exists (select 1 from public.profiles where handle = lower(h));
$$;
grant execute on function public.handle_available(text) to anon, authenticated;

-- The vault: the learner's progress, locked on their device with their sync password
-- (PBKDF2 + AES-256-GCM). The server stores only the locked payload and cannot read it.
create table if not exists public.vaults (
  user_id uuid primary key references auth.users on delete cascade,
  payload jsonb not null,
  device text,
  updated_at timestamptz not null default now()
);
alter table public.vaults enable row level security;
drop policy if exists "vaults: read own" on public.vaults;
create policy "vaults: read own" on public.vaults for select using (auth.uid() = user_id);
drop policy if exists "vaults: add own" on public.vaults;
create policy "vaults: add own" on public.vaults for insert with check (auth.uid() = user_id);
drop policy if exists "vaults: change own" on public.vaults;
create policy "vaults: change own" on public.vaults for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "vaults: remove own" on public.vaults;
create policy "vaults: remove own" on public.vaults for delete using (auth.uid() = user_id);

-- Royal customers: written only by the server (a payment webhook with the service key).
create table if not exists public.royal_customers (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users on delete set null,
  email text,
  plan text not null check (plan in ('monthly', 'yearly', 'family', 'lifetime')),
  source text,
  started_at timestamptz not null default now(),
  ends_at timestamptz
);
alter table public.royal_customers enable row level security;
drop policy if exists "royal: read own" on public.royal_customers;
create policy "royal: read own" on public.royal_customers for select using (auth.uid() = user_id);

-- Owners: emails allowed to see the live numbers in the owner console.
create table if not exists public.app_owners (email text primary key);
alter table public.app_owners enable row level security;
insert into public.app_owners (email) values ('foundernaseemudheen@gmail.com'), ('t.naseemudheen@gmail.com')
  on conflict do nothing;

create or replace function public.owner_stats()
returns json language plpgsql stable security definer set search_path = public as $$
begin
  if not exists (select 1 from public.app_owners where email = lower(auth.jwt() ->> 'email')) then
    return null;
  end if;
  return json_build_object(
    'users', (select count(*) from auth.users),
    'new_7d', (select count(*) from auth.users where created_at > now() - interval '7 days'),
    'active_1d', (select count(*) from public.vaults where updated_at > now() - interval '1 day'),
    'royal', (select count(*) from public.royal_customers where ends_at is null or ends_at > now()),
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


-- Friends: learners can be found by their Wisdawn ID (only if they allow it) and add each other.

-- What a learner chooses to show others: name, avatar, level and country. Nothing about progress.
alter table public.profiles add column if not exists look jsonb;
alter table public.profiles add column if not exists level text check (char_length(level) <= 40);
alter table public.profiles add column if not exists country text check (char_length(country) <= 60);
alter table public.profiles add column if not exists discoverable boolean not null default true;

-- Find people by Wisdawn ID or name (3+ letters). Shows only discoverable profiles, never emails.
create or replace function public.find_people(q text)
returns table (id uuid, handle text, display_name text, look jsonb, level text, country text)
language sql stable security definer set search_path = public as $$
  select p.id, p.handle, p.display_name, p.look, p.level, p.country
  from public.profiles p
  where p.discoverable and p.handle is not null and p.id <> coalesce(auth.uid(), '00000000-0000-0000-0000-000000000000'::uuid)
    and char_length(trim(q)) >= 3
    and (p.handle like lower(trim(leading '@' from trim(q))) || '%' or p.display_name ilike '%' || trim(q) || '%')
  order by (p.handle = lower(trim(leading '@' from trim(q)))) desc, p.handle
  limit 20;
$$;
revoke all on function public.find_people(text) from public, anon;
grant execute on function public.find_people(text) to authenticated;

create table if not exists public.friendships (
  requester uuid not null references auth.users on delete cascade,
  addressee uuid not null references auth.users on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted')),
  created_at timestamptz not null default now(),
  primary key (requester, addressee),
  check (requester <> addressee)
);
alter table public.friendships enable row level security;
drop policy if exists "friends: see own" on public.friendships;
create policy "friends: see own" on public.friendships for select using (auth.uid() in (requester, addressee));
drop policy if exists "friends: ask" on public.friendships;
create policy "friends: ask" on public.friendships for insert with check (auth.uid() = requester and status = 'pending');
drop policy if exists "friends: accept" on public.friendships;
create policy "friends: accept" on public.friendships for update using (auth.uid() = addressee) with check (auth.uid() = addressee);
drop policy if exists "friends: remove" on public.friendships;
create policy "friends: remove" on public.friendships for delete using (auth.uid() in (requester, addressee));

-- My friends and requests, with the public part of each profile.
create or replace function public.my_friends()
returns table (id uuid, handle text, display_name text, look jsonb, level text, country text, status text, incoming boolean)
language sql stable security definer set search_path = public as $$
  select p.id, p.handle, p.display_name, p.look, p.level, p.country, f.status, f.addressee = auth.uid()
  from public.friendships f
  join public.profiles p on p.id = case when f.requester = auth.uid() then f.addressee else f.requester end
  where auth.uid() in (f.requester, f.addressee)
  order by f.status, p.display_name;
$$;
revoke all on function public.my_friends() from public, anon;
grant execute on function public.my_friends() to authenticated;

-- ===== Wisdawn IDs (20261214000000_wisdawn_ids.sql) =====
-- Wisdawn IDs, made by Wisdawn: the first name, a dot and two words (letters only, no numbers),
-- e.g. amira.silverlark. Unique across every account and never edited. The ID 'naseemudheen' is
-- reserved for the owner and is the only one that opens the owner console.
-- Safe to run more than once.

-- 1. The old check allowed hand-made IDs up to 24 letters; the new shape is added at the end, once
--    every account has its new ID.
alter table public.profiles drop constraint if exists profiles_handle_check;
alter table public.profiles drop constraint if exists profiles_handle_shape;

-- 2. The words (the same lists as src/lib/wisdawn-id.ts).
create or replace function public.wisdawn_id_words(kind text)
returns text[] language sql immutable as $$
  select case when kind = 'adj' then array[
    'amber','azure','bold','brave','bright','calm','clever','coral','cosmic','crimson','crystal','daring',
    'dawn','eager','ember','gentle','golden','grand','happy','honest','ivory','jade','jolly','keen',
    'kind','lively','lucky','lunar','maple','merry','misty','noble','ocean','pearl','polar','proud',
    'quiet','rapid','royal','ruby','silver','solar','sunny','swift','true','velvet','vivid','wise']
  else array[
    'arrow','aspen','badger','bloom','brook','cedar','comet','crane','crown','dolphin','eagle','falcon',
    'fern','finch','fox','glade','harbor','hawk','heron','lark','leaf','lion','lotus','lynx',
    'meadow','moon','oak','orbit','otter','owl','panda','peak','pine','quill','raven','reef',
    'river','robin','sage','spark','star','stone','summit','tiger','valley','willow','wolf','wren'] end;
$$;

-- 3. The name part: the first name in plain lowercase letters, up to 12 ('learner' if none).
create or replace function public.wisdawn_id_name(display text)
returns text language sql immutable as $$
  select case when char_length(p) >= 2 then p else 'learner' end
  from (select left(regexp_replace(lower(translate(split_part(trim(coalesce(display, '')), ' ', 1),
    'áàâäãåāçćčéèêëēėęíìîïīóòôöõøōúùûüūñńßýÿžźż', 'aaaaaaaccceeeeeeeiiiiiooooooouuuuunnsyyzzz')), '[^a-z]', '', 'g'), 12) as p) s;
$$;

-- 4. A free ID for a name: two words first, then three.
create or replace function public.wisdawn_new_id(display text)
returns text language plpgsql volatile security definer set search_path = public as $$
declare
  base text := public.wisdawn_id_name(display);
  adj text[] := public.wisdawn_id_words('adj');
  noun text[] := public.wisdawn_id_words('noun');
  candidate text;
begin
  for i in 1..300 loop
    candidate := base || '.' || adj[1 + floor(random() * array_length(adj, 1))::int] || noun[1 + floor(random() * array_length(noun, 1))::int];
    if candidate <> 'naseemudheen' and not exists (select 1 from public.profiles where handle = candidate) then
      return candidate;
    end if;
  end loop;
  loop
    candidate := base || '.' || adj[1 + floor(random() * array_length(adj, 1))::int] || adj[1 + floor(random() * array_length(adj, 1))::int] || noun[1 + floor(random() * array_length(noun, 1))::int];
    if not exists (select 1 from public.profiles where handle = candidate) then
      return candidate;
    end if;
  end loop;
end;
$$;
revoke all on function public.wisdawn_new_id(text) from public, anon, authenticated;

-- 5. Nobody can type or change an ID: only Wisdawn sets it (inside assign_wisdawn_id).
create or replace function public.profiles_lock_handle()
returns trigger language plpgsql as $$
begin
  if coalesce(current_setting('wisdawn.assigning', true), '') = '1' then
    return new;
  end if;
  if tg_op = 'INSERT' then
    new.handle := null;
  elsif new.handle is distinct from old.handle then
    new.handle := old.handle;
  end if;
  return new;
end;
$$;
drop trigger if exists profiles_lock_handle on public.profiles;
create trigger profiles_lock_handle before insert or update on public.profiles
  for each row execute function public.profiles_lock_handle();

-- 6. Give the signed-in account its ID (keeps it if it already has one). The owner gets 'naseemudheen'.
create or replace function public.assign_wisdawn_id(display text)
returns text language plpgsql volatile security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  is_owner boolean := exists (select 1 from public.app_owners where email = lower(auth.jwt() ->> 'email'));
  current_id text;
  owner_taken boolean;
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
  current_id := public.wisdawn_new_id(coalesce(display, ''));
  update public.profiles set handle = current_id, updated_at = now() where id = me;
  return current_id;
end;
$$;
revoke all on function public.assign_wisdawn_id(text) from public, anon;
grant execute on function public.assign_wisdawn_id(text) to authenticated;

-- 7. Is the signed-in account the owner? (The owner console asks this.)
create or replace function public.is_wisdawn_owner()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.handle = 'naseemudheen'
      and exists (select 1 from public.app_owners o where o.email = lower(auth.jwt() ->> 'email'))
  );
$$;
grant execute on function public.is_wisdawn_owner() to authenticated;

-- 8. A new ID for everyone who has an old or hand-made one (the owner's stays reserved).
do $$
declare r record;
begin
  perform set_config('wisdawn.assigning', '1', true);
  for r in select id, display_name from public.profiles
           where handle is not null and handle <> 'naseemudheen' and handle !~ '^[a-z]{2,12}\.[a-z]{6,24}$' loop
    update public.profiles set handle = null where id = r.id;
    update public.profiles set handle = public.wisdawn_new_id(coalesce(r.display_name, '')) where id = r.id;
  end loop;
  -- Only an owner email may hold the owner ID.
  update public.profiles p set handle = public.wisdawn_new_id(coalesce(p.display_name, ''))
    where p.handle = 'naseemudheen'
      and not exists (select 1 from auth.users u join public.app_owners o on o.email = lower(u.email) where u.id = p.id);
end $$;

-- 9. From now on every ID has the new shape.
alter table public.profiles add constraint profiles_handle_shape
  check (handle is null or handle = 'naseemudheen' or handle ~ '^[a-z]{2,12}\.[a-z]{6,24}$');

-- The old "is this ID free?" check is no longer needed: IDs are made by Wisdawn.
drop function if exists public.handle_available(text);
