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
