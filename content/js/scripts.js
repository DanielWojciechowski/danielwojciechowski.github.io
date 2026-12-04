const SUPPORTED_LANGS = ["pl", "en"];
const DEFAULT_LANG = "pl";
const STORAGE_KEY = "soliddev-lang";
const EMAIL_ADDRESS = "contact@soliddev.pl";
const ASSET_VERSION = new URL(import.meta.url).searchParams.get("v");

const localeCache = new Map();
let currentLang = DEFAULT_LANG;
let currentTranslations = {};

function detectInitialLanguage() {
  const urlLang = new URLSearchParams(window.location.search).get("lang");
  if (SUPPORTED_LANGS.includes(urlLang)) {
    return urlLang;
  }

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (SUPPORTED_LANGS.includes(saved)) {
      return saved;
    }
  } catch {
    // Ignore storage access restrictions
  }

  const browserLangs = (navigator.languages || [navigator.language || ""])
    .map((lang) => lang.toLowerCase().split("-")[0]);

  return browserLangs.find((lang) => SUPPORTED_LANGS.includes(lang)) || DEFAULT_LANG;
}

async function fetchTranslations(lang) {
  if (localeCache.has(lang)) {
    return localeCache.get(lang);
  }

  const versionSuffix = ASSET_VERSION ? `?v=${encodeURIComponent(ASSET_VERSION)}` : "";
  const response = await fetch(`./content/locales/${lang}.json${versionSuffix}`);
  if (!response.ok) {
    throw new Error(`Failed to load locale ${lang}: ${response.status}`);
  }
  const data = await response.json();
  localeCache.set(lang, data);
  return data;
}

function updateMetaTags(dict) {
  if (dict["meta.title"]) {
    document.title = dict["meta.title"];
  }
  const descMeta = document.querySelector('meta[name="description"]');
  if (descMeta && dict["meta.description"]) {
    descMeta.setAttribute("content", dict["meta.description"]);
  }
  const nav = document.querySelector(".site-nav");
  if (nav && dict["nav.ariaLabel"]) {
    nav.setAttribute("aria-label", dict["nav.ariaLabel"]);
  }
}

function applyTranslations(lang, dict) {
  currentLang = lang;
  currentTranslations = dict;
  document.documentElement.lang = lang;

  updateMetaTags(dict);

  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const key = element.getAttribute("data-i18n");
    if (key && Object.hasOwn(dict, key)) {
      element.textContent = dict[key];
    }
  });

  document.querySelectorAll("[data-lang-btn]").forEach((button) => {
    const isActive = button.getAttribute("data-lang-btn") === lang;
    button.setAttribute("aria-pressed", String(isActive));
  });
}

async function setLanguage(lang, { persist = false } = {}) {
  if (!SUPPORTED_LANGS.includes(lang)) {
    return;
  }

  if (persist) {
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Ignore storage restrictions
    }
    const url = new URL(window.location.href);
    if (url.searchParams.has("lang")) {
      url.searchParams.set("lang", lang);
      window.history.replaceState(null, "", url);
    }
  }

  try {
    const dict = await fetchTranslations(lang);
    applyTranslations(lang, dict);
    scheduleNavMeasurement(true);
  } catch (error) {
    console.error(error);
  }
}

function initLanguageSwitcher() {
  document.querySelectorAll("[data-lang-btn]").forEach((button) => {
    button.addEventListener("click", () => {
      const targetLang = button.getAttribute("data-lang-btn");
      if (targetLang && targetLang !== currentLang) {
        setLanguage(targetLang, { persist: true });
      }
    });
  });
}

/* Responsive site navigation (Modern Web Guidance navbar pattern) */
const header = document.getElementById("site-header");
const headerInner = header?.querySelector(".header-inner");
const menuButton = document.getElementById("menu-button");
const siteMenu = document.getElementById("site-menu");
const supportsPopover = Object.hasOwn(HTMLElement.prototype, "popover");

let lastHeaderWidth = 0;
let measureRaf = 0;

function isMenuOpen() {
  if (!siteMenu) return false;
  return supportsPopover ? siteMenu.matches(":popover-open") : siteMenu.classList.contains("is-open");
}

function closeMobileMenu() {
  if (!siteMenu || header?.classList.contains("is-wide")) {
    return;
  }
  if (supportsPopover && siteMenu.matches(":popover-open")) {
    siteMenu.hidePopover();
  } else {
    siteMenu.classList.remove("is-open");
    menuButton?.setAttribute("aria-expanded", "false");
  }
}

function measureNavLayout(force = false) {
  if (!header || !headerInner || !siteMenu || !menuButton) {
    return;
  }

  const currentWidth = header.clientWidth;
  const wasWide = header.classList.contains("is-wide");
  if (!force && !wasWide && currentWidth <= lastHeaderWidth) {
    return;
  }
  lastHeaderWidth = currentWidth;

  const wasOpen = isMenuOpen();
  header.classList.add("is-measuring", "is-wide");
  const fitsInline = headerInner.scrollWidth <= headerInner.clientWidth;
  header.classList.toggle("is-wide", fitsInline);

  if (fitsInline) {
    siteMenu.removeAttribute("popover");
    siteMenu.classList.remove("is-open");
    menuButton.setAttribute("aria-expanded", "false");
  } else {
    if (supportsPopover) {
      siteMenu.setAttribute("popover", "auto");
      if (wasOpen && !siteMenu.matches(":popover-open")) {
        siteMenu.showPopover();
      }
    } else {
      siteMenu.classList.toggle("is-open", wasOpen);
    }
    menuButton.setAttribute("aria-expanded", String(isMenuOpen()));
  }

  cancelAnimationFrame(measureRaf);
  measureRaf = requestAnimationFrame(() => {
    header.classList.remove("is-measuring");
  });
}

function scheduleNavMeasurement(force = false) {
  requestAnimationFrame(() => measureNavLayout(force));
}

function initResponsiveNav() {
  if (!header || !siteMenu || !menuButton) {
    return;
  }

  if (supportsPopover) {
    siteMenu.addEventListener("toggle", (event) => {
      menuButton.setAttribute("aria-expanded", String(event.newState === "open"));
    });
  } else {
    siteMenu.removeAttribute("popover");
    menuButton.addEventListener("click", () => {
      const nextOpen = !siteMenu.classList.contains("is-open");
      siteMenu.classList.toggle("is-open", nextOpen);
      menuButton.setAttribute("aria-expanded", String(nextOpen));
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && isMenuOpen()) {
        closeMobileMenu();
        menuButton.focus();
      }
    });
    document.addEventListener("click", (event) => {
      if (isMenuOpen() && !siteMenu.contains(event.target) && !menuButton.contains(event.target)) {
        closeMobileMenu();
      }
    });
  }

  siteMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => closeMobileMenu());
  });

  if (typeof ResizeObserver === "function") {
    const resizeObserver = new ResizeObserver(() => measureNavLayout(false));
    resizeObserver.observe(header);
    resizeObserver.observe(siteMenu);
  } else {
    window.addEventListener("resize", () => scheduleNavMeasurement(false));
  }

  measureNavLayout(true);
}

/* Scrollspy (Modern Web Guidance scrollspy pattern) */
function initScrollspy() {
  const navLinks = Array.from(document.querySelectorAll(".site-menu a[href^='#']"));
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  if (!navLinks.length || !sections.length) {
    return;
  }

  if (CSS.supports("scroll-target-group: auto")) {
    const syncAriaCurrent = () => {
      const activeLink = document.querySelector(".site-menu a:target-current");
      navLinks.forEach((link) => {
        link.setAttribute("aria-current", link === activeLink ? "true" : "false");
      });
    };
    syncAriaCurrent();
    document.addEventListener("scrollend", syncAriaCurrent);
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.getAttribute("id");
        navLinks.forEach((link) => {
          const isActive = link.getAttribute("href") === `#${id}`;
          link.classList.toggle("target-current", isActive);
          link.setAttribute("aria-current", String(isActive));
        });
      });
    },
    { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
  );

  sections.forEach((section) => observer.observe(section));
}

/* Copy email action */
function initCopyEmail() {
  const copyBtn = document.getElementById("copy-email-btn");
  const copyLabel = document.getElementById("copy-email-label");
  const copyStatus = document.getElementById("copy-status");
  if (!copyBtn || !copyLabel || !copyStatus) {
    return;
  }

  let resetTimer = 0;

  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(EMAIL_ADDRESS);
    } catch {
      // Clipboard API may be unavailable on non-HTTPS origins
    }

    const copiedText = currentTranslations["contact.copied"] || (currentLang === "en" ? "Copied!" : "Skopiowano!");
    copyLabel.textContent = copiedText;
    copyStatus.textContent = `${EMAIL_ADDRESS} — ${copiedText}`;

    clearTimeout(resetTimer);
    resetTimer = window.setTimeout(() => {
      copyLabel.textContent = currentTranslations["contact.copy"] || (currentLang === "en" ? "Copy email" : "Kopiuj e-mail");
    }, 2000);
  });
}

/* Bootstrap app */
document.addEventListener("DOMContentLoaded", () => {
  initLanguageSwitcher();
  initResponsiveNav();
  initScrollspy();
  initCopyEmail();

  const initialLang = detectInitialLanguage();
  if (initialLang !== DEFAULT_LANG) {
    setLanguage(initialLang);
  }
});
