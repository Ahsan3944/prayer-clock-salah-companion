import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  ExternalLink,
  Landmark,
  Search,
  SlidersHorizontal,
  Sun,
  Users,
  Volume2,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { LEARN_LESSONS } from '../../data/learn-lessons';
import { LessonEntry, SupportedLanguage } from '../../types';
import { searchLessons } from '../../services/content/dua-search';
import { DUA_UI_STRINGS, getLessonClassificationLabel } from '../../localization/dua-strings';
import { localizeDigits } from '../../services/prayer-service';
import { AdhanIqamahCard } from './AdhanIqamahCard';

export interface LearnTopicParentGroup {
  id: 'worship_purity' | 'daily_etiquette' | 'family_travel_mercy';
  title: Record<SupportedLanguage, string>;
  topicIds: Array<LessonEntry['topicGroup']>;
}

/**
 * Groups all 7 existing Learn topic groups into 3 intuitive parent sections without dropping any lesson.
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

const CLASS_ORDER: LessonEntry['classification'][] = [
  'quranic_supplication',
  'prophetic_supplication',
  'narrated_practice',
  'islamic_etiquette',
  'permissible_expression',
];

const CLASS_TEXT_COLORS: Record<LessonEntry['classification'], string> = {
  quranic_supplication: 'text-emerald-700 dark:text-emerald-400',
  prophetic_supplication: 'text-teal-700 dark:text-teal-400',
  narrated_practice: 'text-sky-700 dark:text-sky-400',
  islamic_etiquette: 'text-amber-700 dark:text-amber-400',
  permissible_expression: 'text-slate-600 dark:text-slate-400',
};

const GROUP_ICON_MAP: Record<LearnTopicParentGroup['id'], React.FC<{ className?: string }>> = {
  worship_purity: Landmark,
  daily_etiquette: Sun,
  family_travel_mercy: Users,
};

export const LearnTab: React.FC = () => {
  const { language, accessibilityPrefs } = useApp();
  const ds = DUA_UI_STRINGS[language] || DUA_UI_STRINGS.en;
  const fmtNum = (n: number) => localizeDigits(n, language, accessibilityPrefs.localizedNumerals);

  const [query, setQuery] = useState('');
  const [selectedGroupId, setSelectedGroupId] = useState<LearnTopicParentGroup['id'] | null>(null);
  const [topic, setTopic] = useState<LessonEntry['topicGroup'] | 'all'>('all');
  const [classification, setClassification] = useState<LessonEntry['classification'] | 'all'>('all');
  const [filterOpen, setFilterOpen] = useState(false);

  const topics: Array<{ id: LessonEntry['topicGroup'] | 'all'; label: string }> = [
    { id: 'all', label: ds.allTopics },
    { id: 'greetings', label: ds.topicGreetings },
    { id: 'daily_manners', label: ds.topicDailyManners },
    { id: 'travel_movement', label: ds.topicTravel },
    { id: 'hygiene_home', label: ds.topicHygieneHome },
    { id: 'worship_quran', label: ds.topicWorshipQuran },
    { id: 'relationships', label: ds.topicRelationships },
    { id: 'hardship_mercy', label: ds.topicHardshipMercy },
  ];

  const groupLessonCounts = useMemo(() => {
    const out: Record<LearnTopicParentGroup['id'], number> = {
      worship_purity: 0,
      daily_etiquette: 0,
      family_travel_mercy: 0,
    };
    for (const g of LEARN_TOPIC_GROUPS) {
      const set = new Set(g.topicIds);
      out[g.id] = LEARN_LESSONS.filter((l) => set.has(l.topicGroup)).length;
    }
    return out;
  }, []);

  const availableClasses = useMemo(() => {
    const counts = new Map<LessonEntry['classification'], number>();
    for (const l of LEARN_LESSONS) {
      counts.set(l.classification, (counts.get(l.classification) || 0) + 1);
    }
    return CLASS_ORDER.filter((cls) => (counts.get(cls) || 0) > 0).map((cls) => ({
      id: cls,
      count: counts.get(cls) || 0,
    }));
  }, []);

  const isGlobalSearchActive = Boolean(query.trim()) || classification !== 'all';
  const activeDesktopGroup =
    LEARN_TOPIC_GROUPS.find((g) => g.id === (selectedGroupId ?? 'worship_purity')) ||
    LEARN_TOPIC_GROUPS[0];
  const activeMobileGroup = selectedGroupId
    ? LEARN_TOPIC_GROUPS.find((g) => g.id === selectedGroupId) || null
    : null;

  const filteredGlobal = useMemo(
    () => searchLessons(LEARN_LESSONS, query, topic, classification),
    [query, topic, classification]
  );

  const filterForGroup = (group: LearnTopicParentGroup) => {
    const groupTopicSet = new Set(group.topicIds);
    return filteredGlobal.filter((l) => groupTopicSet.has(l.topicGroup));
  };

  const showAdhanInGroup = (groupId: LearnTopicParentGroup['id']) => {
    if (classification !== 'all' && classification !== 'prophetic_supplication') return false;
    return groupId === 'worship_purity' && (topic === 'all' || topic === 'worship_quran');
  };

  const showAdhanGlobal = useMemo(() => {
    if (classification !== 'all' && classification !== 'prophetic_supplication') return false;
    const q = query.trim().toLowerCase();
    if (!q) return topic === 'all' || topic === 'worship_quran';
    return /adhan|azan|iqama|iqamah|takbir|আযান|আজান|ইকামাত|ইকামত|তাকবীর|তাকবির|अज़ान|इक़ामत|तकबीर|اذان|اقامت|تکبیر|أذان|إقامة/.test(q);
  }, [query, topic, classification]);

  const handleSelectGroup = (gid: LearnTopicParentGroup['id'] | null) => {
    setSelectedGroupId(gid);
    setTopic('all');
  };

  const renderLessonList = (items: LessonEntry[]) => (
    <div className="space-y-3">
      {items.map((lesson) => (
        <article
          key={lesson.id}
          className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0f1715] border border-[#e6e1d6] dark:border-[#1d2b27] space-y-3"
        >
          <div className="space-y-1">
            <div className={`text-xs font-medium ${CLASS_TEXT_COLORS[lesson.classification]}`}>
              {getLessonClassificationLabel(lesson.classification, language)}
            </div>
            <h3 className="text-base font-bold text-[#131b19] dark:text-[#eef2f0] leading-snug">
              {lesson.title[language] || lesson.title.en}
            </h3>
          </div>

          <p className="text-xs text-[#57635f] dark:text-[#9aa8a3]">
            <strong className="text-[#35423e] dark:text-[#c7d3cf]">{ds.situationLabel}:</strong>{' '}
            {lesson.situation[language] || lesson.situation.en}
          </p>

          {lesson.whatToSayArabic && (
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 space-y-1.5">
              <div className="text-xs font-medium text-[#57635f] dark:text-[#9aa8a3]">
                {ds.whatToSayLabel}
              </div>
              <p
                dir="rtl"
                lang="ar"
                className="text-lg font-amiri text-[#131b19] dark:text-[#eef2f0] leading-relaxed text-end"
              >
                {lesson.whatToSayArabic}
              </p>
              {language !== 'ar' &&
                (lesson.whatToSayTransliterationByLang?.[language] || lesson.whatToSayTransliteration) && (
                  <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    {lesson.whatToSayTransliterationByLang?.[language] || lesson.whatToSayTransliteration}
                  </p>
                )}
              {lesson.responseArabic && (
                <div className="pt-2 mt-2 border-t border-slate-200/70 dark:border-slate-700/70 space-y-1">
                  <div className="text-xs font-medium text-[#57635f] dark:text-[#9aa8a3]">
                    {ds.howToReplyLabel}
                  </div>
                  <p
                    dir="rtl"
                    lang="ar"
                    className="text-base font-amiri text-[#131b19] dark:text-[#eef2f0] text-end"
                  >
                    {lesson.responseArabic}
                  </p>
                  {language !== 'ar' &&
                    (lesson.responseTransliterationByLang?.[language] || lesson.responseTransliteration) && (
                      <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                        {lesson.responseTransliterationByLang?.[language] || lesson.responseTransliteration}
                      </p>
                    )}
                </div>
              )}
            </div>
          )}

          <p className="text-xs sm:text-[13px] text-[#35423e] dark:text-[#c7d3cf] leading-relaxed">
            {lesson.guidance[language] || lesson.guidance.en}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#ece7dc] dark:border-[#1d2b27] text-xs text-[#57635f] dark:text-[#9aa8a3]">
            <span>
              {ds.sourceLabel}: {lesson.sourceReference}
            </span>
            {lesson.sourceUrl && (
              <a
                href={lesson.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold hover:underline"
              >
                <span>{ds.openSourceLink}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </article>
      ))}
    </div>
  );

  const renderTopicChips = (group: LearnTopicParentGroup) => (
    <div className="flex flex-wrap items-center gap-1.5">
      <button
        type="button"
        aria-pressed={topic === 'all'}
        onClick={() => setTopic('all')}
        className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
          topic === 'all'
            ? 'bg-emerald-800 text-white border-emerald-800'
            : 'bg-white dark:bg-[#0f1715] border-[#e6e1d6] dark:border-[#1d2b27] text-[#35423e] dark:text-[#c7d3cf] hover:border-emerald-500/60'
        }`}
      >
        {ds.allTopics} ({fmtNum(groupLessonCounts[group.id])})
      </button>
      {group.topicIds.map((tpId) => {
        const meta = topics.find((item) => item.id === tpId);
        if (!meta) return null;
        const active = topic === tpId;
        return (
          <button
            key={tpId}
            type="button"
            aria-pressed={active}
            onClick={() => setTopic(active ? 'all' : tpId)}
            className={`min-h-[38px] px-3 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
              active
                ? 'bg-emerald-800 text-white border-emerald-800'
                : 'bg-white dark:bg-[#0f1715] border-[#e6e1d6] dark:border-[#1d2b27] text-[#35423e] dark:text-[#c7d3cf] hover:border-emerald-500/60'
            }`}
          >
            {meta.label}
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="space-y-3">
      {/* Row 1: Search + Compact Filter Toggle (hides technical type chips until tapped) */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={ds.searchPlaceholder}
            className="w-full min-h-[40px] ps-9 pe-9 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute end-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              aria-label={ds.clearSearch}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setFilterOpen((v) => !v)}
          aria-expanded={filterOpen || classification !== 'all'}
          aria-label={ds.filtersLabel}
          className={`min-h-[40px] px-3 inline-flex items-center gap-1.5 rounded-xl border text-xs font-semibold shrink-0 cursor-pointer transition-colors whitespace-nowrap ${
            filterOpen || classification !== 'all'
              ? 'bg-emerald-800 text-white border-emerald-700'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{ds.filtersLabel}</span>
        </button>
      </div>

      {/* Expandable Classification Filter (only shown when tapped or active) */}
      {(filterOpen || classification !== 'all') && (
        <div className="flex flex-wrap items-center gap-1.5 p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setClassification('all')}
            className={`min-h-[34px] px-3 rounded-lg text-xs font-medium whitespace-nowrap border transition-colors cursor-pointer ${
              classification === 'all'
                ? 'bg-emerald-800 text-white border-emerald-700'
                : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
            }`}
          >
            {ds.allClasses} ({fmtNum(LEARN_LESSONS.length)})
          </button>
          {availableClasses.map(({ id, count }) => {
            const active = classification === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setClassification(active ? 'all' : id)}
                className={`min-h-[34px] px-3 rounded-lg text-xs font-medium whitespace-nowrap border transition-colors cursor-pointer ${
                  active
                    ? 'bg-emerald-800 text-white border-emerald-700'
                    : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                {getLessonClassificationLabel(id, language)} ({fmtNum(count)})
              </button>
            );
          })}
        </div>
      )}

      {/* Global Search / Classification Results (searches across all 16 lessons) */}
      {isGlobalSearchActive ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2 px-0.5 text-xs text-[#57635f] dark:text-[#9aa8a3]">
            <span className="tabular-nums font-medium">
              {fmtNum(filteredGlobal.length)} {ds.itemsCount}
            </span>
          </div>
          {showAdhanGlobal && <AdhanIqamahCard />}
          {filteredGlobal.length === 0 ? (
            !showAdhanGlobal && (
              <div className="p-8 text-center rounded-2xl bg-white dark:bg-[#0f1715] border border-[#e6e1d6] dark:border-[#1d2b27] text-xs text-[#57635f] dark:text-[#9aa8a3]">
                {ds.noSearchResults}
              </div>
            )
          ) : (
            renderLessonList(filteredGlobal)
          )}
        </div>
      ) : (
        <>
          {/* ===== MOBILE & TABLET (< lg): Calm 3 Parent Cards -> Drill-In ===== */}
          <div className="lg:hidden space-y-3">
            {!activeMobileGroup ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {LEARN_TOPIC_GROUPS.map((group) => {
                  const Icon = GROUP_ICON_MAP[group.id] || Landmark;
                  const count = groupLessonCounts[group.id];
                  const hasAdhan = group.id === 'worship_purity';
                  return (
                    <button
                      key={group.id}
                      type="button"
                      onClick={() => handleSelectGroup(group.id)}
                      className="w-full p-4 min-h-[78px] rounded-2xl bg-white dark:bg-[#0f1715] border border-[#e6e1d6] dark:border-[#1d2b27] hover:border-emerald-500/70 transition-colors cursor-pointer text-start flex items-center justify-between gap-3 tap-press"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0">
                          <Icon className="w-5 h-5" />
                        </span>
                        <div className="min-w-0">
                          <h2 className="text-sm font-bold text-[#131b19] dark:text-[#eef2f0] leading-snug">
                            {group.title[language] || group.title.en}
                          </h2>
                          <div className="flex flex-wrap items-center gap-2 mt-0.5 text-[11px] text-[#57635f] dark:text-[#9aa8a3]">
                            <span className="tabular-nums">
                              {fmtNum(count)} {ds.itemsCount}
                            </span>
                            {hasAdhan && (
                              <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                                <Volume2 className="w-3 h-3" />
                                <span>Adhan &amp; Iqamah</span>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#57635f] shrink-0 rtl:rotate-180" />
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-3 animate-soft-fade">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleSelectGroup(null)}
                    className="min-h-[42px] px-3 rounded-xl bg-white dark:bg-[#0f1715] border border-[#e6e1d6] dark:border-[#1d2b27] text-xs font-semibold text-[#131b19] dark:text-[#eef2f0] inline-flex items-center gap-1.5 cursor-pointer tap-press"
                  >
                    <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
                    <span>{ds.allTopics}</span>
                  </button>
                  <span className="text-[11px] font-medium text-[#57635f] dark:text-[#9aa8a3] tabular-nums">
                    {fmtNum(filterForGroup(activeMobileGroup).length)} {ds.itemsCount}
                  </span>
                </div>

                <h2 className="text-base font-bold text-[#131b19] dark:text-[#eef2f0] px-0.5">
                  {activeMobileGroup.title[language] || activeMobileGroup.title.en}
                </h2>

                {renderTopicChips(activeMobileGroup)}
                {showAdhanInGroup(activeMobileGroup.id) && <AdhanIqamahCard />}
                {renderLessonList(filterForGroup(activeMobileGroup))}
              </div>
            )}
          </div>

          {/* ===== DESKTOP (lg+): Persistent 3-Group Left Rail + Right Content Pane ===== */}
          <div className="hidden lg:grid lg:grid-cols-[260px_1fr] lg:gap-5 lg:items-start">
            <aside className="sticky top-28 p-2 rounded-2xl bg-white dark:bg-[#0f1715] border border-[#e6e1d6] dark:border-[#1d2b27] space-y-1">
              {LEARN_TOPIC_GROUPS.map((group) => {
                const Icon = GROUP_ICON_MAP[group.id] || Landmark;
                const active = activeDesktopGroup.id === group.id;
                return (
                  <button
                    key={group.id}
                    type="button"
                    aria-current={active ? 'true' : undefined}
                    onClick={() => handleSelectGroup(group.id)}
                    className={`w-full min-h-[48px] px-3 py-2 rounded-xl flex items-center justify-between gap-2 text-start text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-emerald-800 text-white shadow-xs'
                        : 'text-[#35423e] dark:text-[#c7d3cf] hover:bg-[#f4f0e8] dark:hover:bg-[#13201d]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="leading-snug">{group.title[language] || group.title.en}</span>
                    </span>
                    <span className={`text-[11px] tabular-nums shrink-0 ${active ? 'text-emerald-100' : 'text-[#57635f] dark:text-[#9aa8a3]'}`}>
                      {fmtNum(groupLessonCounts[group.id])}
                    </span>
                  </button>
                );
              })}
            </aside>

            <section className="space-y-3 min-w-0">
              <div className="flex items-baseline justify-between gap-2 px-0.5">
                <h2 className="text-base font-bold text-[#131b19] dark:text-[#eef2f0]">
                  {activeDesktopGroup.title[language] || activeDesktopGroup.title.en}
                </h2>
                <span className="text-xs font-medium text-[#57635f] dark:text-[#9aa8a3] tabular-nums">
                  {fmtNum(filterForGroup(activeDesktopGroup).length)} {ds.itemsCount}
                </span>
              </div>
              {renderTopicChips(activeDesktopGroup)}
              {showAdhanInGroup(activeDesktopGroup.id) && <AdhanIqamahCard />}
              {renderLessonList(filterForGroup(activeDesktopGroup))}
            </section>
          </div>
        </>
      )}
    </div>
  );
};
