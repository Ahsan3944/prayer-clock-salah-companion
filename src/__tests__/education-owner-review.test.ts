import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  EDUCATION_CATEGORIES,
  EDUCATION_ITEMS,
  getEducationItemById,
  getEducationStructuredLesson,
} from '../data/education-hierarchy';
import { getDuaById } from '../data/dua-library';
import { RABBANA_QURAN_REFS } from '../data/education-rabbana-duas';
import { EDUCATION_UI_STRINGS } from '../localization/education-strings';
import { SupportedLanguage } from '../types';

const LANGS: SupportedLanguage[] = ['en', 'bn', 'hi', 'ur', 'ar'];

function readProjectFile(rel: string): string {
  return fs.readFileSync(path.resolve(process.cwd(), rel), 'utf8');
}

describe('Education Owner Review Corrections', () => {
  it('orders Purdah parent section ABOVE Purity inside purification_modesty and default-expands both', () => {
    const purifCat = EDUCATION_CATEGORIES.find((c) => c.id === 'purification_modesty');
    expect(purifCat).toBeDefined();
    const subs = purifCat!.subcategories;
    expect(subs.map((s) => s.id)).toEqual([
      'modesty_purdah',
      'impurity_cleanliness',
      'ghusl',
      'wudu',
      'tayammum',
      'masah',
    ]);
    expect(subs[0].parentGroup).toBe('purdah');
    for (const sub of subs.slice(1)) {
      expect(sub.parentGroup).toBe('purity');
    }

    // Verify all 5 Purdah sub-lessons exist including honest humility/anti-ostentation framing
    const humility = getEducationStructuredLesson('purdah_humility_anti_ostentation');
    expect(humility).toBeDefined();
    expect(humility?.grading).toBe('etiquette');
    expect(humility?.gradingNote?.en.toLowerCase()).toContain('not be presented as a standalone legal definition');

    const learnTab = readProjectFile('src/components/dua-amal/LearnTab.tsx');
    const purdahIdx = learnTab.indexOf('data-parent-section="purdah"');
    const purityIdx = learnTab.indexOf('data-parent-section="purity"');
    expect(purdahIdx).toBeGreaterThan(-1);
    expect(purityIdx).toBeGreaterThan(purdahIdx);
    expect(learnTab).toContain('modesty_purdah: true');
    expect(learnTab).toContain('impurity_cleanliness: true');
    expect(learnTab).toContain('ghusl: true');
    expect(learnTab).toContain('wudu: true');

    for (const lang of LANGS) {
      expect(EDUCATION_UI_STRINGS[lang].purdahParentTitle.trim().length).toBeGreaterThan(0);
      expect(EDUCATION_UI_STRINGS[lang].purityParentTitle.trim().length).toBeGreaterThan(0);
      expect(EDUCATION_UI_STRINGS[lang].linkedEducationLabel.trim().length).toBeGreaterThan(0);
      expect(EDUCATION_UI_STRINGS[lang].reviewedWithNoteLabel.trim().length).toBeGreaterThan(0);
    }
  });

  it('moves bathroom entry/exit duas into everyday_etiquette and cross-links them from Purity without duplication', () => {
    const enterItem = EDUCATION_ITEMS.find(
      (i) => i.source.kind === 'dua' && i.source.duaId === 'dua_entering_bathroom'
    );
    const leaveItem = EDUCATION_ITEMS.find(
      (i) => i.source.kind === 'dua' && i.source.duaId === 'dua_leaving_bathroom'
    );
    expect(enterItem?.categoryId).toBe('everyday_etiquette');
    expect(enterItem?.subcategoryId).toBe('bathroom_etiquette');
    expect(leaveItem?.categoryId).toBe('everyday_etiquette');
    expect(leaveItem?.subcategoryId).toBe('bathroom_etiquette');

    const impurity = getEducationItemById('edu_pending_impurity_rules');
    expect(impurity?.linkedEducationIds).toEqual([
      'edu_dua_dua_entering_bathroom',
      'edu_dua_dua_leaving_bathroom',
    ]);
  });

  it('renames worship heading to নামাজের নিয়মসমূহ / Salah Methods & Rules, separate from Salah Duas & Surahs', () => {
    const worship = EDUCATION_CATEGORIES.find((c) => c.id === 'worship');
    const recitations = EDUCATION_CATEGORIES.find((c) => c.id === 'salah_recitations');
    expect(worship?.title.bn).toBe('নামাজের নিয়মসমূহ');
    expect(worship?.title.en).toBe('Salah Methods & Rules');
    expect(recitations?.title.bn).toBe('নামাজের দোয়া ও সূরা');
  });

  it('adds 17 canonical Quranic Rabbana duas with verified QuranEnc/MP3Quran audio metadata', () => {
    expect(RABBANA_QURAN_REFS.length).toBe(17);
    const rabbanaItems = EDUCATION_ITEMS.filter((i) => i.subcategoryId === 'rabbana_duas');
    expect(rabbanaItems.length).toBe(17);
    for (const item of rabbanaItems) {
      expect(item.source.kind).toBe('quran_ref');
      expect(item.audioStatus).toBe('verified_quran');
      if (item.source.kind === 'quran_ref') {
        expect(item.source.surah).toBeGreaterThanOrEqual(1);
        expect(item.source.surah).toBeLessThanOrEqual(114);
        expect(item.source.endAyah).toBeGreaterThanOrEqual(item.source.startAyah);
      }
    }
  });

  it('expands Munajat with solo, congregational madhhab variants, women, and personal/family needs linked canonically', () => {
    const munajatIds = [
      'edu_p2_munajat_solo',
      'edu_p2_munajat_congregational_madhhab',
      'edu_p2_munajat_women',
      'edu_p2_munajat_personal_family_needs',
    ];
    for (const id of munajatIds) {
      const item = getEducationItemById(id);
      expect(item).toBeDefined();
      expect(item?.categoryId).toBe('munajat');
      expect(item?.linkedEducationIds?.length).toBeGreaterThan(0);
    }

    const cong = getEducationStructuredLesson('munajat_congregational_madhhab');
    expect(cong?.grading).toBe('madhhab_ruling');
    expect(cong?.table?.rows.length).toBe(4);
    const women = getEducationStructuredLesson('munajat_women');
    expect(women?.subtitle.en.toLowerCase()).toContain('no compulsory gender-specific formula');
  });

  it('includes Ramadan 3x10 segments (with weak-hadith disclosure on Ibn Khuzaymah 1887) and all 12 Hijri month lessons', () => {
    const first10 = getEducationStructuredLesson('ramadan_first_10');
    expect(first10?.grading).toBe('weak_note');
    expect(first10?.gradingNote?.en).toContain('Ibn Khuzaymah 1887');
    expect(first10?.gradingNote?.en).toContain('WEAK');

    for (const id of [
      'ramadan_middle_10',
      'ramadan_last_10_odd_nights',
      'ramadan_itikaf_qadr',
      'ramadan_suhoor_iftar',
    ]) {
      expect(getEducationStructuredLesson(id)).toBeDefined();
    }

    const hijriItems = EDUCATION_ITEMS.filter(
      (i) => i.source.kind === 'structured_lesson' && i.source.structuredId.startsWith('hijri_month_')
    );
    expect(hijriItems.length).toBe(12);
    expect(hijriItems.every((i) => i.categoryId === 'fasting_hijri')).toBe(true);
  });

  it('expands Qurbani with preparations, Dhul Hijjah virtues, Eid al-Adha prayer, Takbir al-Tashriq table, method & FAQ', () => {
    for (const id of [
      'edu_p2_qurbani_preparations',
      'edu_p2_qurbani_dhul_hijjah_first10',
      'edu_p2_qurbani_guide',
      'edu_p2_qurbani_method_safety',
      'edu_p2_qurbani_distribution_faq',
      'edu_p2_qurbani_eid_adha_prayer',
      'edu_p2_qurbani_takbir_tashriq',
    ]) {
      const item = getEducationItemById(id);
      expect(item).toBeDefined();
      expect(item?.categoryId).toBe('qurbani');
    }

    const eidItem = getEducationItemById('edu_p2_qurbani_eid_adha_prayer');
    expect(eidItem?.linkedEducationIds).toEqual(
      expect.arrayContaining(['edu_p2_special_prayers', 'edu_pending_salah_rakat_guides'])
    );

    const takbir = getEducationStructuredLesson('qurbani_takbir_tashriq');
    expect(takbir?.table?.rows.length).toBe(4);
  });

  it('includes all 16 individual Rights & Responsibilities lessons', () => {
    const requiredSlugs = [
      'parents',
      'spouse',
      'children',
      'relatives',
      'neighbors',
      'guests',
      'mosque',
      'fellow_muslims',
      'non_muslim_neighbors',
      'poor_needy',
      'sick',
      'orphans',
      'workers_employers',
      'debts_promises',
      'social_responsibility',
      'allah_and_people',
    ];
    for (const slug of requiredSlugs) {
      const item = getEducationItemById(`edu_p2_rights_${slug}`);
      expect(item, `Missing rights lesson: ${slug}`).toBeDefined();
      expect(item?.categoryId).toBe('rights_responsibilities');
    }
  });

  it('ensures every linkedEducationId resolves to a real Education item', () => {
    for (const item of EDUCATION_ITEMS) {
      for (const targetId of item.linkedEducationIds || []) {
        expect(
          getEducationItemById(targetId),
          `Broken linkedEducationId "${targetId}" on "${item.id}"`
        ).toBeDefined();
      }
    }
  });

  it('audits dua_looking_in_mirror honestly with reviewed_with_note and weak_note badge', () => {
    const mirror = getDuaById('dua_looking_in_mirror');
    expect(mirror?.verificationStatus).toBe('reviewed_with_note');
    expect(mirror?.sourceReference).toContain('Irwa al-Ghalil 74');

    const eduItem = getEducationItemById('edu_dua_dua_looking_in_mirror');
    expect(eduItem?.classificationBadge).toBe('weak_note');

    const detail = readProjectFile('src/components/dua-amal/EducationLessonDetail.tsx');
    expect(detail).toContain("dua.verificationStatus === 'reviewed_with_note'");
    expect(detail).toContain('es.reviewedWithNoteLabel');
  });

  it('preserves the exact 53-byte Google Search Console verification file', () => {
    const filePath = path.resolve(process.cwd(), 'public/googlede76e2531af9be6e.html');
    const content = fs.readFileSync(filePath);
    expect(content.length).toBe(53);
    expect(content.toString('utf8')).toBe('google-site-verification: googlede76e2531af9be6e.html');
  });
});
