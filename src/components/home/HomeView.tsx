import React from 'react';
import { Compass, Calendar, Bookmark, Repeat, ArrowRight, BookOpen, MapPin } from 'lucide-react';
import { DigitalClock } from './DigitalClock';
import { CurrentPrayerBanner } from './CurrentPrayerBanner';
import { PrayerStrip } from './PrayerStrip';
import { TodayAmalCard } from './TodayAmalCard';
import { HadithOfDayCard } from './HadithOfDayCard';
import { useApp } from '../../context/AppContext';
import { getQiblaInfo } from '../../services/qibla';
import { localizeDigits } from '../../services/prayer-service';
import { VERIFIED_DUAS } from '../../data/verified-content';
import { DUA_UI_STRINGS } from '../../localization/dua-strings';
import {
  formatReadingHistoryDisplay,
  formatTranslationEditionLabel,
  UI_LABELS,
} from '../../services/content/display-labels';

export const HomeView: React.FC = () => {
  const {
    activeLocation,
    prayerSettings,
    contentPrefs,
    todayPrayerTimes,
    readingHistory,
    navigate,
    setQiblaOpen,
    startTasbihSession,
    language,
    accessibilityPrefs,
    t,
    ex,
  } = useApp();

  const useLocalDigits = accessibilityPrefs.localizedNumerals;
  const ds = DUA_UI_STRINGS[language] || DUA_UI_STRINGS.en;
  const labels = UI_LABELS[language] || UI_LABELS.en;
  const qibla = getQiblaInfo(activeLocation.latitude, activeLocation.longitude);
  const latestRead = readingHistory[0];
  const formattedRead = latestRead
    ? formatReadingHistoryDisplay(latestRead, language, useLocalDigits)
    : null;
  const activeEditionLabel = formatTranslationEditionLabel(
    contentPrefs.quranTranslationKey,
    language,
    'short'
  );

  const handleQuickTasbih = () => {
    const first = VERIFIED_DUAS.find((d) => d.category === 'post_prayer') || VERIFIED_DUAS[0];
    if (first) startTasbihSession(first);
  };

  const handleResumeReading = () => {
    if (!latestRead) {
      navigate('quran', '1');
      return;
    }
    if (latestRead.kind === 'quran' && latestRead.surah) {
      navigate(
        'quran',
        latestRead.ayah ? `${latestRead.surah}:${latestRead.ayah}` : String(latestRead.surah)
      );
      return;
    }
    navigate(
      latestRead.route,
      latestRead.bookNumber ? String(latestRead.bookNumber) : undefined
    );
  };

  return (
    <div className="w-full flex flex-col gap-2.5 sm:gap-3.5 pb-1">
      {/* Compact Live Clock & Hijri Date */}
      <DigitalClock />

      {/* Compact Current & Next Salah Panel */}
      <CurrentPrayerBanner />

      {/* Active Location & Calculation Source Line */}
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-[11px] text-slate-600 dark:text-slate-400 px-0.5 leading-tight">
        <button
          type="button"
          onClick={() => navigate('settings', 'location')}
          className="inline-flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400 cursor-pointer"
        >
          <MapPin className="w-3 h-3 text-emerald-700 dark:text-emerald-400 shrink-0" />
          <span>{activeLocation.name}, {activeLocation.country}</span>
        </button>
        <span className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400">
          {todayPrayerTimes?.calculationSource === 'aladhan_api'
            ? ds.aladhanSourceLabel
            : ex.localOnlyMode}{' '}
          · {prayerSettings.asrSchool === 'hanafi' ? t.hanafiAsr : ds.standardAsrShort}
        </span>
      </div>

      {/* Compact Mobile Schedule Table / Desktop 5-Card Grid + Sunrise & Imsak */}
      <PrayerStrip />

      {/* Compact Single-Row Quick Actions */}
      <section aria-label={ex.quickActions} className="grid grid-cols-4 gap-1.5 sm:gap-2.5">
        <button
          type="button"
          onClick={() => setQiblaOpen(true)}
          className="flex flex-col items-center justify-center gap-1 px-1.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-700 transition-colors cursor-pointer text-center min-h-[58px]"
        >
          <Compass className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
          <span className="text-[11px] font-semibold text-slate-900 dark:text-white leading-tight truncate max-w-full">
            {ex.qiblaCompass}
          </span>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono hidden sm:block">
            {qibla.isNearKaaba
              ? ex.nearKaabaNotice.slice(0, 14)
              : `${localizeDigits(qibla.bearing, language, useLocalDigits)}° ${qibla.cardinal}`}
          </span>
        </button>

        <button
          type="button"
          onClick={() => navigate('calendar')}
          className="flex flex-col items-center justify-center gap-1 px-1.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-700 transition-colors cursor-pointer text-center min-h-[58px]"
        >
          <Calendar className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
          <span className="text-[11px] font-semibold text-slate-900 dark:text-white leading-tight truncate max-w-full">
            {t.navCalendar}
          </span>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate max-w-full hidden sm:block">
            {t.monthlyTimetable}
          </span>
        </button>

        <button
          type="button"
          onClick={handleQuickTasbih}
          className="flex flex-col items-center justify-center gap-1 px-1.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-700 transition-colors cursor-pointer text-center min-h-[58px]"
        >
          <Repeat className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
          <span className="text-[11px] font-semibold text-slate-900 dark:text-white leading-tight truncate max-w-full">
            {t.launchInTasbih}
          </span>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate max-w-full hidden sm:block">
            {t.categoryPostPrayer}
          </span>
        </button>

        <button
          type="button"
          onClick={() => navigate('dua', 'saved')}
          className="flex flex-col items-center justify-center gap-1 px-1.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-700 transition-colors cursor-pointer text-center min-h-[58px]"
        >
          <Bookmark className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
          <span className="text-[11px] font-semibold text-slate-900 dark:text-white leading-tight truncate max-w-full">
            {labels.savedItems}
          </span>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate max-w-full hidden sm:block">
            {labels.savedItemsSubtitle}
          </span>
        </button>
      </section>

      {/* Single Compact Continue Reading / Start Reading Card */}
      <button
        type="button"
        onClick={handleResumeReading}
        className="w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/35 border border-emerald-200/80 dark:border-emerald-900/60 hover:bg-emerald-50 dark:hover:bg-emerald-950/55 transition-colors cursor-pointer text-start"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-emerald-700/10 dark:bg-emerald-400/10 flex items-center justify-center shrink-0">
            <BookOpen className="w-4 h-4 text-emerald-800 dark:text-emerald-300" />
          </div>
          <div className="min-w-0">
            <span className="block text-[10px] font-semibold text-emerald-800 dark:text-emerald-400 leading-tight uppercase tracking-wide">
              {latestRead ? ex.continueReading : labels.startReading}
            </span>
            <p className="text-sm font-bold text-slate-900 dark:text-white truncate leading-snug">
              {formattedRead ? formattedRead.title : ex.quranTitle}
            </p>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 truncate leading-tight">
              {formattedRead
                ? formattedRead.subtitle
                : `${labels.startReadingSubtitle} · ${activeEditionLabel}`}
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-700 text-white text-[11px] font-semibold shrink-0">
          <span>{latestRead ? labels.resume : labels.startReading}</span>
          <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
        </span>
      </button>

      {/* Daily Spiritual Companions — Compact Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <TodayAmalCard />
        <HadithOfDayCard />
      </div>
    </div>
  );
};
