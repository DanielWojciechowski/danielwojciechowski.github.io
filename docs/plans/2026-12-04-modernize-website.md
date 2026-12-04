# Plan Implementacji: Modernizacja i aktualizacja strony soliddev.pl

> **Status:** Zrealizowany (Etap 3 zakończony — oczekuje na decyzję użytkownika w STOP GATE #2) — branch `feat/modernize-website`

## 1. Cel i oczekiwany rezultat
Przebudowa statycznej strony wizytówkowej **soliddev.pl** z przestarzałego szablonu Bootstrap 4 / jQuery (2020) na nowoczesną, szybką, dostępną (WCAG AA) i w pełni zoptymalizowaną pod SEO stronę B2B w **czystym HTML5, Modern CSS i minimalnym Vanilla JS** (zero builda, zero zewnętrznych bibliotek runtime, tylko tryb jasny). Strona otrzyma zaktualizowaną treść PL/EN (ponad 12 lat doświadczenia, 4 profesjonalne filary współpracy B2B, aktualny stack bez numerów wersji, 5 branż z FMCG oraz Data Processing & Analytics, link do LinkedIn, informacja o współpracy B2B / zdalnie / worldwide), wektorowe logo SVG oraz lokalny `AGENTS.md` (*Project Profile*).

## 2. Ustalenia organizacyjne
- **Docelowy branch Git:** `feat/modernize-website`
  - *Uwaga CI/CD:* Bezpieczny branch roboczy — brak automatycznego wdrożenia. Push na `main` publikuje stronę bezpośrednio na produkcji (`https://soliddev.pl` via GitHub Pages i plik [CNAME](../../CNAME)), dlatego wszystkie zmiany wykonano i zweryfikowano na branchu `feat/modernize-website`.
- **Wersja SemVer (brak plików wersji w projekcie):** nie dotyczy (statyczna strona HTML/CSS/JS na GitHub Pages).
- **Spójność wizualna UI:** spójny, nowoczesny, wyłącznie jasny motyw inżynierski (`#ffffff` / `#f8fafc`, typografia systemowa bez ciężkich pakietów, ewolucja firmowego akcentu SolidDev na kontrastowy `#c8431b` spełniający WCAG AA ≥ 4.5:1 na jasnym tle, logo SolidDev przerobione na czyste SVG z motywem rombu i terminala `>_`).

## 3. Planowane zmiany w plikach

### Kod, zasoby i SEO
- [index.html](../../index.html) — pełna przebudowa w semantycznym HTML5:
  - usunięcie zduplikowanego `<!DOCTYPE html>`, jQuery 3.5.1, Bootstrap 4.5.0, jQuery Easing 1.4.1 i Font Awesome 5.13.0 (zero zewnętrznych skryptów CDN);
  - pełna, statyczna treść domyślna (PL) osadzona bezpośrednio w HTML (brak pustej strony przed uruchomieniem JS, natychmiastowy LCP i poprawne indeksowanie);
  - kompletne meta tagi SEO: dynamicznie aktualizowane `<title>` i `<meta name="description">`, `<link rel="canonical" href="https://soliddev.pl/">`, tagi Open Graph, Twitter Card oraz dane strukturalne JSON-LD (`Person` + `ProfessionalService` z linkiem do LinkedIn i `contact@soliddev.pl`);
  - nowoczesny zestaw ikon (SVG favicon + PNG fallback);
  - semantyczne landmarki (`<header>`, `<nav>`, `<main>`, `<section id="..." tabindex="-1">`, `<footer>`), link „Przejdź do treści” (skip link), responsywna nawigacja oparta o Popover API (`popover="auto"`, `popovertarget`) z płynnym przejściem na układ inline;
  - sekcje: **Hero**, **O mnie + Skąd nazwa SolidDev?**, **Współpraca B2B (4 filary)**, **Warsztat** (bez numerów wersji), **Doświadczenie branżowe** (5 zawsze widocznych, dostępnych kart), **Kontakt** (`contact@soliddev.pl` z przyciskiem kopiowania + LinkedIn, bez GitHuba, z oznaczeniem `B2B • Zdalnie • Worldwide`).
- [content/css/styles.css](../../content/css/styles.css) — zastąpienie 198 KB Bootstrapa 4.5.0 własnym, lekkim arkuszem Modern CSS (~12–16 KB):
  - zmienne CSS (`:root`), układ CSS Grid / Flexbox, właściwości logiczne, `scroll-behavior: smooth`, `scroll-padding-top`;
  - natywny scrollspy `scroll-target-group: auto` + `:is(:target-current, .target-current)` z podwójnym wskazaniem aktywności (kolor + podkreślenie/pogrubienie, zgodnie z WCAG 1.4.1);
  - natywna responsywna nawigacja z `popover` + bezpieczny fallback `inset-block-start` przed `anchor()`;
  - obsługa `@media (prefers-reduced-motion: reduce)`, wyraźne style `:focus-visible`, wsparcie `forced-colors: active` oraz `.visually-hidden:where(:not(:focus-within, :active))`.
- [content/js/scripts.js](../../content/js/scripts.js) — przepisanie na lekki ES module / Vanilla JS:
  - obsługa przełącznika `PL | EN` (odczyt `?lang=` → `localStorage` → `navigator.languages` → domyślnie `pl`), względne ścieżki `./content/locales/${lang}.json`, aktualizacja `document.documentElement.lang`, `<title>`, `<meta name="description">` oraz `aria-pressed`;
  - usunięcie martwego kodu z tutoriala oraz jQuery;
  - obsługa responsywnej nawigacji (synchronizacja `is-wide` i atrybutu `popover`, automatyczne zamykanie po wyborze linku);
  - lekki fallback `IntersectionObserver` dla scrollspy w przeglądarkach bez `scroll-target-group` oraz synchronizacja `aria-current="true"` przez `scrollend`;
  - obsługa przycisku „Kopiuj e-mail” z komunikatem w regionie `aria-live="polite"`.
- [content/locales/pl.json](../../content/locales/pl.json) oraz [content/locales/en.json](../../content/locales/en.json) — pełna aktualizacja tekstów PL i EN (100% zgodności kluczy, profesjonalny ton B2B, >12 lat doświadczenia, 4 filary, 5 branż, aktualny stack).
- [content/assets/img/logo.svg](../../content/assets/img/logo.svg) oraz [content/assets/img/favicon.svg](../../content/assets/img/favicon.svg) — wektorowe logo SolidDev i ostra ikona karty przeglądarki (z zachowaniem [content/assets/img/favicon.png](../../content/assets/img/favicon.png) jako fallback).
- Usunięcie nieużywanych, ciężkich zdjęć stockowych (~1,7 MB oszczędności): `bg-masthead.jpg`, `portfolio/*`, `tech/*`, `logo.png`.
- [robots.txt](../../robots.txt) oraz [sitemap.xml](../../sitemap.xml) — konfiguracja dla wyszukiwarek wskazująca `https://soliddev.pl/`.

### Dokumentacja i porządki w repozytorium
- [AGENTS.md](../../AGENTS.md) — lokalny *Project Profile*.
- [README.md](../../README.md) — opis repozytorium, struktury plików i uruchamiania podglądu lokalnego.
- [.gitignore](../../.gitignore) — rozszerzenie o `.idea/`, `.vscode/`, `.DS_Store`, `Thumbs.db`, `node_modules/`.
- [docs/plans/2026-12-04-modernize-website.md](./2026-12-04-modernize-website.md) — archiwizacja zatwierdzonego planu.

## 4. Ryzyka i uwagi techniczne
- **Auto-deploy GitHub Pages:** plik [CNAME](../../CNAME) (`soliddev.pl`) pozostaje nietknięty.
- **Kompatybilność przeglądarek:** progresywne ulepszanie z fallbackami zgodnymi z Modern Web Guidance (`IntersectionObserver`, absolutny offset przed `anchor()`, brak zewnętrznych CDN).
- **Spójność kluczy PL/EN:** weryfikacja automatycznym skryptem porównującym zbiór kluczy `data-i18n` w `index.html` z `pl.json` i `en.json`.

## 5. Plan weryfikacji
- Skrypt walidacyjny JSON, 100% zgodności kluczy `data-i18n`, istnienia lokalnych zasobów i braku zewnętrznych skryptów CDN.
- Skan `npx.cmd -y modern-web-guidance@latest legacy-scan . --json` — potwierdzenie `totalFindings: 0`.
- Test lokalnego serwera HTTP (HTTP 200 dla wszystkich stron i zasobów).
