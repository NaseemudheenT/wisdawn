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
