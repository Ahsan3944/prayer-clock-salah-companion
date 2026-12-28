# SEO Implementation — Prayer Clock – Salah Companion

**Date:** 2026-12-28
**Status:** Workspace implementation complete; not published or deployed.

## 1. Architecture Overview

- **Single Source of Truth:** `src/seo/seo-config.ts` defines supported languages (`en`, `bn`, `hi`, `ur`, `ar`), `DEFAULT_PUBLIC_ORIGIN` (`https://prayer-clock-salah-companion.ai.studio`), preview/local hostname guards (`isPreviewOrLocalHostname()`), 15 core routes, 12 featured Surahs, 7 verified preset cities, localized titles/descriptions/H1/leads/breadcrumbs/internal links, and JSON-LD builders.
- **Server-Side HTML Injection:** `src/seo/seo-renderer.ts` injects per-route `<html lang dir>`, `<title>`, `<meta name="description">`, `<meta name="robots">`, `<link rel="canonical">`, reciprocal `hreflang` + `x-default`, OpenGraph/Twitter tags, optional verification meta tags, JSON-LD graph, and semantic visible HTML inside `<div id="root">` (including server-calculated astronomical prayer times for the 7 verified city pages, Surah metadata, 18-section About content, 35-question FAQ content, and crawlable `<a href>` links).
- **Asset Path Rewrite:** Vite retains `base: './'` for GitHub Pages compatibility; `rewriteRelativeAssetsToRoot()` converts `./assets/...`, `./icon.svg`, `./manifest.json`, and `./sw.js` to root-absolute URLs when Express serves nested clean paths (e.g., `/bn/about`, `/en/quran/al-fatihah`).
- **Express Routing (`server.ts`):**
  - Serves `/robots.txt` (`Disallow: /` on dev/preview; `Allow: /` + `Disallow: /api/` + `Sitemap:` on production hosts).
  - Serves `/sitemap.xml` dynamically (plus static fallback copies in `public/robots.txt` and `public/sitemap.xml`).
  - Serves `200` SSR-injected HTML for all valid clean URLs (and `/` root alias).
  - Forces `noindex, nofollow` on dev and preview hosts (`localhost`, `127.0.0.1`, `ais-dev-*`, `ais-pre-*`, `*.run.app`, `*.local`).
  - Returns **genuine HTTP `404`** with `noindex, nofollow` HTML for unknown routes (or JSON `404` for unknown `/api/*` paths).
- **Client Hydration & Compatibility:**
  - `src/hooks/useHashRoute.ts` resolves clean pathnames on initial load and `popstate` while keeping legacy hash routes (`/#/home`, `/#/quran/1`, `/#/dua/saved`) working identically.
  - `src/context/AppContext.tsx` initializes language/city/Qibla state from clean paths and updates `document.title`, description, canonical, OG tags, `html[lang]`, and `html[dir]` dynamically.
  - `src/components/navigation/PublicFooter.tsx` renders crawlable `<a href>` navigation and localized language switcher links.
  - `src/components/settings/SettingsView.tsx` links directly to the expanded About and FAQ pages (no duplicate pages).

## 2. Structured Data (JSON-LD)

- `WebSite` — site name, canonical URL, language.
- `WebApplication` — free (`price: "0"`, `priceCurrency: "USD"`), ad-free web utility classification.
- `AboutPage` / `WebPage` — route-specific canonical page node.
- `BreadcrumbList` — localized hierarchical trail matching page URLs.
- **Excluded intentionally:** zero fabricated `aggregateRating`, zero `reviewCount`, zero `SearchAction`/`potentialAction`, and zero deprecated `FAQPage` rich-result markup.

## 3. Social Preview Asset

- `/public/og-image.jpg` — custom dark emerald/navy/gold crescent-clock banner (**1376 × 768**, ~538 KB), referenced with matching `og:image:width` and `og:image:height` metadata. No unverified religious quotes or garbled text.

## 4. Expanded Trust & Help Pages

- **About (`src/data/about-content.ts`, `src/components/legal/AboutSection.tsx`):** 18 structured sections localized in all 5 languages (`en`, `bn`, `hi`, `ur`, `ar`).
- **FAQ (`src/data/faq-content.ts`, `src/components/legal/FaqSection.tsx`):** 35 categorized questions across 6 categories, searchable, keyboard-accessible accordion (`aria-expanded`, `aria-controls`, `role="region"`), permanent anchor IDs, Expand/Collapse all.

## 5. Static Fallback Files

- `index.html` synced to English homepage metadata, canonical, OG, and Twitter tags.
- `public/robots.txt` and `public/sitemap.xml` generated directly from `generateRobotsTxt()` and `generateSitemapXml()`.
- `.env.example` updated with empty placeholders for `APP_PUBLIC_ORIGIN`, `VITE_PUBLIC_ORIGIN`, `GOOGLE_SITE_VERIFICATION`, and `BING_SITE_VERIFICATION`.
