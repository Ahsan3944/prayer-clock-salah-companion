import React, { useEffect, useState } from 'react';
import { captureWindowScroll, restoreScrollSnapshot } from '../../services/navigation/scroll-restoration';
import {
  Accessibility,
  Bell,
  BookOpen,
  Check,
  Compass,
  Database,
  Globe,
  MapPin,
  RefreshCw,
  RotateCcw,
  Shield,
  Sun,
  Moon,
  Monitor,
  Volume2,
  ChevronRight,
  Flag,
  HelpCircle,
  Info,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CALCULATION_METHODS } from '../../services/astronomical-engine';
import { PRESET_CITIES, presetCityToLocationProfile } from '../../services/preset-cities';
import {
  AccessibilityPreferences,
  AsrSchool,
  PrayerMinuteAdjustments,
  SupportedLanguage,
  TimeFormat,
} from '../../types';
import {
  DEFAULT_QURAN_TRANSLATIONS,
} from '../../services/providers/quranenc-adapter';
import {
  getNotificationPermissionState,
  requestNotificationPermission,
  sendTestNotification,
} from '../../services/prayer/reminder-service';

export const SettingsView: React.FC = () => {
  const {
    language,
    setLanguage,
    activeLocation,
    setActiveLocation,
    prayerSettings,
    updatePrayerSettings,
    resetPrayerSettings,
    contentPrefs,
    updateContentPrefs,
    resetContentPrefs,
    accessibilityPrefs,
    updateAccessibilityPrefs,
    resetAccessibilityPrefs,
    reminderSettings,
    updateReminderSettings,
    refreshSchedule,
    setQiblaOpen,
    openReportModal,
    navigate,
    notify,
    t,
    ex,
  } = useApp();

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [notifPermission, setNotifPermission] = useState(() => getNotificationPermissionState());

  useEffect(() => {
    const cancel = restoreScrollSnapshot('settings', { maxAttempts: 8 });
    return () => {
      cancel();
      captureWindowScroll('settings');
    };
  }, []);

  const languages: Array<{ code: SupportedLanguage; label: string; native: string }> = [
    { code: 'en', label: 'English', native: 'English' },
    { code: 'bn', label: 'Bengali', native: 'বাংলা' },
    { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
    { code: 'ur', label: 'Urdu', native: 'اردو' },
    { code: 'ar', label: 'Arabic', native: 'العربية' },
  ];

  const handleCitySelect = (cityId: string) => {
    const city = PRESET_CITIES.find((c) => c.id === cityId);
    if (city) {
      const loc = presetCityToLocationProfile(city);
      updatePrayerSettings({
        methodId: city.recommendedMethodId,
        methodName: CALCULATION_METHODS[city.recommendedMethodId]?.name || 'Standard',
      });
      setActiveLocation(loc);
    }
  };

  const handleAutoGPS = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsError(ex.errPermissionDeniedMsg);
      return;
    }

    setGpsLoading(true);
    setGpsError(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        let timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';

        if (prayerSettings.onlineCalculationEnabled !== false) {
          try {
            const res = await fetch(
              `https://api.aladhan.com/v1/timings?latitude=${latitude}&longitude=${longitude}&method=1`
            );
            if (res.ok) {
              const data = await res.json();
              if (data?.data?.meta?.timezone) {
                timezone = data.data.meta.timezone;
              }
            }
          } catch {
            // fallback to device timezone
          }
        }

        setActiveLocation({
          id: `gps_${latitude.toFixed(3)}_${longitude.toFixed(3)}`,
          name: 'GPS',
          country: '',
          latitude,
          longitude,
          timezone,
          isAutomatic: true,
          lastUpdated: Date.now(),
        });
        setGpsLoading(false);
      },
      () => {
        setGpsLoading(false);
        setGpsError(ex.errPermissionDeniedMsg);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const handleForceRefresh = async () => {
    setIsRefreshing(true);
    await refreshSchedule();
    setIsRefreshing(false);
    notify(ex.saved, 'success');
  };

  const handleTestAudioAdhan = () => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const audioCtx = new AudioCtx();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.45);
      gain.gain.setValueAtTime(0.18, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 1.0);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 1.0);
    } catch {
      notify(ex.audioFailedRetry, 'warning');
    }
  };

  const handleToggleReminders = async () => {
    const nextEnabled = !reminderSettings.enabled;
    if (nextEnabled) {
      const perm = await requestNotificationPermission();
      setNotifPermission(perm);
      if (perm === 'denied') {
        notify(ex.notificationDenied, 'warning');
      } else if (perm === 'granted') {
        notify(ex.notificationGranted, 'success');
      }
    }
    updateReminderSettings({ enabled: nextEnabled });
  };

  const handleTestNotification = () => {
    const ok = sendTestNotification(ex.prayerReminders, `${activeLocation.name} — ${ex.notificationGranted}`);
    if (ok) {
      notify(ex.notificationGranted, 'success');
    } else {
      notify(ex.notificationDenied, 'warning');
    }
  };

  const updateAdjustment = (key: keyof PrayerMinuteAdjustments, value: number) => {
    const current = prayerSettings.adjustments || {
      Fajr: 0,
      Sunrise: 0,
      Dhuhr: 0,
      Asr: 0,
      Maghrib: 0,
      Isha: 0,
    };
    updatePrayerSettings({
      adjustments: {
        ...current,
        [key]: Math.max(-30, Math.min(30, value)),
      },
    });
  };

  const adjustmentKeys: Array<{ key: keyof PrayerMinuteAdjustments; label: string }> = [
    { key: 'Fajr', label: t.fajr },
    { key: 'Sunrise', label: t.sunrise },
    { key: 'Dhuhr', label: t.dhuhr },
    { key: 'Asr', label: t.asr },
    { key: 'Maghrib', label: t.maghrib },
    { key: 'Isha', label: t.isha },
  ];

  const ToggleBtn: React.FC<{ checked: boolean; onClick: () => void; label: string }> = ({
    checked,
    onClick,
    label,
  }) => (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onClick}
      className={`w-12 h-7 rounded-full transition-colors relative cursor-pointer shrink-0 ${
        checked ? 'bg-emerald-700' : 'bg-slate-300 dark:bg-slate-700'
      }`}
    >
      <span
        className={`absolute top-1 start-1 w-5 h-5 rounded-full bg-white transition-transform ${
          checked ? 'translate-x-5 rtl:-translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  );

  return (
    <div className="w-full flex flex-col gap-5 pb-24">
      {/* 1. Language & Time Format */}
      <section className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
          <Globe className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">{t.selectLanguage}</h3>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {languages.map((l) => (
            <button
              key={l.code}
              type="button"
              onClick={() => setLanguage(l.code)}
              className={`min-h-[54px] p-3 rounded-xl border flex items-center justify-between transition-colors cursor-pointer ${
                language === l.code
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-600 text-emerald-900 dark:text-emerald-200 font-bold'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300'
              }`}
            >
              <div className="text-start">
                <div className="text-[11px]">{l.label}</div>
                <div className="text-sm font-bold">{l.native}</div>
              </div>
              {language === l.code && <Check className="w-4 h-4 text-emerald-700 shrink-0" />}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 block">
              {t.timeFormat}
            </label>
            <div className="flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
              {(['12h', '24h'] as TimeFormat[]).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => updatePrayerSettings({ timeFormat: fmt })}
                  className={`flex-1 min-h-[38px] text-xs font-semibold rounded-lg cursor-pointer ${
                    prayerSettings.timeFormat === fmt
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-500'
                  }`}
                >
                  {fmt === '12h' ? '12h' : '24h'}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              {t.showSeconds}
            </span>
            <ToggleBtn
              checked={prayerSettings.showSeconds}
              onClick={() => updatePrayerSettings({ showSeconds: !prayerSettings.showSeconds })}
              label={t.showSeconds}
            />
          </div>
        </div>
      </section>

      {/* 2. Appearance & Accessibility */}
      <section className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Accessibility className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {ex.themeLabel} & {ex.accessibilityTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={resetAccessibilityPrefs}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-emerald-700 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>{ex.resetGroupDefaults}</span>
          </button>
        </div>

        {/* Theme */}
        <div>
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-2">
            {ex.themeLabel}
          </span>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'light' as const, label: ex.themeLight, icon: <Sun className="w-4 h-4" /> },
              { id: 'dark' as const, label: ex.themeDark, icon: <Moon className="w-4 h-4" /> },
              { id: 'system' as const, label: ex.themeSystem, icon: <Monitor className="w-4 h-4" /> },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => updateAccessibilityPrefs({ theme: item.id })}
                className={`min-h-[44px] flex items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                  accessibilityPrefs.theme === item.id
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-600 text-emerald-900 dark:text-emerald-200'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* App Text Size */}
        <div>
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-2">
            {ex.textSizeLabel}
          </span>
          <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
            {(
              [
                { id: 'compact', label: ex.textCompact },
                { id: 'normal', label: ex.textNormal },
                { id: 'large', label: ex.textLarge },
                { id: 'xlarge', label: ex.textXLarge },
              ] as Array<{ id: AccessibilityPreferences['textScale']; label: string }>
            ).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => updateAccessibilityPrefs({ textScale: s.id })}
                className={`min-h-[40px] px-1 rounded-xl border text-[11px] sm:text-xs font-semibold cursor-pointer truncate ${
                  accessibilityPrefs.textScale === s.id
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-600 text-emerald-900 dark:text-emerald-200'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2.5">
          {[
            {
              key: 'easyMode' as const,
              title: ex.easyMode,
              desc: ex.easyModeDesc,
              value: accessibilityPrefs.easyMode,
            },
            {
              key: 'highContrast' as const,
              title: ex.highContrast,
              value: accessibilityPrefs.highContrast,
            },
            {
              key: 'reducedMotion' as const,
              title: ex.reducedMotion,
              value: accessibilityPrefs.reducedMotion,
            },
            {
              key: 'localizedNumerals' as const,
              title: ex.localizedNumerals,
              value: accessibilityPrefs.localizedNumerals,
            },
          ].map((item) => (
            <div
              key={item.key}
              className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800"
            >
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {item.title}
                </div>
                {item.desc && <div className="text-[11px] text-slate-500 mt-0.5">{item.desc}</div>}
              </div>
              <ToggleBtn
                checked={item.value}
                onClick={() => updateAccessibilityPrefs({ [item.key]: !item.value })}
                label={item.title}
              />
            </div>
          ))}
        </div>
      </section>

      {/* 3. Location & Prayer Calculations */}
      <section className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {t.locationAndCalculation}
            </h3>
          </div>
          <button
            type="button"
            onClick={resetPrayerSettings}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-emerald-700 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>{ex.resetGroupDefaults}</span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
          <div className="min-w-0">
            <div className="text-[11px] text-slate-500 uppercase font-semibold">{t.activeLocation}</div>
            <div className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
              {activeLocation.name}{activeLocation.country ? `, ${activeLocation.country}` : ''}
            </div>
            <div className="text-[11px] text-slate-500 font-mono">
              {activeLocation.latitude.toFixed(3)}°, {activeLocation.longitude.toFixed(3)}° · {activeLocation.timezone}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setQiblaOpen(true)}
              className="min-h-[40px] flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>{ex.qiblaCompass}</span>
            </button>
            <button
              type="button"
              onClick={handleAutoGPS}
              disabled={gpsLoading}
              className="min-h-[40px] flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>{gpsLoading ? ex.loading : t.autoGps}</span>
            </button>
          </div>
        </div>

        {gpsError && (
          <div className="text-xs text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 p-2.5 rounded-lg border border-rose-200 dark:border-rose-900">
            {gpsError}
          </div>
        )}

        <div>
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 block">
            {t.manualCity}
          </label>
          <select
            value={activeLocation.id}
            onChange={(e) => handleCitySelect(e.target.value)}
            className="w-full min-h-[44px] p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-xs md:text-sm text-slate-900 dark:text-white"
          >
            {PRESET_CITIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}, {c.country}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 block">
            {t.calculationMethod}
          </label>
          <select
            value={prayerSettings.methodId}
            onChange={(e) => {
              const id = parseInt(e.target.value, 10);
              updatePrayerSettings({
                methodId: id,
                methodName: CALCULATION_METHODS[id]?.name || 'Custom',
              });
            }}
            className="w-full min-h-[44px] p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-xs md:text-sm text-slate-900 dark:text-white"
          >
            {Object.values(CALCULATION_METHODS).map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} (Fajr {m.fajrAngle}°, Isha {m.ishaAngleOrMinutes}{m.isIshaAngle ? '°' : 'm'})
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {[
            { id: 'standard' as AsrSchool, label: t.standardAsr },
            { id: 'hanafi' as AsrSchool, label: t.hanafiAsr },
          ].map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => updatePrayerSettings({ asrSchool: s.id })}
              className={`min-h-[44px] p-2.5 rounded-xl border text-start text-xs cursor-pointer ${
                prayerSettings.asrSchool === s.id
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-600 font-bold text-emerald-900 dark:text-emerald-200'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Manual minute adjustments */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
          {adjustmentKeys.map(({ key, label }) => {
            const val = prayerSettings.adjustments?.[key] ?? 0;
            return (
              <div key={key} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
                <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  {label}
                </div>
                <div className="flex items-center justify-between gap-1">
                  <button
                    type="button"
                    onClick={() => updateAdjustment(key, val - 1)}
                    className="w-8 h-8 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold cursor-pointer"
                  >
                    −
                  </button>
                  <span className="font-mono text-xs font-bold">{val > 0 ? `+${val}` : val}m</span>
                  <button
                    type="button"
                    onClick={() => updateAdjustment(key, val + 1)}
                    className="w-8 h-8 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Online API privacy toggle */}
        <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              {ex.onlinePrayerCalc}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
              {ex.onlinePrayerCalcDesc}
            </div>
          </div>
          <ToggleBtn
            checked={prayerSettings.onlineCalculationEnabled !== false}
            onClick={() =>
              updatePrayerSettings({
                onlineCalculationEnabled: prayerSettings.onlineCalculationEnabled === false,
              })
            }
            label={ex.onlinePrayerCalc}
          />
        </div>

        <button
          type="button"
          onClick={handleForceRefresh}
          disabled={isRefreshing}
          className="min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
          <span>{t.refreshNow}</span>
        </button>
      </section>

      {/* 4. Quran & Translation Preferences */}
      <section className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">{ex.quranTitle}</h3>
          </div>
          <button
            type="button"
            onClick={resetContentPrefs}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-emerald-700 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>{ex.resetGroupDefaults}</span>
          </button>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 block">
            {ex.primaryTranslation}
          </label>
          <select
            value={contentPrefs.quranTranslationKey}
            onChange={(e) => updateContentPrefs({ quranTranslationKey: e.target.value })}
            className="w-full min-h-[44px] p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-xs sm:text-sm"
          >
            {DEFAULT_QURAN_TRANSLATIONS.map((ed) => (
              <option key={ed.key} value={ed.key}>
                {ed.title} — v{ed.version}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* 5. Prayer Reminders & Feedback */}
      <section className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
          <Bell className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">{ex.prayerReminders}</h3>
        </div>

        <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
          <div>
            <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              {ex.prayerReminders}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">{ex.browserLimitNotice}</div>
            {notifPermission === 'denied' && (
              <div className="text-[11px] text-rose-600 dark:text-rose-400 mt-0.5">
                {ex.notificationDenied}
              </div>
            )}
          </div>
          <ToggleBtn
            checked={reminderSettings.enabled}
            onClick={handleToggleReminders}
            label={ex.prayerReminders}
          />
        </div>

        {reminderSettings.enabled && (
          <div className="space-y-2.5">
            <div className="flex flex-wrap gap-1.5">
              {[0, 5, 10, 15, 30].map((min) => (
                <button
                  key={min}
                  type="button"
                  onClick={() => updateReminderSettings({ offsetMinutes: min })}
                  className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold cursor-pointer ${
                    reminderSettings.offsetMinutes === min
                      ? 'bg-emerald-800 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {min === 0 ? ex.atPrayerTime : `${min} ${ex.minutesBefore}`}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleTestNotification}
              className="min-h-[38px] px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
            >
              {ex.testReminderBtn}
            </button>
          </div>
        )}

        <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            {t.audioAdhan}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleTestAudioAdhan}
              className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg bg-slate-200 dark:bg-slate-700 cursor-pointer"
              aria-label={ex.listen}
            >
              <Volume2 className="w-4 h-4" />
            </button>
            <ToggleBtn
              checked={prayerSettings.audioAdhanEnabled}
              onClick={() => updatePrayerSettings({ audioAdhanEnabled: !prayerSettings.audioAdhanEnabled })}
              label={t.audioAdhan}
            />
          </div>
        </div>

        <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            {t.vibrationFeedback}
          </span>
          <ToggleBtn
            checked={prayerSettings.vibrationEnabled}
            onClick={() => updatePrayerSettings({ vibrationEnabled: !prayerSettings.vibrationEnabled })}
            label={t.vibrationFeedback}
          />
        </div>
      </section>

      {/* 6. Shortcuts: Storage, Support, Legal */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
        {[
          { icon: <Database className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />, label: ex.downloadsTitle, onClick: () => navigate('downloads') },
          { icon: <Info className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />, label: t.aboutTitle, onClick: () => navigate('about') },
          { icon: <HelpCircle className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />, label: ex.faqTitle, onClick: () => navigate('faq') },
          { icon: <Flag className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />, label: ex.reportIssue, onClick: () => openReportModal({ category: 'other' }) },
          { icon: <Shield className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />, label: ex.privacyPolicyTitle, onClick: () => navigate('privacy') },
        ].map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={item.onClick}
            className="w-full min-h-[52px] px-5 py-3 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-xs font-semibold text-slate-900 dark:text-white cursor-pointer"
          >
            <span className="flex items-center gap-3">
              {item.icon}
              <span>{item.label}</span>
            </span>
            <ChevronRight className="w-4 h-4 text-slate-400 rtl:rotate-180" />
          </button>
        ))}
      </section>
    </div>
  );
};
