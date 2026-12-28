# API Integration Reference

All external requests use HTTPS and pass through `src/services/api/api-client.ts` (timeouts, `AbortController`, exponential backoff with jitter, `Retry-After` respect, content-type validation).

| Provider | Base URL | Verification (2026-12-28) | Auth Required | Usage |
| --- | --- | --- | --- | --- |
| AlAdhan | `https://api.aladhan.com/v1` | Active | None | Optional online prayer times & GPS timezone lookup (user can disable in Settings) |
| QuranEnc | `https://quranenc.com/api/v1` | HTTP 200 JSON | None | Translations catalog & Surah text/footnotes (`bengali_rwwad`, `bengali_zakaria`*, `english_rwwad`, `english_saheeh`, `hindi_omari`, `urdu_junagarhi`). *`bengali_zakaria` is omitted from `/translations/list` but `/translation/sura/bengali_zakaria/55` and `/aya/` return HTTP 200; Surah 55:41–42 defect still live on `2026-12-28` and handled via `provider-corrections.ts`. |
| QuranEnc Audio | `https://d.quranenc.com/data/audio` | `english_rwwad`: 200 MP3 (74,272 B `001001.mp3`), `french_rashid`: 200 MP3; `bengali_rwwad`, `bengali_zakaria`, `hindi_omari`, `urdu_junagarhi`, `spanish_garcia`: HTTP 404 | None | Allowlisted to verified combined recitation+translation keys (`english_rwwad`, `french_rashid`); independent Arabic recitation remains available for all text languages via EveryAyah |
| EveryAyah (Arabic Recitation) | `https://everyayah.com/data` | All 5 reciters HTTP 200 `audio/mpeg`, `cors=*`, HTTPS (`Husary_128kbps`, `Alafasy_128kbps`, `Minshawy_Murattal_128kbps`, `Abdul_Basit_Murattal_64kbps`, `Abdurrahmaan_As-Sudais_192kbps`) | None | Verse-by-verse Arabic streaming on demand (no audio bundled in repository); active regardless of selected translation text language |
| MP3Quran API v4 | `https://api.mp3quran.net/v4` | HTTP 200 JSON, `cors=*`, HTTPS (`/reciters?q=hussary`, `/recitations/mahmoud-husary/r1/surahs/1/ayah-timings`, `word-timings`) | None | Reciter discovery & millisecond Ayah timing metadata (`fetchMp3QuranAyahTimings`) |
| HadeethEnc | `https://hadeethenc.com/api/v1` | HTTP 200 JSON | None | Languages (`ar`, `en`, `bn`, `hi`, `ur`), categories, paginated lists, single detail & word meanings. IDs `65065` (EN still `Authentic hadith` vs AR `ضعيف`) and `10877` (EN/BN still omit Abu Dharr weak Abu Dawud grade) verified unfixed on `2026-12-28` and enforced via `quarantine-registry.ts` & `provider-corrections.ts`. |
| fawazahmed0/hadith-api | `https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1` | Active CDN | None | Sahih al-Bukhari book caching |
| IslamHouse | `https://api.islamhouse.com/v1` (404) / `v3` (`paV29H2gm56kvLPy`) | `/v1/` returns **HTTP 404 HTML**; `/v3/.../main/audios/bn/bn/1/5/json` returns HTTP 200 JSON (`cors=*`) with general Islamic lectures (not mapped 1:1 to HadeethEnc IDs) | Keyless public v3 segment | **Disabled** in-app library fetch; links to official website. Written permission received `2026-12-28` covers attributed in-app/offline usage with no raw datasets committed to public GitHub. |
| In-App Report API | `POST /api/reports` | Local Express route | Server env vars | Returns `503 { status: 'not_configured' }` until `REPORT_*` env vars are set; UI provides `mailto:ultraopbiz@gmail.com`, Copy Report, and Save Draft fallbacks |

## Repository & Build Compliance
- No raw QuranEnc, HadeethEnc, or IslamHouse datasets are committed to the repository or uploaded as public CI/release artifacts.
- Temporary dataset/cache paths are listed in `.gitignore`.
- Authorized content fetched at runtime is stored locally in the user's browser IndexedDB strictly for offline reading, keeping raw upstream records separate from presentation-layer correction metadata.
