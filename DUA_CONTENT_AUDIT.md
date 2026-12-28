# Dua & Daily Islamic Education Content Audit

**Updated**: 2026-12-28 (Independent Pre-Release Reverification)

## Verified Actual Counts
- **Top-level Categories**: **17** (`src/data/dua-categories.ts`) — zero empty categories.
- **Verified Published Duas/Adhkar**: **44** (`src/data/dua-library.ts`: 26 in `dua-library-part1.ts` + 18 in `dua-library-part2.ts`) — all 6 legacy `VERIFIED_DUAS` IDs preserved. *(Note: earlier draft summary misreported 32.)*
- **Daily Islamic Lessons (`Learn` tab)**: **15** (`src/data/learn-lessons.ts`) — all tagged A–E. *(Note: earlier draft summary misreported 14.)*
- **Pending Scholarly Review Manifest**: **8** (`src/data/pending-review-manifest.ts`) — excluded from public UI.
- **Multilingual Coverage**: `44/44` Duas and `15/15` lessons have non-empty, non-English-fallback strings in all 5 languages (`en`, `bn`, `hi`, `ur`, `ar`). `44/44` Duas include transliteration and `prescribedCount`; `4/44` include `sunnahVirtue`.

## Critical Religious Reference Checks
| Entry ID | Reference | Count | Grade | Source URL | Status |
|---|---|---|---|---|---|
| `dua_tasbih_fatima_subhanallah` | Sahih Muslim 596a; Sahih Muslim 597a | 33 | Sahih | `https://sunnah.com/muslim:596a` | VERIFIED |
| `dua_tasbih_fatima_alhamdulillah` | Sahih Muslim 596a; Sahih Muslim 597a | 33 | Sahih | `https://sunnah.com/muslim:596a` | VERIFIED |
| `dua_tasbih_fatima_allahuakbar` | Sahih Muslim 596a | 34 | Sahih | `https://sunnah.com/muslim:596a` | VERIFIED |
| `dua_post_salah_concluding_597a` | Sahih Muslim 597a | 1 | Sahih | `https://sunnah.com/muslim:597a` | VERIFIED |
| `dua_post_salah_istighfar_salam` | Sahih Muslim 591 | 3 | Sahih | `https://sunnah.com/muslim:591` | VERIFIED |
| `dua_morning_subhanallah_bihamdihi_100` | Sahih Muslim 2692 | 100 | Sahih | `https://sunnah.com/muslim:2692` | VERIFIED |
| `dua_sayyidul_istighfar` | Sahih al-Bukhari 6306 | 1 | Sahih | `https://sunnah.com/bukhari:6306` | VERIFIED |
| `dua_repentance_short` | Sahih al-Bukhari 6307 | 70 | Sahih | `https://sunnah.com/bukhari:6307` | VERIFIED |

## Complete Dua Library Summary (44 Entries)
- `part1` (26): `dua_tasbih_fatima_subhanallah`, `dua_tasbih_fatima_alhamdulillah`, `dua_tasbih_fatima_allahuakbar`, `dua_post_salah_concluding_597a`, `dua_post_salah_istighfar_salam`, `dua_morning_subhanallah_bihamdihi_100`, `dua_sayyidul_istighfar`, `dua_morning_bismillah_la_yadurru`, `dua_sleep_bismika_amutu`, `dua_waking_alhamdulillah_ahyanan`, `dua_nightmare_refuge`, `dua_leaving_home`, `dua_entering_home`, `dua_entering_bathroom`, `dua_leaving_bathroom`, `dua_after_wudu`, `dua_before_eating`, `dua_after_eating`, `dua_wearing_clothes`, `dua_travel_journey`, `dua_travel_return`, `dua_entering_mosque`, `dua_leaving_mosque`, `dua_after_adhan`, `dua_visiting_sick_shifa`, `dua_visiting_sick_la_basa`.
- `part2` (18): `dua_anxiety_distress_yunus`, `dua_anxiety_hamm_hazan`, `dua_gratitude_subhanallah_azeem`, `dua_repentance_short`, `dua_for_parents_quran`, `dua_family_spouse_children`, `dua_kaffaratul_majlis`, `dua_knowledge_rabbi_zidni_ilma`, `dua_beneficial_knowledge_provision`, `dua_when_raining`, `dua_iftar_sunnah`, `dua_laylatul_qadr`, `dua_talbiyah_hajj`, `dua_rabbana_atina`, `dua_rabbana_la_tuzigh`, `dua_prophet_musa_sadr`, `dua_visiting_graveyard`, `dua_calamity_inna_lillahi`.

## Learn Lessons Classification Summary (15 Entries)
- `quranic_supplication`: `lesson_parents_kindness`
- `prophetic_supplication`: `lesson_farewell_traveller`
- `narrated_practice`: `lesson_salam_greeting`, `lesson_dua_request_absence`, `lesson_sneezing_etiquette`, `lesson_gratitude_jazakallah`, `lesson_travel_ascending_descending`, `lesson_miswak_hygiene`, `lesson_quran_before_sleep`, `lesson_anger_control`
- `islamic_etiquette`: `lesson_bathroom_wudu_ghusl`, `lesson_neighbours_kindness`, `lesson_hardship_forgiveness`, `lesson_mosque_etiquette`
- `permissible_expression`: `lesson_fi_amanillah` (no fabricated Hadith link)

## IslamHouse `2026-12-28` Upstream Status
- **HadeethEnc `65065`**: Live EN still shows `Authentic hadith`; AR shows `ضعيف`. Presentation-layer weak override active.
- **HadeethEnc `10877`**: Live EN/BN still omit weak Abu Dharr narration grading. Presentation-layer mixed-grading disclosure active.
- **QuranEnc `bengali_zakaria` 55:41–42**: Live `55:41` footnotes still empty and `55:42` still contains `[১]` & `[২]`. Authorized presentation-layer realignment active.

## Pending Human Review
- Native-speaker and qualified scholar review of translations (`bn`, `hi`, `ur`, `ar`, `en`), diacritics, and wording variants.
- Review of the 8 internal manifest items (`src/data/pending-review-manifest.ts`) before adding them to the public library.
