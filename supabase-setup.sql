-- PIG TOURNAMENT — tabela na treści strony (Supabase)
-- Wklej całość w Supabase: SQL Editor -> New query -> Run.

create table if not exists public.site_content (
  id text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.site_content enable row level security;

-- Odczyt: każdy może czytać treści strony.
drop policy if exists "site_content read" on public.site_content;
create policy "site_content read" on public.site_content
  for select to anon, authenticated
  using (true);

-- Zapis: panel nie ma logowania, więc zapis jest otwarty dla klucza anon.
-- Uwaga: kto zna klucz anon, ten może zmienić treści. Aby to zamknąć,
-- dodaj logowanie (Supabase Auth) i zmień te zasady na "to authenticated".
drop policy if exists "site_content insert" on public.site_content;
create policy "site_content insert" on public.site_content
  for insert to anon, authenticated
  with check (true);

drop policy if exists "site_content update" on public.site_content;
create policy "site_content update" on public.site_content
  for update to anon, authenticated
  using (true) with check (true);

-- Wiersz na treści strony. Panel sam go uzupełni przy pierwszym zapisie.
insert into public.site_content (id, data)
values ('main', '{}'::jsonb)
on conflict (id) do nothing;
