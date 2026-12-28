# Content Sources, Permissions & Provider Corrections

Last updated: 2026-12-28

## Official Project Permission (IslamHouse Written Confirmation — 2026-12-28)
Direct written confirmation was received from **IslamHouse** on **28 December 2026** for `https://github.com/Ahsan3944/prayer-clock-salah-companion`.

- Permitted free of charge, inside application releases, and for offline in-app reading (IndexedDB).
- Required attribution must remain visible, published texts must remain exact, and content must remain free for all users.
- Relevant upstream versions must be checked before each release.
- **No public GitHub raw dataset redistribution**: Raw QuranEnc, HadeethEnc, or IslamHouse CSV/JSON/XML/SQLite datasets and archives must **never** be committed to the public repository, published as release assets, uploaded as public CI artifacts, or mirrored elsewhere.
- **Private correspondence**: Keep private correspondence unpublished.

## Font Licensing
- **KFGQPC Hafs font is NOT bundled or redistributed** in this repository or build output. IslamHouse confirmed it cannot grant redistribution rights for that font.
- The app loads **Amiri** (SIL Open Font License 1.1) and **Plus Jakarta Sans** (SIL Open Font License 1.1) via Google Fonts with system Arabic serif fallbacks (`Traditional Arabic`, `serif`).

## Active Sources
- **Quran Arabic & Translations**: [QuranEnc.com](https://quranenc.com)
  - Enabled editions: `bengali_rwwad` (v1.1.4, default Bengali), `bengali_zakaria` (authorized 2026-12-28 with presentation-layer footnote realignment for 55:41–42), `english_rwwad` (v1.0.22), `english_saheeh` (v1.1.2), `hindi_omari` (v1.1.5), `urdu_junagarhi` (v1.1.3).
  - Arabic script is preserved verbatim as returned by the source provider — no AI rewriting.
  - Note: `bengali_zakaria` is currently not returned in `/api/v1/translations/list` (checked live `2026-12-28`), though Surah/Ayah endpoints respond HTTP 200.
- **Quran Arabic Audio (Streaming On Demand)**: [EveryAyah.com](https://www.everyayah.com/) (5 verified Murattal reciters: Mahmoud Khalil Al-Hussary, Mishary Rashid Alafasy, Mohamed Siddiq Al-Minshawi, Abdul Basit Abdus Samad, Abdur-Rahman As-Sudais) & [MP3Quran.net API v4](https://api.mp3quran.net/v4) (reciter discovery & millisecond Ayah timing metadata). No audio files are bundled or redistributed in the repository.
- **Quran Recorded Translation Audio**: [QuranEnc.com Audio](https://quranenc.com/en/audio) (`english_rwwad` and `french_rashid` verified HTTP 200 combined recitation+translation MP3; Bengali, Hindi, and Urdu editions currently return HTTP 404).
- **Device Read Aloud (Synthetic TTS)**: Browser Web Speech API (`window.speechSynthesis`), explicitly labeled as synthetic speech and strictly excluded from replacing Arabic Quran recitation.
- **Encyclopedia of Prophetic Hadiths**: [HadeethEnc.com](https://hadeethenc.com)
  - Supported languages: Arabic (`ar`), English (`en`), Bengali (`bn`), Hindi (`hi`), Urdu (`ur`).
  - Provider record IDs link strictly to `hadeethenc.com`, never mapped onto Sunnah.com numbering.
- **Sahih al-Bukhari Reader**: [fawazahmed0/hadith-api](https://github.com/fawazahmed0/hadith-api) via jsDelivr CDN.
- **Reference Verification Links**: [Sunnah.com](https://sunnah.com) resolved per actual collection slug (`bukhari`, `muslim`, `tirmidhi`, `abudawud`, `nasai`, `ibnmajah`, etc.).
- **Prayer Times**: Local astronomical calculation engine (`src/services/astronomical-engine.ts`) + optional [AlAdhan.com](https://aladhan.com) API.
- **Islamic Library**: [IslamHouse.com](https://islamhouse.com) external link only (`https://api.islamhouse.com/v1/` returned HTTP 404; `/v3/` returns general lecture audio not mapped 1:1 to HadeethEnc IDs).

## Provider-Confirmed Corrections Registry (`src/services/content/provider-corrections.ts`)
Live upstream checks executed on `2026-12-28` confirmed all three upstream defects remain unfixed:

1. **HadeethEnc ID `65065`** ([Arabic record](https://hadeethenc.com/ar/browse/hadith/65065))
   - Upstream status (`2026-12-28`): Arabic = `ضعيف`, Bengali = `দুর্বল`, English = `Authentic hadith` (incorrect).
   - Handling: Excluded from authentic-only collections, daily recommendations, default lists, and automatic playback queues. Presentation layer enforces `Weak (ضعيف)` and preserves original upstream grade separately. Auto-retires once upstream English matches Arabic.
2. **HadeethEnc ID `10877`** ([Arabic record](https://hadeethenc.com/ar/browse/hadith/10877))
   - Upstream status (`2026-12-28`): Arabic lists both narrations (`حديث أبي ذر ضعيف` — Abu Dawud; `حديث معيقيب صحيح` — Al-Bukhari & Muslim). English and Bengali currently omit the weak Abu Dharr grading.
   - Handling: Never labeled as authentic as a combined record. Excluded from authentic-only collections, daily recommendations, default lists, and automatic playback queues. Presentation layer discloses both separate narration-specific grades/references. Auto-retires once upstream translations include both.
3. **QuranEnc `bengali_zakaria` Surah 55:41–42**
   - Upstream status (`2026-12-28`): Ayah `55:41` (`id: 4942`) has empty footnotes; Ayah `55:42` (`id: 4943`) contains both `[১] سيما` and `[২] نواصي`.
   - Handling: Narrowly scoped presentation-layer realignment shows both confirmed notes verbatim under `55:41` and omits them from `55:42` to avoid duplication. Raw IndexedDB records and Arabic/translated texts remain untouched. Auto-bypasses once upstream resolves the placement; flags for review if upstream structure changes unexpectedly.
