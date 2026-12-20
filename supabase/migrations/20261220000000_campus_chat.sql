-- Campus: private chats, groups and calls between friends, end-to-end encrypted.
--
-- The server only ever holds ciphertext. Each account publishes an ECDH P-256 public key; a chat between two
-- friends is locked with a key both devices work out from their own private key and the other's public key, and a
-- group's key is made on the creator's device and stored once per member, locked to that member's public key.
-- Wisdawn's server cannot read messages.
--
-- Safeguarding: only accepted friends can message each other or be added to a group, and young learners
-- (child or teen, from the age band their own device publishes) can't be messaged by, or grouped with, adults.

alter table public.profiles add column if not exists age_band text check (age_band in ('child', 'teen', 'adult'));

create table if not exists public.chat_keys (
  user_id uuid primary key references auth.users on delete cascade,
  public_key jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.chat_keys enable row level security;
drop policy if exists "chat keys: read" on public.chat_keys;
create policy "chat keys: read" on public.chat_keys for select to authenticated using (true);
drop policy if exists "chat keys: own" on public.chat_keys;
create policy "chat keys: own" on public.chat_keys for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "chat keys: update own" on public.chat_keys;
create policy "chat keys: update own" on public.chat_keys for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Two people may talk when they are accepted friends and both are adults, or both are under 18.
create or replace function public.can_talk(a uuid, b uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select a <> b
    and exists (
      select 1 from public.friendships f
      where f.status = 'accepted' and ((f.requester = a and f.addressee = b) or (f.requester = b and f.addressee = a))
    )
    and (coalesce((select age_band from public.profiles where id = a), 'adult') = 'adult')
      = (coalesce((select age_band from public.profiles where id = b), 'adult') = 'adult');
$$;
revoke all on function public.can_talk(uuid, uuid) from public, anon;
grant execute on function public.can_talk(uuid, uuid) to authenticated;

create table if not exists public.chat_groups (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 60),
  created_by uuid not null default auth.uid() references auth.users on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.chat_groups enable row level security;

create table if not exists public.chat_members (
  group_id uuid not null references public.chat_groups on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  wrapped_key text not null check (char_length(wrapped_key) <= 400),
  iv text not null check (char_length(iv) <= 40),
  wrapped_by uuid not null default auth.uid() references auth.users on delete cascade,
  added_at timestamptz not null default now(),
  primary key (group_id, user_id)
);
alter table public.chat_members enable row level security;

create or replace function public.is_chat_member(g uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.chat_members m where m.group_id = g and m.user_id = auth.uid());
$$;
revoke all on function public.is_chat_member(uuid) from public, anon;
grant execute on function public.is_chat_member(uuid) to authenticated;

drop policy if exists "groups: members see" on public.chat_groups;
create policy "groups: members see" on public.chat_groups for select to authenticated using (created_by = auth.uid() or public.is_chat_member(id));
drop policy if exists "groups: create" on public.chat_groups;
create policy "groups: create" on public.chat_groups for insert to authenticated with check (created_by = auth.uid());
drop policy if exists "groups: rename" on public.chat_groups;
create policy "groups: rename" on public.chat_groups for update to authenticated using (created_by = auth.uid()) with check (created_by = auth.uid());
drop policy if exists "groups: delete" on public.chat_groups;
create policy "groups: delete" on public.chat_groups for delete to authenticated using (created_by = auth.uid());

drop policy if exists "members: see" on public.chat_members;
create policy "members: see" on public.chat_members for select to authenticated using (public.is_chat_member(group_id));
-- Only the group's creator adds people, only themselves or their friends (with the safeguarding rule).
drop policy if exists "members: add" on public.chat_members;
create policy "members: add" on public.chat_members for insert to authenticated with check (
  wrapped_by = auth.uid()
  and exists (select 1 from public.chat_groups g where g.id = group_id and g.created_by = auth.uid())
  and (user_id = auth.uid() or public.can_talk(auth.uid(), user_id))
);
drop policy if exists "members: leave or remove" on public.chat_members;
create policy "members: leave or remove" on public.chat_members for delete to authenticated using (
  user_id = auth.uid() or exists (select 1 from public.chat_groups g where g.id = group_id and g.created_by = auth.uid())
);

-- A room is "dm:<id>:<id>" (two friends, ids in order) or "g:<group id>".
create or replace function public.in_chat_room(room text)
returns boolean language plpgsql stable security definer set search_path = public as $$
declare
  a uuid;
  b uuid;
begin
  if room like 'dm:%' then
    begin
      a := split_part(room, ':', 2)::uuid;
      b := split_part(room, ':', 3)::uuid;
    exception when others then
      return false;
    end;
    return a < b and auth.uid() in (a, b) and public.can_talk(a, b);
  elsif room like 'g:%' then
    begin
      return public.is_chat_member(substr(room, 3)::uuid);
    exception when others then
      return false;
    end;
  end if;
  return false;
end;
$$;
revoke all on function public.in_chat_room(text) from public, anon;
grant execute on function public.in_chat_room(text) to authenticated;

create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  room text not null check (char_length(room) <= 120),
  sender uuid not null default auth.uid() references auth.users on delete cascade,
  kind text not null default 'text' check (kind in ('text', 'call', 'meeting', 'file')),
  iv text not null check (char_length(iv) <= 40),
  body text not null check (char_length(body) <= 24000),
  created_at timestamptz not null default now()
);
create index if not exists chat_messages_room_time on public.chat_messages (room, created_at desc);
alter table public.chat_messages enable row level security;
drop policy if exists "messages: read in my rooms" on public.chat_messages;
create policy "messages: read in my rooms" on public.chat_messages for select to authenticated using (public.in_chat_room(room));
drop policy if exists "messages: send in my rooms" on public.chat_messages;
create policy "messages: send in my rooms" on public.chat_messages for insert to authenticated with check (sender = auth.uid() and public.in_chat_room(room));
drop policy if exists "messages: delete own" on public.chat_messages;
create policy "messages: delete own" on public.chat_messages for delete to authenticated using (sender = auth.uid());

-- New messages and calls arrive live (Realtime checks the same row rules before sending a row to anyone).
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'chat_messages') then
    alter publication supabase_realtime add table public.chat_messages;
  end if;
end $$;

-- Photos, videos, files and folders sent in chats: encrypted on the sender's device with the room's key before
-- upload, so the stored files are unreadable to the server too. Only people in the room can read or add files.
insert into storage.buckets (id, name, public, file_size_limit)
values ('campus-files', 'campus-files', false, 26214400)
on conflict (id) do nothing;
drop policy if exists "campus files: read in my rooms" on storage.objects;
create policy "campus files: read in my rooms" on storage.objects for select to authenticated
  using (bucket_id = 'campus-files' and public.in_chat_room(replace(split_part(name, '/', 1), '_', ':')));
drop policy if exists "campus files: add in my rooms" on storage.objects;
create policy "campus files: add in my rooms" on storage.objects for insert to authenticated
  with check (bucket_id = 'campus-files' and public.in_chat_room(replace(split_part(name, '/', 1), '_', ':')));
drop policy if exists "campus files: delete own" on storage.objects;
create policy "campus files: delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'campus-files' and owner_id = auth.uid()::text);

-- Reports: anyone in a room can report a message that breaks the Campus rules. Only owners can read reports.
-- (Messages are end-to-end encrypted, so a report includes the text the reporter saw, by their choice.)
create table if not exists public.chat_reports (
  id uuid primary key default gen_random_uuid(),
  reporter uuid not null default auth.uid() references auth.users on delete cascade,
  message_id uuid,
  room text not null check (char_length(room) <= 120),
  reason text not null check (reason in ('adult', 'violence', 'bullying', 'spam', 'other')),
  shown_text text check (char_length(shown_text) <= 4000),
  created_at timestamptz not null default now()
);
alter table public.chat_reports enable row level security;
drop policy if exists "reports: send" on public.chat_reports;
create policy "reports: send" on public.chat_reports for insert to authenticated with check (reporter = auth.uid() and public.in_chat_room(room));
drop policy if exists "reports: owners read" on public.chat_reports;
create policy "reports: owners read" on public.chat_reports for select to authenticated
  using (exists (select 1 from public.app_owners where email = lower(auth.jwt() ->> 'email')));
