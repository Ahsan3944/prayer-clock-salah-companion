import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  ChevronRight,
  GraduationCap,
  Repeat,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getDuaCategoryMeta } from '../../data/dua-categories';
import { DUA_LIBRARY, getDuaById } from '../../data/dua-library';
import { DuaCategoryId, DuaEntry, DuaRoutineId } from '../../types';
import {
  pushRecentDuaId,
  readRecentDuaIds,
  searchDuas,
} from '../../services/content/dua-search';
import { localizeDigits } from '../../services/prayer-service';
import { localizeHadithGrade } from '../../services/content/display-labels';
import { captureWindowScroll, restoreScrollSnapshot } from '../../services/navigation/scroll-restoration';
import { DUA_UI_STRINGS } from '../../localization/dua-strings';
import { DuaDetailView } from './DuaDetailView';
import { LearnTab } from './LearnTab';
import { TasbihTab } from './TasbihTab';
import { SavedTab } from './SavedTab';
import { TasbihCounterModal } from './TasbihCounterModal';
import { AmalPanel } from './AmalPanel';
import { AmalThemeId } from '../../data/amal-categories';
import {
  SAVED_ORDER_EVENT,
  mergeSavedEntriesWithLegacyBookmarks,
  readSavedOrder,
} from '../../services/storage/saved-order';

type DuaInternalTab = 'learn' | 'amal' | 'tasbih' | 'saved';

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
    if (routeParam === 'amal' || routeParam === 'morning' || routeParam === 'evening') return 'amal';
    if (routeParam && getDuaById(routeParam)) return 'amal';
    if (typeof window === 'undefined' || !window.sessionStorage) return 'learn';
    const saved = window.sessionStorage.getItem(TAB_STORAGE_KEY);
    if (saved === 'duas') return 'learn';
    return saved === 'learn' || saved === 'tasbih' || saved === 'saved' || saved === 'amal'
      ? saved
      : 'learn';
  });

  const [selectedAmalThemeId, setSelectedAmalThemeId] = useState<AmalThemeId | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState<DuaCategoryId | null>(null);
  const [selectedRoutine, setSelectedRoutine] = useState<DuaRoutineId | null>(() => {
    if (routeParam === 'morning' || routeParam === 'evening') return routeParam;
    return null;
  });
  const [selectedGrade, setSelectedGrade] = useState<DuaEntry['grade'] | null>(null);
  const [gradeFilterOpen, setGradeFilterOpen] = useState(false);
  const [activeDuaId, setActiveDuaId] = useState<string | null>(() => {
    if (routeParam && getDuaById(routeParam)) return routeParam;
    return null;
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [recentIds, setRecentIds] = useState<string[]>(() => readRecentDuaIds());
  const [quickSessionItems, setQuickSessionItems] = useState<DuaEntry[] | null>(null);
  const [deepLinkEduId, setDeepLinkEduId] = useState<string | null>(null);
  const [deepLinkPracticeId, setDeepLinkPracticeId] = useState<string | null>(null);
  const [deepLinkTasbihId, setDeepLinkTasbihId] = useState<string | null>(null);
  const [savedOrderVersion, setSavedOrderVersion] = useState(0);

  const savedListScrollRef = useRef(0);
  const pushedDetailHistoryRef = useRef(false);

  useEffect(() => {
    const onSavedUpdate = () => setSavedOrderVersion((v) => v + 1);
    window.addEventListener(SAVED_ORDER_EVENT, onSavedUpdate);
    return () => window.removeEventListener(SAVED_ORDER_EVENT, onSavedUpdate);
  }, []);

  useEffect(() => {
    if (routeParam === 'saved' || routeParam === 'learn' || routeParam === 'tasbih') {
      setActiveDuaId(null);
      setActiveTab(routeParam);
      return;
    }
    if (routeParam === 'amal') {
      setActiveDuaId(null);
      setSelectedRoutine(null);
      setSelectedCategoryId(null);
      setActiveTab('amal');
      return;
    }
    if (routeParam === 'morning' || routeParam === 'evening') {
      setActiveDuaId(null);
      setActiveTab('amal');
      setSelectedRoutine(routeParam);
      return;
    }
    if (routeParam && getDuaById(routeParam)) {
      setActiveDuaId(routeParam);
      setActiveTab('amal');
    }
  }, [routeParam]);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      window.sessionStorage.setItem(TAB_STORAGE_KEY, activeTab);
    }
  }, [activeTab]);

  useEffect(() => {
    const cancel = restoreScrollSnapshot('dua', { maxAttempts: 10 });
    return () => {
      cancel();
      captureWindowScroll('dua', { anchorSelector: '[data-scroll-anchor="true"]' });
    };
  }, []);

  const displayedDuas = useMemo(
    () =>
      searchDuas(DUA_LIBRARY, {
        query: searchQuery,
        categoryId: selectedCategoryId,
        routineId: selectedRoutine,
        grade: selectedGrade,
      }),
    [searchQuery, selectedCategoryId, selectedRoutine, selectedGrade]
  );

  // MUST run unconditionally before any early return (fixes React Error #310 crash)
  const unifiedSavedEntries = useMemo(() => {
    void savedOrderVersion;
    return mergeSavedEntriesWithLegacyBookmarks(readSavedOrder(), bookmarks);
  }, [savedOrderVersion, bookmarks]);
  const savedCount = unifiedSavedEntries.length;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onPopState = (event: PopStateEvent) => {
      const nextDetailId = (event.state as { duaDetailId?: string } | null)?.duaDetailId;
      if (!nextDetailId && activeDuaId) {
        pushedDetailHistoryRef.current = false;
        setActiveDuaId(null);
        requestAnimationFrame(() => {
          window.scrollTo({ top: savedListScrollRef.current, behavior: 'auto' });
        });
      } else if (nextDetailId && getDuaById(nextDetailId)) {
        setActiveDuaId(nextDetailId);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [activeDuaId]);

  const gradeOptions: Array<DuaEntry['grade']> = ['Quran', 'Muttafaq Alayh', 'Sahih', 'Hasan'];
  const isFilteredListView = Boolean(
    selectedCategoryId || selectedRoutine || selectedGrade || searchQuery.trim()
  );
  const activeDua = activeDuaId ? getDuaById(activeDuaId) : undefined;

  const handleOpenDua = (id: string) => {
    if (!activeDuaId && typeof window !== 'undefined') {
      savedListScrollRef.current = window.scrollY;
      if (window.history?.pushState) {
        try {
          window.history.pushState({ ...(window.history.state || {}), duaDetailId: id }, '');
          pushedDetailHistoryRef.current = true;
        } catch {
          pushedDetailHistoryRef.current = false;
        }
      }
    }
    setRecentIds(pushRecentDuaId(id));
    setActiveDuaId(id);
  };

  const handleCloseDua = () => {
    const didPush = pushedDetailHistoryRef.current;
    pushedDetailHistoryRef.current = false;
    setActiveDuaId(null);
    if (didPush && typeof window !== 'undefined' && window.history?.back) {
      const stateDetailId = (window.history.state as { duaDetailId?: string } | null)?.duaDetailId;
      if (stateDetailId) {
        window.history.back();
        return;
      }
    }
    if (typeof window !== 'undefined') {
      requestAnimationFrame(() => {
        window.scrollTo({ top: savedListScrollRef.current, behavior: 'auto' });
      });
    }
  };

  const handleStartPostSalah = () => {
    const items = [
      'dua_tasbih_fatima_subhanallah',
      'dua_tasbih_fatima_alhamdulillah',
      'dua_tasbih_fatima_allahuakbar',
    ]
      .map((id) => getDuaById(id))
      .filter((d): d is DuaEntry => Boolean(d));
    if (items.length > 0) {
      setQuickSessionItems(items);
    }
  };

  if (activeDua) {
    const sameCategory = DUA_LIBRARY.filter(
      (d) => d.categoryId === activeDua.categoryId && d.id !== activeDua.id
    );
    const navList =
      displayedDuas.length > 0 && displayedDuas.some((d) => d.id === activeDua.id)
        ? displayedDuas
        : DUA_LIBRARY;
    const currentIdx = navList.findIndex((d) => d.id === activeDua.id);
    const prevDua = currentIdx > 0 ? navList[currentIdx - 1] : undefined;
    const nextDua =
      currentIdx >= 0 && currentIdx < navList.length - 1 ? navList[currentIdx + 1] : undefined;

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
    { id: 'learn', label: ds.tabLearn, icon: GraduationCap },
    { id: 'amal', label: ds.tabAmal, icon: Sparkles },
    { id: 'tasbih', label: ds.tabTasbih, icon: Repeat },
    {
      id: 'saved',
      label: savedCount > 0 ? `${ds.tabSaved} (${fmtNum(savedCount)})` : ds.tabSaved,
      icon: Bookmark,
    },
  ];

  const activeCategoryMeta = selectedCategoryId ? getDuaCategoryMeta(selectedCategoryId) : undefined;
  const resetAllFilters = () => {
    setSelectedCategoryId(null);
    setSelectedRoutine(null);
    setSelectedGrade(null);
    setGradeFilterOpen(false);
    setSearchQuery('');
  };

  return (
    <div
      className="w-full flex flex-col gap-3"
      style={{ paddingBottom: 'calc(var(--player-offset, 0px) + 5.5rem)' }}
    >
      {/* Single Clean Sticky Header: 4 Tabs + 1 Optional Search Trigger (zero duplicate Saved button) */}
      <div className="sticky top-12 sm:top-14 z-20 -mx-3 sm:-mx-5 px-3 sm:px-5 py-2 bg-[#f7f5f0]/95 dark:bg-[#08100f]/95 backdrop-blur-md border-b border-[#e6e1d6]/70 dark:border-[#1d2b27]/70 space-y-2">
        <div className="flex items-center gap-1.5">
          <h1 className="sr-only">{t.navDuaAmal}</h1>
          <div
            className="flex-1 min-w-0 grid grid-cols-4 gap-0.5 p-0.5 rounded-xl bg-slate-200/75 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800"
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
                    if (tab.id !== 'amal') setSearchOpen(false);
                  }}
                  className={`min-h-[38px] px-1.5 rounded-lg text-[11px] sm:text-xs font-semibold inline-flex items-center justify-center gap-1.5 tap-press cursor-pointer whitespace-nowrap truncate ${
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

          {activeTab === 'amal' && (
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              className={`min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-xl border cursor-pointer tap-press shrink-0 ${
                searchOpen || searchQuery
                  ? 'bg-emerald-800 text-white border-emerald-700'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
              aria-label={ds.searchPlaceholder}
              aria-expanded={searchOpen || Boolean(searchQuery)}
            >
              <Search className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Inline Expandable Search Bar (Amal / Canonical Duas Search) */}
        {activeTab === 'amal' && (searchOpen || searchQuery) && (
          <div className="relative animate-soft-fade">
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

      {/* ===== TAB 1: AMAL (Primary View) ===== */}
      {activeTab === 'amal' && (
        <div className="space-y-3">
          {isFilteredListView ? (
            <div className="space-y-2.5">
              {/* Single-row list header: Back + Title/Count + Collapsible Filter button */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="min-h-[36px] inline-flex items-center gap-1.5 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
                    <span>{ds.allCategories}</span>
                  </button>
                  <div className="min-w-0 text-xs text-slate-500 dark:text-slate-400 truncate">
                    {activeCategoryMeta && (
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {activeCategoryMeta.title[language] || activeCategoryMeta.title.en}
                        {' · '}
                      </span>
                    )}
                    <span className="tabular-nums">
                      {fmtNum(displayedDuas.length)} {ds.itemsCount}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setGradeFilterOpen((v) => !v)}
                  aria-expanded={gradeFilterOpen || Boolean(selectedGrade)}
                  className={`min-h-[36px] px-2.5 inline-flex items-center gap-1.5 rounded-xl border text-xs font-semibold shrink-0 cursor-pointer transition-colors whitespace-nowrap ${
                    gradeFilterOpen || selectedGrade
                      ? 'bg-emerald-800 text-white border-emerald-700'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">
                    {selectedGrade ? localizeHadithGrade(selectedGrade, language) : ds.filtersLabel}
                  </span>
                </button>
              </div>

              {/* Collapsible Verification Grade Filter (only visible when expanded or active) */}
              {(gradeFilterOpen || selectedGrade) && (
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                  <button
                    type="button"
                    onClick={() => setSelectedGrade(null)}
                    className={`min-h-[34px] px-3 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                      selectedGrade === null
                        ? 'bg-emerald-800 text-white border-emerald-700'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {ds.gradeAll}
                  </button>
                  {gradeOptions.map((grade) => {
                    const active = selectedGrade === grade;
                    return (
                      <button
                        key={grade}
                        type="button"
                        onClick={() => setSelectedGrade(active ? null : grade)}
                        className={`min-h-[34px] px-3 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                          active
                            ? 'bg-emerald-800 text-white border-emerald-700'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {localizeHadithGrade(grade, language)}
                      </button>
                    );
                  })}
                </div>
              )}

              {displayedDuas.length === 0 ? (
                <div className="p-8 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5">
                  <p className="text-xs text-slate-500 dark:text-slate-400">{ds.noSearchResults}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedRoutine(null);
                      setSelectedGrade(null);
                    }}
                    className="min-h-[38px] px-4 rounded-xl bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
                  >
                    {ds.clearFilters}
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
                        className="w-full px-4 py-3.5 min-h-[60px] flex items-center justify-between gap-3 text-start hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
                      >
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center gap-1.5">
                            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                              {dua.title[language] || dua.title.en}
                            </h3>
                            {isSaved && (
                              <Bookmark className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 fill-current shrink-0" />
                            )}
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            <span className="font-medium text-emerald-700 dark:text-emerald-400">
                              {localizeHadithGrade(dua.grade, language)}
                            </span>
                            <span className="mx-1.5" aria-hidden="true">·</span>
                            <span>{dua.reference}</span>
                            {dua.prescribedCount ? (
                              <>
                                <span className="mx-1.5" aria-hidden="true">·</span>
                                <span className="tabular-nums">{fmtNum(dua.prescribedCount)}×</span>
                              </>
                            ) : null}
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
            <AmalPanel
              isPrimaryTab
              selectedThemeId={selectedAmalThemeId}
              onSelectTheme={setSelectedAmalThemeId}
              onOpenDua={(id) => handleOpenDua(id)}
              onOpenEducation={() => setActiveTab('learn')}
              onStartPostSalah={handleStartPostSalah}
              initialPracticeId={deepLinkPracticeId}
              onInitialPracticeConsumed={() => setDeepLinkPracticeId(null)}
            />
          )}
        </div>
      )}

      {/* ===== TAB 1: EDUCATION (Default) ===== */}
      {activeTab === 'learn' && (
        <LearnTab
          onOpenDua={(duaId) => handleOpenDua(duaId)}
          initialItemId={deepLinkEduId}
          onInitialItemConsumed={() => setDeepLinkEduId(null)}
        />
      )}

      {/* ===== TAB 3: TASBIH ===== */}
      {activeTab === 'tasbih' && (
        <TasbihTab
          initialPresetId={deepLinkTasbihId}
          onInitialPresetConsumed={() => setDeepLinkTasbihId(null)}
        />
      )}

      {/* ===== TAB 4: SAVED (Unified & Reorderable) ===== */}
      {activeTab === 'saved' && (
        <SavedTab
          recentIds={recentIds}
          onOpenDua={(id) => handleOpenDua(id)}
          onOpenAmalPractice={(practiceId) => {
            setActiveTab('amal');
            setDeepLinkPracticeId(practiceId);
          }}
          onOpenEducationItem={(eduId) => {
            setActiveTab('learn');
            setDeepLinkEduId(eduId);
          }}
          onOpenTasbihPreset={(presetId) => {
            setActiveTab('tasbih');
            setDeepLinkTasbihId(presetId);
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
