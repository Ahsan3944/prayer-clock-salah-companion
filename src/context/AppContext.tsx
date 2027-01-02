import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  AccessibilityPreferences,
  AppRoute,
  ContentLanguagePreferences,
  CurrentPrayerStatus,
  DailyPrayerTimes,
  DuaAmalRecord,
  LocationProfile,
  PrayerCalculationSettings,
  PrayerReminderSettings,
  ReadingHistoryItem,
  ReportCategory,
  ResolvedThemePalette,
  SupportedLanguage,
} from '../types';
import { PRESET_CITIES, presetCityToLocationProfile } from '../services/preset-cities';
import {
  appRouteToPublicSlug,
  buildPublicPath,
  DEFAULT_PUBLIC_ORIGIN,
  getPageMetadata,
  parsePublicPath,
  resolvePublicOrigin,
} from '../seo/seo-config';
import {
  computeCurrentPrayerStatus,
  getNowInTimezone,
  getTodayPrayerTimes,
} from '../services/prayer-service';
import { getLocalDateKey } from '../services/bengali-calendar';
import {
  clearCache,
  clearContentDownloads,
  getBookmarks,
  getReadingHistory,
  purgeAllData,
  saveReadingHistoryItem,
  toggleBookmark,
} from '../services/storage';
import { TRANSLATIONS, Translations } from '../localization';
import { EXTRA_TRANSLATIONS, ExtraTranslations } from '../localization/extra-strings';
import { useHashRoute } from '../hooks/useHashRoute';
import { getDefaultQuranKeyForLanguage } from '../services/providers/quranenc-adapter';
import { checkAndFirePrayerReminder } from '../services/prayer/reminder-service';
import { ToastMessage } from '../components/common/Toast';
import {
  applyThemeToDocument,
  getSystemPrefersDark,
  migrateLegacyThemePrefs,
  paletteToPaperTone,
  resolveThemePalette,
} from '../services/theme';
import { savePaperTone } from '../services/navigation/paper-marker';

export type ActiveTab = AppRoute | 'dua-amal';

export interface ReportModalContext {
  category?: ReportCategory;
  subject?: string;
  contentRef?: string;
  provider?: string;
}

interface AppContextValue {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  isRTL: boolean;
  t: Translations;
  ex: ExtraTranslations;
  activeLocation: LocationProfile;
  setActiveLocation: (loc: LocationProfile) => void;
  prayerSettings: PrayerCalculationSettings;
  updatePrayerSettings: (settings: Partial<PrayerCalculationSettings>) => void;
  resetPrayerSettings: () => void;
  contentPrefs: ContentLanguagePreferences;
  updateContentPrefs: (prefs: Partial<ContentLanguagePreferences>) => void;
  resetContentPrefs: () => void;
  accessibilityPrefs: AccessibilityPreferences;
  resolvedTheme: ResolvedThemePalette;
  updateAccessibilityPrefs: (prefs: Partial<AccessibilityPreferences>) => void;
  resetAccessibilityPrefs: () => void;
  reminderSettings: PrayerReminderSettings;
  updateReminderSettings: (prefs: Partial<PrayerReminderSettings>) => void;
  todayPrayerTimes: DailyPrayerTimes | null;
  currentPrayerStatus: CurrentPrayerStatus | null;
  route: AppRoute;
  routeParam?: string;
  previousRoute: { route: AppRoute; param?: string } | null;
  navigate: (route: AppRoute, param?: string, options?: { replace?: boolean; scrollToTop?: boolean }) => void;
  toggleCalendar: () => void;
  activeTab: AppRoute;
  setActiveTab: (tab: ActiveTab) => void;
  isOnline: boolean;
  bookmarks: string[];
  handleToggleBookmark: (id: string, type: 'hadith' | 'dua' | 'quran' | 'hadeethenc') => Promise<boolean>;
  readingHistory: ReadingHistoryItem[];
  recordReadingHistory: (item: ReadingHistoryItem) => Promise<void>;
  activeTasbihItem: DuaAmalRecord | null;
  startTasbihSession: (item: DuaAmalRecord) => void;
  closeTasbihSession: () => void;
  qiblaOpen: boolean;
  setQiblaOpen: (open: boolean) => void;
  reportContext: ReportModalContext | null;
  openReportModal: (ctx?: ReportModalContext) => void;
  closeReportModal: () => void;
  toast: ToastMessage | null;
  notify: (text: string, tone?: ToastMessage['tone']) => void;
  dismissToast: () => void;
  refreshSchedule: () => Promise<void>;
  handleClearCache: () => Promise<void>;
  handleClearDownloads: () => Promise<void>;
  handlePurgeAllData: () => Promise<void>;
  currentTime: Date;
}

const defaultLocation = presetCityToLocationProfile(PRESET_CITIES[0]); // Makkah default

export const DEFAULT_PRAYER_SETTINGS: PrayerCalculationSettings = {
  methodId: 4,
  methodName: 'Umm Al-Qura University, Makkah',
  asrSchool: 'standard',
  highLatitudeRule: 'angle_based',
  hijriOffsetDays: 0,
  timeFormat: '12h',
  showSeconds: true,
  vibrationEnabled: true,
  audioAdhanEnabled: true,
  onlineCalculationEnabled: true,
  adjustments: {
    Fajr: 0,
    Sunrise: 0,
    Dhuhr: 0,
    Asr: 0,
    Maghrib: 0,
    Isha: 0,
  },
};

export const DEFAULT_ACCESSIBILITY_PREFS: AccessibilityPreferences = {
  theme: 'system',
  textScale: 'normal',
  easyMode: false,
  highContrast: false,
  reducedMotion: false,
  localizedNumerals: false,
};

export const DEFAULT_REMINDER_SETTINGS: PrayerReminderSettings = {
  enabled: false,
  offsetMinutes: 0,
  prayers: {
    Fajr: true,
    Dhuhr: true,
    Asr: true,
    Maghrib: true,
    Isha: true,
  },
  soundEnabled: false,
};

function createDefaultContentPrefs(lang: SupportedLanguage): ContentLanguagePreferences {
  return {
    quranTranslationKey: getDefaultQuranKeyForLanguage(lang),
    quranSecondaryTranslationKey: lang === 'en' ? 'bengali_rwwad' : 'english_rwwad',
    selectedTextLanguage: lang,
    selectedAudioLanguage: 'ar',
    selectedAudioProvider: 'mp3quran',
    selectedReciter: 'husary_128',
    playbackMode: 'arabic',
    autoScroll: true,
    autoNext: true,
    autoNextSurah: true,
    followRecitation: true,
    highlightLevel: 'letter',
    glowIntensity: 'subtle',
    highlightColor: 'gold',
    translationFontScale: 1.0,
    arabicLineHeight: 2.25,
    selectedTtsVoiceUri: null,
    repeatMode: 'off',
    sleepTimerMinutes: null,
    hadithLanguage: lang,
    duaLanguage: lang,
    tafsirLanguage: lang,
    audioLanguage: 'ar',
    dictionaryLanguage: lang,
    quranViewMode: 'both',
    showFootnotes: true,
    arabicFontScale: 1.0,
    focusReadingMode: false,
  };
}

function readJsonStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) };
  } catch {
    return fallback;
  }
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { route, routeParam, previousRoute, navigate, toggleCalendar } = useHashRoute();

  const [language, setLanguageState] = useState<SupportedLanguage>(() => {
    if (typeof window !== 'undefined') {
      const parsedPath = parsePublicPath(window.location.pathname);
      if (parsedPath && !parsedPath.isRootAlias) {
        return parsedPath.lang;
      }
      const saved = localStorage.getItem('salah_language') as SupportedLanguage;
      if (['en', 'bn', 'hi', 'ur', 'ar'].includes(saved)) return saved;
    }
    return 'en';
  });

  const [activeLocation, setActiveLocationState] = useState<LocationProfile>(() => {
    if (typeof window !== 'undefined') {
      const parsedPath = parsePublicPath(window.location.pathname);
      if (parsedPath?.cityDef) {
        return presetCityToLocationProfile(parsedPath.cityDef.city);
      }
      try {
        const saved = localStorage.getItem('salah_location');
        if (saved) return JSON.parse(saved);
      } catch {
        // ignore
      }
    }
    return defaultLocation;
  });

  const [prayerSettings, setPrayerSettingsState] = useState<PrayerCalculationSettings>(() =>
    readJsonStorage('salah_settings', DEFAULT_PRAYER_SETTINGS)
  );

  const [contentPrefs, setContentPrefsState] = useState<ContentLanguagePreferences>(() =>
    readJsonStorage('salah_content_prefs', createDefaultContentPrefs(language))
  );

  const [accessibilityPrefs, setAccessibilityPrefsState] = useState<AccessibilityPreferences>(() => {
    migrateLegacyThemePrefs();
    return readJsonStorage('salah_a11y_prefs', DEFAULT_ACCESSIBILITY_PREFS);
  });

  const [resolvedTheme, setResolvedTheme] = useState<ResolvedThemePalette>(() =>
    resolveThemePalette(accessibilityPrefs.theme, getSystemPrefersDark())
  );

  const [reminderSettings, setReminderSettingsState] = useState<PrayerReminderSettings>(() =>
    readJsonStorage('salah_reminders', DEFAULT_REMINDER_SETTINGS)
  );

  const [todayPrayerTimes, setTodayPrayerTimes] = useState<DailyPrayerTimes | null>(null);
  const [currentPrayerStatus, setCurrentPrayerStatus] = useState<CurrentPrayerStatus | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [readingHistory, setReadingHistory] = useState<ReadingHistoryItem[]>([]);
  const [activeTasbihItem, setActiveTasbihItem] = useState<DuaAmalRecord | null>(null);
  const [qiblaOpen, setQiblaOpen] = useState(false);
  const [reportContext, setReportContext] = useState<ReportModalContext | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [currentTime, setCurrentTime] = useState<Date>(() =>
    getNowInTimezone(activeLocation.timezone)
  );

  const scheduleReqIdRef = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);
  const lastLoadedDateKeyRef = useRef<string>('');

  const isRTL = language === 'ar' || language === 'ur';
  const t = TRANSLATIONS[language] || TRANSLATIONS.en;
  const ex = EXTRA_TRANSLATIONS[language] || EXTRA_TRANSLATIONS.en;

  const notify = useCallback((text: string, tone: ToastMessage['tone'] = 'info') => {
    setToast({ id: Date.now(), text, tone });
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  // Sync HTML dir, lang, and client-side SEO metadata on route/language changes
  useEffect(() => {
    if (typeof document === 'undefined' || typeof window === 'undefined') return;
    document.documentElement.setAttribute('dir', isRTL ? 'rtl' : 'ltr');
    document.documentElement.setAttribute('lang', language);

    const parsedPath = parsePublicPath(window.location.pathname);
    const slug =
      appRouteToPublicSlug(route, routeParam) ??
      (parsedPath && !parsedPath.isRootAlias ? parsedPath.slug : '');
    const publicOrigin = resolvePublicOrigin(
      import.meta.env.VITE_PUBLIC_ORIGIN || DEFAULT_PUBLIC_ORIGIN
    );
    const meta = getPageMetadata(language, slug, publicOrigin);

    document.title = meta.title;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', meta.description);
    const ogTitleEl = document.querySelector('meta[property="og:title"]');
    if (ogTitleEl) ogTitleEl.setAttribute('content', meta.title);
    const ogDescEl = document.querySelector('meta[property="og:description"]');
    if (ogDescEl) ogDescEl.setAttribute('content', meta.description);
    const canonicalEl = document.querySelector('link[rel="canonical"]');
    if (canonicalEl) canonicalEl.setAttribute('href', meta.canonicalUrl);
    const ogUrlEl = document.querySelector('meta[property="og:url"]');
    if (ogUrlEl) ogUrlEl.setAttribute('content', meta.ogUrl);
  }, [language, isRTL, route, routeParam]);

  // Open Qibla modal automatically if user landed directly on /<lang>/qibla
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const parsedPath = parsePublicPath(window.location.pathname);
    if (parsedPath?.openQiblaModal) {
      setQiblaOpen(true);
    }
  }, []);

  // Apply single app-wide theme (light | dim | dark | system), text scale, easy mode, high contrast, reduced motion
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;

    const applyTheme = (mode: AccessibilityPreferences['theme']) => {
      const palette = applyThemeToDocument(root, mode, getSystemPrefersDark());
      setResolvedTheme(palette);
      savePaperTone(paletteToPaperTone(palette));
    };

    applyTheme(accessibilityPrefs.theme);

    const scaleMap: Record<AccessibilityPreferences['textScale'], string> = {
      compact: '0.9',
      normal: '1',
      large: '1.08',
      xlarge: '1.16',
    };
    root.style.setProperty('--font-scale', scaleMap[accessibilityPrefs.textScale] || '1');
    root.classList.toggle('easy-mode', accessibilityPrefs.easyMode);
    root.classList.toggle('high-contrast', accessibilityPrefs.highContrast);
    root.classList.toggle('reduce-motion', accessibilityPrefs.reducedMotion);

    if (accessibilityPrefs.theme === 'system' && typeof window !== 'undefined' && window.matchMedia) {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      const handler = () => applyTheme('system');
      mq.addEventListener?.('change', handler);
      return () => mq.removeEventListener?.('change', handler);
    }
  }, [accessibilityPrefs]);

  // Online / Offline monitor
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Clock tick & foreground reminder check
  useEffect(() => {
    const tick = () => {
      const now = getNowInTimezone(activeLocation.timezone);
      setCurrentTime(now);
      if (todayPrayerTimes) {
        const status = computeCurrentPrayerStatus(todayPrayerTimes, now);
        setCurrentPrayerStatus(status);

        if (reminderSettings.enabled) {
          const firedText = checkAndFirePrayerReminder({
            daily: todayPrayerTimes,
            nowInLocation: now,
            settings: reminderSettings,
            localizedPrayerName: (p) => {
              switch (p) {
                case 'Fajr': return t.fajr;
                case 'Dhuhr': return t.dhuhr;
                case 'Asr': return t.asr;
                case 'Maghrib': return t.maghrib;
                case 'Isha': return t.isha;
              }
            },
            bodyBuilder: (name, time, offset) =>
              offset > 0
                ? `${name} (${time}) — ${offset} ${ex.minutesBefore}`
                : `${name} — ${time}`,
          });
          if (firedText) {
            notify(firedText, 'info');
          }
        }
      }
    };

    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [todayPrayerTimes, activeLocation.timezone, reminderSettings, t, ex.minutesBefore, notify]);

  // Load initial bookmarks & reading history
  useEffect(() => {
    getBookmarks().then(setBookmarks).catch(() => {});
    getReadingHistory().then(setReadingHistory).catch(() => {});
  }, []);

  // Race-condition safe prayer schedule loader
  const loadSchedule = useCallback(
    async (targetLoc: LocationProfile, targetSettings: PrayerCalculationSettings, force = false) => {
      const reqId = ++scheduleReqIdRef.current;
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        const schedule = await getTodayPrayerTimes(
          targetLoc,
          targetSettings,
          language,
          force,
          controller.signal
        );
        // Ignore stale out-of-order responses
        if (reqId !== scheduleReqIdRef.current) return;
        setTodayPrayerTimes(schedule);
        const nowInLoc = getNowInTimezone(targetLoc.timezone);
        lastLoadedDateKeyRef.current = getLocalDateKey(nowInLoc);
        setCurrentPrayerStatus(computeCurrentPrayerStatus(schedule, nowInLoc));
      } catch (e) {
        if (reqId === scheduleReqIdRef.current) {
          console.warn('Failed to compute today prayer schedule', e);
        }
      }
    },
    [language]
  );

  // Automatic midnight & tab-resume date rollover (keeps English, Bengali, Hijri dates & schedule live)
  useEffect(() => {
    const checkRollover = () => {
      const nowInLoc = getNowInTimezone(activeLocation.timezone);
      const key = getLocalDateKey(nowInLoc);
      if (lastLoadedDateKeyRef.current && lastLoadedDateKeyRef.current !== key) {
        void loadSchedule(activeLocation, prayerSettings, false);
      }
    };
    const interval = setInterval(checkRollover, 15_000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        checkRollover();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [activeLocation, prayerSettings, loadSchedule]);

  useEffect(() => {
    loadSchedule(activeLocation, prayerSettings, false);
    return () => {
      abortControllerRef.current?.abort();
    };
  }, [activeLocation, prayerSettings, loadSchedule]);

  const setLanguage = (newLang: SupportedLanguage) => {
    setLanguageState(newLang);
    if (typeof window !== 'undefined') {
      localStorage.setItem('salah_language', newLang);
      const parsedPath = parsePublicPath(window.location.pathname);
      if (parsedPath && !parsedPath.isRootAlias && !window.location.hash && window.history?.replaceState) {
        const mappedSlug = appRouteToPublicSlug(route, routeParam);
        const slug =
          mappedSlug !== null
            ? mappedSlug
            : parsedPath.route === route
              ? parsedPath.slug
              : '';
        const nextUrl = buildPublicPath(newLang, slug);
        if (window.location.pathname !== nextUrl) {
          window.history.replaceState(null, '', nextUrl);
        }
      }
    }
    // Keep Quran translation aligned when changing global UI language unless customized separately
    setContentPrefsState((prev) => {
      const next = {
        ...prev,
        hadithLanguage: newLang,
        duaLanguage: newLang,
      };
      if (typeof window !== 'undefined') {
        localStorage.setItem('salah_content_prefs', JSON.stringify(next));
      }
      return next;
    });
  };

  const setActiveLocation = (loc: LocationProfile) => {
    setActiveLocationState(loc);
    if (typeof window !== 'undefined') {
      localStorage.setItem('salah_location', JSON.stringify(loc));
    }
    loadSchedule(loc, prayerSettings, true);
  };

  const updatePrayerSettings = (newSettings: Partial<PrayerCalculationSettings>) => {
    setPrayerSettingsState((prev) => {
      const merged = { ...prev, ...newSettings };
      if (typeof window !== 'undefined') {
        localStorage.setItem('salah_settings', JSON.stringify(merged));
      }
      return merged;
    });
  };

  const resetPrayerSettings = () => {
    setPrayerSettingsState(DEFAULT_PRAYER_SETTINGS);
    if (typeof window !== 'undefined') {
      localStorage.setItem('salah_settings', JSON.stringify(DEFAULT_PRAYER_SETTINGS));
    }
    loadSchedule(activeLocation, DEFAULT_PRAYER_SETTINGS, true);
  };

  const updateContentPrefs = (prefs: Partial<ContentLanguagePreferences>) => {
    setContentPrefsState((prev) => {
      const merged = { ...prev, ...prefs };
      if (typeof window !== 'undefined') {
        localStorage.setItem('salah_content_prefs', JSON.stringify(merged));
      }
      return merged;
    });
  };

  const resetContentPrefs = () => {
    const defaults = createDefaultContentPrefs(language);
    setContentPrefsState(defaults);
    if (typeof window !== 'undefined') {
      localStorage.setItem('salah_content_prefs', JSON.stringify(defaults));
    }
  };

  const updateAccessibilityPrefs = (prefs: Partial<AccessibilityPreferences>) => {
    setAccessibilityPrefsState((prev) => {
      const merged = { ...prev, ...prefs };
      if (typeof window !== 'undefined') {
        localStorage.setItem('salah_a11y_prefs', JSON.stringify(merged));
      }
      return merged;
    });
  };

  const resetAccessibilityPrefs = () => {
    setAccessibilityPrefsState(DEFAULT_ACCESSIBILITY_PREFS);
    if (typeof window !== 'undefined') {
      localStorage.setItem('salah_a11y_prefs', JSON.stringify(DEFAULT_ACCESSIBILITY_PREFS));
    }
  };

  const updateReminderSettings = (prefs: Partial<PrayerReminderSettings>) => {
    setReminderSettingsState((prev) => {
      const merged = {
        ...prev,
        ...prefs,
        prayers: prefs.prayers ? { ...prev.prayers, ...prefs.prayers } : prev.prayers,
      };
      if (typeof window !== 'undefined') {
        localStorage.setItem('salah_reminders', JSON.stringify(merged));
      }
      return merged;
    });
  };

  const setActiveTab = useCallback(
    (tab: ActiveTab) => {
      if (tab === 'dua-amal') {
        navigate('dua');
      } else {
        navigate(tab);
      }
    },
    [navigate]
  );

  const handleToggleBookmark = async (
    id: string,
    type: 'hadith' | 'dua' | 'quran' | 'hadeethenc'
  ): Promise<boolean> => {
    const added = await toggleBookmark(id, type);
    const updated = await getBookmarks();
    setBookmarks(updated);
    notify(added ? ex.saved : ex.remove, added ? 'success' : 'info');
    return added;
  };

  const recordReadingHistory = async (item: ReadingHistoryItem) => {
    await saveReadingHistoryItem(item);
    const updated = await getReadingHistory();
    setReadingHistory(updated);
  };

  const startTasbihSession = (item: DuaAmalRecord) => setActiveTasbihItem(item);
  const closeTasbihSession = () => setActiveTasbihItem(null);

  const openReportModal = (ctx: ReportModalContext = {}) => setReportContext(ctx);
  const closeReportModal = () => setReportContext(null);

  const refreshSchedule = async () => {
    await clearCache();
    await loadSchedule(activeLocation, prayerSettings, true);
  };

  const handleClearCache = async () => {
    await clearCache();
    await loadSchedule(activeLocation, prayerSettings, true);
  };

  const handleClearDownloads = async () => {
    await clearContentDownloads();
  };

  const handlePurgeAllData = async () => {
    await purgeAllData();
    window.location.reload();
  };

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        isRTL,
        t,
        ex,
        activeLocation,
        setActiveLocation,
        prayerSettings,
        updatePrayerSettings,
        resetPrayerSettings,
        contentPrefs,
        updateContentPrefs,
        resetContentPrefs,
        accessibilityPrefs,
        resolvedTheme,
        updateAccessibilityPrefs,
        resetAccessibilityPrefs,
        reminderSettings,
        updateReminderSettings,
        todayPrayerTimes,
        currentPrayerStatus,
        route,
        routeParam,
        previousRoute,
        navigate,
        toggleCalendar,
        activeTab: route,
        setActiveTab,
        isOnline,
        bookmarks,
        handleToggleBookmark,
        readingHistory,
        recordReadingHistory,
        activeTasbihItem,
        startTasbihSession,
        closeTasbihSession,
        qiblaOpen,
        setQiblaOpen,
        reportContext,
        openReportModal,
        closeReportModal,
        toast,
        notify,
        dismissToast,
        refreshSchedule,
        handleClearCache,
        handleClearDownloads,
        handlePurgeAllData,
        currentTime,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
