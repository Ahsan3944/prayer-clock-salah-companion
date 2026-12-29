import React from 'react';
import {
  BookOpen,
  CloudRain,
  Compass,
  Droplets,
  Feather,
  HeartPulse,
  Home,
  Landmark,
  Moon,
  RotateCcw,
  Scroll,
  Shield,
  Sparkles,
  Star,
  Sun,
  Users,
  Utensils,
} from 'lucide-react';
import { DUA_CATEGORY_SECTIONS } from '../../data/dua-categories';
import { DuaCategoryId, DuaCategoryMeta, DuaIconKey, SupportedLanguage } from '../../types';
import { localizeDigits } from '../../services/prayer-service';
import { DUA_UI_STRINGS } from '../../localization/dua-strings';

const ICON_MAP: Record<DuaIconKey, React.FC<{ className?: string }>> = {
  sun: Sun,
  moon: Moon,
  home: Home,
  droplets: Droplets,
  utensils: Utensils,
  compass: Compass,
  landmark: Landmark,
  sparkles: Sparkles,
  heartPulse: HeartPulse,
  shield: Shield,
  rotateCcw: RotateCcw,
  users: Users,
  bookOpen: BookOpen,
  cloudRain: CloudRain,
  star: Star,
  scroll: Scroll,
  feather: Feather,
};

interface DuaCategoryGridProps {
  categories: DuaCategoryMeta[];
  counts: Record<DuaCategoryId, number>;
  viewMode: 'grid' | 'list';
  language: SupportedLanguage;
  useLocalDigits: boolean;
  isLargeText: boolean;
  onSelect: (categoryId: DuaCategoryId) => void;
}

export const DuaCategoryGrid: React.FC<DuaCategoryGridProps> = ({
  categories,
  counts,
  viewMode,
  language,
  useLocalDigits,
  isLargeText,
  onSelect,
}) => {
  const ds = DUA_UI_STRINGS[language] || DUA_UI_STRINGS.en;
  const fmtNum = (n: number) => localizeDigits(n, language, useLocalDigits);

  const byId = new Map<DuaCategoryId, DuaCategoryMeta>(categories.map((c) => [c.id, c]));
  const groupedSections = DUA_CATEGORY_SECTIONS.map((section) => {
    const items = section.categoryIds
      .map((id) => byId.get(id))
      .filter((c): c is DuaCategoryMeta => Boolean(c));
    const totalCount = items.reduce((sum, c) => sum + (counts[c.id] || 0), 0);
    return { section, items, totalCount };
  }).filter((g) => g.items.length > 0);

  // Compact View ("list" toggle): tight 2-col mobile / 3-4 col desktop so all 17 categories fit neatly without scrolling far
  if (viewMode === 'list') {
    const colsClass = isLargeText
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
      : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4';
    return (
      <div className="space-y-3.5">
        {groupedSections.map(({ section, items, totalCount }) => (
          <section key={section.id} className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-2 px-0.5">
              <h2 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {section.title[language] || section.title.en}
              </h2>
              <span className="text-[11px] text-slate-400 dark:text-slate-500 tabular-nums shrink-0">
                {fmtNum(totalCount)} {ds.itemsCount}
              </span>
            </div>
            <div className={`grid ${colsClass} gap-1.5`}>
              {items.map((cat) => {
                const Icon = ICON_MAP[cat.icon] || BookOpen;
                const count = counts[cat.id] || 0;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => onSelect(cat.id)}
                    className="w-full px-2.5 py-2 min-h-[46px] rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500/60 dark:hover:border-emerald-600/70 transition-colors cursor-pointer text-start flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Icon className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                      <span className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                        {cat.title[language] || cat.title.en}
                      </span>
                    </div>
                    <span className="text-[10.5px] text-slate-400 dark:text-slate-500 tabular-nums shrink-0">
                      {fmtNum(count)}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    );
  }

  // Default View ("grid"): compact horizontal swipeable rows on mobile (~3.3 tiles visible per row so ~10 show at once!),
  // expanding cleanly into balanced multi-column grids on tablet/desktop.
  return (
    <div className="space-y-3.5">
      {groupedSections.map(({ section, items, totalCount }) => (
        <section key={section.id} className="space-y-1.5">
          <div className="flex items-baseline justify-between gap-2 px-0.5">
            <h2 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              {section.title[language] || section.title.en}
            </h2>
            <span className="text-[11px] text-slate-400 dark:text-slate-500 tabular-nums shrink-0">
              {fmtNum(totalCount)} {ds.itemsCount}
            </span>
          </div>
          <div className="flex gap-2 overflow-x-auto no-scrollbar snap-x snap-mandatory -mx-4 px-4 pb-0.5 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 sm:overflow-visible">
            {items.map((cat) => {
              const Icon = ICON_MAP[cat.icon] || BookOpen;
              const count = counts[cat.id] || 0;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelect(cat.id)}
                  className={`group snap-start shrink-0 ${
                    isLargeText ? 'w-[136px]' : 'w-[104px]'
                  } sm:w-auto p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500/60 dark:hover:border-emerald-600/70 transition-colors cursor-pointer text-start flex flex-col justify-between gap-2 min-h-[78px]`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <div className="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-700 dark:text-emerald-400 group-hover:bg-emerald-100 dark:group-hover:bg-emerald-900/50 transition-colors shrink-0">
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-[10.5px] font-medium text-slate-400 dark:text-slate-500 tabular-nums">
                      {fmtNum(count)}
                    </span>
                  </div>
                  <h3 className="text-[11.5px] sm:text-xs font-semibold text-slate-900 dark:text-slate-100 leading-tight line-clamp-2">
                    {cat.title[language] || cat.title.en}
                  </h3>
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
};
