-- Wisdawn IDs follow the person's real name.
-- An account that was given an ID from the placeholder name "Learner" (before its real name was saved) gets a
-- new ID made from its real name the next time Wisdawn asks, and its profile name is filled in. Every other ID
-- stays exactly as it is: IDs are still made only by Wisdawn and never typed.
create or replace function public.assign_wisdawn_id(display text, wanted text default null)
returns text language plpgsql volatile security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  current_id text;
  w text := lower(trim(leading '@' from coalesce(wanted, '')));
  clean text := nullif(trim(coalesce(display, '')), '');
  real_name boolean := clean is not null and lower(clean) <> 'learner';
  want_part text := public.wisdawn_id_name(coalesce(clean, ''));
  placeholder boolean;
begin
  if me is null then
    raise exception 'Sign in first.';
  end if;
  perform set_config('wisdawn.assigning', '1', true);
  insert into public.profiles (id, display_name) values (me, left(clean, 60))
    on conflict (id) do update set display_name = case
      when real_name and (public.profiles.display_name is null or lower(public.profiles.display_name) = 'learner') then left(clean, 60)
      else public.profiles.display_name end;
  select handle into current_id from public.profiles where id = me;
  -- An ID made from the placeholder, while a real name is now known, is replaced.
  placeholder := real_name and want_part <> 'learner';
  if current_id is not null and current_id ~ '^[a-z]{2,12}\.[a-z]{6,24}$'
     and not (placeholder and split_part(current_id, '.', 1) = 'learner') then
    return current_id;
  end if;
  -- Keep the ID this device already shows, when it is well formed, free, not reserved and not a placeholder.
  if w ~ '^[a-z]{2,12}\.[a-z]{6,24}$'
     and not (placeholder and split_part(w, '.', 1) = 'learner')
     and not exists (select 1 from public.profiles where handle = w and id <> me)
     and not exists (select 1 from public.reserved_handles where handle = w) then
    begin
      update public.profiles set handle = w, updated_at = now() where id = me;
      return w;
    exception when unique_violation then
      null;
    end;
  end if;
  loop
    current_id := public.wisdawn_new_id(coalesce(clean, ''));
    exit when not exists (select 1 from public.reserved_handles where handle = current_id);
  end loop;
  update public.profiles set handle = current_id, updated_at = now() where id = me;
  return current_id;
end;
$$;
revoke all on function public.assign_wisdawn_id(text, text) from public, anon;
grant execute on function public.assign_wisdawn_id(text, text) to authenticated;
notify pgrst, 'reload schema';
