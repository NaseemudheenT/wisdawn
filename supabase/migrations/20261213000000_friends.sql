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
