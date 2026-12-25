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

## Podgląd lokalny

```bash
"$FREEBUFF_BUN" run serve.ts
# strona:   http://127.0.0.1:4174/
# overlay:  http://127.0.0.1:4173/studio.html
```
