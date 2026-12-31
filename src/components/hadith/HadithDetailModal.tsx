import React from 'react';
import { ExternalLink, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { HadithRecord } from '../../types';
import {
  resolveMultipleHadithReferences,
  resolvePrimaryHadithReference,
} from '../../services/content/hadith-references';
import { ContentActionMenu } from '../common/ContentActionMenu';

interface HadithDetailModalProps {
  hadith: HadithRecord | null;
  onClose: () => void;
}

export const HadithDetailModal: React.FC<HadithDetailModalProps> = ({ hadith, onClose }) => {
  const { language, t, ex, bookmarks, handleToggleBookmark, notify, openReportModal } = useApp();

  if (!hadith) return null;

  const isBookmarked = bookmarks.includes(hadith.id);
  const collectionName = hadith.collectionName[language] || hadith.collectionName.en;
  const chapter = hadith.chapterTitle[language] || hadith.chapterTitle.en;

  const arabicText = hadith.arabicText;
  const englishText = hadith.translations.en;
  const selectedLangTranslation = hadith.translations[language];

  const primaryRef = resolvePrimaryHadithReference({
    collection: hadith.collection,
    hadithNumber: hadith.hadithNumber,
    reference: hadith.reference,
  });
  const allRefs = resolveMultipleHadithReferences(hadith.reference);

  const shareTranslation =
    language === 'ar'
      ? arabicText
      : selectedLangTranslation || englishText;

  const arabicLabel = language === 'ar' ? t.originalArabic : `العربية — ${t.originalArabic}`;
  const englishLabel = t.englishTranslation;
  const selectedLangLabel =
    language === 'bn'
      ? t.bengaliTranslation
      : language === 'hi'
      ? t.hindiTranslation
      : language === 'ur'
      ? t.urduTranslation
      : '';

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-backdrop-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-2xl flex flex-col justify-between animate-dialog-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <div className="flex items-start justify-between gap-3 pb-3.5 border-b border-slate-200 dark:border-slate-800">
            <div className="min-w-0">
              <div className="flex items-center flex-wrap gap-2 mb-1 text-xs text-slate-600 dark:text-slate-400">
                <span className="font-bold text-emerald-700 dark:text-emerald-400">{hadith.grading}</span>
                <span>·</span>
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {collectionName} #{hadith.hadithNumber}
                </span>
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {chapter}
              </h3>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <ContentActionMenu
                language={language}
                title={`${collectionName} #${hadith.hadithNumber}`}
                arabicText={arabicText}
                translationText={language !== 'ar' ? shareTranslation : undefined}
                referenceText={hadith.reference}
                sourceUrl={primaryRef.url}
                isBookmarked={isBookmarked}
                onToggleBookmark={() => handleToggleBookmark(hadith.id, 'hadith')}
                onReport={() =>
                  openReportModal({
                    category: 'hadith_content',
                    subject: `${collectionName} #${hadith.hadithNumber}`,
                    contentRef: hadith.reference,
                    provider: 'Curated Verified Collection',
                  })
                }
                onNotify={notify}
              />
              <button
                type="button"
                onClick={onClose}
                className="p-2 text-slate-400 hover:text-slate-800 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                title={t.close}
                aria-label={t.close}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* 1. Original Arabic */}
          <div className="my-4 space-y-1.5">
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              {arabicLabel}
            </div>
            <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50/40 dark:bg-emerald-950/20 border border-emerald-100/70 dark:border-emerald-900/40">
              <p
                dir="rtl"
                className="text-lg sm:text-xl md:text-2xl font-serif text-slate-900 dark:text-slate-100 leading-loose font-amiri text-right select-text"
              >
                {arabicText}
              </p>
            </div>
          </div>

          {/* 2. English Translation */}
          <div className="my-3 space-y-1">
            <div className="text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
              {englishLabel}
            </div>
            <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed bg-white dark:bg-slate-900/80 p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 select-text">
              {englishText || t.translationNotAvailable}
            </p>
          </div>

          {/* 3. Selected-Language Translation */}
          {(language === 'bn' || language === 'hi' || language === 'ur') && (
            <div className="my-3 space-y-1">
              <div className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider">
                {selectedLangLabel}
              </div>
              {selectedLangTranslation ? (
                <p
                  dir={language === 'ur' ? 'rtl' : 'ltr'}
                  className={`text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed bg-emerald-50/25 dark:bg-emerald-950/20 p-3.5 rounded-xl border border-emerald-200/60 dark:border-emerald-800/40 select-text ${
                    language === 'ur' ? 'font-serif text-right text-base leading-loose' : 'font-sans'
                  }`}
                >
                  {selectedLangTranslation}
                </p>
              ) : (
                <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-900/40 text-xs text-amber-800 dark:text-amber-300">
                  {t.translationNotAvailable}
                </div>
              )}
            </div>
          )}

          {/* Metadata & Collection-Aware Source Links */}
          <div className="mt-5 pt-3.5 border-t border-slate-200/80 dark:border-slate-800 space-y-2 text-xs text-slate-500 dark:text-slate-400">
            <div>
              <strong className="text-slate-700 dark:text-slate-300">{t.sourceReferences}:</strong>{' '}
              {hadith.reference}
            </div>
            <div>
              <strong className="text-slate-700 dark:text-slate-300">{t.grading}:</strong>{' '}
              <span className="text-emerald-700 dark:text-emerald-400 font-semibold">{hadith.grading}</span>{' '}
              ({hadith.grader})
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              {(allRefs.length > 0 ? allRefs : [primaryRef]).map((ref) =>
                ref.url ? (
                  <a
                    key={ref.url}
                    href={ref.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
                  >
                    <span>{ref.referenceText}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ) : null
              )}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full min-h-[44px] rounded-2xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 py-3 text-xs font-bold hover:opacity-90 transition-opacity cursor-pointer"
        >
          {t.close}
        </button>
      </div>
    </div>
  );
};
