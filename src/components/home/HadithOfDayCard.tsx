import React from 'react';
import { BookOpen, ChevronRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { VERIFIED_HADITHS } from '../../data/verified-content';
import { DUA_UI_STRINGS } from '../../localization/dua-strings';
import { localizeDigits } from '../../services/prayer-service';
import { localizeHadithGrade } from '../../services/content/display-labels';

export const HadithOfDayCard: React.FC = () => {
  const { language, t, accessibilityPrefs, setActiveTab } = useApp();
  const ds = DUA_UI_STRINGS[language] || DUA_UI_STRINGS.en;
  const fmtNum = (n: number | string) =>
    localizeDigits(n, language, accessibilityPrefs.localizedNumerals);

  // Select today's featured Hadith based on day of month
  const todayIndex = new Date().getDate() % VERIFIED_HADITHS.length;
  const hadith = VERIFIED_HADITHS[todayIndex] || VERIFIED_HADITHS[0];

  const collectionName = hadith.collectionName[language] || hadith.collectionName.en;
  const chapter = hadith.chapterTitle[language] || hadith.chapterTitle.en;
  const translation = hadith.translations[language] || hadith.translations.en;

  return (
    <div className="w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm flex flex-col justify-between gap-3">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-teal-700 dark:text-teal-400">
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>{t.hadithOfDay}</span>
          </div>
          <span className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 rounded-full shrink-0">
            {localizeHadithGrade(hadith.grading, language)}
          </span>
        </div>

        <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium truncate">
          {collectionName} · {chapter} · {ds.hadithLabel} #{fmtNum(hadith.hadithNumber)}
        </div>

        {/* Compact Arabic Preview */}
        <p
          dir="rtl"
          lang="ar"
          className="text-base sm:text-lg font-serif text-slate-900 dark:text-slate-100 leading-relaxed font-amiri line-clamp-2"
        >
          {hadith.arabicText}
        </p>

        {/* Compact Translation Preview */}
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
          "{translation}"
        </p>

        <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium truncate">
          {ds.gradedByShort}: {hadith.grader}
        </div>
      </div>

      <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800">
        <button
          type="button"
          onClick={() => setActiveTab('hadith')}
          className="w-full flex items-center justify-center gap-1.5 py-2 px-3 min-h-[38px] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-emerald-700 dark:hover:text-emerald-400 bg-slate-50 dark:bg-slate-800/70 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
        >
          <span>{t.readFullHadith}</span>
          <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" />
        </button>
      </div>
    </div>
  );
};
