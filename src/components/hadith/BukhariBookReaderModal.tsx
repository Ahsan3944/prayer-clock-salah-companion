import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, ChevronLeft, ChevronRight, ExternalLink, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BukhariBookSummary, BukhariHadithItem } from '../../types';
import { fetchAndCacheBukhariBook } from '../../services/bukhari-service';
import { resolveHadithCollectionUrl } from '../../services/content/hadith-references';
import { UI_LABELS } from '../../services/content/display-labels';
import { ContentActionMenu } from '../common/ContentActionMenu';

interface BukhariBookReaderModalProps {
  book: BukhariBookSummary | null;
  initialHadithNumber?: number;
  onClose: () => void;
}

export const BukhariBookReaderModal: React.FC<BukhariBookReaderModalProps> = ({
  book,
  initialHadithNumber,
  onClose,
}) => {
  const { language, t, ex, bookmarks, handleToggleBookmark, recordReadingHistory, notify, openReportModal } = useApp();
  const [hadiths, setHadiths] = useState<BukhariHadithItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const PAGE_SIZE = 15;

  useEffect(() => {
    if (!book) return;

    let isMounted = true;
    setIsLoading(true);

    fetchAndCacheBukhariBook(book.bookNumber, language)
      .then((items) => {
        if (!isMounted) return;
        setHadiths(items);
        setIsLoading(false);

        if (initialHadithNumber) {
          const index = items.findIndex((h) => h.hadithNumber === initialHadithNumber);
          if (index !== -1) {
            setPage(Math.floor(index / PAGE_SIZE) + 1);
          }
        } else {
          setPage(1);
        }

        const localizedTitle =
          (language === 'bn' && book.titleBn) ||
          (language === 'ur' && book.titleUr) ||
          (language === 'hi' && book.titleHi) ||
          (language === 'ar' && book.titleAr) ||
          book.titleEn;

        const labels = UI_LABELS[language] || UI_LABELS.en;
        recordReadingHistory({
          id: `bukhari:${book.bookNumber}`,
          kind: 'bukhari',
          title: `${t.sahihBukhariCollectionName} — ${localizedTitle}`,
          subtitle: `${labels.bookLabel} ${book.bookNumber} · #${book.startHadithNumber}–${book.endHadithNumber}`,
          route: 'hadith',
          bookNumber: book.bookNumber,
          updatedAt: Date.now(),
        });
      })
      .catch((err) => {
        console.warn('Failed to load Bukhari book', err);
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [book, language, initialHadithNumber]);

  if (!book) return null;

  const totalPages = Math.ceil(hadiths.length / PAGE_SIZE);
  const paginatedHadiths = hadiths.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const bookTitleLocalized =
    (language === 'bn' && book.titleBn) ||
    (language === 'ur' && book.titleUr) ||
    (language === 'hi' && book.titleHi) ||
    (language === 'ar' && book.titleAr) ||
    book.titleEn;

  const arabicLabel = language === 'ar' ? t.originalArabic : `العربية — ${t.originalArabic}`;
  const englishLabel = t.englishTranslation;
  const bengaliLabel = t.bengaliTranslation;
  const hindiLabel = t.hindiTranslation;
  const urduLabel = t.urduTranslation;

  const scrollTop = () => {
    if (scrollAreaRef.current) scrollAreaRef.current.scrollTop = 0;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-2 sm:p-4"
    >
      <div className="w-full max-w-3xl h-[94vh] rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0 bg-slate-50/80 dark:bg-slate-800/50">
          <div className="flex-1 min-w-0 pe-3">
            <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 mb-1 text-xs text-slate-600 dark:text-slate-400">
              <span className="font-bold text-emerald-700 dark:text-emerald-400">
                {t.sahihBukhariCollectionName}
              </span>
              <span>·</span>
              <span>Book {book.bookNumber} / 97</span>
              <span>·</span>
              <span className="font-mono">
                #{book.startHadithNumber}–{book.endHadithNumber} ({book.totalHadiths})
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate">
              {bookTitleLocalized}{' '}
              <span className="font-serif font-amiri font-normal text-emerald-700 dark:text-emerald-400 text-sm sm:text-base ms-1">
                ({book.titleAr})
              </span>
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-800 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
            title={t.close}
            aria-label={t.close}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div ref={scrollAreaRef} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-72 gap-3 text-slate-400">
              <div className="w-9 h-9 rounded-full border-2 border-emerald-600 border-t-transparent animate-spin" />
              <span className="text-xs font-medium">{ex.loading}</span>
            </div>
          ) : hadiths.length === 0 ? (
            <div className="p-12 text-center text-slate-500 dark:text-slate-400 space-y-3">
              <AlertCircle className="w-8 h-8 text-amber-500 mx-auto" />
              <p className="text-sm font-semibold">{t.noHadithFound}</p>
              <p className="text-xs max-w-sm mx-auto text-slate-400">{ex.errOfflineMsg}</p>
            </div>
          ) : (
            paginatedHadiths.map((h) => {
              const bookmarkId = `bukhari_${h.hadithNumber}`;
              const isBookmarked = bookmarks.includes(bookmarkId);
              const directSourceUrl = resolveHadithCollectionUrl('bukhari', h.hadithNumber);
              const inBookHadithNum =
                h.inBookReference?.hadith || h.hadithNumber - book.startHadithNumber + 1;
              const selectedTranslation =
                (language === 'bn' && h.bengaliText) ||
                (language === 'ur' && h.urduText) ||
                (language === 'hi' && h.hindiText) ||
                h.englishText;
              const refText = `Sahih al-Bukhari ${h.hadithNumber} (Book ${book.bookNumber}, Hadith ${inBookHadithNum})`;

              return (
                <article
                  key={h.hadithNumber}
                  id={`hadith-${h.hadithNumber}`}
                  className="p-5 sm:p-6 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 space-y-4"
                >
                  <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-200/70 dark:border-slate-800">
                    <div>
                      <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 mb-1 text-xs text-slate-600 dark:text-slate-400">
                        <span className="font-bold text-emerald-700 dark:text-emerald-400 font-mono">
                          #{h.hadithNumber}
                        </span>
                        <span>·</span>
                        <span className="font-semibold text-emerald-800 dark:text-emerald-300">Sahih</span>
                        <span>·</span>
                        <span className="font-mono text-[11px]">
                          {t.inBookRef}: Book {book.bookNumber}, #{inBookHadithNum}
                        </span>
                      </div>
                      <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {t.sahihBukhariCollectionName} · {bookTitleLocalized}
                      </div>
                    </div>

                    <ContentActionMenu
                      language={language}
                      title={`Sahih al-Bukhari #${h.hadithNumber}`}
                      arabicText={h.arabicText}
                      translationText={language !== 'ar' ? selectedTranslation : undefined}
                      referenceText={refText}
                      sourceUrl={directSourceUrl}
                      isBookmarked={isBookmarked}
                      onToggleBookmark={() => handleToggleBookmark(bookmarkId, 'hadith')}
                      onReport={() =>
                        openReportModal({
                          category: 'hadith_content',
                          subject: `Sahih al-Bukhari #${h.hadithNumber}`,
                          contentRef: refText,
                          provider: 'fawazahmed0/hadith-api',
                        })
                      }
                      onNotify={notify}
                    />
                  </div>

                  {/* Original Arabic */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      <span>{arabicLabel}</span>
                      {h.arabicNumber && (
                        <span className="text-[10px] font-normal opacity-80">#{h.arabicNumber}</span>
                      )}
                    </div>
                    {h.arabicText ? (
                      <p
                        dir="rtl"
                        className="text-lg sm:text-xl md:text-2xl font-serif text-slate-900 dark:text-slate-50 leading-loose font-amiri text-right bg-emerald-50/40 dark:bg-emerald-950/20 p-4 sm:p-5 rounded-2xl border border-emerald-100/70 dark:border-emerald-900/40 select-text"
                      >
                        {h.arabicText}
                      </p>
                    ) : (
                      <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800/60 text-xs text-slate-500">
                        {t.translationNotAvailable}
                      </div>
                    )}
                  </div>

                  {/* English Translation */}
                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                      <span>{englishLabel}</span>
                      <span className="text-[10px] text-slate-400 font-normal">
                        Dr. M. Muhsin Khan (Darussalam)
                      </span>
                    </div>
                    {h.englishText ? (
                      <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed bg-white dark:bg-slate-900/60 p-3.5 sm:p-4 rounded-xl border border-slate-200/70 dark:border-slate-800 select-text">
                        {h.englishText}
                      </p>
                    ) : (
                      <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800/60 text-xs text-slate-500">
                        {t.translationNotAvailable}
                      </div>
                    )}
                  </div>

                  {/* Selected Language */}
                  {language === 'bn' && (
                    <div className="space-y-1.5 pt-1">
                      <div className="flex items-center justify-between text-[11px] font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider">
                        <span>{bengaliLabel}</span>
                        {h.bengaliText && (
                          <span className="text-[10px] text-slate-400 font-normal">
                            ইসলামিক ফাউন্ডেশন বাংলাদেশ ও আধুনিক প্রকাশনী
                          </span>
                        )}
                      </div>
                      {h.bengaliText ? (
                        <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed bg-emerald-50/20 dark:bg-emerald-950/10 p-3.5 sm:p-4 rounded-xl border border-emerald-200/60 dark:border-emerald-800/40 select-text">
                          {h.bengaliText}
                        </p>
                      ) : (
                        <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-900/40 text-xs text-amber-800 dark:text-amber-300 flex items-center gap-2">
                          <AlertCircle className="w-4 h-4 shrink-0" />
                          <span>{t.translationNotAvailable}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {language === 'ur' && (
                    <div className="space-y-1.5 pt-1">
                      <div className="flex items-center justify-between text-[11px] font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider">
                        <span>{urduLabel}</span>
                        {h.urduText && (
                          <span className="text-[10px] text-slate-400 font-normal">
                            مولانا محمد داؤد راز (مکتبہ دارالسلام)
                          </span>
                        )}
                      </div>
                      {h.urduText ? (
                        <p
                          dir="rtl"
                          className="text-sm sm:text-base text-slate-800 dark:text-slate-200 leading-loose font-serif text-right bg-emerald-50/20 dark:bg-emerald-950/10 p-3.5 sm:p-4 rounded-xl border border-emerald-200/60 dark:border-emerald-800/40 select-text"
                        >
                          {h.urduText}
                        </p>
                      ) : (
                        <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-900/40 text-xs text-amber-800 dark:text-amber-300 flex items-center gap-2">
                          <AlertCircle className="w-4 h-4 shrink-0" />
                          <span>{t.translationNotAvailable}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {language === 'hi' && (
                    <div className="space-y-1.5 pt-1">
                      <div className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider">
                        {hindiLabel}
                      </div>
                      {h.hindiText ? (
                        <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed bg-emerald-50/20 dark:bg-emerald-950/10 p-3.5 sm:p-4 rounded-xl border border-emerald-200/60 dark:border-emerald-800/40 select-text">
                          {h.hindiText}
                        </p>
                      ) : (
                        <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-900/40 text-xs text-amber-800 dark:text-amber-300 flex items-center gap-2">
                          <AlertCircle className="w-4 h-4 shrink-0" />
                          <span>{t.translationNotAvailable}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Footer — removed hardcoded Vol. 1 */}
                  <div className="pt-3 border-t border-slate-200/60 dark:border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                    <div>
                      <span className="font-semibold text-slate-600 dark:text-slate-300">
                        {t.collectionLabel}:
                      </span>{' '}
                      {t.sahihBukhariCollectionName} · Book {book.bookNumber}, #{inBookHadithNum} · Hadith #{h.hadithNumber}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-emerald-700 dark:text-emerald-400 font-semibold">Sahih</span>
                      {directSourceUrl && (
                        <a
                          href={directSourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
                        >
                          <span>{t.viewOriginalSource}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>

        {!isLoading && totalPages > 1 && (
          <div className="p-3 sm:p-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0 bg-slate-50/80 dark:bg-slate-800/50">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => {
                setPage((p) => Math.max(1, p - 1));
                scrollTop();
              }}
              className="flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 disabled:opacity-30 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
              <span>{ex.previous}</span>
            </button>

            <span className="text-xs text-slate-600 dark:text-slate-400 font-mono">
              {page} / {totalPages} ({hadiths.length})
            </span>

            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => {
                setPage((p) => Math.min(totalPages, p + 1));
                scrollTop();
              }}
              className="flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 disabled:opacity-30 cursor-pointer"
            >
              <span>{ex.next}</span>
              <ChevronRight className="w-4 h-4 rtl:rotate-180" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
