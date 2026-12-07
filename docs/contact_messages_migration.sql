-- Stores public contact form submissions and limits message reading to administrators.
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 120),
  email text not null check (char_length(btrim(email)) between 3 and 320),
  message text not null check (char_length(btrim(message)) between 1 and 5000),
  created_at timestamp with time zone not null default now()
);

create index if not exists idx_contact_messages_created_at
  on public.contact_messages(created_at desc);

alter table public.contact_messages enable row level security;

drop policy if exists "Cualquiera puede enviar mensajes de contacto" on public.contact_messages;
drop policy if exists "Solo administradores pueden ver mensajes de contacto" on public.contact_messages;

create policy "Cualquiera puede enviar mensajes de contacto"
  on public.contact_messages for insert
  to anon, authenticated
  with check (
    char_length(btrim(name)) between 1 and 120
    and char_length(btrim(email)) between 3 and 320
    and char_length(btrim(message)) between 1 and 5000
  );

create policy "Solo administradores pueden ver mensajes de contacto"
  on public.contact_messages for select
  to authenticated
  using (public.is_admin());

revoke all on table public.contact_messages from anon, authenticated;
grant insert on table public.contact_messages to anon, authenticated;
grant select on table public.contact_messages to authenticated;

notify pgrst, 'reload schema';
