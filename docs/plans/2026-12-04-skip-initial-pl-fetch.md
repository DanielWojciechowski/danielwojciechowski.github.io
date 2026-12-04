# Plan Implementacji: Pominięcie początkowego pobierania `pl.json` i podbicie wersji cache-busting

**Status:** Zrealizowany i wdrożony (main)  
**Data:** 2026-12-04  
**Repozytorium:** `soliddev` (`https://soliddev.pl`)  
**Gałąź docelowa:** `main`

## 1. Cel i kontekst
Analiza raportu Lighthouse (13.5.0) dla `https://soliddev.pl/` wykazała pojedynczy zbędny łańcuch żądań krytycznych (`network-dependency-tree-insight`): `index.html → scripts.js → content/locales/pl.json`.

Ponieważ polskie treści, atrybuty (`lang="pl"`, `<title>`, `<meta name="description">`, `aria-label="Główna"`, `aria-pressed="true"` przy przycisku `PL`) oraz fallbacki w `initCopyEmail()` są już statycznie osadzone w `index.html`, początkowe wywołanie `setLanguage("pl")` przy starcie strony wykonuje niepotrzebne żądanie sieciowe.

Dodatkowo zgodnie z `AGENTS.md` (Cloudflare cache `max-age=14400` / 4 h dla zasobów statycznych) zmiana `content/js/scripts.js` wymaga podbicia parametru cache-busting w `index.html`, aby po wdrożeniu Cloudflare natychmiast serwował nowy skrypt.

## 2. Synchronizacja gałęzi `main`
1. Przełączenie na gałąź `main` (`git checkout main`).
2. Synchronizacja fast-forward z `origin/main` (`git pull --ff-only origin main`) i weryfikacja obecności `?v=20261204` oraz `ASSET_VERSION`.

## 3. Zmiany w plikach

### 3.1. `content/js/scripts.js`
W handlerze `DOMContentLoaded` wywoływanie `setLanguage(initialLang)` wyłącznie wtedy, gdy wykryty język początkowy różni się od domyślnego `DEFAULT_LANG` (`"pl"`):

```js
  const initialLang = detectInitialLanguage();
  if (initialLang !== DEFAULT_LANG) {
    setLanguage(initialLang);
  }
```

### 3.2. `index.html`
Podbicie parametru cache-busting z `?v=20261204` na `?v=20261204-2` we wszystkich 5 lokalnych odwołaniach do zasobów (zgodnie z regułą z `AGENTS.md`):
- `content/assets/img/favicon.svg?v=20261204-2`
- `content/assets/img/favicon.png?v=20261204-2`
- `content/css/styles.css?v=20261204-2`
- `content/assets/img/logo.svg?v=20261204-2`
- `content/js/scripts.js?v=20261204-2`

### 3.3. Pliki nienaruszane
- `CNAME` (`soliddev.pl`) — bez zmian.
- `content/css/styles.css`, `content/locales/pl.json`, `content/locales/en.json` — bez zmian.

## 4. Plan weryfikacji
1. Walidacja PowerShell: JSON, 100% symetria kluczy `pl.json` ↔ `en.json` ↔ `data-i18n` w `index.html`, 5 wystąpień `?v=20261204-2"`, istnienie plików na dysku, poprawność `CNAME`, brak zewnętrznych CDN, sprawdzenie warunku `if (initialLang !== DEFAULT_LANG)` oraz `ASSET_VERSION` w `content/js/scripts.js`.
2. Audyt `modern-web-guidance@latest legacy-scan . --json` (`totalFindings: 0`).
3. Lokalny test HTTP (Node): `200 OK` dla `/` i wszystkich zasobów z `?v=20261204-2` (w tym `pl.json` i `en.json`).
4. Sprawdzenie `git status --short` i `git diff --stat`.
