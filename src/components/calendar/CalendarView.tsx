import React, { useEffect, useState } from 'react';
import { ArrowLeft, Calendar as CalendarIcon, ChevronLeft, ChevronRight, Info, Table, Moon, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  getHijriDisclaimer,
  gregorianToHijri,
  VERIFIED_HISTORICAL_EVENTS,
} from '../../services/hijri-calendar';
import {
  fetchOrComputeMonthSchedule,
  formatTimeDisplay,
  getNowInTimezone,
  localizeDigits,
} from '../../services/prayer-service';
import { DailyPrayerTimes, HistoricalEvent } from '../../types';
import { EventDetailModal } from './EventDetailModal';
import { MonthlyTimetable } from './MonthlyTimetable';
import { RamadanMode } from './RamadanMode';

type CalendarSubMode = 'grid' | 'timetable' | 'ramadan';

const LOCALE_MAP = {
  en: 'en-US',
  bn: 'bn-BD',
  hi: 'hi-IN',
  ur: 'ur-PK',
  ar: 'ar-SA',
};

const CALENDAR_STATE_KEY = 'salah_calendar_state';

function readSavedCalendarState(): { subMode?: CalendarSubMode; year?: number; month?: number; day?: number } {
  if (typeof window === 'undefined' || !window.sessionStorage) return {};
  try {
    const raw = window.sessionStorage.getItem(CALENDAR_STATE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export const CalendarView: React.FC = () => {
  const {
    activeLocation,
    prayerSettings,
    updatePrayerSettings,
    accessibilityPrefs,
    language,
    t,
    ex,
    toggleCalendar,
  } = useApp();

  const savedCal = readSavedCalendarState();
  const [subMode, setSubMode] = useState<CalendarSubMode>(savedCal.subMode || 'grid');

  const [viewDate, setViewDate] = useState(() => {
    if (savedCal.year && savedCal.month) {
      return new Date(savedCal.year, savedCal.month - 1, 1);
    }
    return getNowInTimezone(activeLocation.timezone);
  });
  const [selectedDayNumber, setSelectedDayNumber] = useState(
    () => savedCal.day || getNowInTimezone(activeLocation.timezone).getDate()
  );
  const [monthSchedules, setMonthSchedules] = useState<DailyPrayerTimes[]>([]);
  const [activeEventModal, setActiveEventModal] = useState<HistoricalEvent | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.sessionStorage) return;
    try {
      window.sessionStorage.setItem(
        CALENDAR_STATE_KEY,
        JSON.stringify({
          subMode,
          year: viewDate.getFullYear(),
          month: viewDate.getMonth() + 1,
          day: selectedDayNumber,
        })
      );
    } catch {
      // ignore
    }
  }, [subMode, viewDate, selectedDayNumber]);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth() + 1;
  const locale = LOCALE_MAP[language] || 'en-US';
  const fmtNum = (n: number | string) =>
    localizeDigits(n, language, accessibilityPrefs.localizedNumerals);

  useEffect(() => {
    let active = true;
    fetchOrComputeMonthSchedule(year, month, activeLocation, prayerSettings, language)
      .then((data) => {
        if (active) setMonthSchedules(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [year, month, activeLocation, prayerSettings, language]);

  const daysInMonth = new Date(year, month, 0).getDate();
  const firstDayWeekday = new Date(year, month - 1, 1).getDay();

  const handlePrevMonth = () => {
    setViewDate(new Date(year, month - 2, 1));
    setSelectedDayNumber(1);
  };

  const handleNextMonth = () => {
    setViewDate(new Date(year, month, 1));
    setSelectedDayNumber(1);
  };

  const handleToday = () => {
    const today = getNowInTimezone(activeLocation.timezone);
    setViewDate(today);
    setSelectedDayNumber(today.getDate());
  };

  const selectedSchedule = monthSchedules.find((s) => s.gregorianDate.day === selectedDayNumber);

  const getEventForDay = (dayNum: number): HistoricalEvent | null => {
    const gDate = new Date(year, month - 1, dayNum);
    const hijri = gregorianToHijri(gDate, prayerSettings.hijriOffsetDays, language);
    return (
      VERIFIED_HISTORICAL_EVENTS.find(
        (e) => e.hijriMonth === hijri.month && e.hijriDay === hijri.day
      ) || null
    );
  };

  const selectedEvent = selectedSchedule ? getEventForDay(selectedDayNumber) : null;
  const locToday = getNowInTimezone(activeLocation.timezone);

  const weekdayNames = Array.from({ length: 7 }, (_, i) =>
    new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(new Date(2024, 0, 7 + i))
  );
  const monthHeaderLabel = new Intl.DateTimeFormat(locale, { month: 'long' }).format(viewDate);

  return (
    <div className="w-full flex flex-col gap-4 pb-24">
      {/* Calendar Header Bar with Toggle Back/Close */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={toggleCalendar}
          className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
          <span>{t.navCalendar}</span>
        </button>
        <button
          type="button"
          onClick={toggleCalendar}
          className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
          aria-label={t.close}
          title={t.close}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* View Sub-Mode Switcher */}
      <div className="flex items-center justify-between gap-2 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={subMode === 'grid'}
          onClick={() => setSubMode('grid')}
          className={`flex-1 min-h-[42px] flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
            subMode === 'grid'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <CalendarIcon className="w-3.5 h-3.5" />
          <span>{t.calendarView}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={subMode === 'timetable'}
          onClick={() => setSubMode('timetable')}
          className={`flex-1 min-h-[42px] flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
            subMode === 'timetable'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Table className="w-3.5 h-3.5" />
          <span>{t.monthlyTimetable}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={subMode === 'ramadan'}
          onClick={() => setSubMode('ramadan')}
          className={`flex-1 min-h-[42px] flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
            subMode === 'ramadan'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Moon className="w-3.5 h-3.5" />
          <span>{t.ramadanMode}</span>
        </button>
      </div>

      {/* Hijri Calculation Disclaimer */}
      <div className="flex items-start gap-2 px-3.5 py-2.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-900/50 text-xs text-amber-900 dark:text-amber-200">
        <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-700 dark:text-amber-400" />
        <span>{getHijriDisclaimer(language)}</span>
      </div>

      {subMode === 'timetable' && <MonthlyTimetable />}
      {subMode === 'ramadan' && <RamadanMode />}

      {subMode === 'grid' && (
        <>
          {/* Calendar Header with Month Navigation and Moon Sighting Adjustment */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                title={ex.previous}
                aria-label={ex.previous}
              >
                <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
              </button>
              <h2 className="text-base md:text-lg font-bold text-slate-900 dark:text-white">
                {monthHeaderLabel} {fmtNum(year)}
              </h2>
              <button
                type="button"
                onClick={handleNextMonth}
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                title={ex.next}
                aria-label={ex.next}
              >
                <ChevronRight className="w-4 h-4 rtl:rotate-180" />
              </button>
              <button
                type="button"
                onClick={handleToday}
                className="ms-1 min-h-[38px] px-3 py-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 rounded-lg hover:bg-emerald-100 transition-colors cursor-pointer"
              >
                {t.today}
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
              <span className="whitespace-nowrap">{t.moonSightingAdjustment}:</span>
              <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg">
                {[-2, -1, 0, 1, 2].map((offset) => (
                  <button
                    key={offset}
                    type="button"
                    onClick={() => updatePrayerSettings({ hijriOffsetDays: offset })}
                    className={`min-h-[34px] px-2.5 py-0.5 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                      prayerSettings.hijriOffsetDays === offset
                        ? 'bg-emerald-700 text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {offset > 0 ? `+${fmtNum(offset)}` : fmtNum(offset)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Gregorian-First Calendar Grid */}
          <div className="p-3 sm:p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="grid grid-cols-7 gap-1 text-center font-semibold text-xs text-slate-500 dark:text-slate-400 pb-2 border-b border-slate-100 dark:border-slate-800">
              {weekdayNames.map((d, idx) => (
                <div key={idx} className="py-1 truncate">
                  {d}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1 sm:gap-1.5 pt-2">
              {Array.from({ length: firstDayWeekday }).map((_, i) => (
                <div key={`empty-${i}`} className="min-h-[60px] sm:min-h-[76px] rounded-xl bg-slate-50/40 dark:bg-slate-950/20" />
              ))}

              {Array.from({ length: daysInMonth }).map((_, i) => {
                const dayNum = i + 1;
                const isSelected = selectedDayNumber === dayNum;
                const isCurrentToday =
                  locToday.getFullYear() === year &&
                  locToday.getMonth() + 1 === month &&
                  locToday.getDate() === dayNum;

                const daySchedule = monthSchedules.find((s) => s.gregorianDate.day === dayNum);
                const event = getEventForDay(dayNum);

                return (
                  <button
                    key={dayNum}
                    type="button"
                    onClick={() => setSelectedDayNumber(dayNum)}
                    className={`min-h-[60px] sm:min-h-[76px] p-1.5 rounded-xl border flex flex-col justify-between items-center transition-colors cursor-pointer relative ${
                      isSelected
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-600 dark:border-emerald-500 ring-2 ring-emerald-500/20'
                        : isCurrentToday
                        ? 'bg-teal-50/50 dark:bg-teal-950/30 border-teal-400 dark:border-teal-700'
                        : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <span
                      className={`text-sm sm:text-base font-bold font-mono tabular-nums ${
                        isSelected
                          ? 'text-emerald-800 dark:text-emerald-300'
                          : isCurrentToday
                          ? 'text-teal-700 dark:text-teal-400 font-extrabold'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {fmtNum(dayNum)}
                    </span>

                    {daySchedule?.hijriDate && (
                      <span className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 tracking-tight truncate max-w-full">
                        {fmtNum(daySchedule.hijriDate.day)} {daySchedule.hijriDate.monthNameLocalized.slice(0, 6)}
                      </span>
                    )}

                    {event && (
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400"
                        title={event.title[language] || event.title.en}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Date Details & Prayer Times */}
          {selectedSchedule && (
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {new Intl.DateTimeFormat(locale, {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    }).format(new Date(year, month - 1, selectedDayNumber))}
                  </h3>
                  <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                    {fmtNum(selectedSchedule.hijriDate.day)} {selectedSchedule.hijriDate.monthNameLocalized}{' '}
                    {fmtNum(selectedSchedule.hijriDate.year)} {selectedSchedule.hijriDate.designation}
                  </p>
                </div>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {activeLocation.name}
                </span>
              </div>

              {selectedEvent && (
                <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider">
                      {t.verifiedEvents}
                    </span>
                    <h4 className="text-sm font-bold text-emerald-950 dark:text-emerald-100 mt-0.5">
                      {selectedEvent.title[language] || selectedEvent.title.en}
                    </h4>
                    <p className="text-xs text-emerald-900/80 dark:text-emerald-200/80 mt-1 line-clamp-2">
                      {selectedEvent.description[language] || selectedEvent.description.en}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveEventModal(selectedEvent)}
                    className="shrink-0 min-h-[38px] px-3 py-1 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-700 rounded-lg transition-colors cursor-pointer"
                  >
                    {ex.open}
                  </button>
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
                {[
                  { label: t.fajr, time: selectedSchedule.timings.Fajr },
                  { label: t.sunrise, time: selectedSchedule.timings.Sunrise },
                  { label: t.dhuhr, time: selectedSchedule.timings.Dhuhr },
                  { label: t.asr, time: selectedSchedule.timings.Asr },
                  { label: t.maghrib, time: selectedSchedule.timings.Maghrib },
                  { label: t.isha, time: selectedSchedule.timings.Isha },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 text-center"
                  >
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {item.label}
                    </span>
                    <div className="text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
                      {fmtNum(formatTimeDisplay(item.time, prayerSettings.timeFormat))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <EventDetailModal event={activeEventModal} onClose={() => setActiveEventModal(null)} />
        </>
      )}
    </div>
  );
};
