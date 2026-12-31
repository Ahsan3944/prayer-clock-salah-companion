import React, { useEffect, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, Download, Printer } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CalendarTableSkeleton, DeferredReveal } from '../common/Skeletons';
import {
  fetchOrComputeMonthSchedule,
  formatTimeDisplay,
  getNowInTimezone,
  localizeDigits,
} from '../../services/prayer-service';
import { DailyPrayerTimes } from '../../types';

const LOCALE_MAP = {
  en: 'en-US',
  bn: 'bn-BD',
  hi: 'hi-IN',
  ur: 'ur-PK',
  ar: 'ar-SA',
};

export const MonthlyTimetable: React.FC = () => {
  const { activeLocation, prayerSettings, accessibilityPrefs, language, t, ex } = useApp();
  const initialNow = getNowInTimezone(activeLocation.timezone);
  const [currentYear, setCurrentYear] = useState(() => initialNow.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(() => initialNow.getMonth() + 1);
  const [schedules, setSchedules] = useState<DailyPrayerTimes[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const locale = LOCALE_MAP[language] || 'en-US';
  const fmtNum = (n: number | string) =>
    localizeDigits(n, language, accessibilityPrefs.localizedNumerals);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    fetchOrComputeMonthSchedule(currentYear, currentMonth, activeLocation, prayerSettings, language)
      .then((data) => {
        if (isMounted) {
          setSchedules(data);
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [currentYear, currentMonth, activeLocation, prayerSettings, language]);

  const handlePrev = () => {
    if (currentMonth === 1) {
      setCurrentYear((y) => y - 1);
      setCurrentMonth(12);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const handleNext = () => {
    if (currentMonth === 12) {
      setCurrentYear((y) => y + 1);
      setCurrentMonth(1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    if (!schedules.length) return;
    const headers = ['Date', 'Hijri', 'Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
    const rows = schedules.map((s) => [
      s.dateString,
      `${s.hijriDate.day} ${s.hijriDate.monthNameEn}`,
      s.timings.Fajr,
      s.timings.Sunrise,
      s.timings.Dhuhr,
      s.timings.Asr,
      s.timings.Maghrib,
      s.timings.Isha,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const safeCity = activeLocation.name.replace(/[^a-zA-Z0-9_-]/g, '_');
    link.setAttribute('download', `Prayer_Timetable_${safeCity}_${currentYear}_${currentMonth}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const monthTitle = new Intl.DateTimeFormat(locale, { month: 'long' }).format(
    new Date(currentYear, currentMonth - 1, 1)
  );
  const locNow = getNowInTimezone(activeLocation.timezone);
  const todayStr = `${locNow.getFullYear()}-${String(locNow.getMonth() + 1).padStart(2, '0')}-${String(
    locNow.getDate()
  ).padStart(2, '0')}`;

  return (
    <div className="w-full flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              aria-label={ex.previous}
            >
              <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
            </button>
            <Calendar className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {monthTitle} {fmtNum(currentYear)}
            </h3>
            <button
              type="button"
              onClick={handleNext}
              className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              aria-label={ex.next}
            >
              <ChevronRight className="w-4 h-4 rtl:rotate-180" />
            </button>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {activeLocation.name}, {activeLocation.country} · {prayerSettings.methodName} ·{' '}
            {prayerSettings.asrSchool === 'hanafi' ? t.hanafiAsr : t.standardAsr}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 print:hidden">
          <button
            type="button"
            onClick={handleExportCSV}
            className="min-h-[38px] flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="min-h-[38px] flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print</span>
          </button>
        </div>
      </div>

      <div className="w-full overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
        {isLoading ? (
          <DeferredReveal delayMs={100}>
            <CalendarTableSkeleton />
          </DeferredReveal>
        ) : (
          <table className="w-full text-xs text-start">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800 sticky top-0">
              <tr>
                <th className="py-3 px-3 font-semibold text-start">{t.today}</th>
                <th className="py-3 px-3 font-semibold text-start">Hijri</th>
                <th className="py-3 px-3 font-semibold text-start text-emerald-700 dark:text-emerald-400">{t.fajr}</th>
                <th className="py-3 px-3 font-semibold text-start text-slate-500">{t.sunrise}</th>
                <th className="py-3 px-3 font-semibold text-start text-emerald-700 dark:text-emerald-400">{t.dhuhr}</th>
                <th className="py-3 px-3 font-semibold text-start text-emerald-700 dark:text-emerald-400">{t.asr}</th>
                <th className="py-3 px-3 font-semibold text-start text-emerald-700 dark:text-emerald-400">{t.maghrib}</th>
                <th className="py-3 px-3 font-semibold text-start text-emerald-700 dark:text-emerald-400">{t.isha}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-mono tabular-nums">
              {schedules.map((day) => {
                const isToday = day.dateString === todayStr;
                const dObj = new Date(currentYear, currentMonth - 1, day.gregorianDate.day);
                const weekdayShort = new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(dObj);

                return (
                  <tr
                    key={day.dateString}
                    className={`transition-colors ${
                      isToday
                        ? 'bg-emerald-50/70 dark:bg-emerald-950/30 font-semibold text-emerald-900 dark:text-emerald-200'
                        : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/40 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <td className="py-2.5 px-3 font-sans whitespace-nowrap">
                      {fmtNum(day.gregorianDate.day)} {weekdayShort}
                    </td>
                    <td className="py-2.5 px-3 font-sans text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {fmtNum(day.hijriDate.day)} {day.hijriDate.monthNameLocalized}
                    </td>
                    <td className="py-2.5 px-3">{fmtNum(formatTimeDisplay(day.timings.Fajr, prayerSettings.timeFormat))}</td>
                    <td className="py-2.5 px-3 text-slate-500">{fmtNum(formatTimeDisplay(day.timings.Sunrise, prayerSettings.timeFormat))}</td>
                    <td className="py-2.5 px-3">{fmtNum(formatTimeDisplay(day.timings.Dhuhr, prayerSettings.timeFormat))}</td>
                    <td className="py-2.5 px-3">{fmtNum(formatTimeDisplay(day.timings.Asr, prayerSettings.timeFormat))}</td>
                    <td className="py-2.5 px-3">{fmtNum(formatTimeDisplay(day.timings.Maghrib, prayerSettings.timeFormat))}</td>
                    <td className="py-2.5 px-3">{fmtNum(formatTimeDisplay(day.timings.Isha, prayerSettings.timeFormat))}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
