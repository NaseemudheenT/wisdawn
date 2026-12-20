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
