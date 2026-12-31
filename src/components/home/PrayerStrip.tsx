import React, { useState } from 'react';
import { Info, Sun, Sunset, Moon, Sunrise as SunriseIcon, X, CheckCircle2, Clock } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatTimeDisplay, localizeDigits } from '../../services/prayer-service';
import { PrayerName } from '../../types';

interface RakatBreakdown {
  fard: number;
  sunnahMuakkadah: number;
  sunnahGhairMuakkadah?: number;
  witr?: number;
  nafl?: number;
  notes: string;
}

type ObligatoryPrayer = Exclude<PrayerName, 'Sunrise'>;

const RAKAT_DETAILS: Record<ObligatoryPrayer, RakatBreakdown> = {
  Fajr: {
    fard: 2,
    sunnahMuakkadah: 2,
    notes: '2 Sunnah Mu’akkadah before 2 Fard. (Sahih Muslim 725)',
  },
  Dhuhr: {
    fard: 4,
    sunnahMuakkadah: 6,
    nafl: 2,
    notes: '4 Sunnah Mu’akkadah before 4 Fard, followed by 2 Sunnah Mu’akkadah and optional 2 Nafl. (Sahih al-Bukhari 1180, Muslim 728)',
  },
  Asr: {
    fard: 4,
    sunnahMuakkadah: 0,
    sunnahGhairMuakkadah: 4,
    notes: '4 Fard. Optional 4 Sunnah Ghair Mu’akkadah before Fard. (Jami` at-Tirmidhi 430)',
  },
  Maghrib: {
    fard: 3,
    sunnahMuakkadah: 2,
    nafl: 2,
    notes: '3 Fard followed by 2 Sunnah Mu’akkadah and optional 2 Nafl. (Sahih Muslim 728)',
  },
  Isha: {
    fard: 4,
    sunnahMuakkadah: 2,
    witr: 3,
    nafl: 2,
    notes: '4 Fard followed by 2 Sunnah Mu’akkadah, Witr (1 or 3), and optional Nafl. (Sahih al-Bukhari 1128, Muslim 749)',
  },
};

export const PrayerStrip: React.FC = () => {
  const {
    todayPrayerTimes,
    currentPrayerStatus,
    prayerSettings,
    language,
    accessibilityPrefs,
    t,
    ex,
  } = useApp();
  const [selectedRakatPrayer, setSelectedRakatPrayer] = useState<ObligatoryPrayer | null>(null);
  const useLocalDigits = accessibilityPrefs.localizedNumerals;

  if (!todayPrayerTimes || !currentPrayerStatus) return null;

  const obligatoryPrayers: Array<{
    name: ObligatoryPrayer;
    time: string;
    windowEnd: string;
    icon: React.FC<{ className?: string }>;
  }> = [
    { name: 'Fajr', time: todayPrayerTimes.timings.Fajr, windowEnd: todayPrayerTimes.windowEnds.Fajr, icon: SunriseIcon },
    { name: 'Dhuhr', time: todayPrayerTimes.timings.Dhuhr, windowEnd: todayPrayerTimes.windowEnds.Dhuhr, icon: Sun },
    { name: 'Asr', time: todayPrayerTimes.timings.Asr, windowEnd: todayPrayerTimes.windowEnds.Asr, icon: Sun },
    { name: 'Maghrib', time: todayPrayerTimes.timings.Maghrib, windowEnd: todayPrayerTimes.windowEnds.Maghrib, icon: Sunset },
    { name: 'Isha', time: todayPrayerTimes.timings.Isha, windowEnd: todayPrayerTimes.windowEnds.Isha, icon: Moon },
  ];

  const getPrayerLocalizedName = (name: PrayerName) => {
    switch (name) {
      case 'Fajr': return t.fajr;
      case 'Sunrise': return t.sunrise;
      case 'Dhuhr': return t.dhuhr;
      case 'Asr': return t.asr;
      case 'Maghrib': return t.maghrib;
      case 'Isha': return t.isha;
      default: return name;
    }
  };

  const sunriseTime = formatTimeDisplay(
    todayPrayerTimes.timings.Sunrise,
    prayerSettings.timeFormat,
    language,
    useLocalDigits
  );
  const imsakTime = formatTimeDisplay(
    todayPrayerTimes.timings.Imsak,
    prayerSettings.timeFormat,
    language,
    useLocalDigits
  );

  const colLabels = {
    en: { prayer: 'Prayer', starts: 'Starts', ends: 'Ends' },
    bn: { prayer: 'ওয়াক্ত', starts: 'শুরু', ends: 'শেষ' },
    hi: { prayer: 'नमाज़', starts: 'शुरू', ends: 'समाप्त' },
    ur: { prayer: 'نماز', starts: 'آغاز', ends: 'اختتام' },
    ar: { prayer: 'الصلاة', starts: 'يبدأ', ends: 'ينتهي' },
  }[language] || { prayer: 'Prayer', starts: 'Starts', ends: 'Ends' };

  const activeOrder: ObligatoryPrayer[] = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
  const activeIdx = currentPrayerStatus.currentPrayer
    ? activeOrder.indexOf(currentPrayerStatus.currentPrayer as ObligatoryPrayer)
    : -1;
  const lastEndedIdx = currentPrayerStatus.lastEndedPrayer
    ? activeOrder.indexOf(currentPrayerStatus.lastEndedPrayer as ObligatoryPrayer)
    : -1;

  const isPrayerCompleted = (idx: number): boolean => {
    if (activeIdx >= 0) return idx < activeIdx;
    if (currentPrayerStatus.windowEnded && lastEndedIdx >= 0) {
      if (currentPrayerStatus.nextPrayer === 'Fajr') return true;
      return idx <= lastEndedIdx;
    }
    return false;
  };

  return (
    <div className="w-full flex flex-col gap-2">
      {/* Mobile Compact Aligned Schedule Table (< md) — full prayer names with zero truncation */}
      <div className="md:hidden rounded-2xl bg-white dark:bg-[#0f1715] border border-[#e6e1d6] dark:border-[#1d2b27] overflow-hidden divide-y divide-[#ece7dc] dark:divide-[#1d2b27]">
        <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] gap-2.5 items-center px-3.5 py-2 bg-slate-50 dark:bg-slate-800/50 text-[10px] uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-400">
          <span>{colLabels.prayer}</span>
          <span className="min-w-[64px] text-end">{colLabels.starts}</span>
          <span className="min-w-[64px] text-end">{colLabels.ends}</span>
        </div>
        {obligatoryPrayers.map((p, idx) => {
          const isActive = currentPrayerStatus.currentPrayer === p.name;
          const isNext = currentPrayerStatus.nextPrayer === p.name;
          const completed = !isActive && isPrayerCompleted(idx);
          const Icon = p.icon;
          const formattedTime = formatTimeDisplay(p.time, prayerSettings.timeFormat, language, useLocalDigits);
          const formattedEnd = formatTimeDisplay(p.windowEnd, prayerSettings.timeFormat, language, useLocalDigits);

          return (
            <button
              key={p.name}
              type="button"
              onClick={() => setSelectedRakatPrayer(p.name)}
              aria-current={isActive ? 'true' : undefined}
              className={`w-full grid grid-cols-[minmax(0,1fr)_auto_auto] gap-2.5 items-center px-3.5 py-2 min-h-[52px] text-start transition-colors cursor-pointer ${
                isActive
                  ? 'bg-emerald-50/90 dark:bg-emerald-950/45 border-s-[3px] border-emerald-600'
                  : isNext
                  ? 'bg-teal-50/40 dark:bg-teal-950/20'
                  : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
              }`}
            >
              <span className="flex flex-col min-w-0 justify-center">
                <span className="flex items-center gap-2 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : completed
                        ? 'text-slate-400 dark:text-slate-500'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  />
                  <span
                    className={`text-sm leading-snug whitespace-nowrap ${
                      isActive
                        ? 'font-bold text-emerald-900 dark:text-emerald-200'
                        : completed
                        ? 'font-medium text-slate-500 dark:text-slate-400'
                        : 'font-semibold text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    {getPrayerLocalizedName(p.name)}
                  </span>
                </span>
                {(isActive || isNext || completed) && (
                  <span className="flex flex-wrap items-center gap-1 ps-6 mt-0.5 text-[10px] font-semibold leading-tight">
                    {isActive && (
                      <span className="text-emerald-700 dark:text-emerald-400">
                        {t.activeNow}
                      </span>
                    )}
                    {!isActive && isNext && (
                      <span className="inline-flex items-center gap-0.5 text-emerald-700/85 dark:text-emerald-400/85">
                        <Clock className="w-2.5 h-2.5 shrink-0" />
                        <span>{t.upcoming}</span>
                      </span>
                    )}
                    {!isActive && !isNext && completed && (
                      <span className="inline-flex items-center gap-0.5 text-slate-400 dark:text-slate-500">
                        <CheckCircle2 className="w-2.5 h-2.5 shrink-0" />
                        <span>{t.completed}</span>
                      </span>
                    )}
                  </span>
                )}
              </span>

              <span
                dir="ltr"
                className={`min-w-[64px] text-end font-mono tabular-nums text-[13px] whitespace-nowrap ${
                  isActive
                    ? 'font-bold text-emerald-900 dark:text-emerald-200'
                    : completed
                    ? 'text-slate-500 dark:text-slate-400'
                    : 'font-semibold text-slate-900 dark:text-slate-100'
                }`}
              >
                {formattedTime}
              </span>

              <span
                dir="ltr"
                className="min-w-[64px] text-end font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap"
              >
                {formattedEnd}
              </span>
            </button>
          );
        })}
      </div>

      {/* Desktop Five Obligatory Prayer Cards (md+) */}
      <div className="hidden md:grid grid-cols-5 gap-2.5">
        {obligatoryPrayers.map((p, idx) => {
          const isActive = currentPrayerStatus.currentPrayer === p.name;
          const isNext = currentPrayerStatus.nextPrayer === p.name;
          const completed = !isActive && isPrayerCompleted(idx);
          const Icon = p.icon;
          const formattedTime = formatTimeDisplay(p.time, prayerSettings.timeFormat, language, useLocalDigits);
          const formattedEnd = formatTimeDisplay(p.windowEnd, prayerSettings.timeFormat, language, useLocalDigits);

          return (
            <div
              key={p.name}
              className={`flex flex-col justify-between p-3 rounded-xl border transition-colors ${
                isActive
                  ? 'bg-emerald-50 dark:bg-emerald-950/45 border-emerald-500'
                  : isNext
                  ? 'bg-white dark:bg-slate-900 border-emerald-300 dark:border-emerald-700/70'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                    isActive
                      ? 'text-emerald-800 dark:text-emerald-300'
                      : completed
                      ? 'text-slate-500 dark:text-slate-400'
                      : 'text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 opacity-75 shrink-0" />
                  <span>{getPrayerLocalizedName(p.name)}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedRakatPrayer(p.name)}
                  className="p-1 -m-1 text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-400 cursor-pointer min-h-[28px] min-w-[28px] flex items-center justify-center"
                  aria-label={`${getPrayerLocalizedName(p.name)} ${t.sourceReferences}`}
                >
                  <Info className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="mt-1.5" dir="ltr">
                <div className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {formattedTime}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                  → {formattedEnd}
                </div>
              </div>

              <div className="mt-1.5 text-[10px] font-semibold flex items-center gap-1">
                {isActive && (
                  <span className="text-emerald-700 dark:text-emerald-400">{t.activeNow}</span>
                )}
                {!isActive && isNext && (
                  <span className="text-emerald-700/80 dark:text-emerald-400/80 inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {t.upcoming}
                  </span>
                )}
                {!isActive && !isNext && completed && (
                  <span className="text-slate-400 dark:text-slate-500 inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    {t.completed}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Compact Secondary Row: Sunrise & Imsak */}
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 px-3 py-1.5 rounded-xl bg-slate-100/80 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-400">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
          <span>
            <strong className="text-slate-800 dark:text-slate-200">{t.sunrise}:</strong>{' '}
            <span dir="ltr" className="font-mono tabular-nums">{sunriseTime}</span>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            <strong className="text-slate-800 dark:text-slate-200">{t.imsak}:</strong>{' '}
            <span dir="ltr" className="font-mono tabular-nums">{imsakTime}</span>
          </span>
        </div>
        <span className="text-[10px] text-slate-500 dark:text-slate-400 hidden sm:inline">
          {ex.sunriseBoundaryNote}
        </span>
      </div>

      {/* Rakat Breakdown Modal (Obligatory Prayers Only) */}
      {selectedRakatPrayer && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {getPrayerLocalizedName(selectedRakatPrayer)}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedRakatPrayer(null)}
                className="p-2 text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg cursor-pointer"
                aria-label={t.close}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 flex flex-col gap-2.5 text-xs text-slate-700 dark:text-slate-300">
              <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                <span className="font-medium">Fard</span>
                <span className="font-bold text-emerald-700 dark:text-emerald-400 font-mono">
                  {localizeDigits(RAKAT_DETAILS[selectedRakatPrayer].fard, language, useLocalDigits)}
                </span>
              </div>
              {RAKAT_DETAILS[selectedRakatPrayer].sunnahMuakkadah > 0 && (
                <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                  <span className="font-medium">Sunnah Mu’akkadah</span>
                  <span className="font-semibold text-teal-700 dark:text-teal-400 font-mono">
                    {localizeDigits(RAKAT_DETAILS[selectedRakatPrayer].sunnahMuakkadah, language, useLocalDigits)}
                  </span>
                </div>
              )}
              {RAKAT_DETAILS[selectedRakatPrayer].sunnahGhairMuakkadah && (
                <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                  <span className="font-medium">Sunnah Ghair Mu’akkadah</span>
                  <span className="font-semibold font-mono">
                    {localizeDigits(RAKAT_DETAILS[selectedRakatPrayer].sunnahGhairMuakkadah!, language, useLocalDigits)}
                  </span>
                </div>
              )}
              {RAKAT_DETAILS[selectedRakatPrayer].witr && (
                <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                  <span className="font-medium">Witr</span>
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400 font-mono">
                    {localizeDigits(RAKAT_DETAILS[selectedRakatPrayer].witr!, language, useLocalDigits)}
                  </span>
                </div>
              )}
              {RAKAT_DETAILS[selectedRakatPrayer].nafl && (
                <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                  <span className="font-medium">Nafl</span>
                  <span className="font-semibold font-mono">
                    {localizeDigits(RAKAT_DETAILS[selectedRakatPrayer].nafl!, language, useLocalDigits)}
                  </span>
                </div>
              )}

              <p className="mt-2 text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed bg-slate-50 dark:bg-slate-800/60 p-3 rounded-lg">
                {RAKAT_DETAILS[selectedRakatPrayer].notes}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setSelectedRakatPrayer(null)}
              className="mt-5 w-full min-h-[44px] rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 py-2.5 text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
            >
              {t.close}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
