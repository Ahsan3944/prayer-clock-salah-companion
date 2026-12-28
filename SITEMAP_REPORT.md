# Sitemap & Robots Report — Prayer Clock – Salah Companion

**Generated Date:** 2026-12-28
**Canonical Origin:** `https://prayer-clock-salah-companion.ai.studio`

## 1. Sitemap Inventory

| Group | Slugs | Languages | Total URLs |
| --- | --- | --- | --- |
| Core Application & Trust Pages | 15 | 5 (`en`, `bn`, `hi`, `ur`, `ar`) | 75 |
| Featured Quran Surahs | 12 | 5 (`en`, `bn`, `hi`, `ur`, `ar`) | 60 |
| Verified Preset Cities (Prayer Times) | 7 | 5 (`en`, `bn`, `hi`, `ur`, `ar`) | 35 |
| **Total Indexable URLs** | **34** | **5** | **170** |

- **File Size:** ~144 KB (`144,478` bytes served at `/sitemap.xml`).
- **Static Fallback:** `public/sitemap.xml` (generated directly by `generateSitemapXml()`).
- **Dynamic Route:** Express `/sitemap.xml` uses `resolvePublicOrigin()` (supports `APP_PUBLIC_ORIGIN`).
- **Validation Confirmed:**
  - Valid XML header and `xmlns:xhtml="http://www.w3.org/1999/xhtml"`.
  - Exactly `170` `<url>` entries, zero duplicates.
  - Reciprocal `xhtml:link rel="alternate" hreflang="..."` for all 5 languages + `x-default`.
  - Static `lastmod`: `2026-12-28`.
  - Zero hash (`#`) URLs, zero `localhost`, zero `ais-dev-*`/`ais-pre-*`/`*.run.app` URLs.

## 2. `robots.txt` Behavior

- **Development / Preview Hosts (`localhost`, `127.0.0.1`, `ais-dev-*`, `ais-pre-*`, `*.run.app`, `*.local`):**
  ```
  User-agent: *
  Disallow: /
  ```
  Confirmed live against `http://localhost:3000/robots.txt` (`200`, `text/plain`, `26` bytes).
- **Production Public Host (`public/robots.txt` & dynamic non-preview server response):**
  - `Allow: /`
  - `Disallow: /api/`
  - `Sitemap: https://prayer-clock-salah-companion.ai.studio/sitemap.xml`

## 3. Excluded Paths

- `/api/*` endpoints
- Unknown / invalid routes (return genuine HTTP `404` with `noindex, nofollow`)
- Legacy hash fragments (`/#/home`, `/#/quran/1`, `/#/dua/saved`) — continue to work for users, never listed in `sitemap.xml`
- Pending religious review items (8 items remain excluded from UI and sitemap)
