# Changelog

## v2.0.0 (2026-12-28)

### Added
- Centralized configuration & feature flags (`src/config/app-config.ts`) and hardened HTTPS `api-client.ts` with timeouts, backoff retries, `Retry-After` handling, and request deduplication.
- Collection-aware Hadith reference resolver (`src/services/content/hadith-references.ts`) and editorial quarantine registry (`src/services/content/quarantine-registry.ts`).
- Full Al-Quran reader (`src/components/quran/QuranView.tsx`) powered by QuranEnc (114 Surahs, 30 Juz, Both/Arabic/Translation/Compare modes, plain-text footnotes, jump-to-ayah, offline save/remove, verified audio gating).
- HadeethEnc Encyclopedia panel inside Hadith view (`categories`, paginated lists, detail view, explanation, benefits, interactive word-meaning chips).
- Mini audio player (`src/components/audio/MiniAudioPlayer.tsx`) with single-active-player controller, speed, repeat, sleep timer, and explicit device-TTS labeling.
- `MoreView`, `DownloadsView`, `IslamicLibraryView`, `ReportModal`, `SupportView`, and `InfoPages` (`privacy`, `terms`, `content-policy`, `sources`, `accessibility`, `about`, `faq`, `whats-new`).
- Express + Vite server entry point (`server.ts`) with hardened `POST /api/reports` (16KB limit, rate limiting, CRLF strip, HTML escaping, idempotency, honest `503 not_configured` when env vars absent).
- Light / Dark / System theme, text scale, Easy Mode, High Contrast, Reduced Motion, Localized Numerals, and Prayer Reminders with deduplication and permission handling.
- Vitest unit test suite (28 tests covering prayer engine, DST, cache isolation, Hijri integer dates, content integrity, quarantine, Qibla `<50m`, scoped localStorage purge).

### Fixed
- Fractional `.5` Julian Day bug in `src/services/hijri-calendar.ts`.
- Ramadan Sehri/Iftar countdowns now use target location wall-clock timezone (`getNowInTimezone`) instead of browser runtime timezone.
- Mixed Bengali glyph `হ` inside Hindi dua string (`src/data/verified-content.ts`).
- Hardcoded `sunnah.com/bukhari:` links across non-Bukhari collections and hardcoded `Vol. 1` inside Bukhari reader.
- Replaced destructive IndexedDB object-store deletion and `localStorage.clear()` with non-destructive v4 schema upgrade and `clearAppOwnedLocalStorage()` (`salah_*` prefix only).
- Added Tailwind v4 `@custom-variant dark` rule for reliable manual Light/Dark toggling.
- Qibla compass now requires explicit user click for orientation sensor permission and handles `<50m` near-Kaaba coordinates safely.
- Removed `aria-live` chatter from ticking clocks/countdowns.
