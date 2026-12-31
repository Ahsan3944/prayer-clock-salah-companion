import React from 'react';
import { AlertCircle, Clock, Moon, Sparkles, Sun } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatCountdownMs, formatTimeDisplay, localizeDigits } from '../../services/prayer-service';
import {
  SPECIAL_OCCASION_STRINGS,
  computeEidPrayerWindow,
  computeRamadanFastingWindow,
  detectSpecialOccasion,
} from '../../services/prayer/special-occasion-service';

export const CurrentPrayerBanner: React.FC = () => {
  const {
    currentPrayerStatus,
    todayPrayerTimes,
    currentTime,
    prayerSettings,
    language,
    accessibilityPrefs,
    t,
  } = useApp();
  const useLocalDigits = accessibilityPrefs.localizedNumerals;

  if (!currentPrayerStatus || !todayPrayerTimes) {
    return (
      <div
        className="w-full rounded-xl sm:rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-3 sm:px-5 sm:py-4 space-y-2.5"
        aria-busy="true"
        aria-live="polite"
      >
        <div className="flex items-end justify-between gap-3">
          <div className="space-y-1.5">
            <div className="skel h-3 w-20 rounded" />
            <div className="skel h-6 w-36 rounded-md" />
          </div>
          <div className="space-y-1.5 flex flex-col items-end">
            <div className="skel h-3 w-16 rounded" />
            <div className="skel h-6 w-24 rounded-md" />
          </div>
        </div>
        <div className="skel h-1.5 w-full rounded-full" />
      </div>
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

  const sp = SPECIAL_OCCASION_STRINGS[language] || SPECIAL_OCCASION_STRINGS.en;
  const occasion = detectSpecialOccasion(todayPrayerTimes.hijriDate);
  const eidWindow =
    occasion === 'eid_al_fitr' || occasion === 'eid_al_adha'
      ? computeEidPrayerWindow(todayPrayerTimes, currentTime, occasion)
      : null;
  const ramadanWindow =
    occasion === 'ramadan'
      ? computeRamadanFastingWindow(todayPrayerTimes, currentTime)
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

      <div className="relative overflow-hidden rounded-2xl border border-[#dfcb9c] dim:border-[#b99560] dark:border-transparent bg-gradient-to-br from-[#faf2de] via-[#f3e5c3] to-[#ead5a7] dim:from-[#e2caa2] dim:via-[#d8bc8f] dim:to-[#cda977] dark:from-[#064e3b] dark:via-[#065f46] dark:to-[#0d4d48] text-[#2c1f0e] dim:text-[#23180b] dark:text-white px-4 py-3.5 sm:px-5 sm:py-4 shadow-sm shadow-amber-950/10 dim:shadow-[#3b2912]/12 dark:shadow-md dark:shadow-emerald-950/15 dark:ring-1 dark:ring-white/10">
        <div className="flex flex-col gap-2">
          {/* Top Row: Next Salah & Countdown */}
          <div className="flex items-end justify-between gap-3">
            <div className="min-w-0">
              <span className="block text-[10px] sm:text-[11px] uppercase tracking-wider text-[#6e5226] dim:text-[#573e1c] dark:text-emerald-200 font-medium leading-none">
                {t.nextSalah}
              </span>
              <div className="flex flex-wrap items-baseline gap-x-1.5 mt-1">
                <h2 className="text-lg sm:text-2xl font-bold tracking-tight text-[#2c1f0e] dim:text-[#23180b] dark:text-white leading-tight truncate">
                  {getPrayerLocalizedName(nextPrayer)}
                </h2>
                <span className="text-xs sm:text-sm text-[#4f3a1b] dim:text-[#3e2b13] dark:text-emerald-100/90 font-mono tabular-nums" dir="ltr">
                  · {formattedNextStartTime}
                </span>
              </div>
            </div>

            <div className="text-end shrink-0">
              <span className="block text-[10px] sm:text-[11px] uppercase tracking-wider text-[#6e5226] dim:text-[#573e1c] dark:text-emerald-200 font-medium leading-none">
                {t.timeRemaining}
              </span>
              <div
                aria-live="off"
                dir="ltr"
                className="text-lg sm:text-2xl font-bold font-mono tabular-nums text-[#2c1f0e] dim:text-[#23180b] dark:text-white mt-1 leading-tight"
              >
                {formatCountdownMs(nextPrayerTimeRemainingMs, language, useLocalDigits)}
              </div>
            </div>
          </div>

          {/* Middle Row: Current Prayer Window Status & Separate Remaining Time */}
          <div className="pt-2 border-t border-[#cbb07a]/55 dim:border-[#9e7d4b]/45 dark:border-white/15 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-[11px] sm:text-xs">
            {currentPrayer ? (
              <div className="flex items-center gap-1.5 text-[#4f3a1b] dim:text-[#3e2b13] dark:text-emerald-100 min-w-0">
                <Clock className="w-3.5 h-3.5 text-[#8a6523] dim:text-[#6a481a] dark:text-emerald-300 shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {t.currentSalah}:{' '}
                  <strong className="text-[#2c1f0e] dim:text-[#23180b] dark:text-white font-semibold">
                    {getPrayerLocalizedName(currentPrayer)}
                  </strong>
                  {formattedCurrentEndTime && (
                    <span dir="ltr" className="text-[#4f3a1b] dim:text-[#3e2b13] dark:text-emerald-100/90 font-mono">
                      {' '}· {formattedCurrentEndTime}
                    </span>
                  )}
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-[#4f3a1b] dim:text-[#3e2b13] dark:text-emerald-100/90 min-w-0">
                <Clock className="w-3.5 h-3.5 text-[#8a6523] dim:text-[#6a481a] dark:text-emerald-100/90 shrink-0" aria-hidden="true" />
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
                className="text-[#3e2c12] dim:text-[#2f200d] dark:text-emerald-100 font-mono tabular-nums shrink-0"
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
                className="flex-1 bg-[#c9ab6d]/35 dim:bg-[#6e4f23]/25 dark:bg-white/20 h-1.5 rounded-full overflow-hidden"
              >
                <div
                  className="bg-[#8f681f] dim:bg-[#6b4714] dark:bg-emerald-300 h-full rounded-full transition-all duration-700"
                  style={{ width: `${currentPrayerElapsedPercent}%` }}
                />
              </div>
              <span className="text-[11px] text-[#4f3a1b] dim:text-[#3e2b13] dark:text-emerald-100 font-mono tabular-nums shrink-0">
                {localizeDigits(Math.round(currentPrayerElapsedPercent), language, useLocalDigits)}%
              </span>
            </div>
          )}

          {/* Embedded Eid Prayer Window — visible ONLY on Eid al-Fitr (1 Shawwal) or Eid al-Adha (10 Dhul Hijjah) */}
          {eidWindow && (
            <div
              data-occasion={eidWindow.kind}
              className="mt-1 pt-2.5 border-t border-[#cbb07a]/55 dim:border-[#9e7d4b]/45 dark:border-white/15 flex flex-col gap-1.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                <div className="flex items-center gap-1.5 min-w-0">
                  <Sparkles className="w-3.5 h-3.5 text-[#8a5d14] dim:text-[#634010] dark:text-amber-300 shrink-0" aria-hidden="true" />
                  <span className="text-xs sm:text-sm font-bold text-[#6b4810] dim:text-[#442c0d] dark:text-amber-100 truncate">
                    {eidWindow.kind === 'eid_al_fitr' ? sp.eidAlFitrPrayer : sp.eidAlAdhaPrayer}
                  </span>
                </div>
                <span
                  dir="ltr"
                  className="text-xs sm:text-sm font-bold font-mono tabular-nums text-[#2c1f0e] dim:text-[#23180b] dark:text-white shrink-0"
                >
                  {formatTimeDisplay(eidWindow.startTime, prayerSettings.timeFormat, language, useLocalDigits)}
                  {' – '}
                  {formatTimeDisplay(eidWindow.endTime, prayerSettings.timeFormat, language, useLocalDigits)}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-[10.5px] sm:text-[11px] text-[#4f3a1b] dim:text-[#3e2b13] dark:text-emerald-100/90">
                <span>
                  {sp.eidWindowLabel} ·{' '}
                  {eidWindow.status === 'open'
                    ? sp.eidWindowOpen
                    : eidWindow.status === 'upcoming'
                    ? sp.eidWindowUpcoming
                    : sp.eidWindowEnded}
                </span>
                {eidWindow.status !== 'ended' && (
                  <span dir="ltr" className="font-mono font-semibold text-[#5c3d0d] dim:text-[#3b2408] dark:text-amber-200 tabular-nums shrink-0">
                    {formatCountdownMs(eidWindow.remainingMs, language, useLocalDigits)}
                  </span>
                )}
              </div>

              <p className="text-[10px] leading-snug text-[#5a4424] dim:text-[#473218] dark:text-emerald-100/75">
                {sp.eidJamaatNote}
              </p>
            </div>
          )}

          {/* Embedded Ramadan Fasting Strip — visible ONLY during Ramadan (Hijri Month 9) */}
          {ramadanWindow && (
            <div
              data-occasion="ramadan"
              className="mt-1 pt-2.5 border-t border-[#cbb07a]/55 dim:border-[#9e7d4b]/45 dark:border-white/15 flex flex-col gap-1.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[11px] sm:text-xs">
                <span className="inline-flex items-center gap-1.5 font-bold text-[#6b4810] dim:text-[#442c0d] dark:text-amber-100">
                  <Moon className="w-3.5 h-3.5 text-[#8a5d14] dim:text-[#634010] dark:text-amber-300 shrink-0" aria-hidden="true" />
                  <span>
                    {sp.ramadanDayLabel} {localizeDigits(ramadanWindow.day, language, useLocalDigits)}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#4f3a1b] dim:text-[#3e2b13] dark:text-emerald-100 shrink-0">
                  <span>
                    {ramadanWindow.phase === 'before_sehri'
                      ? sp.sehriEnds
                      : ramadanWindow.phase === 'fasting'
                      ? sp.iftarAt
                      : sp.nextSehri}
                    :
                  </span>
                  <span dir="ltr" className="font-mono font-bold text-[#5c3d0d] dim:text-[#3b2408] dark:text-amber-200 tabular-nums">
                    {formatCountdownMs(ramadanWindow.nextTimeRemainingMs, language, useLocalDigits)}
                  </span>
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px] sm:text-xs">
                <div className="flex items-center justify-between gap-1 rounded-lg border border-[#d9c18e]/60 dim:border-[#b08e59]/55 dark:border-transparent bg-[#fffaf0]/65 dim:bg-[#f6eddc]/55 dark:bg-white/10 px-2.5 py-1.5">
                  <span className="text-[#4f3a1b] dim:text-[#3e2b13] dark:text-emerald-100/90 inline-flex items-center gap-1 truncate">
                    <Moon className="w-3 h-3 text-[#7a5a26] dim:text-[#5c3f18] dark:text-emerald-200 shrink-0" aria-hidden="true" />
                    <span className="truncate">{sp.sehriEnds}</span>
                  </span>
                  <span dir="ltr" className="font-mono font-bold text-[#2c1f0e] dim:text-[#23180b] dark:text-white tabular-nums shrink-0">
                    {formatTimeDisplay(ramadanWindow.sehriEndTime, prayerSettings.timeFormat, language, useLocalDigits)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-1 rounded-lg border border-[#d9c18e]/60 dim:border-[#b08e59]/55 dark:border-transparent bg-[#fffaf0]/65 dim:bg-[#f6eddc]/55 dark:bg-white/10 px-2.5 py-1.5">
                  <span className="text-[#4f3a1b] dim:text-[#3e2b13] dark:text-emerald-100/90 inline-flex items-center gap-1 truncate">
                    <Sun className="w-3 h-3 text-[#9a6310] dim:text-[#6b430c] dark:text-amber-300 shrink-0" aria-hidden="true" />
                    <span className="truncate">{sp.iftarAt}</span>
                  </span>
                  <span dir="ltr" className="font-mono font-bold text-[#2c1f0e] dim:text-[#23180b] dark:text-white tabular-nums shrink-0">
                    {formatTimeDisplay(ramadanWindow.iftarTime, prayerSettings.timeFormat, language, useLocalDigits)}
                  </span>
                </div>
              </div>

              {ramadanWindow.phase === 'fasting' && (
                <div className="flex items-center gap-2">
                  <div
                    role="progressbar"
                    aria-valuenow={Math.round(ramadanWindow.fastProgressPercent)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={sp.fastingNow}
                    className="flex-1 bg-[#c9ab6d]/35 dim:bg-[#6e4f23]/25 dark:bg-white/15 h-1 rounded-full overflow-hidden"
                  >
                    <div
                      className="bg-[#9c6f19] dim:bg-[#6b4714] dark:bg-amber-300 h-full rounded-full transition-all duration-700"
                      style={{ width: `${ramadanWindow.fastProgressPercent}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-[#5a4424] dim:text-[#442c0d] dark:text-amber-100/90 font-mono tabular-nums shrink-0">
                    {sp.fastingNow} · {localizeDigits(Math.round(ramadanWindow.fastProgressPercent), language, useLocalDigits)}%
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
