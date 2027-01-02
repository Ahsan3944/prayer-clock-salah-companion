import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookMarked,
  BookOpen,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  Droplets,
  Flower2,
  HeartHandshake,
  Landmark,
  Megaphone,
  Scale,
  Search,
  SlidersHorizontal,
  Sun,
  Users,
  Volume2,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  EDUCATION_CATEGORIES,
  EDUCATION_ITEMS,
  EducationBadgeKind,
  EducationItemDef,
  EducationTopCategoryDef,
  EducationTopCategoryId,
  getEducationCategoryCounts,
  getEducationItemById,
  getEducationItemSearchHaystack,
  resolveEducationItemSubtitle,
  resolveEducationItemTitle,
  summarizeEducationItems,
} from '../../data/education-hierarchy';
import { LessonEntry, SupportedLanguage } from '../../types';
import { EDUCATION_UI_STRINGS } from '../../localization/education-strings';
import { normalizeQuery } from '../../services/content/dua-search';
import { localizeDigits } from '../../services/prayer-service';
import { AdhanIqamahCard } from './AdhanIqamahCard';
import { EducationLessonDetail } from './EducationLessonDetail';
import { CollapsibleNote } from '../common/CollapsibleNote';

export interface LearnTopicParentGroup {
  id: 'worship_purity' | 'daily_etiquette' | 'family_travel_mercy';
  title: Record<SupportedLanguage, string>;
  topicIds: Array<LessonEntry['topicGroup']>;
}

/**
 * Legacy compatibility mapping preserved for existing parity/regression checks.
 * Covers all 7 canonical LearnEntry topicGroup IDs across 3 parent groups.
 */
export const LEARN_TOPIC_GROUPS: LearnTopicParentGroup[] = [
  {
    id: 'worship_purity',
    title: {
      en: 'Worship & Purity',
      bn: 'ইবাদত ও পবিত্রতা',
      hi: 'इबादत व पाकीज़गी',
      ur: 'عبادت اور طہارت',
      ar: 'العبادة والطهارة',
    },
    topicIds: ['worship_quran', 'hygiene_home'],
  },
  {
    id: 'daily_etiquette',
    title: {
      en: 'Daily Life & Etiquette',
      bn: 'দৈনন্দিন জীবন ও আদব',
      hi: 'दैनिक जीवन व आदाब',
      ur: 'روزمرہ زندگی اور آداب',
      ar: 'الحياة اليومية والآداب',
    },
    topicIds: ['greetings', 'daily_manners'],
  },
  {
    id: 'family_travel_mercy',
    title: {
      en: 'Family, Travel & Mercy',
      bn: 'পরিবার, সফর ও সহানুভূতি',
      hi: 'परिवार, सफ़र व रहमत',
      ur: 'خاندان، سفر اور رحمت',
      ar: 'الأسرة والسفر والرحمة',
    },
    topicIds: ['relationships', 'travel_movement', 'hardship_mercy'],
  },
];

type EducationFilterMode = 'all' | 'available' | 'pending' | 'audio';

interface LearnTabProps {
  onOpenDua?: (duaId: string) => void;
  initialItemId?: string | null;
  onInitialItemConsumed?: () => void;
}

const CATEGORY_ICONS: Record<EducationTopCategoryId, React.FC<{ className?: string }>> = {
  kalima: BookMarked,
  purification_modesty: Droplets,
  worship: Landmark,
  adhan_iqamah: Megaphone,
  salah_recitations: BookOpen,
  munajat: HeartHandshake,
  everyday_etiquette: Sun,
  fasting_hijri: CalendarDays,
  qurbani: Scale,
  rights_responsibilities: Users,
  janaza_burial: Flower2,
};

function getBadgeShortLabel(badge: EducationBadgeKind, lang: SupportedLanguage): string {
  const es = EDUCATION_UI_STRINGS[lang] || EDUCATION_UI_STRINGS.en;
  switch (badge) {
    case 'traditional_compilation':
      return es.badgeTraditionalCompilation;
    case 'quran':
      return es.badgeQuran;
    case 'hadith_prophetic':
      return es.badgeHadith;
    case 'narrated_practice':
      return es.badgeNarrated;
    case 'etiquette':
      return es.badgeEtiquette;
    case 'permissible':
      return es.badgePermissible;
    case 'mawquf_athar':
      return es.badgeMawqufAthar;
    case 'weak_note':
      return es.badgeWeakNote;
    case 'madhhab_ruling':
      return es.badgeMadhhabRuling;
  }
}

export const LearnTab: React.FC<LearnTabProps> = ({
  onOpenDua,
  initialItemId,
  onInitialItemConsumed,
}) => {
  const { language, accessibilityPrefs } = useApp();
  const es = EDUCATION_UI_STRINGS[language] || EDUCATION_UI_STRINGS.en;
  const fmtNum = (n: number) => localizeDigits(n, language, accessibilityPrefs.localizedNumerals);

  const [query, setQuery] = useState('');
  const [filterMode, setFilterMode] = useState<EducationFilterMode>('all');
  const [filterOpen, setFilterOpen] = useState(false);
  const [shortSurahsOnly, setShortSurahsOnly] = useState(true);

  // Selected category/item stay preserved across live language switches
  const [selectedCategoryId, setSelectedCategoryId] = useState<EducationTopCategoryId | null>(null);
  const [activeItemId, setActiveItemId] = useState<string | null>(null);

  React.useEffect(() => {
    if (!initialItemId) return;
    const target = getEducationItemById(initialItemId);
    if (target) {
      setSelectedCategoryId(target.categoryId);
      setActiveItemId(target.id);
    }
    onInitialItemConsumed?.();
  }, [initialItemId, onInitialItemConsumed]);

  // Default expanded subcategories (Purdah & Purity BOTH expanded inside purification_modesty!)
  const [expandedSubcats, setExpandedSubcats] = useState<Record<string, boolean>>({
    six_kalimas: true,
    modesty_purdah: true,
    impurity_cleanliness: true,
    ghusl: true,
    wudu: true,
    tayammum: false,
    masah: false,
    salah_learning: true,
    adhan_mosque_post_salah: false,
    adhan_iqamah_learning: true,
    salah_sequence_recitations: true,
    key_prayer_verses: false,
    rabbana_duas: true,
    all_114_surahs: true,
    munajat_guide: true,
    sleep_waking: true,
    meals_drink: true,
    home_mirror: true,
    bathroom_etiquette: false,
    clothing: false,
    daily_worship: false,
    greetings_replies: false,
    travel: false,
    family_relatives: false,
    kindness_conduct: false,
    fasting_and_months: true,
    qurbani_rulings: true,
    huquq_al_ibad: true,
    janaza_guide: true,
  });

  const activeItem = activeItemId ? getEducationItemById(activeItemId) : undefined;

  const categoryCounts = useMemo(() => {
    const out = {} as Record<EducationTopCategoryId, ReturnType<typeof getEducationCategoryCounts>>;
    for (const cat of EDUCATION_CATEGORIES) {
      out[cat.id] = getEducationCategoryCounts(cat.id);
    }
    return out;
  }, []);

  const overallCounts = useMemo(() => summarizeEducationItems(EDUCATION_ITEMS), []);

  const filteredItems = useMemo(() => {
    const qNorm = normalizeQuery(query);
    return EDUCATION_ITEMS.filter((item) => {
      if (filterMode === 'available' && item.status !== 'available') return false;
      if (filterMode === 'pending' && item.status !== 'pending') return false;
      if (filterMode === 'audio' && item.audioStatus === 'unavailable') return false;
      if (!qNorm) return true;
      return getEducationItemSearchHaystack(item).some((text) =>
        normalizeQuery(text).includes(qNorm)
      );
    });
  }, [query, filterMode]);

  const isGlobalSearchActive = Boolean(query.trim()) || filterMode !== 'all';

  const activeDesktopCategory =
    EDUCATION_CATEGORIES.find((c) => c.id === (selectedCategoryId ?? 'kalima')) ||
    EDUCATION_CATEGORIES[0];
  const activeMobileCategory = selectedCategoryId
    ? EDUCATION_CATEGORIES.find((c) => c.id === selectedCategoryId) || null
    : null;

  const toggleSubcategory = (subcatId: string) => {
    setExpandedSubcats((prev) => ({ ...prev, [subcatId]: !prev[subcatId] }));
  };

  const handleSelectCategory = (cid: EducationTopCategoryId | null) => {
    setSelectedCategoryId(cid);
    setActiveItemId(null);
  };

  // Detail reader view (preserves selected item across language switches)
  if (activeItem) {
    return (
      <EducationLessonDetail
        item={activeItem}
        onBack={() => setActiveItemId(null)}
        onOpenDua={onOpenDua}
        onSelectItem={(nextId) => setActiveItemId(nextId)}
      />
    );
  }

  const renderItemRow = (item: EducationItemDef) => {
    const itemTitle = resolveEducationItemTitle(item, language);
    const itemSubtitle = resolveEducationItemSubtitle(item, language);
    const hasAudio = item.audioStatus !== 'unavailable';
    const isPending = item.status === 'pending';

    return (
      <button
        key={item.id}
        type="button"
        onClick={() => setActiveItemId(item.id)}
        className="w-full px-3.5 py-3 min-h-[58px] flex items-center justify-between gap-2.5 text-start hover:bg-slate-50 dark:hover:bg-[#13201d] transition-colors cursor-pointer"
      >
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-start gap-2 min-w-0">
            <span
              className={`text-sm font-semibold leading-snug break-words ${
                isPending
                  ? 'text-[#57635f] dark:text-[#b2bfba]'
                  : 'text-[#131b19] dark:text-[#eef2f0]'
              }`}
            >
              {itemTitle}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-[#57635f] dark:text-[#9aa8a3]">
            <span
              className={`inline-flex items-center gap-1 font-semibold ${
                isPending
                  ? 'text-amber-700 dark:text-amber-400'
                  : 'text-emerald-700 dark:text-emerald-400'
              }`}
            >
              {isPending ? (
                <>
                  <Clock className="w-3 h-3 shrink-0" />
                  <span>{es.statusPending}</span>
                </>
              ) : item.source.kind === 'dua' ? (
                <span>{es.statusRefLinked}</span>
              ) : (
                <span>{es.statusAvailable}</span>
              )}
            </span>

            {item.classificationBadge && (
              <>
                <span aria-hidden="true">·</span>
                <span>{getBadgeShortLabel(item.classificationBadge, language)}</span>
              </>
            )}

            {item.recitationRole === 'required' && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                  {es.requiredRecitationBadge}
                </span>
              </>
            )}

            {item.recitationRole === 'optional' && item.source.kind === 'quran_ref' && (
              <>
                <span aria-hidden="true">·</span>
                <span>{es.optionalSurahBadge}</span>
              </>
            )}

            {hasAudio && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
                  <Volume2 className="w-3 h-3 shrink-0" />
                  <span>
                    {item.audioStatus === 'verified_quran'
                      ? es.audioVerifiedQuran
                      : es.audioVerifiedHuman}
                  </span>
                </span>
              </>
            )}

            {itemSubtitle && !isPending && (
              <span className="w-full text-[11px] text-[#57635f] dark:text-[#9aa8a3] truncate">
                {itemSubtitle}
              </span>
            )}
          </div>
        </div>

        <ChevronRight className="w-4 h-4 text-[#57635f] dark:text-[#9aa8a3] shrink-0 rtl:rotate-180" />
      </button>
    );
  };

  const renderCategoryContent = (category: EducationTopCategoryDef) => {
    const counts = categoryCounts[category.id];
    const isKalima = category.disclaimerKey === 'kalima';
    const isHijri = category.disclaimerKey === 'hijri_stars';

    return (
      <div className="space-y-3">
        <div className="space-y-1 px-0.5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-base sm:text-lg font-bold text-[#131b19] dark:text-[#eef2f0]">
              {category.title[language] || category.title.en}
            </h2>
            <span className="text-[11px] font-medium text-[#57635f] dark:text-[#9aa8a3] tabular-nums">
              {fmtNum(counts.available)} {es.itemsReadyLabel}
              {counts.pending > 0 ? ` · ${fmtNum(counts.pending)} ${es.itemsPendingLabel}` : ''}
            </span>
          </div>
          <p className="text-xs text-[#57635f] dark:text-[#9aa8a3] leading-relaxed">
            {category.description[language] || category.description.en}
          </p>
        </div>

        {/* Collapsible Subcategories (with two explicit ordered parent sections for Purdah ABOVE Purity) */}
        <div className="space-y-2.5">
          {category.subcategories.map((subcat, subIdx) => {
            const prevParent = subIdx > 0 ? category.subcategories[subIdx - 1].parentGroup : undefined;
            const showParentBanner = Boolean(subcat.parentGroup && subcat.parentGroup !== prevParent);
            const allSubItems = EDUCATION_ITEMS.filter(
              (i) => i.categoryId === category.id && i.subcategoryId === subcat.id
            );
            const isAllSurahsSubcat = subcat.id === 'all_114_surahs';
            const visibleSubItems =
              isAllSurahsSubcat && shortSurahsOnly
                ? allSubItems.filter(
                    (i) => i.isShortSurah || i.id === 'edu_quran_fatihah'
                  )
                : allSubItems;
            const subCounts = summarizeEducationItems(allSubItems);
            const isOpen = Boolean(expandedSubcats[subcat.id]);

            return (
              <React.Fragment key={subcat.id}>
                {showParentBanner && subcat.parentGroup === 'purdah' && (
                  <div
                    data-parent-section="purdah"
                    className="pt-1 pb-0.5 px-1 space-y-0.5"
                  >
                    <h3 className="text-sm sm:text-base font-extrabold text-emerald-900 dark:text-emerald-300">
                      {es.purdahParentTitle}
                    </h3>
                    <p className="text-[11.5px] text-[#57635f] dark:text-[#9aa8a3] leading-snug">
                      {es.purdahParentSubtitle}
                    </p>
                  </div>
                )}
                {showParentBanner && subcat.parentGroup === 'purity' && (
                  <div
                    data-parent-section="purity"
                    className="pt-4 pb-0.5 px-1 border-t border-[#ece7dc] dark:border-[#1d2b27] space-y-0.5"
                  >
                    <h3 className="text-sm sm:text-base font-extrabold text-emerald-900 dark:text-emerald-300">
                      {es.purityParentTitle}
                    </h3>
                    <p className="text-[11.5px] text-[#57635f] dark:text-[#9aa8a3] leading-snug">
                      {es.purityParentSubtitle}
                    </p>
                  </div>
                )}
              <section
                className="rounded-2xl bg-white dark:bg-[#0f1715] border border-[#e6e1d6] dark:border-[#1d2b27] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleSubcategory(subcat.id)}
                  aria-expanded={isOpen}
                  aria-label={`${subcat.title[language] || subcat.title.en} (${isOpen ? es.collapseLabel : es.expandLabel})`}
                  className="w-full px-4 py-3.5 min-h-[58px] flex items-center justify-between gap-3 text-start hover:bg-slate-50 dark:hover:bg-[#13201d] transition-colors cursor-pointer"
                >
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <h3 className="text-sm font-bold text-[#131b19] dark:text-[#eef2f0] leading-snug">
                        {subcat.title[language] || subcat.title.en}
                      </h3>
                      <span className="text-[11px] font-medium text-[#57635f] dark:text-[#9aa8a3] tabular-nums">
                        {fmtNum(subCounts.available)}/{fmtNum(subCounts.total)}
                      </span>
                    </div>
                    <p className="text-[11.5px] text-[#57635f] dark:text-[#9aa8a3] leading-snug">
                      {subcat.description[language] || subcat.description.en}
                    </p>
                  </div>

                  <span className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800/80 inline-flex items-center justify-center text-[#57635f] dark:text-[#9aa8a3] shrink-0">
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </span>
                </button>

                {isOpen && (
                  <div className="border-t border-[#ece7dc] dark:border-[#1d2b27]">
                    {isAllSurahsSubcat && (
                      <div className="px-3.5 py-2.5 bg-slate-50/70 dark:bg-slate-900/50 border-b border-[#ece7dc] dark:border-[#1d2b27] flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            aria-pressed={shortSurahsOnly}
                            onClick={() => setShortSurahsOnly(true)}
                            className={`min-h-[34px] px-3 rounded-lg text-[11px] font-semibold border cursor-pointer transition-colors ${
                              shortSurahsOnly
                                ? 'bg-emerald-800 text-white border-emerald-700'
                                : 'bg-white dark:bg-[#0f1715] border-slate-200 dark:border-slate-700 text-[#35423e] dark:text-[#c7d3cf]'
                            }`}
                          >
                            {es.shortSurahsToggle}
                          </button>
                          <button
                            type="button"
                            aria-pressed={!shortSurahsOnly}
                            onClick={() => setShortSurahsOnly(false)}
                            className={`min-h-[34px] px-3 rounded-lg text-[11px] font-semibold border cursor-pointer transition-colors ${
                              !shortSurahsOnly
                                ? 'bg-emerald-800 text-white border-emerald-700'
                                : 'bg-white dark:bg-[#0f1715] border-slate-200 dark:border-slate-700 text-[#35423e] dark:text-[#c7d3cf]'
                            }`}
                          >
                            {es.allSurahsToggle}
                          </button>
                        </div>
                        <span className="text-[11px] text-[#57635f] dark:text-[#9aa8a3] tabular-nums">
                          {fmtNum(visibleSubItems.length)} / {fmtNum(allSubItems.length)}
                        </span>
                      </div>
                    )}

                    <div className="divide-y divide-[#ece7dc] dark:divide-[#1d2b27]">
                      {visibleSubItems.map((item) => renderItemRow(item))}
                    </div>
                  </div>
                )}
              </section>
              </React.Fragment>
            );
          })}
        </div>

        {/* Preserve direct inline access to existing Adhan & Iqamah audio guide inside adhan_iqamah category */}
        {category.id === 'adhan_iqamah' && (
          <div className="pt-1">
            <AdhanIqamahCard />
          </div>
        )}

        {isKalima && (
          <CollapsibleNote title={es.kalimaDisclaimerTitle}>
            <p>{es.kalimaDisclaimerBody}</p>
          </CollapsibleNote>
        )}

        {isHijri && (
          <CollapsibleNote title={es.hijriStarsLegendTitle}>
            <p>{es.hijriStarsLegendBody}</p>
          </CollapsibleNote>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-3">
      {/* Row 1: Search + Compact Filter Toggle */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={es.searchPlaceholder}
            aria-label={es.searchPlaceholder}
            className="w-full min-h-[42px] ps-9 pe-9 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute end-2 top-1/2 -translate-y-1/2 min-h-[32px] min-w-[32px] inline-flex items-center justify-center text-slate-400 hover:text-slate-600 cursor-pointer"
              aria-label={es.clearSearch}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setFilterOpen((v) => !v)}
          aria-expanded={filterOpen || filterMode !== 'all'}
          aria-label={es.filterLabel}
          className={`min-h-[42px] px-3 inline-flex items-center gap-1.5 rounded-xl border text-xs font-semibold shrink-0 cursor-pointer transition-colors whitespace-nowrap ${
            filterOpen || filterMode !== 'all'
              ? 'bg-emerald-800 text-white border-emerald-700'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{es.filterLabel}</span>
        </button>
      </div>

      {/* Expandable Status Filter Strip */}
      {(filterOpen || filterMode !== 'all') && (
        <div className="flex flex-wrap items-center gap-1.5 p-2.5 rounded-xl bg-white dark:bg-[#0f1715] border border-[#e6e1d6] dark:border-[#1d2b27]">
          {(
            [
              { id: 'all', label: es.filterAll, count: overallCounts.total },
              { id: 'available', label: es.filterAvailable, count: overallCounts.available },
              { id: 'pending', label: es.filterPending, count: overallCounts.pending },
              { id: 'audio', label: es.filterWithAudio, count: overallCounts.withAudio },
            ] as const
          ).map((opt) => {
            const active = filterMode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilterMode(opt.id)}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-emerald-800 text-white border-emerald-700'
                    : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                {opt.label} ({fmtNum(opt.count)})
              </button>
            );
          })}
        </div>
      )}

      {/* Search / Filter Global Results */}
      {isGlobalSearchActive ? (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2 px-0.5 text-xs text-[#57635f] dark:text-[#9aa8a3]">
            <span className="tabular-nums font-medium">
              {fmtNum(filteredItems.length)} {es.itemsReadyLabel}
            </span>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setFilterMode('all');
              }}
              className="text-emerald-700 dark:text-emerald-400 font-semibold hover:underline cursor-pointer"
            >
              {es.clearFilters}
            </button>
          </div>

          {filteredItems.length === 0 ? (
            <div className="p-8 text-center rounded-2xl bg-white dark:bg-[#0f1715] border border-[#e6e1d6] dark:border-[#1d2b27] text-xs text-[#57635f] dark:text-[#9aa8a3]">
              {es.noResults}
            </div>
          ) : (
            <div className="rounded-2xl bg-white dark:bg-[#0f1715] border border-[#e6e1d6] dark:border-[#1d2b27] divide-y divide-[#ece7dc] dark:divide-[#1d2b27] overflow-hidden">
              {filteredItems.map((item) => renderItemRow(item))}
            </div>
          )}
        </div>
      ) : (
        <>
          {/* ===== MOBILE & TABLET (< lg): 9 Category Cards -> Drill-In ===== */}
          <div className="lg:hidden space-y-3">
            {!activeMobileCategory ? (
              <div className="space-y-2.5">
                <div className="px-0.5 space-y-0.5">
                  <h2 className="text-base font-bold text-[#131b19] dark:text-[#eef2f0]">
                    {es.heading}
                  </h2>
                  <p className="text-xs text-[#57635f] dark:text-[#9aa8a3]">{es.subtitle}</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {EDUCATION_CATEGORIES.map((category) => {
                    const Icon = CATEGORY_ICONS[category.id] || Landmark;
                    const counts = categoryCounts[category.id];
                    return (
                      <button
                        key={category.id}
                        type="button"
                        onClick={() => handleSelectCategory(category.id)}
                        className="w-full p-3.5 min-h-[78px] rounded-2xl bg-white dark:bg-[#0f1715] border border-[#e6e1d6] dark:border-[#1d2b27] hover:border-emerald-500/70 transition-colors cursor-pointer text-start flex items-center justify-between gap-3 tap-press"
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <span className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5">
                            <Icon className="w-5 h-5" />
                          </span>
                          <div className="min-w-0 space-y-0.5">
                            <h3 className="text-sm font-bold text-[#131b19] dark:text-[#eef2f0] leading-snug">
                              {category.title[language] || category.title.en}
                            </h3>
                            <p className="text-[11.5px] text-[#57635f] dark:text-[#9aa8a3] leading-snug line-clamp-2">
                              {category.description[language] || category.description.en}
                            </p>
                            <div className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400 tabular-nums pt-0.5">
                              {fmtNum(counts.available)} {es.itemsReadyLabel}
                              {counts.pending > 0
                                ? ` · ${fmtNum(counts.pending)} ${es.itemsPendingLabel}`
                                : ''}
                            </div>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-[#57635f] dark:text-[#9aa8a3] shrink-0 rtl:rotate-180" />
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="space-y-3 animate-soft-fade">
                <button
                  type="button"
                  onClick={() => handleSelectCategory(null)}
                  className="min-h-[42px] px-3.5 rounded-xl bg-white dark:bg-[#0f1715] border border-[#e6e1d6] dark:border-[#1d2b27] text-xs font-semibold text-[#131b19] dark:text-[#eef2f0] inline-flex items-center gap-1.5 cursor-pointer tap-press"
                >
                  <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
                  <span>{es.allCategories}</span>
                </button>

                {renderCategoryContent(activeMobileCategory)}
              </div>
            )}
          </div>

          {/* ===== DESKTOP (lg+): Persistent 9-Category Left Rail + Collapsible Content Pane ===== */}
          <div className="hidden lg:grid lg:grid-cols-[260px_1fr] lg:gap-5 lg:items-start">
            <aside className="sticky top-28 p-2 rounded-2xl bg-white dark:bg-[#0f1715] border border-[#e6e1d6] dark:border-[#1d2b27] space-y-1 max-h-[calc(100vh-9rem)] overflow-y-auto">
              {EDUCATION_CATEGORIES.map((category) => {
                const Icon = CATEGORY_ICONS[category.id] || Landmark;
                const active = activeDesktopCategory.id === category.id;
                const counts = categoryCounts[category.id];
                return (
                  <button
                    key={category.id}
                    type="button"
                    aria-current={active ? 'true' : undefined}
                    onClick={() => handleSelectCategory(category.id)}
                    className={`w-full min-h-[48px] px-3 py-2 rounded-xl flex items-start justify-between gap-2 text-start transition-colors cursor-pointer ${
                      active
                        ? 'bg-emerald-800 text-white shadow-xs'
                        : 'text-[#35423e] dark:text-[#c7d3cf] hover:bg-[#f4f0e8] dark:hover:bg-[#13201d]'
                    }`}
                  >
                    <span className="flex items-start gap-2.5 min-w-0">
                      <Icon className="w-4 h-4 shrink-0 mt-0.5" />
                      <span className="min-w-0 space-y-0.5">
                        <span className="block text-xs font-bold leading-snug">
                          {category.title[language] || category.title.en}
                        </span>
                        <span
                          className={`block text-[10.5px] leading-tight line-clamp-1 ${
                            active ? 'text-emerald-100/90' : 'text-[#57635f] dark:text-[#9aa8a3]'
                          }`}
                        >
                          {fmtNum(counts.available)} {es.itemsReadyLabel}
                          {counts.pending > 0 ? ` · ${fmtNum(counts.pending)} ${es.itemsPendingLabel}` : ''}
                        </span>
                      </span>
                    </span>
                  </button>
                );
              })}
            </aside>

            <section className="min-w-0">{renderCategoryContent(activeDesktopCategory)}</section>
          </div>
        </>
      )}
    </div>
  );
};
