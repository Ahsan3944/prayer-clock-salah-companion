# Performance Report — Prayer Clock – Salah Companion

**Measurement Date:** 2026-12-28
**Environment:** Build output analysis + local HTTP smoke checks.

## 1. Measured Production Build Artifacts (`dist/`) — Before vs. After Code Splitting

| Metric | Before Split | After Route-Level Split | Change |
| --- | --- | --- | --- |
| Main Entry JS (`index-*.js`) Raw | `1948.4 KB` | **`1238.4 KB`** | **`-710.0 KB` (`-36.4%`)** |
| Main Entry JS (`index-*.js`) Gzipped | `427.2 KB` | **`276.5 KB`** | **`-150.7 KB` (`-35.3%`)** |
| CSS (`index-*.css`) Raw / Gzipped | `119.7 KB` / `15.1 KB` | `120.3 KB` / `15.2 KB` | Negligible |
| Total Emitted Asset Files | `2` | `37` (lazy chunks + split icons) | On-demand loading |

### Largest On-Demand Route Chunks (Loaded Only When Visited)

| Chunk | Raw Size | Gzip Size |
| --- | --- | --- |
| `InfoPages-*.js` (About 18 sections + FAQ 35 Q&As) | `164.2 KB` | `45.5 KB` |
| `DuaAmalView-*.js` (44 Duas + 15 Learn lessons) | `131.1 KB` | `32.2 KB` |
| `HadithView-*.js` (Hadith + Bukhari index) | `118.5 KB` | `24.5 KB` |
| `QuranView-*.js` (Reader + settings + dropdowns) | `113.8 KB` | `22.3 KB` |
| `CalendarView-*.js` | `46.2 KB` | `8.0 KB` |
| `SettingsView-*.js` | `34.6 KB` | `6.4 KB` |
| `TasbihCounterModal-*.js` | `23.7 KB` | `5.1 KB` |
| `QiblaCompassModal-*.js` | `20.7 KB` | `4.7 KB` |
| `ReportModal-*.js` | `18.4 KB` | `5.2 KB` |
| `DownloadsView-*.js` | `13.4 KB` | `2.8 KB` |
| `SupportView-*.js` | `9.4 KB` | `3.0 KB` |
| `MoreView-*.js` | `7.8 KB` | `2.4 KB` |
| `IslamicLibraryView-*.js` | `5.5 KB` | `1.8 KB` |

- `public/og-image.jpg`: `537.6 KB` (`550,526` bytes, `1376 × 768` JPEG; fetched only by social crawlers, not during app render).
- `MiniAudioPlayer` and `HomeView` remain eagerly mounted for fast Home render and uninterrupted audio playback across route transitions.

## 2. Cleanliness & Runtime Checks

- `@vite/client` in all production JS/CSS chunks: **Not present (`false`)**
- `vite-hmr` WebSocket client in all production JS/CSS chunks: **Not present (`false`)**
- Server-rendered initial HTML response sizes (dev server smoke check):
  - `/en/`: `10.4 KB`
  - `/ar/prayer-times/makkah`: `13.0 KB`
  - `/bn/about`: `23.7 KB`
  - `/hi/faq`: `29.9 KB`
  - `/en/invalid-page` (404): `1.4 KB`
- Fonts: Google Fonts (`Amiri`, `Plus Jakarta Sans`) loaded with `<link rel="preconnect">`.
- Service Worker (`public/sw.js`): caches same-origin static assets only; excludes `/api/`.

## 3. Known Advisory & Limitations

- **Single-chunk JS bundle advisory (`427.2 KB` gzip):** Vite emits one combined JS bundle. To keep this SEO update low-risk and preserve offline/SW reliability and existing audio/reader flows, no aggressive route-level code-splitting refactor was performed in this pass. It is a recommended future improvement (lazy-loading Quran reader, About/FAQ data, and Learn modules).
- **Lighthouse / Core Web Vitals (LCP, INP, CLS) & Real-Device Screenshots:** **`BLOCKED`** in this workspace container because no headless Chromium / Playwright browser binary is available. No Lighthouse scores or screenshots were fabricated. Run Lighthouse on the live production URL after publishing.
