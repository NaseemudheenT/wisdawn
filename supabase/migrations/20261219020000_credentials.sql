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
