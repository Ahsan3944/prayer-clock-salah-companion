import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  ChevronRight,
  GraduationCap,
  LayoutGrid,
  List,
  Play,
  Repeat,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DUA_CATEGORIES, getDuaCategoryMeta } from '../../data/dua-categories';
import { DUA_LIBRARY, getCategoryCountMap, getDuaById } from '../../data/dua-library';
import { DuaCategoryId, DuaEntry, DuaRoutineId } from '../../types';
import {
  pushRecentDuaId,
  readDuaViewMode,
  readRecentDuaIds,
  saveDuaViewMode,
  searchDuas,
} from '../../services/content/dua-search';
import { localizeDigits } from '../../services/prayer-service';
import { localizeHadithGrade } from '../../services/content/display-labels';
import { captureWindowScroll, restoreScrollSnapshot } from '../../services/navigation/scroll-restoration';
import { DUA_UI_STRINGS } from '../../localization/dua-strings';
import { DuaCategoryGrid } from './DuaCategoryGrid';
import { DuaDetailView } from './DuaDetailView';
import { LearnTab } from './LearnTab';
import { TasbihTab } from './TasbihTab';
import { SavedTab } from './SavedTab';
import { TasbihCounterModal } from './TasbihCounterModal';

type DuaInternalTab = 'duas' | 'learn' | 'tasbih' | 'saved';

const TAB_STORAGE_KEY = 'salah_dua_active_tab';

export const DuaAmalView: React.FC = () => {
  const { language, t, accessibilityPrefs, bookmarks, routeParam } = useApp();
  const ds = DUA_UI_STRINGS[language] || DUA_UI_STRINGS.en;
  const fmtNum = (n: number | string) =>
    localizeDigits(n, language, accessibilityPrefs.localizedNumerals);

  const [activeTab, setActiveTab] = useState<DuaInternalTab>(() => {
    if (routeParam === 'saved') return 'saved';
    if (routeParam === 'learn') return 'learn';
    if (routeParam === 'tasbih') return 'tasbih';
    if (typeof window === 'undefined' || !window.sessionStorage) return 'duas';
    const saved = window.sessionStorage.getItem(TAB_STORAGE_KEY);
    return saved === 'learn' || saved === 'tasbih' || saved === 'saved' ? saved : 'duas';
  });

  const [selectedCategoryId, setSelectedCategoryId] = useState<DuaCategoryId | null>(null);
  const [selectedRoutine, setSelectedRoutine] = useState<DuaRoutineId | null>(() => {
    if (routeParam === 'morning' || routeParam === 'evening') return routeParam;
    return null;
  });
  const [activeDuaId, setActiveDuaId] = useState<string | null>(() => {
    if (routeParam && getDuaById(routeParam)) return routeParam;
    return null;
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>(() => readDuaViewMode());
  const [recentIds, setRecentIds] = useState<string[]>(() => readRecentDuaIds());
  const [headerCompact, setHeaderCompact] = useState(false);
  const [quickSessionItems, setQuickSessionItems] = useState<DuaEntry[] | null>(null);

  const lastScrollYRef = useRef(0);
  const savedListScrollRef = useRef(0);

  // Sync URL param if user navigates directly to clean SEO or hash routes
  useEffect(() => {
    if (routeParam === 'saved' || routeParam === 'learn' || routeParam === 'tasbih') {
      setActiveDuaId(null);
      setActiveTab(routeParam);
      return;
    }
    if (routeParam === 'morning' || routeParam === 'evening') {
      setActiveDuaId(null);
      setActiveTab('duas');
      setSelectedRoutine(routeParam);
      return;
    }
    if (routeParam && getDuaById(routeParam)) {
      setActiveDuaId(routeParam);
      setActiveTab('duas');
    }
  }, [routeParam]);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      window.sessionStorage.setItem(TAB_STORAGE_KEY, activeTab);
    }
  }, [activeTab]);

  // Restore scroll when returning to Dua route
  useEffect(() => {
    const cancel = restoreScrollSnapshot('dua', { maxAttempts: 10 });
    return () => {
      cancel();
      captureWindowScroll('dua', { anchorSelector: '[data-scroll-anchor="true"]' });
    };
  }, []);

  // Collapsible compact header on scroll down / restore on scroll up
  useEffect(() => {
    if (accessibilityPrefs.reducedMotion || activeDuaId) {
      setHeaderCompact(false);
      return;
    }
    const onScroll = () => {
      const y = window.scrollY;
      if (y > 90 && y > lastScrollYRef.current + 12) {
        setHeaderCompact(true);
      } else if (y < lastScrollYRef.current - 12 || y < 32) {
        setHeaderCompact(false);
      }
      lastScrollYRef.current = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [accessibilityPrefs.reducedMotion, activeDuaId]);

  const categoryCounts = useMemo(() => getCategoryCountMap(), []);

  const displayedDuas = useMemo(
    () =>
      searchDuas(DUA_LIBRARY, {
        query: searchQuery,
        categoryId: selectedCategoryId,
        routineId: selectedRoutine,
      }),
    [searchQuery, selectedCategoryId, selectedRoutine]
  );

  const isFilteredListView = Boolean(selectedCategoryId || selectedRoutine || searchQuery.trim());
  const activeDua = activeDuaId ? getDuaById(activeDuaId) : undefined;
  const isLargeText = accessibilityPrefs.textScale === 'xlarge';

  const handleOpenDua = (id: string) => {
    savedListScrollRef.current = window.scrollY;
    setRecentIds(pushRecentDuaId(id));
    setActiveDuaId(id);
  };

  const handleCloseDua = () => {
    setActiveDuaId(null);
    requestAnimationFrame(() => {
      window.scrollTo({ top: savedListScrollRef.current, behavior: 'auto' });
    });
  };

  const handleToggleViewMode = (mode: 'grid' | 'list') => {
    setViewMode(mode);
    saveDuaViewMode(mode);
  };

  const handleStartPostSalah = () => {
    const postSalah = [
      'dua_tasbih_fatima_subhanallah',
      'dua_tasbih_fatima_alhamdulillah',
      'dua_tasbih_fatima_allahuakbar',
    ]
      .map((id) => DUA_LIBRARY.find((d) => d.id === id))
      .filter((d): d is DuaEntry => Boolean(d));
    if (postSalah.length > 0) {
      setQuickSessionItems(postSalah);
    }
  };

  // Dedicated reading detail view
  if (activeDua) {
    const sameCategory = DUA_LIBRARY.filter(
      (d) => d.categoryId === activeDua.categoryId && d.id !== activeDua.id
    );
    const navList = displayedDuas.length > 0 && displayedDuas.some((d) => d.id === activeDua.id)
      ? displayedDuas
      : DUA_LIBRARY;
    const currentIdx = navList.findIndex((d) => d.id === activeDua.id);
    const prevDua = currentIdx > 0 ? navList[currentIdx - 1] : undefined;
    const nextDua = currentIdx >= 0 && currentIdx < navList.length - 1 ? navList[currentIdx + 1] : undefined;

    return (
      <DuaDetailView
        dua={activeDua}
        relatedDuas={sameCategory.slice(0, 4)}
        onBack={handleCloseDua}
        onSelectDua={handleOpenDua}
        onPrev={prevDua ? () => handleOpenDua(prevDua.id) : undefined}
        onNext={nextDua ? () => handleOpenDua(nextDua.id) : undefined}
      />
    );
  }

  const tabs: Array<{ id: DuaInternalTab; label: string; icon: React.FC<{ className?: string }> }> = [
    { id: 'duas', label: ds.tabDuas, icon: Sparkles },
    { id: 'learn', label: ds.tabLearn, icon: GraduationCap },
    { id: 'tasbih', label: ds.tabTasbih, icon: Repeat },
    { id: 'saved', label: ds.tabSaved, icon: Bookmark },
  ];

  const routines: Array<{ id: DuaRoutineId; label: string }> = [
    { id: 'morning', label: ds.routineMorning },
    { id: 'evening', label: ds.routineEvening },
    { id: 'bedtime', label: ds.routineBedtime },
    { id: 'post_salah', label: ds.routinePostSalah },
  ];

  const activeCategoryMeta = selectedCategoryId ? getDuaCategoryMeta(selectedCategoryId) : undefined;
  const savedCount = DUA_LIBRARY.filter((d) => bookmarks.includes(d.id)).length;

  return (
    <div
      className="w-full flex flex-col gap-3.5"
      style={{ paddingBottom: 'calc(var(--player-offset, 0px) + 5.5rem)' }}
    >
      {/* Compact Sticky Collapsible Header + 4 Internal Tabs (~96-124px on normal mobile) */}
      <div className="sticky top-[52px] z-20 -mx-4 px-4 pt-1 pb-2 bg-slate-50/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-slate-200/70 dark:border-slate-800/70 space-y-2 transition-all">
        {!headerCompact && (
          <div className="flex items-center justify-between gap-2 min-h-[38px]">
            <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate">
              {t.navDuaAmal}
            </h1>
            <div className="flex items-center gap-1.5 shrink-0">
              {activeTab === 'duas' && (
                <button
                  type="button"
                  onClick={() => setSearchOpen((v) => !v)}
                  className={`min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-xl border cursor-pointer transition-colors ${
                    searchOpen || searchQuery
                      ? 'bg-emerald-800 text-white border-emerald-700'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                  aria-label={ds.searchPlaceholder}
                >
                  <Search className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setActiveTab('saved')}
                className="min-h-[36px] px-2.5 inline-flex items-center gap-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                aria-label={ds.tabSaved}
              >
                <Bookmark className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                <span className="font-mono tabular-nums">{fmtNum(savedCount)}</span>
              </button>
            </div>
          </div>
        )}

        {/* 4 Internal Tabs */}
        <div
          className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800"
          role="tablist"
          aria-label={t.navDuaAmal}
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  setActiveTab(tab.id);
                  if (tab.id !== 'duas') setSearchOpen(false);
                }}
                className={`min-h-[36px] px-1.5 rounded-lg text-[11px] sm:text-xs font-semibold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer whitespace-nowrap truncate ${
                  isActive
                    ? 'bg-emerald-800 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0 hidden sm:inline" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Inline Expandable Search Bar (Duas Tab) */}
        {activeTab === 'duas' && (searchOpen || searchQuery) && (
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={ds.searchPlaceholder}
              autoFocus={searchOpen && !searchQuery}
              className="w-full min-h-[40px] ps-9 pe-9 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute end-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                aria-label={ds.clearSearch}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* ===== TAB 1: DUAS ===== */}
      {activeTab === 'duas' && (
        <div className="space-y-4">
          {/* Compact Single-Row Quick Action (replaces oversized hero card) */}
          {!isFilteredListView && (
            <button
              type="button"
              onClick={handleStartPostSalah}
              className="w-full px-3.5 py-2.5 min-h-[48px] rounded-xl bg-emerald-900/95 hover:bg-emerald-800 text-white border border-emerald-700/50 flex items-center justify-between gap-3 transition-colors cursor-pointer text-start"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Sparkles className="w-4 h-4 text-emerald-300 shrink-0" />
                <div className="min-w-0 flex flex-wrap items-baseline gap-x-2">
                  <span className="text-xs sm:text-sm font-semibold truncate">
                    {ds.postSalahQuickLabel}
                  </span>
                  <span className="text-[11px] text-emerald-200/85 truncate">
                    {ds.postSalahQuickSub}
                  </span>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white text-emerald-950 text-[11px] font-bold shrink-0">
                <Play className="w-3 h-3 fill-current" />
                <span>{ds.startBtn}</span>
              </span>
            </button>
          )}

          {/* Routines Quick Filter Row */}
          {!selectedCategoryId && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
              {routines.map((rt) => {
                const active = selectedRoutine === rt.id;
                return (
                  <button
                    key={rt.id}
                    type="button"
                    onClick={() => setSelectedRoutine(active ? null : rt.id)}
                    className={`min-h-[34px] px-3 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                      active
                        ? 'bg-emerald-800 text-white border-emerald-700'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-emerald-500/50'
                    }`}
                  >
                    {rt.label}
                  </button>
                );
              })}
            </div>
          )}

          {/* Filtered Dua List View OR Category Grid */}
          {isFilteredListView ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategoryId(null);
                    setSelectedRoutine(null);
                    setSearchQuery('');
                  }}
                  className="min-h-[36px] inline-flex items-center gap-1.5 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
                  <span>{ds.allCategories}</span>
                </button>
                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium truncate">
                  {activeCategoryMeta
                    ? `${activeCategoryMeta.title[language] || activeCategoryMeta.title.en} · `
                    : ''}
                  {fmtNum(displayedDuas.length)} {ds.itemsCount}
                </span>
              </div>

              {displayedDuas.length === 0 ? (
                <div className="p-8 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                  <p className="text-xs text-slate-500 dark:text-slate-400">{ds.noSearchResults}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedRoutine(null);
                    }}
                    className="min-h-[36px] px-3 rounded-xl bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
                  >
                    {ds.clearSearch}
                  </button>
                </div>
              ) : (
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
                  {displayedDuas.map((dua) => {
                    const isSaved = bookmarks.includes(dua.id);
                    return (
                      <button
                        key={dua.id}
                        type="button"
                        data-scroll-anchor="true"
                        onClick={() => handleOpenDua(dua.id)}
                        className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-start hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
                      >
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center gap-1.5">
                            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                              {dua.title[language] || dua.title.en}
                            </h3>
                            {isSaved && (
                              <Bookmark className="w-3 h-3 text-emerald-600 dark:text-emerald-400 fill-current shrink-0" />
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {dua.reference}
                            {dua.prescribedCount ? ` · ${fmtNum(dua.prescribedCount)}×` : ''}
                            {dua.grade ? ` · ${localizeHadithGrade(dua.grade, language)}` : ''}
                          </p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 rtl:rotate-180" />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 px-0.5">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {ds.categoriesHeading} ({fmtNum(DUA_CATEGORIES.length)})
                </h2>
                <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => handleToggleViewMode('grid')}
                    className={`min-h-[28px] px-2 rounded-md inline-flex items-center gap-1 text-[11px] font-semibold cursor-pointer ${
                      viewMode === 'grid'
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-500'
                    }`}
                    aria-label={ds.gridView}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{ds.gridView}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleViewMode('list')}
                    className={`min-h-[28px] px-2 rounded-md inline-flex items-center gap-1 text-[11px] font-semibold cursor-pointer ${
                      viewMode === 'list'
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-500'
                    }`}
                    aria-label={ds.listView}
                  >
                    <List className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{ds.listView}</span>
                  </button>
                </div>
              </div>

              <DuaCategoryGrid
                categories={DUA_CATEGORIES}
                counts={categoryCounts}
                viewMode={viewMode}
                language={language}
                useLocalDigits={accessibilityPrefs.localizedNumerals}
                isLargeText={isLargeText}
                onSelect={(id) => setSelectedCategoryId(id)}
              />
            </div>
          )}
        </div>
      )}

      {/* ===== TAB 2: LEARN ===== */}
      {activeTab === 'learn' && <LearnTab />}

      {/* ===== TAB 3: TASBIH ===== */}
      {activeTab === 'tasbih' && <TasbihTab />}

      {/* ===== TAB 4: SAVED ===== */}
      {activeTab === 'saved' && (
        <SavedTab
          recentIds={recentIds}
          onOpenDua={(id) => {
            setActiveTab('duas');
            handleOpenDua(id);
          }}
        />
      )}

      {/* Quick Post-Salah Tasbih Modal */}
      {quickSessionItems && (
        <TasbihCounterModal
          initialItem={null}
          allSessionItems={quickSessionItems}
          onClose={() => setQuickSessionItems(null)}
        />
      )}
    </div>
  );
};
