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

-- Open the claim now (15 minutes). Then create your account in Wisdawn and name yourself Wisdawn.
select public.open_founder_claim();
