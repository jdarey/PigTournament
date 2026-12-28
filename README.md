# 🐷 PIG TOURNAMENT

Amatorski turniej CS2 dla każdego — strona, grafiki, animacje i materiały na stream.

## Co jest w repozytorium

| Folder | Co zawiera |
|---|---|
| `docs/` | **Strona internetowa** (gotowa pod GitHub Pages) |
| `animacje/` | Animowane GIF-y z grafik PIG (logo, okulary, turniej, reklama) |
| `overlay/` | Sceny do OBS: `studio.html` (studio z czatem) i `index.html` (plansza polaroidowa) |
| `tools/` | Skrypt `animate.ts`, który generuje GIF-y z grafik |
| `teksty-pig-tournament.md` | Gotowe teksty: opis Discorda, regulamin, ogłoszenia, sceny OBS |

## Jak włączyć stronę na GitHub Pages

1. Załóż repozytorium na GitHub (np. `pig-tournament`).
2. W folderze projektu wykonaj:

   ```bash
   git init -b main
   git config user.name "Twoj Nick"
   git config user.email "twoj@email.com"
   git add .
   git commit -m "Pig Tournament: strona, animacje i overlay"
   git remote add origin https://github.com/TWOJ-NICK/pig-tournament.git
   git push -u origin main
   ```

3. W repozytorium wejdź w **Settings → Pages**.
4. Źródło: **Deploy from a branch**, gałąź **main**, folder **/docs** → **Save**.
5. Po chwili strona będzie pod adresem:
   `https://TWOJ-NICK.github.io/pig-tournament/`

## Baza danych (Supabase)

Treści z panelu edycji (`Ctrl+Shift+E` albo adres z `#edit`) zapisują się w przeglądarce. Aby widzieli je wszyscy, podłącz darmowy Supabase:

1. Załóż projekt na [supabase.com](https://supabase.com).
2. W **Settings → API Keys** skopiuj `Project URL` i klucz `anon` (public).
3. Wklej je do `2/supabase-config.js` w pola `url` i `anonKey`.
4. W **Authentication → Users → Add user** załóż konto: e-mail `admin@pigtournament.com`, własne hasło, zaznacz **Auto Confirm User**.
5. Otwórz **SQL Editor**, wklej cały plik `supabase-setup.sql` i kliknij **Run**.
6. Wyłącz publiczną rejestrację: **Authentication → Sign In / Providers → Allow new users to sign up** = off.
7. Otwórz panel, wpisz login `admin` i hasło, sprawdź status „Zapisano w chmurze”.

Krótki login bez `@` zamienia się na e-mail z pola `loginDomain` w `supabase-config.js`.

Zapis w bazie działa tylko dla zalogowanego administratora z tabeli `admins`. Czytanie treści jest publiczne.

Bez tych wartości strona działa jak wcześniej — zapisuje tylko w przeglądarce.

## Synchronizacja z botem Discord

Bot zapisuje drużyny w tabeli `teams`, a składy w tabeli `players`:

- `teams`: `id`, `name`, `tag`, `captain_id`, `status` (`pending` / `approved` / `rejected`), `reject_reason`, `logo_url`, `role_id`, `text_channel_id`, `voice_channel_id`, `created_at`, `updated_at`.
- `players`: `id`, `team_id`, `user_id`, `discord_name`, `is_captain`, `is_sub`, `steam_url`, `faceit_url`, `faceit_matches`, `faceit_level`, `faceit_elo`.

Strona czyta z Supabase tylko zatwierdzone drużyny (`status = 'approved'`) wraz z graczami:

- sekcja **Drużyny** pokazuje kartę z logo (lub monogramem, gdy brak logo), `[TAG] Nazwa`, średnie ELO składu podstawowego, skład z koroną dla kapitana i osobną sekcją rezerwowych, a przy graczu: poziom FACEIT, ELO, liczbę meczów i linki Steam/FACEIT,
- wyszukiwarka filtruje po nazwie drużyny, tagu i nicku gracza, a licznik pokazuje liczbę zapisanych drużyn,
- **Realtime** (`postgres_changes` na `teams` i `players`) odświeża listę na żywo po zmianach z bota,
- strona **Drabinka** wstawia zatwierdzone drużyny w puste miejsca ćwierćfinałów (podgląd, bez zapisu do bazy).

Po zmianach uruchom ponownie `supabase-setup.sql` w SQL Editor. Plik dodaje tabele, polityki (czytanie publiczne, zapis tylko dla administratora) oraz wpis do publikacji Realtime. Bot powinien pisać kluczem `service_role` (po stronie serwera) albo po zalogowaniu kontem administratora. Klucz `service_role` nie może trafić do przeglądarki ani do repozytorium.

## Podgląd lokalny

```bash
"$FREEBUFF_BUN" run serve.ts
# strona:   http://127.0.0.1:4174/
# overlay:  http://127.0.0.1:4173/studio.html
```
