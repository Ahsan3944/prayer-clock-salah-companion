import React from 'react';
import { HeartHandshake, Play, ChevronRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { VERIFIED_DUAS } from '../../data/verified-content';
import { DUA_UI_STRINGS } from '../../localization/dua-strings';
import { localizeDigits } from '../../services/prayer-service';
import { UI_LABELS } from '../../services/content/display-labels';

export const TodayAmalCard: React.FC = () => {
  const { language, t, accessibilityPrefs, startTasbihSession, navigate } = useApp();
  const ds = DUA_UI_STRINGS[language] || DUA_UI_STRINGS.en;
  const labels = UI_LABELS[language] || UI_LABELS.en;
  const fmtNum = (n: number | string) =>
    localizeDigits(n, language, accessibilityPrefs.localizedNumerals);

  // Select today's featured Amal (index based on day of month)
  const todayIndex = new Date().getDate() % VERIFIED_DUAS.length;
  const amal = VERIFIED_DUAS[todayIndex] || VERIFIED_DUAS[0];

  const title = amal.title[language] || amal.title.en;
  const translation = amal.translations[language] || amal.translations.en;

  return (
    <div className="w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm flex flex-col justify-between gap-3">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            <HeartHandshake className="w-4 h-4 shrink-0" />
            <span>{t.todaysAmal}</span>
          </div>
          {amal.prescribedCount ? (
            <span className="text-[11px] font-mono font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full shrink-0">
              {fmtNum(amal.prescribedCount)}× {ds.sunnahBadge}
            </span>
          ) : (
            <span className="text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
              {t.openCount}
            </span>
          )}
        </div>

        <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 leading-snug">
          {title}
        </h3>

        {/* Compact Arabic Preview */}
        <p
          dir="rtl"
          lang="ar"
          className="text-lg sm:text-xl font-serif text-slate-900 dark:text-slate-100 leading-relaxed font-amiri line-clamp-2"
        >
          {amal.arabicText}
        </p>

        {/* Compact Translation Preview */}
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
          "{translation}"
        </p>

        <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium truncate">
          {ds.sourceLabel}: {amal.sourceReference}
        </div>
      </div>

      <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
        <button
          type="button"
          onClick={() => startTasbihSession(amal)}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 active:scale-[0.99] text-white font-semibold text-xs shadow-sm transition-all cursor-pointer min-h-[38px]"
        >
          <Play className="w-3.5 h-3.5 fill-current shrink-0" />
          <span className="truncate">{t.startAmalSession}</span>
        </button>
        <button
          type="button"
          onClick={() => navigate('dua', amal.id)}
          className="inline-flex items-center justify-center gap-1 py-2 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-medium text-xs transition-colors cursor-pointer min-h-[38px] shrink-0"
        >
          <span>{labels.readFull}</span>
          <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" />
        </button>
      </div>
    </div>
  );
};
