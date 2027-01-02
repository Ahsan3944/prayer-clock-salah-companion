import { SupportedLanguage } from '../types';

export type StructuredGradingKind =
  | 'quran'
  | 'sahih'
  | 'hasan'
  | 'mawquf_athar'
  | 'weak_note'
  | 'traditional_compilation'
  | 'madhhab_ruling'
  | 'etiquette';

export interface EducationTableData {
  heading: Record<SupportedLanguage, string>;
  columns: Array<Record<SupportedLanguage, string>>;
  rows: Array<Array<Record<SupportedLanguage, string>>>;
}

export interface EducationStructuredSection {
  title: Record<SupportedLanguage, string>;
  body: Record<SupportedLanguage, string>;
  bullets?: Array<Record<SupportedLanguage, string>>;
}

export interface VerifiedAudioSource {
  id: string;
  /** Primary streamable HTTPS URL (official MP3 transcode or original MP3). */
  url: string;
  /** Optional original fallback URL (e.g. Wikimedia original .ogg). */
  fallbackUrl?: string;
  mimeType: string;
  fallbackMimeType?: string;
  /** Honest scope label: exact_item = single recitation; chapter_recording = multi-dua chapter MP3. */
  scope: 'exact_item' | 'chapter_recording';
  title: Record<SupportedLanguage, string>;
  author: string;
  licenseShort?: string;
  licenseUrl?: string;
  sourcePageUrl: string;
  sourceLabel: string;
  durationLabel?: string;
  isTranscoded?: boolean;
  /** Required honest notice for self-published community recordings without scholar certification. */
  pronunciationReviewNote?: Record<SupportedLanguage, string>;
}

export interface StructuredEducationLesson {
  id: string;
  title: Record<SupportedLanguage, string>;
  subtitle: Record<SupportedLanguage, string>;
  grading: StructuredGradingKind;
  gradingNote?: Record<SupportedLanguage, string>;
  schoolNote?: Record<SupportedLanguage, string>;
  /** Exact Arabic text when sourced from Quran/Hadith/verified athar. Omit if pending or article-only. */
  arabicText?: string;
  transliteration?: Record<SupportedLanguage, string>;
  translation?: Record<SupportedLanguage, string>;
  whenToSay?: Record<SupportedLanguage, string>;
  sections: EducationStructuredSection[];
  table?: EducationTableData;
  references: string[];
  sourceUrl?: string;
  relatedDuaIds?: string[];
  /** Verified real human audio recordings with license/source attribution (never TTS). */
  verifiedAudio?: VerifiedAudioSource[];
  /** Enables the live local prayer times table from AppContext inside this lesson. */
  showLivePrayerTimes?: boolean;
  /** Shows the Hijri 1–3 star reading-navigation legend disclaimer inside this lesson. */
  showHijriStarsLegend?: boolean;
  /** Optional navigation-only highlight (1–3) for Hijri months — NOT a religious reward ranking. */
  navigationStars?: 1 | 2 | 3;
  /** Distinguishes fixed required Salah recitations vs optional surahs/supplications. */
  recitationRole?: 'required' | 'sunnah_wajib' | 'optional';
  searchKeywords: string[];
}
