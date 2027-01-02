import { getSurahMeta } from '../../data/surahs-meta';
import { BUKHARI_BOOKS_INDEX } from '../../data/bukhari-books-index';
import {
  AudioTrack,
  ContentPackMeta,
  PrayerName,
  ReadingHistoryItem,
  SupportedLanguage,
} from '../../types';
import { localizeDigits } from '../prayer-service';
import { getReciterById } from '../providers/quran-audio-adapter';

export interface HomeUiLabels {
  resume: string;
  startReading: string;
  startReadingSubtitle: string;
  savedItems: string;
  savedItemsSubtitle: string;
  ayahLabel: string;
  readFull: string;
  bookLabel: string;
  readAloud: string;
  syntheticTtsLabel: string;
  syntheticTtsNotice: string;
  recordNumberLabel: string;
  legalPendingReview: string;
}

export const UI_LABELS: Record<SupportedLanguage, HomeUiLabels> = {
  en: {
    resume: 'Resume',
    startReading: 'Start Reading',
    startReadingSubtitle: 'Begin Al-Quran from Surah Al-Fatihah',
    savedItems: 'Saved',
    savedItemsSubtitle: 'Bookmarks & Duas',
    ayahLabel: 'Ayah',
    readFull: 'Read Full',
    bookLabel: 'Book',
    readAloud: 'Read Aloud',
    syntheticTtsLabel: 'Device Read Aloud (Synthetic)',
    syntheticTtsNotice: 'Device Read Aloud (synthetic voice) — not an official recording.',
    recordNumberLabel: 'Record',
    legalPendingReview: 'Draft pending human and legal review — not legal certification.',
  },
  bn: {
    resume: 'পুনরায় পড়ুন',
    startReading: 'পড়া শুরু করুন',
    startReadingSubtitle: 'সূরা আল-ফাতিহা থেকে আল-কুরআন শুরু করুন',
    savedItems: 'সংরক্ষিত',
    savedItemsSubtitle: 'বুকমার্ক ও দুআ',
    ayahLabel: 'আয়াত',
    readFull: 'সম্পূর্ণ পড়ুন',
    bookLabel: 'অধ্যায়',
    readAloud: 'পড়ে শোনান',
    syntheticTtsLabel: 'ডিভাইসের কৃত্রিম কণ্ঠ',
    syntheticTtsNotice: 'এটি ডিভাইসের কৃত্রিম কণ্ঠ — এটি কোনো অফিসিয়াল রেকর্ডিং নয়।',
    recordNumberLabel: 'নম্বর',
    legalPendingReview: 'খসড়াটি মানবিক ও আইনি পর্যালোচনার অপেক্ষায় — এটি আইনি সনদ নয়।',
  },
  hi: {
    resume: 'फिर से पढ़ें',
    startReading: 'पढ़ना शुरू करें',
    startReadingSubtitle: 'सूरह अल-फ़ातिहा से अल-क़ुरआन शुरू करें',
    savedItems: 'सहेजे गए',
    savedItemsSubtitle: 'बुकमार्क और दुआ',
    ayahLabel: 'आयत',
    readFull: 'पूरा पढ़ें',
    bookLabel: 'किताब',
    readAloud: 'पढ़कर सुनाएँ',
    syntheticTtsLabel: 'डिवाइस वॉयस (सिंथेटिक)',
    syntheticTtsNotice: 'यह डिवाइस की सिंथेटिक आवाज़ है — आधिकारिक रिकॉर्डिंग नहीं।',
    recordNumberLabel: 'क्रमांक',
    legalPendingReview: 'यह मसौदा मानवीय और कानूनी समीक्षा के अधीन है — कानूनी प्रमाणन नहीं।',
  },
  ur: {
    resume: 'وہیں سے پڑھیں',
    startReading: 'پڑھنا شروع کریں',
    startReadingSubtitle: 'سورہ الفاتحہ سے القرآن شروع کریں',
    savedItems: 'محفوظ شدہ',
    savedItemsSubtitle: 'بک مارکس اور دعائیں',
    ayahLabel: 'آیت',
    readFull: 'مکمل پڑھیں',
    bookLabel: 'کتاب',
    readAloud: 'پڑھ کر سنائیں',
    syntheticTtsLabel: 'ڈیوائس آواز (مصنوعی)',
    syntheticTtsNotice: 'یہ ڈیوائس کی مصنوعی آواز ہے — سرکاری ریکارڈنگ نہیں۔',
    recordNumberLabel: 'نمبر',
    legalPendingReview: 'یہ مسودہ انسانی اور قانونی جائزے کے زیر التوا ہے — قانونی تصدیق نہیں۔',
  },
  ar: {
    resume: 'استئناف',
    startReading: 'ابدأ القراءة',
    startReadingSubtitle: 'ابدأ قراءة القرآن من سورة الفاتحة',
    savedItems: 'المحفوظات',
    savedItemsSubtitle: 'المفضلة والأدعية',
    ayahLabel: 'آية',
    readFull: 'اقرأ كاملاً',
    bookLabel: 'كتاب',
    readAloud: 'قراءة صوتية',
    syntheticTtsLabel: 'صوت الجهاز (اصطناعي)',
    syntheticTtsNotice: 'صوت الجهاز الاصطناعي — وليس تسجيلاً رسمياً.',
    recordNumberLabel: 'رقم',
    legalPendingReview: 'هذه المسودة بانتظار المراجعة البشرية والقانونية وليست شهادة قانونية.',
  },
};

export interface EditionDisplayMeta {
  short: Record<SupportedLanguage, string>;
  full: Record<SupportedLanguage, string>;
}

const TRANSLATION_EDITION_LABELS: Record<string, EditionDisplayMeta> = {
  bengali_rwwad: {
    short: {
      en: 'Bengali · Rowwad',
      bn: 'বাংলা · রাওয়াদ',
      hi: 'बंगाली · रव्वाद',
      ur: 'بنگالی · رواد',
      ar: 'البنغالية · رواد',
    },
    full: {
      en: 'Bengali — Rowwad Translation Center',
      bn: 'বাংলা — রাওয়াদ ট্রান্সলেশন সেন্টার',
      hi: 'बंगाली — रव्वाद ट्रांसलेशन सेंटर',
      ur: 'بنگالی — رواد ٹرانسلیشن سینٹر',
      ar: 'البنغالية — مركز رواد للترجمة',
    },
  },
  bengali_zakaria: {
    short: {
      en: 'Bengali · Dr. Zakaria',
      bn: 'বাংলা · ড. জাকারিয়া',
      hi: 'बंगाली · डॉ. ज़करिया',
      ur: 'بنگالی · ڈاکٹر زکریا',
      ar: 'البنغالية · د. زكريا',
    },
    full: {
      en: 'Bengali — Dr. Abu Bakr Muhammad Zakaria',
      bn: 'বাংলা — ড. আবু বকর মুহাম্মাদ জাকারিয়া',
      hi: 'बंगाली — डॉ. अबू बक्र मुहम्मद ज़करिया',
      ur: 'بنگالی — ڈاکٹر ابو بکر محمد زکریا',
      ar: 'البنغالية — د. أبو بكر محمد زكريا',
    },
  },
  english_rwwad: {
    short: {
      en: 'English · Rowwad',
      bn: 'ইংরেজি · রাওয়াদ',
      hi: 'अंग्रेज़ी · रव्वाद',
      ur: 'انگریزی · رواد',
      ar: 'الإنجليزية · رواد',
    },
    full: {
      en: 'English — Rowwad Translation Center',
      bn: 'ইংরেজি — রাওয়াদ ট্রান্সলেশন সেন্টার',
      hi: 'अंग्रेज़ी — रव्वाद ट्रांसलेशन सेंटर',
      ur: 'انگریزی — رواد ٹرانسلیشن سینٹر',
      ar: 'الإنجليزية — مركز رواد للترجمة',
    },
  },
  english_saheeh: {
    short: {
      en: 'English · Saheeh Int.',
      bn: 'ইংরেজি · সহীহ ইন্টারন্যাশনাল',
      hi: 'अंग्रेज़ी · सहीह इंटरनेशनल',
      ur: 'انگریزی · صحیح انٹرنیشنل',
      ar: 'الإنجليزية · صحيح إنترناشيونال',
    },
    full: {
      en: 'English — Saheeh International',
      bn: 'ইংরেজি — সহীহ ইন্টারন্যাশনাল',
      hi: 'अंग्रेज़ी — सहीह इंटरनेशनल',
      ur: 'انگریزی — صحیح انٹرنیشنل',
      ar: 'الإنجليزية — صحيح إنترناشيونال',
    },
  },
  english_hilali_khan: {
    short: {
      en: 'English · Hilali & Khan',
      bn: 'ইংরেজি · হিলালি ও খান',
      hi: 'अंग्रेज़ी · हिलाली व ख़ान',
      ur: 'انگریزی · ہلالی و خان',
      ar: 'الإنجليزية · الهلالي وخان',
    },
    full: {
      en: 'English — Muhsin Khan & Al-Hilali',
      bn: 'ইংরেজি — মুহসিন খান ও আল-হিলালি',
      hi: 'अंग्रेज़ी — मुहसिन ख़ान व अल-हिलाली',
      ur: 'انگریزی — محسن خان اور الہلالی',
      ar: 'الإنجليزية — الهلالي ومحسن خان',
    },
  },
  hindi_omari: {
    short: {
      en: 'Hindi · Al-Omari',
      bn: 'হিন্দি · আল-ওমারী',
      hi: 'हिन्दी · अल-ओमरी',
      ur: 'ہندی · العمری',
      ar: 'الهندية · العمري',
    },
    full: {
      en: 'Hindi — Azizul Haq Al-Omari',
      bn: 'হিন্দি — আজিজুল হক আল-ওমারী',
      hi: 'हिन्दी — अज़ीज़ुल हक़ अल-ओमरी',
      ur: 'ہندی — عزیز الحق العمری',
      ar: 'الهندية — عزيز الحق العمري',
    },
  },
  urdu_junagarhi: {
    short: {
      en: 'Urdu · Junagarhi',
      bn: 'উর্দু · জুনাগড়ী',
      hi: 'उर्दू · जूनागढ़ी',
      ur: 'اردو · جوناگڑھی',
      ar: 'الأردية · جوناغري',
    },
    full: {
      en: 'Urdu — Muhammad Junagarhi',
      bn: 'উর্দু — মুহাম্মাদ জুনাগড়ী',
      hi: 'उर्दू — मुहम्मद जूनागढ़ी',
      ur: 'اردو — محمد جوناگڑھی',
      ar: 'الأردية — محمد جوناغري',
    },
  },
  french_rashid: {
    short: {
      en: 'French · Rashid Maash',
      bn: 'ফরাসি · রাশিদ মাআশ',
      hi: 'फ़्रेंच · राशिद मआश',
      ur: 'فرانسیسی · راشد معاش',
      ar: 'الفرنسية · راشد معاش',
    },
    full: {
      en: 'French — Rashid Maash',
      bn: 'ফরাসি — রাশিদ মাআশ',
      hi: 'फ़्रेंच — राशिद मआश',
      ur: 'فرانسیسی — راشد معاش',
      ar: 'الفرنسية — راشد معاش',
    },
  },
};

/**
 * Formats a QuranEnc translation key into a clean, localized, human-readable label.
 * Never returns raw snake_case keys like `bengali_rwwad`.
 */
export function formatTranslationEditionLabel(
  keyOrRaw: string | undefined | null,
  lang: SupportedLanguage,
  variant: 'short' | 'full' = 'short'
): string {
  if (!keyOrRaw) return '';
  const normalized = keyOrRaw.trim().toLowerCase();
  const entry = TRANSLATION_EDITION_LABELS[normalized];
  if (entry) {
    return entry[variant][lang] || entry[variant].en;
  }

  // Fallback: turn any unexpected snake_case edition ID into Title Case without underscores
  return keyOrRaw
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

/**
 * Returns the localized display name for a Surah number (1..114).
 * Uses verified localized metadata where present (Bengali, Arabic, English transliteration).
 */
export function formatSurahName(surahNumber: number, lang: SupportedLanguage): string {
  const meta = getSurahMeta(surahNumber);
  if (!meta) return String(surahNumber);
  if (lang === 'bn') return meta.nameBn;
  if (lang === 'ar') return meta.nameAr;
  return meta.nameEn;
}

/**
 * Returns the localized Juz/Para label (1..30).
 */
export function formatJuzLabel(
  juzNumber: number,
  lang: SupportedLanguage,
  localizedNumerals = false
): string {
  const n = localizeDigits(juzNumber, lang, localizedNumerals);
  switch (lang) {
    case 'bn': return `পারা ${n}`;
    case 'hi': return `पारा ${n}`;
    case 'ur': return `پارہ ${n}`;
    case 'ar': return `الجزء ${n}`;
    default: return `Juz ${n}`;
  }
}

/**
 * Returns the localized prayer name across all 5 supported languages.
 */
export function formatPrayerName(name: PrayerName, lang: SupportedLanguage): string {
  const map: Record<PrayerName, Record<SupportedLanguage, string>> = {
    Fajr: { en: 'Fajr', bn: 'ফজর', hi: 'फ़ज्र', ur: 'فجر', ar: 'الفجر' },
    Sunrise: { en: 'Sunrise', bn: 'সূর্যোদয়', hi: 'सूर्योदय', ur: 'طلوع آفتاب', ar: 'الشروق' },
    Dhuhr: { en: 'Dhuhr', bn: 'যোহর', hi: 'ज़ुहर', ur: 'ظہر', ar: 'الظهر' },
    Asr: { en: 'Asr', bn: 'আসর', hi: 'अस्र', ur: 'عصر', ar: 'العصر' },
    Maghrib: { en: 'Maghrib', bn: 'মাগরিব', hi: 'मग़रिब', ur: 'مغرب', ar: 'المغرب' },
    Isha: { en: 'Isha', bn: 'ইশা', hi: 'इशा', ur: 'عشاء', ar: 'العشاء' },
  };
  return map[name]?.[lang] || map[name]?.en || name;
}

/**
 * Formats a compact Quran reference such as "Al-Baqarah — 2:4" (en) or "আল-বাকারা — 2:4" (bn).
 */
export function formatQuranContinueRef(
  surah: number,
  ayah: number | undefined,
  lang: SupportedLanguage,
  localizedNumerals = false
): string {
  const name = formatSurahName(surah, lang);
  const sStr = localizeDigits(surah, lang, localizedNumerals);
  if (typeof ayah === 'number' && ayah >= 1) {
    const aStr = localizeDigits(ayah, lang, localizedNumerals);
    return `${name} — ${sStr}:${aStr}`;
  }
  return `${sStr}. ${name}`;
}

/**
 * Resolves a LastListeningState button label strictly from stable IDs (sura, aya)
 * using the active UI language — ignoring any stale localized title baked in storage.
 */
export function formatLastListeningLabel(
  state: { sura?: number; aya?: number; title: string },
  lang: SupportedLanguage,
  localizedNumerals = false
): string {
  if (typeof state.sura === 'number' && state.sura >= 1 && state.sura <= 114) {
    return formatQuranContinueRef(state.sura, state.aya || 1, lang, localizedNumerals);
  }
  return sanitizeRawEditionKeysInText(state.title, lang);
}

/**
 * Resolves an AudioTrack title dynamically using the active UI language so switching
 * languages during active playback updates the mini-player immediately.
 */
export function formatAudioTrackTitle(
  track: Pick<AudioTrack, 'sura' | 'aya' | 'title'>,
  lang: SupportedLanguage,
  localizedNumerals = false
): string {
  if (typeof track.sura === 'number' && track.sura >= 1 && track.sura <= 114) {
    return formatQuranContinueRef(track.sura, track.aya, lang, localizedNumerals);
  }
  return sanitizeRawEditionKeysInText(track.title, lang);
}

/**
 * Resolves an AudioTrack subtitle dynamically (reciter name or localized translation edition).
 */
export function formatAudioTrackSubtitle(
  track: Pick<AudioTrack, 'kind' | 'reciterId' | 'translationKey' | 'subtitle'>,
  lang: SupportedLanguage
): string {
  if (track.kind === 'quran_recitation' && track.reciterId) {
    return getReciterById(track.reciterId).name;
  }
  if (track.translationKey) {
    return formatTranslationEditionLabel(track.translationKey, lang, 'short');
  }
  return sanitizeRawEditionKeysInText(track.subtitle, lang);
}

/**
 * Resolves an offline downloaded ContentPack title dynamically from its stable packId
 * (e.g. `quran_bengali_rwwad_2`) without displaying stale language strings or raw edition keys.
 */
export function formatContentPackTitle(
  pack: Pick<ContentPackMeta, 'packId' | 'type' | 'title'>,
  lang: SupportedLanguage,
  localizedNumerals = false
): string {
  if (pack.type === 'quran_surah' && pack.packId.startsWith('quran_')) {
    const match = pack.packId.match(/^quran_(.+)_(\d+)$/);
    if (match) {
      const editionKey = match[1];
      const surahNum = Number(match[2]);
      if (surahNum >= 1 && surahNum <= 114) {
        const sNum = localizeDigits(surahNum, lang, localizedNumerals);
        const sName = formatSurahName(surahNum, lang);
        const edLabel = formatTranslationEditionLabel(editionKey, lang, 'short');
        return `${sNum}. ${sName} · ${edLabel}`;
      }
    }
  }
  return sanitizeRawEditionKeysInText(pack.title, lang);
}

/**
 * Replaces raw provider/edition identifiers (e.g., `bengali_rwwad`) inside a subtitle string.
 * Useful for migrating legacy saved ReadingHistoryItem records dynamically at render time.
 */
export function sanitizeRawEditionKeysInText(text: string, lang: SupportedLanguage): string {
  if (!text) return '';
  let result = text;
  for (const key of Object.keys(TRANSLATION_EDITION_LABELS)) {
    if (result.includes(key)) {
      result = result.split(key).join(formatTranslationEditionLabel(key, lang, 'short'));
    }
  }
  return result;
}

const KNOWN_EDITION_KEY_RE =
  /\b(bengali_rwwad|bengali_zakaria|english_rwwad|english_saheeh|english_hilali_khan|hindi_omari|urdu_junagarhi|french_rashid)\b/i;

/**
 * Safely migrates legacy ReadingHistoryItem records without deleting or discarding them.
 * Extracts stable identifiers (surah, ayah, translationKey) from legacy IDs/titles/subtitles
 * when structured fields are missing.
 */
export function migrateLegacyReadingHistory(item: ReadingHistoryItem): ReadingHistoryItem {
  if (!item) return item;
  let surah = item.surah;
  let ayah = item.ayah;
  let translationKey = item.translationKey;

  if (item.kind === 'quran') {
    if (!surah && item.id) {
      const idMatch = item.id.match(/^quran:(\d+)(?::(\d+))?$/);
      if (idMatch) {
        surah = Number(idMatch[1]);
        if (!ayah && idMatch[2]) ayah = Number(idMatch[2]);
      }
    }
    if (!surah && item.title) {
      const numMatch = item.title.match(/^(\d{1,3})\./);
      if (numMatch) {
        const parsed = Number(numMatch[1]);
        if (parsed >= 1 && parsed <= 114) surah = parsed;
      }
    }
    if (!translationKey && item.subtitle) {
      const keyMatch = item.subtitle.match(KNOWN_EDITION_KEY_RE);
      if (keyMatch) translationKey = keyMatch[1].toLowerCase();
    }
  }

  return {
    ...item,
    ...(surah ? { surah } : {}),
    ...(ayah ? { ayah } : {}),
    ...(translationKey ? { translationKey } : {}),
  };
}

export interface FormattedReadingHistory {
  title: string;
  subtitle: string;
  ayahBadge?: string;
}

/**
 * Formats a ReadingHistoryItem cleanly for UI display (Home Continue Reading card, etc.)
 * using the active UI language and ignoring stale saved localized Surah names.
 */
export function formatReadingHistoryDisplay(
  rawItem: ReadingHistoryItem,
  lang: SupportedLanguage,
  localizedNumerals: boolean
): FormattedReadingHistory {
  const item = migrateLegacyReadingHistory(rawItem);
  const labels = UI_LABELS[lang] || UI_LABELS.en;
  const fmt = (n: number | string) => localizeDigits(n, lang, localizedNumerals);

  if (item.kind === 'quran' && item.surah) {
    const meta = getSurahMeta(item.surah);
    const localizedName = formatSurahName(item.surah, lang);
    const title = `${fmt(item.surah)}. ${localizedName}`;

    // Resolve edition key either from structured field or legacy subtitle string
    const matchedKey =
      item.translationKey || item.subtitle.match(KNOWN_EDITION_KEY_RE)?.[1] || '';
    const editionLabel = matchedKey ? formatTranslationEditionLabel(matchedKey, lang, 'short') : '';

    const parts: string[] = [];
    if (meta && lang !== 'ar') parts.push(meta.nameAr);
    if (editionLabel) parts.push(editionLabel);
    const ayahBadge =
      typeof item.ayah === 'number' && item.ayah >= 1
        ? `${labels.ayahLabel} ${fmt(item.ayah)}`
        : undefined;
    if (ayahBadge) parts.push(ayahBadge);

    return {
      title,
      subtitle: parts.length > 0 ? parts.join(' · ') : sanitizeRawEditionKeysInText(item.subtitle, lang),
      ayahBadge,
    };
  }

  if (item.kind === 'bukhari' && item.bookNumber) {
    const bookMeta = BUKHARI_BOOKS_INDEX.find((b) => b.bookNumber === item.bookNumber);
    const localizedBookTitle = bookMeta
      ? (lang === 'bn' && bookMeta.titleBn) ||
        (lang === 'ur' && bookMeta.titleUr) ||
        (lang === 'hi' && bookMeta.titleHi) ||
        (lang === 'ar' && bookMeta.titleAr) ||
        bookMeta.titleEn
      : item.title;
    const baseSub = `${labels.bookLabel} ${fmt(item.bookNumber)}`;
    const cleanedSub =
      typeof item.hadithNumber === 'number' && item.hadithNumber >= 1
        ? `${baseSub} · #${fmt(item.hadithNumber)}`
        : item.subtitle.replace(/^Book\s+(\d+)/i, baseSub);
    return {
      title: localizedBookTitle || item.title,
      subtitle: sanitizeRawEditionKeysInText(cleanedSub, lang),
    };
  }

  if (item.kind === 'hadeethenc' && item.providerRecordId) {
    const cleanedSub = item.subtitle.replace(
      /\bID\s+(\d+)\b/i,
      `${labels.recordNumberLabel} ${fmt(item.providerRecordId)}`
    );
    return {
      title: item.title,
      subtitle: sanitizeRawEditionKeysInText(cleanedSub, lang),
    };
  }

  return {
    title: item.title,
    subtitle: sanitizeRawEditionKeysInText(item.subtitle, lang),
  };
}

/**
 * Localizes classical Hadith and Dua grading labels across all 5 app languages.
 */
export function localizeHadithGrade(rawGrade: string | undefined | null, lang: SupportedLanguage): string {
  if (!rawGrade) return '';
  const g = rawGrade.trim().toLowerCase();

  const map: Record<string, Record<SupportedLanguage, string>> = {
    sahih: {
      en: 'Sahih',
      bn: 'সহীহ',
      hi: 'सहीह',
      ur: 'صحیح',
      ar: 'صحيح',
    },
    authentic: {
      en: 'Authentic',
      bn: 'সহীহ',
      hi: 'सहीह',
      ur: 'صحیح',
      ar: 'صحيح',
    },
    hasan: {
      en: 'Hasan',
      bn: 'হাসান',
      hi: 'हसन',
      ur: 'حسن',
      ar: 'حسن',
    },
    weak: {
      en: 'Weak (Da‘if)',
      bn: 'দুর্বল (যঈফ)',
      hi: 'कमज़ोर (ज़ईफ़)',
      ur: 'ضعیف',
      ar: 'ضعيف',
    },
    'muttafaq alayh': {
      en: 'Muttafaq Alayh',
      bn: 'মুত্তাফাকুন আলাইহি',
      hi: 'मुत्तफ़क़ अलैह',
      ur: 'متفق علیہ',
      ar: 'متفق عليه',
    },
    quran: {
      en: 'Quran',
      bn: 'কুরআন',
      hi: 'क़ुरआन',
      ur: 'قرآن',
      ar: 'قرآن',
    },
    'mixed / compound': {
      en: 'Mixed / Two Narrations',
      bn: 'মিশ্র / দুটি বর্ণনা',
      hi: 'मिश्रित / दो रिवायतें',
      ur: 'مخلوط / دو روایات',
      ar: 'مركّب / روايتان',
    },
  };

  if (map[g]) return map[g][lang] || map[g].en;
  if (g.includes('weak') || g.includes("da'if") || g.includes('daif') || g.includes('ضعيف') || g.includes('যঈফ')) {
    return map.weak[lang] || map.weak.en;
  }
  if (g.includes('muttafaq') || g.includes('متفق')) {
    return map['muttafaq alayh'][lang] || map['muttafaq alayh'].en;
  }
  if (g.includes('authentic') || g.includes('sahih') || g.includes('صحيح') || g.includes('সহীহ')) {
    return map.sahih[lang] || map.sahih.en;
  }
  if (g.includes('hasan') || g.includes('حسن') || g.includes('হাসান')) {
    return map.hasan[lang] || map.hasan.en;
  }
  if (g.includes('quran') || g.includes('قرآن') || g.includes('কুরআন')) {
    return map.quran[lang] || map.quran.en;
  }

  return rawGrade;
}
