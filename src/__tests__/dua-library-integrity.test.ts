import { describe, expect, it } from 'vitest';
import { DUA_CATEGORIES, DUA_CATEGORY_SECTIONS } from '../data/dua-categories';
import { DUA_LIBRARY, getCategoryCountMap, getDuaById } from '../data/dua-library';
import { LEARN_LESSONS } from '../data/learn-lessons';
import { ADHAN_IQAMAH_AUDIO_TRACKS, ADHAN_PHRASES, ADHAN_UI_STRINGS, IQAMAH_PHRASES } from '../data/adhan-iqamah-data';
import { PENDING_REVIEW_MANIFEST } from '../data/pending-review-manifest';
import { VERIFIED_DUAS } from '../data/verified-content';
import { DUA_UI_STRINGS } from '../localization/dua-strings';
import { TRANSLATIONS } from '../localization';
import { EXTRA_TRANSLATIONS } from '../localization/extra-strings';
import { normalizeArabicForSearch, searchDuas, searchLessons } from '../services/content/dua-search';
import { LessonClassification, SupportedLanguage } from '../types';

const LANGS: SupportedLanguage[] = ['en', 'bn', 'hi', 'ur', 'ar'];
const VALID_GRADES = new Set(['Quran', 'Sahih', 'Hasan', 'Muttafaq Alayh']);
const VALID_CLASSIFICATIONS = new Set<LessonClassification>([
  'quranic_supplication',
  'prophetic_supplication',
  'narrated_practice',
  'islamic_etiquette',
  'permissible_expression',
]);

describe('Dua Library Content Integrity & Schema Audit', () => {
  it('has unique IDs across all categories, Duas, Learn lessons, and pending manifest', () => {
    const catIds = DUA_CATEGORIES.map((c) => c.id);
    expect(new Set(catIds).size).toBe(catIds.length);

    const duaIds = DUA_LIBRARY.map((d) => d.id);
    expect(new Set(duaIds).size).toBe(duaIds.length);

    const lessonIds = LEARN_LESSONS.map((l) => l.id);
    expect(new Set(lessonIds).size).toBe(lessonIds.length);

    const pendingIds = PENDING_REVIEW_MANIFEST.map((p) => p.id);
    expect(new Set(pendingIds).size).toBe(pendingIds.length);
  });

  it('preserves all 6 legacy VERIFIED_DUAS IDs for bookmarks & Tasbih compatibility', () => {
    const expectedIds = [
      'dua_tasbih_fatima_subhanallah',
      'dua_tasbih_fatima_alhamdulillah',
      'dua_tasbih_fatima_allahuakbar',
      'dua_morning_subhanallah_bihamdihi_100',
      'dua_sayyidul_istighfar',
      'dua_iftar_sunnah',
    ];
    expect(VERIFIED_DUAS.map((d) => d.id)).toEqual(expectedIds);
    for (const id of expectedIds) {
      expect(getDuaById(id)).toBeDefined();
    }
  });

  it('ensures every Dua has valid Arabic, no replacement Unicode, valid grade, HTTPS URL, and all 5 translations', () => {
    for (const d of DUA_LIBRARY) {
      expect(d.arabicText.trim().length, d.id).toBeGreaterThan(2);
      expect(d.arabicText, d.id).not.toContain('\uFFFD');
      expect(d.reference.trim().length, d.id).toBeGreaterThan(2);
      expect(d.sourceReference.trim().length, d.id).toBeGreaterThan(2);
      expect(VALID_GRADES.has(d.grade), `${d.id} grade ${d.grade}`).toBe(true);
      expect(d.sourceUrl.startsWith('https://'), `${d.id} url ${d.sourceUrl}`).toBe(true);

      // Collection-aware URL check: never link Muslim/Tirmidhi/Abu Dawud/Ibn Majah/Quran to bukhari
      if (/muslim/i.test(d.reference) && !/bukhari/i.test(d.reference)) {
        expect(d.sourceUrl, d.id).toContain('sunnah.com/muslim:');
      }
      if (/tirmidhi/i.test(d.reference)) {
        expect(d.sourceUrl, d.id).toContain('sunnah.com/tirmidhi:');
      }
      if (/abi dawud/i.test(d.reference)) {
        expect(d.sourceUrl, d.id).toContain('sunnah.com/abudawud:');
      }
      if (/ibn majah/i.test(d.reference)) {
        expect(d.sourceUrl, d.id).toContain('sunnah.com/ibnmajah:');
      }
      if (d.grade === 'Quran') {
        expect(d.sourceUrl, d.id).toContain('quran.com/');
      }

      if (d.prescribedCount !== null) {
        expect(Number.isInteger(d.prescribedCount), d.id).toBe(true);
        expect(d.prescribedCount, d.id).toBeGreaterThan(0);
        expect(d.prescribedCount, d.id).toBeLessThanOrEqual(1000);
      }

      for (const lang of LANGS) {
        expect(d.title[lang]?.trim().length, `${d.id} title.${lang}`).toBeGreaterThan(0);
        expect(d.translations[lang]?.trim().length, `${d.id} translations.${lang}`).toBeGreaterThan(0);
        expect(d.meaning[lang]?.trim().length, `${d.id} meaning.${lang}`).toBeGreaterThan(0);
        expect(d.whenToRecite[lang]?.trim().length, `${d.id} whenToRecite.${lang}`).toBeGreaterThan(0);
      }
    }
  });

  it('has zero empty top-level categories and zero duplicate content records', () => {
    const counts = getCategoryCountMap();
    for (const cat of DUA_CATEGORIES) {
      expect(counts[cat.id] || 0, `Category ${cat.id} should not be empty`).toBeGreaterThan(0);
      for (const lang of LANGS) {
        expect(cat.title[lang]?.trim().length, `${cat.id} title.${lang}`).toBeGreaterThan(0);
      }
    }

    const contentKeys = DUA_LIBRARY.map(
      (d) => `${normalizeArabicForSearch(d.arabicText)}::${d.reference.toLowerCase()}`
    );
    expect(new Set(contentKeys).size).toBe(contentKeys.length);
  });

  it('distinguishes Muslim 596a (33+33+34) from Muslim 597a (33+33+33+1) and verifies Muslim 2692 (100x)', () => {
    const akbar34 = getDuaById('dua_tasbih_fatima_allahuakbar');
    const concluding597a = getDuaById('dua_post_salah_concluding_597a');
    const morning100 = getDuaById('dua_morning_subhanallah_bihamdihi_100');

    expect(akbar34?.prescribedCount).toBe(34);
    expect(akbar34?.reference).toBe('Sahih Muslim 596a');
    expect(akbar34?.sourceUrl).toBe('https://sunnah.com/muslim:596a');

    expect(concluding597a?.prescribedCount).toBe(1);
    expect(concluding597a?.reference).toBe('Sahih Muslim 597a');
    expect(concluding597a?.sourceUrl).toBe('https://sunnah.com/muslim:597a');

    expect(morning100?.prescribedCount).toBe(100);
    expect(morning100?.reference).toBe('Sahih Muslim 2692');
    expect(morning100?.sourceUrl).toBe('https://sunnah.com/muslim:2692');
  });

  it('validates Learn lessons A-E classifications and 5-language content', () => {
    for (const lesson of LEARN_LESSONS) {
      expect(VALID_CLASSIFICATIONS.has(lesson.classification), lesson.id).toBe(true);
      expect(lesson.sourceReference.trim().length, lesson.id).toBeGreaterThan(2);
      for (const lang of LANGS) {
        expect(lesson.title[lang]?.trim().length, `${lesson.id} title.${lang}`).toBeGreaterThan(0);
        expect(lesson.situation[lang]?.trim().length, `${lesson.id} situation.${lang}`).toBeGreaterThan(0);
        expect(lesson.guidance[lang]?.trim().length, `${lesson.id} guidance.${lang}`).toBeGreaterThan(0);
      }
    }
  });

  it('supports diacritic-insensitive Arabic and multilingual search without mutating text', () => {
    const original = getDuaById('dua_leaving_home')!.arabicText;
    const stripped = normalizeArabicForSearch('بِسْمِ اللَّهِ تَوَكَّلْتُ');
    expect(stripped).toBe('بسم الله توكلت');
    expect(getDuaById('dua_leaving_home')!.arabicText).toBe(original);

    const arResults = searchDuas(DUA_LIBRARY, { query: 'سبحان الله وبحمده' });
    expect(arResults.some((d) => d.id === 'dua_morning_subhanallah_bihamdihi_100')).toBe(true);

    const bnResults = searchDuas(DUA_LIBRARY, { query: 'বাথরুম' });
    expect(bnResults.some((d) => d.id === 'dua_entering_bathroom')).toBe(true);

    const lessonResults = searchLessons(LEARN_LESSONS, 'sneeze', 'all');
    expect(lessonResults.some((l) => l.id === 'lesson_sneezing_etiquette')).toBe(true);
  });

  it('maintains 100% localization key parity across EN, BN, HI, UR, and AR', () => {
    const enDuaKeys = Object.keys(DUA_UI_STRINGS.en).sort();
    const enMainKeys = Object.keys(TRANSLATIONS.en).sort();
    const enExtraKeys = Object.keys(EXTRA_TRANSLATIONS.en).sort();

    for (const lang of LANGS) {
      expect(Object.keys(DUA_UI_STRINGS[lang]).sort(), `DUA_UI_STRINGS.${lang}`).toEqual(enDuaKeys);
      expect(Object.keys(TRANSLATIONS[lang]).sort(), `TRANSLATIONS.${lang}`).toEqual(enMainKeys);
      expect(Object.keys(EXTRA_TRANSLATIONS[lang]).sort(), `EXTRA_TRANSLATIONS.${lang}`).toEqual(enExtraKeys);
    }
  });

  it('provides localized phonetic pronunciation on the sneeze etiquette lesson in bn, hi, and ur', () => {
    const sneeze = LEARN_LESSONS.find((l) => l.id === 'lesson_sneezing_etiquette');
    expect(sneeze).toBeDefined();
    expect(sneeze?.whatToSayTransliterationByLang?.bn).toContain('আলহামদুলিল্লাহ');
    expect(sneeze?.whatToSayTransliterationByLang?.bn).toContain('ইয়ারহামুকাল্লাহ');
    expect(sneeze?.responseTransliterationByLang?.bn).toContain('ইয়াহদিকুমুল্লাহু');
    expect(sneeze?.whatToSayTransliterationByLang?.hi).toBeTruthy();
    expect(sneeze?.whatToSayTransliterationByLang?.ur).toBeTruthy();
  });

  it('validates Adhan & Iqamah audio tracks (HTTPS archive.org MP3) and 5-language parity', () => {
    expect(ADHAN_IQAMAH_AUDIO_TRACKS.length).toBeGreaterThanOrEqual(4);
    expect(ADHAN_IQAMAH_AUDIO_TRACKS.some((t) => t.type === 'adhan')).toBe(true);
    expect(ADHAN_IQAMAH_AUDIO_TRACKS.some((t) => t.type === 'fajr_adhan')).toBe(true);
    expect(ADHAN_IQAMAH_AUDIO_TRACKS.some((t) => t.type === 'iqamah')).toBe(true);

    for (const track of ADHAN_IQAMAH_AUDIO_TRACKS) {
      expect(track.url).toMatch(/^https:\/\/archive\.org\/download\/.+\.mp3$/);
      for (const lang of LANGS) {
        expect(track.label[lang]?.trim().length, `${track.id} label.${lang}`).toBeGreaterThan(0);
        expect(track.reciter[lang]?.trim().length, `${track.id} reciter.${lang}`).toBeGreaterThan(0);
      }
    }

    for (const phrase of [...ADHAN_PHRASES, ...IQAMAH_PHRASES]) {
      expect(phrase.arabic.trim().length, phrase.id).toBeGreaterThan(2);
      for (const lang of LANGS) {
        expect(phrase.repeatLabel[lang]?.trim().length, `${phrase.id} repeat.${lang}`).toBeGreaterThan(0);
        expect(phrase.pronunciation[lang]?.trim().length, `${phrase.id} pron.${lang}`).toBeGreaterThan(0);
        expect(phrase.meaning[lang]?.trim().length, `${phrase.id} meaning.${lang}`).toBeGreaterThan(0);
      }
    }

    const enAdhanKeys = Object.keys(ADHAN_UI_STRINGS.en).sort();
    for (const lang of LANGS) {
      expect(Object.keys(ADHAN_UI_STRINGS[lang]).sort(), `ADHAN_UI_STRINGS.${lang}`).toEqual(enAdhanKeys);
    }
  });

  it('includes the newly added verified daily/post-Salah Duas and Zamzam lesson', () => {
    const newDuaIds = [
      'dua_wearing_new_garment',
      'dua_drinking_water_etiquette',
      'dua_post_salah_ayatul_kursi',
      'dua_anger_seeking_refuge',
    ];
    for (const id of newDuaIds) {
      expect(getDuaById(id), id).toBeDefined();
    }
    const zamzam = LEARN_LESSONS.find((l) => l.id === 'lesson_zamzam_water_etiquette');
    expect(zamzam).toBeDefined();
    expect(zamzam?.classification).toBe('narrated_practice');
  });

  it('groups all 17 categories into structured sections with zero duplicates and full 5-language labels', () => {
    const allGrouped = DUA_CATEGORY_SECTIONS.flatMap((s) => s.categoryIds);
    expect(new Set(allGrouped).size).toBe(allGrouped.length);
    expect(new Set(allGrouped)).toEqual(new Set(DUA_CATEGORIES.map((c) => c.id)));
    for (const sec of DUA_CATEGORY_SECTIONS) {
      for (const lang of LANGS) {
        expect(sec.title[lang]?.trim().length, `${sec.id} title.${lang}`).toBeGreaterThan(0);
        expect(sec.subtitle[lang]?.trim().length, `${sec.id} subtitle.${lang}`).toBeGreaterThan(0);
      }
    }
  });

  it('supports filtering Duas by verification grade and Lessons by classification', () => {
    const quranDuas = searchDuas(DUA_LIBRARY, { grade: 'Quran' });
    expect(quranDuas.length).toBeGreaterThan(0);
    expect(quranDuas.every((d) => d.grade === 'Quran')).toBe(true);
    expect(quranDuas.some((d) => d.id === 'dua_post_salah_ayatul_kursi')).toBe(true);

    const narratedLessons = searchLessons(LEARN_LESSONS, '', 'all', 'narrated_practice');
    expect(narratedLessons.length).toBeGreaterThan(0);
    expect(narratedLessons.every((l) => l.classification === 'narrated_practice')).toBe(true);
    expect(narratedLessons.some((l) => l.id === 'lesson_zamzam_water_etiquette')).toBe(true);
  });
});
