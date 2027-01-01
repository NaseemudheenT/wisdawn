-- Production reconciliation: restore application table grants and ensure weekly league RPCs exist.
-- RLS remains enabled; table grants do not bypass row-level policies.
grant usage on schema public to anon, authenticated, service_role;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;
revoke insert, update, delete on public.payment_receipts from authenticated;
alter default privileges in schema public grant select, insert, update, delete on tables to authenticated;
alter default privileges in schema public grant usage, select on sequences to authenticated;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;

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

create or replace function public.league_submit(wk date, points int)
returns void language plpgsql volatile security definer set search_path = ''
as $$
begin
  if auth.uid() is null then raise exception 'Sign in first.'; end if;
  if wk < current_date - 8 or wk > current_date + 1 then return; end if;
  insert into public.league_weeks (user_id, week, xp, updated_at)
  values (auth.uid(), wk, least(greatest(coalesce(points, 0), 0), 50000), now())
  on conflict (user_id, week) do update
    set xp = greatest(public.league_weeks.xp, excluded.xp), updated_at = now();
end;
$$;
revoke all on function public.league_submit(date, int) from public, anon;
grant execute on function public.league_submit(date, int) to authenticated;

create or replace function public.league_board(wk date, lim int default 30)
returns table (place int, handle text, first_name text, look jsonb, country text, xp int, me boolean, total int)
language plpgsql stable security definer set search_path = ''
as $$
declare my_band text;
begin
  if auth.uid() is null then return; end if;
  select coalesce(p.age_band, 'adult') into my_band
  from public.profiles p where p.id = auth.uid();
  my_band := coalesce(my_band, 'adult');
  return query
    with ranked as (
      select lw.user_id, lw.xp, p.handle,
        split_part(coalesce(p.display_name, ''), ' ', 1) as first_name,
        p.look, p.country,
        row_number() over (order by lw.xp desc, lw.updated_at asc)::int as place,
        count(*) over ()::int as total
      from public.league_weeks lw
      join public.profiles p on p.id = lw.user_id
      left join public.account_suspensions s
        on s.user_id = lw.user_id and (s.until is null or s.until > now())
      where lw.week = wk and coalesce(p.age_band, 'adult') = my_band
        and s.user_id is null and (lw.xp > 0 or lw.user_id = auth.uid())
    )
    select r.place, r.handle, nullif(r.first_name, ''), r.look, r.country,
      r.xp, r.user_id = auth.uid(), r.total
    from ranked r
    where r.place <= least(greatest(coalesce(lim, 30), 3), 100) or r.user_id = auth.uid()
    order by r.place;
end;
$$;
revoke all on function public.league_board(date, int) from public, anon;
grant execute on function public.league_board(date, int) to authenticated;
notify pgrst, 'reload schema';
