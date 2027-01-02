import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { BukhariBookSummary, BukhariHadithItem } from '../../types';
import { fetchAndCacheBukhariBook } from '../../services/bukhari-service';
import { resolveHadithCollectionUrl } from '../../services/content/hadith-references';
import { UI_LABELS } from '../../services/content/display-labels';
import { localizeDigits } from '../../services/prayer-service';
import { isTtsSupported } from '../../services/providers/quran-audio-adapter';
import { audioPlayer } from '../../services/audio/audio-player';
import {
  HADITH_READER_STRINGS,
  getAdjacentBukhariBook,
} from '../../services/navigation/hadith-reader-state';
import { BukhariReaderSkeleton, DeferredReveal } from '../common/Skeletons';
import { HadithBookReader } from './HadithBookReader';

interface BukhariBookReaderModalProps {
  book: BukhariBookSummary | null;
  initialHadithNumber?: number;
  initialEdge?: 'first' | 'last';
  onNavigateBook?: (targetBook: BukhariBookSummary, edge: 'first' | 'last') => void;
  onHadithChange?: (bookNumber: number, hadithNumber: number) => void;
  onClose: () => void;
}

/**
 * Sahih al-Bukhari full-screen book-style reader (one hadith per virtual page).
 * Preserves the exported component name so all existing routes/callers route through the new reader.
 */
export const BukhariBookReaderModal: React.FC<BukhariBookReaderModalProps> = ({
  book,
  initialHadithNumber,
  initialEdge = 'first',
  onNavigateBook,
  onHadithChange,
  onClose,
}) => {
  const {
    language,
    t,
    ex,
    accessibilityPrefs,
    resolvedTheme,
    updateAccessibilityPrefs,
    bookmarks,
    handleToggleBookmark,
    recordReadingHistory,
    notify,
    openReportModal,
  } = useApp();

  const [hadiths, setHadiths] = useState<BukhariHadithItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);

  const lastRecordedRef = useRef<string>('');
  const useLocalDigits = accessibilityPrefs.localizedNumerals;
  const fmtNum = (n: number | string) => localizeDigits(n, language, useLocalDigits);
  const readerStrings = HADITH_READER_STRINGS[language] || HADITH_READER_STRINGS.en;

  useEffect(() => {
    if (!book) return;

    let isMounted = true;
    setIsLoading(true);
    setLoadFailed(false);

    fetchAndCacheBukhariBook(book.bookNumber, language)
      .then((items) => {
        if (!isMounted) return;
        setHadiths(items);
        setIsLoading(false);

        if (items.length === 0) {
          setLoadFailed(true);
          setCurrentIndex(0);
          return;
        }

        if (initialHadithNumber !== undefined) {
          const foundIdx = items.findIndex((h) => h.hadithNumber === initialHadithNumber);
          setCurrentIndex(foundIdx !== -1 ? foundIdx : 0);
        } else if (initialEdge === 'last') {
          setCurrentIndex(items.length - 1);
        } else {
          setCurrentIndex(0);
        }
      })
      .catch((err) => {
        console.warn('Failed to load Bukhari book', err);
        if (isMounted) {
          setHadiths([]);
          setLoadFailed(true);
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [book, language, initialHadithNumber, initialEdge, retryKey]);

  const activeHadith = hadiths[currentIndex];

  // Persist exact canonical last-read location (book + hadithNumber) for Home Continue Reading
  useEffect(() => {
    if (!book || !activeHadith || isLoading) return;

    const recordKey = `${book.bookNumber}:${activeHadith.hadithNumber}:${language}`;
    if (lastRecordedRef.current === recordKey) return;
    lastRecordedRef.current = recordKey;

    const localizedTitle =
      (language === 'bn' && book.titleBn) ||
      (language === 'ur' && book.titleUr) ||
      (language === 'hi' && book.titleHi) ||
      (language === 'ar' && book.titleAr) ||
      book.titleEn;

    const labels = UI_LABELS[language] || UI_LABELS.en;
    void recordReadingHistory({
      id: `bukhari:${book.bookNumber}`,
      kind: 'bukhari',
      title: `${t.sahihBukhariCollectionName} — ${localizedTitle}`,
      subtitle: `${labels.bookLabel} ${book.bookNumber} · #${activeHadith.hadithNumber}`,
      route: 'hadith',
      bookNumber: book.bookNumber,
      hadithNumber: activeHadith.hadithNumber,
      updatedAt: Date.now(),
    });

    onHadithChange?.(book.bookNumber, activeHadith.hadithNumber);
  }, [book, activeHadith, isLoading, language, t.sahihBukhariCollectionName, recordReadingHistory, onHadithChange]);

  if (!book) return null;

  const bookTitleLocalized =
    (language === 'bn' && book.titleBn) ||
    (language === 'ur' && book.titleUr) ||
    (language === 'hi' && book.titleHi) ||
    (language === 'ar' && book.titleAr) ||
    book.titleEn;

  const prevBook = getAdjacentBukhariBook(book.bookNumber, 'prev');
  const nextBook = getAdjacentBukhariBook(book.bookNumber, 'next');

  const canPrevInBook = currentIndex > 0;
  const canNextInBook = currentIndex < hadiths.length - 1;
  const canPrev = canPrevInBook || Boolean(prevBook && onNavigateBook);
  const canNext = canNextInBook || Boolean(nextBook && onNavigateBook);

  const handlePrev = () => {
    if (canPrevInBook) {
      setCurrentIndex((i) => Math.max(0, i - 1));
    } else if (prevBook && onNavigateBook) {
      onNavigateBook(prevBook, 'last');
    }
  };

  const handleNext = () => {
    if (canNextInBook) {
      setCurrentIndex((i) => Math.min(hadiths.length - 1, i + 1));
    } else if (nextBook && onNavigateBook) {
      onNavigateBook(nextBook, 'first');
    }
  };

  const bookmarkId = activeHadith ? `bukhari_${activeHadith.hadithNumber}` : '';
  const isBookmarked = bookmarkId ? bookmarks.includes(bookmarkId) : false;
  const directSourceUrl = activeHadith
    ? resolveHadithCollectionUrl('bukhari', activeHadith.hadithNumber)
    : null;

  const inBookHadithNum = activeHadith
    ? activeHadith.inBookReference?.hadith || activeHadith.hadithNumber - book.startHadithNumber + 1
    : undefined;

  const primaryTranslation = activeHadith
    ? (language === 'bn' && activeHadith.bengaliText) ||
      (language === 'ur' && activeHadith.urduText) ||
      (language === 'hi' && activeHadith.hindiText) ||
      (language === 'en' ? activeHadith.englishText : '')
    : '';

  const primaryTranslationLabel =
    language === 'bn'
      ? t.bengaliTranslation
      : language === 'ur'
      ? t.urduTranslation
      : language === 'hi'
      ? t.hindiTranslation
      : t.englishTranslation;

  const primaryTranslationSource =
    language === 'bn' && activeHadith?.bengaliText
      ? 'ইসলামিক ফাউন্ডেশন বাংলাদেশ ও আধুনিক প্রকাশনী'
      : language === 'ur' && activeHadith?.urduText
      ? 'مولانا محمد داؤد راز (مکتبہ دارالسلام)'
      : language === 'en' && activeHadith?.englishText
      ? 'Dr. M. Muhsin Khan (Darussalam)'
      : undefined;

  const showSecondaryEnglish =
    Boolean(activeHadith?.englishText) && (language === 'bn' || language === 'hi' || language === 'ur');

  const refText = activeHadith
    ? `Sahih al-Bukhari ${activeHadith.hadithNumber} (Book ${book.bookNumber}, Hadith ${inBookHadithNum})`
    : undefined;

  const labels = UI_LABELS[language] || UI_LABELS.en;
  const ttsText = primaryTranslation || activeHadith?.englishText || '';

  return (
    <HadithBookReader
      open
      language={language}
      useLocalDigits={useLocalDigits}
      resolvedTheme={resolvedTheme}
      onThemeChange={(mode) => updateAccessibilityPrefs({ theme: mode })}
      onClose={onClose}
      collectionLabel={t.sahihBukhariCollectionName}
      bookTitle={bookTitleLocalized}
      bookSubtitleAr={book.titleAr}
      badgeText={`${readerStrings.bookLabel} ${fmtNum(book.bookNumber)}/${fmtNum(97)}`}
      canonicalNumber={activeHadith?.hadithNumber}
      inBookRef={
        inBookHadithNum !== undefined
          ? `${t.inBookRef}: ${readerStrings.bookLabel} ${fmtNum(book.bookNumber)}, #${fmtNum(inBookHadithNum)}`
          : undefined
      }
      arabicText={activeHadith?.arabicText}
      arabicNumber={activeHadith?.arabicNumber}
      primaryTranslation={primaryTranslation || undefined}
      primaryTranslationLabel={primaryTranslationLabel}
      primaryTranslationSource={primaryTranslationSource}
      secondaryTranslation={showSecondaryEnglish ? activeHadith?.englishText : undefined}
      secondaryTranslationLabel={t.englishTranslation}
      secondaryTranslationSource={showSecondaryEnglish ? 'Dr. M. Muhsin Khan (Darussalam)' : undefined}
      translationUnavailableText={t.translationNotAvailable}
      grade={activeHadith?.grading || 'Sahih'}
      referenceText={refText}
      sourceLinks={
        directSourceUrl ? [{ label: t.viewOriginalSource, url: directSourceUrl }] : []
      }
      isBookmarked={isBookmarked}
      onToggleBookmark={() => {
        if (bookmarkId) handleToggleBookmark(bookmarkId, 'hadith');
      }}
      onListen={
        activeHadith && isTtsSupported() && language !== 'ar' && ttsText
          ? () =>
              audioPlayer.playTrack(
                {
                  id: `bukhari_tts_${activeHadith.hadithNumber}_${language}`,
                  kind: 'tts_reading',
                  title: `${t.sahihBukhariCollectionName} #${activeHadith.hadithNumber}`,
                  subtitle: `${bookTitleLocalized} · ${labels.readAloud}`,
                  url: ttsText,
                  language,
                  sourceLabel: labels.syntheticTtsLabel,
                  provider: 'tts',
                  hadithId: bookmarkId,
                  phase: 'tts',
                },
                labels.syntheticTtsNotice
              )
          : undefined
      }
      listenLabel={ex.deviceTtsNotice}
      onReport={
        activeHadith
          ? () =>
              openReportModal({
                category: 'hadith_content',
                subject: `Sahih al-Bukhari #${activeHadith.hadithNumber}`,
                contentRef: refText,
                provider: 'fawazahmed0/hadith-api',
              })
          : undefined
      }
      onNotify={notify}
      loading={isLoading}
      loadingSkeleton={
        <DeferredReveal delayMs={100}>
          <BukhariReaderSkeleton />
        </DeferredReveal>
      }
      errorTitle={!isLoading && (loadFailed || hadiths.length === 0) ? t.noHadithFound : undefined}
      errorDescription={!isLoading && (loadFailed || hadiths.length === 0) ? ex.errOfflineMsg : undefined}
      onRetry={() => setRetryKey((k) => k + 1)}
      pageIndex={hadiths.length > 0 ? currentIndex : undefined}
      totalCount={hadiths.length > 0 ? hadiths.length : undefined}
      canPrev={canPrev}
      canNext={canNext}
      prevLabelOverride={!canPrevInBook && prevBook && onNavigateBook ? readerStrings.previousBook : undefined}
      nextLabelOverride={!canNextInBook && nextBook && onNavigateBook ? readerStrings.nextBook : undefined}
      onPrev={handlePrev}
      onNext={handleNext}
      pageKey={activeHadith ? `bukhari:${book.bookNumber}:${activeHadith.hadithNumber}` : `bukhari:${book.bookNumber}:loading`}
    />
  );
};
