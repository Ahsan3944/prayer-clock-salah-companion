import React from 'react';
import { useApp } from '../../context/AppContext';
import { localizeDigits } from '../../services/prayer-service';
import { getHijriDisclaimer } from '../../services/hijri-calendar';
import { getBengaliDate } from '../../services/bengali-calendar';

export const DigitalClock: React.FC = () => {
  const { currentTime, prayerSettings, todayPrayerTimes, language, accessibilityPrefs } = useApp();
  const useLocalDigits = accessibilityPrefs.localizedNumerals;

  let hours = currentTime.getHours();
  const minutes = currentTime.getMinutes();
  const seconds = currentTime.getSeconds();

  let period = '';
  if (prayerSettings.timeFormat === '12h') {
    period = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12;
  }

  const hoursStr = localizeDigits(hours.toString().padStart(2, '0'), language, useLocalDigits);
  const minutesStr = localizeDigits(minutes.toString().padStart(2, '0'), language, useLocalDigits);
  const secondsStr = localizeDigits(seconds.toString().padStart(2, '0'), language, useLocalDigits);

  const localeMap: Record<string, string> = {
    en: 'en-US',
    bn: 'bn-BD',
    hi: 'hi-IN',
    ur: 'ur-PK',
    ar: 'ar-SA',
  };

  let gregorianDateStr = '';
  try {
    gregorianDateStr = currentTime.toLocaleDateString(localeMap[language] || undefined, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    gregorianDateStr = currentTime.toDateString();
  }

  const hijriStr = todayPrayerTimes?.hijriDate
    ? `${localizeDigits(todayPrayerTimes.hijriDate.day, language, useLocalDigits)} ${todayPrayerTimes.hijriDate.monthNameLocalized} ${localizeDigits(todayPrayerTimes.hijriDate.year, language, useLocalDigits)} ${todayPrayerTimes.hijriDate.designation}`
    : '';

  const bengaliDate = getBengaliDate(currentTime, language, useLocalDigits);

  return (
    <div className="flex flex-col items-center justify-center text-center py-1 sm:py-2">
      {/* Live Gregorian + Hijri Date */}
      <div className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 font-medium leading-tight">
        <span>{gregorianDateStr}</span>
        {hijriStr && (
          <>
            <span aria-hidden="true">·</span>
            <span
              className="text-emerald-800 dark:text-emerald-400 font-semibold"
              title={getHijriDisclaimer(language)}
            >
              {hijriStr}
            </span>
          </>
        )}
      </div>

      {/* Subtle Bengali (Bangabda) Calendar Line — auto-updates live with currentTime */}
      <div className="text-[10.5px] sm:text-[11px] text-slate-500 dark:text-slate-400 font-medium leading-tight mt-0.5 tabular-nums">
        {bengaliDate.formatted}
      </div>

      {/* aria-live="off" prevents 1-second screen-reader announcements */}
      <div
        aria-live="off"
        role="timer"
        dir="ltr"
        className="flex items-baseline justify-center font-mono tabular-nums tracking-tight text-slate-900 dark:text-slate-50 mt-0.5 leading-none select-none"
      >
        <span className="text-[clamp(2.25rem,10vw,3.75rem)] font-bold tracking-tight leading-none">
          {hoursStr}:{minutesStr}
        </span>
        {prayerSettings.showSeconds && (
          <span className="text-base sm:text-xl md:text-2xl text-slate-400 dark:text-slate-500 font-semibold ms-1">
            :{secondsStr}
          </span>
        )}
        {prayerSettings.timeFormat === '12h' && (
          <span className="text-xs sm:text-sm md:text-base text-slate-500 dark:text-slate-400 font-semibold ms-1.5 tracking-normal uppercase">
            {period}
          </span>
        )}
      </div>
    </div>
  );
};
