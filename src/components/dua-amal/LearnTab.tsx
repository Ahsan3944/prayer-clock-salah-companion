import React, { useMemo, useState } from 'react';
import { ExternalLink, Search, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { LEARN_LESSONS } from '../../data/learn-lessons';
import { LessonEntry } from '../../types';
import { searchLessons } from '../../services/content/dua-search';
import { DUA_UI_STRINGS, getLessonClassificationLabel } from '../../localization/dua-strings';

const BADGE_CLASSES: Record<LessonEntry['classification'], string> = {
  quranic_supplication: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
  prophetic_supplication: 'bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border-teal-200 dark:border-teal-800',
  narrated_practice: 'bg-sky-50 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300 border-sky-200 dark:border-sky-800',
  islamic_etiquette: 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  permissible_expression: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700',
};

export const LearnTab: React.FC = () => {
  const { language } = useApp();
  const ds = DUA_UI_STRINGS[language] || DUA_UI_STRINGS.en;

  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState<LessonEntry['topicGroup'] | 'all'>('all');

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

  const filtered = useMemo(() => searchLessons(LEARN_LESSONS, query, topic), [query, topic]);

  return (
    <div className="space-y-4">
      <p className="text-xs text-slate-500 dark:text-slate-400 px-0.5">{ds.learnSubtitle}</p>

      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={ds.searchPlaceholder}
          className="w-full min-h-[42px] ps-9 pe-9 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500"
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

      {/* Topic chips (horizontal scrollable row to avoid clutter) */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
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

      {/* Lessons */}
      {filtered.length === 0 ? (
        <div className="p-8 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
          {ds.noSearchResults}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((lesson) => (
            <article
              key={lesson.id}
              className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                  {lesson.title[language] || lesson.title.en}
                </h3>
                <span
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-lg border shrink-0 ${BADGE_CLASSES[lesson.classification]}`}
                >
                  {getLessonClassificationLabel(lesson.classification, language)}
                </span>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400">
                <strong className="text-slate-700 dark:text-slate-300">{ds.situationLabel}:</strong>{' '}
                {lesson.situation[language] || lesson.situation.en}
              </p>

              {lesson.whatToSayArabic && (
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800 space-y-1.5">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {ds.whatToSayLabel}
                  </div>
                  <p dir="rtl" lang="ar" className="text-lg font-amiri text-slate-900 dark:text-slate-100 leading-relaxed text-end">
                    {lesson.whatToSayArabic}
                  </p>
                  {lesson.whatToSayTransliteration && (
                    <p className="text-xs italic text-emerald-700 dark:text-emerald-400">
                      {lesson.whatToSayTransliteration}
                    </p>
                  )}
                  {lesson.responseArabic && (
                    <div className="pt-2 mt-2 border-t border-slate-200/70 dark:border-slate-700/70 space-y-1">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        {ds.howToReplyLabel}
                      </div>
                      <p dir="rtl" lang="ar" className="text-base font-amiri text-slate-900 dark:text-slate-100 text-end">
                        {lesson.responseArabic}
                      </p>
                      {lesson.responseTransliteration && (
                        <p className="text-xs italic text-emerald-700 dark:text-emerald-400">
                          {lesson.responseTransliteration}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              <p className="text-xs sm:text-[13px] text-slate-700 dark:text-slate-300 leading-relaxed">
                {lesson.guidance[language] || lesson.guidance.en}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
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
