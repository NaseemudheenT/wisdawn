-- WisTalk online and typing indicators (25 Dec 2026). They use private Realtime channels named talk:<room>;
-- only members of that chat may join, listen or send (checked with in_chat_room). No message content travels here.
do $$
begin
  if exists (select 1 from information_schema.tables where table_schema = 'realtime' and table_name = 'messages')
     and exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'realtime' and p.proname = 'topic') then
    execute 'drop policy if exists "wistalk: members receive" on realtime.messages';
    execute $p$create policy "wistalk: members receive" on realtime.messages for select to authenticated
      using (realtime.topic() like 'talk:%' and public.in_chat_room(substr(realtime.topic(), 6)))$p$;
    execute 'drop policy if exists "wistalk: members send" on realtime.messages';
    execute $p$create policy "wistalk: members send" on realtime.messages for insert to authenticated
      with check (realtime.topic() like 'talk:%' and public.in_chat_room(substr(realtime.topic(), 6)))$p$;
  end if;
end $$;
