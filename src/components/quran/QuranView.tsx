import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  BookOpen,
  BookOpenText,
  Bookmark,
  Check,
  Download,
  ExternalLink,
  Maximize2,
  Minimize2,
  MoreHorizontal,
  Pause,
  Play,
  Search,
  Settings2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { JUZ_STARTS, SURAHS_META, getSurahMeta } from '../../data/surahs-meta';
import {
  DEFAULT_QURAN_TRANSLATIONS,
  fetchAvailableQuranTranslations,
  fetchQuranSurah,
} from '../../services/providers/quranenc-adapter';
import {
  VERIFIED_ARABIC_RECITERS,
  buildQuranPlaybackQueue,
  getLanguageOption,
  getShortTranslatorName,
  resolveSynchronizedSurahTrack,
} from '../../services/providers/quran-audio-adapter';
import {
  fetchMp3QuranAyahTimingsFull,
  findActiveAyahTiming,
} from '../../services/audio/recitation-timing-service';
import { resolveQuranEncAyahUrl } from '../../services/content/hadith-references';
import {
  formatJuzLabel,
  formatLastListeningLabel,
  formatQuranContinueRef,
  formatSurahName,
  formatTranslationEditionLabel,
} from '../../services/content/display-labels';
import { deleteQuranSurahCache, getCachedQuranSurahsMeta } from '../../services/storage';
import {
  AudioPlaybackMode,
  GlowIntensity,
  HighlightColorPreset,
  QuranSurahCacheRecord,
  QuranTranslationMeta,
  RecitationHighlightLevel,
  SupportedLanguage,
} from '../../types';
import { ErrorState } from '../common/ErrorState';
import { DeferredReveal, QuranAyahsSkeleton } from '../common/Skeletons';
import { ApiClientError } from '../../services/api/api-client';
import { ContentActionMenu } from '../common/ContentActionMenu';
import {
  AudioPlayerSnapshot,
  audioPlayer,
  getLastListeningState,
} from '../../services/audio/audio-player';
import { localizeDigits } from '../../services/prayer-service';
import { APP_CONFIG } from '../../config/app-config';
import { getAudioStrings } from '../../localization/audio-strings';
import { JuzDropdown, LanguageDropdown, SurahDropdown } from './QuranDropdowns';
import { RecitationGlowOverlay } from './RecitationGlowOverlay';
import { ReaderSettingsSheet } from './ReaderSettingsSheet';
import { QuranPaperReader } from './QuranPaperReader';
import {
  QURAN_PAPER_STRINGS,
  QuranPaperMarker,
  getQuranPaperMarker,
} from '../../services/navigation/paper-marker';
import { useRecitationSync } from '../../hooks/useRecitationSync';
import {
  captureWindowScroll,
  getJuzForAyah,
  restoreScrollSnapshot,
} from '../../services/navigation/scroll-restoration';

export const QuranView: React.FC = () => {
  const {
    language,
    ex,
    contentPrefs,
    updateContentPrefs,
    resetContentPrefs,
    accessibilityPrefs,
    resolvedTheme,
    updateAccessibilityPrefs,
    bookmarks,
    handleToggleBookmark,
    recordReadingHistory,
    routeParam,
    navigate,
    notify,
    openReportModal,
  } = useApp();

  const aStr = getAudioStrings(language);
  const useLocalDigits = accessibilityPrefs.localizedNumerals;

  const [listMode, setListMode] = useState<'surah' | 'juz'>('surah');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSurah, setSelectedSurah] = useState<number | null>(() => {
    const parsed = routeParam ? parseInt(routeParam.split(':')[0], 10) : NaN;
    return Number.isInteger(parsed) && parsed >= 1 && parsed <= 114 ? parsed : null;
  });
  const [pendingScrollAyah, setPendingScrollAyah] = useState<number | null>(() => {
    if (!routeParam || !routeParam.includes(':')) return null;
    const aya = parseInt(routeParam.split(':')[1], 10);
    return Number.isInteger(aya) && aya >= 1 ? aya : null;
  });
  const [highlightedAyah, setHighlightedAyah] = useState<number | null>(null);
  const [visibleJuz, setVisibleJuz] = useState<number>(1);
  const [translations, setTranslations] = useState<QuranTranslationMeta[]>(DEFAULT_QURAN_TRANSLATIONS);
  const [surahData, setSurahData] = useState<QuranSurahCacheRecord | null>(null);
  const [compareData, setCompareData] = useState<QuranSurahCacheRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorKind, setErrorKind] = useState<'OFFLINE' | 'TIMEOUT' | 'RATE_LIMITED' | 'SERVER_ERROR' | null>(null);
  const [cachedKeys, setCachedKeys] = useState<Set<string>>(new Set());
  const [expandedFootnotes, setExpandedFootnotes] = useState<Set<number>>(new Set());
  const [savingOffline, setSavingOffline] = useState(false);
  const [playerSnap, setPlayerSnap] = useState<AudioPlayerSnapshot | null>(null);
  const [autoFollowSuspended, setAutoFollowSuspended] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toolbarCollapsed, setToolbarCollapsed] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [paperModeOpen, setPaperModeOpen] = useState(false);
  const [paperTarget, setPaperTarget] = useState<{ surah: number; ayah: number }>({
    surah: 1,
    ayah: 1,
  });
  const [paperMarker, setPaperMarker] = useState<QuranPaperMarker | null>(() =>
    getQuranPaperMarker()
  );
  const paperStrings = QURAN_PAPER_STRINGS[language] || QURAN_PAPER_STRINGS.en;

  const openPaperMode = useCallback(
    (surahNum?: number, ayahNum?: number) => {
      const markerNow = getQuranPaperMarker();
      setPaperMarker(markerNow);
      const last = getLastListeningState();
      const targetS =
        surahNum && surahNum >= 1 && surahNum <= 114
          ? surahNum
          : markerNow?.surah || last?.sura || 1;
      const targetA =
        ayahNum && ayahNum >= 1
          ? ayahNum
          : surahNum && markerNow?.surah === surahNum
          ? markerNow.ayah
          : !surahNum && markerNow
          ? markerNow.ayah
          : last?.sura === targetS && last.aya
          ? last.aya
          : 1;
      setPaperTarget({ surah: targetS, ayah: targetA });
      setPaperModeOpen(true);
    },
    []
  );

  const abortRef = useRef<AbortController | null>(null);
  const lastAutoScrolledAyahRef = useRef<string | null>(null);
  const isProgrammaticScrollRef = useRef(false);
  const lastScrollYRef = useRef(0);
  const prefsRef = useRef(contentPrefs);
  const langRef = useRef(language);
  const translationsRef = useRef(translations);

  prefsRef.current = contentPrefs;
  langRef.current = language;
  translationsRef.current = translations;

  useEffect(() => {
    return audioPlayer.subscribe(setPlayerSnap);
  }, []);

  // Register continuous next/previous Surah loader so playback never stops at 1:7!
  useEffect(() => {
    audioPlayer.setSurahLoader(async (targetSurah, opts) => {
      const p = prefsRef.current;
      const uiLang = langRef.current;
      const transList = translationsRef.current;
      const tMeta =
        transList.find((tr) => tr.key === p.quranTranslationKey) || DEFAULT_QURAN_TRANSLATIONS[0];
      const mode: AudioPlaybackMode = p.playbackMode || 'arabic';
      const reciterId = p.selectedReciter || VERIFIED_ARABIC_RECITERS[0].id;

      const record = await fetchQuranSurah(tMeta.key, targetSurah);
      if (!record || record.ayahs.length === 0) return null;

      let continuousMeta = null;
      if (mode === 'arabic') {
        const resolved = await resolveSynchronizedSurahTrack({
          sura: targetSurah,
          reciterId,
          startAyah: 1,
          uiLanguage: uiLang,
        });
        if (resolved) continuousMeta = resolved.meta;
      }

      const { tracks, notice } = buildQuranPlaybackQueue({
        sura: targetSurah,
        ayahs: record.ayahs,
        startAyah: 1,
        playbackMode: mode,
        reciterId,
        translationKey: tMeta.key,
        translationLanguage: tMeta.languageCode,
        uiLanguage: uiLang,
        continuousMeta,
        continuousStartSeekSec: 0,
      });

      if (tracks.length === 0) return null;
      const startIndex = opts?.startFromEnd ? tracks.length - 1 : 0;
      return { tracks, notice, startIndex };
    });

    const unsubAdvance = audioPlayer.onSurahAutoAdvanced((newSurah) => {
      if (prefsRef.current.followRecitation ?? true) {
        setAutoFollowSuspended(false);
        lastAutoScrolledAyahRef.current = null;
        setPendingScrollAyah(1);
        setSelectedSurah(newSurah);
        navigate('quran', String(newSurah), { replace: true, scrollToTop: true });
      }
    });

    return () => {
      unsubAdvance();
      audioPlayer.setSurahLoader(null);
    };
  }, [navigate]);

  useEffect(() => {
    if (!routeParam) return;
    const [sPart, aPart] = routeParam.split(':');
    const parsedSura = parseInt(sPart, 10);
    if (Number.isInteger(parsedSura) && parsedSura >= 1 && parsedSura <= 114) {
      setSelectedSurah(parsedSura);
      if (aPart) {
        const parsedAya = parseInt(aPart, 10);
        if (Number.isInteger(parsedAya) && parsedAya >= 1) {
          setPendingScrollAyah(parsedAya);
        }
      }
    }
  }, [routeParam]);

  useEffect(() => {
    const ctrl = new AbortController();
    fetchAvailableQuranTranslations(ctrl.signal).then(setTranslations).catch(() => {});
    refreshCachedList();
    return () => ctrl.abort();
  }, []);

  const refreshCachedList = async () => {
    const list = await getCachedQuranSurahsMeta();
    setCachedKeys(new Set(list.map((i) => i.cacheId)));
  };

  useEffect(() => {
    if (!selectedSurah) {
      return restoreScrollSnapshot('quran');
    }

    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;

    setLoading(true);
    setErrorKind(null);
    setExpandedFootnotes(new Set());
    setToolbarCollapsed(false);

    const primaryKey = contentPrefs.quranTranslationKey;
    const secondaryKey =
      contentPrefs.quranViewMode === 'compare' &&
      contentPrefs.quranSecondaryTranslationKey &&
      contentPrefs.quranSecondaryTranslationKey !== primaryKey
        ? contentPrefs.quranSecondaryTranslationKey
        : null;

    Promise.all([
      fetchQuranSurah(primaryKey, selectedSurah, { signal: ctrl.signal }),
      secondaryKey
        ? fetchQuranSurah(secondaryKey, selectedSurah, { signal: ctrl.signal }).catch(() => null)
        : Promise.resolve(null),
    ])
      .then(([primary, secondary]) => {
        if (ctrl.signal.aborted) return;
        setSurahData(primary);
        setCompareData(secondary);
        setLoading(false);
        setVisibleJuz(getJuzForAyah(selectedSurah, 1));
        refreshCachedList();

        const meta = getSurahMeta(selectedSurah);
        if (meta) {
          const editionLabel = formatTranslationEditionLabel(primaryKey, language, 'short');
          recordReadingHistory({
            id: `quran:${selectedSurah}`,
            kind: 'quran',
            title: `${meta.number}. ${formatSurahName(selectedSurah, language)}`,
            subtitle: `${meta.nameAr} · ${editionLabel}`,
            route: 'quran',
            surah: selectedSurah,
            ayah: pendingScrollAyah || undefined,
            translationKey: primaryKey,
            updatedAt: Date.now(),
          });
        }
      })
      .catch((err) => {
        if (ctrl.signal.aborted) return;
        setLoading(false);
        if (err instanceof ApiClientError) {
          if (err.code === 'OFFLINE') setErrorKind('OFFLINE');
          else if (err.code === 'TIMEOUT') setErrorKind('TIMEOUT');
          else if (err.code === 'RATE_LIMITED') setErrorKind('RATE_LIMITED');
          else setErrorKind('SERVER_ERROR');
        } else {
          setErrorKind('SERVER_ERROR');
        }
      });

    return () => ctrl.abort();
  }, [
    selectedSurah,
    contentPrefs.quranTranslationKey,
    contentPrefs.quranSecondaryTranslationKey,
    contentPrefs.quranViewMode,
  ]);

  // Save current reader anchor on unmount
  useEffect(() => {
    if (!selectedSurah) return;
    return () => {
      captureWindowScroll(`quran:${selectedSurah}`, {
        anchorSelector: '[data-scroll-anchor="true"]',
      });
    };
  }, [selectedSurah]);

  // Live letter/word/ayah synchronization hook driven by HTMLAudioElement.currentTime
  const highlightLevel: RecitationHighlightLevel = contentPrefs.highlightLevel || 'letter';
  const glowIntensity: GlowIntensity = contentPrefs.glowIntensity || 'subtle';
  const highlightColor: HighlightColorPreset = contentPrefs.highlightColor || 'gold';
  const { activeHighlight, ayahTimings } = useRecitationSync({
    selectedSurah,
    ayahs: surahData?.ayahs,
    playerSnap,
    highlightLevel,
    uiLanguage: language,
  });

  // Scroll to explicit target Ayah or restore saved scroll anchor
  useEffect(() => {
    if (loading || !surahData || !selectedSurah) return;

    if (pendingScrollAyah !== null) {
      let attempts = 0;
      let rafId = 0;
      const tryJump = () => {
        const el = document.getElementById(`ayah-${selectedSurah}-${pendingScrollAyah}`);
        if (el) {
          isProgrammaticScrollRef.current = true;
          const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
          el.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'center' });
          setVisibleJuz(getJuzForAyah(selectedSurah, pendingScrollAyah));
          setHighlightedAyah(pendingScrollAyah);
          setPendingScrollAyah(null);
          setTimeout(() => {
            isProgrammaticScrollRef.current = false;
          }, 450);
          setTimeout(() => {
            setHighlightedAyah((prev) => (prev === pendingScrollAyah ? null : prev));
          }, 2200);
          return;
        }
        attempts += 1;
        if (attempts < 12) rafId = window.requestAnimationFrame(tryJump);
      };
      rafId = window.requestAnimationFrame(tryJump);
      return () => {
        if (rafId) window.cancelAnimationFrame(rafId);
      };
    }

    return restoreScrollSnapshot(`quran:${selectedSurah}`, { maxAttempts: 10 });
  }, [loading, surahData, selectedSurah, pendingScrollAyah]);

  // Collapsible toolbar + visible Juz tracker + auto-scroll suspension on manual scroll
  useEffect(() => {
    if (!selectedSurah || !surahData) return;
    let rafId = 0;
    lastScrollYRef.current = window.scrollY || 0;

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const currY = window.scrollY || 0;
        const delta = currY - lastScrollYRef.current;

        // Hysteresis prevents flickering during small scroll adjustments
        if (!settingsOpen && !moreMenuOpen && !isProgrammaticScrollRef.current) {
          if (currY < 60) {
            setToolbarCollapsed(false);
          } else if (delta > 36) {
            setToolbarCollapsed(true);
          } else if (delta < -28) {
            setToolbarCollapsed(false);
          }
        }
        if (Math.abs(delta) > 20) lastScrollYRef.current = currY;

        const anchors = document.querySelectorAll<HTMLElement>('[data-ayah-num]');
        for (const el of anchors) {
          const rect = el.getBoundingClientRect();
          if (rect.bottom >= 140) {
            const ayaNum = Number(el.getAttribute('data-ayah-num'));
            if (Number.isInteger(ayaNum)) {
              setVisibleJuz(getJuzForAyah(selectedSurah, ayaNum));
            }
            break;
          }
        }

        if (
          !isProgrammaticScrollRef.current &&
          playerSnap?.isPlaying &&
          playerSnap?.track?.sura === selectedSurah
        ) {
          const activeEl = document.getElementById(
            `ayah-${playerSnap.track.sura}-${playerSnap.track.aya}`
          );
          if (activeEl) {
            const r = activeEl.getBoundingClientRect();
            const outOfView = r.bottom < 110 || r.top > window.innerHeight - 130;
            if (outOfView) setAutoFollowSuspended(true);
          }
        }
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [
    selectedSurah,
    surahData,
    settingsOpen,
    moreMenuOpen,
    playerSnap?.isPlaying,
    playerSnap?.track?.sura,
    playerSnap?.track?.aya,
  ]);

  // Auto-scroll ONLY when active playing Ayah changes (never on every frame!)
  useEffect(() => {
    const t = playerSnap?.track;
    if (!t || !playerSnap?.isPlaying || !t.sura || !t.aya) return;
    if (t.sura !== selectedSurah) return;
    if (!playerSnap.autoScroll || autoFollowSuspended) return;

    const key = `${t.sura}:${t.aya}`;
    if (lastAutoScrolledAyahRef.current === key) return;
    lastAutoScrolledAyahRef.current = key;

    const el = document.getElementById(`ayah-${t.sura}-${t.aya}`);
    if (el) {
      isProgrammaticScrollRef.current = true;
      const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'center' });
      setTimeout(() => {
        isProgrammaticScrollRef.current = false;
      }, 450);
    }
  }, [
    playerSnap?.track?.sura,
    playerSnap?.track?.aya,
    playerSnap?.isPlaying,
    playerSnap?.autoScroll,
    selectedSurah,
    autoFollowSuspended,
  ]);

  const filteredSurahs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return SURAHS_META;
    return SURAHS_META.filter(
      (s) =>
        String(s.number).includes(q) ||
        s.nameEn.toLowerCase().includes(q) ||
        s.nameBn.toLowerCase().includes(q) ||
        s.nameAr.includes(q)
    );
  }, [searchQuery]);

  const handleReturnToPlaying = useCallback(() => {
    const t = playerSnap?.track;
    if (!t || !t.sura || !t.aya) return;
    setAutoFollowSuspended(false);
    lastAutoScrolledAyahRef.current = null;
    if (t.sura !== selectedSurah) {
      setPendingScrollAyah(t.aya);
      setSelectedSurah(t.sura);
      navigate('quran', `${t.sura}:${t.aya}`, { scrollToTop: false });
      return;
    }
    const el = document.getElementById(`ayah-${t.sura}-${t.aya}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [playerSnap?.track, selectedSurah, navigate]);

  if (APP_CONFIG.maintenance.sections.quran) {
    return <ErrorState kind="MAINTENANCE" language={language} />;
  }

  const activeTranslationMeta =
    translations.find((tr) => tr.key === contentPrefs.quranTranslationKey) ||
    DEFAULT_QURAN_TRANSLATIONS[0];

  const activeTextLangCode = (activeTranslationMeta?.languageCode ||
    contentPrefs.selectedTextLanguage ||
    'en') as SupportedLanguage;
  const activePlaybackMode: AudioPlaybackMode = contentPrefs.playbackMode || 'arabic';
  const activeReciterId = contentPrefs.selectedReciter || VERIFIED_ARABIC_RECITERS[0].id;

  const handleOpenSurah = (num: number, explicitTop = true) => {
    setPendingScrollAyah(null);
    setSelectedSurah(num);
    navigate('quran', String(num), { scrollToTop: explicitTop });
  };

  const handleSelectJuz = (_juz: number, sura: number, aya: number) => {
    setPendingScrollAyah(aya);
    setSelectedSurah(sura);
    navigate('quran', aya > 1 ? `${sura}:${aya}` : String(sura), { scrollToTop: false });
  };

  const handleBackToList = () => {
    if (selectedSurah) {
      captureWindowScroll(`quran:${selectedSurah}`, {
        anchorSelector: '[data-scroll-anchor="true"]',
      });
    }
    setSelectedSurah(null);
    setPendingScrollAyah(null);
    updateContentPrefs({ focusReadingMode: false });
    navigate('quran', undefined, { scrollToTop: false });
  };

  const handleSelectReaderLanguage = (langCode: SupportedLanguage) => {
    const opt = getLanguageOption(langCode);
    const matching = translations.filter((tr) => tr.languageCode === langCode);
    const nextKey = matching.length > 0 ? matching[0].key : opt.defaultTranslationKey;
    updateContentPrefs({
      selectedTextLanguage: langCode,
      quranTranslationKey: nextKey,
    });
  };

  const handlePlayFromAyah = async (startAyah: number) => {
    if (!surahData || !selectedSurah) return;

    // Pressing Play on the currently playing Ayah toggles Pause
    if (
      playerSnap?.track?.sura === selectedSurah &&
      playerSnap?.track?.aya === startAyah &&
      playerSnap?.isPlaying
    ) {
      audioPlayer.pause();
      return;
    }

    // If same continuous MP3Quran Surah is already loaded, seek directly to verified Ayah startMs!
    if (
      activePlaybackMode === 'arabic' &&
      playerSnap?.track?.isContinuousSurah &&
      playerSnap?.track?.sura === selectedSurah &&
      playerSnap?.track?.reciterId === activeReciterId &&
      ayahTimings
    ) {
      const target = ayahTimings.find((a) => a.ayah === startAyah);
      if (target) {
        setAutoFollowSuspended(false);
        audioPlayer.seekToMs(target.startMs);
        audioPlayer.resume();
        const found = findActiveAyahTiming(ayahTimings, target.startMs);
        if (found) audioPlayer.updateActiveAyahFromTiming(selectedSurah, found.ayah);
        return;
      }
    }

    // Resolve synchronized continuous MP3Quran recording when Arabic Recitation is active
    let continuousMeta = null;
    let startSeekSec = 0;
    if (activePlaybackMode === 'arabic') {
      const resolved = await resolveSynchronizedSurahTrack({
        sura: selectedSurah,
        reciterId: activeReciterId,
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
    }

    const { tracks, notice } = buildQuranPlaybackQueue({
      sura: selectedSurah,
      ayahs: surahData.ayahs,
      startAyah,
      playbackMode: activePlaybackMode,
      reciterId: activeReciterId,
      translationKey: activeTranslationMeta.key,
      translationLanguage: activeTranslationMeta.languageCode,
      uiLanguage: language,
      continuousMeta,
      continuousStartSeekSec: startSeekSec,
    });

    if (tracks.length === 0) {
      notify(notice || ex.audioFailedRetry, 'warning');
      return;
    }

    setAutoFollowSuspended(false);
    lastAutoScrolledAyahRef.current = null;
    await audioPlayer.playQueue(tracks, 0, {
      notice,
      autoScroll: contentPrefs.autoScroll ?? true,
      autoNext: contentPrefs.autoNext ?? true,
      autoNextSurah: contentPrefs.autoNextSurah ?? true,
    });
  };

  const handleToggleOfflineSave = async () => {
    if (!selectedSurah) return;
    const cacheId = `${contentPrefs.quranTranslationKey}_${selectedSurah}`;
    setSavingOffline(true);
    try {
      if (cachedKeys.has(cacheId)) {
        await deleteQuranSurahCache(cacheId);
        notify(ex.remove, 'info');
      } else {
        await fetchQuranSurah(contentPrefs.quranTranslationKey, selectedSurah, {
          forceRefresh: true,
          saveAsPack: true,
        });
        notify(ex.downloaded, 'success');
      }
      await refreshCachedList();
    } catch {
      notify(ex.errStorageFullMsg, 'warning');
    } finally {
      setSavingOffline(false);
    }
  };

  // --- READER VIEW ---
  const paperReaderOverlay = paperModeOpen ? (
    <QuranPaperReader
      initialSurah={paperTarget.surah}
      initialAyah={paperTarget.ayah}
      translationKey={contentPrefs.quranTranslationKey}
      reciterId={contentPrefs.selectedReciter}
      highlightLevel={highlightLevel}
      autoNext={contentPrefs.autoNext ?? true}
      autoNextSurah={contentPrefs.autoNextSurah ?? true}
      language={language}
      useLocalDigits={useLocalDigits}
      isDarkTheme={resolvedTheme === 'dark'}
      resolvedTheme={resolvedTheme}
      onThemeChange={(mode) => updateAccessibilityPrefs({ theme: mode })}
      onMarkerChange={setPaperMarker}
      onReciterChange={(nextReciterId) => updateContentPrefs({ selectedReciter: nextReciterId })}
      onClose={(lastSurah, lastAyah) => {
        setPaperModeOpen(false);
        setPaperMarker(getQuranPaperMarker());
        if (selectedSurah && selectedSurah !== lastSurah) {
          setPendingScrollAyah(lastAyah);
          setSelectedSurah(lastSurah);
          navigate('quran', `${lastSurah}:${lastAyah}`);
        }
      }}
      onGoHome={() => {
        setPaperModeOpen(false);
        setPaperMarker(getQuranPaperMarker());
        navigate('home');
      }}
    />
  ) : null;

  if (selectedSurah) {
    const meta = getSurahMeta(selectedSurah);
    const cacheId = `${contentPrefs.quranTranslationKey}_${selectedSurah}`;
    const isOfflineCached = cachedKeys.has(cacheId);
    const isThisSurahPlaying =
      Boolean(playerSnap?.isPlaying) && playerSnap?.track?.sura === selectedSurah;
    const isPlayingAnotherSurah =
      Boolean(playerSnap?.isPlaying) &&
      Boolean(playerSnap?.track?.sura) &&
      playerSnap?.track?.sura !== selectedSurah;

    const showReturnPill =
      (autoFollowSuspended && isThisSurahPlaying && Boolean(playerSnap?.track?.aya)) ||
      isPlayingAnotherSurah;

    const arabicFontPx = Math.round(24 * contentPrefs.arabicFontScale);
    const arabicLineH = contentPrefs.arabicLineHeight ?? 2.25;
    const transScale = contentPrefs.translationFontScale ?? 1.0;

    return (
      <div
        className="w-full max-w-4xl mx-auto flex flex-col gap-3"
        style={{
          paddingBottom: 'calc(5rem + var(--player-offset, 0px) + env(safe-area-inset-bottom, 0px))',
        }}
      >
        {/* Compact Collapsible 2-Row Mobile-First Reader Toolbar (~92–100px target) */}
        <div
          data-reader-toolbar
          className="sticky top-12 sm:top-14 z-20 rounded-2xl bg-white/96 dark:bg-slate-900/96 backdrop-blur-md border border-slate-200 dark:border-slate-800 shadow-xs px-2 py-1.5 sm:px-3 sm:py-2 flex flex-col gap-1.5 transition-all"
          onClick={(e) => {
            if (toolbarCollapsed && (e.target as HTMLElement).tagName !== 'BUTTON') {
              setToolbarCollapsed(false);
            }
          }}
        >
          {/* ROW 1: Back | Current Surah ▼ | Juz ▼ | Settings */}
          <div className="flex items-center justify-between gap-1.5 min-w-0">
            <div className="flex items-center gap-1 min-w-0 flex-1">
              <button
                type="button"
                onClick={handleBackToList}
                className="min-h-[40px] min-w-[36px] inline-flex items-center justify-center rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
                aria-label={ex.surahs}
                title={ex.surahs}
              >
                <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
              </button>

              <SurahDropdown
                selectedSurah={selectedSurah}
                language={language}
                useLocalDigits={useLocalDigits}
                onSelectSurah={(n) => handleOpenSurah(n, true)}
                searchPlaceholder={ex.searchSurahPlaceholder}
                ayahsLabel={ex.ayahsLabel}
              />

              <JuzDropdown
                currentJuz={visibleJuz}
                language={language}
                useLocalDigits={useLocalDigits}
                juzLabel={ex.juzList}
                onSelectJuz={handleSelectJuz}
              />
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {contentPrefs.focusReadingMode && (
                <button
                  type="button"
                  onClick={() => updateContentPrefs({ focusReadingMode: false })}
                  className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-400 cursor-pointer"
                  aria-label={ex.exitFocusMode}
                  title={ex.exitFocusMode}
                >
                  <Minimize2 className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-slate-700 cursor-pointer"
                aria-label={aStr.readerSettingsTitle}
                title={aStr.readerSettingsTitle}
              >
                <Settings2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* ROW 2 (collapses cleanly on scroll down): Language ▼ | Play / Listen | Aa | More */}
          {!toolbarCollapsed && !contentPrefs.focusReadingMode && (
            <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-slate-100 dark:border-slate-800/80 min-w-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <LanguageDropdown
                  selectedLanguageCode={activeTextLangCode}
                  onSelectLanguage={handleSelectReaderLanguage}
                  ariaLabel={ex.primaryTranslation}
                />

                <button
                  type="button"
                  onClick={() =>
                    handlePlayFromAyah(
                      playerSnap?.track?.sura === selectedSurah && playerSnap?.track?.aya
                        ? playerSnap.track.aya
                        : 1
                    )
                  }
                  className="min-h-[38px] inline-flex items-center gap-1.5 px-2.5 sm:px-3 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
                >
                  {isThisSurahPlaying ? (
                    <Pause className="w-3.5 h-3.5" />
                  ) : (
                    <Play className="w-3.5 h-3.5" />
                  )}
                  <span>{isThisSurahPlaying ? aStr.pauseBtn : aStr.listenBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={() => openPaperMode(selectedSurah)}
                  title={paperStrings.entryLabel}
                  aria-label={paperStrings.entryLabel}
                  className="min-h-[38px] inline-flex items-center gap-1 px-2.5 rounded-xl bg-amber-50 dark:bg-emerald-950/60 hover:bg-amber-100/80 dark:hover:bg-emerald-900/70 border border-amber-200/90 dark:border-emerald-700/70 text-amber-950 dark:text-emerald-200 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
                >
                  <BookOpenText className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden sm:inline">{paperStrings.entryLabel}</span>
                </button>
              </div>

              <div className="flex items-center gap-1 shrink-0 relative">
                <button
                  type="button"
                  onClick={() => setSettingsOpen(true)}
                  className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100 cursor-pointer"
                  aria-label={aStr.textOptionsBtn}
                  title={aStr.textOptionsBtn}
                >
                  Aa
                </button>

                <button
                  type="button"
                  onClick={() => setMoreMenuOpen((v) => !v)}
                  className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
                  aria-label={aStr.moreActions}
                  aria-expanded={moreMenuOpen}
                >
                  <MoreHorizontal className="w-4 h-4" />
                </button>

                {moreMenuOpen && (
                  <div
                    role="menu"
                    className="absolute end-0 top-full mt-1.5 w-48 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl p-1.5 z-40 text-xs"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setMoreMenuOpen(false);
                        void handleToggleOfflineSave();
                      }}
                      disabled={savingOffline}
                      className="w-full px-3 py-2 rounded-xl flex items-center gap-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-start cursor-pointer"
                    >
                      {isOfflineCached ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Download className="w-3.5 h-3.5" />
                      )}
                      <span>{isOfflineCached ? ex.removeOffline : ex.saveOffline}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMoreMenuOpen(false);
                        updateContentPrefs({ focusReadingMode: true });
                      }}
                      className="w-full px-3 py-2 rounded-xl flex items-center gap-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-start cursor-pointer"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                      <span>{ex.focusMode}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMoreMenuOpen(false);
                        setSettingsOpen(true);
                      }}
                      className="w-full px-3 py-2 rounded-xl flex items-center gap-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-start cursor-pointer"
                    >
                      <Settings2 className="w-3.5 h-3.5" />
                      <span>{aStr.readerSettingsTitle}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Ayahs List */}
        {loading && (!surahData || surahData.sura !== selectedSurah) ? (
          <DeferredReveal delayMs={100}>
            <QuranAyahsSkeleton count={3} />
          </DeferredReveal>
        ) : errorKind && (!surahData || surahData.sura !== selectedSurah) ? (
          <ErrorState
            kind={errorKind}
            language={language}
            onRetry={() => {
              const curr = selectedSurah;
              setSelectedSurah(null);
              setTimeout(() => setSelectedSurah(curr), 10);
            }}
          />
        ) : (
          <div className={`flex flex-col gap-3 animate-data-reveal transition-opacity duration-200 ${loading ? 'opacity-65 pointer-events-none' : 'opacity-100'}`}>
            {surahData?.ayahs.map((ayah) => {
              const bookmarkId = `quran_${ayah.sura}_${ayah.aya}`;
              const isBookmarked = bookmarks.includes(bookmarkId);
              const compareAyah = compareData?.ayahs.find((c) => c.aya === ayah.aya);
              const refText = `Quran ${ayah.sura}:${ayah.aya} (${activeTranslationMeta.title}, v${activeTranslationMeta.version} — QuranEnc.com)`;
              const srcUrl = resolveQuranEncAyahUrl(ayah.sura, ayah.aya, activeTranslationMeta.key);
              const footnoteOpen = expandedFootnotes.has(ayah.aya);
              const isThisAyahActive =
                playerSnap?.track?.sura === ayah.sura && playerSnap?.track?.aya === ayah.aya;
              const isThisAyahPlaying = isThisAyahActive && Boolean(playerSnap?.isPlaying);
              const isJumpHighlighted = highlightedAyah === ayah.aya;
              const ayahHighlight =
                activeHighlight && activeHighlight.ayah === ayah.aya && isThisAyahActive
                  ? activeHighlight
                  : null;

              return (
                <article
                  key={ayah.id}
                  id={`ayah-${ayah.sura}-${ayah.aya}`}
                  data-scroll-anchor="true"
                  data-ayah-num={ayah.aya}
                  className={`scroll-mt-40 rounded-2xl bg-white dark:bg-slate-900 border p-4 sm:p-6 space-y-3 transition-colors ${
                    isThisAyahActive && highlightLevel !== 'off'
                      ? 'border-emerald-500/50 dark:border-emerald-500/40 bg-emerald-50/15 dark:bg-emerald-950/15'
                      : isJumpHighlighted
                      ? 'border-emerald-500 ring-2 ring-emerald-500/20'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                  style={{
                    scrollMarginBottom:
                      'calc(5rem + var(--player-offset, 0px) + env(safe-area-inset-bottom, 0px))',
                  }}
                >
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold font-mono text-emerald-800 dark:text-emerald-400">
                        {localizeDigits(`${ayah.sura}:${ayah.aya}`, language, useLocalDigits)}
                      </span>
                      {isThisAyahPlaying && (
                        <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
                          {aStr.nowPlaying}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => void handlePlayFromAyah(ayah.aya)}
                        className={`min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
                          isThisAyahPlaying
                            ? 'bg-emerald-700 text-white'
                            : 'text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/60'
                        }`}
                        title={isThisAyahPlaying ? aStr.pauseBtn : aStr.listenBtn}
                        aria-label={
                          isThisAyahPlaying
                            ? `${aStr.pauseBtn} ${ayah.sura}:${ayah.aya}`
                            : `${aStr.listenBtn} ${ayah.sura}:${ayah.aya}`
                        }
                      >
                        {isThisAyahPlaying ? (
                          <Pause className="w-4 h-4" />
                        ) : (
                          <Play className="w-4 h-4" />
                        )}
                      </button>

                      <ContentActionMenu
                        language={language}
                        title={`Quran ${ayah.sura}:${ayah.aya}`}
                        arabicText={ayah.arabicText}
                        translationText={ayah.translation}
                        referenceText={refText}
                        sourceUrl={srcUrl}
                        isBookmarked={isBookmarked}
                        onToggleBookmark={() => handleToggleBookmark(bookmarkId, 'quran')}
                        onReport={() =>
                          openReportModal({
                            category: 'quran_translation',
                            subject: `Quran ${ayah.sura}:${ayah.aya}`,
                            contentRef: `${activeTranslationMeta.key} ${ayah.sura}:${ayah.aya}`,
                            provider: 'QuranEnc.com',
                          })
                        }
                        onNotify={notify}
                      />
                    </div>
                  </div>

                  {/* Original Arabic Text — untouched verbatim with live non-interactive glow overlay */}
                  {contentPrefs.quranViewMode !== 'translation' && (
                    <RecitationGlowOverlay
                      arabicText={ayah.arabicText}
                      fontSizePx={arabicFontPx}
                      lineHeight={arabicLineH}
                      highlight={ayahHighlight}
                      glowIntensity={glowIntensity}
                      highlightColor={highlightColor}
                    />
                  )}

                  {/* Primary Translation */}
                  {contentPrefs.quranViewMode !== 'arabic' && (
                    <p
                      dir={activeTranslationMeta.direction}
                      className={`text-slate-800 dark:text-slate-200 leading-relaxed select-text ${
                        activeTranslationMeta.direction === 'rtl'
                          ? 'text-right font-serif leading-loose'
                          : ''
                      }`}
                      style={{ fontSize: `${Math.round(15 * transScale)}px` }}
                    >
                      {ayah.translation}
                    </p>
                  )}

                  {/* Compare Secondary Translation */}
                  {contentPrefs.quranViewMode === 'compare' && compareAyah && (
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        {getShortTranslatorName(
                          contentPrefs.quranSecondaryTranslationKey || '',
                          contentPrefs.quranSecondaryTranslationKey || ''
                        )}
                      </div>
                      <p
                        className="text-slate-700 dark:text-slate-300 leading-relaxed select-text"
                        style={{ fontSize: `${Math.round(14 * transScale)}px` }}
                      >
                        {compareAyah.translation}
                      </p>
                    </div>
                  )}

                  {/* Safe Plain-Text Footnotes + Provider-Confirmed Correction Notes */}
                  {(ayah.footnotes || ayah.flaggedForReview || ayah.correctionNotice) &&
                    contentPrefs.showFootnotes && (
                      <div className="pt-1 space-y-1.5">
                        {ayah.flaggedForReview && (
                          <p className="text-[11px] px-2.5 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300">
                            {ayah.correctionNotice}
                          </p>
                        )}
                        {ayah.footnotes && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setExpandedFootnotes((prev) => {
                                  const next = new Set(prev);
                                  if (next.has(ayah.aya)) next.delete(ayah.aya);
                                  else next.add(ayah.aya);
                                  return next;
                                });
                              }}
                              className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                            >
                              {footnoteOpen ? ex.hideFootnotes : ex.showFootnotes}
                            </button>
                            {footnoteOpen && (
                              <div className="mt-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 space-y-2">
                                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line select-text">
                                  {ayah.footnotes}
                                </p>
                                {ayah.correctionNotice && !ayah.flaggedForReview && (
                                  <p className="text-[11px] text-amber-700 dark:text-amber-400 border-t border-slate-200 dark:border-slate-700 pt-1.5">
                                    {ayah.correctionNotice}
                                  </p>
                                )}
                              </div>
                            )}
                          </>
                        )}
                        {!ayah.footnotes && !ayah.flaggedForReview && ayah.correctionNotice && (
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 italic">
                            {ayah.correctionNotice}
                          </p>
                        )}
                      </div>
                    )}
                </article>
              );
            })}

            {/* Required Source & Publisher Attribution */}
            {surahData && (
              <footer className="p-4 rounded-xl bg-slate-100/80 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-400 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span>
                    {ex.quranAttribution} · {activeTranslationMeta.title} ({ex.version}{' '}
                    {activeTranslationMeta.version})
                  </span>
                  <a
                    href={APP_CONFIG.officialLinks.quranEnc}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold hover:underline"
                  >
                    <span>QuranEnc.com</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <div className="text-slate-500 dark:text-slate-400">
                  Arabic audio streamed on demand via MP3Quran.net / EveryAyah.com (no bundled audio).
                </div>
                <div>{ex.tafsirSlotNote}</div>
              </footer>
            )}

            {/* Next / Previous Surah */}
            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                disabled={selectedSurah <= 1}
                onClick={() => handleOpenSurah(selectedSurah - 1, true)}
                className="px-4 py-2.5 min-h-[44px] rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold disabled:opacity-40 cursor-pointer"
              >
                {ex.previous}
              </button>
              <button
                type="button"
                disabled={selectedSurah >= 114}
                onClick={() => handleOpenSurah(selectedSurah + 1, true)}
                className="px-4 py-2.5 min-h-[44px] rounded-xl bg-emerald-700 text-white text-xs font-semibold disabled:opacity-40 cursor-pointer"
              >
                {ex.next}
              </button>
            </div>
          </div>
        )}

        {/* Return to Playing Ayah floating button (scrolled away OR browsing another Surah) */}
        {showReturnPill && playerSnap?.track?.sura && playerSnap?.track?.aya && (
          <button
            type="button"
            onClick={handleReturnToPlaying}
            className="fixed end-3 z-30 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-semibold shadow-lg cursor-pointer"
            style={{
              bottom: 'calc(4.5rem + var(--player-offset, 0px) + env(safe-area-inset-bottom, 0px))',
            }}
          >
            <ArrowDown className="w-3.5 h-3.5" />
            <span>
              {aStr.returnToPlaying}: {playerSnap.track.sura}:{playerSnap.track.aya}
            </span>
          </button>
        )}

        {/* Grouped Reader Settings Bottom Sheet */}
        <ReaderSettingsSheet
          open={settingsOpen}
          onClose={() => setSettingsOpen(false)}
          language={language}
          aStr={aStr}
          ex={ex}
          contentPrefs={contentPrefs}
          updateContentPrefs={updateContentPrefs}
          onResetPrefs={resetContentPrefs}
          translations={translations}
          activeTextLangCode={activeTextLangCode}
          onSelectLanguage={handleSelectReaderLanguage}
          activeTranslationMeta={activeTranslationMeta}
          maxAyah={meta?.ayahs || 286}
          onJumpToAyah={(aya) => setPendingScrollAyah(aya)}
          onGoLastRead={() => {
            const last = getLastListeningState();
            if (last?.sura && last?.aya) {
              setPendingScrollAyah(last.aya);
              setSelectedSurah(last.sura);
              navigate('quran', `${last.sura}:${last.aya}`);
            }
          }}
          onReturnToPlaying={handleReturnToPlaying}
          canReturnToPlaying={Boolean(playerSnap?.track?.sura && playerSnap?.track?.aya)}
          onNotify={notify}
        />
        {paperReaderOverlay}
      </div>
    );
  }

  // --- SURAH / JUZ DIRECTORY VIEW ---
  const lastListening = getLastListeningState();

  return (
    <div
      className="w-full max-w-5xl mx-auto flex flex-col gap-4"
      style={{
        paddingBottom: 'calc(5rem + var(--player-offset, 0px) + env(safe-area-inset-bottom, 0px))',
      }}
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
            <span>{ex.quranTitle}</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {ex.quranSubtitle} · {ex.quranAttribution}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => openPaperMode()}
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs cursor-pointer whitespace-nowrap transition-colors"
          >
            <BookOpenText className="w-3.5 h-3.5 shrink-0" />
            <span>{paperStrings.entryLabel}</span>
          </button>

          <div className="inline-flex rounded-lg bg-slate-200/70 dark:bg-slate-800 p-0.5">
            <button
              type="button"
              onClick={() => setListMode('surah')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                listMode === 'surah'
                  ? 'bg-white dark:bg-slate-900 text-emerald-800 dark:text-emerald-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {ex.surahs} (114)
            </button>
            <button
              type="button"
              onClick={() => setListMode('juz')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                listMode === 'juz'
                  ? 'bg-white dark:bg-slate-900 text-emerald-800 dark:text-emerald-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {ex.juzList} (30)
            </button>
          </div>
        </div>
      </div>

      {/* Quick Resume Shortcuts: Reading Marker + Continue Listening (never auto-plays after refresh) */}
      {(paperMarker || (lastListening && lastListening.sura && lastListening.aya)) && (
        <div className="flex flex-wrap items-center gap-2">
          {paperMarker && (
            <button
              type="button"
              onClick={() => openPaperMode(paperMarker.surah, paperMarker.ayah)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-200/90 dark:border-amber-800/60 text-xs font-semibold text-amber-950 dark:text-amber-200 hover:bg-amber-100/70 dark:hover:bg-amber-950/55 cursor-pointer"
            >
              <Bookmark className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" fill="currentColor" />
              <span>
                {paperStrings.markerBadge}:{' '}
                {formatQuranContinueRef(paperMarker.surah, paperMarker.ayah, language, useLocalDigits)}
              </span>
            </button>
          )}

          {lastListening && lastListening.sura && lastListening.aya && (
            <button
              type="button"
              onClick={() => {
                setPendingScrollAyah(lastListening.aya || 1);
                setSelectedSurah(lastListening.sura!);
                navigate('quran', `${lastListening.sura}:${lastListening.aya}`);
              }}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/70 text-xs font-semibold text-emerald-900 dark:text-emerald-300 hover:bg-emerald-100 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              <span>{formatLastListeningLabel(lastListening, language, useLocalDigits)}</span>
            </button>
          )}
        </div>
      )}

      {listMode === 'surah' && (
        <>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={ex.searchSurahPlaceholder}
              className="w-full ps-10 pe-4 py-2.5 min-h-[44px] rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {filteredSurahs.map((s) => {
              const isCached = cachedKeys.has(`${contentPrefs.quranTranslationKey}_${s.number}`);
              return (
                <button
                  key={s.number}
                  type="button"
                  onClick={() => handleOpenSurah(s.number, true)}
                  className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-700 transition-colors flex items-center justify-between gap-3 text-start cursor-pointer min-h-[68px]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-400 font-mono font-bold text-xs flex items-center justify-center shrink-0">
                      {localizeDigits(s.number, language, useLocalDigits)}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                        {formatSurahName(s.number, language)}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {s.revelation === 'Meccan' ? ex.revelationMeccan : ex.revelationMedinan} ·{' '}
                        {localizeDigits(s.ayahs, language, useLocalDigits)} {ex.ayahsLabel}
                        {isCached ? ` · ${ex.downloaded}` : ''}
                      </div>
                    </div>
                  </div>
                  <span className="font-amiri text-lg text-emerald-800 dark:text-emerald-400 shrink-0">
                    {s.nameAr}
                  </span>
                </button>
              );
            })}
          </div>
        </>
      )}

      {listMode === 'juz' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
          {JUZ_STARTS.map((j) => {
            const s = getSurahMeta(j.surah);
            return (
              <button
                key={j.juz}
                type="button"
                onClick={() => handleSelectJuz(j.juz, j.surah, j.ayah)}
                className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-700 text-start transition-colors cursor-pointer"
              >
                <div className="text-xs font-bold text-emerald-800 dark:text-emerald-400">
                  {formatJuzLabel(j.juz, language, useLocalDigits)}
                </div>
                <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 mt-1 truncate">
                  {s ? formatSurahName(j.surah, language) : String(j.surah)}
                </div>
                <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                  {localizeDigits(`${j.surah}:${j.ayah}`, language, useLocalDigits)}
                </div>
              </button>
            );
          })}
        </div>
      )}
      {paperReaderOverlay}
    </div>
  );
};
