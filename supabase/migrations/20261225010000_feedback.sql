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
