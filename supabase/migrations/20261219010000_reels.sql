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
