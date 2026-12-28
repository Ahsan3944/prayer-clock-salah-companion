import { ALLOWED_AUDIO_KEYS, APP_CONFIG } from '../../config/app-config';
import { AudioPlaybackMode, AudioTrack, QuranAyah, SupportedLanguage } from '../../types';
import { fetchJson } from '../api/api-client';
import { getSurahMeta } from '../../data/surahs-meta';
import {
  Mp3QuranSurahMeta,
  fetchMp3QuranSurahMeta,
} from '../audio/recitation-timing-service';

export interface ArabicReciterMeta {
  id: string;
  name: string;
  nameAr: string;
  style: string;
  provider: 'everyayah' | 'mp3quran';
  everyAyahFolder: string;
  mp3QuranCode: string | null;
  /** True only when live MP3Quran v4 metadata matches this exact Murattal reciter with ayah/word/letter timings */
  syncSupported: boolean;
  bitrateLabel: string;
  attribution: string;
}

/**
 * Verified live on 2026-12-28 (HTTPS, CORS *, no auth).
 * Streaming on demand only — no audio files bundled in repository.
 *
 * MP3Quran v4 syncSupported reciters confirmed with timings: ["ayah","word","letter","phoneme"]:
 * - mahmoud-husary/r1  (https://server13.mp3quran.net/husr/{sss}.mp3)
 * - mishary-alafasy/r1 (https://server8.mp3quran.net/afs/{sss}.mp3)
 * - muhammad-minshawi/r1 (https://server10.mp3quran.net/minsh/{sss}.mp3)
 *
 * abdulbasit_64 on EveryAyah is Murattal while MP3Quran r1 is Mojawwad -> kept syncSupported: false
 * so mismatched timestamps are never applied.
 * abdulrahman-alsudais/r1 returned 404 on MP3Quran -> syncSupported: false.
 */
export const VERIFIED_ARABIC_RECITERS: ArabicReciterMeta[] = [
  {
    id: 'husary_128',
    name: 'Mahmoud Khalil Al-Hussary',
    nameAr: 'محمود خليل الحصري',
    style: 'Murattal',
    provider: 'mp3quran',
    everyAyahFolder: 'Husary_128kbps',
    mp3QuranCode: 'mahmoud-husary/r1',
    syncSupported: true,
    bitrateLabel: 'MP3Quran Sync · EveryAyah 128k',
    attribution: 'MP3Quran.net · EveryAyah.com',
  },
  {
    id: 'alafasy_128',
    name: 'Mishary Rashid Alafasy',
    nameAr: 'مشاري راشد العفاسي',
    style: 'Murattal',
    provider: 'mp3quran',
    everyAyahFolder: 'Alafasy_128kbps',
    mp3QuranCode: 'mishary-alafasy/r1',
    syncSupported: true,
    bitrateLabel: 'MP3Quran Sync · EveryAyah 128k',
    attribution: 'MP3Quran.net · EveryAyah.com',
  },
  {
    id: 'minshawi_128',
    name: 'Mohamed Siddiq Al-Minshawi',
    nameAr: 'محمد صديق المنشاوي',
    style: 'Murattal',
    provider: 'mp3quran',
    everyAyahFolder: 'Minshawy_Murattal_128kbps',
    mp3QuranCode: 'muhammad-minshawi/r1',
    syncSupported: true,
    bitrateLabel: 'MP3Quran Sync · EveryAyah 128k',
    attribution: 'MP3Quran.net · EveryAyah.com',
  },
  {
    id: 'abdulbasit_64',
    name: 'Abdul Basit Abdus Samad',
    nameAr: 'عبدالباسط عبدالصمد',
    style: 'Murattal',
    provider: 'everyayah',
    everyAyahFolder: 'Abdul_Basit_Murattal_64kbps',
    mp3QuranCode: null,
    syncSupported: false,
    bitrateLabel: '64 kbps',
    attribution: 'EveryAyah.com',
  },
  {
    id: 'sudais_192',
    name: 'Abdur-Rahman As-Sudais',
    nameAr: 'عبدالرحمن السديس',
    style: 'Murattal',
    provider: 'everyayah',
    everyAyahFolder: 'Abdurrahmaan_As-Sudais_192kbps',
    mp3QuranCode: null,
    syncSupported: false,
    bitrateLabel: '192 kbps',
    attribution: 'EveryAyah.com',
  },
];

export interface LanguageDisplayOption {
  code: SupportedLanguage;
  nativeName: string;
  englishName: string;
  direction: 'ltr' | 'rtl';
  defaultTranslationKey: string;
  hasRecordedTranslationAudio: boolean;
  ttsLocaleCandidates: string[];
}

/**
 * Simple native display labels for reader dropdowns (no codes, publishers, or versions).
 */
export const QURAN_LANGUAGE_OPTIONS: LanguageDisplayOption[] = [
  {
    code: 'bn',
    nativeName: 'বাংলা',
    englishName: 'Bengali',
    direction: 'ltr',
    defaultTranslationKey: 'bengali_rwwad',
    hasRecordedTranslationAudio: false,
    ttsLocaleCandidates: ['bn-BD', 'bn-IN', 'bn'],
  },
  {
    code: 'en',
    nativeName: 'English',
    englishName: 'English',
    direction: 'ltr',
    defaultTranslationKey: 'english_rwwad',
    hasRecordedTranslationAudio: true,
    ttsLocaleCandidates: ['en-IN', 'en-GB', 'en-US', 'en'],
  },
  {
    code: 'hi',
    nativeName: 'हिन्दी',
    englishName: 'Hindi',
    direction: 'ltr',
    defaultTranslationKey: 'hindi_omari',
    hasRecordedTranslationAudio: false,
    ttsLocaleCandidates: ['hi-IN', 'hi'],
  },
  {
    code: 'ur',
    nativeName: 'اردو',
    englishName: 'Urdu',
    direction: 'rtl',
    defaultTranslationKey: 'urdu_junagarhi',
    hasRecordedTranslationAudio: false,
    ttsLocaleCandidates: ['ur-PK', 'ur-IN', 'ur'],
  },
  {
    code: 'ar',
    nativeName: 'العربية',
    englishName: 'Arabic',
    direction: 'rtl',
    defaultTranslationKey: 'english_rwwad',
    hasRecordedTranslationAudio: false, // Arabic uses verified Quran recitation directly
    ttsLocaleCandidates: ['ar-SA', 'ar'],
  },
];

export const RECORDED_QURANENC_AUDIO_KEYS = new Set<string>(['english_rwwad', 'french_rashid']);

export function isQuranEncCombinedAudio(translationKey: string): boolean {
  return RECORDED_QURANENC_AUDIO_KEYS.has(translationKey);
}

export function getShortTranslatorName(fullTitle: string, key: string): string {
  if (key === 'bengali_rwwad' || key === 'english_rwwad') return 'Rowwad';
  if (key === 'bengali_zakaria') return 'Zakaria';
  if (key === 'english_saheeh') return 'Saheeh / Noor';
  if (key === 'hindi_omari') return 'Omari';
  if (key === 'urdu_junagarhi') return 'Junagarhi';
  return fullTitle.replace(/^.*?[-—]\s*/, '').slice(0, 28) || key;
}

export function getLanguageOption(code: string): LanguageDisplayOption {
  return QURAN_LANGUAGE_OPTIONS.find((l) => l.code === code) || QURAN_LANGUAGE_OPTIONS[1];
}

export function getReciterById(reciterId?: string): ArabicReciterMeta {
  return (
    VERIFIED_ARABIC_RECITERS.find((r) => r.id === reciterId) || VERIFIED_ARABIC_RECITERS[0]
  );
}

export function buildEveryAyahUrl(reciterId: string, sura: number, aya: number): string | null {
  if (!Number.isInteger(sura) || sura < 1 || sura > 114) return null;
  if (!Number.isInteger(aya) || aya < 1) return null;
  const reciter = getReciterById(reciterId);
  const sss = String(sura).padStart(3, '0');
  const aaa = String(aya).padStart(3, '0');
  return `${APP_CONFIG.apis.everyAyahBaseUrl}/${reciter.everyAyahFolder}/${sss}${aaa}.mp3`;
}

export function buildQuranEncRecordedAudioUrl(
  translationKey: string,
  sura: number,
  aya: number
): string | null {
  if (!RECORDED_QURANENC_AUDIO_KEYS.has(translationKey) && !ALLOWED_AUDIO_KEYS.has(translationKey)) {
    return null;
  }
  if (!Number.isInteger(sura) || sura < 1 || sura > 114) return null;
  if (!Number.isInteger(aya) || aya < 1) return null;
  const sss = String(sura).padStart(3, '0');
  const aaa = String(aya).padStart(3, '0');
  return `${APP_CONFIG.apis.quranEncAudioBaseUrl}/${encodeURIComponent(translationKey)}/${sss}${aaa}.mp3`;
}

export interface Mp3QuranAyahTiming {
  aya: number;
  startMs: number;
  endMs: number;
}

/**
 * Queries official MP3Quran API v4 for verified millisecond Ayah timings.
 */
export async function fetchMp3QuranAyahTimings(
  recitationCode: string,
  sura: number,
  signal?: AbortSignal
): Promise<Mp3QuranAyahTiming[] | null> {
  if (!Number.isInteger(sura) || sura < 1 || sura > 114) return null;
  try {
    const url = `${APP_CONFIG.apis.mp3QuranBaseUrl}/recitations/${recitationCode}/surahs/${sura}/ayah-timings`;
    const res = await fetchJson<{
      data?: { surah?: number; complete?: boolean; ayahs?: Array<[number, number, number]> };
    }>(url, { signal, timeoutMs: 8000, maxRetries: 1 });
    const rows = res?.data?.ayahs;
    if (!Array.isArray(rows) || rows.length === 0) return null;
    return rows.map(([aya, startMs, endMs]) => ({ aya, startMs, endMs }));
  } catch {
    return null;
  }
}

export function isTtsSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

/**
 * Waits briefly for asynchronous browser voice loading (`voiceschanged`), fixing the common
 * Chrome/Android/Safari bug where `getVoices()` returns [] on initial call.
 */
export function waitForTtsVoices(timeoutMs = 1500): Promise<SpeechSynthesisVoice[]> {
  if (!isTtsSupported()) return Promise.resolve([]);
  const existing = window.speechSynthesis.getVoices?.() || [];
  if (existing.length > 0) return Promise.resolve(existing);

  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.speechSynthesis.removeEventListener?.('voiceschanged', onChanged);
      clearTimeout(timer);
      resolve(window.speechSynthesis.getVoices?.() || []);
    };
    const onChanged = () => finish();
    const timer = setTimeout(finish, timeoutMs);
    window.speechSynthesis.addEventListener?.('voiceschanged', onChanged);
  });
}

/**
 * Returns strictly matching voices for a language (never silently mixes English for Bengali/Hindi/Urdu).
 */
export function listTtsVoicesForLanguage(lang: string): SpeechSynthesisVoice[] {
  if (!isTtsSupported()) return [];
  const voices = window.speechSynthesis.getVoices?.() || [];
  if (voices.length === 0) return [];
  const opt = getLanguageOption(lang);
  const prefixes = opt.ttsLocaleCandidates.map((c) => c.toLowerCase());
  const baseLang = lang.toLowerCase().split('-')[0];

  return voices.filter((v) => {
    const vl = (v.lang || '').toLowerCase();
    return prefixes.some((p) => vl === p || vl.startsWith(`${p}-`)) || vl === baseLang || vl.startsWith(`${baseLang}-`);
  });
}

/**
 * Finds the best matching installed device voice for `lang`.
 * Returns null if no matching language voice is installed — NEVER substitutes English for bn/hi/ur.
 */
export function findBestTtsVoice(
  lang: string,
  preferredVoiceUri?: string | null
): SpeechSynthesisVoice | null {
  if (!isTtsSupported()) return null;
  const voices = window.speechSynthesis.getVoices?.() || [];
  if (!voices || voices.length === 0) return null;

  const matching = listTtsVoicesForLanguage(lang);
  if (matching.length === 0) return null;

  if (preferredVoiceUri) {
    const exactPref = matching.find((v) => v.voiceURI === preferredVoiceUri);
    if (exactPref) return exactPref;
  }

  const opt = getLanguageOption(lang);
  for (const candidate of opt.ttsLocaleCandidates) {
    const lower = candidate.toLowerCase();
    const exact = matching.find((v) => v.lang.toLowerCase() === lower);
    if (exact) return exact;
    const prefix = matching.find((v) => v.lang.toLowerCase().startsWith(lower));
    if (prefix) return prefix;
  }
  return matching[0];
}

export function getTranslationAudioAvailability(translationKey: string, languageCode: string): {
  recordedAvailable: boolean;
  recordedCombinedWithArabic: boolean;
  ttsSupported: boolean;
  matchingVoiceCount: number;
} {
  const recordedAvailable = RECORDED_QURANENC_AUDIO_KEYS.has(translationKey);
  const matchingVoiceCount =
    languageCode !== 'ar' && isTtsSupported() ? listTtsVoicesForLanguage(languageCode).length : 0;
  return {
    recordedAvailable,
    recordedCombinedWithArabic: recordedAvailable && isQuranEncCombinedAudio(translationKey),
    ttsSupported: isTtsSupported() && languageCode !== 'ar',
    matchingVoiceCount,
  };
}

/**
 * Builds a single continuous MP3Quran Surah track bound strictly to verified API metadata.
 * Enables accurate millisecond ayah/word/letter recitation synchronization.
 */
export function buildContinuousSurahTrackFromMeta(params: {
  meta: Mp3QuranSurahMeta;
  reciter: ArabicReciterMeta;
  startSeekSec?: number;
  startAyah?: number;
  uiLanguage: SupportedLanguage;
}): AudioTrack {
  const { meta, reciter, startSeekSec = 0, startAyah = 1, uiLanguage } = params;
  const sMeta = getSurahMeta(meta.surah);
  const surahLabel = sMeta
    ? uiLanguage === 'bn'
      ? sMeta.nameBn
      : uiLanguage === 'ar'
      ? sMeta.nameAr
      : sMeta.nameEn
    : `Surah ${meta.surah}`;
  const totalAyahs = sMeta?.ayahs || undefined;

  return {
    id: `mp3q_${reciter.id}_${meta.surah}_v${meta.catalogueVersion}`,
    kind: 'quran_recitation',
    title: `${surahLabel} — ${meta.surah}:${startAyah}`,
    subtitle: reciter.name,
    url: meta.originalUrl,
    language: 'ar',
    sourceLabel: `Arabic · ${reciter.attribution}`,
    provider: 'mp3quran',
    reciterId: reciter.id,
    mp3QuranCode: meta.recitationCode,
    catalogueVersion: meta.catalogueVersion,
    isContinuousSurah: true,
    sura: meta.surah,
    aya: startAyah,
    totalAyahs,
    phase: 'arabic',
    startSeekSec,
  };
}

/**
 * Dynamically resolves a synchronized MP3Quran continuous Surah track for reciters
 * with confirmed matching Murattal edition metadata. Returns null on network/API miss
 * so playback cleanly falls back to EveryAyah without blocking audio.
 */
export async function resolveSynchronizedSurahTrack(params: {
  sura: number;
  reciterId: string;
  startAyah: number;
  uiLanguage: SupportedLanguage;
  signal?: AbortSignal;
}): Promise<{ track: AudioTrack; meta: Mp3QuranSurahMeta } | null> {
  const reciter = getReciterById(params.reciterId);
  if (!reciter.syncSupported || !reciter.mp3QuranCode) return null;

  const meta = await fetchMp3QuranSurahMeta(reciter.mp3QuranCode, params.sura, params.signal);
  if (!meta || !meta.originalUrl) return null;

  const track = buildContinuousSurahTrackFromMeta({
    meta,
    reciter,
    startAyah: params.startAyah,
    uiLanguage: params.uiLanguage,
  });
  return { track, meta };
}

/**
 * Builds an ordered playback queue of AudioTracks for a Surah starting from `startAyah`.
 * Guarantees Arabic recitation remains available regardless of the selected text language.
 */
export function buildQuranPlaybackQueue(params: {
  sura: number;
  ayahs: QuranAyah[];
  startAyah: number;
  playbackMode: AudioPlaybackMode;
  reciterId: string;
  translationKey: string;
  translationLanguage: string;
  uiLanguage: SupportedLanguage;
  continuousMeta?: Mp3QuranSurahMeta | null;
  continuousStartSeekSec?: number;
}): { tracks: AudioTrack[]; notice?: string } {
  const {
    sura,
    ayahs,
    startAyah,
    playbackMode,
    reciterId,
    translationKey,
    translationLanguage,
    uiLanguage,
    continuousMeta,
    continuousStartSeekSec = 0,
  } = params;

  const meta = getSurahMeta(sura);
  const surahLabel = meta
    ? uiLanguage === 'bn'
      ? meta.nameBn
      : uiLanguage === 'ar'
      ? meta.nameAr
      : meta.nameEn
    : `Surah ${sura}`;
  const reciter = getReciterById(reciterId);
  const totalAyahs = meta?.ayahs || ayahs.length;

  // Prefer continuous MP3Quran synchronized recording for Arabic Recitation mode
  if (
    playbackMode === 'arabic' &&
    continuousMeta &&
    reciter.syncSupported &&
    continuousMeta.recitationCode === reciter.mp3QuranCode &&
    continuousMeta.surah === sura
  ) {
    const track = buildContinuousSurahTrackFromMeta({
      meta: continuousMeta,
      reciter,
      startAyah,
      startSeekSec: continuousStartSeekSec,
      uiLanguage,
    });
    return { tracks: [track] };
  }

  const slice = ayahs.filter((a) => a.aya >= startAyah);
  const tracks: AudioTrack[] = [];
  let notice: string | undefined;

  const hasRecordedTranslation = RECORDED_QURANENC_AUDIO_KEYS.has(translationKey);

  for (const ayah of slice) {
    const arUrl = buildEveryAyahUrl(reciter.id, sura, ayah.aya);
    const trUrl = buildQuranEncRecordedAudioUrl(translationKey, sura, ayah.aya);

    if (playbackMode === 'arabic') {
      if (arUrl) {
        tracks.push({
          id: `ea_${reciter.id}_${sura}_${ayah.aya}`,
          kind: 'quran_recitation',
          title: `${surahLabel} — ${sura}:${ayah.aya}`,
          subtitle: reciter.name,
          url: arUrl,
          language: 'ar',
          sourceLabel: `Arabic · ${reciter.attribution}`,
          provider: 'everyayah',
          reciterId: reciter.id,
          sura,
          aya: ayah.aya,
          totalAyahs,
          phase: 'arabic',
        });
      }
    } else if (playbackMode === 'translation') {
      if (hasRecordedTranslation && trUrl) {
        tracks.push({
          id: `qe_${translationKey}_${sura}_${ayah.aya}`,
          kind: 'quran_translation',
          title: `${surahLabel} — ${sura}:${ayah.aya}`,
          subtitle: getShortTranslatorName(translationKey, translationKey),
          url: trUrl,
          language: translationLanguage,
          sourceLabel: 'QuranEnc.com',
          provider: 'quranenc',
          translationKey,
          isRecordedTranslation: true,
          sura,
          aya: ayah.aya,
          totalAyahs,
          phase: 'translation',
        });
      } else {
        // Fallback cleanly to clearly labeled Arabic recitation if no recorded translation exists
        if (!notice) {
          notice = `No recorded ${getLanguageOption(translationLanguage).nativeName} translation audio; playing Arabic recitation instead.`;
        }
        if (arUrl) {
          tracks.push({
            id: `ea_${reciter.id}_${sura}_${ayah.aya}`,
            kind: 'quran_recitation',
            title: `${surahLabel} — ${sura}:${ayah.aya}`,
            subtitle: reciter.name,
            url: arUrl,
            language: 'ar',
            sourceLabel: `Arabic · ${reciter.attribution}`,
            provider: 'everyayah',
            reciterId: reciter.id,
            sura,
            aya: ayah.aya,
            totalAyahs,
            phase: 'arabic',
          });
        }
      }
    } else if (playbackMode === 'arabic_then_translation') {
      // Avoid duplicating Arabic narration when the recorded QuranEnc track already bundles Arabic
      if (hasRecordedTranslation && trUrl) {
        if (!notice) {
          notice = 'This QuranEnc audio edition already includes Arabic recitation.';
        }
        tracks.push({
          id: `qe_${translationKey}_${sura}_${ayah.aya}`,
          kind: 'quran_translation',
          title: `${surahLabel} — ${sura}:${ayah.aya}`,
          subtitle: getShortTranslatorName(translationKey, translationKey),
          url: trUrl,
          language: translationLanguage,
          sourceLabel: 'QuranEnc.com',
          provider: 'quranenc',
          translationKey,
          isRecordedTranslation: true,
          sura,
          aya: ayah.aya,
          totalAyahs,
          phase: 'translation',
        });
      } else {
        // Clean sequential order: Arabic Ayah N (EveryAyah) -> Translation Device Voice Ayah N
        if (arUrl) {
          tracks.push({
            id: `ea_${reciter.id}_${sura}_${ayah.aya}`,
            kind: 'quran_recitation',
            title: `${surahLabel} — ${sura}:${ayah.aya}`,
            subtitle: reciter.name,
            url: arUrl,
            language: 'ar',
            sourceLabel: `Arabic · ${reciter.attribution}`,
            provider: 'everyayah',
            reciterId: reciter.id,
            sura,
            aya: ayah.aya,
            totalAyahs,
            phase: 'arabic',
          });
        }
        if (isTtsSupported() && ayah.translation.trim()) {
          tracks.push({
            id: `tts_${translationKey}_${sura}_${ayah.aya}`,
            kind: 'tts_reading',
            title: `${surahLabel} — ${sura}:${ayah.aya}`,
            subtitle: `${getLanguageOption(translationLanguage).nativeName} · Device Voice`,
            url: ayah.translation.trim(),
            language: translationLanguage,
            sourceLabel: 'Device Voice (Synthetic)',
            provider: 'tts',
            translationKey,
            sura,
            aya: ayah.aya,
            totalAyahs,
            phase: 'tts',
          });
        }
      }
    } else if (playbackMode === 'tts') {
      if (isTtsSupported() && ayah.translation.trim()) {
        tracks.push({
          id: `tts_${translationKey}_${sura}_${ayah.aya}`,
          kind: 'tts_reading',
          title: `${surahLabel} — ${sura}:${ayah.aya}`,
          subtitle: `${getLanguageOption(translationLanguage).nativeName} · Device Voice`,
          url: ayah.translation.trim(),
          language: translationLanguage,
          sourceLabel: 'Device Voice (Synthetic)',
          provider: 'tts',
          translationKey,
          sura,
          aya: ayah.aya,
          totalAyahs,
          phase: 'tts',
        });
      } else if (!notice) {
        notice = 'Device Read Aloud is not supported in this browser.';
      }
    }
  }

  return { tracks, notice };
}
