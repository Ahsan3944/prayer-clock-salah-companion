import { SupportedLanguage } from '../../types';
import type { PaperTone } from './paper-marker';
import { BUKHARI_BOOKS_INDEX } from '../../data/bukhari-books-index';

export interface HadithReaderStrings {
  back: string;
  previous: string;
  next: string;
  previousBook: string;
  nextBook: string;
  firstHadith: string;
  lastHadith: string;
  fontSizeLabel: string;
  decreaseFont: string;
  increaseFont: string;
  showTranslation: string;
  hideTranslation: string;
  originalArabic: string;
  translationLabel: string;
  englishReferenceLabel: string;
  narratorLabel: string;
  gradingLabel: string;
  sourceLabel: string;
  inBookLabel: string;
  bookLabel: string;
  hadithLabel: string;
  retry: string;
  loadErrorTitle: string;
  loadErrorDesc: string;
  themeLabel: string;
  swipeHint: string;
  readAloud: string;
}

export const HADITH_READER_STRINGS: Record<SupportedLanguage, HadithReaderStrings> = {
  en: {
    back: 'Back',
    previous: 'Previous',
    next: 'Next',
    previousBook: 'Previous book',
    nextBook: 'Next book',
    firstHadith: 'Start of book',
    lastHadith: 'End of book',
    fontSizeLabel: 'Arabic text size',
    decreaseFont: 'Decrease Arabic size',
    increaseFont: 'Increase Arabic size',
    showTranslation: 'Translation',
    hideTranslation: 'Arabic only',
    originalArabic: 'Original Arabic',
    translationLabel: 'Translation',
    englishReferenceLabel: 'English',
    narratorLabel: 'Narrator / Grader',
    gradingLabel: 'Grade',
    sourceLabel: 'Source',
    inBookLabel: 'In-book',
    bookLabel: 'Book',
    hadithLabel: 'Hadith',
    retry: 'Retry',
    loadErrorTitle: 'Could not load this hadith',
    loadErrorDesc: 'Check your connection or retry. No text has been invented or substituted.',
    themeLabel: 'Switch reading theme',
    swipeHint: 'Swipe left or right to turn pages',
    readAloud: 'Listen',
  },
  bn: {
    back: 'ফিরে যান',
    previous: 'পূর্ববর্তী',
    next: 'পরবর্তী',
    previousBook: 'আগের কিতাব',
    nextBook: 'পরের কিতাব',
    firstHadith: 'কিতাবের শুরু',
    lastHadith: 'কিতাবের শেষ',
    fontSizeLabel: 'আরবি লেখার আকার',
    decreaseFont: 'আরবি ছোট করুন',
    increaseFont: 'আরবি বড় করুন',
    showTranslation: 'অনুবাদ',
    hideTranslation: 'শুধু আরবি',
    originalArabic: 'মূল আরবি',
    translationLabel: 'অনুবাদ',
    englishReferenceLabel: 'ইংরেজি',
    narratorLabel: 'বর্ণনাকারী / মান নির্ধারক',
    gradingLabel: 'মান',
    sourceLabel: 'সূত্র',
    inBookLabel: 'অধ্যায়ভিত্তিক',
    bookLabel: 'কিতাব',
    hadithLabel: 'হাদীস',
    retry: 'আবার চেষ্টা করুন',
    loadErrorTitle: 'হাদীসটি লোড করা যায়নি',
    loadErrorDesc: 'ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন। কোনো বানানো তথ্য দেখানো হয়নি।',
    themeLabel: 'পড়ার থিম পরিবর্তন করুন',
    swipeHint: 'পৃষ্ঠা পাল্টাতে ডানে বা বামে সোয়াইপ করুন',
    readAloud: 'শুনুন',
  },
  hi: {
    back: 'वापस',
    previous: 'पिछला',
    next: 'अगला',
    previousBook: 'पिछली किताब',
    nextBook: 'अगली किताब',
    firstHadith: 'किताब की शुरुआत',
    lastHadith: 'किताब का अंत',
    fontSizeLabel: 'अरबी टेक्स्ट आकार',
    decreaseFont: 'अरबी छोटा करें',
    increaseFont: 'अरबी बड़ा करें',
    showTranslation: 'अनुवाद',
    hideTranslation: 'केवल अरबी',
    originalArabic: 'मूल अरबी',
    translationLabel: 'अनुवाद',
    englishReferenceLabel: 'अंग्रेज़ी',
    narratorLabel: 'वर्णनकर्ता / जाँचकर्ता',
    gradingLabel: 'दर्जा',
    sourceLabel: 'स्रोत',
    inBookLabel: 'किताब के अंदर',
    bookLabel: 'किताब',
    hadithLabel: 'हदीस',
    retry: 'पुनः प्रयास करें',
    loadErrorTitle: 'यह हदीस लोड नहीं हो सकी',
    loadErrorDesc: 'कनेक्शन जाँचें और फिर प्रयास करें। कोई काल्पनिक पाठ नहीं दिखाया गया।',
    themeLabel: 'पढ़ने की थीम बदलें',
    swipeHint: 'पन्ना बदलने के लिए बाएँ या दाएँ स्वाइप करें',
    readAloud: 'सुनें',
  },
  ur: {
    back: 'واپس',
    previous: 'پچھلی',
    next: 'اگلی',
    previousBook: 'پچھلی کتاب',
    nextBook: 'اگلی کتاب',
    firstHadith: 'کتاب کا آغاز',
    lastHadith: 'کتاب کا اختتام',
    fontSizeLabel: 'عربی متن کا سائز',
    decreaseFont: 'عربی چھوٹا کریں',
    increaseFont: 'عربی بڑا کریں',
    showTranslation: 'ترجمہ',
    hideTranslation: 'صرف عربی',
    originalArabic: 'اصل عربی',
    translationLabel: 'ترجمہ',
    englishReferenceLabel: 'انگریزی',
    narratorLabel: 'راوی / محقق',
    gradingLabel: 'درجہ',
    sourceLabel: 'ماخذ',
    inBookLabel: 'کتاب میں',
    bookLabel: 'کتاب',
    hadithLabel: 'حدیث',
    retry: 'دوبارہ کوشش کریں',
    loadErrorTitle: 'یہ حدیث لوڈ نہ ہو سکی',
    loadErrorDesc: 'انٹرنیٹ چیک کر کے دوبارہ کوشش کریں۔ کوئی فرضی متن شامل نہیں کیا گیا۔',
    themeLabel: 'مطالعہ تھیم تبدیل کریں',
    swipeHint: 'صفحہ پلٹنے کے لیے دائیں یا بائیں سوائپ کریں',
    readAloud: 'سنیں',
  },
  ar: {
    back: 'رجوع',
    previous: 'السابق',
    next: 'التالي',
    previousBook: 'الكتاب السابق',
    nextBook: 'الكتاب التالي',
    firstHadith: 'بداية الكتاب',
    lastHadith: 'نهاية الكتاب',
    fontSizeLabel: 'حجم النص العربي',
    decreaseFont: 'تصغير الخط العربي',
    increaseFont: 'تكبير الخط العربي',
    showTranslation: 'الترجمة',
    hideTranslation: 'العربي فقط',
    originalArabic: 'النص العربي الأصلي',
    translationLabel: 'الترجمة',
    englishReferenceLabel: 'الإنجليزية',
    narratorLabel: 'الراوي / المرجع',
    gradingLabel: 'الدرجة',
    sourceLabel: 'المصدر',
    inBookLabel: 'داخل الكتاب',
    bookLabel: 'كتاب',
    hadithLabel: 'حديث',
    retry: 'إعادة المحاولة',
    loadErrorTitle: 'تعذّر تحميل هذا الحديث',
    loadErrorDesc: 'تحقق من الاتصال ثم أعد المحاولة. لم يتم عرض أي نص غير موثّق.',
    themeLabel: 'تبديل سمة القراءة',
    swipeHint: 'اسحب يميناً أو يساراً لتقليب الصفحات',
    readAloud: 'استمع',
  },
};

export const HADITH_READER_TONE_STYLES: Record<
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
    subtleCard: string;
    arabicPanel: string;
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
    subtleCard: 'bg-[#f3ead6]/75 border-[#e2d4b8]',
    arabicPanel: 'bg-[#f6eedb] border-[#e0d1b1]',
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
    subtleCard: 'bg-[#e7d7ba]/80 border-[#cbb791]',
    arabicPanel: 'bg-[#eadbc0] border-[#cdb992]',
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
    subtleCard: 'bg-[#122221] border-[#1f3936]',
    arabicPanel: 'bg-[#112422] border-[#1e3c38]',
  },
};

const FONT_SIZE_KEY = 'salah_hadith_reader_font_size';
const SHOW_TRANSLATION_KEY = 'salah_hadith_reader_show_translation';
export const MIN_HADITH_FONT_SIZE = 18;
export const MAX_HADITH_FONT_SIZE = 34;
export const DEFAULT_HADITH_FONT_SIZE = 24;

export function clampHadithFontSize(size: number): number {
  if (!Number.isFinite(size)) return DEFAULT_HADITH_FONT_SIZE;
  return Math.max(MIN_HADITH_FONT_SIZE, Math.min(MAX_HADITH_FONT_SIZE, Math.round(size)));
}

export function getSavedHadithFontSize(): number {
  if (typeof window === 'undefined' || !window.localStorage) return DEFAULT_HADITH_FONT_SIZE;
  try {
    const raw = window.localStorage.getItem(FONT_SIZE_KEY);
    return raw ? clampHadithFontSize(Number(raw)) : DEFAULT_HADITH_FONT_SIZE;
  } catch {
    return DEFAULT_HADITH_FONT_SIZE;
  }
}

export function saveHadithFontSize(size: number): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(FONT_SIZE_KEY, String(clampHadithFontSize(size)));
  } catch {
    // ignore storage errors
  }
}

export function getSavedHadithShowTranslation(): boolean {
  if (typeof window === 'undefined' || !window.localStorage) return true;
  try {
    const raw = window.localStorage.getItem(SHOW_TRANSLATION_KEY);
    return raw === null ? true : raw === '1';
  } catch {
    return true;
  }
}

export function saveHadithShowTranslation(show: boolean): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(SHOW_TRANSLATION_KEY, show ? '1' : '0');
  } catch {
    // ignore storage errors
  }
}

export type ParsedHadithRoute =
  | { kind: 'bukhari'; bookNumber: number; hadithNumber?: number }
  | { kind: 'curated'; id: string }
  | { kind: 'hadeethenc'; id: string };

/**
 * Parses stable deep-link route parameters for the Hadith book reader.
 * Supports:
 * - "bukhari:1:3" or "1:3" -> Bukhari Book 1, Hadith #3
 * - "bukhari:1" or "1"     -> Bukhari Book 1 (first hadith)
 * - "curated:<id>"         -> Curated verified hadith ID
 * - "hadeethenc:<id>"      -> HadeethEnc provider record ID
 */
export function parseHadithRouteParam(param?: string | null): ParsedHadithRoute | null {
  if (!param) return null;
  const clean = decodeURIComponent(param).trim();
  if (!clean) return null;

  if (clean.startsWith('curated:')) {
    const id = clean.slice('curated:'.length).trim();
    return id ? { kind: 'curated', id } : null;
  }

  if (clean.startsWith('hadeethenc:')) {
    const id = clean.slice('hadeethenc:'.length).trim();
    return /^\d+$/.test(id) ? { kind: 'hadeethenc', id } : null;
  }

  const bukhariMatch = clean.match(/^(?:bukhari:)?(\d{1,2})(?::(\d{1,4}))?$/);
  if (bukhariMatch) {
    const bookNumber = Number(bukhariMatch[1]);
    const hadithNumber = bukhariMatch[2] ? Number(bukhariMatch[2]) : undefined;
    const validBook = BUKHARI_BOOKS_INDEX.some((b) => b.bookNumber === bookNumber);
    if (!validBook) return null;
    if (hadithNumber !== undefined && (hadithNumber < 1 || hadithNumber > 7563)) {
      return { kind: 'bukhari', bookNumber };
    }
    return { kind: 'bukhari', bookNumber, hadithNumber };
  }

  return null;
}

export function buildHadithRouteParam(target: ParsedHadithRoute): string {
  if (target.kind === 'curated') return `curated:${target.id}`;
  if (target.kind === 'hadeethenc') return `hadeethenc:${target.id}`;
  return target.hadithNumber
    ? `bukhari:${target.bookNumber}:${target.hadithNumber}`
    : `bukhari:${target.bookNumber}`;
}

export type SwipeNavDirection = 'next' | 'prev' | null;

/**
 * Resolves a horizontal touch swipe into book page navigation.
 * Respects RTL reading direction and ignores vertical reading scrolls.
 */
export function resolveSwipeNavigation(
  deltaX: number,
  deltaY: number,
  isRtl: boolean,
  threshold = 52
): SwipeNavDirection {
  const absX = Math.abs(deltaX);
  const absY = Math.abs(deltaY);
  if (absX < threshold) return null;
  if (absY > absX * 0.85) return null;

  if (isRtl) {
    // RTL books advance toward the right (swipe right -> next, swipe left -> prev)
    return deltaX > 0 ? 'next' : 'prev';
  }
  // LTR books advance toward the left (swipe left -> next, swipe right -> prev)
  return deltaX < 0 ? 'next' : 'prev';
}

export function getAdjacentBukhariBook(
  currentBookNumber: number,
  direction: 'prev' | 'next'
) {
  const idx = BUKHARI_BOOKS_INDEX.findIndex((b) => b.bookNumber === currentBookNumber);
  if (idx === -1) return null;
  const nextIdx = direction === 'next' ? idx + 1 : idx - 1;
  return nextIdx >= 0 && nextIdx < BUKHARI_BOOKS_INDEX.length
    ? BUKHARI_BOOKS_INDEX[nextIdx]
    : null;
}
