import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertCircle,
  ArrowLeft,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Minus,
  Moon,
  Plus,
  RefreshCw,
  Sun,
  Sunset,
  Volume2,
} from 'lucide-react';
import { ResolvedThemePalette, SupportedLanguage } from '../../types';
import type { PaperTone } from '../../services/navigation/paper-marker';
import { localizeDigits } from '../../services/prayer-service';
import { localizeHadithGrade } from '../../services/content/display-labels';
import { nextThemePalette, paletteToPaperTone } from '../../services/theme';
import {
  HADITH_READER_STRINGS,
  HADITH_READER_TONE_STYLES,
  MAX_HADITH_FONT_SIZE,
  MIN_HADITH_FONT_SIZE,
  clampHadithFontSize,
  getSavedHadithFontSize,
  getSavedHadithShowTranslation,
  resolveSwipeNavigation,
  saveHadithFontSize,
  saveHadithShowTranslation,
} from '../../services/navigation/hadith-reader-state';
import { ContentActionMenu } from '../common/ContentActionMenu';

export interface HadithBookReaderLink {
  label: string;
  url: string;
}

export interface HadithBookReaderProps {
  /** Whether the reader is currently mounted/visible */
  open: boolean;
  language: SupportedLanguage;
  useLocalDigits: boolean;
  resolvedTheme: ResolvedThemePalette;
  onThemeChange?: (mode: ResolvedThemePalette) => void;
  onClose: () => void;

  /** Header metadata */
  collectionLabel: string;
  bookTitle: string;
  bookSubtitleAr?: string;
  badgeText?: string;
  canonicalNumber?: string | number;
  inBookRef?: string;
  heading?: string;

  /** Canonical content */
  arabicText?: string;
  arabicNumber?: string | number;
  primaryTranslation?: string;
  primaryTranslationLabel?: string;
  primaryTranslationSource?: string;
  primaryTranslationDir?: 'ltr' | 'rtl';
  secondaryTranslation?: string;
  secondaryTranslationLabel?: string;
  secondaryTranslationSource?: string;
  translationUnavailableText?: string;

  /** Authentic scholarly metadata */
  grade?: string;
  narratorOrGrader?: string;
  referenceText?: string;
  sourceLinks?: HadithBookReaderLink[];

  /** Extra optional slot below translation (e.g., HadeethEnc word meanings / corrections) */
  extraContent?: React.ReactNode;

  /** Actions */
  isBookmarked: boolean;
  onToggleBookmark: () => void;
  onListen?: () => void;
  listenLabel?: string;
  onReport?: () => void;
  onNotify: (msg: string, kind?: 'success' | 'info' | 'warning') => void;

  /** Async state */
  loading?: boolean;
  loadingSkeleton?: React.ReactNode;
  errorTitle?: string;
  errorDescription?: string;
  onRetry?: () => void;

  /** Sequence pagination (one hadith per virtual page; no fake page numbers) */
  pageIndex?: number;
  totalCount?: number;
  canPrev: boolean;
  canNext: boolean;
  prevLabelOverride?: string;
  nextLabelOverride?: string;
  onPrev: () => void;
  onNext: () => void;
  /** Unique key representing the current page item, used to trigger subtle page-turn transition */
  pageKey: string;
}

/**
 * Full-screen book-style Hadith reader visually consistent with QuranPaperReader.
 * - One hadith per virtual page
 * - Subtle compositor-only horizontal slide/fade page transition (RTL-aware, reduced-motion safe)
 * - Touch swipe navigation that never blocks vertical long reading scroll or text selection
 * - Keyboard navigation (ArrowLeft / ArrowRight / Escape)
 * - Light (paper), Dim (sepia), and Dark (night) palettes matching the global theme
 */
export const HadithBookReader: React.FC<HadithBookReaderProps> = ({
  open,
  language,
  useLocalDigits,
  resolvedTheme,
  onThemeChange,
  onClose,
  collectionLabel,
  bookTitle,
  bookSubtitleAr,
  badgeText,
  canonicalNumber,
  inBookRef,
  heading,
  arabicText,
  arabicNumber,
  primaryTranslation,
  primaryTranslationLabel,
  primaryTranslationSource,
  primaryTranslationDir,
  secondaryTranslation,
  secondaryTranslationLabel,
  secondaryTranslationSource,
  translationUnavailableText,
  grade,
  narratorOrGrader,
  referenceText,
  sourceLinks = [],
  extraContent,
  isBookmarked,
  onToggleBookmark,
  onListen,
  listenLabel,
  onReport,
  onNotify,
  loading = false,
  loadingSkeleton,
  errorTitle,
  errorDescription,
  onRetry,
  pageIndex,
  totalCount,
  canPrev,
  canNext,
  prevLabelOverride,
  nextLabelOverride,
  onPrev,
  onNext,
  pageKey,
}) => {
  const strings = HADITH_READER_STRINGS[language] || HADITH_READER_STRINGS.en;
  const isRtl = language === 'ar' || language === 'ur';
  const fmtNum = (n: number | string) => localizeDigits(n, language, useLocalDigits);

  const tone: PaperTone = paletteToPaperTone(resolvedTheme);
  const styles = HADITH_READER_TONE_STYLES[tone];

  const [fontSize, setFontSize] = useState<number>(() => getSavedHadithFontSize());
  const [showTranslation, setShowTranslation] = useState<boolean>(() =>
    getSavedHadithShowTranslation()
  );
  const [turnDirection, setTurnDirection] = useState<'next' | 'prev' | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const prevPageKeyRef = useRef(pageKey);
  const pendingDirRef = useRef<'next' | 'prev' | null>(null);

  const prefersReducedMotion = useCallback(() => {
    if (typeof document === 'undefined' || typeof window === 'undefined') return false;
    return (
      document.documentElement.classList.contains('reduce-motion') ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    );
  }, []);

  // Lock body scroll while the full-screen book reader is open
  useEffect(() => {
    if (!open || typeof document === 'undefined') return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  // Reset vertical scroll and run subtle page-turn animation on page change
  useEffect(() => {
    if (prevPageKeyRef.current === pageKey) return;
    prevPageKeyRef.current = pageKey;

    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }

    if (prefersReducedMotion()) {
      setIsAnimating(false);
      setTurnDirection(null);
      pendingDirRef.current = null;
      return;
    }

    const dir = pendingDirRef.current || 'next';
    pendingDirRef.current = null;
    setTurnDirection(dir);
    setIsAnimating(true);

    const frame = window.requestAnimationFrame(() => {
      setIsAnimating(false);
    });
    const timer = window.setTimeout(() => {
      setTurnDirection(null);
    }, 220);

    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [pageKey, prefersReducedMotion]);

  const handlePrevAction = useCallback(() => {
    if (!canPrev || loading) return;
    pendingDirRef.current = 'prev';
    onPrev();
  }, [canPrev, loading, onPrev]);

  const handleNextAction = useCallback(() => {
    if (!canNext || loading) return;
    pendingDirRef.current = 'next';
    onNext();
  }, [canNext, loading, onNext]);

  // Keyboard navigation (RTL-aware ArrowLeft / ArrowRight + Escape)
  useEffect(() => {
    if (!open || typeof window === 'undefined') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'ArrowRight') {
        if (isRtl) handlePrevAction();
        else handleNextAction();
      } else if (e.key === 'ArrowLeft') {
        if (isRtl) handleNextAction();
        else handlePrevAction();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, isRtl, onClose, handlePrevAction, handleNextAction]);

  const handleFontChange = (delta: number) => {
    const next = clampHadithFontSize(fontSize + delta);
    setFontSize(next);
    saveHadithFontSize(next);
  };

  const handleToggleTranslation = () => {
    const next = !showTranslation;
    setShowTranslation(next);
    saveHadithShowTranslation(next);
  };

  const handleCycleTheme = () => {
    if (!onThemeChange) return;
    onThemeChange(nextThemePalette(resolvedTheme));
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) return;
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || e.changedTouches.length !== 1) return;

    // Never turn page when user is selecting text
    const sel = typeof window !== 'undefined' ? window.getSelection()?.toString() : '';
    if (sel && sel.trim().length > 0) return;

    const end = e.changedTouches[0];
    const nav = resolveSwipeNavigation(end.clientX - start.x, end.clientY - start.y, isRtl);
    if (nav === 'next') handleNextAction();
    else if (nav === 'prev') handlePrevAction();
  };

  if (!open || typeof document === 'undefined') return null;

  const ThemeIcon =
    resolvedTheme === 'dark' ? Moon : resolvedTheme === 'dim' ? Sunset : Sun;

  const slideOffsetPx = (() => {
    if (!turnDirection || !isAnimating) return 0;
    const sign = turnDirection === 'next' ? 1 : -1;
    return isRtl ? -18 * sign : 18 * sign;
  })();

  const hasValidPagination =
    typeof pageIndex === 'number' &&
    typeof totalCount === 'number' &&
    totalCount > 0 &&
    pageIndex >= 0 &&
    pageIndex < totalCount;

  const pageTitle = heading || `${collectionLabel}${canonicalNumber !== undefined ? ` #${fmtNum(canonicalNumber)}` : ''}`;
  const contentMenuTitle = `${collectionLabel}${canonicalNumber !== undefined ? ` #${canonicalNumber}` : ''}`;

  const readerNode = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={pageTitle}
      className={`fixed inset-0 z-50 flex flex-col overflow-x-hidden ${styles.shell} ${styles.ink}`}
    >
      {/* ===== Sticky Compact Book Header ===== */}
      <header
        className={`shrink-0 border-b backdrop-blur-md ${styles.chrome}`}
        style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
      >
        <div className="max-w-4xl mx-auto px-2.5 sm:px-4 min-h-[54px] flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1">
            <button
              type="button"
              onClick={onClose}
              aria-label={strings.back}
              className={`min-h-[40px] px-2.5 rounded-xl inline-flex items-center gap-1 text-xs font-semibold shrink-0 cursor-pointer transition-colors ${styles.btnHover}`}
            >
              <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
              <span className="hidden sm:inline">{strings.back}</span>
            </button>

            <div className="min-w-0 flex-1">
              <div className={`text-[11px] font-semibold truncate ${styles.accent}`}>
                {collectionLabel}
                {badgeText ? ` · ${badgeText}` : ''}
              </div>
              <div className="text-xs sm:text-sm font-bold truncate leading-snug">
                {bookTitle}
                {bookSubtitleAr && language !== 'ar' && (
                  <span className={`font-amiri font-normal ms-1.5 text-xs ${styles.muted}`}>
                    ({bookSubtitleAr})
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
            {onThemeChange && (
              <button
                type="button"
                onClick={handleCycleTheme}
                aria-label={strings.themeLabel}
                title={strings.themeLabel}
                className={`min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-xl cursor-pointer transition-colors ${styles.btnHover}`}
              >
                <ThemeIcon className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={onToggleBookmark}
              aria-pressed={isBookmarked}
              aria-label={isBookmarked ? 'Bookmarked' : 'Bookmark'}
              className={`min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-xl cursor-pointer transition-colors ${styles.btnHover} ${
                isBookmarked ? styles.accent : ''
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
            </button>

            <ContentActionMenu
              language={language}
              title={contentMenuTitle}
              arabicText={arabicText || ''}
              translationText={language !== 'ar' ? primaryTranslation : undefined}
              referenceText={referenceText || contentMenuTitle}
              sourceUrl={sourceLinks[0]?.url || null}
              isBookmarked={isBookmarked}
              onToggleBookmark={onToggleBookmark}
              onListen={onListen}
              listenLabel={listenLabel}
              onReport={onReport}
              onNotify={onNotify}
            />
          </div>
        </div>

        {/* Slim Reading Controls Strip: Translation Toggle + Arabic Font Size */}
        <div className={`border-t ${styles.innerBorder} px-3 sm:px-4 py-1.5`}>
          <div className="max-w-3xl mx-auto flex items-center justify-between gap-2 text-[11px]">
            <div className="flex items-center gap-1.5 min-w-0">
              {language !== 'ar' && (
                <button
                  type="button"
                  onClick={handleToggleTranslation}
                  aria-pressed={showTranslation}
                  className={`min-h-[30px] px-2.5 rounded-lg border font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                    showTranslation
                      ? `${styles.innerBorder} ${styles.accent} bg-black/5 dark:bg-white/10`
                      : `${styles.innerBorder} ${styles.muted} ${styles.btnHover}`
                  }`}
                >
                  {showTranslation ? strings.showTranslation : strings.hideTranslation}
                </button>
              )}

              {onListen && (
                <button
                  type="button"
                  onClick={onListen}
                  aria-label={listenLabel || strings.readAloud}
                  className={`min-h-[30px] px-2.5 rounded-lg border font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap ${styles.innerBorder} ${styles.muted} ${styles.btnHover}`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span className="hidden xs:inline">{strings.readAloud}</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-1 shrink-0" aria-label={strings.fontSizeLabel}>
              <button
                type="button"
                disabled={fontSize <= MIN_HADITH_FONT_SIZE}
                onClick={() => handleFontChange(-2)}
                aria-label={strings.decreaseFont}
                className={`min-h-[30px] min-w-[30px] rounded-lg border inline-flex items-center justify-center disabled:opacity-35 cursor-pointer ${styles.innerBorder} ${styles.btnHover}`}
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className={`font-mono tabular-nums text-[11px] min-w-[2.2rem] text-center ${styles.muted}`}>
                {fmtNum(fontSize)}
              </span>
              <button
                type="button"
                disabled={fontSize >= MAX_HADITH_FONT_SIZE}
                onClick={() => handleFontChange(2)}
                aria-label={strings.increaseFont}
                className={`min-h-[30px] min-w-[30px] rounded-lg border inline-flex items-center justify-center disabled:opacity-35 cursor-pointer ${styles.innerBorder} ${styles.btnHover}`}
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ===== Scrollable Book Page Surface ===== */}
      <div
        ref={scrollRef}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="flex-1 overflow-y-auto overflow-x-hidden overscroll-contain px-2.5 py-3 sm:px-5 sm:py-5"
      >
        <article
          data-hadith-page={pageKey}
          className={`w-full max-w-3xl mx-auto min-h-full sm:min-h-[calc(100%-0.5rem)] rounded-2xl sm:rounded-3xl border shadow-sm p-4 sm:p-7 md:p-8 flex flex-col justify-between gap-6 ${styles.paper} ${styles.outerBorder}`}
          style={{
            opacity: isAnimating ? 0.35 : 1,
            transform: `translate3d(${slideOffsetPx}px, 0, 0)`,
            transition: isAnimating
              ? 'none'
              : 'opacity 190ms cubic-bezier(0.22, 1, 0.36, 1), transform 190ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {loading ? (
            <div className="py-2">{loadingSkeleton}</div>
          ) : errorTitle ? (
            <div className="my-auto py-12 px-4 text-center space-y-3">
              <AlertCircle className={`w-9 h-9 mx-auto ${styles.muted}`} />
              <h2 className="text-base font-bold">{errorTitle}</h2>
              {errorDescription && (
                <p className={`text-xs sm:text-sm max-w-sm mx-auto leading-relaxed ${styles.muted}`}>
                  {errorDescription}
                </p>
              )}
              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="mt-2 min-h-[42px] px-4 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>{strings.retry}</span>
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="space-y-5">
                {/* Page Header Stamp: Canonical Number, Grade, Chapter */}
                <div className={`pb-3.5 border-b flex flex-wrap items-baseline justify-between gap-2 ${styles.innerBorder}`}>
                  <div className="space-y-1 min-w-0">
                    <div className={`flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs ${styles.muted}`}>
                      {canonicalNumber !== undefined && (
                        <span className={`font-mono font-bold tabular-nums ${styles.accent}`}>
                          {strings.hadithLabel} #{fmtNum(canonicalNumber)}
                        </span>
                      )}
                      {inBookRef && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono text-[11px]">{inBookRef}</span>
                        </>
                      )}
                      {grade && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className={`font-semibold ${styles.accent}`}>
                            {localizeHadithGrade(grade, language)}
                          </span>
                        </>
                      )}
                    </div>
                    {heading && (
                      <h1 className="text-base sm:text-lg font-bold leading-snug">
                        {heading}
                      </h1>
                    )}
                  </div>
                </div>

                {/* Primary Original Arabic */}
                {arabicText ? (
                  <section className={`p-4 sm:p-6 rounded-2xl border space-y-2 ${styles.arabicPanel}`}>
                    <div className={`flex items-center justify-between text-[10.5px] font-semibold uppercase tracking-wider ${styles.muted}`}>
                      <span>{strings.originalArabic}</span>
                      {arabicNumber !== undefined && (
                        <span className="font-mono tabular-nums">#{fmtNum(arabicNumber)}</span>
                      )}
                    </div>
                    <p
                      dir="rtl"
                      lang="ar"
                      className="font-amiri text-end select-text break-words"
                      style={{
                        fontSize: `${fontSize}px`,
                        lineHeight: 2.05,
                      }}
                    >
                      {arabicText}
                    </p>
                  </section>
                ) : null}

                {/* Localized Translation (active UI language) */}
                {language !== 'ar' && showTranslation && (
                  <section className="space-y-4">
                    <div className="space-y-1.5">
                      <div className={`flex flex-wrap items-center justify-between gap-1 text-[11px] font-semibold uppercase tracking-wider ${styles.muted}`}>
                        <span>{primaryTranslationLabel || strings.translationLabel}</span>
                        {primaryTranslationSource && (
                          <span className="font-normal normal-case tracking-normal text-[10.5px]">
                            {primaryTranslationSource}
                          </span>
                        )}
                      </div>
                      {primaryTranslation ? (
                        <p
                          dir={primaryTranslationDir || (language === 'ur' ? 'rtl' : 'ltr')}
                          className={`select-text break-words leading-relaxed ${
                            language === 'ur'
                              ? 'font-serif text-base sm:text-lg leading-loose text-end'
                              : 'text-sm sm:text-[15.5px] leading-[1.85]'
                          }`}
                        >
                          {primaryTranslation}
                        </p>
                      ) : (
                        <div className={`p-3 rounded-xl border text-xs ${styles.subtleCard} ${styles.muted}`}>
                          {translationUnavailableText || strings.loadErrorDesc}
                        </div>
                      )}
                    </div>

                    {/* Optional secondary English reference when reading in BN/HI/UR */}
                    {secondaryTranslation && (
                      <div className={`pt-3 border-t space-y-1 ${styles.innerBorder}`}>
                        <div className={`flex flex-wrap items-center justify-between gap-1 text-[10.5px] font-semibold uppercase tracking-wider ${styles.muted}`}>
                          <span>{secondaryTranslationLabel || strings.englishReferenceLabel}</span>
                          {secondaryTranslationSource && (
                            <span className="font-normal normal-case tracking-normal">
                              {secondaryTranslationSource}
                            </span>
                          )}
                        </div>
                        <p className={`text-xs sm:text-sm leading-relaxed select-text break-words ${styles.muted}`}>
                          {secondaryTranslation}
                        </p>
                      </div>
                    )}
                  </section>
                )}

                {extraContent}
              </div>

              {/* Canonical Reference, Grade & Verification Footer */}
              <footer className={`pt-4 border-t text-xs space-y-2 ${styles.innerBorder} ${styles.muted}`}>
                {(referenceText || narratorOrGrader) && (
                  <div className="space-y-1">
                    {referenceText && (
                      <div>
                        <strong className={styles.ink}>{strings.sourceLabel}:</strong>{' '}
                        <span className="select-text">{referenceText}</span>
                      </div>
                    )}
                    {narratorOrGrader && (
                      <div>
                        <strong className={styles.ink}>{strings.narratorLabel}:</strong>{' '}
                        <span className="select-text">{narratorOrGrader}</span>
                      </div>
                    )}
                  </div>
                )}

                {sourceLinks.length > 0 && (
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    {sourceLinks.map((link) => (
                      <a
                        key={link.url}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex items-center gap-1 font-semibold hover:underline ${styles.accent}`}
                      >
                        <span>{link.label}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ))}
                  </div>
                )}
              </footer>
            </>
          )}
        </article>
      </div>

      {/* ===== Sticky Bottom Page Navigation Bar ===== */}
      <nav
        aria-label="Hadith page navigation"
        className={`shrink-0 border-t backdrop-blur-md ${styles.chrome}`}
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        <div className="max-w-3xl mx-auto px-3 sm:px-4 min-h-[58px] flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={!canPrev || loading}
            onClick={handlePrevAction}
            className={`min-h-[42px] px-3 sm:px-4 rounded-xl border inline-flex items-center gap-1.5 text-xs font-semibold disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors shrink-0 ${styles.innerBorder} ${styles.btnHover}`}
          >
            <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
            <span>{prevLabelOverride || strings.previous}</span>
          </button>

          <div className={`text-center min-w-0 px-1 ${styles.muted}`}>
            {hasValidPagination ? (
              <span className="font-mono tabular-nums text-xs font-semibold">
                {fmtNum((pageIndex as number) + 1)} / {fmtNum(totalCount as number)}
              </span>
            ) : (
              <span className="text-[11px] truncate block">{strings.swipeHint}</span>
            )}
          </div>

          <button
            type="button"
            disabled={!canNext || loading}
            onClick={handleNextAction}
            className={`min-h-[42px] px-3 sm:px-4 rounded-xl border inline-flex items-center gap-1.5 text-xs font-semibold disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors shrink-0 ${styles.innerBorder} ${styles.btnHover}`}
          >
            <span>{nextLabelOverride || strings.next}</span>
            <ChevronRight className="w-4 h-4 rtl:rotate-180" />
          </button>
        </div>
      </nav>
    </div>
  );

  return createPortal(readerNode, document.body);
};
