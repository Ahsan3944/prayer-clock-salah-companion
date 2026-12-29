import React, { useMemo, useState } from 'react';
import { ExternalLink, Search, SlidersHorizontal, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { LEARN_LESSONS } from '../../data/learn-lessons';
import { LessonEntry } from '../../types';
import { searchLessons } from '../../services/content/dua-search';
import { DUA_UI_STRINGS, getLessonClassificationLabel } from '../../localization/dua-strings';
import { localizeDigits } from '../../services/prayer-service';
import { AdhanIqamahCard } from './AdhanIqamahCard';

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

export const LearnTab: React.FC = () => {
  const { language, accessibilityPrefs } = useApp();
  const ds = DUA_UI_STRINGS[language] || DUA_UI_STRINGS.en;
  const fmtNum = (n: number) => localizeDigits(n, language, accessibilityPrefs.localizedNumerals);

  const [query, setQuery] = useState('');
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

  const filtered = useMemo(
    () => searchLessons(LEARN_LESSONS, query, topic, classification),
    [query, topic, classification]
  );

  const showAdhanCard = useMemo(() => {
    if (classification !== 'all' && classification !== 'prophetic_supplication') return false;
    const q = query.trim().toLowerCase();
    if (!q) return topic === 'all' || topic === 'worship_quran';
    return /adhan|azan|iqama|iqamah|takbir|আযান|আজান|ইকামাত|ইকামত|তাকবীর|তাকবির|अज़ान|इक़ामत|तकबीर|اذان|اقامت|تکبیر|أذان|إقامة/.test(q);
  }, [query, topic, classification]);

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

      {/* Row 2: Single Clean Topic Strip */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
        {topics.map((tp) => {
          const active = topic === tp.id;
          return (
            <button
              key={tp.id}
              type="button"
              onClick={() => setTopic(tp.id)}
              className={`min-h-[36px] px-3 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-emerald-800 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-emerald-500/50'
              }`}
            >
              {tp.label}
            </button>
          );
        })}
      </div>

      {/* Interactive Adhan & Iqamah (Takbir) Audio + Line-by-Line Guide */}
      {showAdhanCard && <AdhanIqamahCard />}

      {/* Lessons */}
      {filtered.length === 0 ? (
        !showAdhanCard && (
          <div className="p-8 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
            {ds.noSearchResults}
          </div>
        )
      ) : (
        <div className="space-y-3">
          {filtered.map((lesson) => (
            <article
              key={lesson.id}
              className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3"
            >
              <div className="space-y-1">
                <div className={`text-xs font-medium ${CLASS_TEXT_COLORS[lesson.classification]}`}>
                  {getLessonClassificationLabel(lesson.classification, language)}
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                  {lesson.title[language] || lesson.title.en}
                </h3>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400">
                <strong className="text-slate-700 dark:text-slate-300">{ds.situationLabel}:</strong>{' '}
                {lesson.situation[language] || lesson.situation.en}
              </p>

              {lesson.whatToSayArabic && (
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 space-y-1.5">
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {ds.whatToSayLabel}
                  </div>
                  <p
                    dir="rtl"
                    lang="ar"
                    className="text-lg font-amiri text-slate-900 dark:text-slate-100 leading-relaxed text-end"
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
                      <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {ds.howToReplyLabel}
                      </div>
                      <p
                        dir="rtl"
                        lang="ar"
                        className="text-base font-amiri text-slate-900 dark:text-slate-100 text-end"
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

              <p className="text-xs sm:text-[13px] text-slate-700 dark:text-slate-300 leading-relaxed">
                {lesson.guidance[language] || lesson.guidance.en}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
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
      )}
    </div>
  );
};
