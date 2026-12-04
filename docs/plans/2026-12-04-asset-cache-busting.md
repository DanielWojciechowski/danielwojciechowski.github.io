# Plan Implementacji: Cache-busting zasobów statycznych soliddev.pl

> **Status:** Zrealizowany (Etap 3 zakończony — oczekuje na decyzję użytkownika w STOP GATE #2) — branch `fix/asset-cache-busting`

## 1. Cel i oczekiwany rezultat
Zabezpieczenie strony **soliddev.pl** przed rozjazdem wersji pomiędzy dokumentem `index.html` (cache Cloudflare `max-age=600`, 10 minut) a zasobami statycznymi CSS, JS, SVG, PNG i JSON cache'owanymi przez Cloudflare przez 4 godziny (`max-age=14400`). Dodanie spójnego parametru cache-busting `?v=20261204` do odwołań w `index.html` oraz automatyczne przekazywanie wersji przez `import.meta.url` do zapytań `fetch` dla `content/locales/*.json` sprawi, że przy kolejnych wdrożeniach wystarczy podbić jeden znacznik wersji w `index.html`.

## 2. Ustalenia organizacyjne
- **Docelowy branch Git:** `fix/asset-cache-busting` (utworzony od commita `f00ceb4` z `feat/modernize-website`)
  - *Uwaga CI/CD:* Bezpieczny branch roboczy — brak automatycznego wdrożenia. ⚠️ Push lub merge na `main` uruchamia automatyczny deploy produkcyjny GitHub Pages na `https://soliddev.pl`.
- **Wersja SemVer:** nie dotyczy (parametr zasobów `?v=20261204` w `index.html`).
- **Spójność wizualna UI:** brak zmian wizualnych.

## 3. Planowane zmiany w plikach
- [index.html](../../index.html) — dodanie `?v=20261204` do 5 lokalnych odwołań zasobów (`favicon.svg`, `favicon.png`, `styles.css`, `logo.svg`, `scripts.js`).
- [content/js/scripts.js](../../content/js/scripts.js) — odczyt `v` z `new URL(import.meta.url).searchParams.get("v")` i dopinanie `?v=<wartość>` przy pobieraniu `./content/locales/${lang}.json`.
- [AGENTS.md](../../AGENTS.md) — dopisanie zasady cache-bustingu dla Cloudflare oraz uwagi o odcinaniu query string w walidacji.
- [docs/plans/2026-12-04-asset-cache-busting.md](./2026-12-04-asset-cache-busting.md) — archiwizacja planu w repozytorium.

## 4. Plan weryfikacji
- Walidacja JSON, kluczy `data-i18n`, obecności `?v=20261204` na 5 lokalnych zasobach oraz `Test-Path` po odcięciu query string.
- Skan `npx.cmd -y modern-web-guidance@latest legacy-scan . --json` (`totalFindings: 0`).
- Test lokalnego serwera HTTP z parametrem `?v=20261204` (HTTP 200).
