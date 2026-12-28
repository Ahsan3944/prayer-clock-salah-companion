import { isEligibleForAuthenticOnly, isEligibleForAutoQueue } from './provider-corrections';

export type ContentReviewStatus =
  | 'pending_review'
  | 'reviewed'
  | 'conflicting'
  | 'unavailable'
  | 'quarantined'
  | 'withdrawn';

export interface QuarantineEntry {
  provider: 'hadeethenc' | 'quranenc' | 'bukhari_api' | 'local' | 'islamhouse';
  recordId: string;
  scope: 'item' | 'translation_edition' | 'footnote';
  status: ContentReviewStatus;
  reason: string;
  referenceNote?: string;
  flaggedAt: string;
  confirmedAt?: string;
}

/**
 * Central quarantine registry preventing conflicting, mixed-grading, or
 * unverified records from appearing in authentic-only collections, daily picks,
 * search, packs, or auto-playback queues.
 *
 * Updated 2026-12-28 following written confirmation from IslamHouse.
 */
export const QUARANTINE_REGISTRY: QuarantineEntry[] = [
  {
    provider: 'hadeethenc',
    recordId: '65065',
    scope: 'item',
    status: 'conflicting',
    reason:
      'Confirmed by IslamHouse (2026-12-28): English grade erroneously states Authentic; authoritative Arabic record grades it Weak (ضعيف). Excluded from authentic-only lists, daily picks, and auto-playback.',
    referenceNote: 'https://hadeethenc.com/ar/browse/hadith/65065',
    flaggedAt: '2026-12-28',
    confirmedAt: '2026-12-28',
  },
  {
    provider: 'hadeethenc',
    recordId: '10877',
    scope: 'item',
    status: 'conflicting',
    reason:
      'Confirmed by IslamHouse (2026-12-28): Combines two narrations (Abu Dharr: Weak, Abu Dawud; Mu\'ayqib: Authentic, Al-Bukhari & Muslim). English/Bengali omit Abu Dharr grading. Excluded from authentic-only lists and auto-playback.',
    referenceNote: 'https://hadeethenc.com/ar/browse/hadith/10877',
    flaggedAt: '2026-12-28',
    confirmedAt: '2026-12-28',
  },
  {
    provider: 'quranenc',
    recordId: 'bengali_zakaria',
    scope: 'translation_edition',
    status: 'reviewed',
    reason:
      'Authorized by IslamHouse (2026-12-28) with narrowly scoped presentation-layer footnote realignment for Surah 55:41-42 until corrected upstream.',
    referenceNote: 'Surah Ar-Rahman 55:41, 55:42 (see provider-corrections.ts)',
    flaggedAt: '2026-12-28',
    confirmedAt: '2026-12-28',
  },
];

export function getQuarantineEntry(
  provider: QuarantineEntry['provider'],
  recordId: string | number
): QuarantineEntry | null {
  const idStr = String(recordId).trim();
  return (
    QUARANTINE_REGISTRY.find(
      (entry) =>
        entry.provider === provider &&
        entry.recordId === idStr &&
        (entry.status === 'quarantined' ||
          entry.status === 'withdrawn' ||
          entry.status === 'conflicting' ||
          entry.status === 'unavailable')
    ) || null
  );
}

export function isContentQuarantined(
  provider: QuarantineEntry['provider'],
  recordId: string | number
): boolean {
  return getQuarantineEntry(provider, recordId) !== null;
}

export function isTranslationEditionEnabled(
  provider: QuarantineEntry['provider'],
  editionKey: string
): boolean {
  return !isContentQuarantined(provider, editionKey);
}

export function filterQuarantinedItems<T>(
  provider: QuarantineEntry['provider'],
  items: T[],
  getId: (item: T) => string | number
): T[] {
  return items.filter(
    (item) =>
      !isContentQuarantined(provider, getId(item)) &&
      isEligibleForAutoQueue(provider, getId(item))
  );
}

export function filterAuthenticOnlyItems<T>(
  provider: QuarantineEntry['provider'],
  items: T[],
  getId: (item: T) => string | number
): T[] {
  return items.filter(
    (item) =>
      !isContentQuarantined(provider, getId(item)) &&
      isEligibleForAuthenticOnly(provider, getId(item))
  );
}
