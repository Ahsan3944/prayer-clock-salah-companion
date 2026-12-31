import React, { useState } from 'react';
import {
  ArrowLeft,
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
  Play,
  RotateCcw,
  Scroll,
  Shield,
  Sparkles,
  Star,
  Sun,
  Users,
  Utensils,
} from 'lucide-react';
import { DUA_CATEGORY_SECTIONS, DuaCategorySection } from '../../data/dua-categories';
import {
  DuaCategoryId,
  DuaCategoryMeta,
  DuaIconKey,
  DuaRoutineId,
  SupportedLanguage,
} from '../../types';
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

const SECTION_ICON_MAP: Record<DuaCategorySection['id'], React.FC<{ className?: string }>> = {
  daily_routine: Sun,
  prayer_worship: Landmark,
  travel_family: Compass,
  quran_protection: Shield,
  health_occasions: HeartPulse,
};

interface DuaCategoryGridProps {
  categories: DuaCategoryMeta[];
  counts: Record<DuaCategoryId, number>;
  viewMode: 'grid' | 'list';
  language: SupportedLanguage;
  useLocalDigits: boolean;
  isLargeText: boolean;
  onSelect: (categoryId: DuaCategoryId) => void;
  onSelectRoutine?: (routineId: DuaRoutineId) => void;
  onStartPostSalah?: () => void;
  viewToggleSlot?: React.ReactNode;
}

export const DuaCategoryGrid: React.FC<DuaCategoryGridProps> = ({
  categories,
  counts,
  viewMode,
  language,
  useLocalDigits,
  isLargeText,
  onSelect,
  onSelectRoutine,
  onStartPostSalah,
  viewToggleSlot,
}) => {
  const ds = DUA_UI_STRINGS[language] || DUA_UI_STRINGS.en;
  const fmtNum = (n: number) => localizeDigits(n, language, useLocalDigits);

  // Mobile starts collapsed to 5 clean parent cards (drill-in); desktop shows active group beside sticky rail
  const [selectedSectionId, setSelectedSectionId] = useState<DuaCategorySection['id'] | null>(null);

  const byId = new Map<DuaCategoryId, DuaCategoryMeta>(categories.map((c) => [c.id, c]));
  const groupedSections = DUA_CATEGORY_SECTIONS.map((section) => {
    const items = section.categoryIds
      .map((id) => byId.get(id))
      .filter((c): c is DuaCategoryMeta => Boolean(c));
    const totalCount = items.reduce((sum, c) => sum + (counts[c.id] || 0), 0);
    return { section, items, totalCount };
  }).filter((g) => g.items.length > 0);

  const desktopActiveId: DuaCategorySection['id'] =
    selectedSectionId ?? groupedSections[0]?.section.id ?? 'daily_routine';
  const mobileActiveGroup = selectedSectionId
    ? groupedSections.find((g) => g.section.id === selectedSectionId) || null
    : null;
  const desktopActiveGroup =
    groupedSections.find((g) => g.section.id === desktopActiveId) || groupedSections[0];

  const renderSectionQuickActions = (sectionId: DuaCategorySection['id']) => {
    if (sectionId === 'daily_routine' && onSelectRoutine) {
      return (
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'morning' as DuaRoutineId, label: ds.routineMorning },
            { id: 'evening' as DuaRoutineId, label: ds.routineEvening },
            { id: 'bedtime' as DuaRoutineId, label: ds.routineBedtime },
          ].map((rt) => (
            <button
              key={rt.id}
              type="button"
              onClick={() => onSelectRoutine(rt.id)}
              className="min-h-[40px] px-3 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/60 text-emerald-900 dark:text-emerald-200 hover:bg-emerald-100/80 dark:hover:bg-emerald-900/50 text-xs font-semibold transition-colors cursor-pointer"
            >
              {rt.label}
            </button>
          ))}
        </div>
      );
    }

    if (sectionId === 'prayer_worship' && onStartPostSalah) {
      return (
        <div>
          <button
            type="button"
            onClick={onStartPostSalah}
            className="min-h-[42px] px-3.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white inline-flex items-center gap-2 text-xs font-semibold cursor-pointer transition-colors"
          >
            <Play className="w-3.5 h-3.5 fill-current shrink-0" />
            <span>{ds.routinePostSalah}</span>
          </button>
        </div>
      );
    }

    return null;
  };

  const renderSubcategoryItems = (items: DuaCategoryMeta[]) => {
    if (viewMode === 'list') {
      const colsClass = isLargeText
        ? 'grid-cols-1 sm:grid-cols-2'
        : 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3';
      return (
        <div className={`grid ${colsClass} gap-2`}>
          {items.map((cat) => {
            const Icon = ICON_MAP[cat.icon] || BookOpen;
            const count = counts[cat.id] || 0;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelect(cat.id)}
                className="w-full px-3.5 py-2.5 min-h-[52px] rounded-xl bg-white dark:bg-[#0f1715] border border-[#e6e1d6] dark:border-[#1d2b27] hover:border-emerald-500/70 dark:hover:border-emerald-600/70 transition-colors cursor-pointer text-start flex items-center justify-between gap-2.5 tap-press"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0">
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className="text-xs sm:text-[13px] font-semibold text-[#131b19] dark:text-[#eef2f0] leading-snug">
                    {cat.title[language] || cat.title.en}
                  </span>
                </div>
                <span className="text-[11px] font-medium text-[#57635f] dark:text-[#9aa8a3] tabular-nums shrink-0">
                  {fmtNum(count)}
                </span>
              </button>
            );
          })}
        </div>
      );
    }

    return (
      <div
        className={`grid ${
          isLargeText
            ? 'grid-cols-1 sm:grid-cols-2'
            : 'grid-cols-2 sm:grid-cols-3 xl:grid-cols-3'
        } gap-2 sm:gap-2.5`}
      >
        {items.map((cat) => {
          const Icon = ICON_MAP[cat.icon] || BookOpen;
          const count = counts[cat.id] || 0;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelect(cat.id)}
              className="group w-full p-3 rounded-2xl bg-white dark:bg-[#0f1715] border border-[#e6e1d6] dark:border-[#1d2b27] hover:border-emerald-500/70 dark:hover:border-emerald-600/70 transition-colors cursor-pointer text-start flex flex-col justify-between gap-2 min-h-[80px] tap-press"
            >
              <div className="flex items-center justify-between gap-1.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-700 dark:text-emerald-400 group-hover:bg-emerald-100 dark:group-hover:bg-emerald-900/50 transition-colors shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-[11px] font-semibold text-[#57635f] dark:text-[#9aa8a3] tabular-nums">
                  {fmtNum(count)}
                </span>
              </div>
              <h3 className="text-xs font-semibold text-[#131b19] dark:text-[#eef2f0] leading-snug">
                {cat.title[language] || cat.title.en}
              </h3>
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <>
      {/* ===== MOBILE & TABLET (< lg): Calm 5 Parent Cards -> Drill-In Subcategories ===== */}
      <div className="lg:hidden space-y-3">
        {!mobileActiveGroup ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {groupedSections.map(({ section, items, totalCount }) => {
                const SectionIcon = SECTION_ICON_MAP[section.id] || BookOpen;
                return (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() => setSelectedSectionId(section.id)}
                    className="w-full p-3.5 min-h-[74px] rounded-2xl bg-white dark:bg-[#0f1715] border border-[#e6e1d6] dark:border-[#1d2b27] hover:border-emerald-500/70 transition-colors cursor-pointer text-start flex items-center justify-between gap-3 tap-press"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0">
                        <SectionIcon className="w-5 h-5" />
                      </span>
                      <div className="min-w-0">
                        <h2 className="text-sm font-bold text-[#131b19] dark:text-[#eef2f0] leading-snug">
                          {section.title[language] || section.title.en}
                        </h2>
                        <p className="text-[11px] text-[#57635f] dark:text-[#9aa8a3] leading-snug mt-0.5 line-clamp-1">
                          {section.subtitle[language] || section.subtitle.en}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-xs font-semibold text-[#57635f] dark:text-[#9aa8a3] tabular-nums">
                        {fmtNum(totalCount)}
                      </span>
                      <ChevronRight className="w-4 h-4 text-[#57635f] rtl:rotate-180" />
                    </div>
                    <span className="sr-only">
                      {fmtNum(items.length)} subcategories
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Direct 1-tap Post-Salah shortcut tucked cleanly below the 5 parent cards */}
            {onStartPostSalah && (
              <button
                type="button"
                onClick={onStartPostSalah}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-2xl bg-[#edf5f1] dark:bg-[#10241f] border border-[#c8e1d5] dark:border-[#1e3d35] text-emerald-900 dark:text-emerald-200 flex items-center justify-between gap-2 text-xs font-bold cursor-pointer tap-press"
              >
                <span className="inline-flex items-center gap-2">
                  <Play className="w-3.5 h-3.5 fill-current text-emerald-700 dark:text-emerald-400" />
                  <span>{ds.routinePostSalah}</span>
                </span>
                <ChevronRight className="w-4 h-4 text-emerald-700 dark:text-emerald-400 rtl:rotate-180" />
              </button>
            )}
          </>
        ) : (
          <div className="space-y-3 animate-soft-fade">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setSelectedSectionId(null)}
                className="min-h-[42px] px-3 rounded-xl bg-white dark:bg-[#0f1715] border border-[#e6e1d6] dark:border-[#1d2b27] text-xs font-semibold text-[#131b19] dark:text-[#eef2f0] inline-flex items-center gap-1.5 cursor-pointer tap-press"
              >
                <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
                <span>{ds.allCategories}</span>
              </button>
              {viewToggleSlot}
            </div>

            <div className="px-0.5 space-y-0.5">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-base font-bold text-[#131b19] dark:text-[#eef2f0] leading-snug">
                  {mobileActiveGroup.section.title[language] || mobileActiveGroup.section.title.en}
                </h2>
                <span className="text-[11px] font-medium text-[#57635f] dark:text-[#9aa8a3] tabular-nums shrink-0">
                  {fmtNum(mobileActiveGroup.totalCount)} {ds.itemsCount}
                </span>
              </div>
              <p className="text-xs text-[#57635f] dark:text-[#9aa8a3]">
                {mobileActiveGroup.section.subtitle[language] || mobileActiveGroup.section.subtitle.en}
              </p>
            </div>

            {renderSectionQuickActions(mobileActiveGroup.section.id)}
            {renderSubcategoryItems(mobileActiveGroup.items)}
          </div>
        )}
      </div>

      {/* ===== DESKTOP (lg+): Persistent 5-Group Left Rail + Right Subcategories Pane ===== */}
      <div className="hidden lg:grid lg:grid-cols-[260px_1fr] lg:gap-5 lg:items-start">
        <aside className="sticky top-28 p-2 rounded-2xl bg-white dark:bg-[#0f1715] border border-[#e6e1d6] dark:border-[#1d2b27] space-y-1">
          {groupedSections.map(({ section, totalCount }) => {
            const SectionIcon = SECTION_ICON_MAP[section.id] || BookOpen;
            const active = desktopActiveGroup?.section.id === section.id;
            return (
              <button
                key={section.id}
                type="button"
                aria-current={active ? 'true' : undefined}
                onClick={() => setSelectedSectionId(section.id)}
                className={`w-full min-h-[46px] px-3 py-2 rounded-xl flex items-center justify-between gap-2 text-start text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-emerald-800 text-white shadow-xs'
                    : 'text-[#35423e] dark:text-[#c7d3cf] hover:bg-[#f4f0e8] dark:hover:bg-[#13201d]'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <SectionIcon className="w-4 h-4 shrink-0" />
                  <span className="leading-snug">{section.title[language] || section.title.en}</span>
                </span>
                <span className={`text-[11px] tabular-nums shrink-0 ${active ? 'text-emerald-100' : 'text-[#57635f] dark:text-[#9aa8a3]'}`}>
                  {fmtNum(totalCount)}
                </span>
              </button>
            );
          })}

          {onStartPostSalah && (
            <div className="pt-2 mt-2 border-t border-[#ece7dc] dark:border-[#1d2b27]">
              <button
                type="button"
                onClick={onStartPostSalah}
                className="w-full min-h-[40px] px-3 rounded-xl bg-[#edf5f1] dark:bg-[#10241f] border border-[#c8e1d5] dark:border-[#1e3d35] text-emerald-900 dark:text-emerald-200 hover:bg-[#e3eee8] dark:hover:bg-[#152f29] inline-flex items-center gap-2 text-xs font-bold cursor-pointer transition-colors"
              >
                <Play className="w-3.5 h-3.5 fill-current shrink-0" />
                <span>{ds.routinePostSalah}</span>
              </button>
            </div>
          )}
        </aside>

        {desktopActiveGroup && (
          <section className="space-y-3 min-w-0">
            <div className="flex items-start justify-between gap-3 px-0.5">
              <div className="min-w-0">
                <h2 className="text-base font-bold text-[#131b19] dark:text-[#eef2f0] leading-snug">
                  {desktopActiveGroup.section.title[language] || desktopActiveGroup.section.title.en}
                </h2>
                <p className="text-xs text-[#57635f] dark:text-[#9aa8a3] mt-0.5">
                  {desktopActiveGroup.section.subtitle[language] || desktopActiveGroup.section.subtitle.en} ·{' '}
                  <span className="tabular-nums font-semibold">
                    {fmtNum(desktopActiveGroup.totalCount)} {ds.itemsCount}
                  </span>
                </p>
              </div>
              {viewToggleSlot}
            </div>

            {renderSectionQuickActions(desktopActiveGroup.section.id)}
            {renderSubcategoryItems(desktopActiveGroup.items)}
          </section>
        )}
      </div>
    </>
  );
};
