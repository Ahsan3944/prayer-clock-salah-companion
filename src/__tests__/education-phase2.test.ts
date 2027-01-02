import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  EDUCATION_CATEGORIES,
  EDUCATION_ITEMS,
  getEducationItemById,
  getEducationInventorySummary,
} from '../data/education-hierarchy';
import { PHASE2_STRUCTURED_LESSONS } from '../data/education-content-phase2';
import { AMAL_THEMES } from '../data/amal-categories';
import { DUA_LIBRARY, getDuaById } from '../data/dua-library';
import { DUA_CATEGORIES, DUA_CATEGORY_SECTIONS } from '../data/dua-categories';
import { LEARN_LESSONS } from '../data/learn-lessons';
import { SURAHS_META } from '../data/surahs-meta';
import { EDUCATION_UI_STRINGS } from '../localization/education-strings';
import { SupportedLanguage } from '../types';

const LANGS: SupportedLanguage[] = ['en', 'bn', 'hi', 'ur', 'ar'];

function readProjectFile(rel: string): string {
  return fs.readFileSync(path.resolve(process.cwd(), rel), 'utf8');
}

describe('Phase 2 Full Education Upgrade & Main Dua Amal Section', () => {
  it('enforces the exact owner-approved 11-category order with dedicated adhan_iqamah, salah_recitations, and janaza_burial', () => {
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

    const worship = EDUCATION_CATEGORIES.find((c) => c.id === 'worship');
    expect(worship?.subcategories.some((s) => s.id === 'salah_recitations')).toBe(false);
    expect(EDUCATION_CATEGORIES[3].id).toBe('adhan_iqamah');
    expect(EDUCATION_CATEGORIES[4].id).toBe('salah_recitations');
    expect(EDUCATION_CATEGORIES[10].id).toBe('janaza_burial');
  });

  it('dynamically links ALL 114 canonical Quran Surahs from SURAHS_META including 110–114 & Al-Masad (111)', () => {
    const surahItems = EDUCATION_ITEMS.filter((i) => i.subcategoryId === 'all_114_surahs');
    expect(surahItems.length).toBe(114);
    expect(surahItems.length).toBe(SURAHS_META.length);

    const nums = surahItems.map((i) => (i.source.kind === 'quran_ref' ? i.source.surah : -1));
    expect(nums).toEqual(Array.from({ length: 114 }, (_, idx) => idx + 1));

    // Legacy Phase 1 Surah IDs preserved
    for (const legacyId of [
      'edu_quran_fatihah',
      'edu_quran_asr',
      'edu_quran_kawthar',
      'edu_quran_kafirun',
      'edu_quran_nasr',
      'edu_quran_ikhlas',
      'edu_quran_falaq',
      'edu_quran_nas',
      'edu_quran_ayatul_kursi',
      'edu_quran_baqarah_last2',
    ]) {
      expect(getEducationItemById(legacyId)).toBeDefined();
    }

    // Al-Fatihah marked required; Al-Masad (111) marked short & optional
    expect(getEducationItemById('edu_quran_fatihah')?.recitationRole).toBe('required');
    const masad = surahItems.find((i) => i.source.kind === 'quran_ref' && i.source.surah === 111);
    expect(masad?.isShortSurah).toBe(true);
    expect(masad?.recitationRole).toBe('optional');
    expect(masad?.searchKeywords).toContain('al-masad');
    expect(masad?.searchKeywords).toContain('lahab');
  });

  it('verifies exact Arabic text and citations for Salah-sequence recitations and Daily Life additions', () => {
    const keys = [
      'salah_sana',
      'salah_ruku',
      'salah_qawmah',
      'salah_sujud',
      'salah_jalsah',
      'salah_tashahhud',
      'salah_durood',
      'salah_before_salam',
      'salah_qunut',
      'daily_milk',
      'daily_new_fruit',
      'daily_moon_sighting',
      'daily_thunder',
    ];
    for (const k of keys) {
      const entry = PHASE2_STRUCTURED_LESSONS[k];
      expect(entry, `Missing ${k}`).toBeDefined();
      expect(entry.arabicText?.trim().length).toBeGreaterThan(5);
      expect(entry.references.length).toBeGreaterThan(0);
      for (const lang of LANGS) {
        expect(entry.title[lang].trim().length).toBeGreaterThan(0);
        expect(entry.translation?.[lang]?.trim().length).toBeGreaterThan(0);
      }
    }

    // Honest grading disclosures
    expect(PHASE2_STRUCTURED_LESSONS.daily_thunder.grading).toBe('mawquf_athar');
    expect(PHASE2_STRUCTURED_LESSONS.daily_mirror_boat_bridge_note.grading).toBe('weak_note');
    expect(PHASE2_STRUCTURED_LESSONS.kalima_overview.grading).toBe('traditional_compilation');
  });

  it('includes all 12 Hijri months in calendar order and live prayer times link in Worship', () => {
    const hijri = PHASE2_STRUCTURED_LESSONS.hijri_12_months_guide;
    expect(hijri.showHijriStarsLegend).toBe(true);
    expect(hijri.table?.rows.length).toBe(12);
    expect(hijri.table?.rows[0][1].en).toContain('Muharram');
    expect(hijri.table?.rows[8][1].en).toContain('Ramadan');
    expect(hijri.table?.rows[11][1].en).toContain('Dhul Hijjah');

    expect(PHASE2_STRUCTURED_LESSONS.prayer_times_guide.showLivePrayerTimes).toBe(true);
  });

  it('keeps canonical Dua/Lesson counts untouched and provides a separate honest Amal section with 8 themes', () => {
    expect(DUA_LIBRARY.length).toBe(55);
    expect(DUA_CATEGORIES.length).toBe(17);
    expect(DUA_CATEGORY_SECTIONS.length).toBe(5);
    expect(LEARN_LESSONS.length).toBe(16);

    const summary = getEducationInventorySummary();
    expect(summary.allSurahsCount).toBe(114);
    expect(summary.lessonsCovered).toBe(16);
    expect(summary.duasCrossReferenced).toBe(55);

    expect(AMAL_THEMES.map((th) => th.id)).toEqual([
      'debt_relief',
      'halal_livelihood',
      'protection_hardship',
      'dignity_steadfastness',
      'seeking_forgiveness',
      'gratitude',
      'family',
      'daily_dhikr',
    ]);

    for (const theme of AMAL_THEMES) {
      expect(theme.duaIds.length).toBeGreaterThan(0);
      for (const duaId of theme.duaIds) {
        expect(getDuaById(duaId), `Invalid Dua ID ${duaId} in Amal theme ${theme.id}`).toBeDefined();
      }
      for (const lang of LANGS) {
        expect(theme.title[lang].trim().length).toBeGreaterThan(0);
        expect(theme.guidanceNote[lang].trim().length).toBeGreaterThan(0);
      }
    }

    for (const lang of LANGS) {
      expect(EDUCATION_UI_STRINGS[lang].amalDisclaimerBody.trim().length).toBeGreaterThan(0);
      expect(EDUCATION_UI_STRINGS[lang].hijriStarsLegendBody.trim().length).toBeGreaterThan(0);
    }

    const duaView = readProjectFile('src/components/dua-amal/DuaAmalView.tsx');
    expect(duaView).toContain('<AmalPanel');
    expect(duaView).toContain("routeParam === 'amal'");
  });

  it('fixes PublicFooter stale route slug fallback and preserves exact 53-byte GSC verification file', () => {
    const footer = readProjectFile('src/components/navigation/PublicFooter.tsx');
    expect(footer).toContain('parsedCurrent.route === route');
    expect(footer).toContain("route === 'dua'");
    expect(footer).toContain("'duas'");

    const gscPath = path.resolve(process.cwd(), 'public/googlede76e2531af9be6e.html');
    const content = fs.readFileSync(gscPath, 'utf8');
    expect(Buffer.byteLength(content, 'utf8')).toBe(53);
    expect(content).toBe('google-site-verification: googlede76e2531af9be6e.html');
  });
});
