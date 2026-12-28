import React from 'react';
import { AlertCircle, Clock } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatCountdownMs, formatTimeDisplay, localizeDigits } from '../../services/prayer-service';

export const CurrentPrayerBanner: React.FC = () => {
  const {
    currentPrayerStatus,
    todayPrayerTimes,
    prayerSettings,
    language,
    accessibilityPrefs,
    t,
  } = useApp();
  const useLocalDigits = accessibilityPrefs.localizedNumerals;

  if (!currentPrayerStatus || !todayPrayerTimes) {
    return (
      <div className="w-full h-36 bg-slate-200/70 dark:bg-slate-800/60 rounded-2xl animate-pulse" />
    );
  }

  const {
    currentPrayer,
    currentPrayerEndTime,
    currentPrayerTimeRemainingMs,
    currentPrayerElapsedPercent,
    windowEnded,
    lastEndedPrayer,
    nextPrayer,
    nextPrayerStartTime,
    nextPrayerTimeRemainingMs,
    isMakruhTime,
    makruhReason,
  } = currentPrayerStatus;

  const getPrayerLocalizedName = (name: string) => {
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

  const formattedNextStartTime = formatTimeDisplay(
    nextPrayerStartTime,
    prayerSettings.timeFormat,
    language,
    useLocalDigits
  );
  const formattedCurrentEndTime = currentPrayerEndTime
    ? formatTimeDisplay(currentPrayerEndTime, prayerSettings.timeFormat, language, useLocalDigits)
    : null;

  return (
    <div className="w-full flex flex-col gap-2">
      {isMakruhTime && (
        <div
          role="alert"
          className="flex items-start gap-2 px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-[11px] leading-snug"
        >
          <AlertCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold">{t.makruhNotice}: </span>
            <span>{t.makruhDescription || makruhReason}</span>
          </div>
        </div>
      )}

      <div className="relative overflow-hidden rounded-xl sm:rounded-2xl bg-gradient-to-br from-emerald-800 to-teal-900 text-white px-3.5 py-3 sm:px-5 sm:py-4 shadow-md shadow-emerald-950/15">
        <div className="flex flex-col gap-2">
          {/* Top Row: Next Salah & Countdown */}
          <div className="flex items-end justify-between gap-3">
            <div className="min-w-0">
              <span className="block text-[10px] sm:text-[11px] uppercase tracking-wider text-emerald-200 font-medium leading-none">
                {t.nextSalah}
              </span>
              <div className="flex flex-wrap items-baseline gap-x-1.5 mt-1">
                <h2 className="text-lg sm:text-2xl font-bold tracking-tight text-white leading-tight truncate">
                  {getPrayerLocalizedName(nextPrayer)}
                </h2>
                <span className="text-xs sm:text-sm text-emerald-100/90 font-mono tabular-nums" dir="ltr">
                  · {formattedNextStartTime}
                </span>
              </div>
            </div>

            <div className="text-end shrink-0">
              <span className="block text-[10px] sm:text-[11px] uppercase tracking-wider text-emerald-200 font-medium leading-none">
                {t.timeRemaining}
              </span>
              <div
                aria-live="off"
                dir="ltr"
                className="text-lg sm:text-2xl font-bold font-mono tabular-nums text-white mt-1 leading-tight"
              >
                {formatCountdownMs(nextPrayerTimeRemainingMs, language, useLocalDigits)}
              </div>
            </div>
          </div>

          {/* Middle Row: Current Prayer Window Status & Separate Remaining Time */}
          <div className="pt-2 border-t border-white/15 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-[11px] sm:text-xs">
            {currentPrayer ? (
              <div className="flex items-center gap-1.5 text-emerald-100 min-w-0">
                <Clock className="w-3.5 h-3.5 text-emerald-300 shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {t.currentSalah}:{' '}
                  <strong className="text-white font-semibold">
                    {getPrayerLocalizedName(currentPrayer)}
                  </strong>
                  {formattedCurrentEndTime && (
                    <span dir="ltr" className="text-emerald-100/90 font-mono">
                      {' '}· {formattedCurrentEndTime}
                    </span>
                  )}
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-emerald-100/90 min-w-0">
                <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {windowEnded && lastEndedPrayer
                    ? `${getPrayerLocalizedName(lastEndedPrayer)} · ${t.windowEnded}${formattedCurrentEndTime ? ` (${formattedCurrentEndTime})` : ''}`
                    : `${t.upcoming}: ${getPrayerLocalizedName(nextPrayer)}`}
                </span>
              </div>
            )}

            {currentPrayer && (
              <span
                aria-live="off"
                dir="ltr"
                className="text-emerald-100 font-mono tabular-nums shrink-0"
              >
                {formatCountdownMs(currentPrayerTimeRemainingMs, language, useLocalDigits)}
              </span>
            )}
          </div>

          {/* Bottom Row: Slim Progress Bar + Percent */}
          {currentPrayer && (
            <div className="flex items-center gap-2.5">
              <div
                role="progressbar"
                aria-valuenow={Math.round(currentPrayerElapsedPercent)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={t.windowProgress}
                className="flex-1 bg-white/20 h-1.5 rounded-full overflow-hidden"
              >
                <div
                  className="bg-emerald-300 h-full rounded-full transition-all duration-700"
                  style={{ width: `${currentPrayerElapsedPercent}%` }}
                />
              </div>
              <span className="text-[11px] text-emerald-100 font-mono tabular-nums shrink-0">
                {localizeDigits(Math.round(currentPrayerElapsedPercent), language, useLocalDigits)}%
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
