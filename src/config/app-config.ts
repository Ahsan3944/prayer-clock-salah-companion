export const APP_CONFIG = {
  appName: 'Prayer Clock – Salah Companion',
  shortName: 'PrayerClock',
  version: '2.0.0',
  engineVersion: '2.0.0',
  storageDbName: 'salah_companion_db',
  storageSchemaVersion: 4,
  localStoragePrefix: 'salah_',
  legalVersions: {
    privacyPolicy: '2026-12-28',
    termsOfUse: '2026-12-28',
    contentPolicy: '2026-12-28',
  },
  apis: {
    aladhanBaseUrl: 'https://api.aladhan.com/v1',
    quranEncBaseUrl: 'https://quranenc.com/api/v1',
    quranEncAudioBaseUrl: 'https://d.quranenc.com/data/audio',
    everyAyahBaseUrl: 'https://everyayah.com/data',
    mp3QuranBaseUrl: 'https://api.mp3quran.net/v4',
    hadeethEncBaseUrl: 'https://hadeethenc.com/api/v1',
    islamHouseBaseUrl: 'https://api.islamhouse.com/v1',
    bukhariCdnBaseUrl: 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1',
    reportEndpoint: '/api/reports',
  },
  officialLinks: {
    quranEnc: 'https://quranenc.com',
    hadeethEnc: 'https://hadeethenc.com',
    islamHouse: 'https://islamhouse.com',
    sunnahCom: 'https://sunnah.com',
    aladhan: 'https://aladhan.com',
    hadithApiRepo: 'https://github.com/fawazahmed0/hadith-api',
  },
  network: {
    defaultTimeoutMs: 9000,
    prayerTimeoutMs: 6500,
    audioHeadTimeoutMs: 5000,
    maxRetries: 2,
    baseRetryDelayMs: 600,
    cacheTtlMs: 24 * 60 * 60 * 1000,
    staleWarningDays: 7,
  },
  features: {
    quranReaderEnabled: true,
    hadeethEncEnabled: true,
    bukhariReaderEnabled: true,
    islamHouseEnabled: false, // Disabled until live API access & redistribution terms verified
    quranEncAudioEnabled: true, // Strictly gated per verified translation key
    browserTtsFallbackEnabled: true, // Explicitly labeled as device speech synthesis
    onlinePrayerApiDefault: true, // User may disable anytime in Privacy settings for local-only mode
    emailReportingEnabled: true, // Server checks env configuration and reports honest status
  },
  maintenance: {
    globalMaintenance: false,
    sections: {
      quran: false,
      hadith: false,
      hadeethEnc: false,
      library: true,
      audio: false,
      reports: false,
    },
  },
  support: {
    publicReportEmail: 'ultraopbiz@gmail.com',
    publicSupportLabel: 'In-App Support & Content Corrections',
  },
} as const;

export const ALLOWED_AUDIO_KEYS = new Set<string>(['english_rwwad', 'french_rashid']);

export function isSafeExternalUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isHttpsUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}
