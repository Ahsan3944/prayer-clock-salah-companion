# SEO Audit — Prayer Clock – Salah Companion

**Audit Date:** 2026-12-28
**Canonical Target Origin:** `https://prayer-clock-salah-companion.ai.studio`
**Mode:** Pre-publish workspace audit (not deployed/published yet)

## 1. Findings Before SEO Optimization

| Area | Pre-Optimization State | Risk / Impact |
| --- | --- | --- |
| URL Structure | Hash-only SPA routing (`/#/home`, `/#/quran/1`, `/#/dua/saved`) | Search crawlers ignore fragments; individual pages could not be indexed separately. |
| Initial HTML | Empty `<div id="root"></div>` with a single static English `<title>` and `<meta name="description">` | Non-JS and first-pass crawlers saw identical metadata and zero page-specific content across all routes and languages. |
| Multilingual Signals | 5 interface languages (`en`, `bn`, `hi`, `ur`, `ar`) stored in `localStorage` only | No language-specific URLs, no reciprocal `hreflang`, no `x-default`, and no server-side `dir="rtl"` for Arabic/Urdu. |
| Canonical & Robots | Missing `<link rel="canonical">`, missing `robots.txt`, missing preview/dev `noindex` protection | Risk of duplicate indexing across preview/dev hosts (`ais-dev-*`, `*.run.app`) or root aliases. |
| Sitemap | No `sitemap.xml` | Search engines had no machine-readable index of pages, Surahs, or city prayer-time pages. |
| Structured Data | No JSON-LD | Reduced semantic clarity for `WebSite`, `WebApplication`, `AboutPage`, and `BreadcrumbList`. |
| Social Sharing | `og:image` missing; `og:url`, `og:locale`, `og:site_name`, and Twitter title/description/image incomplete | Plain text previews when shared on WhatsApp, X, Telegram, or Facebook. |
| Error Handling | Unknown routes could fall back to SPA shell (soft 404) | Crawlers could misinterpret nonexistent paths as thin duplicate pages. |
| Trust & Help Content | Short placeholder-level About and FAQ entries | Thin informational depth for user trust and long-tail organic questions. |

## 2. Constraints Verified

- Completely free and ad-free; zero analytics/tracking scripts added.
- Existing dark emerald design, bookmarks, settings, audio engine, Quran/Hadith/Dua content (44 Duas, 15 Learn lessons, 8 pending items excluded from UI), and IslamHouse `2026-12-28` corrections preserved.
- Legacy hash routes (`/#/home`, `/#/quran/1`, `/#/dua/saved`) preserved alongside new clean URLs.
- No external publishing, deployment, GitHub push, form submission, email sending, or credential changes performed.

## 3. Resolution Summary

All critical findings above were resolved in the workspace (`IMPLEMENTED AND TESTED`). Search Console verification, Bing Webmaster verification, and live post-publish re-crawl remain `PENDING OWNER CONFIGURATION`. Headless Chromium/Lighthouse audits and real-device screenshot checks remain `BLOCKED` in this container (no browser binary installed).
