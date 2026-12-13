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
alter table public.profiles add constraint profiles_handle_shape
  check (handle is null or handle = 'naseemudheen' or handle ~ '^[a-z]{2,12}\.[a-z]{6,24}$');

-- The old "is this ID free?" check is no longer needed: IDs are made by Wisdawn.
drop function if exists public.handle_available(text);
