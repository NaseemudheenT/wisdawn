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
