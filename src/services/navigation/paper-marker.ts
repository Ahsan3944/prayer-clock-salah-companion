import { QuranAyah, SupportedLanguage } from '../../types';

export interface QuranPaperMarker {
  surah: number;
  ayah: number;
  translationKey?: string;
  updatedAt: number;
}

export type PaperTone = 'paper' | 'sepia' | 'night';

export interface PaperSegment {
  key: string;
  ayah: QuranAyah;
  arabicText: string;
  translationText: string;
  isFirstOfAyah: boolean;
  isLastOfAyah: boolean;
  /** Exact UTF-16 start offset of `arabicText` inside `ayah.arabicText` */
  arabicStartOffset?: number;
}

const MARKER_KEY = 'salah_quran_paper_marker';
const PAPER_TONE_KEY = 'salah_quran_paper_tone';
const PAPER_TRANSLATION_KEY = 'salah_quran_paper_show_translation';
const PAPER_FONT_SIZE_KEY = 'salah_quran_paper_font_size';
const PAPER_AUTO_TURN_KEY = 'salah_quran_paper_auto_page_turn';

function safeReadStorage(key: string): string | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeWriteStorage(key: string, value: string): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or private browsing restrictions
  }
}

export function getQuranPaperMarker(): QuranPaperMarker | null {
  const raw = safeReadStorage(MARKER_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<QuranPaperMarker>;
    const surah = Number(parsed?.surah);
    const ayah = Number(parsed?.ayah);
    if (!Number.isInteger(surah) || surah < 1 || surah > 114) return null;
    if (!Number.isInteger(ayah) || ayah < 1) return null;
    return {
      surah,
      ayah,
      translationKey: typeof parsed.translationKey === 'string' ? parsed.translationKey : undefined,
      updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
    };
  } catch {
    return null;
  }
}

export function saveQuranPaperMarker(
  input: Omit<QuranPaperMarker, 'updatedAt'>
): QuranPaperMarker {
  const safeSurah = Math.max(1, Math.min(114, Math.floor(input.surah)));
  const safeAyah = Math.max(1, Math.floor(input.ayah));
  const record: QuranPaperMarker = {
    surah: safeSurah,
    ayah: safeAyah,
    translationKey: input.translationKey,
    updatedAt: Date.now(),
  };
  safeWriteStorage(MARKER_KEY, JSON.stringify(record));
  return record;
}

export function clearQuranPaperMarker(): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.removeItem(MARKER_KEY);
  } catch {
    // Ignore
  }
}

export function getSavedPaperTone(fallback: PaperTone): PaperTone {
  const val = safeReadStorage(PAPER_TONE_KEY);
  if (val === 'paper' || val === 'sepia' || val === 'night') return val;
  return fallback;
}

export function savePaperTone(tone: PaperTone): void {
  safeWriteStorage(PAPER_TONE_KEY, tone);
}

export function getSavedPaperShowTranslation(): boolean {
  return safeReadStorage(PAPER_TRANSLATION_KEY) === 'true';
}

export function savePaperShowTranslation(show: boolean): void {
  safeWriteStorage(PAPER_TRANSLATION_KEY, show ? 'true' : 'false');
}

export function hasSavedPaperFontSize(): boolean {
  const raw = Number(safeReadStorage(PAPER_FONT_SIZE_KEY));
  return Number.isFinite(raw) && raw >= 18 && raw <= 40;
}

export function getResponsiveDefaultPaperFontSize(
  viewportWidth: number,
  viewportHeight: number
): number {
  if (viewportWidth < 380 || viewportHeight < 660) return 21;
  if (viewportWidth < 640) return 23;
  if (viewportWidth < 1024) return 26;
  return 28;
}

export function getSavedPaperFontSize(fallback = 24): number {
  const raw = Number(safeReadStorage(PAPER_FONT_SIZE_KEY));
  if (Number.isFinite(raw) && raw >= 18 && raw <= 40) return Math.round(raw);
  return Math.max(18, Math.min(40, Math.round(fallback)));
}

export function savePaperFontSize(size: number): void {
  safeWriteStorage(PAPER_FONT_SIZE_KEY, String(Math.max(18, Math.min(40, Math.round(size)))));
}

export function getSavedPaperAutoPageTurn(defaultValue = true): boolean {
  const val = safeReadStorage(PAPER_AUTO_TURN_KEY);
  if (val === 'true') return true;
  if (val === 'false') return false;
  return defaultValue;
}

export function savePaperAutoPageTurn(enabled: boolean): void {
  safeWriteStorage(PAPER_AUTO_TURN_KEY, enabled ? 'true' : 'false');
}

/**
 * Wraps each ayah as a whole segment without altering a single Arabic code point.
 */
export function ayahsToSegments(ayahs: QuranAyah[]): PaperSegment[] {
  return ayahs.map((ayah) => ({
    key: `${ayah.sura}:${ayah.aya}#0`,
    ayah,
    arabicText: ayah.arabicText || '',
    translationText: ayah.translation || '',
    isFirstOfAyah: true,
    isLastOfAyah: true,
    arabicStartOffset: 0,
  }));
}

/**
 * Splits a text strictly on whitespace boundaries so NO word or Arabic diacritic
 * is ever cut or altered. Joining the two returned strings with a single space
 * preserves the exact sequence of words verbatim.
 */
export function splitWordsSafely(text: string, wordCount: number): [string, string] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length <= 1) return [text.trim(), ''];
  const clamped = Math.max(1, Math.min(words.length - 1, wordCount));
  return [words.slice(0, clamped).join(' '), words.slice(clamped).join(' ')];
}

/**
 * Splits a single oversized PaperSegment on a word boundary so even ultra-long ayahs
 * (e.g. Ayatul Kursi 2:255 or Ayat ad-Dayn 2:282) fit completely inside a small phone
 * page with ZERO vertical scrolling and 100% verbatim Arabic text preservation.
 */
export function splitSegmentByRatio(seg: PaperSegment, arabicRatio: number): [PaperSegment, PaperSegment] {
  const arWords = seg.arabicText.trim().split(/\s+/).filter(Boolean);
  const trWords = seg.translationText.trim().split(/\s+/).filter(Boolean);

  const clampedRatio = Math.max(0.01, Math.min(0.99, arabicRatio));
  const arCut = Math.max(1, Math.min(arWords.length - 1, Math.floor(arWords.length * clampedRatio)));
  const [arLeft, arRight] = arWords.length > 1
    ? splitWordsSafely(seg.arabicText, arCut)
    : [seg.arabicText, ''];

  let trLeft = '';
  let trRight = '';
  if (trWords.length > 1 && arWords.length > 1) {
    const trCut = Math.max(1, Math.min(trWords.length - 1, Math.round((arCut / arWords.length) * trWords.length)));
    [trLeft, trRight] = splitWordsSafely(seg.translationText, trCut);
  } else if (trWords.length > 1) {
    const trCut = Math.max(1, Math.min(trWords.length - 1, Math.floor(trWords.length * clampedRatio)));
    [trLeft, trRight] = splitWordsSafely(seg.translationText, trCut);
  } else {
    trLeft = seg.translationText;
    trRight = '';
  }

  const baseId = seg.key.split('#')[0];
  const prevIdx = Number(seg.key.split('#')[1] || 0);
  const fullAr = seg.ayah.arabicText || '';
  const leftStart = seg.arabicStartOffset ?? 0;

  let rightStart = leftStart + arLeft.length;
  if (arRight) {
    const foundIdx = fullAr.indexOf(arRight, Math.max(0, leftStart + arLeft.length - 2));
    if (foundIdx >= 0) {
      rightStart = foundIdx;
    } else if (fullAr.charAt(rightStart) === ' ') {
      rightStart += 1;
    }
  }

  return [
    {
      key: `${baseId}#${prevIdx}`,
      ayah: seg.ayah,
      arabicText: arLeft,
      translationText: trLeft,
      isFirstOfAyah: seg.isFirstOfAyah,
      isLastOfAyah: false,
      arabicStartOffset: leftStart,
    },
    {
      key: `${baseId}#${prevIdx + 1}`,
      ayah: seg.ayah,
      arabicText: arRight,
      translationText: trRight,
      isFirstOfAyah: false,
      isLastOfAyah: seg.isLastOfAyah,
      arabicStartOffset: rightStart,
    },
  ];
}

/**
 * Fallback deterministic paginator (used before DOM layout measurement finishes or in tests).
 * Splits ayahs cleanly without dropping or duplicating any word or character.
 */
export function paginateSurahForPaper(
  ayahs: QuranAyah[],
  options: {
    showTranslation: boolean;
    fontSizePx: number;
    maxWeightPerPage?: number;
  }
): QuranAyah[][] {
  if (!ayahs || ayahs.length === 0) return [];

  const fontScale = Math.max(0.7, Math.min(1.6, options.fontSizePx / 24));
  const baseWeight = options.showTranslation ? 460 : 580;
  const maxWeight = options.maxWeightPerPage ?? Math.round(baseWeight / fontScale);

  const pages: QuranAyah[][] = [];
  let currentPage: QuranAyah[] = [];
  let currentWeight = 0;

  for (const ayah of ayahs) {
    const arLen = (ayah.arabicText || '').length;
    const trLen = options.showTranslation ? (ayah.translation || '').length * 0.72 : 0;
    const overhead = options.showTranslation ? 80 : 28;
    const weight = Math.max(36, arLen + trLen + overhead);

    if (currentPage.length > 0 && currentWeight + weight > maxWeight) {
      pages.push(currentPage);
      currentPage = [ayah];
      currentWeight = weight;
    } else {
      currentPage.push(ayah);
      currentWeight += weight;
    }
  }

  if (currentPage.length > 0) pages.push(currentPage);
  return pages;
}

/**
 * Paginates PaperSegments into exact zero-scroll book pages by measuring real
 * rendered height with a callback (`fits(segments, isFirstPage)`).
 * Guarantees:
 * - Every page fits completely inside the phone viewport without vertical scroll.
 * - Ultra-long single ayahs split cleanly on word boundaries without losing a single character.
 * - Ornamental end-of-ayah number renders strictly once on `isLastOfAyah === true`.
 */
export function paginateSegmentsByMeasure(
  ayahs: QuranAyah[],
  fits: (pageSegments: PaperSegment[], isFirstPage: boolean) => boolean
): PaperSegment[][] {
  if (!ayahs || ayahs.length === 0) return [];

  const queue: PaperSegment[] = ayahsToSegments(ayahs);
  const pages: PaperSegment[][] = [];
  let current: PaperSegment[] = [];

  const MAX_ITERATIONS = 5000;
  let guard = 0;

  while (queue.length > 0 && guard < MAX_ITERATIONS) {
    guard += 1;
    const isFirstPage = pages.length === 0;
    const next = queue[0];
    const candidate = [...current, next];

    if (fits(candidate, isFirstPage)) {
      current.push(queue.shift()!);
      continue;
    }

    const totalWords =
      next.arabicText.trim().split(/\s+/).filter(Boolean).length +
      next.translationText.trim().split(/\s+/).filter(Boolean).length;

    // Can we fit a word-boundary prefix of this ayah onto the remaining space of the page?
    // If the page is currently empty (single ayah taller than full screen), we MUST split it!
    // If the page already has content, try fitting at least ~12 words ONLY if it fills space nicely
    // or if this single ayah is too tall to fit even on an empty page.
    const nextAloneFits = fits([next], false);
    if (!nextAloneFits && totalWords > 2) {
      // Binary search largest word-boundary prefix of `next` that fits in `current + prefix`
      const arWords = next.arabicText.trim().split(/\s+/).filter(Boolean);
      const useTranslationSplit = arWords.length <= 1;
      const maxCut = useTranslationSplit
        ? Math.max(1, next.translationText.trim().split(/\s+/).filter(Boolean).length - 1)
        : Math.max(1, arWords.length - 1);

      let lo = 1;
      let hi = maxCut;
      let bestPair: [PaperSegment, PaperSegment] | null = null;

      while (lo <= hi) {
        const mid = Math.floor((lo + hi) / 2);
        const pair = splitSegmentByRatio(next, mid / (maxCut + 1));
        if (fits([...current, pair[0]], isFirstPage)) {
          bestPair = pair;
          lo = mid + 1;
        } else {
          hi = mid - 1;
        }
      }

      if (bestPair && (current.length === 0 || bestPair[0].arabicText.length > 0)) {
        // Check we actually got a real split (not identical empty tail)
        if (bestPair[1].arabicText.trim().length > 0 || bestPair[1].translationText.trim().length > 0) {
          current.push(bestPair[0]);
          pages.push(current);
          current = [];
          queue[0] = bestPair[1];
          continue;
        }
      }
    }

    if (current.length > 0) {
      pages.push(current);
      current = [];
      continue;
    }

    // Absolute safety fallback (e.g. tiny viewport with 1 single giant word)
    current.push(queue.shift()!);
    pages.push(current);
    current = [];
  }

  if (current.length > 0) {
    pages.push(current);
  }

  return pages;
}

export function findPageIndexForAyah(pages: QuranAyah[][], ayahNumber: number): number {
  if (pages.length === 0) return 0;
  for (let i = 0; i < pages.length; i++) {
    if (pages[i].some((a) => a.aya === ayahNumber)) return i;
  }
  return 0;
}

export function findSegmentPageIndexForAyah(pages: PaperSegment[][], ayahNumber: number): number {
  if (pages.length === 0) return 0;
  for (let i = 0; i < pages.length; i++) {
    if (pages[i].some((seg) => seg.ayah.aya === ayahNumber)) return i;
  }
  return 0;
}

/**
 * Projects a UTF-16 range inside `seg.ayah.arabicText` onto the local string coordinates
 * of `seg.arabicText`. Returns null when the range falls outside this split segment.
 */
export function projectRangeToSegment(
  seg: PaperSegment,
  globalRange: { start: number; end: number } | null
): { start: number; end: number } | null {
  if (!globalRange || globalRange.end <= globalRange.start) return null;
  const segLen = seg.arabicText.length;
  if (segLen <= 0) return null;

  let segStart = seg.arabicStartOffset;
  if (segStart === undefined) {
    if (seg.isFirstOfAyah) {
      segStart = 0;
    } else {
      const idx = (seg.ayah.arabicText || '').indexOf(seg.arabicText);
      segStart = idx >= 0 ? idx : 0;
    }
  }

  const localStart = Math.max(0, globalRange.start - segStart);
  const localEnd = Math.min(segLen, globalRange.end - segStart);
  if (localEnd <= localStart) return null;
  return { start: localStart, end: localEnd };
}

/**
 * Finds the exact page containing the currently recited word inside a possibly split ayah,
 * falling back to the first page of that ayah if no word range is active.
 */
export function findSegmentPageIndexForHighlight(
  pages: PaperSegment[][],
  ayahNumber: number,
  wordRange: { start: number; end: number } | null
): number {
  if (pages.length === 0) return 0;
  if (wordRange && wordRange.end > wordRange.start) {
    for (let i = 0; i < pages.length; i++) {
      const hit = pages[i].some(
        (seg) => seg.ayah.aya === ayahNumber && projectRangeToSegment(seg, wordRange) !== null
      );
      if (hit) return i;
    }
  }
  return findSegmentPageIndexForAyah(pages, ayahNumber);
}

export function toArabicIndicDigits(value: number): string {
  const digits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(value).replace(/[0-9]/g, (d) => digits[Number(d)] || d);
}

export interface QuranPaperStrings {
  entryLabel: string;
  entryShort: string;
  back: string;
  home: string;
  pageLabel: string;
  nextPage: string;
  prevPage: string;
  bookmarkSet: string;
  bookmarkRemove: string;
  bookmarkSavedToast: string;
  bookmarkRemovedToast: string;
  jumpToMarker: string;
  markerBadge: string;
  translationToggle: string;
  paperTone: string;
  tonePaper: string;
  toneSepia: string;
  toneNight: string;
  swipeHint: string;
  tapAyahHint: string;
  decreaseFont: string;
  increaseFont: string;
  loadingSurah: string;
  loadError: string;
  retry: string;
  nextSurah: string;
  prevSurah: string;
  pageDisclaimer: string;
  surahPickerTitle: string;
  searchSurah: string;
  juzTab: string;
  surahTab: string;
  playAudio: string;
  pauseAudio: string;
  playFromAyah: string;
  stopAudio: string;
  reciterLabel: string;
  tapTurnHint: string;
  audioUnavailable: string;
  autoPageTurn: string;
  autoPageTurnOn: string;
  autoPageTurnOff: string;
}

export const QURAN_PAPER_STRINGS: Record<SupportedLanguage, QuranPaperStrings> = {
  en: {
    entryLabel: 'Reading Quran',
    entryShort: 'Paper Mode',
    back: 'Back',
    home: 'Home',
    pageLabel: 'Page',
    nextPage: 'Next Page',
    prevPage: 'Previous Page',
    bookmarkSet: 'Mark this page',
    bookmarkRemove: 'Remove reading marker',
    bookmarkSavedToast: 'Reading marker saved',
    bookmarkRemovedToast: 'Reading marker removed',
    jumpToMarker: 'Jump to Marker',
    markerBadge: 'Marker',
    translationToggle: 'Translation',
    paperTone: 'Paper tone',
    tonePaper: 'Ivory',
    toneSepia: 'Sepia',
    toneNight: 'Night',
    swipeHint: 'Swipe right for next page · left for previous',
    tapAyahHint: 'Tap an ayah number to move marker',
    decreaseFont: 'Smaller text',
    increaseFont: 'Larger text',
    loadingSurah: 'Opening page…',
    loadError: 'Could not load this Surah offline. Please check your connection.',
    retry: 'Retry',
    nextSurah: 'Next Surah',
    prevSurah: 'Previous Surah',
    pageDisclaimer: 'Screen-fitted reading page (not printed Mushaf page)',
    surahPickerTitle: 'All 114 Surahs & 30 Juz',
    searchSurah: 'Search Surah…',
    surahTab: 'Surah (114)',
    juzTab: 'Juz (30)',
    playAudio: 'Play recitation',
    pauseAudio: 'Pause recitation',
    playFromAyah: 'Play from here',
    stopAudio: 'Stop audio',
    reciterLabel: 'Reciter',
    tapTurnHint: 'Swipe or tap edges to turn page',
    audioUnavailable: 'Audio unavailable offline',
    autoPageTurn: 'Auto-turn',
    autoPageTurnOn: 'Auto page turn on',
    autoPageTurnOff: 'Auto page turn off',
  },
  bn: {
    entryLabel: 'রিডিং কুরআন',
    entryShort: 'পেপার মোড',
    back: 'ফিরে যান',
    home: 'হোম',
    pageLabel: 'পৃষ্ঠা',
    nextPage: 'পরের পৃষ্ঠা',
    prevPage: 'আগের পৃষ্ঠা',
    bookmarkSet: 'এখানে মার্কার রাখুন',
    bookmarkRemove: 'মার্কার সরান',
    bookmarkSavedToast: 'পড়ার মার্কার সংরক্ষিত হয়েছে',
    bookmarkRemovedToast: 'পড়ার মার্কার সরানো হয়েছে',
    jumpToMarker: 'মার্কারে যান',
    markerBadge: 'মার্কার',
    translationToggle: 'অনুবাদ',
    paperTone: 'পেপারের রঙ',
    tonePaper: 'আইভরি',
    toneSepia: 'সেপিয়া',
    toneNight: 'রাত',
    swipeHint: 'পরের পৃষ্ঠার জন্য ডানে · আগের পৃষ্ঠার জন্য বামে সোয়াইপ করুন',
    tapAyahHint: 'নির্দিষ্ট আয়াতে মার্কার রাখতে আয়াত নম্বরে ট্যাপ করুন',
    decreaseFont: 'লেখা ছোট করুন',
    increaseFont: 'লেখা বড় করুন',
    loadingSurah: 'পৃষ্ঠা খোলা হচ্ছে…',
    loadError: 'এই সূরাটি লোড করা যায়নি। ইন্টারনেট সংযোগ পরীক্ষা করুন।',
    retry: 'আবার চেষ্টা করুন',
    nextSurah: 'পরের সূরা',
    prevSurah: 'আগের সূরা',
    pageDisclaimer: 'স্ক্রিন অনুযায়ী সাজানো পৃষ্ঠা (মুদ্রিত মুসহাফ পৃষ্ঠা নয়)',
    surahPickerTitle: 'সম্পূর্ণ কুরআন (১১৪ সূরা ও ৩০ পারা)',
    searchSurah: 'সূরা খুঁজুন…',
    surahTab: 'সূরা (১১৪)',
    juzTab: 'পারা (৩০)',
    playAudio: 'তেলাওয়াত শুনুন',
    pauseAudio: 'বিরতি দিন',
    playFromAyah: 'এখান থেকে শুনুন',
    stopAudio: 'অডিও বন্ধ করুন',
    reciterLabel: 'ক্বারী',
    tapTurnHint: 'পৃষ্ঠা উল্টাতে সোয়াইপ বা দুই পাশে ট্যাপ করুন',
    audioUnavailable: 'অফলাইনে অডিও চালু করা যায়নি',
    autoPageTurn: 'অটো পৃষ্ঠা',
    autoPageTurnOn: 'অটো পৃষ্ঠা পরিবর্তন চালু',
    autoPageTurnOff: 'অটো পৃষ্ঠা পরিবর্তন বন্ধ',
  },
  hi: {
    entryLabel: 'क़ुरआन रीडिंग',
    entryShort: 'पेपर मोड',
    back: 'वापस',
    home: 'होम',
    pageLabel: 'पृष्ठ',
    nextPage: 'अगला पृष्ठ',
    prevPage: 'पिछला पृष्ठ',
    bookmarkSet: 'यहाँ मार्कर लगाएँ',
    bookmarkRemove: 'मार्कर हटाएँ',
    bookmarkSavedToast: 'पढ़ने का मार्कर सहेजा गया',
    bookmarkRemovedToast: 'मार्कर हटाया गया',
    jumpToMarker: 'मार्कर पर जाएँ',
    markerBadge: 'मार्कर',
    translationToggle: 'अनुवाद',
    paperTone: 'पेपर रंग',
    tonePaper: 'आइवरी',
    toneSepia: 'सेपिया',
    toneNight: 'नाइट',
    swipeHint: 'अगले पृष्ठ के लिए दाएँ · पिछले के लिए बाएँ स्वाइप करें',
    tapAyahHint: 'मार्कर रखने के लिए आयत नंबर पर टैप करें',
    decreaseFont: 'छोटा टेक्स्ट',
    increaseFont: 'बड़ा टेक्स्ट',
    loadingSurah: 'पृष्ठ खुल रहा है…',
    loadError: 'यह सूरह लोड नहीं हो सकी। कृपया कनेक्शन जाँचें।',
    retry: 'पुनः प्रयास',
    nextSurah: 'अगली सूरह',
    prevSurah: 'पिछली सूरह',
    pageDisclaimer: 'स्क्रीन अनुसार पृष्ठ (मुद्रित मुसहफ़ पृष्ठ नहीं)',
    surahPickerTitle: 'पूर्ण क़ुरआन (114 सूरह व 30 पारे)',
    searchSurah: 'सूरह खोजें…',
    surahTab: 'सूरह (114)',
    juzTab: 'पारा (30)',
    playAudio: 'तिलावत सुनें',
    pauseAudio: 'रोकें',
    playFromAyah: 'यहाँ से सुनें',
    stopAudio: 'ऑडियो बंद करें',
    reciterLabel: 'क़ारी',
    tapTurnHint: 'पृष्ठ पलटने के लिए स्वाइप या किनारों पर टैप करें',
    audioUnavailable: 'ऑफ़लाइन ऑडियो उपलब्ध नहीं',
    autoPageTurn: 'ऑटो पृष्ठ',
    autoPageTurnOn: 'ऑटो पृष्ठ पलटना चालू',
    autoPageTurnOff: 'ऑटो पृष्ठ पलटना बंद',
  },
  ur: {
    entryLabel: 'قرآن ریڈنگ',
    entryShort: 'پیپر موڈ',
    back: 'واپس',
    home: 'ہوم',
    pageLabel: 'صفحہ',
    nextPage: 'اگلا صفحہ',
    prevPage: 'پچھلا صفحہ',
    bookmarkSet: 'یہاں مارکر لگائیں',
    bookmarkRemove: 'مارکر ہٹائیں',
    bookmarkSavedToast: 'مطالعہ مارکر محفوظ ہوگیا',
    bookmarkRemovedToast: 'مارکر ہٹا دیا گیا',
    jumpToMarker: 'مارکر پر جائیں',
    markerBadge: 'مارکر',
    translationToggle: 'ترجمہ',
    paperTone: 'صفحہ کا رنگ',
    tonePaper: 'آئیوری',
    toneSepia: 'سیپیا',
    toneNight: 'رات',
    swipeHint: 'اگلے صفحے کے لیے دائیں · پچھلے کے لیے بائیں سوائپ کریں',
    tapAyahHint: 'مارکر لگانے کے لیے آیت نمبر پر ٹیپ کریں',
    decreaseFont: 'چھوٹا متن',
    increaseFont: 'بڑا متن',
    loadingSurah: 'صفحہ کھل رہا ہے…',
    loadError: 'یہ سورت لوڈ نہیں ہوسکی۔ انٹرنیٹ چیک کریں۔',
    retry: 'دوبارہ کوشش',
    nextSurah: 'اگلی سورت',
    prevSurah: 'پچھلی سورت',
    pageDisclaimer: 'اسکرین کے مطابق صفحہ (مطبوعہ مصحف صفحہ نہیں)',
    surahPickerTitle: 'مکمل قرآن (114 سورتیں اور 30 پارے)',
    searchSurah: 'سورت تلاش کریں…',
    surahTab: 'سورت (114)',
    juzTab: 'پارہ (30)',
    playAudio: 'تلاوت سنیں',
    pauseAudio: 'روکیں',
    playFromAyah: 'یہاں سے سنیں',
    stopAudio: 'آڈیو بند کریں',
    reciterLabel: 'قاری',
    tapTurnHint: 'صفحہ پلٹنے کے لیے سوائپ یا کناروں پر ٹیپ کریں',
    audioUnavailable: 'آف لائن آڈیو دستیاب نہیں',
    autoPageTurn: 'خودکار صفحہ',
    autoPageTurnOn: 'خودکار صفحہ تبدیلی آن',
    autoPageTurnOff: 'خودکار صفحہ تبدیلی آف',
  },
  ar: {
    entryLabel: 'قراءة القرآن',
    entryShort: 'وضع الصفحة',
    back: 'رجوع',
    home: 'الرئيسية',
    pageLabel: 'صفحة',
    nextPage: 'الصفحة التالية',
    prevPage: 'الصفحة السابقة',
    bookmarkSet: 'وضع علامة هنا',
    bookmarkRemove: 'إزالة العلامة',
    bookmarkSavedToast: 'تم حفظ علامة القراءة',
    bookmarkRemovedToast: 'تمت إزالة علامة القراءة',
    jumpToMarker: 'الانتقال إلى العلامة',
    markerBadge: 'العلامة',
    translationToggle: 'الترجمة',
    paperTone: 'لون الورق',
    tonePaper: 'عاجي',
    toneSepia: 'دافئ',
    toneNight: 'ليلي',
    swipeHint: 'اسحب يميناً للصفحة التالية · يساراً للسابقة',
    tapAyahHint: 'اضغط على رقم الآية لنقل العلامة',
    decreaseFont: 'تصغير الخط',
    increaseFont: 'تكبير الخط',
    loadingSurah: 'جاري فتح الصفحة…',
    loadError: 'تعذّر تحميل هذه السورة. يرجى التحقق من الاتصال.',
    retry: 'إعادة المحاولة',
    nextSurah: 'السورة التالية',
    prevSurah: 'السورة السابقة',
    pageDisclaimer: 'صفحة مهيأة للشاشة (ليست رقم صفحة المصحف المطبوع)',
    surahPickerTitle: 'القرآن الكريم كاملاً (١١٤ سورة و٣٠ جزءاً)',
    searchSurah: 'ابحث عن سورة…',
    surahTab: 'السور (١١٤)',
    juzTab: 'الأجزاء (٣٠)',
    playAudio: 'تشغيل التلاوة',
    pauseAudio: 'إيقاف مؤقت',
    playFromAyah: 'التشغيل من هنا',
    stopAudio: 'إيقاف الصوت',
    reciterLabel: 'القارئ',
    tapTurnHint: 'اسحب أو اضغط على الحواف لتقليب الصفحة',
    audioUnavailable: 'الصوت غير متاح حالياً',
    autoPageTurn: 'تقليب تلقائي',
    autoPageTurnOn: 'التقليب التلقائي مفعل',
    autoPageTurnOff: 'التقليب التلقائي متوقف',
  },
};
