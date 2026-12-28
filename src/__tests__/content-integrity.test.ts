import { describe, expect, it } from 'vitest';
import {
  resolveHadeethEncUrl,
  resolveHadithCollectionUrl,
  resolveMultipleHadithReferences,
} from '../services/content/hadith-references';
import {
  filterAuthenticOnlyItems,
  filterQuarantinedItems,
  isContentQuarantined,
  isTranslationEditionEnabled,
} from '../services/content/quarantine-registry';
import {
  PROVIDER_CORRECTION_REGISTRY,
  applyZakaria5541FootnoteCorrection,
  isEligibleForAuthenticOnly,
  isEligibleForAutoQueue,
  resolveHadeethEncCorrectionPresentation,
} from '../services/content/provider-corrections';
import { ALLOWED_AUDIO_KEYS, isSafeExternalUrl } from '../config/app-config';
import { VERIFIED_DUAS, VERIFIED_HADITHS } from '../data/verified-content';
import { HadeethEncDetail, QuranAyah } from '../types';

const LIVE_ZAKARIA_FOOTNOTES_55_42 =
  '[১] سيما শব্দের অর্থ আলামত, চিহ্ন। অর্থাৎ সেদিন অপরাধীদের আলামত হবে এই যে, তাদের মুখমণ্ডল কৃষ্ণবর্ণ ও চক্ষু নীলাভ হবে। দুঃখ ও কষ্টের কারণে চেহারা বিষন্ন হবে। এই আলামতের সাহায্যে ফেরেশতারা তাদেরকে পাকড়াও করবে। [ইবন কাসীর; কুরতুবী]\r\n\r\n[২] نواصي শব্দটি ناصية এর বহুবচন। অর্থ কপালের চুল। কেশাগ্র ও পা ধরার এক অর্থ এই যে, কারও কেশাগ্র ধরে এবং কারও পা ধরে টানা হবে অথবা একসময় এভাবে এবং অন্য সময় অন্যভাবে টানা হবে। দ্বিতীয় অর্থ এই যে, কেশাগ্র ও পা এক সাথে বেঁধে দেয়া হবে। [কুরতুবী]';

function makeDetail(overrides: Partial<HadeethEncDetail>): HadeethEncDetail {
  return {
    id: '2750',
    language: 'en',
    title: 'Sample',
    hadeeth: 'Sample text',
    attribution: 'Narrated by Bukhari',
    grade: 'Authentic hadith',
    explanation: '',
    hints: [],
    wordsMeanings: [],
    translations: ['ar', 'en', 'bn'],
    categories: [],
    fetchedAt: 0,
    ...overrides,
  };
}

function makeAyah(aya: number, footnotes = '', sura = 55): QuranAyah {
  return {
    id: String(4901 + aya),
    sura,
    aya,
    arabicText: `Arabic text ${sura}:${aya}`,
    translation: `Translation ${sura}:${aya}`,
    footnotes,
  };
}

describe('Religious Content Integrity & Reference Resolution', () => {
  it('resolves Sunnah.com URLs using the actual collection slug', () => {
    expect(resolveHadithCollectionUrl('bukhari', 1)).toBe('https://sunnah.com/bukhari:1');
    expect(resolveHadithCollectionUrl('muslim', 1907)).toBe('https://sunnah.com/muslim:1907');
    expect(resolveHadithCollectionUrl('tirmidhi', 2516)).toBe('https://sunnah.com/tirmidhi:2516');
    expect(resolveHadithCollectionUrl('abudawud', 1134)).toBe('https://sunnah.com/abudawud:1134');
    expect(resolveHadithCollectionUrl('nasai', 3004)).toBe('https://sunnah.com/nasai:3004');
    expect(resolveHadithCollectionUrl('ibnmajah', 100)).toBe('https://sunnah.com/ibnmajah:100');
  });

  it('never maps HadeethEnc provider IDs to Sunnah.com', () => {
    const url = resolveHadeethEncUrl('2750', 'bn');
    expect(url).toBe('https://hadeethenc.com/bn/browse/hadith/2750');
    expect(url).not.toContain('sunnah.com');
  });

  it('parses multi-collection reference strings accurately', () => {
    const refs = resolveMultipleHadithReferences('Sahih al-Bukhari 1, Sahih Muslim 1907');
    expect(refs.length).toBe(2);
    expect(refs[0].url).toBe('https://sunnah.com/bukhari:1');
    expect(refs[1].url).toBe('https://sunnah.com/muslim:1907');
  });

  it('enforces quarantine and authentic-only exclusion rules', () => {
    expect(isContentQuarantined('hadeethenc', '65065')).toBe(true);
    expect(isContentQuarantined('hadeethenc', '10877')).toBe(true);
    expect(isContentQuarantined('hadeethenc', '2750')).toBe(false);
    expect(isEligibleForAuthenticOnly('hadeethenc', '65065')).toBe(false);
    expect(isEligibleForAuthenticOnly('hadeethenc', '10877')).toBe(false);
    expect(isEligibleForAutoQueue('hadeethenc', '65065')).toBe(false);
    expect(isEligibleForAutoQueue('hadeethenc', '10877')).toBe(false);

    // bengali_zakaria is authorized (2026-12-28) with scoped footnote realignment
    expect(isTranslationEditionEnabled('quranenc', 'bengali_zakaria')).toBe(true);
    expect(isTranslationEditionEnabled('quranenc', 'bengali_rwwad')).toBe(true);

    const filtered = filterQuarantinedItems(
      'hadeethenc',
      [{ id: '65065' }, { id: '2750' }, { id: '10877' }],
      (i) => i.id
    );
    expect(filtered.map((i) => i.id)).toEqual(['2750']);

    const authenticOnly = filterAuthenticOnlyItems(
      'hadeethenc',
      [{ id: '65065' }, { id: '2750' }, { id: '10877' }],
      (i) => i.id
    );
    expect(authenticOnly.map((i) => i.id)).toEqual(['2750']);
  });

  it('never displays HadeethEnc ID 65065 as authentic and retires override once fixed upstream', () => {
    const incorrectEn = makeDetail({
      id: '65065',
      language: 'en',
      grade: 'Authentic hadith',
      attribution: 'Narrated by At-Termedhy',
    });
    const ar = makeDetail({
      id: '65065',
      language: 'ar',
      grade: 'ضعيف',
      attribution: 'رواه الترمذي',
    });

    const active = resolveHadeethEncCorrectionPresentation(incorrectEn, ar);
    expect(active.hasActiveCorrection).toBe(true);
    expect(active.isAuthenticAllowed).toBe(false);
    expect(active.excludeFromAutoQueues).toBe(true);
    expect(active.displayGrade).toContain('Weak');
    expect(active.displayGrade).not.toMatch(/\bAuthentic\b/i);
    expect(active.originalProviderGrade).toBe('Authentic hadith');
    expect(active.officialReferenceUrl).toBe('https://hadeethenc.com/ar/browse/hadith/65065');

    // Future upstream fix: English updated to Weak
    const fixedEn = makeDetail({
      id: '65065',
      language: 'en',
      grade: 'Weak hadith',
      attribution: 'Narrated by At-Tirmidhi',
    });
    const resolved = resolveHadeethEncCorrectionPresentation(fixedEn, ar);
    expect(resolved.hasActiveCorrection).toBe(false);
    expect(resolved.upstreamResolved).toBe(true);
    expect(resolved.isAuthenticAllowed).toBe(false);
  });

  it('preserves narration-specific mixed grading for HadeethEnc ID 10877', () => {
    const incompleteBn = makeDetail({
      id: '10877',
      language: 'bn',
      grade: 'সহীহ',
      attribution: 'এটি বুখারী বর্ণনা করেছেন।',
    });
    const ar = makeDetail({
      id: '10877',
      language: 'ar',
      grade: 'حديث أبي ذر ضعيف، وحديث معيقيب صحيح',
      attribution: 'حديث أبي ذر رواه أبو داود.\nحديث معيقيب متفق عليه',
    });

    const active = resolveHadeethEncCorrectionPresentation(incompleteBn, ar);
    expect(active.hasActiveCorrection).toBe(true);
    expect(active.isAuthenticAllowed).toBe(false);
    expect(active.excludeFromAutoQueues).toBe(true);
    expect(active.originalProviderGrade).toBe('সহীহ');
    expect(active.narrationParts).toHaveLength(2);
    expect(active.narrationParts?.[0].grade).toBe('Weak');
    expect(active.narrationParts?.[0].sources).toContain('Abu Dawud');
    expect(active.narrationParts?.[1].grade).toBe('Authentic');
    expect(active.narrationParts?.[1].sources).toContain('Al-Bukhari');

    // Future upstream fix explicitly naming both narrations and grades
    const fixedEn = makeDetail({
      id: '10877',
      language: 'en',
      grade: "Abu Dharr narration is Weak; Mu'ayqib narration is Authentic",
      attribution: "Abu Dharr: Abu Dawud. Mu'ayqib: Al-Bukhari and Muslim.",
    });
    const resolved = resolveHadeethEncCorrectionPresentation(fixedEn, ar);
    expect(resolved.hasActiveCorrection).toBe(false);
    expect(resolved.upstreamResolved).toBe(true);
  });

  it('realigns confirmed bengali_zakaria 55:41-42 footnotes without duplication or mutating raw data', () => {
    const rawAyahs = [makeAyah(41, ''), makeAyah(42, LIVE_ZAKARIA_FOOTNOTES_55_42)];
    const res = applyZakaria5541FootnoteCorrection('bengali_zakaria', 55, rawAyahs);

    expect(res.status).toBe('correction_applied');
    expect(res.flaggedForReview).toBe(false);
    // Original raw objects remain completely untouched
    expect(rawAyahs[0].footnotes).toBe('');
    expect(rawAyahs[1].footnotes).toBe(LIVE_ZAKARIA_FOOTNOTES_55_42);

    // Presentation copy places both exact footnotes under ayah 41 and clears ayah 42
    expect(res.ayahs[0].footnotes).toBe(LIVE_ZAKARIA_FOOTNOTES_55_42);
    expect(res.ayahs[0].originalFootnotes).toBe('');
    expect(res.ayahs[0].arabicText).toBe(rawAyahs[0].arabicText);
    expect(res.ayahs[0].translation).toBe(rawAyahs[0].translation);
    expect(res.ayahs[1].footnotes).toBe('');
    expect(res.ayahs[1].originalFootnotes).toBe(LIVE_ZAKARIA_FOOTNOTES_55_42);
  });

  it('automatically bypasses zakaria correction when upstream is fixed', () => {
    const fixedUpstream = [makeAyah(41, LIVE_ZAKARIA_FOOTNOTES_55_42), makeAyah(42, '')];
    const res = applyZakaria5541FootnoteCorrection('bengali_zakaria', 55, fixedUpstream);
    expect(res.status).toBe('upstream_resolved');
    expect(res.flaggedForReview).toBe(false);
    expect(res.ayahs[0].footnotes).toBe(LIVE_ZAKARIA_FOOTNOTES_55_42);
    expect(res.ayahs[1].footnotes).toBe('');
  });

  it('flags zakaria 55:41-42 for review when upstream structure changes unexpectedly', () => {
    const duplicatedUpstream = [
      makeAyah(41, LIVE_ZAKARIA_FOOTNOTES_55_42),
      makeAyah(42, LIVE_ZAKARIA_FOOTNOTES_55_42),
    ];
    const resDup = applyZakaria5541FootnoteCorrection('bengali_zakaria', 55, duplicatedUpstream);
    expect(resDup.status).toBe('needs_review');
    expect(resDup.flaggedForReview).toBe(true);
    expect(resDup.ayahs[0].flaggedForReview).toBe(true);
    expect(resDup.ayahs[1].flaggedForReview).toBe(true);

    const extraMarkerUpstream = [
      makeAyah(41, ''),
      makeAyah(42, `${LIVE_ZAKARIA_FOOTNOTES_55_42}\r\n\r\n[৩] unexpected note`),
    ];
    const resExtra = applyZakaria5541FootnoteCorrection('bengali_zakaria', 55, extraMarkerUpstream);
    expect(resExtra.status).toBe('needs_review');
    expect(resExtra.flaggedForReview).toBe(true);
    expect(resExtra.ayahs[0].footnotes).toBe('');
  });

  it('never applies zakaria footnote correction to other translations or surahs', () => {
    const raw = [makeAyah(41, ''), makeAyah(42, LIVE_ZAKARIA_FOOTNOTES_55_42)];
    expect(applyZakaria5541FootnoteCorrection('bengali_rwwad', 55, raw).status).toBe('not_applicable');
    expect(applyZakaria5541FootnoteCorrection('bengali_zakaria', 54, raw).status).toBe('not_applicable');
  });

  it('maintains complete metadata in the provider correction registry', () => {
    expect(PROVIDER_CORRECTION_REGISTRY.length).toBe(3);
    for (const entry of PROVIDER_CORRECTION_REGISTRY) {
      expect(entry.provider).toBeTruthy();
      expect(entry.recordId).toBeTruthy();
      expect(entry.affectedTranslation).toBeTruthy();
      expect(entry.correctionType).toBeTruthy();
      expect(entry.confirmationDate).toBe('2026-12-28');
      expect(entry.upstreamVersion).toBeTruthy();
      expect(entry.validationCondition).toBeTruthy();
      expect(entry.reviewStatus).toBeTruthy();
      expect(entry.retirementCondition).toBeTruthy();
    }
  });

  it('strictly restricts QuranEnc audio to verified working keys', () => {
    expect(ALLOWED_AUDIO_KEYS.has('english_rwwad')).toBe(true);
    expect(ALLOWED_AUDIO_KEYS.has('bengali_rwwad')).toBe(false);
    expect(ALLOWED_AUDIO_KEYS.has('bengali_zakaria')).toBe(false);
    expect(ALLOWED_AUDIO_KEYS.has('hindi_omari')).toBe(false);
    expect(ALLOWED_AUDIO_KEYS.has('urdu_junagarhi')).toBe(false);
  });

  it('blocks unsafe external URL schemes', () => {
    expect(isSafeExternalUrl('https://quranenc.com')).toBe(true);
    expect(isSafeExternalUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeExternalUrl('data:text/html,<script>')).toBe(false);
  });

  it('contains no stray Bengali characters inside Hindi dua strings', () => {
    for (const dua of VERIFIED_DUAS) {
      expect(dua.title.hi).not.toMatch(/[\u0980-\u09FF]/);
    }
    expect(VERIFIED_HADITHS.length).toBeGreaterThan(0);
  });
});
