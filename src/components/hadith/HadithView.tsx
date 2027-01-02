import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  ChevronRight,
  Download,
  Globe,
  Hash,
  Library,
  Pause,
  Search,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BUKHARI_BOOKS_INDEX, findBukhariBookByHadithNumber } from '../../data/bukhari-books-index';
import { VERIFIED_HADITHS } from '../../data/verified-content';
import { BukhariBookSummary, HadithRecord, SupportedLanguage } from '../../types';
import {
  downloadBukhariPack,
  ESSENTIAL_WORSHIP_BOOKS,
} from '../../services/bukhari-service';
import { getCachedBukhariBookNumbers } from '../../services/storage';
import { localizeDigits } from '../../services/prayer-service';
import { AudioPlayerSnapshot, audioPlayer } from '../../services/audio/audio-player';
import { filterQuarantinedItems } from '../../services/content/quarantine-registry';
import { isTtsSupported } from '../../services/providers/quran-audio-adapter';
import { UI_LABELS, localizeHadithGrade } from '../../services/content/display-labels';
import { captureWindowScroll, restoreScrollSnapshot } from '../../services/navigation/scroll-restoration';
import { parseHadithRouteParam } from '../../services/navigation/hadith-reader-state';
import { HadithDetailModal } from './HadithDetailModal';
import { BukhariBookReaderModal } from './BukhariBookReaderModal';
import { HadeethEncPanel } from './HadeethEncPanel';

const HADITH_STATE_KEY = 'salah_hadith_ui_state';

type HadithTabMode = 'bukhari_all' | 'curated' | 'hadeethenc' | 'bookmarks';
type BukhariScope = 'essential' | 'all';

const ESSENTIAL_BOOK_SET = new Set(ESSENTIAL_WORSHIP_BOOKS);

const HADITH_COMPACT_LABELS: Record<
  SupportedLanguage,
  {
    tabBukhariShort: string;
    tabCuratedShort: string;
    tabEncShort: string;
    tabSavedShort: string;
    featuredHeading: string;
    essentialBooks: string;
    allBooks: string;
    offlinePacksTitle: string;
    offlinePacksHint: string;
    jumpPlaceholder: string;
    jumpLabel: string;
    booksHeading: string;
  }
> = {
  en: {
    tabBukhariShort: 'Bukhari',
    tabCuratedShort: 'Verified',
    tabEncShort: 'Topics',
    tabSavedShort: 'Saved',
    featuredHeading: 'Verified Featured Hadiths',
    essentialBooks: 'Essential',
    allBooks: 'All Books',
    offlinePacksTitle: 'Offline Bukhari Packs',
    offlinePacksHint: 'Save books for offline reading. Manage storage in Settings → Downloads.',
    jumpPlaceholder: 'Hadith #1–7563',
    jumpLabel: 'Jump to #',
    booksHeading: 'Sahih al-Bukhari Books',
  },
  bn: {
    tabBukhariShort: 'বুখারী',
    tabCuratedShort: 'বাছাইকৃত',
    tabEncShort: 'বিষয়ভিত্তিক',
    tabSavedShort: 'সংরক্ষিত',
    featuredHeading: 'বাছাইকৃত সহীহ হাদীস',
    essentialBooks: 'জরুরি কিতাব',
    allBooks: 'সব কিতাব',
    offlinePacksTitle: 'অফলাইন বুখারী ডাউনলোড',
    offlinePacksHint: 'অফলাইনে পড়তে কিতাব সংরক্ষণ করুন। স্টোরেজ মুছতে: সেটিংস → ডাউনলোড।',
    jumpPlaceholder: 'হাদীস নং ১–৭৫৬৩',
    jumpLabel: 'হাদীস নং',
    booksHeading: 'সহীহ বুখারীর কিতাবসমূহ',
  },
  hi: {
    tabBukhariShort: 'बुख़ारी',
    tabCuratedShort: 'सत्यापित',
    tabEncShort: 'विषयवार',
    tabSavedShort: 'सहेजे',
    featuredHeading: 'चुनिंदा सहीह हदीसें',
    essentialBooks: 'ज़रूरी किताबें',
    allBooks: 'सभी किताबें',
    offlinePacksTitle: 'ऑफ़लाइन बुख़ारी डाउनलोड',
    offlinePacksHint: 'ऑफ़लाइन पढ़ने के लिए किताबें सहेजें। स्टोरेज: सेटिंग्स → डाउनलोड।',
    jumpPlaceholder: 'हदीस नं 1–7563',
    jumpLabel: 'हदीस नं',
    booksHeading: 'सहीह बुख़ारी की किताबें',
  },
  ur: {
    tabBukhariShort: 'بخاری',
    tabCuratedShort: 'منتخب',
    tabEncShort: 'موضوعات',
    tabSavedShort: 'محفوظ',
    featuredHeading: 'منتخب صحیح احادیث',
    essentialBooks: 'اہم کتب',
    allBooks: 'تمام کتب',
    offlinePacksTitle: 'آف لائن بخاری ڈاؤن لوڈ',
    offlinePacksHint: 'آف لائن مطالعے کے لیے کتابیں محفوظ کریں۔ اسٹوریج: سیٹنگز ← ڈاؤن لوڈ۔',
    jumpPlaceholder: 'حدیث نمبر 1–7563',
    jumpLabel: 'حدیث نمبر',
    booksHeading: 'صحیح البخاری کی کتابیں',
  },
  ar: {
    tabBukhariShort: 'البخاري',
    tabCuratedShort: 'مختارات',
    tabEncShort: 'الموسوعة',
    tabSavedShort: 'المحفوظات',
    featuredHeading: 'أحاديث صحيحة مختارة',
    essentialBooks: 'الأساسية',
    allBooks: 'كل الكتب',
    offlinePacksTitle: 'حزم البخاري دون اتصال',
    offlinePacksHint: 'احفظ الكتب للقراءة دون إنترنت. إدارة التخزين: الإعدادات ← التنزيلات.',
    jumpPlaceholder: 'رقم الحديث 1–7563',
    jumpLabel: 'رقم الحديث',
    booksHeading: 'كتب صحيح البخاري',
  },
};

function readHadithUiState(): { tabMode?: HadithTabMode; searchQuery?: string; bookScope?: BukhariScope } {
  if (typeof window === 'undefined' || !window.sessionStorage) return {};
  try {
    const raw = window.sessionStorage.getItem(HADITH_STATE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export const HadithView: React.FC = () => {
  const {
    language,
    t,
    ex,
    accessibilityPrefs,
    bookmarks,
    handleToggleBookmark,
    notify,
    routeParam,
  } = useApp();
  const savedUi = readHadithUiState();
  const ui = HADITH_COMPACT_LABELS[language] || HADITH_COMPACT_LABELS.en;

  const [tabMode, setTabMode] = useState<HadithTabMode>(savedUi.tabMode || 'bukhari_all');
  const [bookScope, setBookScope] = useState<BukhariScope>(savedUi.bookScope || 'essential');

  // Search, Jump & Offline Drawer state
  const [searchQuery, setSearchQuery] = useState(savedUi.searchQuery || '');
  const [hadithNumberJump, setHadithNumberJump] = useState('');
  const [jumpOpen, setJumpOpen] = useState(false);
  const [offlineOpen, setOfflineOpen] = useState(false);

  const [selectedCuratedHadith, setSelectedCuratedHadith] = useState<HadithRecord | null>(null);
  const [playerSnap, setPlayerSnap] = useState<AudioPlayerSnapshot | null>(null);

  // Bukhari Reader state
  const [activeBukhariBook, setActiveBukhariBook] = useState<BukhariBookSummary | null>(null);
  const [jumpHadithTarget, setJumpHadithTarget] = useState<number | undefined>(undefined);
  const [activeBukhariEdge, setActiveBukhariEdge] = useState<'first' | 'last'>('first');

  // HadeethEnc deep-link target
  const [deepLinkHadeethEncId, setDeepLinkHadeethEncId] = useState<string | null>(null);

  // Remember scroll position before entering full-screen reader so Back restores it accurately
  const savedReaderScrollRef = React.useRef<number | null>(null);
  const pushedHistoryRef = React.useRef<boolean>(false);
  const lastConsumedRouteParamRef = React.useRef<string | null>(null);

  const pushReaderHistory = () => {
    if (typeof window === 'undefined' || !window.history?.pushState) return;
    if (savedReaderScrollRef.current === null) {
      savedReaderScrollRef.current = window.scrollY;
    }
    if (!pushedHistoryRef.current) {
      window.history.pushState({ hadithReaderOpen: true }, '', window.location.href);
      pushedHistoryRef.current = true;
    }
  };

  const restoreScrollAfterReaderClose = () => {
    if (savedReaderScrollRef.current !== null && typeof window !== 'undefined') {
      const y = savedReaderScrollRef.current;
      savedReaderScrollRef.current = null;
      requestAnimationFrame(() => {
        window.scrollTo({ top: y, behavior: 'auto' });
      });
    }
  };

  const openBukhariReader = (
    book: BukhariBookSummary,
    hadithNumber?: number,
    edge: 'first' | 'last' = 'first'
  ) => {
    pushReaderHistory();
    setJumpHadithTarget(hadithNumber);
    setActiveBukhariEdge(edge);
    setActiveBukhariBook(book);
  };

  const openCuratedReader = (hadith: HadithRecord) => {
    pushReaderHistory();
    setSelectedCuratedHadith(hadith);
  };

  const closeActiveReaders = (fromPopState = false) => {
    setActiveBukhariBook(null);
    setJumpHadithTarget(undefined);
    setActiveBukhariEdge('first');
    setSelectedCuratedHadith(null);
    if (fromPopState) {
      pushedHistoryRef.current = false;
    } else if (pushedHistoryRef.current && typeof window !== 'undefined' && window.history?.back) {
      pushedHistoryRef.current = false;
      window.history.back();
    }
    restoreScrollAfterReaderClose();
  };

  // Native browser Back button closes active full-screen reader and keeps user in source list/scroll
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onPopState = () => {
      if (activeBukhariBook || selectedCuratedHadith) {
        closeActiveReaders(true);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [activeBukhariBook, selectedCuratedHadith]);

  // Parse stable deep-link / resume routeParam (e.g. bukhari:1:3, curated:<id>, hadeethenc:<id>)
  useEffect(() => {
    if (!routeParam || routeParam === lastConsumedRouteParamRef.current) return;
    const parsed = parseHadithRouteParam(routeParam);
    if (!parsed) return;
    lastConsumedRouteParamRef.current = routeParam;

    if (parsed.kind === 'bukhari') {
      const book = BUKHARI_BOOKS_INDEX.find((b) => b.bookNumber === parsed.bookNumber);
      if (book) {
        setTabMode('bukhari_all');
        setJumpHadithTarget(parsed.hadithNumber);
        setActiveBukhariEdge('first');
        setActiveBukhariBook(book);
      }
    } else if (parsed.kind === 'curated') {
      const found = VERIFIED_HADITHS.find((h) => h.id === parsed.id);
      if (found) {
        setTabMode('curated');
        setSelectedCuratedHadith(found);
      }
    } else if (parsed.kind === 'hadeethenc') {
      setTabMode('hadeethenc');
      setDeepLinkHadeethEncId(parsed.id);
    }
  }, [routeParam]);

  // Offline caching status
  const [cachedBookNumbers, setCachedBookNumbers] = useState<number[]>([]);
  const [downloadProgress, setDownloadProgress] = useState<{ done: number; total: number } | null>(null);

  const fmtNum = (n: number | string) =>
    localizeDigits(n, language, accessibilityPrefs.localizedNumerals);

  useEffect(() => {
    return audioPlayer.subscribe(setPlayerSnap);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.sessionStorage) return;
    try {
      window.sessionStorage.setItem(HADITH_STATE_KEY, JSON.stringify({ tabMode, searchQuery, bookScope }));
    } catch {
      // ignore
    }
  }, [tabMode, searchQuery, bookScope]);

  // Restore scroll position when returning to Hadith view
  useEffect(() => {
    const cancel = restoreScrollSnapshot('hadith', { maxAttempts: 10 });
    return () => {
      cancel();
      captureWindowScroll('hadith', { anchorSelector: '[data-scroll-anchor="true"]' });
    };
  }, []);

  useEffect(() => {
    getCachedBukhariBookNumbers().then(setCachedBookNumbers).catch(() => {});
  }, [activeBukhariBook]);

  const safeCuratedQueue = filterQuarantinedItems(
    'hadeethenc',
    VERIFIED_HADITHS,
    (h) => h.id
  );

  const handleListenCuratedFrom = (startIndex: number) => {
    const labels = UI_LABELS[language] || UI_LABELS.en;
    if (!isTtsSupported()) {
      notify(labels.syntheticTtsNotice, 'warning');
      return;
    }
    const target = safeCuratedQueue[startIndex];
    if (target && playerSnap?.track?.hadithId === target.id && playerSnap.isPlaying) {
      audioPlayer.pause();
      return;
    }
    const tracks = safeCuratedQueue.map((h) => ({
      id: `hadith_tts_${h.id}_${language}`,
      kind: 'tts_reading' as const,
      title: `${h.collectionName[language] || h.collectionName.en} #${h.hadithNumber}`,
      subtitle: `${h.chapterTitle[language] || h.chapterTitle.en} · ${labels.readAloud}`,
      url: h.translations[language] || h.translations.en,
      language,
      sourceLabel: labels.syntheticTtsLabel,
      provider: 'tts' as const,
      hadithId: h.id,
      phase: 'tts' as const,
    }));
    audioPlayer.playQueue(tracks, startIndex, {
      notice: labels.syntheticTtsNotice,
    });
  };

  const hadithBookmarkIds = bookmarks.filter(
    (b) => b.startsWith('hadith_') || b.startsWith('bukhari_') || b.startsWith('hadeethenc_')
  );

  const hasSearch = searchQuery.trim().length > 0;

  // When searching, search across all 97 books automatically; otherwise honor Essential (18) vs All (97)
  const filteredBukhariBooks = BUKHARI_BOOKS_INDEX.filter((b) => {
    if (!hasSearch && bookScope === 'essential' && !ESSENTIAL_BOOK_SET.has(b.bookNumber)) {
      return false;
    }
    if (!hasSearch) return true;
    const q = searchQuery.toLowerCase();
    return (
      b.titleEn.toLowerCase().includes(q) ||
      b.titleAr.includes(q) ||
      (b.titleBn && b.titleBn.toLowerCase().includes(q)) ||
      (b.titleUr && b.titleUr.toLowerCase().includes(q)) ||
      (b.titleHi && b.titleHi.toLowerCase().includes(q)) ||
      b.bookNumber.toString() === q
    );
  });

  const handleJumpToHadith = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseInt(hadithNumberJump.trim(), 10);
    if (isNaN(num) || num < 1 || num > 7563) return;

    const book = findBukhariBookByHadithNumber(num);
    if (book) {
      openBukhariReader(book, num, 'first');
      setJumpOpen(false);
    }
  };

  const handleDownloadPack = async (packType: 'essential' | 'full') => {
    const list =
      packType === 'essential'
        ? ESSENTIAL_WORSHIP_BOOKS
        : BUKHARI_BOOKS_INDEX.map((b) => b.bookNumber);

    setOfflineOpen(true);
    setDownloadProgress({ done: 0, total: list.length });

    try {
      await downloadBukhariPack(list, (done, total) => {
        setDownloadProgress({ done, total });
      });
      const updated = await getCachedBukhariBookNumbers();
      setCachedBookNumbers(updated);
      notify(`${fmtNum(updated.length)} / ${fmtNum(97)}`, 'success');
    } catch {
      notify(ex.errServerMsg, 'warning');
    } finally {
      setDownloadProgress(null);
    }
  };

  const tabs: Array<{ id: HadithTabMode; label: string; icon: React.ReactNode }> = [
    { id: 'bukhari_all', label: ui.tabBukhariShort, icon: <Library className="w-3.5 h-3.5 shrink-0 hidden sm:inline" /> },
    { id: 'curated', label: ui.tabCuratedShort, icon: <Sparkles className="w-3.5 h-3.5 shrink-0 hidden sm:inline" /> },
    { id: 'hadeethenc', label: ui.tabEncShort, icon: <Globe className="w-3.5 h-3.5 shrink-0 hidden sm:inline" /> },
    {
      id: 'bookmarks',
      label: `${ui.tabSavedShort} (${fmtNum(hadithBookmarkIds.length)})`,
      icon: <Bookmark className="w-3.5 h-3.5 shrink-0 hidden sm:inline" />,
    },
  ];

  const featuredHadiths = VERIFIED_HADITHS.slice(0, 2);
  const essentialCount = ESSENTIAL_WORSHIP_BOOKS.length;

  return (
    <div
      className="w-full flex flex-col gap-3"
      style={{ paddingBottom: 'calc(var(--player-offset, 0px) + 5.5rem)' }}
    >
      {/* Ultra-compact Single-Row Sticky 4-Tab Bar */}
      <div className="sticky top-12 sm:top-14 z-20 -mx-3 sm:-mx-5 px-3 sm:px-5 py-2 bg-[#f7f5f0]/95 dark:bg-[#08100f]/95 backdrop-blur-md border-b border-[#e6e1d6]/70 dark:border-[#1d2b27]/70">
        <div
          role="tablist"
          aria-label={t.navHadith}
          className="grid grid-cols-4 gap-0.5 p-0.5 bg-slate-200/75 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl"
        >
          {tabs.map((tab) => {
            const active = tabMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTabMode(tab.id)}
                className={`min-h-[32px] sm:min-h-[34px] px-1 inline-flex items-center justify-center gap-1 text-[11px] sm:text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap truncate ${
                  active
                    ? 'bg-emerald-800 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.icon}
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* MODE 1: SAHIH AL-BUKHARI (COMPACT, HADITH-FIRST) */}
      {tabMode === 'bukhari_all' && (
        <div className="flex flex-col gap-3">
          {/* Single Slim Action Row: Search + Jump # Toggle + Offline Pack Toggle */}
          <div className="flex items-center gap-1.5">
            <div className="relative flex-1 min-w-0">
              <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`${ex.search} (${ui.tabBukhariShort})...`}
                className="w-full min-h-[38px] ps-8 pe-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-600"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute end-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                  aria-label={ex.search}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setJumpOpen((v) => !v);
                setOfflineOpen(false);
              }}
              aria-expanded={jumpOpen}
              aria-label={ui.jumpPlaceholder}
              title={ui.jumpPlaceholder}
              className={`min-h-[38px] px-2.5 inline-flex items-center gap-1 rounded-xl border text-xs font-semibold shrink-0 cursor-pointer transition-colors ${
                jumpOpen
                  ? 'bg-emerald-800 text-white border-emerald-700'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              <Hash className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{ex.jump}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setOfflineOpen((v) => !v);
                setJumpOpen(false);
              }}
              aria-expanded={offlineOpen || Boolean(downloadProgress)}
              aria-label={ui.offlinePacksTitle}
              title={ui.offlinePacksTitle}
              className={`min-h-[38px] px-2.5 inline-flex items-center gap-1 rounded-xl border text-[11px] font-semibold shrink-0 cursor-pointer transition-colors ${
                offlineOpen || downloadProgress
                  ? 'bg-emerald-800 text-white border-emerald-700'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              <Download className="w-3.5 h-3.5" />
              <span className="font-mono tabular-nums">
                {fmtNum(cachedBookNumbers.length)}/{fmtNum(97)}
              </span>
            </button>
          </div>

          {/* Expandable Direct Hadith # Jump Form (hidden by default to save screen space) */}
          {jumpOpen && (
            <form
              onSubmit={handleJumpToHadith}
              className="flex items-center gap-2 p-2.5 rounded-xl bg-emerald-950/90 border border-emerald-800 text-white"
            >
              <input
                type="number"
                min="1"
                max="7563"
                autoFocus
                placeholder={ui.jumpPlaceholder}
                value={hadithNumberJump}
                onChange={(e) => setHadithNumberJump(e.target.value)}
                className="flex-1 min-w-0 min-h-[36px] bg-white/10 border border-white/20 rounded-lg px-3 text-xs text-white placeholder:text-white/60 focus:outline-none focus:bg-white/20"
              />
              <button
                type="submit"
                className="min-h-[36px] px-3.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-xs shrink-0 cursor-pointer"
              >
                {ex.jump}
              </button>
            </form>
          )}

          {/* Expandable Compact Offline Pack Drawer (hidden by default unless downloading) */}
          {(offlineOpen || downloadProgress) && (
            <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5 animate-soft-fade">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    {ui.offlinePacksTitle} ({fmtNum(cachedBookNumbers.length)} / {fmtNum(97)})
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                    {ui.offlinePacksHint}
                  </p>
                </div>
                {!downloadProgress && (
                  <button
                    type="button"
                    onClick={() => setOfflineOpen(false)}
                    className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer shrink-0"
                    aria-label={ex.remove}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {downloadProgress ? (
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] text-slate-500 font-mono tabular-nums">
                    <span>{ex.loading}</span>
                    <span>
                      {fmtNum(downloadProgress.done)} / {fmtNum(downloadProgress.total)}
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-emerald-700 h-full transition-all"
                      style={{ width: `${(downloadProgress.done / downloadProgress.total) * 100}%` }}
                    />
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleDownloadPack('essential')}
                    className="min-h-[34px] px-3 text-xs font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 rounded-lg hover:bg-emerald-100 transition-colors cursor-pointer"
                  >
                    {ui.essentialBooks} ({fmtNum(essentialCount)})
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadPack('full')}
                    className="min-h-[34px] px-3 text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
                  >
                    {ui.allBooks} ({fmtNum(97)})
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Featured Verified Hadiths (immediately visible so the user sees actual Hadiths right away) */}
          {!hasSearch && (
            <section className="space-y-2">
              <div className="flex items-center justify-between gap-2 px-0.5">
                <h2 className="text-xs font-bold tracking-wide text-slate-700 dark:text-slate-300">
                  {ui.featuredHeading}
                </h2>
                <button
                  type="button"
                  onClick={() => setTabMode('curated')}
                  className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-0.5 hover:underline cursor-pointer"
                >
                  <span>
                    {ex.viewAll} ({fmtNum(VERIFIED_HADITHS.length)})
                  </span>
                  <ChevronRight className="w-3 h-3 rtl:rotate-180" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {featuredHadiths.map((hadith) => {
                  const colName = hadith.collectionName[language] || hadith.collectionName.en;
                  const translation = hadith.translations[language] || hadith.translations.en;
                  return (
                    <button
                      key={hadith.id}
                      type="button"
                      onClick={() => openCuratedReader(hadith)}
                      className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500/70 text-start transition-colors cursor-pointer flex flex-col justify-between gap-2"
                    >
                      <div className="space-y-1.5 w-full">
                        <div className="flex items-center justify-between gap-2 text-[10.5px]">
                          <span className="font-semibold text-emerald-700 dark:text-emerald-400 truncate">
                            {localizeHadithGrade(hadith.grading, language)} · {colName} #{fmtNum(hadith.hadithNumber)}
                          </span>
                          <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0 rtl:rotate-180" />
                        </div>
                        <p
                          dir="rtl"
                          lang="ar"
                          className="text-[15px] font-amiri text-slate-900 dark:text-slate-100 leading-relaxed line-clamp-1 text-end"
                        >
                          {hadith.arabicText}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-snug line-clamp-2">
                          {translation}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* Books Section Header + Essential (18) vs All Books (97) Switch — stacked on narrow mobile so heading never truncates */}
          <section className="space-y-2.5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-0.5">
              <h2 className="text-sm font-bold tracking-tight text-[#131b19] dark:text-[#eef2f0] leading-snug">
                {ui.booksHeading}
              </h2>
              {!hasSearch && (
                <div className="inline-flex items-center self-start sm:self-auto p-0.5 rounded-xl bg-slate-200/75 dark:bg-slate-900 border border-[#e6e1d6] dark:border-[#1d2b27] shrink-0">
                  <button
                    type="button"
                    aria-pressed={bookScope === 'essential'}
                    onClick={() => setBookScope('essential')}
                    className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                      bookScope === 'essential'
                        ? 'bg-white dark:bg-slate-800 text-emerald-800 dark:text-emerald-300 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {ui.essentialBooks} ({fmtNum(essentialCount)})
                  </button>
                  <button
                    type="button"
                    aria-pressed={bookScope === 'all'}
                    onClick={() => setBookScope('all')}
                    className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                      bookScope === 'all'
                        ? 'bg-white dark:bg-slate-800 text-emerald-800 dark:text-emerald-300 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {ui.allBooks} ({fmtNum(97)})
                  </button>
                </div>
              )}
            </div>

            {filteredBukhariBooks.length === 0 ? (
              <div className="p-6 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                {ex.noRecentReading}
              </div>
            ) : (
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:divide-y-0 sm:gap-2 sm:p-2 sm:bg-transparent sm:dark:bg-transparent sm:border-0">
                {filteredBukhariBooks.map((book) => {
                  const isCached = cachedBookNumbers.includes(book.bookNumber);
                  const titleLocalized =
                    (language === 'bn' && book.titleBn) ||
                    (language === 'ur' && book.titleUr) ||
                    (language === 'hi' && book.titleHi) ||
                    (language === 'ar' && book.titleAr) ||
                    book.titleEn;

                  return (
                    <button
                      key={book.bookNumber}
                      type="button"
                      onClick={() => openBukhariReader(book, undefined, 'first')}
                      className="w-full px-3.5 py-2.5 sm:p-3 sm:rounded-xl sm:bg-white sm:dark:bg-slate-900 sm:border sm:border-slate-200 sm:dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 sm:hover:border-emerald-500/70 transition-colors text-start flex items-center justify-between gap-2.5 cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <span className="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/70 dark:border-emerald-900/60 flex items-center justify-center text-[11px] font-mono font-bold text-emerald-800 dark:text-emerald-300 shrink-0 tabular-nums">
                          {fmtNum(book.bookNumber)}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs sm:text-[13px] font-semibold text-slate-900 dark:text-white truncate">
                            {titleLocalized}
                          </div>
                          <div className="flex items-center gap-1.5 text-[10.5px] text-slate-500 dark:text-slate-400 font-mono tabular-nums mt-0.5">
                            <span>
                              #{fmtNum(book.startHadithNumber)}–{fmtNum(book.endHadithNumber)}
                            </span>
                            <span>·</span>
                            <span>{fmtNum(book.totalHadiths)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {isCached && (
                          <CheckCircle2
                            className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0"
                            aria-label={ex.downloaded}
                          />
                        )}
                        <ChevronRight className="w-4 h-4 text-slate-400 rtl:rotate-180 shrink-0" />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* MODE 2: CURATED VERIFIED SELECTIONS */}
      {tabMode === 'curated' && (
        <div className="flex flex-col gap-3">
          {VERIFIED_HADITHS.map((hadith, idx) => {
            const isBookmarked = bookmarks.includes(hadith.id);
            const collectionName = hadith.collectionName[language] || hadith.collectionName.en;
            const chapter = hadith.chapterTitle[language] || hadith.chapterTitle.en;
            const translation = hadith.translations[language] || hadith.translations.en;
            const isPlayingThis =
              playerSnap?.track?.hadithId === hadith.id && Boolean(playerSnap?.isPlaying);

            return (
              <article
                key={hadith.id}
                id={`hadith-card-${hadith.id}`}
                data-scroll-anchor="true"
                className={`p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border shadow-sm flex flex-col justify-between transition-colors ${
                  isPlayingThis
                    ? 'border-emerald-500 ring-2 ring-emerald-500/20'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                        {localizeHadithGrade(hadith.grading, language)}
                      </span>
                      <span className="text-slate-400" aria-hidden="true">·</span>
                      <span className="text-slate-600 dark:text-slate-300 font-medium">
                        {collectionName} #{fmtNum(hadith.hadithNumber)}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      {isTtsSupported() && (
                        <button
                          type="button"
                          onClick={() => handleListenCuratedFrom(idx)}
                          className={`min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
                            isPlayingThis
                              ? 'bg-emerald-700 text-white'
                              : 'text-slate-500 dark:text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-400'
                          }`}
                          title={isPlayingThis ? ex.pause : ex.deviceTtsNotice}
                          aria-label={isPlayingThis ? ex.pause : ex.listen}
                        >
                          {isPlayingThis ? <Pause className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleToggleBookmark(hadith.id, 'hadith')}
                        className={`min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
                          isBookmarked ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                        }`}
                        title={isBookmarked ? t.bookmarked : t.bookmark}
                        aria-label={isBookmarked ? t.bookmarked : t.bookmark}
                      >
                        <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-1.5">
                    {chapter}
                  </h3>

                  <p
                    dir="rtl"
                    className="mt-2 text-lg font-amiri text-slate-900 dark:text-slate-100 leading-relaxed line-clamp-2 text-end"
                  >
                    {hadith.arabicText}
                  </p>

                  <p className="mt-2 text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                    {translation}
                  </p>
                </div>

                <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-500 truncate">
                    {hadith.grader}
                  </span>
                  <button
                    type="button"
                    onClick={() => openCuratedReader(hadith)}
                    className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer min-h-[32px] px-2 shrink-0"
                  >
                    {t.readFullHadith}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* MODE 3: HADEETHENC ENCYCLOPEDIA */}
      {tabMode === 'hadeethenc' && (
        <HadeethEncPanel
          initialRecordId={deepLinkHadeethEncId}
          onInitialRecordConsumed={() => setDeepLinkHadeethEncId(null)}
        />
      )}

      {/* MODE 4: BOOKMARKS */}
      {tabMode === 'bookmarks' && (
        <div className="flex flex-col gap-3">
          {hadithBookmarkIds.length === 0 ? (
            <div className="p-10 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 text-xs">
              {ex.noRecentReading}
            </div>
          ) : (
            <>
              {VERIFIED_HADITHS.filter((h) => bookmarks.includes(h.id)).map((hadith) => (
                <article
                  key={hadith.id}
                  className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-emerald-700 dark:text-emerald-400 font-bold">
                        {hadith.collectionName[language] || hadith.collectionName.en} #{fmtNum(hadith.hadithNumber)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleToggleBookmark(hadith.id, 'hadith')}
                        className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center text-emerald-700 dark:text-emerald-400 rounded-lg cursor-pointer"
                        aria-label={ex.remove}
                      >
                        <Bookmark className="w-4 h-4 fill-current" />
                      </button>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-1.5">
                      {hadith.chapterTitle[language] || hadith.chapterTitle.en}
                    </h3>
                    <p className="mt-1.5 text-xs md:text-sm text-slate-600 dark:text-slate-300">
                      {hadith.translations[language] || hadith.translations.en}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openCuratedReader(hadith)}
                    className="mt-2.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 self-end cursor-pointer min-h-[32px] px-2"
                  >
                    {t.readFullHadith}
                  </button>
                </article>
              ))}

              {hadithBookmarkIds
                .filter((id) => id.startsWith('bukhari_') || id.startsWith('hadeethenc_'))
                .map((id) => {
                  const isHadeethEnc = id.startsWith('hadeethenc_');
                  const numeric = id.replace(/^(bukhari_|hadeethenc_)/, '');
                  return (
                    <div
                      key={id}
                      className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          {isHadeethEnc ? `${ex.tabHadeethEnc} #${fmtNum(numeric)}` : `${ex.tabBukhari} #${fmtNum(numeric)}`}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {ex.saved}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {isHadeethEnc ? (
                          <button
                            type="button"
                            onClick={() => {
                              setTabMode('hadeethenc');
                              setDeepLinkHadeethEncId(numeric);
                            }}
                            className="min-h-[34px] px-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-xs font-semibold cursor-pointer"
                          >
                            {ex.open}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              const n = parseInt(numeric, 10);
                              const book = findBukhariBookByHadithNumber(n);
                              if (book) {
                                openBukhariReader(book, n, 'first');
                              }
                            }}
                            className="min-h-[34px] px-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-xs font-semibold cursor-pointer"
                          >
                            {ex.open}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleToggleBookmark(id, isHadeethEnc ? 'hadeethenc' : 'hadith')}
                          className="min-h-[34px] px-2.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-semibold cursor-pointer"
                        >
                          {ex.remove}
                        </button>
                      </div>
                    </div>
                  );
                })}
            </>
          )}
        </div>
      )}

      {/* Full-Screen Book-Style Readers */}
      <HadithDetailModal
        hadith={selectedCuratedHadith}
        allHadiths={VERIFIED_HADITHS}
        onSelectHadith={setSelectedCuratedHadith}
        onClose={() => closeActiveReaders(false)}
      />

      <BukhariBookReaderModal
        book={activeBukhariBook}
        initialHadithNumber={jumpHadithTarget}
        initialEdge={activeBukhariEdge}
        onNavigateBook={(targetBook, edge) => {
          setJumpHadithTarget(undefined);
          setActiveBukhariEdge(edge);
          setActiveBukhariBook(targetBook);
        }}
        onClose={() => closeActiveReaders(false)}
      />
    </div>
  );
};
