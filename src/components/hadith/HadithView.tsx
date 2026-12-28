import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  ChevronRight,
  Download,
  Globe,
  Library,
  Pause,
  Search,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BUKHARI_BOOKS_INDEX, findBukhariBookByHadithNumber } from '../../data/bukhari-books-index';
import { VERIFIED_HADITHS } from '../../data/verified-content';
import { BukhariBookSummary, HadithRecord } from '../../types';
import {
  downloadBukhariPack,
  ESSENTIAL_WORSHIP_BOOKS,
} from '../../services/bukhari-service';
import { getCachedBukhariBookNumbers } from '../../services/storage';
import { localizeDigits } from '../../services/prayer-service';
import { AudioPlayerSnapshot, audioPlayer } from '../../services/audio/audio-player';
import { filterQuarantinedItems } from '../../services/content/quarantine-registry';
import { isTtsSupported } from '../../services/providers/quran-audio-adapter';
import { UI_LABELS } from '../../services/content/display-labels';
import { captureWindowScroll, restoreScrollSnapshot } from '../../services/navigation/scroll-restoration';
import { HadithDetailModal } from './HadithDetailModal';
import { BukhariBookReaderModal } from './BukhariBookReaderModal';
import { HadeethEncPanel } from './HadeethEncPanel';

const HADITH_STATE_KEY = 'salah_hadith_ui_state';

function readHadithUiState(): { tabMode?: HadithTabMode; searchQuery?: string } {
  if (typeof window === 'undefined' || !window.sessionStorage) return {};
  try {
    const raw = window.sessionStorage.getItem(HADITH_STATE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

type HadithTabMode = 'bukhari_all' | 'hadeethenc' | 'curated' | 'bookmarks';

export const HadithView: React.FC = () => {
  const {
    language,
    t,
    ex,
    accessibilityPrefs,
    bookmarks,
    handleToggleBookmark,
    notify,
  } = useApp();
  const savedUi = readHadithUiState();
  const [tabMode, setTabMode] = useState<HadithTabMode>(savedUi.tabMode || 'bukhari_all');

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState(savedUi.searchQuery || '');
  const [hadithNumberJump, setHadithNumberJump] = useState('');
  const [selectedCuratedHadith, setSelectedCuratedHadith] = useState<HadithRecord | null>(null);
  const [playerSnap, setPlayerSnap] = useState<AudioPlayerSnapshot | null>(null);

  // Bukhari Reader state
  const [activeBukhariBook, setActiveBukhariBook] = useState<BukhariBookSummary | null>(null);
  const [jumpHadithTarget, setJumpHadithTarget] = useState<number | undefined>(undefined);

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
      window.sessionStorage.setItem(HADITH_STATE_KEY, JSON.stringify({ tabMode, searchQuery }));
    } catch {
      // ignore
    }
  }, [tabMode, searchQuery]);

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

  // Filter Bukhari books by search
  const filteredBukhariBooks = BUKHARI_BOOKS_INDEX.filter((b) => {
    if (!searchQuery.trim()) return true;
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
      setJumpHadithTarget(num);
      setActiveBukhariBook(book);
    }
  };

  const handleDownloadPack = async (packType: 'essential' | 'full') => {
    const list =
      packType === 'essential'
        ? ESSENTIAL_WORSHIP_BOOKS
        : BUKHARI_BOOKS_INDEX.map((b) => b.bookNumber);

    setDownloadProgress({ done: 0, total: list.length });

    try {
      await downloadBukhariPack(list, (done, total) => {
        setDownloadProgress({ done, total });
      });
      const updated = await getCachedBukhariBookNumbers();
      setCachedBookNumbers(updated);
      notify(`${updated.length} / 97`, 'success');
    } catch {
      notify(ex.errServerMsg, 'warning');
    } finally {
      setDownloadProgress(null);
    }
  };

  const tabs: Array<{ id: HadithTabMode; label: string; icon: React.ReactNode }> = [
    { id: 'bukhari_all', label: ex.tabBukhari, icon: <Library className="w-3.5 h-3.5 shrink-0" /> },
    { id: 'hadeethenc', label: ex.tabHadeethEnc, icon: <Globe className="w-3.5 h-3.5 shrink-0" /> },
    { id: 'curated', label: ex.tabCurated, icon: <Sparkles className="w-3.5 h-3.5 shrink-0" /> },
    {
      id: 'bookmarks',
      label: `${ex.tabBookmarks} (${fmtNum(hadithBookmarkIds.length)})`,
      icon: <Bookmark className="w-3.5 h-3.5 shrink-0" />,
    },
  ];

  return (
    <div className="w-full flex flex-col gap-4 pb-24">
      {/* 4-Tab Switcher */}
      <div
        role="tablist"
        aria-label={t.navHadith}
        className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl"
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
              className={`min-h-[42px] flex items-center justify-center gap-1.5 px-2 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                active
                  ? 'bg-white dark:bg-slate-900 text-emerald-800 dark:text-emerald-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.icon}
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* MODE 1: COMPLETE SAHIH AL-BUKHARI */}
      {tabMode === 'bukhari_all' && (
        <div className="flex flex-col gap-4">
          {/* Direct Hadith # Jump Bar */}
          <form
            onSubmit={handleJumpToHadith}
            className="flex items-end gap-2 p-3.5 rounded-2xl bg-gradient-to-r from-emerald-900 to-teal-900 text-white shadow-sm"
          >
            <div className="flex-1 min-w-0">
              <label
                htmlFor="bukhari-jump-input"
                className="text-[11px] uppercase font-bold text-emerald-200 tracking-wider block mb-1"
              >
                {ex.tabBukhari} (#1–#7563)
              </label>
              <input
                id="bukhari-jump-input"
                type="number"
                min="1"
                max="7563"
                placeholder="1–7563"
                value={hadithNumberJump}
                onChange={(e) => setHadithNumberJump(e.target.value)}
                className="w-full min-h-[40px] bg-white/10 border border-white/20 rounded-xl px-3 py-1.5 text-sm text-white placeholder:text-white/60 focus:outline-none focus:bg-white/20"
              />
            </div>
            <button
              type="submit"
              className="min-h-[40px] px-4 py-1.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-xs transition-colors shrink-0 cursor-pointer"
            >
              {ex.jump}
            </button>
          </form>

          {/* Offline Pack Download Banner */}
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                <Download className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                <span>{ex.downloadsTitle}</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {fmtNum(cachedBookNumbers.length)} / {fmtNum(97)} — {ex.cachedBukhariLabel}
              </p>
            </div>

            {downloadProgress ? (
              <div className="w-full sm:w-48 flex flex-col gap-1">
                <div className="flex justify-between text-[11px] text-slate-500 font-mono">
                  <span>{ex.loading}</span>
                  <span>
                    {fmtNum(downloadProgress.done)} / {fmtNum(downloadProgress.total)}
                  </span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-emerald-700 h-full transition-all"
                    style={{ width: `${(downloadProgress.done / downloadProgress.total) * 100}%` }}
                  />
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleDownloadPack('essential')}
                  className="min-h-[40px] px-3 py-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 rounded-lg hover:bg-emerald-100 transition-colors cursor-pointer"
                >
                  {ex.download} (17)
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadPack('full')}
                  className="min-h-[40px] px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
                >
                  {ex.download} (97)
                </button>
              </div>
            )}
          </div>

          {/* Search Books input */}
          <div className="relative w-full">
            <Search className="absolute start-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`${ex.search} (${ex.tabBukhari})...`}
              className="w-full min-h-[44px] ps-10 pe-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs md:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-600"
            />
          </div>

          {/* 97 Books Catalog Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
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
                  onClick={() => {
                    setJumpHadithTarget(undefined);
                    setActiveBukhariBook(book);
                  }}
                  className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500 dark:hover:border-emerald-600 transition-colors text-start flex flex-col justify-between group shadow-xs cursor-pointer"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400 font-mono">
                        #{fmtNum(book.bookNumber)}
                      </span>
                      {isCached ? (
                        <span className="flex items-center gap-1 text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{ex.downloaded}</span>
                        </span>
                      ) : (
                        <span className="text-[11px] text-slate-500 font-mono">
                          {fmtNum(book.totalHadiths)}
                        </span>
                      )}
                    </div>

                    <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-1.5 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors line-clamp-1">
                      {titleLocalized}
                    </h4>

                    <div
                      dir="rtl"
                      className="text-sm text-slate-600 dark:text-slate-400 font-amiri mt-1 text-end truncate"
                    >
                      {book.titleAr}
                    </div>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
                    <span className="font-mono">
                      #{fmtNum(book.startHadithNumber)}–#{fmtNum(book.endHadithNumber)}
                    </span>
                    <span className="flex items-center gap-0.5 text-emerald-700 dark:text-emerald-400 font-semibold">
                      <span>{ex.open}</span>
                      <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* MODE 2: HADEETHENC ENCYCLOPEDIA */}
      {tabMode === 'hadeethenc' && <HadeethEncPanel />}

      {/* MODE 3: CURATED TOP SELECTIONS */}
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
                className={`p-5 rounded-2xl bg-white dark:bg-slate-900 border shadow-sm flex flex-col justify-between transition-colors ${
                  isPlayingThis
                    ? 'border-emerald-500 ring-2 ring-emerald-500/20'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                        {hadith.grading}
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
                          className={`min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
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
                        className={`min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
                          isBookmarked ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                        }`}
                        title={isBookmarked ? t.bookmarked : t.bookmark}
                        aria-label={isBookmarked ? t.bookmarked : t.bookmark}
                      >
                        <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-2">
                    {chapter}
                  </h3>

                  <p
                    dir="rtl"
                    className="mt-2.5 text-lg font-amiri text-slate-900 dark:text-slate-100 leading-relaxed line-clamp-2 text-end"
                  >
                    {hadith.arabicText}
                  </p>

                  <p className="mt-2 text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                    {translation}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-500">
                    {hadith.grader}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedCuratedHadith(hadith)}
                    className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer min-h-[36px] px-2"
                  >
                    {t.readFullHadith}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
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
                  className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-emerald-700 dark:text-emerald-400 font-bold">
                        {hadith.collectionName[language] || hadith.collectionName.en} #{fmtNum(hadith.hadithNumber)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleToggleBookmark(hadith.id, 'hadith')}
                        className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center text-emerald-700 dark:text-emerald-400 rounded-lg cursor-pointer"
                        aria-label={ex.remove}
                      >
                        <Bookmark className="w-4 h-4 fill-current" />
                      </button>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-2">
                      {hadith.chapterTitle[language] || hadith.chapterTitle.en}
                    </h3>
                    <p className="mt-2 text-xs md:text-sm text-slate-600 dark:text-slate-300">
                      {hadith.translations[language] || hadith.translations.en}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedCuratedHadith(hadith)}
                    className="mt-3 text-xs font-semibold text-emerald-700 dark:text-emerald-400 self-end cursor-pointer min-h-[36px] px-2"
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
                      className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3"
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
                        {!isHadeethEnc && (
                          <button
                            type="button"
                            onClick={() => {
                              const n = parseInt(numeric, 10);
                              const book = findBukhariBookByHadithNumber(n);
                              if (book) {
                                setJumpHadithTarget(n);
                                setActiveBukhariBook(book);
                              }
                            }}
                            className="min-h-[38px] px-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-xs font-semibold cursor-pointer"
                          >
                            {ex.open}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleToggleBookmark(id, isHadeethEnc ? 'hadeethenc' : 'hadith')}
                          className="min-h-[38px] px-2.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-semibold cursor-pointer"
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

      {/* Modals */}
      <HadithDetailModal
        hadith={selectedCuratedHadith}
        onClose={() => setSelectedCuratedHadith(null)}
      />

      <BukhariBookReaderModal
        book={activeBukhariBook}
        initialHadithNumber={jumpHadithTarget}
        onClose={() => {
          setActiveBukhariBook(null);
          setJumpHadithTarget(undefined);
        }}
      />
    </div>
  );
};
