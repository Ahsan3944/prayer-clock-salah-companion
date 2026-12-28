import { useEffect, useMemo, useRef, useState } from 'react';
import { QuranAyah, RecitationHighlightLevel, SupportedLanguage } from '../types';
import { audioPlayer, AudioPlayerSnapshot } from '../services/audio/audio-player';
import {
  AyahTimingEntry,
  LetterTimingEntry,
  Mp3QuranSurahMeta,
  WordTimingEntry,
  doesRecordingMatchTimingMeta,
  fetchMp3QuranAyahTimingsFull,
  fetchMp3QuranLetterTimingsRange,
  fetchMp3QuranSurahMeta,
  fetchMp3QuranWordTimingsRange,
  findActiveAyahTiming,
  findActiveLetterGroup,
  findActiveWordTiming,
} from '../services/audio/recitation-timing-service';
import {
  AlignedWordToken,
  ResolvedHighlight,
  indexArabicAyahText,
  resolveHighlightTarget,
} from '../services/audio/quran-alignment-service';
import { getSurahMeta } from '../data/surahs-meta';

const BATCH_SIZE = 10;

export interface UseRecitationSyncResult {
  activeHighlight: ResolvedHighlight | null;
  ayahTimings: AyahTimingEntry[] | null;
  syncReady: boolean;
  syncMeta: Mp3QuranSurahMeta | null;
}

/**
 * Dedicated rAF-driven recitation synchronization hook bound strictly to the
 * actual playing HTMLAudioElement.currentTime and matching MP3Quran v4 metadata.
 *
 * Updates React state ONLY when the active (ayah, word, letterGroup, level) changes
 * so long Surahs like Al-Baqarah (286 Ayahs) never re-render on every frame.
 */
export function useRecitationSync(params: {
  selectedSurah: number | null;
  ayahs: QuranAyah[] | undefined;
  playerSnap: AudioPlayerSnapshot | null;
  highlightLevel: RecitationHighlightLevel;
  uiLanguage: SupportedLanguage;
}): UseRecitationSyncResult {
  const { selectedSurah, ayahs, playerSnap, highlightLevel, uiLanguage } = params;

  const [syncMeta, setSyncMeta] = useState<Mp3QuranSurahMeta | null>(null);
  const [ayahTimings, setAyahTimings] = useState<AyahTimingEntry[] | null>(null);
  const [activeHighlight, setActiveHighlight] = useState<ResolvedHighlight | null>(null);

  const wordMapRef = useRef<Map<number, WordTimingEntry[]>>(new Map());
  const wordBatchLoadedRef = useRef<Set<number>>(new Set());
  const letterMapRef = useRef<Map<number, LetterTimingEntry[]>>(new Map());
  const letterBatchLoadedRef = useRef<Set<number>>(new Set());
  const lastHighlightKeyRef = useRef<string>('');
  const syncAbortRef = useRef<AbortController | null>(null);

  // Pre-index untouched Arabic Ayah text once per Surah load
  const indexedTokensByAyah = useMemo(() => {
    const map = new Map<number, AlignedWordToken[]>();
    if (!ayahs) return map;
    for (const a of ayahs) {
      map.set(a.aya, indexArabicAyahText(a.arabicText));
    }
    return map;
  }, [ayahs]);

  const track = playerSnap?.track;
  const isMatchingContinuous =
    Boolean(track?.isContinuousSurah) &&
    Boolean(track?.mp3QuranCode) &&
    track?.sura === selectedSurah &&
    selectedSurah !== null;

  // Load verified MP3Quran Surah metadata & Ayah timings strictly for matching recording
  useEffect(() => {
    syncAbortRef.current?.abort();
    wordMapRef.current.clear();
    wordBatchLoadedRef.current.clear();
    letterMapRef.current.clear();
    letterBatchLoadedRef.current.clear();
    lastHighlightKeyRef.current = '';
    setActiveHighlight(null);

    if (!isMatchingContinuous || !track?.mp3QuranCode || !selectedSurah) {
      setSyncMeta(null);
      setAyahTimings(null);
      return;
    }

    const ctrl = new AbortController();
    syncAbortRef.current = ctrl;

    (async () => {
      const meta = await fetchMp3QuranSurahMeta(track.mp3QuranCode!, selectedSurah, ctrl.signal);
      if (ctrl.signal.aborted) return;

      // CRITICAL: Never apply timestamps if playing URL does not match metadata recording URL!
      if (!meta || !doesRecordingMatchTimingMeta(track.url, meta)) {
        setSyncMeta(null);
        setAyahTimings(null);
        return;
      }

      setSyncMeta(meta);
      const aTimings = await fetchMp3QuranAyahTimingsFull(meta, ctrl.signal);
      if (ctrl.signal.aborted) return;
      setAyahTimings(aTimings);
    })();

    return () => ctrl.abort();
  }, [isMatchingContinuous, track?.mp3QuranCode, track?.url, selectedSurah]);

  // Helper to fetch word/letter timings in small batches around `ayahNum` and prefetch next batch
  const ensureDetailBatch = async (meta: Mp3QuranSurahMeta, ayahNum: number, signal?: AbortSignal) => {
    const sMeta = getSurahMeta(meta.surah);
    const maxAyah = sMeta?.ayahs || ayahNum;
    const batchIdx = Math.floor((ayahNum - 1) / BATCH_SIZE);
    const startAyah = batchIdx * BATCH_SIZE + 1;
    const endAyah = Math.min(maxAyah, startAyah + BATCH_SIZE - 1);

    if (!wordBatchLoadedRef.current.has(batchIdx)) {
      wordBatchLoadedRef.current.add(batchIdx);
      const rows = await fetchMp3QuranWordTimingsRange(meta, startAyah, endAyah, signal);
      if (signal?.aborted) return;
      for (const r of rows) {
        const list = wordMapRef.current.get(r.ayah) || [];
        list.push(r);
        wordMapRef.current.set(r.ayah, list);
      }
    }

    if (highlightLevel === 'letter' && !letterBatchLoadedRef.current.has(batchIdx)) {
      letterBatchLoadedRef.current.add(batchIdx);
      const rows = await fetchMp3QuranLetterTimingsRange(meta, startAyah, endAyah, signal);
      if (signal?.aborted) return;
      for (const r of rows) {
        const list = letterMapRef.current.get(r.ayah) || [];
        list.push(r);
        letterMapRef.current.set(r.ayah, list);
      }
    }

    // Quietly prefetch next batch when nearing end of current batch
    if (ayahNum >= endAyah - 1 && endAyah < maxAyah) {
      const nextIdx = batchIdx + 1;
      const nextStart = nextIdx * BATCH_SIZE + 1;
      const nextEnd = Math.min(maxAyah, nextStart + BATCH_SIZE - 1);
      if (!wordBatchLoadedRef.current.has(nextIdx)) {
        wordBatchLoadedRef.current.add(nextIdx);
        void fetchMp3QuranWordTimingsRange(meta, nextStart, nextEnd, signal).then((rows) => {
          if (signal?.aborted) return;
          for (const r of rows) {
            const list = wordMapRef.current.get(r.ayah) || [];
            list.push(r);
            wordMapRef.current.set(r.ayah, list);
          }
        });
      }
      if (highlightLevel === 'letter' && !letterBatchLoadedRef.current.has(nextIdx)) {
        letterBatchLoadedRef.current.add(nextIdx);
        void fetchMp3QuranLetterTimingsRange(meta, nextStart, nextEnd, signal).then((rows) => {
          if (signal?.aborted) return;
          for (const r of rows) {
            const list = letterMapRef.current.get(r.ayah) || [];
            list.push(r);
            letterMapRef.current.set(r.ayah, list);
          }
        });
      }
    }
  };

  // Main requestAnimationFrame sync loop anchored strictly to HTMLAudioElement.currentTime
  useEffect(() => {
    // When stopped/closed or highlight turned off, clear glow immediately
    if (!track || highlightLevel === 'off') {
      lastHighlightKeyRef.current = '';
      setActiveHighlight(null);
      return;
    }

    // For non-continuous tracks (EveryAyah / QuranEnc / TTS), provide Ayah-level highlight only
    if (!isMatchingContinuous || !syncMeta || !ayahTimings) {
      if (track.sura === selectedSurah && track.aya) {
        const key = `ayah-only|${track.sura}:${track.aya}`;
        if (lastHighlightKeyRef.current !== key) {
          lastHighlightKeyRef.current = key;
          setActiveHighlight({
            effectiveLevel: 'ayah',
            ayah: track.aya,
            wordPosition: null,
            wordRange: null,
            letterRange: null,
            haloRange: null,
          });
        }
      } else {
        setActiveHighlight(null);
      }
      return;
    }

    const media = audioPlayer.getMediaElement();
    if (!media) return;

    const sMeta = getSurahMeta(syncMeta.surah);
    const surahLabel = sMeta
      ? uiLanguage === 'bn'
        ? sMeta.nameBn
        : sMeta.nameEn
      : `Surah ${syncMeta.surah}`;

    let rafId = 0;
    let cancelled = false;
    const ctrl = new AbortController();

    const syncOnce = () => {
      if (cancelled) return;
      const timeMs = Math.max(0, Math.round((media.currentTime || 0) * 1000));
      const activeAyah = findActiveAyahTiming(ayahTimings, timeMs);

      if (!activeAyah) {
        // Silence, isti'adhah, bismillah before Ayah 1, or inter-ayah pause
        if (lastHighlightKeyRef.current !== 'none') {
          lastHighlightKeyRef.current = 'none';
          setActiveHighlight(null);
        }
        return;
      }

      // Sync active Ayah indicator in audioPlayer & MiniAudioPlayer
      audioPlayer.updateActiveAyahFromTiming(syncMeta.surah, activeAyah.ayah, surahLabel);

      if (highlightLevel === 'ayah') {
        const key = `ayah|${activeAyah.ayah}`;
        if (lastHighlightKeyRef.current !== key) {
          lastHighlightKeyRef.current = key;
          setActiveHighlight({
            effectiveLevel: 'ayah',
            ayah: activeAyah.ayah,
            wordPosition: null,
            wordRange: null,
            letterRange: null,
            haloRange: null,
          });
        }
        return;
      }

      // Kick off batch fetch if needed (never blocks audio!)
      void ensureDetailBatch(syncMeta, activeAyah.ayah, ctrl.signal);

      const words = wordMapRef.current.get(activeAyah.ayah) || [];
      const letters = letterMapRef.current.get(activeAyah.ayah) || [];
      const tokens = indexedTokensByAyah.get(activeAyah.ayah) || [];

      const activeWord = findActiveWordTiming(words, timeMs, activeAyah.ayah);
      const activeLetterGroup =
        highlightLevel === 'letter'
          ? findActiveLetterGroup(letters, timeMs, activeAyah.ayah, activeWord?.wordPosition)
          : null;

      const maxWordTimingCount =
        words.length > 0 ? Math.max(...words.map((w) => w.wordPosition)) : undefined;

      let maxLetterIndexInWord: number | undefined;
      if (activeLetterGroup) {
        const wordLetters = letters.filter(
          (l) => l.ayah === activeAyah.ayah && l.wordPosition === activeLetterGroup.wordPosition
        );
        if (wordLetters.length > 0) {
          maxLetterIndexInWord = Math.max(...wordLetters.map((l) => l.letterIndex));
        }
      }

      const resolved = resolveHighlightTarget({
        requestedLevel: highlightLevel,
        ayah: activeAyah.ayah,
        tokens,
        activeWord,
        activeLetterGroup,
        maxWordTimingCount,
        maxLetterIndexInWord,
      });

      const key = `${resolved.effectiveLevel}|${resolved.ayah}|${resolved.wordPosition ?? ''}|${resolved.letterRange?.start ?? ''}-${resolved.letterRange?.end ?? ''}`;
      if (lastHighlightKeyRef.current !== key) {
        lastHighlightKeyRef.current = key;
        setActiveHighlight(resolved);
      }
    };

    const tick = () => {
      if (cancelled) return;
      if (!media.paused && !media.ended && media.readyState >= 2) {
        syncOnce();
      }
      if (!media.paused && !media.ended) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const startLoop = () => {
      if (!rafId && !cancelled) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const onPlay = () => {
      syncOnce();
      startLoop();
    };
    const onPause = () => {
      stopLoop();
      // Keep current highlight frozen on pause
      syncOnce();
    };
    const onWaiting = () => {
      // Do not advance light while buffering
      stopLoop();
    };
    const onPlaying = () => {
      syncOnce();
      startLoop();
    };
    const onSeeked = () => {
      syncOnce();
    };
    const onRateChange = () => {
      syncOnce();
    };
    const onEnded = () => {
      stopLoop();
      lastHighlightKeyRef.current = '';
      setActiveHighlight(null);
    };
    const onVisibility = () => {
      if (!document.hidden) {
        syncOnce();
        if (!media.paused && !media.ended) startLoop();
      }
    };

    media.addEventListener('play', onPlay);
    media.addEventListener('pause', onPause);
    media.addEventListener('waiting', onWaiting);
    media.addEventListener('playing', onPlaying);
    media.addEventListener('seeked', onSeeked);
    media.addEventListener('ratechange', onRateChange);
    media.addEventListener('ended', onEnded);
    document.addEventListener('visibilitychange', onVisibility);

    syncOnce();
    if (!media.paused && !media.ended) {
      startLoop();
    }

    return () => {
      cancelled = true;
      ctrl.abort();
      stopLoop();
      media.removeEventListener('play', onPlay);
      media.removeEventListener('pause', onPause);
      media.removeEventListener('waiting', onWaiting);
      media.removeEventListener('playing', onPlaying);
      media.removeEventListener('seeked', onSeeked);
      media.removeEventListener('ratechange', onRateChange);
      media.removeEventListener('ended', onEnded);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [
    isMatchingContinuous,
    syncMeta,
    ayahTimings,
    highlightLevel,
    selectedSurah,
    track?.sura,
    track?.aya,
    track?.id,
    indexedTokensByAyah,
    uiLanguage,
  ]);

  return {
    activeHighlight,
    ayahTimings,
    syncReady: Boolean(syncMeta && ayahTimings),
    syncMeta,
  };
}
