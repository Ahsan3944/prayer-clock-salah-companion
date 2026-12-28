import React from 'react';
import { ArrowRight, Bookmark, Clock } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DUA_LIBRARY } from '../../data/dua-library';
import { DUA_UI_STRINGS } from '../../localization/dua-strings';

interface SavedTabProps {
  recentIds: string[];
  onOpenDua: (id: string) => void;
}

export const SavedTab: React.FC<SavedTabProps> = ({ recentIds, onOpenDua }) => {
  const { language, bookmarks } = useApp();
  const ds = DUA_UI_STRINGS[language] || DUA_UI_STRINGS.en;

  const favoriteDuas = DUA_LIBRARY.filter((d) => bookmarks.includes(d.id));
  const recentDuas = recentIds
    .map((id) => DUA_LIBRARY.find((d) => d.id === id))
    .filter((d): d is NonNullable<typeof d> => Boolean(d));

  const continueDua = recentDuas[0];

  return (
    <div className="space-y-5">
      {/* Continue Reading */}
      {continueDua && (
        <button
          type="button"
          onClick={() => onOpenDua(continueDua.id)}
          className="w-full p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-900/60 flex items-center justify-between gap-3 text-start cursor-pointer hover:bg-emerald-50 dark:hover:bg-emerald-950/50 transition-colors"
        >
          <div className="min-w-0">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-400">
              {ds.continueReading}
            </span>
            <p className="text-sm font-bold text-slate-900 dark:text-white truncate mt-0.5">
              {continueDua.title[language] || continueDua.title.en}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400 truncate">
              {continueDua.reference}
            </p>
          </div>
          <ArrowRight className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 rtl:rotate-180" />
        </button>
      )}

      {/* Favorites */}
      <section className="space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-0.5">
          <Bookmark className="w-3.5 h-3.5" />
          <span>{ds.favoritesHeading}</span>
        </div>
        {favoriteDuas.length === 0 ? (
          <div className="p-6 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
            {ds.noFavorites}
          </div>
        ) : (
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
            {favoriteDuas.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => onOpenDua(d.id)}
                className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-start hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {d.title[language] || d.title.en}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {d.reference}
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 shrink-0 rtl:rotate-180" />
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Recently Read */}
      <section className="space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-0.5">
          <Clock className="w-3.5 h-3.5" />
          <span>{ds.recentlyRead}</span>
        </div>
        {recentDuas.length === 0 ? (
          <div className="p-6 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
            {ds.noRecent}
          </div>
        ) : (
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
            {recentDuas.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => onOpenDua(d.id)}
                className="w-full px-4 py-3 flex items-center justify-between gap-3 text-start hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                    {d.title[language] || d.title.en}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {d.reference}
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 shrink-0 rtl:rotate-180" />
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
