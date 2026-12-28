import { HadeethEncDetail, QuranAyah } from '../../types';

export type ProviderName = 'hadeethenc' | 'quranenc' | 'islamhouse' | 'bukhari_api' | 'local';

export type CorrectionType =
  | 'grade_override_weak'
  | 'split_mixed_grading'
  | 'footnote_realignment';

export type CorrectionReviewStatus =
  | 'confirmed_active'
  | 'upstream_resolved'
  | 'needs_review'
  | 'retired';

export interface ProviderCorrectionEntry {
  provider: ProviderName;
  recordId: string;
  affectedTranslation: string;
  correctionType: CorrectionType;
  confirmationDate: string;
  confirmedBy: string;
  officialReferenceUrl: string;
  upstreamVersion: string;
  validationCondition: string;
  reviewStatus: CorrectionReviewStatus;
  retirementCondition: string;
  summary: string;
  excludeFromAuthenticOnly: boolean;
  excludeFromAutoQueues: boolean;
}

/**
 * Official provider-confirmed correction registry.
 * Records written confirmations received from IslamHouse on 2026-12-28.
 *
 * Original upstream texts and raw provider fields are NEVER mutated in storage;
 * corrections are applied strictly at the presentation layer after checking live
 * upstream structure so resolved upstream fixes automatically bypass local logic.
 */
export const PROVIDER_CORRECTION_REGISTRY: ProviderCorrectionEntry[] = [
  {
    provider: 'hadeethenc',
    recordId: '65065',
    affectedTranslation: 'en',
    correctionType: 'grade_override_weak',
    confirmationDate: '2026-12-28',
    confirmedBy: 'IslamHouse (written confirmation)',
    officialReferenceUrl: 'https://hadeethenc.com/ar/browse/hadith/65065',
    upstreamVersion: 'live-checked-2026-12-28',
    validationCondition:
      'English record reports Authentic/Sahih while the authoritative Arabic record grades this narration as ضعيف (Weak).',
    reviewStatus: 'confirmed_active',
    retirementCondition:
      'Upstream English record grade matches the authoritative Arabic Weak (ضعيف) classification.',
    summary:
      'English grade is officially confirmed incorrect. Follow the Arabic Weak (ضعيف) grading and exclude from authentic-only collections, daily picks, and auto-playback.',
    excludeFromAuthenticOnly: true,
    excludeFromAutoQueues: true,
  },
  {
    provider: 'hadeethenc',
    recordId: '10877',
    affectedTranslation: 'en,bn',
    correctionType: 'split_mixed_grading',
    confirmationDate: '2026-12-28',
    confirmedBy: 'IslamHouse (written confirmation)',
    officialReferenceUrl: 'https://hadeethenc.com/ar/browse/hadith/10877',
    upstreamVersion: 'live-checked-2026-12-28',
    validationCondition:
      'Record combines two narrations (Abu Dharr: Weak, Abu Dawud; Mu\'ayqib: Authentic, Al-Bukhari & Muslim), while English and Bengali omit the weak Abu Dharr grading.',
    reviewStatus: 'confirmed_active',
    retirementCondition:
      'Upstream English and Bengali records separately report both Abu Dharr (Weak, Abu Dawud) and Mu\'ayqib (Authentic, Al-Bukhari & Muslim).',
    summary:
      'Combined record with mixed grading. Never label the entire record as authentic; display narration-specific grades separately or keep quarantined.',
    excludeFromAuthenticOnly: true,
    excludeFromAutoQueues: true,
  },
  {
    provider: 'quranenc',
    recordId: 'bengali_zakaria:55:41-42',
    affectedTranslation: 'bengali_zakaria',
    correctionType: 'footnote_realignment',
    confirmationDate: '2026-12-28',
    confirmedBy: 'IslamHouse (written confirmation)',
    officialReferenceUrl: 'https://quranenc.com/en/browse/bengali_zakaria',
    upstreamVersion: 'live-checked-2026-12-28 (not listed in /translations/list)',
    validationCondition:
      'translationKey === "bengali_zakaria", sura === 55, aya 41 footnotes empty, and aya 42 holds exactly the two confirmed markers [১] (سيما) and [২] (نواصي).',
    reviewStatus: 'confirmed_active',
    retirementCondition:
      'Upstream aya 55:41 contains both [১] and [২] footnotes and aya 55:42 no longer contains them.',
    summary:
      'Authorized presentation-layer realignment associating the two confirmed verse 41 footnotes with ayah 41 without duplicating them under ayah 42.',
    excludeFromAuthenticOnly: false,
    excludeFromAutoQueues: false,
  },
];

export interface NarrationGradePart {
  narratorLabel: string;
  narratorLabelAr: string;
  grade: 'Weak' | 'Authentic';
  gradeAr: string;
  sources: string;
  sourcesAr: string;
}

export const HADITH_10877_CONFIRMED_PARTS: NarrationGradePart[] = [
  {
    narratorLabel: 'Abu Dharr narration',
    narratorLabelAr: 'حديث أبي ذر',
    grade: 'Weak',
    gradeAr: 'ضعيف',
    sources: 'Abu Dawud',
    sourcesAr: 'رواه أبو داود',
  },
  {
    narratorLabel: "Mu'ayqib narration",
    narratorLabelAr: 'حديث معيقيب',
    grade: 'Authentic',
    gradeAr: 'صحيح',
    sources: 'Al-Bukhari and Muslim',
    sourcesAr: 'متفق عليه (البخاري ومسلم)',
  },
];

export interface HadithCorrectionPresentation {
  recordId: string;
  hasActiveCorrection: boolean;
  upstreamResolved: boolean;
  isAuthenticAllowed: boolean;
  excludeFromAutoQueues: boolean;
  displayGrade: string;
  displayAttribution: string;
  originalProviderGrade: string;
  originalProviderAttribution: string;
  disclosureTitle?: string;
  disclosureNote?: string;
  officialReferenceUrl?: string;
  narrationParts?: NarrationGradePart[];
  reviewStatus: CorrectionReviewStatus | 'none';
}

function containsWeakIndicator(text: string): boolean {
  return /\bweak\b|ضعيف|দুর্বল|کمزور|कमज़ोर|ज़ईफ़/i.test(text);
}

function containsAuthenticIndicator(text: string): boolean {
  return /\bauthentic\b|\bsahih\b|صحيح|সহীহ|সহিহ|صحیح|सहीह/i.test(text);
}

function containsAbuDharrReference(text: string): boolean {
  return /abu\s*dharr|أبي\s*ذر|আবু\s*যর|আবূ\s*যার|ابو\s*ذر|अबू\s*ज़र/i.test(text);
}

function containsMuayqibReference(text: string): boolean {
  return /mu['’]?ayqib|معيقيب|মুআইকীব|মুআইকিব|معیقیب|मुऐक़ीब/i.test(text);
}

function containsAbuDawudReference(text: string): boolean {
  return /abu\s*dawud|أبو\s*داود|أبي\s*داود|আবু\s*দাউদ|আবূ\s*দাঊদ|ابو\s*داؤد|अबू\s*दाऊद/i.test(text);
}

export function getCorrectionEntry(
  provider: ProviderName,
  recordId: string
): ProviderCorrectionEntry | null {
  return (
    PROVIDER_CORRECTION_REGISTRY.find(
      (entry) => entry.provider === provider && entry.recordId === recordId
    ) || null
  );
}

export function isEligibleForAuthenticOnly(
  provider: ProviderName,
  recordId: string | number
): boolean {
  const idStr = String(recordId).trim();
  const entry = getCorrectionEntry(provider, idStr);
  return !(entry && entry.excludeFromAuthenticOnly);
}

export function isEligibleForAutoQueue(
  provider: ProviderName,
  recordId: string | number
): boolean {
  const idStr = String(recordId).trim();
  const entry = getCorrectionEntry(provider, idStr);
  return !(entry && entry.excludeFromAutoQueues);
}

/**
 * Resolves safe presentation metadata for HadeethEnc records without mutating
 * the stored provider record. Enforces IslamHouse's 2026-12-28 confirmations
 * for ID 65065 (Weak per Arabic) and ID 10877 (mixed grading: two narrations).
 */
export function resolveHadeethEncCorrectionPresentation(
  detail: HadeethEncDetail,
  arabicDetail?: HadeethEncDetail | null
): HadithCorrectionPresentation {
  const cleanId = String(detail.id).trim();
  const rawGrade = detail.originalProviderGrade ?? detail.grade ?? '';
  const rawAttribution = detail.originalProviderAttribution ?? detail.attribution ?? '';
  const arGrade = arabicDetail?.grade || detail.arabicGrade || '';

  if (cleanId === '65065') {
    const entry = getCorrectionEntry('hadeethenc', '65065')!;
    const upstreamAlreadyWeak = containsWeakIndicator(rawGrade) && !containsAuthenticIndicator(rawGrade);

    if (upstreamAlreadyWeak) {
      return {
        recordId: cleanId,
        hasActiveCorrection: false,
        upstreamResolved: true,
        isAuthenticAllowed: false,
        excludeFromAutoQueues: true,
        displayGrade: rawGrade,
        displayAttribution: rawAttribution,
        originalProviderGrade: rawGrade,
        originalProviderAttribution: rawAttribution,
        officialReferenceUrl: entry.officialReferenceUrl,
        reviewStatus: 'upstream_resolved',
      };
    }

    return {
      recordId: cleanId,
      hasActiveCorrection: true,
      upstreamResolved: false,
      isAuthenticAllowed: false,
      excludeFromAutoQueues: true,
      displayGrade: arGrade ? `Weak (${arGrade})` : 'Weak (ضعيف)',
      displayAttribution: rawAttribution || 'At-Tirmidhi (رواه الترمذي)',
      originalProviderGrade: rawGrade,
      originalProviderAttribution: rawAttribution,
      disclosureTitle: 'Provider-Confirmed Grading Correction (Weak — ضعيف)',
      disclosureNote:
        'IslamHouse confirmed on 2026-12-28 that the English grading for HadeethEnc ID 65065 is incorrect. Per the authoritative Arabic record, this narration is Weak (ضعيف) and is excluded from authentic-only collections, daily recommendations, and auto-playback.',
      officialReferenceUrl: entry.officialReferenceUrl,
      reviewStatus: 'confirmed_active',
    };
  }

  if (cleanId === '10877') {
    const entry = getCorrectionEntry('hadeethenc', '10877')!;
    const combinedMeta = `${rawGrade}\n${rawAttribution}`;
    const upstreamHasBoth =
      containsAbuDharrReference(combinedMeta) &&
      containsWeakIndicator(combinedMeta) &&
      containsAbuDawudReference(combinedMeta) &&
      containsMuayqibReference(combinedMeta) &&
      containsAuthenticIndicator(combinedMeta);

    if (upstreamHasBoth) {
      return {
        recordId: cleanId,
        hasActiveCorrection: false,
        upstreamResolved: true,
        isAuthenticAllowed: false,
        excludeFromAutoQueues: true,
        displayGrade: rawGrade,
        displayAttribution: rawAttribution,
        originalProviderGrade: rawGrade,
        originalProviderAttribution: rawAttribution,
        narrationParts: HADITH_10877_CONFIRMED_PARTS,
        officialReferenceUrl: entry.officialReferenceUrl,
        reviewStatus: 'upstream_resolved',
      };
    }

    return {
      recordId: cleanId,
      hasActiveCorrection: true,
      upstreamResolved: false,
      isAuthenticAllowed: false,
      excludeFromAutoQueues: true,
      displayGrade: 'Mixed grading: Abu Dharr narration is Weak (ضعيف); Mu\'ayqib narration is Authentic (صحيح)',
      displayAttribution: 'Abu Dharr: Abu Dawud · Mu\'ayqib: Al-Bukhari & Muslim (متفق عليه)',
      originalProviderGrade: rawGrade,
      originalProviderAttribution: rawAttribution,
      disclosureTitle: 'Provider-Confirmed Mixed Grading (Two Separate Narrations)',
      disclosureNote:
        'IslamHouse confirmed on 2026-12-28 that HadeethEnc ID 10877 combines two narrations whose separate grades are omitted in English/Bengali. Do not treat the combined record as authentic; review the narration-specific grades below.',
      narrationParts: HADITH_10877_CONFIRMED_PARTS,
      officialReferenceUrl: entry.officialReferenceUrl,
      reviewStatus: 'confirmed_active',
    };
  }

  return {
    recordId: cleanId,
    hasActiveCorrection: false,
    upstreamResolved: false,
    isAuthenticAllowed: true,
    excludeFromAutoQueues: false,
    displayGrade: rawGrade,
    displayAttribution: rawAttribution,
    originalProviderGrade: rawGrade,
    originalProviderAttribution: rawAttribution,
    reviewStatus: 'none',
  };
}

export type ZakariaCorrectionStatus =
  | 'not_applicable'
  | 'correction_applied'
  | 'upstream_resolved'
  | 'needs_review';

export interface ZakariaFootnoteCorrectionResult {
  ayahs: QuranAyah[];
  status: ZakariaCorrectionStatus;
  flaggedForReview: boolean;
}

const NOTE_1_SIG = /\[১\]\s*سيما/;
const NOTE_2_SIG = /\[২\]\s*نواصي/;
const EXTRA_NOTE_SIG = /\[[৩৪৫৬৭৮৯0-9]+\]/;

/**
 * Splits out the two exact confirmed misplaced footnotes ([১] سيما and [২] نواصي)
 * verbatim without modifying Arabic words, Bengali text, or punctuation.
 */
function extractConfirmedZakaria5541Notes(rawFootnotes: string): {
  extracted: string;
  remainder: string;
  matched: boolean;
} {
  const text = rawFootnotes.trim();
  if (!NOTE_1_SIG.test(text) || !NOTE_2_SIG.test(text) || EXTRA_NOTE_SIG.test(text)) {
    return { extracted: '', remainder: rawFootnotes, matched: false };
  }

  // Expect two blocks starting with [১] and [২]
  const blockMatch = text.match(/(\[১\][\s\S]*?)(\r?\n\s*\r?\n)(\[২\][\s\S]*)$/);
  if (!blockMatch) {
    return { extracted: '', remainder: rawFootnotes, matched: false };
  }

  const note1 = blockMatch[1].trim();
  const note2Full = blockMatch[3].trim();

  if (!NOTE_1_SIG.test(note1) || !NOTE_2_SIG.test(note2Full)) {
    return { extracted: '', remainder: rawFootnotes, matched: false };
  }

  // Check if there is any unexpected separate block after note [২]
  const extraBlockIdx = note2Full.search(/\r?\n\s*\r?\n/);
  if (extraBlockIdx !== -1) {
    // Unexpected trailing paragraph inside ayah 42 — flag for review instead of guessing
    return { extracted: '', remainder: rawFootnotes, matched: false };
  }

  return {
    extracted: text,
    remainder: '',
    matched: true,
  };
}

/**
 * Narrowly scoped presentation-layer correction for QuranEnc `bengali_zakaria`
 * Surah 55 (Ar-Rahman), ayahs 41 and 42 — explicitly authorized by IslamHouse
 * on 2026-12-28.
 *
 * - Never modifies Arabic Quran text or translation wording.
 * - Never mutates original input objects (keeps `originalFootnotes` separately).
 * - Never runs on any other translation key or surah.
 * - Automatically bypasses when upstream fixes 55:41 and clears 55:42.
 * - Flags both verses for review if upstream structure changes unexpectedly.
 */
export function applyZakaria5541FootnoteCorrection(
  translationKey: string,
  sura: number,
  rawAyahs: QuranAyah[]
): ZakariaFootnoteCorrectionResult {
  if (translationKey !== 'bengali_zakaria' || sura !== 55) {
    return { ayahs: rawAyahs, status: 'not_applicable', flaggedForReview: false };
  }

  const idx41 = rawAyahs.findIndex((a) => a.aya === 41);
  const idx42 = rawAyahs.findIndex((a) => a.aya === 42);
  if (idx41 === -1 || idx42 === -1) {
    return { ayahs: rawAyahs, status: 'needs_review', flaggedForReview: true };
  }

  const a41 = rawAyahs[idx41];
  const a42 = rawAyahs[idx42];
  const raw41 = (a41.originalFootnotes ?? a41.footnotes ?? '').trim();
  const raw42 = (a42.originalFootnotes ?? a42.footnotes ?? '').trim();

  const a41HasBoth = NOTE_1_SIG.test(raw41) && NOTE_2_SIG.test(raw41);
  const a42HasAnyConfirmed = NOTE_1_SIG.test(raw42) || NOTE_2_SIG.test(raw42);

  // Case A: Upstream has already corrected 55:41 and removed the misplaced notes from 55:42
  if (a41HasBoth && !a42HasAnyConfirmed) {
    return { ayahs: rawAyahs, status: 'upstream_resolved', flaggedForReview: false };
  }

  // Case B: Exact confirmed upstream defect — apply authorized presentation realignment
  if (!raw41 && a42HasAnyConfirmed) {
    const split = extractConfirmedZakaria5541Notes(raw42);
    if (split.matched) {
      const updated = rawAyahs.map((ayah, idx) => {
        if (idx === idx41) {
          return {
            ...ayah,
            originalFootnotes: raw41,
            footnotes: split.extracted,
            correctionNotice:
              'Presentation note (IslamHouse confirmed 2026-12-28): Footnotes [১] and [২] are placed under verse 42 in the current upstream payload and are shown here under verse 41 as authorized until corrected upstream.',
            flaggedForReview: false,
          };
        }
        if (idx === idx42) {
          return {
            ...ayah,
            originalFootnotes: raw42,
            footnotes: split.remainder,
            correctionNotice:
              'Presentation note (IslamHouse confirmed 2026-12-28): Footnotes [১] and [২] belong to verse 41 and are displayed under 55:41 to avoid duplication.',
            flaggedForReview: false,
          };
        }
        return ayah;
      });
      return { ayahs: updated, status: 'correction_applied', flaggedForReview: false };
    }
  }

  // Case C: Unexpected upstream change (partial fix, duplicate in both, or changed markers)
  const flagged = rawAyahs.map((ayah, idx) => {
    if (idx === idx41 || idx === idx42) {
      return {
        ...ayah,
        originalFootnotes: ayah.originalFootnotes ?? ayah.footnotes,
        correctionNotice:
          'Upstream footnote structure for bengali_zakaria 55:41–42 changed unexpectedly. Automatic realignment skipped; flagged for editorial review.',
        flaggedForReview: true,
      };
    }
    return ayah;
  });
  return { ayahs: flagged, status: 'needs_review', flaggedForReview: true };
}
