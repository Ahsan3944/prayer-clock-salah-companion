import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  EDUCATION_CATEGORIES,
  EDUCATION_ITEMS,
  getEducationInventorySummary,
  resolveEducationItemTitle,
} from '../data/education-hierarchy';
import { EDUCATION_UI_STRINGS } from '../localization/education-strings';
import { DUA_LIBRARY } from '../data/dua-library';
import { LEARN_LESSONS } from '../data/learn-lessons';
import { ADHAN_IQAMAH_AUDIO_TRACKS } from '../data/adhan-iqamah-data';
import { SupportedLanguage } from '../types';

const LANGS: SupportedLanguage[] = ['en', 'bn', 'hi', 'ur', 'ar'];

function readProjectFile(rel: string): string {
  return fs.readFileSync(path.resolve(process.cwd(), rel), 'utf8');
}

describe('Education Hierarchy (Phase 1 IDs preserved inside approved Phase 2 structure)', () => {
  it('defines the approved 11 top-level categories in exact order and required subcategories with 5-language labels', () => {
    expect(EDUCATION_CATEGORIES.map((c) => c.id)).toEqual([
      'kalima',
      'purification_modesty',
      'worship',
      'adhan_iqamah',
      'salah_recitations',
      'munajat',
      'everyday_etiquette',
      'fasting_hijri',
      'qurbani',
      'rights_responsibilities',
      'janaza_burial',
    ]);

    const subcatIds = EDUCATION_CATEGORIES.flatMap((c) => c.subcategories.map((s) => s.id));
    expect(new Set(subcatIds).size).toBe(subcatIds.length);

    expect(subcatIds).toEqual(
      expect.arrayContaining([
        'six_kalimas',
        'impurity_cleanliness',
        'wudu',
        'tayammum',
        'ghusl',
        'masah',
        'modesty_purdah',
        'salah_learning',
        'adhan_mosque_post_salah',
        'adhan_iqamah_learning',
        'salah_sequence_recitations',
        'key_prayer_verses',
        'all_114_surahs',
        'munajat_guide',
        'home_mirror',
        'meals_drink',
        'clothing',
        'sleep_waking',
        'daily_worship',
        'greetings_replies',
        'travel',
        'family_relatives',
        'kindness_conduct',
        'fasting_and_months',
        'qurbani_rulings',
        'huquq_al_ibad',
        'janaza_guide',
      ])
    );

    for (const cat of EDUCATION_CATEGORIES) {
      for (const lang of LANGS) {
        expect(cat.title[lang].trim().length).toBeGreaterThan(0);
        expect(cat.description[lang].trim().length).toBeGreaterThan(0);
      }
      for (const sub of cat.subcategories) {
        expect(sub.categoryId).toBe(cat.id);
        for (const lang of LANGS) {
          expect(sub.title[lang].trim().length).toBeGreaterThan(0);
          expect(sub.description[lang].trim().length).toBeGreaterThan(0);
        }
      }
    }
  });

  it('has strictly unique IDs and valid category/subcategory links with zero duplicates', () => {
    const ids = EDUCATION_ITEMS.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);

    const catSubMap = new Map(
      EDUCATION_CATEGORIES.map((c) => [c.id, new Set(c.subcategories.map((s) => s.id))])
    );

    for (const item of EDUCATION_ITEMS) {
      expect(catSubMap.has(item.categoryId)).toBe(true);
      expect(catSubMap.get(item.categoryId)?.has(item.subcategoryId)).toBe(true);
      for (const lang of LANGS) {
        expect(resolveEducationItemTitle(item, lang).trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('reuses all 16 canonical LEARN_LESSONS and all 55 canonical DUA_LIBRARY records exactly once', () => {
    const summary = getEducationInventorySummary();
    expect(summary.lessonsTotal).toBe(16);
    expect(summary.lessonsCovered).toBe(16);
    expect(summary.duasTotal).toBe(55);
    expect(summary.duasCrossReferenced).toBe(55);

    const lessonRefs = EDUCATION_ITEMS.filter((i) => i.source.kind === 'lesson').map((i) =>
      i.source.kind === 'lesson' ? i.source.lessonId : ''
    );
    expect(lessonRefs.length).toBe(LEARN_LESSONS.length);
    expect(new Set(lessonRefs).size).toBe(LEARN_LESSONS.length);

    const duaRefs = EDUCATION_ITEMS.filter((i) => i.source.kind === 'dua').map((i) =>
      i.source.kind === 'dua' ? i.source.duaId : ''
    );
    expect(duaRefs.length).toBe(DUA_LIBRARY.length);
    expect(new Set(duaRefs).size).toBe(DUA_LIBRARY.length);

    // Confirm canonical lessons remain in logical Phase 2 subcategories
    const byLesson = (id: string) =>
      EDUCATION_ITEMS.find((i) => i.source.kind === 'lesson' && i.source.lessonId === id);

    expect(byLesson('lesson_mosque_etiquette')?.categoryId).toBe('worship');
    expect(byLesson('lesson_miswak_hygiene')?.subcategoryId).toBe('wudu');
    expect(byLesson('lesson_bathroom_wudu_ghusl')?.subcategoryId).toBe('ghusl');
    expect(byLesson('lesson_salam_greeting')?.subcategoryId).toBe('greetings_replies');
    expect(byLesson('lesson_sneezing_etiquette')?.subcategoryId).toBe('greetings_replies');
    expect(byLesson('lesson_gratitude_jazakallah')?.subcategoryId).toBe('greetings_replies');
    expect(byLesson('lesson_dua_request_absence')?.subcategoryId).toBe('greetings_replies');
    expect(byLesson('lesson_farewell_traveller')?.subcategoryId).toBe('travel');
    expect(byLesson('lesson_travel_ascending_descending')?.subcategoryId).toBe('travel');
    expect(byLesson('lesson_parents_kindness')?.categoryId).toBe('rights_responsibilities');
    expect(byLesson('lesson_neighbours_kindness')?.categoryId).toBe('rights_responsibilities');
    expect(byLesson('lesson_anger_control')?.subcategoryId).toBe('kindness_conduct');
    expect(byLesson('lesson_hardship_forgiveness')?.subcategoryId).toBe('kindness_conduct');
    expect(byLesson('lesson_quran_before_sleep')?.subcategoryId).toBe('sleep_waking');
    expect(byLesson('lesson_zamzam_water_etiquette')?.subcategoryId).toBe('meals_drink');
  });

  it('classifies Six Kalimas honestly as a traditional learning compilation with all 6 available and verified recordings', () => {
    const kalimaCat = EDUCATION_CATEGORIES.find((c) => c.id === 'kalima');
    expect(kalimaCat?.disclaimerKey).toBe('kalima');

    const kalimaItems = EDUCATION_ITEMS.filter((i) => i.categoryId === 'kalima');
    expect(kalimaItems.length).toBe(7); // Overview + 6 individual kalimas
    for (const k of kalimaItems) {
      expect(k.classificationBadge).toBe('traditional_compilation');
      expect(k.status).toBe('available');
      if (k.id === 'edu_kalima_overview') {
        expect(k.audioStatus).toBe('unavailable');
      } else {
        expect(k.audioStatus).toBe('verified_recording');
      }
    }

    for (const lang of LANGS) {
      expect(EDUCATION_UI_STRINGS[lang].kalimaDisclaimerTitle.trim().length).toBeGreaterThan(0);
      expect(EDUCATION_UI_STRINGS[lang].kalimaDisclaimerBody.trim().length).toBeGreaterThan(0);
      expect(EDUCATION_UI_STRINGS[lang].pendingCardBody.trim().length).toBeGreaterThan(0);
      expect(EDUCATION_UI_STRINGS[lang].duaRequestHonestyNote.trim().length).toBeGreaterThan(0);
    }
  });

  it('enforces honest audio reuse and never marks pending items or TTS as verified recitation', () => {
    expect(ADHAN_IQAMAH_AUDIO_TRACKS.length).toBe(4);

    const adhanItems = EDUCATION_ITEMS.filter((i) => i.source.kind === 'adhan_iqamah');
    expect(adhanItems.length).toBe(2);
    for (const a of adhanItems) {
      expect(a.audioStatus).toBe('verified_recording');
    }

    const quranItems = EDUCATION_ITEMS.filter((i) => i.source.kind === 'quran_ref');
    expect(quranItems.length).toBe(133); // All 114 surahs + Ayatul Kursi + Baqarah last 2 + 17 Rabbana Duas
    for (const q of quranItems) {
      expect(q.audioStatus).toBe('verified_quran');
      if (q.source.kind === 'quran_ref') {
        expect(q.source.surah).toBeGreaterThanOrEqual(1);
        expect(q.source.surah).toBeLessThanOrEqual(114);
        expect(q.source.endAyah).toBeGreaterThanOrEqual(q.source.startAyah);
      }
    }

    const pendingItems = EDUCATION_ITEMS.filter((i) => i.status === 'pending');
    expect(pendingItems.length).toBe(0); // All 6 Kalimas now complete with verified traditional wording & licensed recordings

    const detail = readProjectFile('src/components/dua-amal/EducationLessonDetail.tsx');
    expect(detail).toContain('fetchQuranSurah');
    expect(detail).toContain('fetchMp3QuranSurahMeta');
    expect(detail).toContain('fetchMp3QuranAyahTimings');
    expect(detail).toContain('<AdhanIqamahCard />');
    expect(detail).not.toContain('tts_reading');
    expect(detail).toContain('es.audioUnavailable');
    expect(detail).toContain('es.audioTimingUnavailable');
  });

  it('supports localized labels, collapsible sections, search/filters, back navigation, and canonical Dua linking', () => {
    for (const lang of LANGS) {
      const s = EDUCATION_UI_STRINGS[lang];
      expect(s.heading.trim().length).toBeGreaterThan(0);
      expect(s.backToCategory.trim().length).toBeGreaterThan(0);
      expect(s.openInDuaLibrary.trim().length).toBeGreaterThan(0);
      expect(s.audioUnavailable.trim().length).toBeGreaterThan(0);
      expect(s.repeatLabel.trim().length).toBeGreaterThan(0);
      expect(s.seekLabel.trim().length).toBeGreaterThan(0);
    }

    const learnTab = readProjectFile('src/components/dua-amal/LearnTab.tsx');
    expect(learnTab).toContain('aria-expanded={isOpen}');
    expect(learnTab).toContain('<EducationLessonDetail');
    expect(learnTab).toContain('onBack={() => setActiveItemId(null)}');
    expect(learnTab).toContain('EDUCATION_CATEGORIES');
    expect(learnTab).toContain('LEARN_TOPIC_GROUPS');
    expect(learnTab).toContain('<AdhanIqamahCard />');

    const duaView = readProjectFile('src/components/dua-amal/DuaAmalView.tsx');
    expect(duaView).toContain('onOpenDua={(duaId) => handleOpenDua(duaId)}');
  });
});
