# Five-Language Localization Report

**Updated**: 2026-12-28 (Independent Pre-Release Reverification)

## Automated Key & Content Coverage
| Dictionary / Dataset | Keys / Items | EN | BN | HI | UR | AR | Missing | English Fallback |
|---|---|---|---|---|---|---|---|---|
| `TRANSLATIONS` (`src/localization/index.ts`) | 130 keys | 130 | 130 | 130 | 130 | 130 | 0 | 0 |
| `EXTRA_TRANSLATIONS` (`src/localization/extra-strings.ts`) | 186 keys | 186 | 186 | 186 | 186 | 186 | 0 | 0 |
| `AUDIO_READER_STRINGS` (`src/localization/audio-strings.ts`) | 74 keys | 74 | 74 | 74 | 74 | 74 | 0 | 0 |
| `DUA_UI_STRINGS` (`src/localization/dua-strings.ts`) | 85 keys | 85 | 85 | 85 | 85 | 85 | 0 | 1 (`aladhanSourceLabel` proper noun) |
| `DUA_CATEGORIES` | 17 | 17 | 17 | 17 | 17 | 17 | 0 | 0 |
| `DUA_LIBRARY` (titles, translations, meaning, whenToRecite) | 44 | 44 | 44 | 44 | 44 | 44 | 0 | 0 |
| `LEARN_LESSONS` (title, situation, guidance) | 15 | 15 | 15 | 15 | 15 | 15 | 0 | 0 |

| `INFO_PAGES_COPY` (`src/localization/info-pages-strings.ts`) | 8 pages | All 8 | All 8 | All 8 | All 8 | All 8 | 0 | 0 |
| `UI_LABELS` & `localizeHadithGrade` (`src/services/content/display-labels.ts`) | 13 labels + 7 grades | 100% | 100% | 100% | 100% | 100% | 0 | 0 |

## Fixes Applied in This Stabilization Pass
- `src/localization/info-pages-strings.ts` + `src/components/legal/InfoPages.tsx`: Localized **Privacy Policy, Terms, Content Policy, Sources & Credits, Accessibility, About, FAQ, and What's New** across all 5 languages (`en`, `bn`, `hi`, `ur`, `ar`). Legal pages explicitly display a pending human/legal review disclaimer (no legal certification claimed).
- `src/services/content/display-labels.ts`: Replaced raw translation edition IDs (`bengali_rwwad`, `bengali_zakaria`, etc.) with localized human-readable edition names in `HomeView`, `QuranView`, and `DownloadsView` (including automatic sanitization of legacy cached `reading_history` entries).
- Localized Hadith/Dua grades (`Sahih`, `Hasan`, `Weak`, `Muttafaq Alayh`, `Quran`) across `HadithOfDayCard`, `DuaAmalView`, and `DuaDetailView`.
- Localized `Book`, `ID`, `Read Aloud`, and synthetic voice notices in `HadithView`, `BukhariBookReaderModal`, and `HadeethEncPanel`.

## Earlier Audit Fixes Retained
- `src/services/prayer-service.ts`: `reLocalizeSchedule()` immediately updates cached Hijri/Gregorian month and day names on language switch.
- `src/components/support/ReportModal.tsx`: Localized all 13 report category labels across 5 languages.
- `src/components/support/SupportView.tsx`: Localized configured backend notice and empty drafts state.
- `src/components/dua-amal/DuaDetailView.tsx`: Localized font-size `aria-label` strings.

## Defaults, RTL & Numerals
- First-launch default language: **English (`en`)**; existing `localStorage` user choice preserved.
- RTL layout (`dir="rtl"`) synced dynamically on `document.documentElement` for `ar` and `ur`. Arabic script blocks always enforce `dir="rtl" lang="ar"`.
- Standard `0–9` digits remain the default unless user explicitly enables Localized Numerals in Accessibility Settings.

## Known Honest Limitations (`PENDING HUMAN REVIEW`)
- **Translation-key parity does not equal verified translation accuracy.** Native-speaker editorial review is still required across `bn`, `hi`, `ur`, `ar`, and `en`.
- Legal page translations (`privacy`, `terms`, `content-policy`) are **drafts pending human/legal review** and are not legal certification.
