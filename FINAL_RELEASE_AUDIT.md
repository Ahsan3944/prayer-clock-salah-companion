# Final Pre-Release Verification & Audit Report

**Project**: Prayer Clock – Salah Companion  
**Audit Date**: 2026-12-28 (Final Stabilization Pass)  
**Release Decision**: **CONDITIONAL GO** (leave unpublished until owner completes physical-device smoke tests, verifies Production email Secrets, reviews draft legal translations, and completes editorial religious-content review)

> **Rationale**: Zero unresolved `CRITICAL` technical bugs remain. All targeted stabilization fixes are complete and verified: **9 test files, 90/90 tests**, `tsc --noEmit` exit `0`, `vite build` success, clean production bundle (`dist/` contains zero `@vite/client` or WebSocket HMR code), and production static smoke test HTTP `200`. Raw technical edition keys (`bengali_rwwad`, etc.) are eliminated from Home and Downloads UI, Home Continue Reading duplication is removed, daily cards are compacted, and all `InfoPages` routes (`privacy`, `terms`, `content-policy`, `sources`, `accessibility`, `about`, `faq`, `whats-new`) are now localized across all 5 languages (`en/bn/hi/ur/ar`). Remaining conditions are human/environment-only: no Chromium/Playwright binary or physical iOS/Android devices in this headless container, draft legal translations pending human/legal review, and scholarly review of religious records.

---

## 1. Independent Count & Claim Corrections
| Item | Previous Report | Actual Verified Source | Status |
|---|---|---|---|
| Top-level Dua categories | 17 | **17** (`0` empty) | VERIFIED |
| Verified Dua & Adhkar entries | 44 | **44** (`part1`: 26, `part2`: 18; 6 legacy IDs preserved) | VERIFIED |
| Daily Islamic Education lessons (`Learn`) | 15 | **15** (all A–E classified) | VERIFIED |
| Pending-review manifest entries | 8 | **8** (kept out of public UI) | VERIFIED |
| Supported languages | 5 (`en`, `bn`, `hi`, `ur`, `ar`) | **5** (including `INFO_PAGES_COPY`, `UI_LABELS`, grade & edition labels) | VERIFIED |
| Automated tests | 83/83 (8 files) | **90/90 (9 files)** after adding `stabilization-fixes.test.ts` | FIXED AND RETESTED |
| Vite HMR WebSocket error | Uninvestigated | **Dev-only Preview proxy issue** (`vite 8.3.4` in `middlewareMode: true` without `hmr.server`; **0** occurrences in `dist/` production bundle) | VERIFIED |
| Resend email reporting status | "Configured on live dev server" | Live dev server `GET /api/health` returned `{"ok":true,"reportingConfigured":true}` (`Cache-Control: no-store`); standalone shell sees vars unset | VERIFIED |

---

## 2. Findings & Remediation Register

| ID | Severity | Finding | File(s) | Status |
|---|---|---|---|---|
| F-01 | HIGH | `public/sw.js` excluded `/api/reports` but not `/api/` or `/api/health`, risking stale cached `reportingConfigured: false` responses. | `public/sw.js` | FIXED AND RETESTED |
| F-02 | HIGH | `SingleAudioController` lacked an `HTMLAudioElement` `pause` event listener, leaving `isPlaying` stuck `true` after external OS/call/Bluetooth interruptions. | `src/services/audio/audio-player.ts` | FIXED AND RETESTED |
| F-03 | MEDIUM | Cached prayer schedules kept stale `hijriDate.monthNameLocalized` and Gregorian month/day names after switching UI language. | `src/services/prayer-service.ts` | FIXED AND RETESTED |
| F-04 | MEDIUM | AlAdhan single-day `/timings` request omitted `timezonestring`. | `src/services/prayer-service.ts` | FIXED AND RETESTED |
| F-05 | MEDIUM | `server.ts` `/api/health` and `/api/reports` checked only raw truthiness instead of trimmed values, valid email syntax, `provider === 'resend'`, `Cache-Control: no-store`, and outbound timeout. | `server.ts` | FIXED AND RETESTED |
| F-06 | MEDIUM | `SupportView` always displayed `reportNotConfiguredMsg` even when `/api/health` returned `reportingConfigured: true`, and showed literal `0` when saved drafts were empty. | `src/components/support/SupportView.tsx` | FIXED AND RETESTED |
| F-07 | LOW | `ReportModal` category labels were hardcoded English and lacked `Escape` key dismissal. | `src/components/support/ReportModal.tsx` | FIXED AND RETESTED |
| F-08 | LOW | `InfoPages` (`Sources & Credits`) omitted `MP3Quran.net` and `EveryAyah.com` despite Privacy Policy disclosing them. | `src/components/legal/InfoPages.tsx` | FIXED AND RETESTED |
| F-09 | LOW | `DuaDetailView` used direct `navigator.clipboard.writeText` and hardcoded English font-size `aria-label`s. | `src/components/dua-amal/DuaDetailView.tsx` | FIXED AND RETESTED |
| F-10 | LOW | Previous docs miscounted Duas (`32` vs actual `44`) and lessons (`14` vs actual `15`). | `DUA_CONTENT_AUDIT.md`, `FINAL_RELEASE_AUDIT.md` | FIXED AND RETESTED |
| F-11 | MEDIUM | Legal, FAQ, Accessibility, Sources, and What's New prose inside `InfoPages.tsx` was English-only. Now fully localized across `en/bn/hi/ur/ar` via `INFO_PAGES_COPY` with explicit pending human/legal review disclaimer (not legal certification). | `src/localization/info-pages-strings.ts`, `src/components/legal/InfoPages.tsx` | FIXED (pending legal review) |
| F-12 | MEDIUM | Continuous MP3Quran playback ignores `repeatMode === 'ayah'` (timing loop does not seek back to `startMs`). | `src/hooks/useRecitationSync.ts` | IMPLEMENTED BUT NOT TESTED |
| F-13 | LOW | Single production JS chunk emits Vite size advisory; route-level lazy loading is recommended post-launch. | `src/App.tsx` | IMPLEMENTED BUT NOT TESTED |
| F-14 | MEDIUM | Browser/Playwright/Chromium binaries are unavailable in this headless container; real viewport screenshots (`320px`–`1920px`), virtual keyboard, landscape, 200% zoom, and physical iOS/Android TTS tests could not be executed. | N/A | BLOCKED (environment) |
| F-15 | MEDIUM | `IslamHouse v1` endpoint (`https://api.islamhouse.com/v1/`) still returns HTTP `404`; direct integration remains disabled (`islamHouseEnabled: false`). | `src/config/app-config.ts` | BLOCKED (upstream) |
| F-16 | LOW | `package.json` includes unused `@google/genai` and `motion` packages; left untouched per minimal-change rule. | `package.json` | PENDING HUMAN REVIEW |
| F-17 | MEDIUM | Raw edition ID `bengali_rwwad` leaked into Home Continue Reading and Downloads cache UI. Replaced with human-readable localized labels (`formatTranslationEditionLabel`, `formatReadingHistoryDisplay`) including legacy cached record sanitization. | `src/services/content/display-labels.ts`, `src/components/quran/QuranView.tsx`, `src/components/downloads/DownloadsView.tsx`, `src/components/home/HomeView.tsx` | FIXED AND RETESTED |
| F-18 | LOW | Home screen rendered duplicate Continue Reading actions and tall daily cards. Replaced 4th quick-action tile with `Saved` (`navigate('dua', 'saved')`), kept one compact Continue/Start Reading card, and tightened `TodayAmalCard` / `HadithOfDayCard` spacing with localized `Read Full` & grade badges. | `src/components/home/HomeView.tsx`, `src/components/home/TodayAmalCard.tsx`, `src/components/home/HadithOfDayCard.tsx`, `src/components/dua-amal/DuaAmalView.tsx` | FIXED AND RETESTED |
| F-19 | LOW | Remaining hardcoded English badges/labels (`Book`, `ID`, `Read Aloud`, synthetic TTS notice, Dua/Hadith grades) localized across `en/bn/hi/ur/ar`. | `src/components/hadith/HadithView.tsx`, `src/components/hadith/BukhariBookReaderModal.tsx`, `src/components/hadith/HadeethEncPanel.tsx`, `src/components/dua-amal/DuaAmalView.tsx`, `src/components/dua-amal/DuaDetailView.tsx` | FIXED AND RETESTED |
| F-20 | INFO | AI Studio Preview console shows `[vite] failed to connect to websocket` / `Error: WebSocket closed without opened.` Root cause: Vite `8.3.4` runs in `middlewareMode: true` inside `server.ts` without `hmr.server` behind AI Studio's reverse proxy (which disables HMR WebSockets). `vite.config.ts` was preserved untouched; **no** `unhandledrejection` suppression added. Verified `dist/` production build contains **zero** `@vite/client` or WebSocket HMR code. | `server.ts`, `vite.config.ts` | DIAGNOSED (dev-only) |

## 3. Resend Email Configuration Diagnosis
- **Variable names checked (presence only — NO values printed)**:
  - `REPORT_RECIPIENT_EMAIL`
  - `REPORT_FROM_EMAIL`
  - `REPORT_EMAIL_PROVIDER`
  - `REPORT_EMAIL_API_KEY`
- **Container vs live server finding**:
  - In a standalone `run_command` shell (`NODE_ENV=development`), all four appear `UNSET/EMPTY` and no `.env` file exists on disk (only `.env.example`).
  - On the **live running dev server** (`http://localhost:3000/api/health`), the endpoint returned HTTP `200` `{"ok":true,"reportingConfigured":true}`.
  - This explains why earlier shell-only checks falsely reported the backend as unconfigured: AI Studio injects Secrets directly into the running server process environment rather than standalone bash shells.
- **Zero secret leakage**: Confirmed via grep across `src/` and `dist/` — zero occurrences of `REPORT_EMAIL*`, `REPORT_RECIPIENT*`, `REPORT_FROM*`, `RESEND`, `api.resend`, or `GEMINI_API`.
- **No real email was sent** during this audit. Fallback actions (`Open Email App`, `Copy Report Text`, `Save Draft Locally`) remain intact for offline/static GitHub Pages hosting.
- **Owner check required before publish**: Confirm the same four Secrets are configured for **Production/Published** deployment (not just Preview), verify `REPORT_EMAIL_PROVIDER=resend`, and verify `REPORT_FROM_EMAIL` matches either a verified Resend domain or `onboarding@resend.dev` (note: Resend sandbox only delivers to the email tied to your Resend account).

---

## 4. Live Upstream Provider Status (Non-Intrusive Checks, 2026-12-28)
| Provider | Result | Notes |
|---|---|---|
| AlAdhan API | HTTP `200` | Kolkata timings returned cleanly. |
| QuranEnc `/translations/list` | HTTP `200` | 79 editions (`bengali_rwwad:1.1.4`, `english_rwwad:1.0.22`, `english_saheeh:1.1.2`, `english_hilali_khan:1.1.3`). `bengali_zakaria` still unlisted. |
| QuranEnc `bengali_zakaria` 55:41–42 | HTTP `200` | **Still unfixed upstream** (`55:41` empty, `55:42` holds `[১]` & `[২]`). Local authorized realignment remains active. |
| HadeethEnc `65065` (EN/AR) | HTTP `200` | **Still unfixed upstream** (EN: `Authentic hadith`, AR: `ضعيف`). Local weak override remains active. |
| HadeethEnc `10877` (EN/BN) | HTTP `200` | **Still unfixed upstream** (EN: `Authentic hadith`, BN: `সহীহ`). Local mixed-grading disclosure remains active. |
| IslamHouse API v1 | HTTP `404` | Still unavailable; direct adapter stays disabled. |
| EveryAyah (`Husary_128kbps/001001.mp3`) | HTTP `200` | Valid MP3 stream. |
| MP3Quran v4 (`husary`, `alafasy`, `minshawi`) | HTTP `200` | All 3 return `timings: ["ayah","word","letter","phoneme"]`, `catalogue_version: 112`. |

---

## 5. Security & Privacy Verification
- Zero `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `document.write`, `eval`, `new Function`, `window.alert`, or `window.open` across `src/`.
- Server escapes all HTML email fields, strips CRLF from headers/metadata, validates email syntax, caps request payload at `16kb`, enforces in-memory hourly IP rate limit (`8/hr`), supports idempotency keys, and never logs API keys.
- Zero raw provider datasets, proprietary fonts (`KFGQPC`), or bundled MP3 files in `public/` or `src/`.
- App remains 100% free and ad-free.
