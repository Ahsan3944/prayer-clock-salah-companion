# Test Report — Prayer Clock – Salah Companion

**Verification Date:** 2026-12-28

## 1. Automated Tests (`npx vitest run`)

**Result:** **12/12 test files passed — 124/124 tests passed** (`5.48s`).

| Test File | Tests | Status |
| --- | --- | --- |
| `src/__tests__/multilingual-consistency.test.ts` | 9 | PASS |
| `src/__tests__/prayer-countdown-regression.test.ts` | 9 | PASS |
| `src/__tests__/seo-readiness.test.ts` | 16 | PASS |
| `src/__tests__/pre-release-audit.test.ts` | 8 | PASS |
| `src/__tests__/dua-library-integrity.test.ts` | 8 | PASS |
| `src/__tests__/hijri-calendar.test.ts` | 6 | PASS |
| `src/__tests__/prayer-engine.test.ts` | 12 | PASS |
| `src/__tests__/recitation-sync-and-audio.test.ts` | 16 | PASS |
| `src/__tests__/reader-audio-navigation.test.ts` | 16 | PASS |
| `src/__tests__/stabilization-fixes.test.ts` | 7 | PASS |
| `src/__tests__/content-integrity.test.ts` | 14 | PASS |
| `src/__tests__/qibla-storage.test.ts` | 3 | PASS |

### SEO Test Coverage (`seo-readiness.test.ts`)
- 5 languages × 34 slugs = **170 unique indexable URLs**
- Origin guard rejecting `localhost`, `127.0.0.1`, `ais-dev-*`, `ais-pre-*`, `*.run.app`, `*.local`
- Unique title & description across all 170 URLs
- Reciprocal `hreflang` across 5 languages + `x-default`
- Valid JSON-LD (`WebSite`, `WebApplication` `$0`, `BreadcrumbList`; zero `aggregateRating`, `reviewCount`, `SearchAction`, `FAQPage`)
- Clean URL parsing (featured Surahs, numeric Surahs, 7 cities, Qibla, Tasbih, Learn, Calendar) + `null` for invalid routes
- Legacy hash routes (`/#/home`, `/#/quran/1`, `/#/dua/saved`, `/#/about`, `/#/faq`) preserved
- Relative `./` asset path rewriting to root-absolute
- SSR RTL Arabic Makkah injection, dev/preview `noindex`, optional verification meta injection, genuine `404` HTML
- `sitemap.xml` (170 URLs), `robots.txt` (dev vs prod), `public/og-image.jpg` (`1376 × 768`)
- About content (18 sections × 5 languages) and FAQ content (35 items × 6 categories × 5 languages)

## 2. Type Check & Build

- `npx tsc --noEmit` (`lint_applet`): **PASS** (exit `0`, zero errors)
- `npm run build` (`compile_applet`): **PASS** (`Build succeeded`)
- Main JS bundle: `1,281,758` bytes raw (`1,251.7 KB`) / `285,370` bytes gzip (`278.7 KB`), 34 JS chunks, zero `@vite/client` / `__vite_ping` in `dist/`

## 3. Live HTTP Smoke Tests (`http://localhost:3000` after `restart_dev_server`)

| Path | HTTP Status | Content-Type | Robots | Notes |
| --- | --- | --- | --- | --- |
| `/` | `200` | `text/html` | `noindex, nofollow` | SSR `<h1>` + JSON-LD |
| `/en/` | `200` | `text/html` | `noindex, nofollow` | SSR `<h1>` + JSON-LD |
| `/bn/about` | `200` | `text/html` | `noindex, nofollow` | Localized Bengali `<h1>`, 23.7 KB SSR HTML |
| `/hi/faq` | `200` | `text/html` | `noindex, nofollow` | Localized Hindi `<h1>`, 29.9 KB SSR HTML |
| `/ar/prayer-times/makkah` | `200` | `text/html` | `noindex, nofollow` | Arabic RTL `<h1>`, Makkah prayer times |
| `/en/quran/al-fatihah` | `200` | `text/html` | `noindex, nofollow` | Surah Al-Fatihah (1) SSR HTML |
| `/robots.txt` | `200` | `text/plain` | — | Dev protection (`Disallow: /`, 26 bytes) |
| `/sitemap.xml` | `200` | `application/xml` | — | 144.5 KB valid XML (170 URLs) |
| `/og-image.jpg` | `200` | `image/jpeg` | — | 550.5 KB social banner |
| `/api/health` | `200` | `application/json` | — | Health endpoint intact |
| `/this-route-does-not-exist` | **`404`** | `text/html` | `noindex, nofollow` | Genuine HTTP 404 |
| `/en/invalid-page` | **`404`** | `text/html` | `noindex, nofollow` | Genuine HTTP 404 |

## 4. Production SSR Simulation (`dist/index.html`, `isPreviewOrDev: false`)

Verified `/bn/prayer-times/kolkata` emits `index, follow`, `<html lang="bn" dir="ltr">`, root-absolute `/assets/...`, localized Kolkata title, calculated prayer times table, and valid JSON-LD (`WebSite`, `WebApplication`, `WebPage`, `BreadcrumbList`).

## 5. Not Run / Blocked

- **Real Browser / Lighthouse / Visual Screenshot Audit:** `BLOCKED` (no headless Chromium / Playwright binary in this container).
- **Live Production Post-Deploy Crawl & Search Console Verification:** `PENDING OWNER CONFIGURATION` (app not yet published).
