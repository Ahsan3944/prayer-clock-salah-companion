# Privacy & Data Flow Audit

**Updated**: 2026-12-28 (Independent Pre-Release Reverification)

## Local-Only Storage
- **No account or sign-in required.** All user preferences, bookmarks, reading history, Tasbih sessions, offline packs, and report drafts stay strictly on the user's device:
  - `localStorage` (prefix `salah_`)
  - IndexedDB (`salah_companion_db`, schema v4, non-destructive upgrades)

## Outbound External Requests
| Destination | Trigger | Data Sent | Opt-Out / Control |
|---|---|---|---|
| `api.aladhan.com` | Only when Online Prayer Calculation is enabled | Date, lat/lon, method, Asr school, `timezonestring` | Toggle off in Settings for offline astronomical engine |
| `quranenc.com` / `d.quranenc.com` | Opening/downloading a Surah or playing allowlisted translation audio (`english_rwwad`, `french_rashid`) | Surah number & translation key | Works offline once saved |
| `api.mp3quran.net` / `server*.mp3quran.net` | Pressing Play on synced Arabic recitation | Recitation code & Surah number | On-demand only; no bundled MP3s |
| `everyayah.com` | Pressing Play on per-Ayah Arabic recitation | Reciter folder, Surah, Ayah | On-demand only; no bundled MP3s |
| `hadeethenc.com` | Opening Encyclopedia tab in Hadith | Language & category/ID | Cached locally |
| `cdn.jsdelivr.net` | Opening/caching Sahih al-Bukhari books | Book number & edition | Cached locally |
| Browser `SpeechSynthesis` | Pressing Listen on translation (`Device Voice`) | Text sent to local OS/browser speech engine | Only on explicit user tap |
| `/api/health` | Opening Support view | None (`GET`, `Cache-Control: no-store`) | Never cached by Service Worker |
| `/api/reports` | Clicking Submit Report | Category, subject, description, optional reply email, non-GPS context metadata | Falls back to `mailto:` / Copy / Local Draft |

## Hardening Verified in This Audit
- `public/sw.js` excludes all `/api/` paths (including `/api/health` and `/api/reports`) and coordinate-bearing `api.aladhan.com` requests from caching.
- `server.ts` strips CRLF, HTML-escapes report emails, enforces `16kb` JSON limit, `8/hr` IP rate limit, idempotency deduplication, `AbortSignal.timeout(10000)` on Resend calls, trimmed email/provider validation, and `Cache-Control: no-store` on `/api/health`.
- Zero secrets found in `src/` or `dist/`. App remains **100% free and ad-free** with zero analytics/trackers.
- `InfoPages.tsx` (`Sources & Credits`) now matches `Privacy Policy` by listing both `MP3Quran.net` and `EveryAyah.com`.
