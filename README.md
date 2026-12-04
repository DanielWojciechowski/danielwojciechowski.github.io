# soliddev.pl

Oficjalna strona wizytówkowa **SolidDev (Daniel Wojciechowski)** — współpraca B2B w zakresie inżynierii oprogramowania, architektury systemów, chmury Microsoft Azure, przetwarzania danych oraz narzędzi AI.

## Struktura projektu

```text
.
├── index.html                  # Główny dokument HTML5 (domyślna treść PL + SEO + JSON-LD)
├── content/
│   ├── assets/img/             # Logo i ikony SVG (plus fallback PNG)
│   ├── css/styles.css          # Nowoczesny, lekki arkusz stylów (wyłącznie tryb jasny)
│   ├── js/scripts.js           # Vanilla JS (ES module: i18n, navbar, scrollspy, schowek)
│   └── locales/
│       ├── pl.json             # Tłumaczenia PL
│       └── en.json             # Tłumaczenia EN
├── CNAME                       # Konfiguracja domeny własnej dla GitHub Pages (soliddev.pl)
├── robots.txt                  # Reguły indeksowania
├── sitemap.xml                 # Mapa strony
└── AGENTS.md                   # Profil projektu i zasady pracy w repozytorium
```

## Podgląd lokalny

Repozytorium nie wymaga żadnego etapu budowania. Wystarczy dowolny lokalny serwer statyczny (otwieranie `index.html` przez `file://` blokuje `fetch` dla plików tłumaczeń):

```powershell
npx.cmd -y serve -l 8080 .
```

Następnie otwórz w przeglądarce `http://localhost:8080` (lub `http://localhost:8080/?lang=en`).

## Publikacja

Strona jest publikowana automatycznie przez **GitHub Pages** z gałęzi `main` pod adresem [https://soliddev.pl](https://soliddev.pl).
