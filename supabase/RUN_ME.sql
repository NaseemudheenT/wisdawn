-- Wisdawn: everything the cloud needs, in one go.
-- Supabase dashboard → SQL Editor → New query → paste all of this → Run. Safe to run again (each step checks
-- what is already there).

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
drop function if exists public.find_people(text);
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
alter table public.profiles drop constraint if exists profiles_handle_shape;
alter table public.profiles add constraint profiles_handle_shape
  check (handle is null or handle = 'naseemudheen' or handle ~ '^[a-z]{2,12}\.[a-z]{6,24}$');

-- The old "is this ID free?" check is no longer needed: IDs are made by Wisdawn.
drop function if exists public.handle_available(text);


-- ===== 20261219000000_classrooms.sql =====
-- Classrooms: teachers make classes, students join with a code, the class has a stream of posts, materials
-- and projects, students hand in work, and teachers mark it with feedback. Guardians can follow a child's
-- class (read-only). Every table is protected: only members of a class can see it.

create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references auth.users on delete cascade default auth.uid(),
  name text not null check (char_length(name) between 2 and 80),
  subject text check (char_length(subject) <= 60),
  description text check (char_length(description) <= 600),
  code text not null unique check (code ~ '^[A-Z0-9]{6}$'),
  created_at timestamptz not null default now()
);

create table if not exists public.class_members (
  class_id uuid not null references public.classes on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  role text not null default 'student' check (role in ('teacher', 'student', 'guardian')),
  display_name text check (char_length(display_name) <= 60),
  joined_at timestamptz not null default now(),
  primary key (class_id, user_id)
);

create table if not exists public.class_posts (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes on delete cascade,
  author uuid not null references auth.users on delete cascade default auth.uid(),
  kind text not null default 'post' check (kind in ('post', 'material', 'project', 'live')),
  title text check (char_length(title) <= 120),
  body text check (char_length(body) <= 4000),
  link text check (char_length(link) <= 500),
  due date,
  created_at timestamptz not null default now()
);

create table if not exists public.class_submissions (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.class_posts on delete cascade,
  class_id uuid not null references public.classes on delete cascade,
  student uuid not null references auth.users on delete cascade default auth.uid(),
  body text check (char_length(body) <= 8000),
  link text check (char_length(link) <= 500),
  submitted_at timestamptz not null default now(),
  grade text check (char_length(grade) <= 20),
  feedback text check (char_length(feedback) <= 2000),
  graded_at timestamptz,
  unique (post_id, student)
);

-- Membership checks used by the rules (security definer so the rules do not loop on themselves).
create or replace function public.is_class_member(c uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.class_members m where m.class_id = c and m.user_id = auth.uid())
      or exists (select 1 from public.classes k where k.id = c and k.owner = auth.uid());
$$;
create or replace function public.is_class_teacher(c uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.class_members m where m.class_id = c and m.user_id = auth.uid() and m.role = 'teacher')
      or exists (select 1 from public.classes k where k.id = c and k.owner = auth.uid());
$$;
revoke all on function public.is_class_member(uuid) from public, anon;
revoke all on function public.is_class_teacher(uuid) from public, anon;
grant execute on function public.is_class_member(uuid) to authenticated;
grant execute on function public.is_class_teacher(uuid) to authenticated;

alter table public.classes enable row level security;
alter table public.class_members enable row level security;
alter table public.class_posts enable row level security;
alter table public.class_submissions enable row level security;

drop policy if exists "classes: members see" on public.classes;
create policy "classes: members see" on public.classes for select using (public.is_class_member(id));
drop policy if exists "classes: teachers create" on public.classes;
create policy "classes: teachers create" on public.classes for insert with check (owner = auth.uid());
drop policy if exists "classes: owner edits" on public.classes;
create policy "classes: owner edits" on public.classes for update using (owner = auth.uid()) with check (owner = auth.uid());
drop policy if exists "classes: owner deletes" on public.classes;
create policy "classes: owner deletes" on public.classes for delete using (owner = auth.uid());

drop policy if exists "members: classmates see" on public.class_members;
create policy "members: classmates see" on public.class_members for select using (public.is_class_member(class_id));
drop policy if exists "members: leave or remove" on public.class_members;
create policy "members: leave or remove" on public.class_members for delete using (user_id = auth.uid() or public.is_class_teacher(class_id));

drop policy if exists "posts: members read" on public.class_posts;
create policy "posts: members read" on public.class_posts for select using (public.is_class_member(class_id));
drop policy if exists "posts: teachers write" on public.class_posts;
create policy "posts: teachers write" on public.class_posts for insert with check (author = auth.uid() and public.is_class_teacher(class_id));
drop policy if exists "posts: author edits" on public.class_posts;
create policy "posts: author edits" on public.class_posts for update using (author = auth.uid()) with check (author = auth.uid());
drop policy if exists "posts: author or teacher deletes" on public.class_posts;
create policy "posts: author or teacher deletes" on public.class_posts for delete using (author = auth.uid() or public.is_class_teacher(class_id));

drop policy if exists "work: own or teacher reads" on public.class_submissions;
create policy "work: own or teacher reads" on public.class_submissions for select using (student = auth.uid() or public.is_class_teacher(class_id));
drop policy if exists "work: students hand in" on public.class_submissions;
create policy "work: students hand in" on public.class_submissions for insert
  with check (student = auth.uid() and public.is_class_member(class_id) and grade is null and feedback is null);
drop policy if exists "work: students edit before marking" on public.class_submissions;
create policy "work: students edit before marking" on public.class_submissions for update
  using (student = auth.uid() and graded_at is null) with check (student = auth.uid() and grade is null and feedback is null);

-- A teacher creates a class: a random join code and the teacher's own membership, in one step.
create or replace function public.create_class(p_name text, p_subject text, p_description text, p_display text)
returns public.classes language plpgsql security definer set search_path = public as $$
declare
  k public.classes;
  c text;
begin
  if auth.uid() is null then raise exception 'sign in first'; end if;
  loop
    c := upper(substr(md5(gen_random_uuid()::text), 1, 6));
    exit when c ~ '^[A-Z0-9]{6}$' and not exists (select 1 from public.classes where code = c);
  end loop;
  insert into public.classes (owner, name, subject, description, code) values (auth.uid(), trim(p_name), nullif(trim(p_subject), ''), nullif(trim(p_description), ''), c) returning * into k;
  insert into public.class_members (class_id, user_id, role, display_name) values (k.id, auth.uid(), 'teacher', left(p_display, 60));
  return k;
end $$;
revoke all on function public.create_class(text, text, text, text) from public, anon;
grant execute on function public.create_class(text, text, text, text) to authenticated;

-- Join with a code, as a student or as a guardian following a child's class.
create or replace function public.join_class(p_code text, p_role text, p_display text)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  k uuid;
begin
  if auth.uid() is null then raise exception 'sign in first'; end if;
  if p_role not in ('student', 'guardian') then raise exception 'bad role'; end if;
  select id into k from public.classes where code = upper(trim(p_code));
  if k is null then raise exception 'no class with that code'; end if;
  insert into public.class_members (class_id, user_id, role, display_name) values (k, auth.uid(), p_role, left(p_display, 60))
  on conflict (class_id, user_id) do nothing;
  return k;
end $$;
revoke all on function public.join_class(text, text, text) from public, anon;
grant execute on function public.join_class(text, text, text) to authenticated;

-- Teachers mark work: a grade and feedback (students cannot change these).
create or replace function public.grade_submission(p_id uuid, p_grade text, p_feedback text)
returns void language plpgsql security definer set search_path = public as $$
declare
  c uuid;
begin
  select class_id into c from public.class_submissions where id = p_id;
  if c is null or not public.is_class_teacher(c) then raise exception 'not your class'; end if;
  update public.class_submissions set grade = left(p_grade, 20), feedback = left(p_feedback, 2000), graded_at = now() where id = p_id;
end $$;
revoke all on function public.grade_submission(uuid, text, text) from public, anon;
grant execute on function public.grade_submission(uuid, text, text) to authenticated;

create index if not exists class_members_user on public.class_members (user_id);
create index if not exists class_posts_class on public.class_posts (class_id, created_at desc);
create index if not exists class_submissions_post on public.class_submissions (post_id);


-- ===== 20261219010000_reels.sql =====
-- Reels: short knowledge videos made by teachers and learners.
-- Safety first: a new reel is seen only by its maker and (if posted to a class) that class, until a class
-- teacher or the Wisdawn owner approves it. Reels by children are for their class only and never go public.
-- Anyone signed in can report a reel; three reports hide it until it is reviewed again.

create table if not exists public.reels (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  class_id uuid references public.classes(id) on delete set null,
  class_only boolean not null default false,
  title text not null check (char_length(title) between 2 and 100),
  subject text check (subject is null or char_length(subject) <= 40),
  description text check (description is null or char_length(description) <= 500),
  path text not null unique,
  seconds int check (seconds is null or seconds between 1 and 180),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'hidden')),
  reports int not null default 0,
  reviewed_by uuid,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  constraint reels_class_only_needs_class check (not class_only or class_id is not null),
  constraint reels_path_shape check (path ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.(webm|mp4|mov)$')
);
create index if not exists reels_status_idx on public.reels (status, created_at desc);
create index if not exists reels_class_idx on public.reels (class_id);

create table if not exists public.reel_reports (
  reel_id uuid not null references public.reels(id) on delete cascade,
  reporter uuid not null default auth.uid() references auth.users(id) on delete cascade,
  reason text not null check (char_length(reason) between 2 and 300),
  created_at timestamptz not null default now(),
  primary key (reel_id, reporter)
);

-- Who may see a reel (used by the table and by the video files).
create or replace function public.reel_visible(p_status text, p_owner uuid, p_class uuid, p_class_only boolean)
returns boolean language sql stable security definer set search_path = public as $$
  select (p_status = 'approved' and not p_class_only)
      or (auth.uid() is not null and (
            p_owner = auth.uid()
         or (p_class is not null and p_status in ('pending', 'approved') and public.is_class_member(p_class))
         or public.is_wisdawn_owner()));
$$;
revoke all on function public.reel_visible(text, uuid, uuid, boolean) from public;
grant execute on function public.reel_visible(text, uuid, uuid, boolean) to anon, authenticated;

alter table public.reels enable row level security;
alter table public.reel_reports enable row level security;

drop policy if exists reels_read on public.reels;
create policy reels_read on public.reels for select to anon, authenticated
  using (public.reel_visible(status, owner, class_id, class_only));

drop policy if exists reels_insert on public.reels;
create policy reels_insert on public.reels for insert to authenticated
  with check (
    owner = auth.uid() and status = 'pending' and reports = 0 and reviewed_by is null and reviewed_at is null
    and (class_id is null or public.is_class_member(class_id))
    and split_part(path, '/', 1) = auth.uid()::text
  );

drop policy if exists reels_delete on public.reels;
create policy reels_delete on public.reels for delete to authenticated using (owner = auth.uid() or public.is_wisdawn_owner());

drop policy if exists reel_reports_insert on public.reel_reports;
create policy reel_reports_insert on public.reel_reports for insert to authenticated
  with check (reporter = auth.uid() and exists (select 1 from public.reels r where r.id = reel_id));
drop policy if exists reel_reports_read on public.reel_reports;
create policy reel_reports_read on public.reel_reports for select to authenticated
  using (reporter = auth.uid() or public.is_wisdawn_owner());

-- Three reports hide a public reel until someone reviews it again.
create or replace function public.reel_reported()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  update public.reels
     set reports = reports + 1,
         status = case when reports + 1 >= 3 and status = 'approved' then 'hidden' else status end
   where id = new.reel_id;
  return new;
end;
$$;
drop trigger if exists reel_reported on public.reel_reports;
create trigger reel_reported after insert on public.reel_reports for each row execute function public.reel_reported();

-- Review: the reel's class teacher or the Wisdawn owner approves, rejects or hides a reel.
create or replace function public.review_reel(p_id uuid, p_status text)
returns void language plpgsql security definer set search_path = public as $$
declare r public.reels;
begin
  if p_status not in ('approved', 'rejected', 'hidden') then raise exception 'unknown decision'; end if;
  select * into r from public.reels where id = p_id;
  if not found then raise exception 'no such reel'; end if;
  if not (public.is_wisdawn_owner() or (r.class_id is not null and public.is_class_teacher(r.class_id))) then
    raise exception 'only the class teacher or the Wisdawn owner can review this reel';
  end if;
  if r.owner = auth.uid() and not public.is_wisdawn_owner() then raise exception 'you cannot review your own reel'; end if;
  update public.reels set status = p_status, reviewed_by = auth.uid(), reviewed_at = now(),
         reports = case when p_status = 'approved' then 0 else reports end
   where id = p_id;
end;
$$;
revoke all on function public.review_reel(uuid, text) from public, anon;
grant execute on function public.review_reel(uuid, text) to authenticated;

-- The video files: a private bucket. You upload only into your own folder; a file can be read only when its
-- reel can be seen (the reels rules above decide).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('reels', 'reels', false, 52428800, array['video/webm', 'video/mp4', 'video/quicktime'])
on conflict (id) do nothing;

drop policy if exists "reels files upload own folder" on storage.objects;
create policy "reels files upload own folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'reels' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "reels files read visible" on storage.objects;
create policy "reels files read visible" on storage.objects for select to anon, authenticated
  using (bucket_id = 'reels' and exists (select 1 from public.reels r where r.path = name));
drop policy if exists "reels files delete own" on storage.objects;
create policy "reels files delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'reels' and (storage.foldername(name))[1] = auth.uid()::text);


-- ===== 20261219020000_credentials.sql =====
-- Credentials people can check: every Wisdawn certificate gets a record with a public check page (/verify?id=...)
-- and can be downloaded as a signed Open Badges 3.0 credential (signed on the server, see /api/credentials/sign).
--
-- Two kinds, shown honestly on the check page:
--   self-paced: the learner completed it in Wisdawn on their own; scores were not supervised.
--   teacher:    a class teacher issued it to a student in their class.

create table if not exists public.credentials (
  id uuid primary key default gen_random_uuid(),
  holder uuid not null references auth.users(id) on delete cascade,
  holder_name text not null check (char_length(holder_name) between 1 and 80),
  kind text not null check (kind in ('self-paced', 'teacher')),
  title text not null check (char_length(title) between 2 and 120),
  description text check (description is null or char_length(description) <= 600),
  criteria text check (criteria is null or char_length(criteria) <= 600),
  evidence jsonb not null default '{}'::jsonb check (pg_column_size(evidence) < 4000),
  class_id uuid references public.classes(id) on delete set null,
  issued_by uuid references auth.users(id) on delete set null,
  issued_at timestamptz not null default now(),
  revoked_at timestamptz
);
create index if not exists credentials_holder_idx on public.credentials (holder, issued_at desc);

alter table public.credentials enable row level security;
drop policy if exists credentials_read on public.credentials;
create policy credentials_read on public.credentials for select to authenticated
  using (holder = auth.uid() or issued_by = auth.uid());
-- No direct writes: the functions below are the only way in.

-- A learner records a certificate they earned in Wisdawn (self-paced).
create or replace function public.record_self_paced_credential(p_name text, p_title text, p_description text, p_criteria text, p_evidence jsonb)
returns public.credentials language plpgsql security definer set search_path = public as $$
declare c public.credentials;
begin
  if auth.uid() is null then raise exception 'sign in first'; end if;
  if (select count(*) from public.credentials where holder = auth.uid()) >= 300 then raise exception 'too many credentials'; end if;
  -- The same certificate twice gives back the first record.
  select * into c from public.credentials where holder = auth.uid() and kind = 'self-paced' and title = p_title and revoked_at is null limit 1;
  if found then return c; end if;
  insert into public.credentials (holder, holder_name, kind, title, description, criteria, evidence)
  values (auth.uid(), trim(p_name), 'self-paced', trim(p_title), nullif(trim(p_description), ''), nullif(trim(p_criteria), ''), coalesce(p_evidence, '{}'::jsonb))
  returning * into c;
  return c;
end;
$$;
revoke all on function public.record_self_paced_credential(text, text, text, text, jsonb) from public, anon;
grant execute on function public.record_self_paced_credential(text, text, text, text, jsonb) to authenticated;

-- A teacher issues a certificate to a student in their class.
create or replace function public.issue_class_credential(p_class uuid, p_student uuid, p_title text, p_description text, p_criteria text)
returns public.credentials language plpgsql security definer set search_path = public as $$
declare c public.credentials; who text;
begin
  if not public.is_class_teacher(p_class) then raise exception 'only a teacher of this class can issue certificates'; end if;
  select display_name into who from public.class_members where class_id = p_class and user_id = p_student and role = 'student';
  if not found then raise exception 'that person is not a student in this class'; end if;
  insert into public.credentials (holder, holder_name, kind, title, description, criteria, class_id, issued_by)
  values (p_student, coalesce(nullif(trim(who), ''), 'Student'), 'teacher', trim(p_title), nullif(trim(p_description), ''), nullif(trim(p_criteria), ''), p_class, auth.uid())
  returning * into c;
  return c;
end;
$$;
revoke all on function public.issue_class_credential(uuid, uuid, text, text, text) from public, anon;
grant execute on function public.issue_class_credential(uuid, uuid, text, text, text) to authenticated;

-- Withdraw a credential: the teacher who issued it, the holder (self-paced only), or the Wisdawn owner.
create or replace function public.revoke_credential(p_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare c public.credentials;
begin
  select * into c from public.credentials where id = p_id;
  if not found then raise exception 'no such credential'; end if;
  if not (c.issued_by = auth.uid() or (c.kind = 'self-paced' and c.holder = auth.uid()) or public.is_wisdawn_owner()) then
    raise exception 'you cannot withdraw this credential';
  end if;
  update public.credentials set revoked_at = coalesce(revoked_at, now()) where id = p_id;
end;
$$;
revoke all on function public.revoke_credential(uuid) from public, anon;
grant execute on function public.revoke_credential(uuid) to authenticated;

-- The public check: anyone with the ID sees what was awarded, to whom, by whom and whether it still stands.
create or replace function public.verify_credential(p_id uuid)
returns table (id uuid, holder_name text, kind text, title text, description text, criteria text, evidence jsonb, issued_at timestamptz, revoked_at timestamptz, class_name text, issuer_name text)
language sql stable security definer set search_path = public as $$
  select c.id, c.holder_name, c.kind, c.title, c.description, c.criteria, c.evidence, c.issued_at, c.revoked_at,
         k.name, (select m.display_name from public.class_members m where m.class_id = c.class_id and m.user_id = c.issued_by limit 1)
    from public.credentials c left join public.classes k on k.id = c.class_id
   where c.id = p_id;
$$;
revoke all on function public.verify_credential(uuid) from public;
grant execute on function public.verify_credential(uuid) to anon, authenticated;

-- ===== Campus: private chats, groups, calls and files (20 Dec 2026) =====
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

-- ===== Wisdawn numbers (21 Dec 2026) =====
-- Wisdawn numbers: besides the Wisdawn ID name (letters only, e.g. amira.silverlark), every account gets a
-- unique 10-digit Wisdawn number (digits only). Friends can be found by either, exactly; names can't be browsed.
alter table public.profiles add column if not exists wis_number bigint unique check (wis_number between 1000000000 and 9999999999);

create or replace function public.give_wis_number()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  n bigint;
begin
  -- A number, once given, never changes.
  if tg_op = 'UPDATE' and old.wis_number is not null then
    new.wis_number := old.wis_number;
    return new;
  end if;
  if new.wis_number is not null and tg_op = 'INSERT' then
    new.wis_number := null;
  end if;
  loop
    n := 1000000000 + floor(random() * 8999999999)::bigint;
    exit when not exists (select 1 from public.profiles where wis_number = n);
  end loop;
  new.wis_number := n;
  return new;
end;
$$;
drop trigger if exists profiles_wis_number on public.profiles;
create trigger profiles_wis_number before insert or update on public.profiles for each row execute function public.give_wis_number();
update public.profiles set wis_number = null where wis_number is null;

-- Find people by their exact Wisdawn ID name, or their exact Wisdawn number.
drop function if exists public.find_people(text);
create or replace function public.find_people(q text)
returns table (id uuid, handle text, display_name text, look jsonb, level text, country text, wis_number bigint)
language sql stable security definer set search_path = public as $$
  select p.id, p.handle, p.display_name, p.look, p.level, p.country, p.wis_number
  from public.profiles p
  where p.discoverable and p.handle is not null and p.id <> coalesce(auth.uid(), '00000000-0000-0000-0000-000000000000'::uuid)
    and (
      p.handle = lower(trim(leading '@' from trim(q)))
      or p.wis_number = (case when regexp_replace(q, '\s', '', 'g') ~ '^\d{10}$' then regexp_replace(q, '\s', '', 'g')::bigint end)
    )
  limit 5;
$$;
revoke all on function public.find_people(text) from public, anon;
grant execute on function public.find_people(text) to authenticated;

-- ===== Wisdawn One payments and web push (21 Dec 2026) =====
-- Wisdawn One memberships from Stripe, and notifications while Wisdawn is closed (web push).

-- Memberships: the webhook (server, service key) writes; members read their own. No email is stored.
alter table public.royal_customers drop constraint if exists royal_customers_plan_check;
alter table public.royal_customers add constraint royal_customers_plan_check check (plan in ('monthly', 'yearly', 'family', 'teams', 'lifetime'));
alter table public.royal_customers add column if not exists stripe_customer text;
alter table public.royal_customers add column if not exists stripe_subscription text unique;
alter table public.royal_customers add column if not exists status text;

create or replace function public.is_wisdawn_one()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.royal_customers where user_id = auth.uid() and (ends_at is null or ends_at > now()));
$$;
revoke all on function public.is_wisdawn_one() from public, anon;
grant execute on function public.is_wisdawn_one() to authenticated;

-- Push subscriptions: one per device. People manage their own; only the server (service key) reads others'.
create table if not exists public.push_subscriptions (
  endpoint text primary key check (char_length(endpoint) <= 1000),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  p256dh text not null check (char_length(p256dh) <= 200),
  auth text not null check (char_length(auth) <= 100),
  created_at timestamptz not null default now()
);
alter table public.push_subscriptions enable row level security;
drop policy if exists "push: own" on public.push_subscriptions;
create policy "push: own" on public.push_subscriptions for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ===== Owner by account: @naseem.livelypine (25 Dec 2026) =====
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

-- ============================================================================
-- Help and feedback (25 Dec 2026)
-- ============================================================================
-- Help and feedback (25 Dec 2026). Messages people send from Settings -> Help and feedback, or from the privacy
-- and terms pages. Written by the server only (service key); read only by the Wisdawn owner. No email anywhere.
create table if not exists public.feedback (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  user_id uuid references auth.users(id) on delete set null,
  handle text,
  kind text not null default 'feedback' check (kind in ('feedback', 'problem', 'privacy', 'safety', 'idea')),
  message text not null check (char_length(message) between 3 and 2000),
  page text,
  build text,
  done boolean not null default false
);
alter table public.feedback enable row level security;
-- No policies: nobody reads or writes it directly. The owner reads it through owner_feedback().

create or replace function public.owner_feedback(lim int default 200)
returns table (id bigint, created_at timestamptz, handle text, kind text, message text, page text, build text, done boolean)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_app_owner() then raise exception 'owner only'; end if;
  return query select f.id, f.created_at, f.handle, f.kind, f.message, f.page, f.build, f.done
    from public.feedback f order by f.created_at desc limit greatest(1, least(lim, 1000));
end $$;
revoke all on function public.owner_feedback(int) from public, anon;
grant execute on function public.owner_feedback(int) to authenticated;

create or replace function public.owner_feedback_done(fid bigint, is_done boolean default true)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_app_owner() then raise exception 'owner only'; end if;
  update public.feedback set done = is_done where id = fid;
end $$;
revoke all on function public.owner_feedback_done(bigint, boolean) from public, anon;
grant execute on function public.owner_feedback_done(bigint, boolean) to authenticated;

-- ============================================================================
-- Delete my account (25 Dec 2026)
-- ============================================================================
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

-- ============================================================================
-- Owner powers (25 Dec 2026)
-- ============================================================================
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

-- ============================================================================
-- WisTalk online and typing (25 Dec 2026)
-- ============================================================================
-- WisTalk online and typing indicators (25 Dec 2026). They use private Realtime channels named talk:<room>;
-- only members of that chat may join, listen or send (checked with in_chat_room). No message content travels here.
do $$
begin
  if exists (select 1 from information_schema.tables where table_schema = 'realtime' and table_name = 'messages')
     and exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'realtime' and p.proname = 'topic') then
    execute 'drop policy if exists "wistalk: members receive" on realtime.messages';
    execute $p$create policy "wistalk: members receive" on realtime.messages for select to authenticated
      using (realtime.topic() like 'talk:%' and public.in_chat_room(substr(realtime.topic(), 6)))$p$;
    execute 'drop policy if exists "wistalk: members send" on realtime.messages';
    execute $p$create policy "wistalk: members send" on realtime.messages for insert to authenticated
      with check (realtime.topic() like 'talk:%' and public.in_chat_room(substr(realtime.topic(), 6)))$p$;
  end if;
end $$;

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

-- ============================================================================================================
-- Payment receipts (25 Dec 2026): one row for every payment Stripe confirms (invoice.paid). The webhook writes
-- with the server key; each account reads only its own receipts. Receipts stay (without the account link) if the
-- account is deleted, as accounting requires. No card details are ever stored. Safe to run more than once.
-- ============================================================================================================
create table if not exists public.payment_receipts (
  id text primary key check (char_length(id) <= 120),
  user_id uuid references auth.users on delete set null,
  number text check (char_length(number) <= 80),
  description text not null check (char_length(description) <= 200),
  plan text check (char_length(plan) <= 40),
  amount_cents bigint not null check (amount_cents >= 0),
  tax_cents bigint not null default 0 check (tax_cents >= 0),
  currency text not null check (char_length(currency) <= 8),
  paid_at timestamptz not null,
  period_end timestamptz,
  created_at timestamptz not null default now()
);
alter table public.payment_receipts enable row level security;
drop policy if exists "receipts: read own" on public.payment_receipts;
create policy "receipts: read own" on public.payment_receipts for select to authenticated using (user_id = auth.uid());
create index if not exists payment_receipts_user on public.payment_receipts (user_id, paid_at desc);
revoke all on public.payment_receipts from anon, authenticated;
grant select on public.payment_receipts to authenticated;

-- ============================================================================================================
-- App access to the tables (25 Dec 2026). Newer Supabase projects don't give the app's roles access to tables
-- made in the SQL Editor, so signed-in people got "permission denied" (WisTalk said it needed its database
-- update). This gives the standard Supabase access back. Row-level security, which is on for every Wisdawn
-- table, still decides exactly which rows each account can read or change. Safe to run more than once.
-- ============================================================================================================
grant usage on schema public to anon, authenticated, service_role;

-- Signed-in accounts (including the anonymous accounts made at setup): access governed row by row by RLS.
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- The server (service key only, never in the app): full access for its jobs (webhooks, deletion, owner tools).
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;

-- Receipts are written only by the server.
revoke insert, update, delete on public.payment_receipts from authenticated;

-- Tables made later get the same access.
alter default privileges in schema public grant select, insert, update, delete on tables to authenticated;
alter default privileges in schema public grant usage, select on sequences to authenticated;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;

-- Ask the Data API to pick up the change now.
notify pgrst, 'reload schema';

-- ============================================================================================================
-- Founder claim (25 Dec 2026). The founder creates the first account like everyone else, names themself
-- "Wisdawn", and receives the permanent ID @wisdawn.founder with the owner console. The database decides:
-- the claim works only after the dashboard opens it (open_founder_claim, which the app can't call), only for
-- 15 minutes, only once, and only while Wisdawn has no owner. Afterwards it is closed for good.
-- ============================================================================================================
create table if not exists public.founder_claim (
  id int primary key default 1 check (id = 1),
  opens_until timestamptz,
  claimed_by uuid references auth.users(id) on delete set null,
  claimed_at timestamptz
);
alter table public.founder_claim enable row level security;
revoke all on public.founder_claim from anon, authenticated;

-- Dashboard only: opens the claim for a few minutes, while Wisdawn has no owner.
create or replace function public.open_founder_claim(minutes int default 15)
returns text language plpgsql volatile security definer set search_path = public as $$
begin
  if exists (select 1 from public.app_owner_accounts) then
    raise exception 'Wisdawn already has an owner; the founder claim is closed.';
  end if;
  insert into public.founder_claim (id, opens_until) values (1, now() + make_interval(mins => greatest(1, least(minutes, 60))))
    on conflict (id) do update set opens_until = excluded.opens_until, claimed_by = null, claimed_at = null;
  return 'Founder claim open for ' || greatest(1, least(minutes, 60)) || ' minutes. Create your account in Wisdawn and name yourself Wisdawn.';
end;
$$;
revoke all on function public.open_founder_claim(int) from public, anon, authenticated;

-- Called by the app at the end of setup when the name is Wisdawn. Gives @wisdawn.founder and the owner role to
-- the signed-in account if the claim is open; otherwise returns nothing and setup carries on with a normal ID.
create or replace function public.claim_founder()
returns text language plpgsql volatile security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  f public.founder_claim%rowtype;
begin
  if me is null then
    return null;
  end if;
  select * into f from public.founder_claim where id = 1 for update;
  if not found or f.opens_until is null or f.opens_until < now() or f.claimed_by is not null
     or exists (select 1 from public.app_owner_accounts) then
    return null;
  end if;
  update public.founder_claim set claimed_by = me, claimed_at = now(), opens_until = null where id = 1;
  perform public.make_owner(me, 'wisdawn.founder');
  return 'wisdawn.founder';
end;
$$;
revoke all on function public.claim_founder() from public, anon;
grant execute on function public.claim_founder() to authenticated;

-- 2026-12-25 21:20: IDs follow the real name (see migrations/20261225090000_id_follows_name.sql)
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

-- 2026-12-25 22:40: owner_person (see migrations/20261225100000_owner_person.sql)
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

-- 2026-12-25 23:00: real weekly league (see migrations/20261225110000_real_league.sql)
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
