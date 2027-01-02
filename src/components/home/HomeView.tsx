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
    if (latestRead.kind === 'bukhari' && latestRead.bookNumber) {
      navigate(
        'hadith',
        latestRead.hadithNumber
          ? `bukhari:${latestRead.bookNumber}:${latestRead.hadithNumber}`
          : `bukhari:${latestRead.bookNumber}`
      );
      return;
    }
    if (latestRead.kind === 'hadeethenc' && latestRead.providerRecordId) {
      navigate('hadith', `hadeethenc:${latestRead.providerRecordId}`);
      return;
    }
    navigate(
      latestRead.route,
      latestRead.bookNumber ? String(latestRead.bookNumber) : undefined
    );
  };

  return (
    <div className="w-full flex flex-col gap-3 sm:gap-4 pb-1">
      {/* Hero Grid: Top-aligned balanced 2-column dashboard on desktop; mobile keeps Clock -> Dates -> Banner -> 2x2 Quick Actions -> Continue Reading -> Timetable */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-4 items-stretch">
        <div className="lg:col-span-7 flex flex-col gap-2.5 justify-between lg:p-5 lg:rounded-3xl lg:bg-white lg:dark:bg-[#0f1715] lg:border lg:border-[#e6e1d6] lg:dark:border-[#1d2b27] lg:shadow-xs">
          {/* Dominant Live Clock & 3 Separately Labeled Dates */}
          <DigitalClock />

          {/* Compact Current & Next Salah Panel */}
          <CurrentPrayerBanner />

          {/* Active Location & Calculation Source Line */}
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-[11px] text-slate-600 dark:text-slate-400 px-0.5 leading-tight">
            <button
              type="button"
              onClick={() => navigate('settings', 'location')}
              className="inline-flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400 cursor-pointer min-h-[32px]"
            >
              <MapPin className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
              <span>{activeLocation.name}, {activeLocation.country}</span>
            </button>
            <span className="text-[10.5px] sm:text-[11px] text-slate-500 dark:text-slate-400">
              {todayPrayerTimes?.calculationSource === 'aladhan_api'
                ? ds.aladhanSourceLabel
                : ex.localOnlyMode}{' '}
              · {prayerSettings.asrSchool === 'hanafi' ? t.hanafiAsr : ds.standardAsrShort}
            </span>
          </div>
        </div>

        {/* Thumb-Friendly 2x2 Quick Actions + Continue Reading (ABOVE PrayerStrip on mobile, top-aligned balanced panel on desktop!) */}
        <div className="lg:col-span-5 flex flex-col gap-2.5 justify-between lg:p-5 lg:rounded-3xl lg:bg-white lg:dark:bg-[#0f1715] lg:border lg:border-[#e6e1d6] lg:dark:border-[#1d2b27] lg:shadow-xs">
          <div className="flex flex-col gap-2 flex-1">
            <h2 className="hidden lg:block text-xs font-bold uppercase tracking-wider text-[#57635f] dark:text-[#9aa8a3] px-0.5">
              {ex.quickActions}
            </h2>
            <section aria-label={ex.quickActions} className="grid grid-cols-2 gap-2 flex-1">
              <button
                type="button"
                onClick={() => setQiblaOpen(true)}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-2xl bg-white lg:bg-[#f7f5f0]/75 dark:bg-[#0f1715] lg:dark:bg-[#13201d] border border-[#e6e1d6] dark:border-[#1d2b27] hover:border-emerald-500/70 dark:hover:border-emerald-600 shadow-xs lg:shadow-none tap-press cursor-pointer text-start min-h-[56px]"
              >
                <span className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center shrink-0">
                  <Compass className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                </span>
                <span className="min-w-0 flex flex-col">
                  <span className="text-xs font-bold text-[#131b19] dark:text-[#eef2f0] leading-tight">
                    {ex.qiblaCompass}
                  </span>
                  <span className="text-[10px] text-[#57635f] dark:text-[#9aa8a3] font-mono leading-tight mt-0.5 truncate">
                    {qibla.isNearKaaba
                      ? ex.nearKaabaNotice.slice(0, 14)
                      : `${localizeDigits(qibla.bearing, language, useLocalDigits)}° ${qibla.cardinal}`}
                  </span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => navigate('calendar')}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-2xl bg-white lg:bg-[#f7f5f0]/75 dark:bg-[#0f1715] lg:dark:bg-[#13201d] border border-[#e6e1d6] dark:border-[#1d2b27] hover:border-emerald-500/70 dark:hover:border-emerald-600 shadow-xs lg:shadow-none tap-press cursor-pointer text-start min-h-[56px]"
              >
                <span className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center shrink-0">
                  <Calendar className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                </span>
                <span className="min-w-0 flex flex-col">
                  <span className="text-xs font-bold text-[#131b19] dark:text-[#eef2f0] leading-tight">
                    {t.navCalendar}
                  </span>
                  <span className="text-[10px] text-[#57635f] dark:text-[#9aa8a3] leading-tight mt-0.5 truncate">
                    {t.monthlyTimetable}
                  </span>
                </span>
              </button>

              <button
                type="button"
                onClick={handleQuickTasbih}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-2xl bg-white lg:bg-[#f7f5f0]/75 dark:bg-[#0f1715] lg:dark:bg-[#13201d] border border-[#e6e1d6] dark:border-[#1d2b27] hover:border-emerald-500/70 dark:hover:border-emerald-600 shadow-xs lg:shadow-none tap-press cursor-pointer text-start min-h-[56px]"
              >
                <span className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center shrink-0">
                  <Repeat className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                </span>
                <span className="min-w-0 flex flex-col">
                  <span className="text-xs font-bold text-[#131b19] dark:text-[#eef2f0] leading-tight">
                    {t.launchInTasbih}
                  </span>
                  <span className="text-[10px] text-[#57635f] dark:text-[#9aa8a3] leading-tight mt-0.5 truncate">
                    {t.categoryPostPrayer}
                  </span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => navigate('dua', 'saved')}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-2xl bg-white lg:bg-[#f7f5f0]/75 dark:bg-[#0f1715] lg:dark:bg-[#13201d] border border-[#e6e1d6] dark:border-[#1d2b27] hover:border-emerald-500/70 dark:hover:border-emerald-600 shadow-xs lg:shadow-none tap-press cursor-pointer text-start min-h-[56px]"
              >
                <span className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center shrink-0">
                  <Bookmark className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                </span>
                <span className="min-w-0 flex flex-col">
                  <span className="text-xs font-bold text-[#131b19] dark:text-[#eef2f0] leading-tight">
                    {labels.savedItems}
                  </span>
                  <span className="text-[10px] text-[#57635f] dark:text-[#9aa8a3] leading-tight mt-0.5 truncate">
                    {labels.savedItemsSubtitle}
                  </span>
                </span>
              </button>
            </section>
          </div>

          {/* Compact Continue / Resume Reading Card */}
          <button
            type="button"
            onClick={handleResumeReading}
            className="w-full flex items-center justify-between gap-2.5 px-3.5 py-3 rounded-2xl bg-[#edf5f1] dark:bg-[#10241f] border border-[#c8e1d5] dark:border-[#1e3d35] hover:bg-[#e5f0ea] dark:hover:bg-[#142d27] tap-press cursor-pointer text-start min-h-[64px]"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-emerald-700/12 dark:bg-emerald-400/15 flex items-center justify-center shrink-0">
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
        </div>
      </div>

      {/* Full 5-Prayer Timetable (Mobile Table / Desktop 5-Card Grid + Sunrise & Imsak) */}
      <PrayerStrip />

      {/* Daily Spiritual Companions — Compact Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <TodayAmalCard />
        <HadithOfDayCard />
      </div>
    </div>
  );
};
