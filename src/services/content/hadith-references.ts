import { isHttpsUrl } from '../../config/app-config';

export type HadithCollectionSlug =
  | 'bukhari'
  | 'muslim'
  | 'abudawud'
  | 'tirmidhi'
  | 'nasai'
  | 'ibnmajah'
  | 'malik'
  | 'ahmad'
  | 'riyadussalihin';

export interface HadithReferenceLink {
  collection: HadithCollectionSlug | 'hadeethenc' | 'other';
  label: string;
  referenceText: string;
  url: string | null;
  verifiedCollectionNumber: boolean;
}

const SUNNAH_COLLECTION_PATHS: Record<HadithCollectionSlug, string> = {
  bukhari: 'bukhari',
  muslim: 'muslim',
  abudawud: 'abudawud',
  tirmidhi: 'tirmidhi',
  nasai: 'nasai',
  ibnmajah: 'ibnmajah',
  malik: 'malik',
  ahmad: 'ahmad',
  riyadussalihin: 'riyadussalihin',
};

const COLLECTION_LABELS: Record<HadithCollectionSlug, string> = {
  bukhari: 'Sahih al-Bukhari',
  muslim: 'Sahih Muslim',
  abudawud: 'Sunan Abi Dawud',
  tirmidhi: "Jami' at-Tirmidhi",
  nasai: "Sunan an-Nasa'i",
  ibnmajah: 'Sunan Ibn Majah',
  malik: 'Muwatta Malik',
  ahmad: 'Musnad Ahmad',
  riyadussalihin: 'Riyad as-Salihin',
};

function sanitizeHadithNumber(num: string | number): string | null {
  const cleaned = String(num).trim().replace(/^#/, '');
  if (!/^\d+[a-z]?$/i.test(cleaned)) return null;
  return cleaned;
}

export function resolveHadithCollectionUrl(
  collection: HadithCollectionSlug,
  hadithNumber: string | number
): string | null {
  const path = SUNNAH_COLLECTION_PATHS[collection];
  const safeNum = sanitizeHadithNumber(hadithNumber);
  if (!path || !safeNum) return null;
  const candidate = `https://sunnah.com/${path}:${encodeURIComponent(safeNum)}`;
  return isHttpsUrl(candidate) ? candidate : null;
}

export function resolvePrimaryHadithReference(params: {
  collection: HadithCollectionSlug;
  hadithNumber: string | number;
  reference?: string;
}): HadithReferenceLink {
  const safeNum = sanitizeHadithNumber(params.hadithNumber);
  const label = COLLECTION_LABELS[params.collection] || params.collection;
  const url = safeNum ? resolveHadithCollectionUrl(params.collection, safeNum) : null;

  return {
    collection: params.collection,
    label,
    referenceText: params.reference || `${label} ${safeNum || params.hadithNumber}`,
    url,
    verifiedCollectionNumber: Boolean(safeNum),
  };
}

/**
 * Parses a multi-reference string such as "Sahih al-Bukhari 1, Sahih Muslim 1907"
 * into verified Sunnah.com links without guessing unknown collection numbers.
 */
export function resolveMultipleHadithReferences(referenceText?: string): HadithReferenceLink[] {
  if (!referenceText) return [];

  const patterns: Array<{ regex: RegExp; slug: HadithCollectionSlug }> = [
    { regex: /(?:Sahih\s+al-Bukhari|Bukhari)\s*#?\s*(\d+[a-z]?)/gi, slug: 'bukhari' },
    { regex: /(?:Sahih\s+Muslim|Muslim)\s*#?\s*(\d+[a-z]?)/gi, slug: 'muslim' },
    { regex: /(?:Jami'?\s+at-Tirmidhi|Tirmidhi)\s*#?\s*(\d+[a-z]?)/gi, slug: 'tirmidhi' },
    { regex: /(?:Sunan\s+Abi\s+Dawud|Abu\s+Dawud)\s*#?\s*(\d+[a-z]?)/gi, slug: 'abudawud' },
    { regex: /(?:Sunan\s+an-Nasa'?i|Nasa'?i)\s*#?\s*(\d+[a-z]?)/gi, slug: 'nasai' },
    { regex: /(?:Sunan\s+Ibn\s+Majah|Ibn\s+Majah)\s*#?\s*(\d+[a-z]?)/gi, slug: 'ibnmajah' },
  ];

  const results: HadithReferenceLink[] = [];
  const seen = new Set<string>();

  for (const { regex, slug } of patterns) {
    let match: RegExpExecArray | null;
    while ((match = regex.exec(referenceText)) !== null) {
      const num = match[1];
      const key = `${slug}:${num}`;
      if (seen.has(key)) continue;
      seen.add(key);
      results.push({
        collection: slug,
        label: COLLECTION_LABELS[slug],
        referenceText: `${COLLECTION_LABELS[slug]} ${num}`,
        url: resolveHadithCollectionUrl(slug, num),
        verifiedCollectionNumber: true,
      });
    }
  }

  return results;
}

/**
 * Builds a provider link strictly to HadeethEnc using its provider-specific ID.
 * Never maps HadeethEnc IDs to Sunnah.com Bukhari/Muslim numbering.
 */
export function resolveHadeethEncUrl(providerRecordId: string, language: string = 'en'): string | null {
  const cleanId = String(providerRecordId).trim();
  if (!/^\d+$/.test(cleanId)) return null;
  const safeLang = ['ar', 'en', 'bn', 'hi', 'ur'].includes(language) ? language : 'en';
  const url = `https://hadeethenc.com/${safeLang}/browse/hadith/${encodeURIComponent(cleanId)}`;
  return isHttpsUrl(url) ? url : null;
}

export function resolveQuranEncAyahUrl(sura: number, aya: number, translationKey?: string): string | null {
  if (!Number.isInteger(sura) || sura < 1 || sura > 114) return null;
  if (!Number.isInteger(aya) || aya < 1) return null;
  if (translationKey && /^[a-z0-9_]+$/i.test(translationKey)) {
    return `https://quranenc.com/en/browse/${encodeURIComponent(translationKey)}/${sura}#${aya}`;
  }
  return `https://quranenc.com/en/browse/english_rwwad/${sura}#${aya}`;
}
