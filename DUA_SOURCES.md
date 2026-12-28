# DUA_SOURCES — Prayer Clock – Salah Companion

Updated: 2026-12-28

All published Duas, Adhkar, and Learn lessons cite canonical primary collections with collection-aware HTTPS links verified in `src/__tests__/dua-library-integrity.test.ts`:

- **Al-Quran (`https://quran.com/<sura>/<aya>`)**: Surah Al-Baqarah 2:201, Ali 'Imran 3:8, Al-Isra 17:23–24, Taha 20:25–28 & 20:114, Al-Anbiya 21:87, Al-Furqan 25:74, Az-Zukhruf 43:13–14, Ash-Sharh 94:5–6.
- **Sahih al-Bukhari (`https://sunnah.com/bukhari:<num>`)**: 142, 444, 614, 1032, 1549, 2993, 5009, 5017, 5376, 5656, 5743, 6018, 6115, 6224, 6306, 6307, 6324, 6369, 6389, 6682, 887.
- **Sahih Muslim (`https://sunnah.com/muslim:<num>`)**: 54, 234a, 375, 591, 596a, 597a, 713a, 918a, 975, 1184a, 1342, 2018, 2191, 2692, 2694, 2733.
- **Sunan Abi Dawud (`https://sunnah.com/abudawud:<num>`)**: 30, 2357, 2600, 3767, 4023, 4782, 4858, 5088, 5095.
- **Jami' at-Tirmidhi (`https://sunnah.com/tirmidhi:<num>`)**: 2035, 3505, 3513, 3528.
- **Sunan Ibn Majah (`https://sunnah.com/ibnmajah:<num>`)**: 925.

## Audio Provenance
- **Arabic Dua recordings**: Not yet bundled (`noAudioRecordingYet`).
- **Translation Read Aloud**: Browser `SpeechSynthesis` (`Device Voice`), explicitly labeled as synthetic device speech rather than human recitation, routed through the single global `audioPlayer` controller (`src/services/audio/audio-player.ts`) to prevent overlapping playback with Quran or Hadith audio.

## Translations & Diacritics
- Display Arabic retains diacritics (`tashkeel`) verbatim.
- Diacritic stripping (`normalizeArabicForSearch`) runs strictly on search matching inside `src/services/content/dua-search.ts` and never modifies displayed religious text.
- Editorial translations across EN, BN, HI, UR, and AR are tagged `translationVersion: '2026.12'`. Qualified scholarly review is recommended prior to public launch.
