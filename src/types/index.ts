export type SupportedLanguage = 'en' | 'bn' | 'hi' | 'ur' | 'ar';

export type AsrSchool = 'standard' | 'hanafi'; // standard = Shafi'i/Maliki/Hanbali (1x shadow), hanafi = 2x shadow

export type HighLatitudeRule = 'middle_of_the_night' | 'one_seventh' | 'angle_based';

export type TimeFormat = '12h' | '24h';

export type ThemeMode = 'light' | 'dim' | 'dark' | 'system';

export type ResolvedThemePalette = 'light' | 'dim' | 'dark';

export type TextScale = 'compact' | 'normal' | 'large' | 'xlarge';

export type PrimaryTab = 'home' | 'quran' | 'hadith' | 'dua' | 'more';

export type SecondaryRoute =
  | 'calendar'
  | 'settings'
  | 'downloads'
  | 'library'
  | 'support'
  | 'privacy'
  | 'terms'
  | 'content-policy'
  | 'sources'
  | 'accessibility'
  | 'about'
  | 'faq'
  | 'whats-new';

export type AppRoute = PrimaryTab | SecondaryRoute;

export interface LocationProfile {
  id: string;
  name: string;
  country: string;
  latitude: number;
  longitude: number;
  timezone: string;
  isAutomatic: boolean;
  lastUpdated: number;
}

export interface PrayerMinuteAdjustments {
  Fajr: number;
  Sunrise: number;
  Dhuhr: number;
  Asr: number;
  Maghrib: number;
  Isha: number;
}

export interface PrayerCalculationSettings {
  methodId: number;
  methodName: string;
  asrSchool: AsrSchool;
  highLatitudeRule: HighLatitudeRule;
  hijriOffsetDays: number; // -2 to +2
  timeFormat: TimeFormat;
  showSeconds: boolean;
  vibrationEnabled: boolean;
  audioAdhanEnabled: boolean;
  onlineCalculationEnabled: boolean;
  adjustments?: PrayerMinuteAdjustments;
}

export interface PrayerReminderSettings {
  enabled: boolean;
  offsetMinutes: number; // 0 = at start time, 5/10/15 = minutes before
  prayers: {
    Fajr: boolean;
    Dhuhr: boolean;
    Asr: boolean;
    Maghrib: boolean;
    Isha: boolean;
  };
  soundEnabled: boolean;
}

export type AudioPlaybackMode = 'arabic' | 'translation' | 'arabic_then_translation' | 'tts';
export type AudioRepeatMode = 'off' | 'ayah' | 'queue';
export type AudioProviderId = 'everyayah' | 'quranenc' | 'mp3quran' | 'tts';
export type RecitationHighlightLevel = 'letter' | 'word' | 'ayah' | 'off';
export type GlowIntensity = 'subtle' | 'medium' | 'vivid';
export type HighlightColorPreset = 'gold' | 'emerald' | 'amber';

export interface ContentLanguagePreferences {
  quranTranslationKey: string;
  quranSecondaryTranslationKey: string | null;
  selectedTextLanguage?: SupportedLanguage;
  selectedAudioLanguage?: SupportedLanguage;
  selectedAudioProvider?: AudioProviderId;
  selectedReciter?: string;
  playbackMode?: AudioPlaybackMode;
  autoScroll?: boolean;
  autoNext?: boolean;
  autoNextSurah?: boolean;
  followRecitation?: boolean;
  highlightLevel?: RecitationHighlightLevel;
  glowIntensity?: GlowIntensity;
  highlightColor?: HighlightColorPreset;
  translationFontScale?: number; // 0.85 to 1.5
  arabicLineHeight?: number; // 1.9 to 2.8
  selectedTtsVoiceUri?: string | null;
  repeatMode?: AudioRepeatMode;
  sleepTimerMinutes?: number | null;
  hadithLanguage: SupportedLanguage;
  duaLanguage: SupportedLanguage;
  tafsirLanguage: SupportedLanguage;
  audioLanguage: SupportedLanguage;
  dictionaryLanguage: SupportedLanguage;
  quranViewMode: 'both' | 'arabic' | 'translation' | 'compare';
  showFootnotes: boolean;
  arabicFontScale: number; // 0.85 to 1.6
  focusReadingMode: boolean;
}

export interface AccessibilityPreferences {
  theme: ThemeMode;
  textScale: TextScale;
  easyMode: boolean;
  highContrast: boolean;
  reducedMotion: boolean;
  localizedNumerals: boolean;
}

export type PrayerName = 'Fajr' | 'Sunrise' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha';

export interface PrayerTimesRecord {
  Fajr: string; // HH:mm format
  Sunrise: string;
  Dhuhr: string;
  Asr: string;
  Sunset: string;
  Maghrib: string;
  Isha: string;
  Imsak: string;
  Midnight: string;
}

export interface DailyPrayerTimes {
  compositeId?: string;
  cacheKeyVersion?: string;
  dateString: string; // YYYY-MM-DD
  gregorianDate: {
    day: number;
    month: number;
    year: number;
    monthName: string;
    dayName: string;
  };
  hijriDate: {
    day: number;
    month: number;
    year: number;
    monthNameEn: string;
    monthNameAr: string;
    monthNameLocalized: string;
    designation: string;
    method?: 'umm_al_qura_intl' | 'tabular_arithmetic';
    isCalculated?: boolean;
  };
  timings: PrayerTimesRecord;
  windowEnds: {
    Fajr: string; // Sunrise
    Dhuhr: string; // Asr start
    Asr: string; // Sunset / Maghrib
    Maghrib: string; // Isha start
    Isha: string; // Midnight / Fajr
  };
  locationId: string;
  calculationSource: 'aladhan_api' | 'local_astronomical';
  fetchedAt: number;
}

export interface CurrentPrayerStatus {
  currentPrayer: PrayerName | null;
  currentPrayerStartTime?: string | null;
  currentPrayerEndTime: string | null;
  currentPrayerTimeRemainingMs: number;
  currentPrayerElapsedPercent: number;
  windowEnded?: boolean;
  lastEndedPrayer?: PrayerName | null;
  nextPrayer: PrayerName;
  nextPrayerStartTime: string;
  nextPrayerTimeRemainingMs: number;
  isMakruhTime: boolean;
  makruhReason?: string;
  makruhCode?: 'sunrise' | 'zenith' | 'sunset';
}

export interface HistoricalEvent {
  id: string;
  hijriMonth: number;
  hijriDay: number;
  title: Record<SupportedLanguage, string>;
  description: Record<SupportedLanguage, string>;
  sourceReferences: string[];
  confidence: 'Confirmed' | 'Approximate' | 'Disputed';
  historicalYearHijri?: number;
  historicalYearGregorian?: number;
}

export interface HadithRecord {
  id: string;
  collection: 'bukhari' | 'muslim' | 'abudawud' | 'tirmidhi' | 'nasai' | 'ibnmajah';
  collectionName: Record<SupportedLanguage, string>;
  hadithNumber: string;
  bookNumber?: string;
  chapterTitle: Record<SupportedLanguage, string>;
  arabicText: string;
  translations: Record<SupportedLanguage, string>;
  grading: 'Sahih' | 'Hasan';
  grader: string;
  topics: string[];
  reference: string;
  verified: boolean;
}

export interface DuaAmalRecord {
  id: string;
  title: Record<SupportedLanguage, string>;
  category: 'morning' | 'evening' | 'post_prayer' | 'daily' | 'protection';
  arabicText: string;
  transliteration: string;
  translations: Record<SupportedLanguage, string>;
  meaning: Record<SupportedLanguage, string>;
  sourceReference: string;
  prescribedCount: number | null;
  sunnahVirtue?: Record<SupportedLanguage, string>;
  verified: boolean;
}

export type DuaCategoryId =
  | 'morning_evening'
  | 'sleep_waking'
  | 'home_daily'
  | 'purification'
  | 'food_clothing'
  | 'travel'
  | 'mosque_adhan'
  | 'post_salah'
  | 'health_sick'
  | 'anxiety_protection'
  | 'repentance_gratitude'
  | 'family_marriage'
  | 'knowledge_provision'
  | 'weather_seasons'
  | 'ramadan_hajj'
  | 'quranic_prophets'
  | 'funeral_graveyard';

export type DuaRoutineId = 'morning' | 'evening' | 'bedtime' | 'post_salah';

export type DuaIconKey =
  | 'sun'
  | 'moon'
  | 'home'
  | 'droplets'
  | 'utensils'
  | 'compass'
  | 'landmark'
  | 'sparkles'
  | 'heartPulse'
  | 'shield'
  | 'rotateCcw'
  | 'users'
  | 'bookOpen'
  | 'cloudRain'
  | 'star'
  | 'scroll'
  | 'feather';

export interface DuaCategoryMeta {
  id: DuaCategoryId;
  title: Record<SupportedLanguage, string>;
  description: Record<SupportedLanguage, string>;
  icon: DuaIconKey;
  subcategories: string[];
  order: number;
}

export type DuaVerificationStatus = 'verified' | 'reviewed_with_note' | 'pending_review';
export type DuaGrade = 'Quran' | 'Sahih' | 'Hasan' | 'Muttafaq Alayh';
export type AudioProvenanceKind = 'none' | 'tts_translation_only' | 'verified_recording';

export interface DuaEntry extends DuaAmalRecord {
  categoryId: DuaCategoryId;
  subcategory: string;
  routines?: DuaRoutineId[];
  whenToRecite: Record<SupportedLanguage, string>;
  howToRecite?: Record<SupportedLanguage, string>;
  explanation?: Record<SupportedLanguage, string>;
  collection: string;
  reference: string;
  numberingScheme?: string;
  quranRef?: string;
  grade: DuaGrade;
  grader: string;
  sourceUrl: string;
  translationSource: string;
  translationVersion: string;
  verificationStatus: DuaVerificationStatus;
  audioProvenance: AudioProvenanceKind;
  searchKeywords: string[];
  lastReviewed: string;
  methodVariantLabel?: Record<SupportedLanguage, string>;
}

export type LessonClassification =
  | 'quranic_supplication'
  | 'prophetic_supplication'
  | 'narrated_practice'
  | 'islamic_etiquette'
  | 'permissible_expression';

export interface LessonEntry {
  id: string;
  topicGroup: 'greetings' | 'daily_manners' | 'travel_movement' | 'hygiene_home' | 'worship_quran' | 'relationships' | 'hardship_mercy';
  classification: LessonClassification;
  title: Record<SupportedLanguage, string>;
  situation: Record<SupportedLanguage, string>;
  whatToSayArabic?: string;
  whatToSayTransliteration?: string;
  whatToSayTransliterationByLang?: Partial<Record<SupportedLanguage, string>>;
  responseArabic?: string;
  responseTransliteration?: string;
  responseTransliterationByLang?: Partial<Record<SupportedLanguage, string>>;
  guidance: Record<SupportedLanguage, string>;
  sourceReference: string;
  sourceUrl?: string;
  note?: Record<SupportedLanguage, string>;
  searchKeywords: string[];
  lastReviewed: string;
}

export interface PendingReviewManifestItem {
  id: string;
  topic: string;
  categoryId: DuaCategoryId;
  suggestedReference: string;
  reason: string;
  status: 'pending_review';
}

export interface TasbihSessionItem {
  duaId: string;
  title: string;
  arabicText: string;
  transliteration: string;
  translation: string;
  sourceReference: string;
  targetCount: number;
  currentCount: number;
  isCompleted: boolean;
}

export interface TasbihSession {
  sessionId: string;
  sessionType: 'today_amal' | 'custom';
  items: TasbihSessionItem[];
  currentItemIndex: number;
  status: 'in_progress' | 'completed';
  createdAt: number;
  lastUpdatedAt: number;
}

export interface BukhariBookSummary {
  bookNumber: number;
  titleEn: string;
  titleAr: string;
  titleBn?: string;
  titleUr?: string;
  titleHi?: string;
  startHadithNumber: number;
  endHadithNumber: number;
  totalHadiths: number;
}

export interface BukhariHadithItem {
  hadithNumber: number;
  arabicNumber?: number;
  bookNumber: number;
  arabicText: string;
  englishText: string;
  bengaliText?: string;
  urduText?: string;
  hindiText?: string;
  chapterTitleEn?: string;
  chapterTitleAr?: string;
  chapterTitleBn?: string;
  chapterTitleUr?: string;
  chapterTitleHi?: string;
  grading: 'Sahih';
  inBookReference?: {
    book: number;
    hadith: number;
  };
}

export interface SyncMetadata {
  key: string;
  lastSuccessfulSync: number;
  nextEligibleSync: number;
  provider: string;
  daysCached: number;
  lastError: string | null;
}

export interface QuranTranslationMeta {
  key: string;
  languageCode: string;
  title: string;
  description: string;
  direction: 'ltr' | 'rtl';
  version: string;
  lastUpdate?: number;
  audioSupported: boolean;
  enabled: boolean;
}

export interface QuranAyah {
  id: string;
  sura: number;
  aya: number;
  arabicText: string;
  translation: string;
  footnotes: string;
  originalFootnotes?: string;
  correctionNotice?: string;
  flaggedForReview?: boolean;
}

export interface QuranSurahCacheRecord {
  cacheId: string; // `${translationKey}_${sura}`
  translationKey: string;
  sura: number;
  version: string;
  fetchedAt: number;
  ayahs: QuranAyah[];
}

export interface HadeethEncCategory {
  id: string;
  title: string;
  hadeeths_count: string;
  parent_id: string | null;
}

export interface HadeethEncListItem {
  id: string;
  title: string;
  translations: string[];
}

export interface WordMeaningEntry {
  word: string;
  meaning: string;
}

export interface HadeethEncDetail {
  id: string;
  language: string;
  title: string;
  hadeeth: string;
  attribution: string;
  grade: string;
  explanation: string;
  hints: string[];
  wordsMeanings: WordMeaningEntry[];
  reference?: string;
  translations: string[];
  categories: string[];
  arabicHadeeth?: string;
  arabicAttribution?: string;
  arabicGrade?: string;
  originalProviderGrade?: string;
  originalProviderAttribution?: string;
  fetchedAt: number;
}

export interface ContentPackMeta {
  packId: string;
  type: 'quran_surah' | 'quran_full' | 'bukhari_book' | 'hadeeth_category';
  title: string;
  language: string;
  version: string;
  provider: string;
  itemCount: number;
  estimatedBytes: number;
  installedAt: number;
  status: 'installed' | 'partial' | 'update_available';
}

export interface ReadingHistoryItem {
  id: string; // e.g., 'quran:1' or 'bukhari:1' or 'hadeethenc:2750'
  kind: 'quran' | 'bukhari' | 'hadeethenc';
  title: string;
  subtitle: string;
  route: AppRoute;
  surah?: number;
  ayah?: number;
  translationKey?: string;
  bookNumber?: number;
  hadithNumber?: number;
  providerRecordId?: string;
  updatedAt: number;
}

export interface VocabularyEntry {
  id: string;
  word: string;
  meaning: string;
  language: string;
  sourceRef: string;
  savedAt: number;
}

export type ReportCategory =
  | 'quran_arabic'
  | 'quran_translation'
  | 'hadith_content'
  | 'hadith_reference'
  | 'dua_text'
  | 'prayer_time'
  | 'qibla'
  | 'calendar'
  | 'audio'
  | 'download_offline'
  | 'language_ui'
  | 'accessibility'
  | 'other';

export interface ReportDraft {
  id: string;
  idempotencyKey: string;
  category: ReportCategory;
  subject: string;
  description: string;
  contentRef?: string;
  provider?: string;
  language: SupportedLanguage;
  appVersion: string;
  userEmail?: string;
  createdAt: number;
  status: 'draft' | 'queued' | 'sent' | 'server_unconfigured';
}

export interface AudioTrack {
  id: string;
  kind: 'quran_translation' | 'quran_recitation' | 'tts_reading';
  title: string;
  subtitle: string;
  url: string;
  language: string;
  sourceLabel: string;
  provider?: AudioProviderId;
  reciterId?: string;
  mp3QuranCode?: string;
  catalogueVersion?: number;
  isContinuousSurah?: boolean;
  isRecordedTranslation?: boolean;
  sura?: number;
  aya?: number;
  totalAyahs?: number;
  hadithId?: string;
  translationKey?: string;
  phase?: 'arabic' | 'translation' | 'tts';
  startSeekSec?: number;
}

export interface AudioPositionRecord {
  trackId: string;
  currentTimeSec: number;
  updatedAt: number;
}

export interface StorageBreakdown {
  schedulesCount: number;
  quranSurahsCount: number;
  bukhariBooksCount: number;
  hadeethEncCount: number;
  bookmarksCount: number;
  tasbihSessionsCount: number;
  usageBytes: number | null;
  quotaBytes: number | null;
}
