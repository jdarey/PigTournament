-- PIG TOURNAMENT — tabela na treści strony + logowanie administratora (Supabase)
-- Wklej całość w Supabase: SQL Editor -> New query -> Run. Plik można uruchamiać wielokrotnie.

-- 1. Tabela z treściami strony.
create table if not exists public.site_content (
  id text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.site_content enable row level security;

-- 2. Czytanie: każdy może czytać treści strony.
drop policy if exists "site_content read" on public.site_content;
create policy "site_content read" on public.site_content
  for select to anon, authenticated
  using (true);

-- 3. Lista administratorów. Wiersze dodaje się tylko z SQL Editor lub z dashboardu.
create table if not exists public.admins (
  email text primary key,
  added_at timestamptz not null default now()
);

alter table public.admins enable row level security;

drop policy if exists "admins read" on public.admins;
create policy "admins read" on public.admins
  for select to authenticated
  using (true);

-- 4. Zapis treści: tylko zalogowany administrator z listy powyżej.
drop policy if exists "site_content insert" on public.site_content;
drop policy if exists "site_content update" on public.site_content;
drop policy if exists "site_content write" on public.site_content;

create policy "site_content insert" on public.site_content
  for insert to authenticated
  with check (exists (
    select 1 from public.admins a where a.email = (auth.jwt() ->> 'email')
  ));

create policy "site_content update" on public.site_content
  for update to authenticated
  using (exists (
    select 1 from public.admins a where a.email = (auth.jwt() ->> 'email')
  ))
  with check (exists (
    select 1 from public.admins a where a.email = (auth.jwt() ->> 'email')
  ));

-- 5. Wiersz na treści strony.
insert into public.site_content (id, data)
values ('main', '{}'::jsonb)
on conflict (id) do nothing;

-- 6. Administratorzy. Konto "admin" w panelu to e-mail admin@pigtournament.com.
-- Dopisz własny adres, jeśli chcesz logować się swoim e-mailem.
insert into public.admins (email) values ('admin@pigtournament.com')
on conflict (email) do nothing;
