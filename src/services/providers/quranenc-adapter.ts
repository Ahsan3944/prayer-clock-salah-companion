import { ALLOWED_AUDIO_KEYS, APP_CONFIG } from '../../config/app-config';
import { QuranAyah, QuranSurahCacheRecord, QuranTranslationMeta } from '../../types';
import { fetchJson } from '../api/api-client';
import { isTranslationEditionEnabled } from '../content/quarantine-registry';
import { applyZakaria5541FootnoteCorrection } from '../content/provider-corrections';
import { getQuranSurah, saveContentPack, saveQuranSurah } from '../storage';
import { getSurahMeta } from '../../data/surahs-meta';

/**
 * Verified initial translation catalog (checked live against quranenc.com/api/v1/translations/list).
 * bengali_zakaria is authorized by IslamHouse (2026-12-28) with a narrowly scoped
 * presentation-layer footnote realignment for Surah 55:41-42 (see provider-corrections.ts).
 */
export const DEFAULT_QURAN_TRANSLATIONS: QuranTranslationMeta[] = [
  {
    key: 'bengali_rwwad',
    languageCode: 'bn',
    title: 'Bengali — Rowwad Translation Center',
    description: 'Verified Bengali translation by Rowwad Translation Center (QuranEnc).',
    direction: 'ltr',
    version: '1.1.4',
    audioSupported: ALLOWED_AUDIO_KEYS.has('bengali_rwwad'),
    enabled: isTranslationEditionEnabled('quranenc', 'bengali_rwwad'),
  },
  {
    key: 'bengali_zakaria',
    languageCode: 'bn',
    title: 'Bengali — Dr. Abu Bakr Muhammad Zakaria',
    description: 'Authorized QuranEnc edition with IslamHouse-confirmed presentation footnote note for Surah 55:41-42.',
    direction: 'ltr',
    version: 'live-api-checked-2026-12-28',
    audioSupported: ALLOWED_AUDIO_KEYS.has('bengali_zakaria'),
    enabled: isTranslationEditionEnabled('quranenc', 'bengali_zakaria'),
  },
  {
    key: 'english_rwwad',
    languageCode: 'en',
    title: 'English — Rowwad Translation Center',
    description: 'Verified English translation by Rowwad Translation Center (QuranEnc).',
    direction: 'ltr',
    version: '1.0.22',
    audioSupported: ALLOWED_AUDIO_KEYS.has('english_rwwad'),
    enabled: isTranslationEditionEnabled('quranenc', 'english_rwwad'),
  },
  {
    key: 'english_saheeh',
    languageCode: 'en',
    title: 'English — Noor International Center',
    description: 'Verified English translation published via QuranEnc.',
    direction: 'ltr',
    version: '1.1.2',
    audioSupported: ALLOWED_AUDIO_KEYS.has('english_saheeh'),
    enabled: isTranslationEditionEnabled('quranenc', 'english_saheeh'),
  },
  {
    key: 'hindi_omari',
    languageCode: 'hi',
    title: 'Hindi — Azizul Haq Al-Omari',
    description: 'Verified Hindi translation published via QuranEnc.',
    direction: 'ltr',
    version: '1.1.5',
    audioSupported: ALLOWED_AUDIO_KEYS.has('hindi_omari'),
    enabled: isTranslationEditionEnabled('quranenc', 'hindi_omari'),
  },
  {
    key: 'urdu_junagarhi',
    languageCode: 'ur',
    title: 'Urdu — Muhammad Junagarhi',
    description: 'Verified Urdu translation supervised by Rowwad Translation Center (QuranEnc).',
    direction: 'rtl',
    version: '1.1.3',
    audioSupported: ALLOWED_AUDIO_KEYS.has('urdu_junagarhi'),
    enabled: isTranslationEditionEnabled('quranenc', 'urdu_junagarhi'),
  },
];

export function getDefaultQuranKeyForLanguage(lang: string): string {
  switch (lang) {
    case 'bn':
      return 'bengali_rwwad';
    case 'hi':
      return 'hindi_omari';
    case 'ur':
      return 'urdu_junagarhi';
    default:
      return 'english_rwwad';
  }
}

export function buildQuranEncAudioUrl(translationKey: string, sura: number, aya: number): string | null {
  if (!ALLOWED_AUDIO_KEYS.has(translationKey)) return null;
  if (!Number.isInteger(sura) || sura < 1 || sura > 114) return null;
  if (!Number.isInteger(aya) || aya < 1) return null;
  const sss = String(sura).padStart(3, '0');
  const aaa = String(aya).padStart(3, '0');
  return `${APP_CONFIG.apis.quranEncAudioBaseUrl}/${encodeURIComponent(translationKey)}/${sss}${aaa}.mp3`;
}

export async function fetchAvailableQuranTranslations(
  signal?: AbortSignal
): Promise<QuranTranslationMeta[]> {
  try {
    const res = await fetchJson<{
      translations?: Array<{
        key: string;
        language_iso_code: string;
        title: string;
        description: string;
        direction: string;
        version: string;
        last_update?: number;
      }>;
    }>(`${APP_CONFIG.apis.quranEncBaseUrl}/translations/list`, { signal, timeoutMs: 8000, maxRetries: 1 });

    if (!res || !Array.isArray(res.translations)) {
      return DEFAULT_QURAN_TRANSLATIONS;
    }

    const wantedLangs = new Set(['en', 'bn', 'hi', 'ur']);
    const list: QuranTranslationMeta[] = res.translations
      .filter((t) => wantedLangs.has(t.language_iso_code) && isTranslationEditionEnabled('quranenc', t.key))
      .map((t) => ({
        key: t.key,
        languageCode: t.language_iso_code,
        title: t.title,
        description: t.description || '',
        direction: t.direction === 'rtl' ? 'rtl' : 'ltr',
        version: t.version || '1.0',
        lastUpdate: t.last_update,
        audioSupported: ALLOWED_AUDIO_KEYS.has(t.key),
        enabled: true,
      }));

    // Include authorized bengali_zakaria entry when omitted from /translations/list
    const zakariaFallback = DEFAULT_QURAN_TRANSLATIONS.find((t) => t.key === 'bengali_zakaria');
    if (
      zakariaFallback &&
      zakariaFallback.enabled &&
      !list.some((item) => item.key === 'bengali_zakaria')
    ) {
      list.push(zakariaFallback);
    }

    return list.length > 0 ? list : DEFAULT_QURAN_TRANSLATIONS;
  } catch {
    return DEFAULT_QURAN_TRANSLATIONS;
  }
}

export async function fetchQuranSurah(
  translationKey: string,
  sura: number,
  options: { forceRefresh?: boolean; saveAsPack?: boolean; signal?: AbortSignal } = {}
): Promise<QuranSurahCacheRecord> {
  if (!isTranslationEditionEnabled('quranenc', translationKey)) {
    throw new Error('This translation edition is disabled pending editorial review.');
  }
  if (!Number.isInteger(sura) || sura < 1 || sura > 114) {
    throw new Error('Invalid Surah number.');
  }

  if (!options.forceRefresh) {
    const cached = await getQuranSurah(translationKey, sura);
    if (cached && cached.ayahs.length > 0) {
      // Apply presentation-layer correction without mutating stored raw cache
      const adjusted = applyZakaria5541FootnoteCorrection(translationKey, sura, cached.ayahs);
      return { ...cached, ayahs: adjusted.ayahs };
    }
  }

  const url = `${APP_CONFIG.apis.quranEncBaseUrl}/translation/sura/${encodeURIComponent(translationKey)}/${sura}`;
  const data = await fetchJson<{
    result?: Array<{
      id: string;
      sura: string;
      aya: string;
      arabic_text: string;
      translation: string;
      footnotes?: string;
    }>;
  }>(url, { signal: options.signal, timeoutMs: 12000, maxRetries: 2 });

  if (!data || !Array.isArray(data.result) || data.result.length === 0) {
    throw new Error('QuranEnc returned an empty Surah payload.');
  }

  // Strictly preserve original Arabic text verbatim without normalization or mutation
  const ayahs: QuranAyah[] = data.result.map((row) => ({
    id: String(row.id),
    sura: Number(row.sura),
    aya: Number(row.aya),
    arabicText: String(row.arabic_text ?? ''),
    translation: String(row.translation ?? ''),
    footnotes: String(row.footnotes ?? '').trim(),
  }));

  const meta = DEFAULT_QURAN_TRANSLATIONS.find((t) => t.key === translationKey);
  const record: QuranSurahCacheRecord = {
    cacheId: `${translationKey}_${sura}`,
    translationKey,
    sura,
    version: meta?.version || '1.0',
    fetchedAt: Date.now(),
    ayahs,
  };

  // Persist original unmodified upstream record separately from presentation corrections
  await saveQuranSurah(record);

  if (options.saveAsPack) {
    const sMeta = getSurahMeta(sura);
    await saveContentPack({
      packId: `quran_${translationKey}_${sura}`,
      type: 'quran_surah',
      title: `${sMeta ? `${sMeta.number}. ${sMeta.nameEn}` : `Surah ${sura}`} (${translationKey})`,
      language: meta?.languageCode || 'en',
      version: record.version,
      provider: 'QuranEnc.com',
      itemCount: ayahs.length,
      estimatedBytes: JSON.stringify(record).length,
      installedAt: Date.now(),
      status: 'installed',
    });
  }

  const adjusted = applyZakaria5541FootnoteCorrection(translationKey, sura, record.ayahs);
  return { ...record, ayahs: adjusted.ayahs };
}
