import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  Bookmark,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Home,
  Languages,
  Minus,
  Moon,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Search,
  Sun,
  Volume2,
  X,
} from 'lucide-react';
import { JUZ_STARTS, SURAHS_META, getSurahMeta } from '../../data/surahs-meta';
import { fetchQuranSurah } from '../../services/providers/quranenc-adapter';
import {
  VERIFIED_ARABIC_RECITERS,
  buildQuranPlaybackQueue,
  resolveSynchronizedSurahTrack,
} from '../../services/providers/quran-audio-adapter';
import { fetchMp3QuranAyahTimingsFull } from '../../services/audio/recitation-timing-service';
import {
  AudioPlayerSnapshot,
  audioPlayer,
} from '../../services/audio/audio-player';
import {
  formatJuzLabel,
  formatQuranContinueRef,
  formatSurahName,
} from '../../services/content/display-labels';
import { localizeDigits } from '../../services/prayer-service';
import {
  PaperSegment,
  PaperTone,
  QURAN_PAPER_STRINGS,
  QuranPaperMarker,
  clearQuranPaperMarker,
  findSegmentPageIndexForAyah,
  findSegmentPageIndexForHighlight,
  getQuranPaperMarker,
  getResponsiveDefaultPaperFontSize,
  getSavedPaperFontSize,
  getSavedPaperShowTranslation,
  getSavedPaperTone,
  hasSavedPaperFontSize,
  paginateSegmentsByMeasure,
  savePaperFontSize,
  savePaperShowTranslation,
  savePaperTone,
  saveQuranPaperMarker,
  toArabicIndicDigits,
} from '../../services/navigation/paper-marker';
import { useRecitationSync } from '../../hooks/useRecitationSync';
import { PaperWordHighlight } from './PaperWordHighlight';
import { QuranSurahCacheRecord, SupportedLanguage } from '../../types';

interface QuranPaperReaderProps {
  initialSurah: number;
  initialAyah?: number;
  translationKey: string;
  reciterId?: string;
  autoNext?: boolean;
  autoNextSurah?: boolean;
  language: SupportedLanguage;
  useLocalDigits: boolean;
  isDarkTheme: boolean;
  onClose: (lastSurah: number, lastAyah: number) => void;
  onGoHome: () => void;
  onMarkerChange?: (marker: QuranPaperMarker | null) => void;
  onReciterChange?: (reciterId: string) => void;
}

const TONE_STYLES: Record<
  PaperTone,
  {
    shell: string;
    paper: string;
    outerBorder: string;
    innerBorder: string;
    ink: string;
    muted: string;
    accent: string;
    chrome: string;
    btnHover: string;
    bannerBg: string;
    markerHighlight: string;
    pickerBg: string;
  }
> = {
  paper: {
    shell: 'bg-[#f4ecdc]',
    paper: 'bg-[#fbf6ea]',
    outerBorder: 'border-[#d6c7a6]',
    innerBorder: 'border-[#e4d7bc]',
    ink: 'text-[#1e1912]',
    muted: 'text-[#6c604b]',
    accent: 'text-[#0c6b53]',
    chrome: 'bg-[#fbf6ea]/95 border-[#dfd2b7] text-[#2a2319]',
    btnHover: 'hover:bg-[#ece1cb]',
    bannerBg: 'bg-[#f2e8d3] border-[#d6c7a6]',
    markerHighlight: 'bg-[#0c6b53]/12 ring-1 ring-[#0c6b53]/40 text-[#0a5240]',
    pickerBg: 'bg-[#fbf6ea] border-[#d6c7a6] text-[#1e1912]',
  },
  sepia: {
    shell: 'bg-[#e6d7bb]',
    paper: 'bg-[#efe2ca]',
    outerBorder: 'border-[#c4b08a]',
    innerBorder: 'border-[#d5c2a0]',
    ink: 'text-[#2b2116]',
    muted: 'text-[#6e5c45]',
    accent: 'text-[#0e604b]',
    chrome: 'bg-[#efe2ca]/95 border-[#ccb995] text-[#2b2116]',
    btnHover: 'hover:bg-[#e1d1b3]',
    bannerBg: 'bg-[#e5d4b6] border-[#c4b08a]',
    markerHighlight: 'bg-[#0e604b]/15 ring-1 ring-[#0e604b]/45 text-[#094737]',
    pickerBg: 'bg-[#efe2ca] border-[#c4b08a] text-[#2b2116]',
  },
  night: {
    shell: 'bg-[#080f0f]',
    paper: 'bg-[#0e1919]',
    outerBorder: 'border-[#1f3936]',
    innerBorder: 'border-[#172c2a]',
    ink: 'text-[#edf2ef]',
    muted: 'text-[#8ea5a0]',
    accent: 'text-[#55d6b1]',
    chrome: 'bg-[#0e1919]/95 border-[#1e3734] text-[#e5eeeb]',
    btnHover: 'hover:bg-[#162928]',
    bannerBg: 'bg-[#122423] border-[#21403d]',
    markerHighlight: 'bg-[#55d6b1]/15 ring-1 ring-[#55d6b1]/45 text-[#7ae6c7]',
    pickerBg: 'bg-[#0f1d1d] border-[#1f3936] text-[#edf2ef]',
  },
};

function normalizeQueryDigits(input: string): string {
  const map: Record<string, string> = {
    '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4',
    '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9',
    '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4',
    '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9',
    '۰': '0', '۱': '1', '۲': '2', '۳': '3', '۴': '4',
    '۵': '5', '۶': '6', '۷': '7', '۸': '8', '۹': '9',
  };
  return input.replace(/[০-৯٠-٩۰-۹]/g, (ch) => map[ch] || ch);
}

/**
 * Helper to populate a hidden measurement container with exact DOM nodes
 * matching our visible printed book typography so pagination guarantees ZERO scroll.
 */
function renderMeasureNodes(
  container: HTMLDivElement,
  segments: PaperSegment[],
  showTranslation: boolean,
  fontSize: number,
  isRtlTranslation: boolean,
  mushafLineHeight: number,
  transLineHeight: number
): void {
  container.textContent = '';

  if (!showTranslation) {
    const flow = document.createElement('div');
    flow.dir = 'rtl';
    flow.lang = 'ar';
    flow.className = 'font-amiri text-justify [text-align-last:center] tracking-normal';
    flow.style.fontSize = `${fontSize}px`;
    flow.style.lineHeight = String(mushafLineHeight);

    for (const seg of segments) {
      const wrap = document.createElement('span');
      wrap.textContent = seg.arabicText + ' ';
      flow.appendChild(wrap);

      const badge = document.createElement('span');
      badge.className = 'inline-flex items-center justify-center align-middle mx-1 px-1.5 text-[0.7em] leading-none';
      badge.textContent = seg.isLastOfAyah
        ? `﴿${toArabicIndicDigits(seg.ayah.aya)}﴾`
        : '⋯';
      flow.appendChild(badge);
      flow.appendChild(document.createTextNode(' '));
    }
    container.appendChild(flow);
    return;
  }

  const stack = document.createElement('div');
  stack.className = 'flex flex-col gap-3';

  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    const block = document.createElement('div');
    block.className = i < segments.length - 1 ? 'pb-2.5 border-b border-transparent' : '';

    const arP = document.createElement('p');
    arP.dir = 'rtl';
    arP.lang = 'ar';
    arP.className = 'font-amiri text-end';
    arP.style.fontSize = `${fontSize}px`;
    arP.style.lineHeight = String(transLineHeight);
    arP.textContent = seg.arabicText + ' ';

    const badge = document.createElement('span');
    badge.className = 'inline-flex items-center justify-center align-middle ms-1 px-1.5 text-[0.68em] leading-none';
    badge.textContent = seg.isLastOfAyah
      ? `﴿${toArabicIndicDigits(seg.ayah.aya)}﴾`
      : '⋯';
    arP.appendChild(badge);
    block.appendChild(arP);

    if (seg.translationText.trim()) {
      const trP = document.createElement('p');
      trP.dir = isRtlTranslation ? 'rtl' : 'ltr';
      trP.className = 'mt-1.5 text-sm leading-relaxed';
      trP.textContent = seg.translationText;
      block.appendChild(trP);
    }

    stack.appendChild(block);
  }
  container.appendChild(stack);
}

export const QuranPaperReader: React.FC<QuranPaperReaderProps> = ({
  initialSurah,
  initialAyah = 1,
  translationKey,
  reciterId: initialReciterId,
  autoNext = true,
  autoNextSurah = true,
  language,
  useLocalDigits,
  isDarkTheme,
  onClose,
  onGoHome,
  onMarkerChange,
  onReciterChange,
}) => {
  const s = QURAN_PAPER_STRINGS[language] || QURAN_PAPER_STRINGS.en;

  const [surah, setSurah] = useState<number>(initialSurah);
  const [targetAyah, setTargetAyah] = useState<number>(initialAyah);
  const [openAtLastPage, setOpenAtLastPage] = useState<boolean>(false);
  const [surahData, setSurahData] = useState<QuranSurahCacheRecord | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadFailed, setLoadFailed] = useState<boolean>(false);
  const [pages, setPages] = useState<PaperSegment[][]>([]);
  const [pageIndex, setPageIndex] = useState<number>(0);

  const [controlsVisible, setControlsVisible] = useState<boolean>(true);
  const [pickerOpen, setPickerOpen] = useState<boolean>(false);
  const [pickerTab, setPickerTab] = useState<'surah' | 'juz'>('surah');
  const [pickerQuery, setPickerQuery] = useState<string>('');

  const [showTranslation, setShowTranslation] = useState<boolean>(() =>
    getSavedPaperShowTranslation()
  );
  const [tone, setTone] = useState<PaperTone>(() =>
    getSavedPaperTone(isDarkTheme ? 'night' : 'paper')
  );
  const [fontSize, setFontSize] = useState<number>(() => {
    const fallback =
      typeof window !== 'undefined'
        ? getResponsiveDefaultPaperFontSize(window.innerWidth, window.innerHeight)
        : 24;
    return getSavedPaperFontSize(fallback);
  });
  const [marker, setMarker] = useState<QuranPaperMarker | null>(() => getQuranPaperMarker());
  const [inlineToast, setInlineToast] = useState<string | null>(null);

  // Integrated Quran Audio Recitation state
  const [playerSnap, setPlayerSnap] = useState<AudioPlayerSnapshot | null>(null);
  const [reciterId, setReciterId] = useState<string>(
    () => initialReciterId || VERIFIED_ARABIC_RECITERS[0].id
  );
  const [audioBusy, setAudioBusy] = useState<boolean>(false);
  const [selectedAyahMenu, setSelectedAyahMenu] = useState<number | null>(null);

  useEffect(() => {
    if (initialReciterId && initialReciterId !== reciterId) {
      setReciterId(initialReciterId);
    }
  }, [initialReciterId, reciterId]);

  useEffect(() => {
    const unsub = audioPlayer.subscribe((snap) => setPlayerSnap(snap));
    return () => unsub();
  }, []);

  // Auto-advance seamlessly to the next Surah when continuous audio finishes a Surah
  useEffect(() => {
    if (!autoNextSurah) return;
    const unsubAdvance = audioPlayer.onSurahAutoAdvanced((newSurah) => {
      setOpenAtLastPage(false);
      setTargetAyah(1);
      setSurah(newSurah);
    });
    return () => unsubAdvance();
  }, [autoNextSurah]);

  // Verified word- and letter-level synchronization anchored to actual HTMLAudioElement.currentTime
  const { activeHighlight } = useRecitationSync({
    selectedSurah: surah,
    ayahs: surahData?.ayahs,
    playerSnap,
    highlightLevel: 'letter',
    uiLanguage: language,
  });

  // Track inner sheet pixel dimensions & font readiness for exact zero-scroll pagination
  const [sheetSize, setSheetSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [fontsTick, setFontsTick] = useState<number>(0);

  // Smooth touch swipe & page-turn transition state
  const [dragOffsetX, setDragOffsetX] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [pageAnim, setPageAnim] = useState<'none' | 'next' | 'prev'>('none');

  const touchStartRef = useRef<{ x: number; y: number; active: boolean } | null>(null);
  const historyPushedRef = useRef<boolean>(false);
  const closingViaPopRef = useRef<boolean>(false);
  const closedRef = useRef<boolean>(false);
  const toastTimerRef = useRef<number | null>(null);
  const innerSheetRef = useRef<HTMLDivElement>(null);
  const measureBoxRef = useRef<HTMLDivElement>(null);
  const currentAyahRef = useRef<number>(initialAyah);
  const currentSurahRef = useRef<number>(initialSurah);
  const activeSurahItemRef = useRef<HTMLButtonElement>(null);

  const theme = TONE_STYLES[tone];
  const isRtlTranslation = language === 'ar' || language === 'ur';

  const showToast = useCallback((msg: string) => {
    setInlineToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setInlineToast(null), 2200);
  }, []);

  // Lock body scroll while full-screen book is open
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Re-measure once custom Arabic font (`Amiri`) finishes loading
  useEffect(() => {
    let alive = true;
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (alive) setFontsTick((t) => t + 1);
      });
    }
    return () => {
      alive = false;
    };
  }, []);

  // Observe exact inner book page content box size
  useLayoutEffect(() => {
    const el = innerSheetRef.current;
    if (!el) return;

    const updateSize = () => {
      const style = window.getComputedStyle(el);
      const padX = parseFloat(style.paddingLeft || '0') + parseFloat(style.paddingRight || '0');
      const padY = parseFloat(style.paddingTop || '0') + parseFloat(style.paddingBottom || '0');
      const w = Math.max(120, Math.floor(el.clientWidth - padX));
      const h = Math.max(140, Math.floor(el.clientHeight - padY));
      setSheetSize((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
    };

    updateSize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateSize) : null;
    ro?.observe(el);
    const onResize = () => {
      updateSize();
      if (!hasSavedPaperFontSize()) {
        setFontSize(getResponsiveDefaultPaperFontSize(window.innerWidth, window.innerHeight));
      }
    };
    window.addEventListener('resize', onResize);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, [controlsVisible]);

  // Adaptive line-height for compact viewports so mobile & desktop stay comfortably zero-scroll
  const isCompactSheetHeight = sheetSize.h > 0 && sheetSize.h < 460;
  const mushafLineHeight = isCompactSheetHeight ? 1.85 : 2.0;
  const transLineHeight = isCompactSheetHeight ? 1.75 : 1.9;

  // Fetch Surah (all 114 supported via IndexedDB-backed QuranEnc adapter)
  const loadSurah = useCallback(
    async (surahNum: number, signal?: AbortSignal) => {
      setLoading(true);
      setLoadFailed(false);
      setPages([]);
      try {
        const record = await fetchQuranSurah(translationKey, surahNum, { signal });
        if (signal?.aborted) return;
        setSurahData(record);
        setLoading(false);
      } catch {
        if (signal?.aborted) return;
        setLoading(false);
        setLoadFailed(true);
      }
    },
    [translationKey]
  );

  useEffect(() => {
    const ctrl = new AbortController();
    void loadSurah(surah, ctrl.signal);
    return () => ctrl.abort();
  }, [surah, loadSurah]);

  const surahMeta = getSurahMeta(surah);
  const localizedSurahName = formatSurahName(surah, language);
  const showBismillahOnPage1 = useMemo(() => {
    const first = surahData?.ayahs?.[0];
    if (!first) return false;
    return surah !== 1 && surah !== 9 && !first.arabicText.trim().startsWith('بِسْمِ');
  }, [surahData, surah]);

  // Exact DOM-measured pagination -> GUARANTEES ZERO vertical scrolling!
  useLayoutEffect(() => {
    if (!surahData?.ayahs?.length || sheetSize.w <= 0 || sheetSize.h <= 0) return;
    const measureEl = measureBoxRef.current;
    if (!measureEl) return;

    measureEl.style.width = `${sheetSize.w}px`;

    // Reserve clean bottom space for the tiny page number footer inside the frame
    const footerReserve = 28;
    const maxBodyH = Math.max(120, sheetSize.h - footerReserve);

    // Measure Page 1 Surah banner + Bismillah height accurately
    let page1HeaderH = 0;
    if (surahMeta) {
      measureEl.textContent = '';
      const banner = document.createElement('div');
      banner.className = 'mb-3 rounded-xl border px-3 py-2 text-center';
      const titleAr = document.createElement('div');
      titleAr.dir = 'rtl';
      titleAr.lang = 'ar';
      titleAr.className = 'font-amiri text-xl sm:text-2xl font-bold leading-snug';
      titleAr.textContent = `سُورَةُ ${surahMeta.nameAr}`;
      const sub = document.createElement('div');
      sub.className = 'text-[10px] font-medium mt-0.5';
      sub.textContent = `${surahMeta.number}. ${localizedSurahName} · ${surahMeta.ayahs}`;
      banner.appendChild(titleAr);
      banner.appendChild(sub);
      measureEl.appendChild(banner);

      if (showBismillahOnPage1) {
        const bism = document.createElement('div');
        bism.dir = 'rtl';
        bism.lang = 'ar';
        bism.className = 'font-amiri text-lg sm:text-xl text-center mb-3 leading-relaxed';
        bism.textContent = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
        measureEl.appendChild(bism);
      }

      page1HeaderH = Math.ceil(measureEl.scrollHeight) + 6;
    }

    const nextPages = paginateSegmentsByMeasure(surahData.ayahs, (candidateSegs, isFirstPage) => {
      renderMeasureNodes(
        measureEl,
        candidateSegs,
        showTranslation,
        fontSize,
        isRtlTranslation,
        mushafLineHeight,
        transLineHeight
      );
      const allowedH = isFirstPage ? Math.max(72, maxBodyH - page1HeaderH) : maxBodyH;
      return measureEl.scrollHeight <= allowedH;
    });

    measureEl.textContent = '';
    setPages(nextPages);
  }, [
    surahData,
    sheetSize.w,
    sheetSize.h,
    fontSize,
    showTranslation,
    fontsTick,
    surahMeta,
    localizedSurahName,
    showBismillahOnPage1,
    isRtlTranslation,
    mushafLineHeight,
    transLineHeight,
  ]);

  // Restore exact reading position whenever pagination finishes or Surah changes
  useEffect(() => {
    if (pages.length === 0) return;
    if (openAtLastPage) {
      setPageIndex(pages.length - 1);
      setOpenAtLastPage(false);
    } else {
      const idx = findSegmentPageIndexForAyah(pages, targetAyah);
      setPageIndex(Math.max(0, Math.min(pages.length - 1, idx)));
    }
  }, [pages, targetAyah, openAtLastPage]);

  const currentPageSegments = pages[pageIndex] || [];
  const firstAyahOnPage = currentPageSegments[0]?.ayah.aya ?? 1;

  useEffect(() => {
    currentSurahRef.current = surah;
    currentAyahRef.current = firstAyahOnPage;
  }, [surah, firstAyahOnPage]);

  const handleToggleTranslation = useCallback(() => {
    setTargetAyah(firstAyahOnPage);
    setShowTranslation((prev) => {
      const next = !prev;
      savePaperShowTranslation(next);
      return next;
    });
  }, [firstAyahOnPage]);

  const handleFontDelta = useCallback(
    (delta: number) => {
      setTargetAyah(firstAyahOnPage);
      setFontSize((prev) => {
        const next = Math.max(18, Math.min(40, prev + delta));
        savePaperFontSize(next);
        return next;
      });
    },
    [firstAyahOnPage]
  );

  const handleCycleTone = useCallback(() => {
    setTone((prev) => {
      const next: PaperTone = prev === 'paper' ? 'sepia' : prev === 'sepia' ? 'night' : 'paper';
      savePaperTone(next);
      return next;
    });
  }, []);

  const finishClose = useCallback(() => {
    if (closedRef.current) return;
    closedRef.current = true;
    onClose(currentSurahRef.current, currentAyahRef.current);
  }, [onClose]);

  const handleRequestBack = useCallback(() => {
    if (pickerOpen) {
      setPickerOpen(false);
      return;
    }
    if (historyPushedRef.current && window.history?.state?.quranPaperMode) {
      window.history.back();
      return;
    }
    finishClose();
  }, [pickerOpen, finishClose]);

  const handleRequestHome = useCallback(() => {
    if (closedRef.current) return;
    closedRef.current = true;
    if (historyPushedRef.current && window.history?.state?.quranPaperMode) {
      historyPushedRef.current = false;
      window.history.replaceState(null, '', window.location.href);
    }
    onGoHome();
  }, [onGoHome]);

  // Hook mobile hardware/browser back button cleanly into closing Paper Mode
  useEffect(() => {
    if (typeof window === 'undefined' || !window.history?.pushState) return;
    window.history.pushState({ quranPaperMode: true }, '');
    historyPushedRef.current = true;

    const onPopState = () => {
      if (closingViaPopRef.current) return;
      closingViaPopRef.current = true;
      historyPushedRef.current = false;
      finishClose();
    };

    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
    };
  }, [finishClose]);

  const triggerPageAnim = useCallback((dir: 'next' | 'prev') => {
    setPageAnim(dir);
    window.setTimeout(() => setPageAnim('none'), 210);
  }, []);

  const goNextPage = useCallback(() => {
    if (loading || pages.length === 0 || pickerOpen) return;
    if (pageIndex < pages.length - 1) {
      const nextIdx = pageIndex + 1;
      setPageIndex(nextIdx);
      setTargetAyah(pages[nextIdx]?.[0]?.ayah.aya ?? 1);
      triggerPageAnim('next');
      return;
    }
    if (surah < 114) {
      setOpenAtLastPage(false);
      setTargetAyah(1);
      setSurah((sNum) => sNum + 1);
      triggerPageAnim('next');
    }
  }, [loading, pages, pageIndex, surah, pickerOpen, triggerPageAnim]);

  const goPrevPage = useCallback(() => {
    if (loading || pages.length === 0 || pickerOpen) return;
    if (pageIndex > 0) {
      const prevIdx = pageIndex - 1;
      setPageIndex(prevIdx);
      setTargetAyah(pages[prevIdx]?.[0]?.ayah.aya ?? 1);
      triggerPageAnim('prev');
      return;
    }
    if (surah > 1) {
      setOpenAtLastPage(true);
      setTargetAyah(1);
      setSurah((sNum) => sNum - 1);
      triggerPageAnim('prev');
    }
  }, [loading, pages, pageIndex, surah, pickerOpen, triggerPageAnim]);

  const toggleMarkerAt = useCallback(
    (ayaNum: number) => {
      const isExactSame = marker && marker.surah === surah && marker.ayah === ayaNum;
      if (isExactSame) {
        clearQuranPaperMarker();
        setMarker(null);
        onMarkerChange?.(null);
        showToast(s.bookmarkRemovedToast);
        return;
      }
      const saved = saveQuranPaperMarker({ surah, ayah: ayaNum, translationKey });
      setMarker(saved);
      onMarkerChange?.(saved);
      const refLabel = formatQuranContinueRef(surah, ayaNum, language, useLocalDigits);
      showToast(`${s.bookmarkSavedToast}: ${refLabel}`);
    },
    [marker, surah, translationKey, onMarkerChange, showToast, s, language, useLocalDigits]
  );

  const isMarkerOnCurrentPage = useMemo(() => {
    if (!marker || marker.surah !== surah) return false;
    return currentPageSegments.some((seg) => seg.ayah.aya === marker.ayah);
  }, [marker, surah, currentPageSegments]);

  const handleHeaderBookmarkClick = useCallback(() => {
    if (isMarkerOnCurrentPage && marker) {
      toggleMarkerAt(marker.ayah);
    } else {
      toggleMarkerAt(firstAyahOnPage);
    }
  }, [isMarkerOnCurrentPage, marker, toggleMarkerAt, firstAyahOnPage]);

  const handleJumpToMarker = useCallback(() => {
    if (!marker) return;
    setOpenAtLastPage(false);
    setTargetAyah(marker.ayah);
    if (marker.surah !== surah) {
      setSurah(marker.surah);
    } else if (pages.length > 0) {
      setPageIndex(findSegmentPageIndexForAyah(pages, marker.ayah));
    }
  }, [marker, surah, pages]);

  const handleSelectSurahFromPicker = useCallback((sNum: number, ayahNum = 1) => {
    setPickerOpen(false);
    setOpenAtLastPage(false);
    setTargetAyah(ayahNum);
    if (sNum !== surah) {
      setSurah(sNum);
    } else if (pages.length > 0) {
      setPageIndex(findSegmentPageIndexForAyah(pages, ayahNum));
    }
  }, [surah, pages]);

  // Auto-scroll active Surah into view inside picker
  useEffect(() => {
    if (pickerOpen && pickerTab === 'surah') {
      requestAnimationFrame(() => {
        activeSurahItemRef.current?.scrollIntoView({ block: 'center' });
      });
    }
  }, [pickerOpen, pickerTab]);

  // Desktop keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleRequestBack();
      } else if (!pickerOpen && e.key === 'ArrowLeft') {
        goNextPage();
      } else if (!pickerOpen && e.key === 'ArrowRight') {
        goPrevPage();
      } else if (!pickerOpen && (e.key === 'b' || e.key === 'B')) {
        handleHeaderBookmarkClick();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleRequestBack, pickerOpen, goNextPage, goPrevPage, handleHeaderBookmarkClick]);

  // Natural book touch swipe handlers (Swipe right -> Next Page in RTL Arabic Quran)
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (pickerOpen || e.touches.length !== 1) return;
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY, active: false };
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const st = touchStartRef.current;
    if (!st || pickerOpen || e.touches.length !== 1) return;
    const t = e.touches[0];
    const dx = t.clientX - st.x;
    const dy = t.clientY - st.y;
    if (!st.active) {
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.15) {
        st.active = true;
        setIsDragging(true);
      } else if (Math.abs(dy) > 18) {
        touchStartRef.current = null;
        return;
      }
    }
    if (st.active) {
      setDragOffsetX(Math.max(-88, Math.min(88, dx * 0.52)));
    }
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const st = touchStartRef.current;
    touchStartRef.current = null;
    setIsDragging(false);
    setDragOffsetX(0);
    if (!st || !st.active || e.changedTouches.length !== 1) return;

    const dx = e.changedTouches[0].clientX - st.x;
    if (dx > 42) {
      goNextPage();
    } else if (dx < -42) {
      goPrevPage();
    }
  };

  const handlePaperClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button') || target.closest('select') || target.closest('input')) return;
    if (selectedAyahMenu !== null) {
      setSelectedAyahMenu(null);
      return;
    }
    const sel = typeof window !== 'undefined' ? window.getSelection() : null;
    if (sel && sel.toString().trim().length > 0) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / Math.max(1, rect.width);

    // Tap left/right edges to turn pages (RTL Mushaf flow), tap center to toggle chrome
    if (relX < 0.24) {
      goNextPage();
    } else if (relX > 0.76) {
      goPrevPage();
    } else {
      setControlsVisible((v) => !v);
    }
  };

  // Start / toggle verified Quran audio recitation from any Ayah
  const handlePlayFromAyah = useCallback(
    async (startAyah: number, overrideReciter?: string) => {
      if (!surahData?.ayahs?.length) return;
      const useReciter = overrideReciter || reciterId;

      if (
        !overrideReciter &&
        playerSnap?.track?.sura === surah &&
        playerSnap?.track?.aya === startAyah &&
        playerSnap?.isPlaying
      ) {
        audioPlayer.pause();
        return;
      }

      setAudioBusy(true);
      try {
        let continuousMeta = null;
        let startSeekSec = 0;
        const resolved = await resolveSynchronizedSurahTrack({
          sura: surah,
          reciterId: useReciter,
          startAyah,
          uiLanguage: language,
        });
        if (resolved) {
          continuousMeta = resolved.meta;
          if (startAyah > 1) {
            const timings = await fetchMp3QuranAyahTimingsFull(resolved.meta);
            const entry = timings?.find((a) => a.ayah === startAyah);
            if (entry) startSeekSec = entry.startMs / 1000;
          }
        }

        const { tracks, notice } = buildQuranPlaybackQueue({
          sura: surah,
          ayahs: surahData.ayahs,
          startAyah,
          playbackMode: 'arabic',
          reciterId: useReciter,
          translationKey,
          translationLanguage: language,
          uiLanguage: language,
          continuousMeta,
          continuousStartSeekSec: startSeekSec,
        });

        if (tracks.length === 0) {
          showToast(notice || s.audioUnavailable);
          return;
        }

        await audioPlayer.playQueue(tracks, 0, {
          notice,
          autoScroll: true,
          autoNext,
          autoNextSurah,
        });
      } catch {
        showToast(s.audioUnavailable);
      } finally {
        setAudioBusy(false);
      }
    },
    [
      surahData,
      reciterId,
      playerSnap,
      surah,
      language,
      translationKey,
      autoNext,
      autoNextSurah,
      showToast,
      s.audioUnavailable,
    ]
  );

  const isThisSurahAudioActive = Boolean(
    playerSnap?.track && playerSnap.track.sura === surah
  );
  const isThisSurahPlaying = isThisSurahAudioActive && Boolean(playerSnap?.isPlaying);
  const activePlayingAyah =
    activeHighlight && activeHighlight.effectiveLevel !== 'off'
      ? activeHighlight.ayah
      : isThisSurahAudioActive
      ? playerSnap?.track?.aya ?? null
      : null;
  const hasWordLevelHighlight = Boolean(
    activeHighlight &&
      (activeHighlight.effectiveLevel === 'word' || activeHighlight.effectiveLevel === 'letter') &&
      activeHighlight.wordRange
  );

  // Auto-turn page when live audio advances to an ayah OR word on another page (handles split long ayahs!)
  useEffect(() => {
    if (!isThisSurahPlaying || !activePlayingAyah || pages.length === 0) return;
    const wordRange =
      activeHighlight && activeHighlight.ayah === activePlayingAyah
        ? activeHighlight.wordRange
        : null;
    const idx = findSegmentPageIndexForHighlight(pages, activePlayingAyah, wordRange);
    if (idx !== pageIndex) {
      setPageIndex(idx);
      setTargetAyah(activePlayingAyah);
      triggerPageAnim(idx > pageIndex ? 'next' : 'prev');
    }
  }, [
    isThisSurahPlaying,
    activePlayingAyah,
    activeHighlight,
    pages,
    pageIndex,
    triggerPageAnim,
  ]);

  const handleHeaderAudioToggle = useCallback(() => {
    if (isThisSurahPlaying) {
      audioPlayer.pause();
      return;
    }
    if (isThisSurahAudioActive) {
      audioPlayer.resume();
      return;
    }
    void handlePlayFromAyah(firstAyahOnPage);
  }, [isThisSurahPlaying, isThisSurahAudioActive, handlePlayFromAyah, firstAyahOnPage]);

  const filteredSurahs = useMemo(() => {
    const raw = pickerQuery.trim();
    if (!raw) return SURAHS_META;
    const q = raw.toLowerCase();
    const qDigits = normalizeQueryDigits(raw);
    return SURAHS_META.filter(
      (item) =>
        String(item.number).includes(qDigits) ||
        item.nameEn.toLowerCase().includes(q) ||
        item.nameBn.toLowerCase().includes(q) ||
        item.nameAr.includes(raw)
    );
  }, [pickerQuery]);

  const pageCount = Math.max(1, pages.length);
  const pageDisplay = `${s.pageLabel} ${localizeDigits(pageIndex + 1, language, useLocalDigits)} / ${localizeDigits(pageCount, language, useLocalDigits)}`;
  const canGoNext = pageIndex < pages.length - 1 || surah < 114;
  const canGoPrev = pageIndex > 0 || surah > 1;
  const markerElsewhere = Boolean(marker && !isMarkerOnCurrentPage);

  const animClass =
    pageAnim === 'next'
      ? 'translate-x-2.5 opacity-85'
      : pageAnim === 'prev'
      ? '-translate-x-2.5 opacity-85'
      : 'translate-x-0 opacity-100';

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={s.entryLabel}
      className={`fixed inset-0 z-[70] h-[100dvh] w-screen overflow-hidden flex flex-col select-none transition-colors duration-200 ${theme.shell} ${theme.ink}`}
      style={{
        paddingTop: 'env(safe-area-inset-top, 0px)',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      {/* Hidden offscreen DOM layout mirror matching exact sheet typography for 0-scroll pagination */}
      <div
        ref={measureBoxRef}
        aria-hidden="true"
        className="pointer-events-none fixed -left-[9999px] top-0 invisible opacity-0 overflow-visible"
      />

      {/* Subtle always-reachable top-left Back arrow when chrome is auto-hidden */}
      {!controlsVisible && (
        <button
          type="button"
          onClick={handleRequestBack}
          aria-label={s.back}
          title={s.back}
          className={`fixed start-3 z-[80] w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-sm border opacity-65 hover:opacity-100 transition-opacity cursor-pointer ${theme.chrome}`}
          style={{ top: 'calc(0.65rem + env(safe-area-inset-top, 0px))' }}
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
        </button>
      )}

      {/* Minimal Top Bar */}
      <header
        className={`relative z-30 flex items-center justify-between gap-1.5 px-2 sm:px-4 h-12 border-b transition-all duration-200 shrink-0 ${theme.chrome} ${
          controlsVisible
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 -translate-y-full pointer-events-none h-0 overflow-hidden border-0'
        }`}
      >
        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={handleRequestBack}
            aria-label={s.back}
            title={s.back}
            className={`min-h-[38px] min-w-[36px] inline-flex items-center justify-center rounded-xl transition-colors cursor-pointer ${theme.btnHover}`}
          >
            <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
          </button>
          <button
            type="button"
            onClick={handleRequestHome}
            aria-label={s.home}
            title={s.home}
            className={`min-h-[38px] min-w-[36px] inline-flex items-center justify-center rounded-xl transition-colors cursor-pointer ${theme.btnHover}`}
          >
            <Home className="w-4 h-4" />
          </button>
        </div>

        {/* Center Clickable Surah / Juz Book Picker Trigger */}
        <button
          type="button"
          onClick={() => {
            setPickerQuery('');
            setPickerOpen((v) => !v);
          }}
          aria-expanded={pickerOpen}
          title={s.surahPickerTitle}
          className={`min-w-0 max-w-[52%] px-2 py-1 rounded-xl flex flex-col items-center justify-center cursor-pointer transition-colors ${theme.btnHover}`}
        >
          <span className="inline-flex items-center gap-1 max-w-full text-xs sm:text-sm font-bold leading-tight">
            <span className="truncate">
              {localizeDigits(surah, language, useLocalDigits)}. {localizedSurahName}
            </span>
            <ChevronDown className={`w-3.5 h-3.5 shrink-0 opacity-70 transition-transform ${pickerOpen ? 'rotate-180' : ''}`} />
          </span>
          <span className={`text-[10px] leading-tight truncate ${theme.muted}`} title={s.pageDisclaimer}>
            {pageDisplay}
          </span>
        </button>

        {/* Right Controls: Audio | Translation | Tone | Marker Ribbon */}
        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={handleHeaderAudioToggle}
            disabled={audioBusy || loading}
            aria-pressed={isThisSurahPlaying}
            title={isThisSurahPlaying ? s.pauseAudio : s.playAudio}
            aria-label={isThisSurahPlaying ? s.pauseAudio : s.playAudio}
            className={`min-h-[36px] min-w-[34px] inline-flex items-center justify-center rounded-xl transition-colors cursor-pointer disabled:opacity-50 ${
              isThisSurahPlaying ? 'bg-emerald-700 text-white' : theme.btnHover
            }`}
          >
            {isThisSurahPlaying ? (
              <Pause className="w-4 h-4" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={handleToggleTranslation}
            aria-pressed={showTranslation}
            title={s.translationToggle}
            aria-label={s.translationToggle}
            className={`min-h-[36px] px-1.5 sm:px-2 inline-flex items-center gap-1 rounded-xl text-[11px] font-semibold transition-colors cursor-pointer ${
              showTranslation ? 'bg-emerald-700 text-white' : theme.btnHover
            }`}
          >
            <Languages className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">{s.translationToggle}</span>
          </button>

          <button
            type="button"
            onClick={handleCycleTone}
            title={`${s.paperTone}: ${
              tone === 'paper' ? s.tonePaper : tone === 'sepia' ? s.toneSepia : s.toneNight
            }`}
            aria-label={s.paperTone}
            className={`min-h-[36px] min-w-[34px] inline-flex items-center justify-center rounded-xl transition-colors cursor-pointer ${theme.btnHover}`}
          >
            {tone === 'night' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={handleHeaderBookmarkClick}
            aria-pressed={isMarkerOnCurrentPage}
            title={isMarkerOnCurrentPage ? s.bookmarkRemove : s.bookmarkSet}
            aria-label={isMarkerOnCurrentPage ? s.bookmarkRemove : s.bookmarkSet}
            className={`min-h-[36px] min-w-[34px] inline-flex items-center justify-center rounded-xl transition-colors cursor-pointer ${
              isMarkerOnCurrentPage
                ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-500/15'
                : theme.btnHover
            }`}
          >
            <Bookmark
              className="w-4 h-4"
              fill={isMarkerOnCurrentPage ? 'currentColor' : 'none'}
            />
          </button>
        </div>
      </header>

      {/* Main Zero-Scroll Book Page Area */}
      <div
        className="relative flex-1 min-h-0 flex items-center justify-center px-2 py-1.5 sm:px-4 sm:py-3 overflow-hidden"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onClick={handlePaperClick}
      >
        {/* Subtle Desktop Edge Navigation (RTL Mushaf Flow: Left = Next Page, Right = Prev Page) */}
        <button
          type="button"
          onClick={goNextPage}
          disabled={!canGoNext}
          aria-label={pageIndex < pages.length - 1 ? s.nextPage : s.nextSurah}
          title={pageIndex < pages.length - 1 ? s.nextPage : s.nextSurah}
          className={`hidden md:flex fixed start-3 top-1/2 -translate-y-1/2 z-20 w-10 h-16 rounded-2xl items-center justify-center border transition-all cursor-pointer disabled:opacity-20 disabled:cursor-default ${theme.chrome} ${theme.btnHover} ${
            controlsVisible ? 'opacity-80 hover:opacity-100' : 'opacity-20 hover:opacity-90'
          }`}
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={goPrevPage}
          disabled={!canGoPrev}
          aria-label={pageIndex > 0 ? s.prevPage : s.prevSurah}
          title={pageIndex > 0 ? s.prevPage : s.prevSurah}
          className={`hidden md:flex fixed end-3 top-1/2 -translate-y-1/2 z-20 w-10 h-16 rounded-2xl items-center justify-center border transition-all cursor-pointer disabled:opacity-20 disabled:cursor-default ${theme.chrome} ${theme.btnHover} ${
            controlsVisible ? 'opacity-80 hover:opacity-100' : 'opacity-20 hover:opacity-90'
          }`}
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Ornamental Printed Mushaf Page Sheet — STRICTLY NO VERTICAL SCROLL */}
        <article
          style={{
            transform: isDragging ? `translateX(${dragOffsetX}px)` : undefined,
          }}
          className={`relative w-full max-w-2xl lg:max-w-3xl h-full overflow-hidden rounded-2xl border-2 shadow-xl shadow-black/12 p-1.5 sm:p-2.5 flex flex-col transition-all ${
            isDragging ? 'duration-0' : 'duration-200'
          } ${theme.paper} ${theme.outerBorder} ${animClass}`}
        >
          {/* Classic Bookmark Ribbon Marker hanging down from top edge */}
          {isMarkerOnCurrentPage && (
            <div
              aria-label={s.markerBadge}
              title={`${s.markerBadge}: ${formatQuranContinueRef(
                marker!.surah,
                marker!.ayah,
                language,
                useLocalDigits
              )}`}
              className="pointer-events-none absolute -top-0.5 end-5 sm:end-8 z-20 flex flex-col items-center drop-shadow-md"
            >
              <div
                className="w-5 sm:w-6 h-8 sm:h-11 bg-gradient-to-b from-emerald-700 to-emerald-800 border-x border-amber-400/60"
                style={{
                  clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 76%, 0 100%)',
                }}
              />
            </div>
          )}

          {/* Inner Ornamental Frame — overflow-hidden guarantees pure book-page feel */}
          <div
            ref={innerSheetRef}
            className={`flex-1 min-h-0 overflow-hidden rounded-xl border px-3.5 py-3 sm:px-7 sm:py-5 flex flex-col ${theme.innerBorder}`}
          >
            {loading || (surahData?.ayahs?.length && pages.length === 0) ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-2 text-center">
                <BookOpen className={`w-7 h-7 animate-pulse ${theme.accent}`} />
                <p className={`text-sm font-medium ${theme.muted}`}>{s.loadingSurah}</p>
              </div>
            ) : loadFailed ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center px-4">
                <p className={`text-sm max-w-xs leading-relaxed ${theme.muted}`}>{s.loadError}</p>
                <button
                  type="button"
                  onClick={() => void loadSurah(surah)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[42px] rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>{s.retry}</span>
                </button>
              </div>
            ) : (
              <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
                {/* Surah Ornamental Banner on Page 1 */}
                {pageIndex === 0 && surahMeta && (
                  <div className={`mb-3 rounded-xl border px-3 py-2 text-center shrink-0 ${theme.bannerBg}`}>
                    <div
                      dir="rtl"
                      lang="ar"
                      className="font-amiri text-xl sm:text-2xl font-bold leading-snug"
                    >
                      سُورَةُ {surahMeta.nameAr}
                    </div>
                    <div className={`text-[10px] font-medium mt-0.5 ${theme.muted}`}>
                      {localizeDigits(surahMeta.number, language, useLocalDigits)}.{' '}
                      {localizedSurahName} ·{' '}
                      {localizeDigits(surahMeta.ayahs, language, useLocalDigits)}
                    </div>
                  </div>
                )}

                {/* Bismillah header (omitted for Surah 1 where it is Ayah 1, and Surah 9) */}
                {showBismillahOnPage1 && pageIndex === 0 && (
                  <div
                    dir="rtl"
                    lang="ar"
                    className="font-amiri text-lg sm:text-xl text-center mb-3 leading-relaxed opacity-95 shrink-0"
                  >
                    بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
                  </div>
                )}

                {/* Exact-Fit Page Body (Zero Vertical Scroll!) */}
                <div className="flex-1 min-h-0 overflow-hidden flex flex-col justify-start">
                  {!showTranslation ? (
                    <div
                      dir="rtl"
                      lang="ar"
                      style={{
                        fontSize: `${fontSize}px`,
                        lineHeight: mushafLineHeight,
                      }}
                      className="font-amiri text-justify [text-align-last:center] select-text tracking-normal"
                    >
                      {currentPageSegments.map((seg) => {
                        const isMarkedAyah =
                          marker &&
                          marker.surah === surah &&
                          marker.ayah === seg.ayah.aya;
                        const isRecitedAyah = activePlayingAyah === seg.ayah.aya;
                        return (
                          <span
                            key={seg.key}
                            className={`inline rounded-md transition-colors ${
                              isRecitedAyah && !hasWordLevelHighlight
                                ? 'bg-emerald-500/15'
                                : ''
                            }`}
                          >
                            <PaperWordHighlight
                              seg={seg}
                              tone={tone}
                              highlight={isRecitedAyah ? activeHighlight : null}
                              mode="inline"
                              fontSizePx={fontSize}
                              lineHeight={mushafLineHeight}
                            />{' '}
                            {seg.isLastOfAyah ? (
                              <button
                                type="button"
                                onClick={(ev) => {
                                  ev.stopPropagation();
                                  setSelectedAyahMenu((prev) =>
                                    prev === seg.ayah.aya ? null : seg.ayah.aya
                                  );
                                }}
                                aria-label={`${
                                  isMarkedAyah ? s.bookmarkRemove : s.bookmarkSet
                                } ${seg.ayah.sura}:${seg.ayah.aya}`}
                                title={s.playFromAyah}
                                className={`inline-flex items-center justify-center align-middle mx-1 px-1.5 rounded-full text-[0.7em] leading-none cursor-pointer transition-colors ${
                                  isMarkedAyah
                                    ? theme.markerHighlight
                                    : `${theme.accent} hover:opacity-75`
                                }`}
                              >
                                ﴿{toArabicIndicDigits(seg.ayah.aya)}﴾
                              </button>
                            ) : (
                              <span
                                aria-hidden="true"
                                className={`inline-flex items-center justify-center align-middle mx-1 text-[0.7em] leading-none ${theme.muted}`}
                              >
                                ⋯
                              </span>
                            )}{' '}
                          </span>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3">
                      {currentPageSegments.map((seg, idx) => {
                        const isMarkedAyah =
                          marker &&
                          marker.surah === surah &&
                          marker.ayah === seg.ayah.aya;
                        const isRecitedAyah = activePlayingAyah === seg.ayah.aya;
                        return (
                          <div
                            key={seg.key}
                            className={`${
                              idx < currentPageSegments.length - 1
                                ? `pb-2.5 border-b ${theme.innerBorder}`
                                : ''
                            } ${
                              isRecitedAyah
                                ? hasWordLevelHighlight
                                  ? 'rounded-xl p-2 -mx-2 bg-emerald-500/8'
                                  : 'rounded-xl p-2 -mx-2 bg-emerald-500/15'
                                : isMarkedAyah
                                ? 'rounded-xl p-2 -mx-2 ' + theme.markerHighlight
                                : ''
                            }`}
                          >
                            <p
                              dir="rtl"
                              lang="ar"
                              style={{ fontSize: `${fontSize}px`, lineHeight: transLineHeight }}
                              className="font-amiri text-end select-text"
                            >
                              <PaperWordHighlight
                                seg={seg}
                                tone={tone}
                                highlight={isRecitedAyah ? activeHighlight : null}
                                mode="inline"
                                fontSizePx={fontSize}
                                lineHeight={transLineHeight}
                              />{' '}
                              {seg.isLastOfAyah ? (
                                <button
                                  type="button"
                                  onClick={(ev) => {
                                    ev.stopPropagation();
                                    setSelectedAyahMenu((prev) =>
                                      prev === seg.ayah.aya ? null : seg.ayah.aya
                                    );
                                  }}
                                  aria-label={`${
                                    isMarkedAyah ? s.bookmarkRemove : s.bookmarkSet
                                  } ${seg.ayah.sura}:${seg.ayah.aya}`}
                                  title={s.playFromAyah}
                                  className={`inline-flex items-center justify-center align-middle ms-1 px-1.5 rounded-full text-[0.68em] leading-none cursor-pointer ${
                                    isMarkedAyah ? 'font-bold' : theme.accent
                                  }`}
                                >
                                  ﴿{toArabicIndicDigits(seg.ayah.aya)}﴾
                                </button>
                              ) : (
                                <span
                                  aria-hidden="true"
                                  className={`inline-flex items-center justify-center align-middle ms-1 text-[0.68em] leading-none ${theme.muted}`}
                                >
                                  ⋯
                                </span>
                              )}
                            </p>
                            {seg.translationText.trim() && (
                              <p
                                dir={isRtlTranslation ? 'rtl' : 'ltr'}
                                className={`mt-1.5 text-sm leading-relaxed select-text ${theme.muted}`}
                              >
                                {seg.translationText}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Tiny Bottom In-Page Reference (Reserved height inside frame) */}
                <div className={`pt-2 shrink-0 text-center text-[10px] font-medium ${theme.muted}`}>
                  {pageDisplay}
                </div>
              </div>
            )}
          </div>
        </article>

        {/* Blur-Backed In-Book 114 Surah / 30 Juz Jump Picker */}
        {pickerOpen && (
          <>
            <div
              aria-hidden="true"
              onClick={() => setPickerOpen(false)}
              className="fixed inset-0 z-40 bg-slate-950/30 dark:bg-slate-950/55 backdrop-blur-[3px]"
            />
            <div
              role="dialog"
              aria-label={s.surahPickerTitle}
              className={`fixed inset-x-3 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:w-80 z-50 rounded-2xl border shadow-2xl flex flex-col max-h-[68dvh] overflow-hidden ${theme.pickerBg}`}
              style={{ top: 'calc(3.5rem + env(safe-area-inset-top, 0px))' }}
            >
              <div className={`p-2.5 border-b flex items-center gap-2 shrink-0 ${theme.innerBorder}`}>
                <div className="flex-1 flex gap-1">
                  <button
                    type="button"
                    onClick={() => setPickerTab('surah')}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                      pickerTab === 'surah'
                        ? 'bg-emerald-700 text-white'
                        : theme.btnHover
                    }`}
                  >
                    {s.surahTab}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPickerTab('juz')}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                      pickerTab === 'juz'
                        ? 'bg-emerald-700 text-white'
                        : theme.btnHover
                    }`}
                  >
                    {s.juzTab}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setPickerOpen(false)}
                  aria-label={s.back}
                  className={`p-1.5 rounded-lg cursor-pointer ${theme.btnHover}`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {pickerTab === 'surah' && (
                <div className={`p-2 border-b shrink-0 ${theme.innerBorder}`}>
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 opacity-50 absolute start-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      autoFocus
                      type="text"
                      value={pickerQuery}
                      onChange={(e) => setPickerQuery(e.target.value)}
                      placeholder={s.searchSurah}
                      className="w-full ps-8 pe-3 py-1.5 rounded-xl bg-black/5 dark:bg-white/10 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                    />
                  </div>
                </div>
              )}

              <div role="listbox" className="overflow-y-auto overscroll-contain p-1.5 space-y-0.5">
                {pickerTab === 'surah'
                  ? filteredSurahs.map((item) => {
                      const selected = item.number === surah;
                      const numLabel = localizeDigits(item.number, language, useLocalDigits);
                      return (
                        <button
                          key={item.number}
                          ref={selected ? activeSurahItemRef : undefined}
                          type="button"
                          role="option"
                          aria-selected={selected}
                          onClick={() => handleSelectSurahFromPicker(item.number, 1)}
                          className={`w-full min-h-[42px] px-2.5 py-1.5 rounded-xl flex items-center justify-between gap-2 text-start text-sm cursor-pointer transition-colors ${
                            selected ? theme.markerHighlight + ' font-bold' : theme.btnHover
                          }`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <span className="w-4 shrink-0 flex items-center justify-center" aria-hidden="true">
                              {selected && <Check className="w-4 h-4" />}
                            </span>
                            <span className="tabular-nums shrink-0">{numLabel}.</span>
                            <span className="truncate">{formatSurahName(item.number, language)}</span>
                          </span>
                          {language !== 'ar' && (
                            <span dir="rtl" lang="ar" className={`font-amiri text-base shrink-0 ${theme.accent}`}>
                              {item.nameAr}
                            </span>
                          )}
                        </button>
                      );
                    })
                  : JUZ_STARTS.map((j) => {
                      const meta = getSurahMeta(j.surah);
                      return (
                        <button
                          key={j.juz}
                          type="button"
                          role="option"
                          aria-selected={false}
                          onClick={() => handleSelectSurahFromPicker(j.surah, j.ayah)}
                          className={`w-full min-h-[42px] px-3 py-1.5 rounded-xl flex items-center justify-between gap-2 text-start text-sm cursor-pointer ${theme.btnHover}`}
                        >
                          <span className="font-semibold">
                            {formatJuzLabel(j.juz, language, useLocalDigits)}
                          </span>
                          <span className={`text-xs truncate ${theme.muted}`}>
                            {meta ? formatSurahName(j.surah, language) : j.surah} ·{' '}
                            {localizeDigits(`${j.surah}:${j.ayah}`, language, useLocalDigits)}
                          </span>
                        </button>
                      );
                    })}
              </div>
            </div>
          </>
        )}

        {/* Floating Ayah Quick Action Pill (Play from here / Bookmark Marker) */}
        {selectedAyahMenu !== null && (
          <div
            role="menu"
            aria-label={`${surah}:${selectedAyahMenu}`}
            className={`fixed bottom-16 left-1/2 -translate-x-1/2 z-[86] flex items-center gap-1.5 px-2.5 py-1.5 rounded-2xl border shadow-xl ${theme.chrome}`}
          >
            <span className="text-xs font-bold tabular-nums px-1.5">
              {localizeDigits(`${surah}:${selectedAyahMenu}`, language, useLocalDigits)}
            </span>
            <button
              type="button"
              onClick={() => {
                const aNum = selectedAyahMenu;
                setSelectedAyahMenu(null);
                void handlePlayFromAyah(aNum);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{s.playFromAyah}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                const aNum = selectedAyahMenu;
                setSelectedAyahMenu(null);
                toggleMarkerAt(aNum);
              }}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-current/20 text-xs font-semibold cursor-pointer whitespace-nowrap ${theme.btnHover}`}
            >
              <Bookmark
                className="w-3.5 h-3.5"
                fill={
                  marker && marker.surah === surah && marker.ayah === selectedAyahMenu
                    ? 'currentColor'
                    : 'none'
                }
              />
              <span>{s.markerBadge}</span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedAyahMenu(null)}
              aria-label={s.back}
              className={`p-1.5 rounded-lg cursor-pointer ${theme.btnHover}`}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Subtle Floating Marker Confirmation Toast */}
        {inlineToast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-28 left-1/2 -translate-x-1/2 z-[85] px-4 py-2 rounded-full bg-emerald-800 text-white text-xs font-semibold shadow-lg whitespace-nowrap"
          >
            {inlineToast}
          </div>
        )}
      </div>

      {/* Slim Active Audio Recitation Bar (visible when audio is loaded for this Surah) */}
      {isThisSurahAudioActive && playerSnap && (
        <div
          className={`relative z-20 border-t px-2.5 sm:px-4 h-10 flex items-center justify-between gap-2 text-xs shrink-0 ${theme.chrome}`}
        >
          <button
            type="button"
            onClick={handleHeaderAudioToggle}
            aria-label={isThisSurahPlaying ? s.pauseAudio : s.playAudio}
            className="w-7 h-7 rounded-full bg-emerald-700 text-white flex items-center justify-center shrink-0 cursor-pointer"
          >
            {isThisSurahPlaying ? (
              <Pause className="w-3.5 h-3.5" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-current ms-0.5" />
            )}
          </button>

          <span className="font-semibold tabular-nums shrink-0">
            {localizeDigits(
              `${surah}:${playerSnap.track?.aya || 1}`,
              language,
              useLocalDigits
            )}
          </span>

          <div className="flex-1 h-1 rounded-full bg-current/15 overflow-hidden min-w-[40px]">
            <div
              className="h-full bg-emerald-600 transition-all duration-300"
              style={{
                width: `${Math.min(
                  100,
                  playerSnap.duration > 0
                    ? Math.round((playerSnap.currentTime / playerSnap.duration) * 100)
                    : 0
                )}%`,
              }}
            />
          </div>

          <select
            aria-label={s.reciterLabel}
            value={reciterId}
            onChange={(e) => {
              const nextRec = e.target.value;
              setReciterId(nextRec);
              onReciterChange?.(nextRec);
              void handlePlayFromAyah(playerSnap.track?.aya || firstAyahOnPage, nextRec);
            }}
            className="bg-transparent text-[11px] font-medium max-w-[112px] sm:max-w-[160px] truncate focus:outline-none cursor-pointer"
          >
            {VERIFIED_ARABIC_RECITERS.map((r) => (
              <option key={r.id} value={r.id} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                {language === 'ar' ? r.nameAr : r.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => audioPlayer.stop()}
            aria-label={s.stopAudio}
            title={s.stopAudio}
            className={`p-1 rounded-lg cursor-pointer shrink-0 ${theme.btnHover}`}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Minimal Bottom Footer Bar (auto-hides on center tap) */}
      <footer
        className={`relative z-20 border-t px-2.5 sm:px-5 py-1.5 flex items-center justify-between gap-1.5 text-[11px] transition-all duration-200 shrink-0 ${theme.chrome} ${
          controlsVisible
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 translate-y-full pointer-events-none h-0 py-0 overflow-hidden border-0'
        }`}
      >
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={goNextPage}
            disabled={!canGoNext}
            className={`px-2 py-1 rounded-lg font-semibold inline-flex items-center gap-0.5 cursor-pointer disabled:opacity-30 ${theme.btnHover}`}
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>{pageIndex < pages.length - 1 ? s.nextPage : s.nextSurah}</span>
          </button>

          <button
            type="button"
            onClick={goPrevPage}
            disabled={!canGoPrev}
            className={`px-2 py-1 rounded-lg font-semibold inline-flex items-center gap-0.5 cursor-pointer disabled:opacity-30 ${theme.btnHover}`}
          >
            <span>{pageIndex > 0 ? s.prevPage : s.prevSurah}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {markerElsewhere && marker && (
            <button
              type="button"
              onClick={handleJumpToMarker}
              className="px-2 py-1 rounded-lg bg-emerald-700/15 text-emerald-800 dark:text-emerald-300 font-semibold inline-flex items-center gap-1 cursor-pointer hover:bg-emerald-700/25"
              title={s.jumpToMarker}
            >
              <Bookmark className="w-3 h-3" fill="currentColor" />
              <span className="tabular-nums">
                {localizeDigits(`${marker.surah}:${marker.ayah}`, language, useLocalDigits)}
              </span>
            </button>
          )}

          {/* Subtle − / + font size adjustment (auto-reflows pages with 0 scroll!) */}
          <div className="inline-flex items-center rounded-lg border border-current/15">
            <button
              type="button"
              onClick={() => handleFontDelta(-2)}
              aria-label={s.decreaseFont}
              title={s.decreaseFont}
              className={`px-1.5 py-1 rounded-s-lg cursor-pointer ${theme.btnHover}`}
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className={`px-1.5 tabular-nums text-[10px] font-semibold ${theme.muted}`}>
              {localizeDigits(fontSize, language, useLocalDigits)}
            </span>
            <button
              type="button"
              onClick={() => handleFontDelta(2)}
              aria-label={s.increaseFont}
              title={s.increaseFont}
              className={`px-1.5 py-1 rounded-e-lg cursor-pointer ${theme.btnHover}`}
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </footer>
    </div>,
    document.body
  );
};
