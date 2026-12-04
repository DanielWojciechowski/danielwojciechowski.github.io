# Project Profile — soliddev.pl

## 1. Stack i architektura
- **Typ projektu:** statyczna strona wizytówkowa B2B (`https://soliddev.pl`).
- **Technologie:** semantyczny HTML5, Modern CSS (`content/css/styles.css`), minimalny Vanilla JS jako ES module (`content/js/scripts.js`), zasoby wektorowe SVG (`content/assets/img/`).
- **Brak kroku builda i zewnętrznych CDN:** strona działa bezpośrednio z plików statycznych bez bundlerów, jQuery, Bootstrapa ani skryptów firm trzecich.
- **Hosting i domena:** GitHub Pages (`origin`: `danielwojciechowski.github.io`) z domeną niestandardową skonfigurowaną w pliku `CNAME` (`soliddev.pl`). **Nie modyfikuj ani nie usuwaj pliku `CNAME`.**
- **Cache-busting (Cloudflare):** domena `soliddev.pl` działa za Cloudflare (`Cache-Control: max-age=14400` / 4h dla CSS, JS, SVG, PNG vs `max-age=600` / 10 min dla HTML). Przy każdej zmianie `styles.css`, `scripts.js`, `locales/*.json` lub ikon podbij parametr `?v=YYYYMMDD` (lub `?v=YYYYMMDD-N`) we wszystkich lokalnych odwołaniach w `index.html` — `scripts.js` automatycznie przekazuje swój parametr `v` do zapytań `locales/*.json` przez `import.meta.url`. (Opcjonalnie można dodatkowo wywołać *Purge Cache* w Cloudflare.)

## 2. Konwencje UI, treści i i18n
- **Wyłącznie tryb jasny:** strona używa wyłącznie jasnego motywu (`#ffffff` / `#f8fafc`, akcent `#c8431b` o kontraście WCAG AA). Nie dodawaj przełącznika dark/light bez wyraźnej prośby użytkownika.
- **Statyczny HTML + i18n:** domyślny tekst w języku polskim musi być osadzony bezpośrednio w `index.html` (SEO, brak FOUC). Tłumaczenia przechowują pliki `content/locales/pl.json` i `content/locales/en.json`.
- **Symetria tłumaczeń:** każdy atrybut `data-i18n="..."` w `index.html` musi istnieć zarówno w `pl.json`, jak i w `en.json`, a oba pliki JSON muszą mieć identyczny zestaw kluczy.
- **Zasady merytoryczne:** w sekcji technologii nie podawaj numerów wersji (chyba że użytkownik poprosi inaczej); nie dodawaj linków do GitHuba; utrzymuj profesjonalny ton B2B (zdalnie / worldwide).
- **Wzorce webowe:** stosuj nowoczesne, dostępne wzorce HTML/CSS/JS zgodnie ze skillem `modern-web-guidance` (semantyczne landmarki, natywny `popover`, `scroll-target-group` z fallbackiem `IntersectionObserver`, `:focus-visible`, `prefers-reduced-motion`).

## 3. Wersjonowanie (SemVer)
- **Nie dotyczy:** projekt nie śledzi plików wersji SemVer.

## 4. Uruchomienie lokalne i weryfikacja
- **Lokalny serwer podglądu:**
  ```powershell
  npx.cmd -y serve -l 8080 .
  ```
  *(alternatywnie dowolny serwer statyczny, np. `python -m http.server 8080` jeśli Python jest zainstalowany)* — podgląd dostępny pod adresem `http://localhost:8080`.
- **Walidacja spójności JSON, kluczy `data-i18n` i ścieżek zasobów:** uruchomienie skryptu walidacyjnego PowerShell sprawdzającego poprawność `pl.json` i `en.json`, 100% pokrycie kluczy `data-i18n` oraz istnienie lokalnych plików z `href`/`src` (po odcięciu query stringa `?v=...` i sprawdzeniu spójności wersji zasobów w `index.html`).
- **Audyt wzorców webowych:**
  ```powershell
  npx.cmd -y modern-web-guidance@latest legacy-scan . --json
  ```
  Oczekiwany wynik: `totalFindings: 0`.

## 5. Reguły branchy i ostrzeżenie CI/CD
- ⚠️ **AUTO-DEPLOY PRODUKCYJNY Z `main`:** każdy `push` na gałąź `main` automatycznie publikuje zawartość repozytorium na produkcję (`https://soliddev.pl`) przez GitHub Pages.
- **Praca na branchach roboczych:** wszystkie zmiany realizuj na gałęziach `feat/<opis>`, `fix/<opis>`, `docs/<opis>` lub `chore/<opis>` i łącz z `main` dopiero po weryfikacji i wyraźnej akceptacji użytkownika.
