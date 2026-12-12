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
create policy "profiles: read own" on public.profiles for select using (auth.uid() = id);
create policy "profiles: add own" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles: change own" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);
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
create policy "vaults: read own" on public.vaults for select using (auth.uid() = user_id);
create policy "vaults: add own" on public.vaults for insert with check (auth.uid() = user_id);
create policy "vaults: change own" on public.vaults for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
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
