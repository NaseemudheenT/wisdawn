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
