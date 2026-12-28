import React from 'react';
import {
  BookOpen,
  ChevronRight,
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

  if (viewMode === 'list') {
    return (
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
        {categories.map((cat) => {
          const Icon = ICON_MAP[cat.icon] || BookOpen;
          const count = counts[cat.id] || 0;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelect(cat.id)}
              className="w-full px-4 py-3 min-h-[56px] flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer text-start"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/70 dark:border-emerald-900/60 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {cat.title[language] || cat.title.en}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {cat.description[language] || cat.description.en}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0 text-xs text-slate-500 dark:text-slate-400 font-mono">
                <span>{fmtNum(count)}</span>
                <ChevronRight className="w-4 h-4 text-slate-400 rtl:rotate-180" />
              </div>
            </button>
          );
        })}
      </div>
    );
  }

  // Responsive grid: 1 col on extra-large text / tiny screens, 2 cols mobile, 3-4 cols tablet, 4-5 cols desktop
  const gridColsClass = isLargeText
    ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
    : 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5';

  return (
    <div className={`grid ${gridColsClass} gap-2.5 sm:gap-3`}>
      {categories.map((cat) => {
        const Icon = ICON_MAP[cat.icon] || BookOpen;
        const count = counts[cat.id] || 0;
        return (
          <button
            key={cat.id}
            type="button"
            onClick={() => onSelect(cat.id)}
            className="group p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500/60 dark:hover:border-emerald-600/70 transition-colors cursor-pointer text-start flex flex-col justify-between gap-3 min-h-[104px]"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/70 dark:border-emerald-900/60 flex items-center justify-center text-emerald-700 dark:text-emerald-400 group-hover:bg-emerald-100 dark:group-hover:bg-emerald-900/50 transition-colors shrink-0">
                <Icon className="w-4 h-4" />
              </div>
              <span className="text-[11px] font-mono font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                {fmtNum(count)}
              </span>
            </div>
            <div className="min-w-0">
              <h3 className="text-xs sm:text-[13px] font-semibold text-slate-900 dark:text-slate-100 leading-snug line-clamp-2">
                {cat.title[language] || cat.title.en}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                {fmtNum(count)} {ds.itemsCount}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
};
