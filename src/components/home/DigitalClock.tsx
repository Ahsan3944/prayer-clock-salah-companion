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

  const dateLabels = {
    en: { gregorian: 'Gregorian', bangla: 'Bangla', hijri: 'Hijri' },
    bn: { gregorian: 'ইংরেজি', bangla: 'বাংলা', hijri: 'হিজরি' },
    hi: { gregorian: 'अंग्रेज़ी', bangla: 'बांग्ला', hijri: 'हिजरी' },
    ur: { gregorian: 'عیسوی', bangla: 'بنگلہ', hijri: 'ہجری' },
    ar: { gregorian: 'ميلادي', bangla: 'بنغالي', hijri: 'هجري' },
  }[language] || { gregorian: 'Gregorian', bangla: 'Bangla', hijri: 'Hijri' };

  const bengaliDate = getBengaliDate(currentTime, language, useLocalDigits);

  return (
    <div className="flex flex-col items-center justify-center text-center py-1 sm:py-2 w-full">
      {/* Dominant live clock — aria-live="off" prevents 1-second screen-reader announcements */}
      <div
        aria-live="off"
        role="timer"
        dir="ltr"
        className="flex items-baseline justify-center font-mono tabular-nums tracking-tight text-slate-900 dark:text-slate-50 leading-none select-none"
      >
        <span className="text-[clamp(2.5rem,11vw,4rem)] font-bold tracking-tight leading-none">
          {hoursStr}:{minutesStr}
        </span>
        {prayerSettings.showSeconds && (
          <span className="text-lg sm:text-2xl md:text-[26px] text-slate-400 dark:text-slate-500 font-semibold ms-1">
            :{secondsStr}
          </span>
        )}
        {prayerSettings.timeFormat === '12h' && (
          <span className="text-xs sm:text-sm md:text-base text-emerald-800 dark:text-emerald-400 font-bold ms-1.5 tracking-normal uppercase">
            {period}
          </span>
        )}
      </div>

      {/* Three separately styled, clearly labeled dates (full weekday + date, zero ellipses) */}
      <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-1.5 sm:gap-2 mt-2.5">
        <div className="flex sm:flex-col items-center sm:items-start justify-between gap-2 sm:gap-0.5 px-3 py-1.5 sm:py-2 rounded-xl bg-white dark:bg-[#0f1715] border border-[#e6e1d6] dark:border-[#1d2b27] text-start">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 shrink-0">
            {dateLabels.gregorian}
          </span>
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-100 leading-snug text-end sm:text-start">
            {gregorianDateStr}
          </span>
        </div>

        <div className="flex sm:flex-col items-center sm:items-start justify-between gap-2 sm:gap-0.5 px-3 py-1.5 sm:py-2 rounded-xl bg-amber-50/65 dark:bg-amber-950/20 border border-amber-200/70 dark:border-amber-800/40 text-start">
          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 shrink-0">
            {dateLabels.bangla}
          </span>
          <span className="text-xs font-semibold text-slate-800 dark:text-amber-100 leading-snug tabular-nums text-end sm:text-start">
            {bengaliDate.formatted}
          </span>
        </div>

        <div
          title={getHijriDisclaimer(language)}
          className="flex sm:flex-col items-center sm:items-start justify-between gap-2 sm:gap-0.5 px-3 py-1.5 sm:py-2 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/35 border border-emerald-200/80 dark:border-emerald-800/50 text-start"
        >
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-400 shrink-0">
            {dateLabels.hijri}
          </span>
          <span className="text-xs font-bold text-emerald-950 dark:text-emerald-100 leading-snug tabular-nums text-end sm:text-start">
            {hijriStr || '—'}
          </span>
        </div>
      </div>
    </div>
  );
};
