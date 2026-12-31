import React, { useEffect, useState } from 'react';
import { ArrowLeft, BookOpen, ExternalLink, ChevronLeft, ChevronRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  fetchHadeethEncCategories,
  fetchHadeethEncList,
  fetchHadeethEncOne,
} from '../../services/providers/hadeethenc-adapter';
import { resolveHadeethEncUrl } from '../../services/content/hadith-references';
import { resolveHadeethEncCorrectionPresentation } from '../../services/content/provider-corrections';
import { isTtsSupported } from '../../services/providers/quran-audio-adapter';
import { UI_LABELS } from '../../services/content/display-labels';
import { audioPlayer } from '../../services/audio/audio-player';
import { HadeethEncCategory, HadeethEncDetail, HadeethEncListItem, WordMeaningEntry } from '../../types';
import { ErrorState } from '../common/ErrorState';
import {
  DeferredReveal,
  HadeethEncCategoriesSkeleton,
  HadeethEncListSkeleton,
} from '../common/Skeletons';
import { ApiClientError } from '../../services/api/api-client';
import { ContentActionMenu } from '../common/ContentActionMenu';
import { WordMeaningSheet } from '../translation/WordMeaningSheet';
import { APP_CONFIG } from '../../config/app-config';

export const HadeethEncPanel: React.FC = () => {
  const {
    language,
    ex,
    bookmarks,
    handleToggleBookmark,
    recordReadingHistory,
    notify,
    openReportModal,
  } = useApp();

  const [categories, setCategories] = useState<HadeethEncCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<HadeethEncCategory | null>(null);
  const [items, setItems] = useState<HadeethEncListItem[]>([]);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [detail, setDetail] = useState<HadeethEncDetail | null>(null);
  const [detailAr, setDetailAr] = useState<HadeethEncDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorKind, setErrorKind] = useState<'OFFLINE' | 'TIMEOUT' | 'RATE_LIMITED' | 'SERVER_ERROR' | 'QUARANTINED' | null>(null);
  const [activeWord, setActiveWord] = useState<WordMeaningEntry | null>(null);

  useEffect(() => {
    const ctrl = new AbortController();
    setLoading(true);
    setErrorKind(null);
    fetchHadeethEncCategories(language, ctrl.signal)
      .then((cats) => {
        if (!ctrl.signal.aborted) {
          setCategories(cats);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (ctrl.signal.aborted) return;
        setLoading(false);
        setErrorKind(err instanceof ApiClientError && err.code === 'OFFLINE' ? 'OFFLINE' : 'SERVER_ERROR');
      });
    return () => ctrl.abort();
  }, [language]);

  const loadCategoryList = (cat: HadeethEncCategory, targetPage = 1) => {
    setSelectedCategory(cat);
    setDetail(null);
    setPage(targetPage);
    setLoading(true);
    setErrorKind(null);

    fetchHadeethEncList({ language, categoryId: cat.id, page: targetPage, perPage: 20 })
      .then((res) => {
        setItems(res.items);
        setLastPage(res.lastPage);
        setLoading(false);
      })
      .catch((err) => {
        setLoading(false);
        setErrorKind(err instanceof ApiClientError && err.code === 'OFFLINE' ? 'OFFLINE' : 'SERVER_ERROR');
      });
  };

  const openItem = (id: string) => {
    setLoading(true);
    setErrorKind(null);

    Promise.all([
      fetchHadeethEncOne(id, language),
      language === 'ar' ? Promise.resolve(null) : fetchHadeethEncOne(id, 'ar').catch(() => null),
    ])
      .then(([main, ar]) => {
        setDetail(main);
        setDetailAr(ar);
        setLoading(false);
        const labels = UI_LABELS[language] || UI_LABELS.en;
        recordReadingHistory({
          id: `hadeethenc:${main.id}`,
          kind: 'hadeethenc',
          title: main.title.slice(0, 60),
          subtitle: `${ex.hadeethEncAttribution} · ${labels.recordNumberLabel} ${main.id}`,
          route: 'hadith',
          providerRecordId: main.id,
          updatedAt: Date.now(),
        });
      })
      .catch((err) => {
        setLoading(false);
        if (err instanceof Error && err.message === 'QUARANTINED') {
          setErrorKind('QUARANTINED');
        } else {
          setErrorKind(err instanceof ApiClientError && err.code === 'OFFLINE' ? 'OFFLINE' : 'SERVER_ERROR');
        }
      });
  };

  if (detail) {
    const bookmarkId = `hadeethenc_${detail.id}`;
    const isBookmarked = bookmarks.includes(bookmarkId);
    const providerUrl = resolveHadeethEncUrl(detail.id, language);
    const correction = resolveHadeethEncCorrectionPresentation(detail, detailAr);
    const arabicText = detail.arabicHadeeth || detailAr?.hadeeth || (language === 'ar' ? detail.hadeeth : '');
    const wordMeanings = detail.wordsMeanings.length > 0 ? detail.wordsMeanings : detailAr?.wordsMeanings || [];
    const referenceText = [correction.displayAttribution, correction.displayGrade, `HadeethEnc ID ${detail.id}`].filter(Boolean).join(' · ');

    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => setDetail(null)}
          className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
          <span>{selectedCategory?.title || ex.categories}</span>
        </button>

        <article className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5">
          <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="space-y-1 min-w-0">
              <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold">
                {ex.hadeethEncAttribution} · {ex.providerRecordIdLabel} #{detail.id}
              </div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
                {detail.title}
              </h2>
            </div>

            <ContentActionMenu
              language={language}
              title={detail.title}
              arabicText={arabicText}
              translationText={language !== 'ar' ? detail.hadeeth : undefined}
              referenceText={referenceText}
              sourceUrl={providerUrl}
              isBookmarked={isBookmarked}
              onToggleBookmark={() => handleToggleBookmark(bookmarkId, 'hadeethenc')}
              onListen={
                isTtsSupported() && !correction.excludeFromAutoQueues && language !== 'ar'
                  ? () =>
                      audioPlayer.playTrack(
                        {
                          id: `he_tts_${detail.id}_${language}`,
                          kind: 'tts_reading',
                          title: detail.title.slice(0, 60),
                          subtitle: `${ex.hadeethEncAttribution} #${detail.id} · ${(UI_LABELS[language] || UI_LABELS.en).readAloud}`,
                          url: detail.hadeeth,
                          language,
                          sourceLabel: (UI_LABELS[language] || UI_LABELS.en).syntheticTtsLabel,
                          provider: 'tts',
                          hadithId: detail.id,
                          phase: 'tts',
                        },
                        (UI_LABELS[language] || UI_LABELS.en).syntheticTtsNotice
                      )
                  : undefined
              }
              listenLabel={ex.deviceTtsNotice}
              onReport={() =>
                openReportModal({
                  category: 'hadith_content',
                  subject: `HadeethEnc #${detail.id}`,
                  contentRef: `hadeethenc:${detail.id} (${language})`,
                  provider: 'HadeethEnc.com',
                })
              }
              onNotify={notify}
            />
          </div>

          {arabicText && (
            <div className="p-4 rounded-xl bg-emerald-50/40 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40">
              <p dir="rtl" className="font-amiri text-xl leading-[2.1] text-right text-slate-900 dark:text-slate-100 select-text">
                {arabicText}
              </p>
            </div>
          )}

          {language !== 'ar' && (
            <p className="text-sm sm:text-base text-slate-800 dark:text-slate-200 leading-relaxed select-text">
              {detail.hadeeth}
            </p>
          )}

          {/* Provider-Confirmed Grading Correction Disclosure (IDs 65065 / 10877) */}
          {correction.hasActiveCorrection && (
            <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-300 dark:border-amber-800 text-xs text-amber-950 dark:text-amber-200 space-y-2">
              <div className="font-bold">{correction.disclosureTitle}</div>
              <p className="leading-relaxed">{correction.disclosureNote}</p>
              {correction.narrationParts && (
                <ul className="space-y-1 pt-1 border-t border-amber-200 dark:border-amber-800/60">
                  {correction.narrationParts.map((part) => (
                    <li key={part.narratorLabel} className="flex flex-wrap gap-x-2">
                      <strong>{part.narratorLabel} ({part.narratorLabelAr}):</strong>
                      <span>{part.grade} ({part.gradeAr}) — {part.sources}</span>
                    </li>
                  ))}
                </ul>
              )}
              {correction.originalProviderGrade && (
                <div className="text-[11px] text-amber-800 dark:text-amber-300 pt-1">
                  Original upstream grade ({language}): <code>{correction.originalProviderGrade}</code>
                  {correction.officialReferenceUrl && (
                    <>
                      {' · '}
                      <a
                        href={correction.officialReferenceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline font-semibold"
                      >
                        Authoritative Arabic record
                      </a>
                    </>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Metadata line */}
          <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
            {correction.displayAttribution && (
              <span><strong>{ex.originalSourceRef}:</strong> {correction.displayAttribution}</span>
            )}
            {correction.displayGrade && (
              <span>· <strong>Grade:</strong> {correction.displayGrade}</span>
            )}
          </div>

          {/* Interactive Word Meanings */}
          {wordMeanings.length > 0 ? (
            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {ex.wordMeanings}
              </h3>
              <div className="flex flex-wrap gap-2">
                {wordMeanings.map((wm, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveWord(wm)}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer"
                  >
                    {wm.word}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-[11px] text-slate-500 dark:text-slate-400">{ex.wordMeaningUnavailable}</p>
          )}

          {detail.explanation && (
            <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {ex.explanation}
              </h3>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line select-text">
                {detail.explanation}
              </p>
            </div>
          )}

          {detail.hints.length > 0 && (
            <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {ex.benefits}
              </h3>
              <ul className="list-disc list-inside space-y-1 text-sm text-slate-700 dark:text-slate-300">
                {detail.hints.map((hint, idx) => (
                  <li key={idx}>{hint}</li>
                ))}
              </ul>
            </div>
          )}

          {detailAr?.reference && (
            <div className="text-[11px] text-slate-500 dark:text-slate-400 whitespace-pre-line pt-2 border-t border-slate-100 dark:border-slate-800">
              <strong className="text-slate-700 dark:text-slate-300">{ex.originalSourceRef}:</strong>{' '}
              {detailAr.reference}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <a
              href={providerUrl || APP_CONFIG.officialLinks.hadeethEnc}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
            >
              <span>HadeethEnc.com</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </article>

        <WordMeaningSheet
          entry={activeWord}
          sourceRef={`HadeethEnc #${detail.id}`}
          onClose={() => setActiveWord(null)}
        />
      </div>
    );
  }

  if (errorKind) {
    return (
      <ErrorState
        kind={errorKind}
        language={language}
        onRetry={() => {
          if (selectedCategory) loadCategoryList(selectedCategory, page);
          else {
            setErrorKind(null);
            fetchHadeethEncCategories(language).then(setCategories).catch(() => setErrorKind('SERVER_ERROR'));
          }
        }}
      />
    );
  }

  if (selectedCategory) {
    return (
      <div className="space-y-3">
        <button
          type="button"
          onClick={() => setSelectedCategory(null)}
          className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
          <span>{ex.categories}</span>
        </button>

        <h2 className="text-base font-bold text-slate-900 dark:text-white">{selectedCategory.title}</h2>

        {loading ? (
          <DeferredReveal delayMs={100}>
            <HadeethEncListSkeleton />
          </DeferredReveal>
        ) : (
          <div className="space-y-2 animate-data-reveal">
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => openItem(item.id)}
                className="w-full p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-400 transition-colors text-start cursor-pointer"
              >
                <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mb-1">
                  HadeethEnc #{item.id}
                </div>
                <div className="text-sm font-medium text-slate-900 dark:text-slate-100 leading-snug">
                  {item.title}
                </div>
              </button>
            ))}

            {lastPage > 1 && (
              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => loadCategoryList(selectedCategory, page - 1)}
                  className="inline-flex items-center gap-1 px-3 py-2 min-h-[44px] rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
                  <span>{ex.previous}</span>
                </button>
                <span className="text-xs font-mono text-slate-500">
                  {page} / {lastPage}
                </span>
                <button
                  type="button"
                  disabled={page >= lastPage}
                  onClick={() => loadCategoryList(selectedCategory, page + 1)}
                  className="inline-flex items-center gap-1 px-3 py-2 min-h-[44px] rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold disabled:opacity-40 cursor-pointer"
                >
                  <span>{ex.next}</span>
                  <ChevronRight className="w-4 h-4 rtl:rotate-180" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <span>{ex.hadeethEncAttribution}</span>
        <a
          href={APP_CONFIG.officialLinks.hadeethEnc}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold hover:underline"
        >
          <span>HadeethEnc.com</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      {loading ? (
        <DeferredReveal delayMs={100}>
          <HadeethEncCategoriesSkeleton />
        </DeferredReveal>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 animate-data-reveal">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => loadCategoryList(cat, 1)}
              className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-400 transition-colors flex items-center justify-between gap-3 text-start cursor-pointer min-h-[60px]"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <BookOpen className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 line-clamp-2">
                  {cat.title}
                </span>
              </div>
              <span className="text-xs font-mono text-slate-500 shrink-0">{cat.hadeeths_count}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
