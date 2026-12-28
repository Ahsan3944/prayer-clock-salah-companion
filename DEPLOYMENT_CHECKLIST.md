# Deployment & SEO Readiness Checklist — Prayer Clock – Salah Companion

**Current State:** Workspace verified; **NOT published, NOT deployed, NOT pushed to GitHub.**

## Pre-Publish Automated Checks (Completed)

- [x] `npx vitest run` — **10/10 files, 106/106 tests passed**
- [x] `npx tsc --noEmit` — **0 errors**
- [x] `npm run build` — **succeeded** (`dist/` clean of `@vite/client` and HMR WebSockets)
- [x] Live HTTP smoke checks on `/`, `/en/`, `/bn/about`, `/hi/faq`, `/ar/prayer-times/makkah`, `/en/quran/al-fatihah`, `/robots.txt`, `/sitemap.xml`, `/og-image.jpg`, `/api/health`
- [x] Genuine HTTP `404` confirmed on `/this-route-does-not-exist` and `/en/invalid-page`
- [x] Preview/dev `noindex, nofollow` & `Disallow: /` confirmed
- [x] Production SSR HTML simulation confirmed (`index, follow`, valid JSON-LD, root-absolute assets, prayer times table)
- [x] 44 Duas, 15 Learn lessons, 8 pending items excluded from UI, IslamHouse `2026-12-28` corrections preserved
- [x] Legacy hash URLs (`/#/home`, `/#/quran/1`, `/#/dua/saved`) preserved
- [x] Completely free & ad-free (zero analytics/tracking/ads)

## Owner Actions Required After Publishing (`PENDING OWNER CONFIGURATION`)

- [ ] Publish the updated workspace to `https://prayer-clock-salah-companion.ai.studio/` (or custom domain).
- [ ] Optional: Configure `APP_PUBLIC_ORIGIN`, `VITE_PUBLIC_ORIGIN`, `GOOGLE_SITE_VERIFICATION`, `BING_SITE_VERIFICATION` in production environment (see `SEARCH_CONSOLE_SETUP.md`).
- [ ] Optional: Configure server-side email reporting env vars (`REPORT_EMAIL_PROVIDER`, `REPORT_EMAIL_API_KEY`, `REPORT_FROM_EMAIL`, `REPORT_RECIPIENT_EMAIL`) if desired; mailto/copy fallback remains active when missing.
- [ ] Verify live production URL returns `index, follow` (not `noindex`), valid `/sitemap.xml` (170 URLs), `/robots.txt` (`Allow: /`, `Sitemap:`), and genuine HTTP `404` on unknown paths.
- [ ] Run Google Search Console **Verify** & submit `sitemap.xml`.
- [ ] Run Bing Webmaster Tools **Verify** & submit `sitemap.xml`.
- [ ] Run Google **Rich Results Test** and **PageSpeed Insights / Lighthouse** on the live production URL (blocked inside this container).
- [ ] Visually inspect mobile & desktop layouts including RTL (`ar`, `ur`) and social share previews on WhatsApp/Facebook/X.
- [ ] Review legal pages (`privacy`, `terms`, `content-policy`) before public release.

## Recommended Future Optimization (Non-Blocking)

- [ ] Consider route-level lazy loading / code splitting to reduce `dist/assets/index-*.js` from `427.2 KB` gzipped.
