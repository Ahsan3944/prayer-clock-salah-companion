import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Clock,
  ExternalLink,
  HeartHandshake,
  Loader2,
  Minus,
  Pause,
  Play,
  Plus,
  Repeat,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  EducationBadgeKind,
  EducationItemDef,
  getEducationCategoryById,
  getEducationItemById,
  getEducationLesson,
  getEducationStructuredLesson,
  resolveEducationItemTitle,
} from '../../data/education-hierarchy';
import { getDuaById } from '../../data/dua-library';
import { EDUCATION_UI_STRINGS } from '../../localization/education-strings';
import { localizeDigits } from '../../services/prayer-service';
import { localizeHadithGrade } from '../../services/content/display-labels';
import { audioPlayer } from '../../services/audio/audio-player';
import { QuranAyah, SupportedLanguage } from '../../types';
import {
  fetchQuranSurah,
  getDefaultQuranKeyForLanguage,
} from '../../services/providers/quranenc-adapter';
import {
  Mp3QuranAyahTiming,
  fetchMp3QuranAyahTimings,
  getReciterById,
} from '../../services/providers/quran-audio-adapter';
import { fetchMp3QuranSurahMeta } from '../../services/audio/recitation-timing-service';
import { getVerifiedAudioForDua } from '../../data/islamhouse-audio';
import { VerifiedAudioPlayer } from '../common/VerifiedAudioPlayer';
import { CollapsibleNote } from '../common/CollapsibleNote';
import {
  SAVED_ORDER_EVENT,
  hasSavedEntry,
  readSavedOrder,
  toggleUnifiedSaved,
  removeSavedEntry,
  writeSavedOrder,
} from '../../services/storage/saved-order';
import { AdhanIqamahCard } from './AdhanIqamahCard';

interface EducationLessonDetailProps {
  item: EducationItemDef;
  onBack: () => void;
  onOpenDua?: (duaId: string) => void;
  onSelectItem?: (itemId: string) => void;
}

const DEFAULT_EDUCATION_RECITER_ID = 'husary_128';

function formatClock(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '--:--';
  const total = Math.floor(sec);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function getBadgeText(badge: EducationBadgeKind, lang: SupportedLanguage): string {
  const es = EDUCATION_UI_STRINGS[lang] || EDUCATION_UI_STRINGS.en;
  switch (badge) {
    case 'traditional_compilation':
      return es.badgeTraditionalCompilation;
    case 'quran':
      return es.badgeQuran;
    case 'hadith_prophetic':
      return es.badgeHadith;
    case 'narrated_practice':
      return es.badgeNarrated;
    case 'etiquette':
      return es.badgeEtiquette;
    case 'permissible':
      return es.badgePermissible;
    case 'mawquf_athar':
      return es.badgeMawqufAthar;
    case 'weak_note':
      return es.badgeWeakNote;
    case 'madhhab_ruling':
      return es.badgeMadhhabRuling;
  }
}

export const EducationLessonDetail: React.FC<EducationLessonDetailProps> = ({
  item,
  onBack,
  onOpenDua,
  onSelectItem,
}) => {
  const {
    language,
    accessibilityPrefs,
    bookmarks,
    handleToggleBookmark,
    startTasbihSession,
    todayPrayerTimes,
    prayerSettings,
    activeLocation,
    navigate,
  } = useApp();
  const es = EDUCATION_UI_STRINGS[language] || EDUCATION_UI_STRINGS.en;
  const fmtNum = (n: number | string) =>
    localizeDigits(n, language, accessibilityPrefs.localizedNumerals);

  const [showTranslit, setShowTranslit] = useState(true);
  const [showMeaning, setShowMeaning] = useState(true);
  const [arabicScale, setArabicScale] = useState(1.0);

  // Quran reference state (loaded from existing verified QuranEnc + MP3Quran v4 services)
  const quranRef = item.source.kind === 'quran_ref' ? item.source : null;
  const [ayahs, setAyahs] = useState<QuranAyah[]>([]);
  const [versesLoading, setVersesLoading] = useState(false);
  const [versesError, setVersesError] = useState(false);
  const [versesReloadKey, setVersesReloadKey] = useState(0);

  // Verified Quran audio state (strictly bound to MP3Quran v4 Murattal metadata)
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [ayahTimings, setAyahTimings] = useState<Mp3QuranAyahTiming[]>([]);
  const [audioMetaReady, setAudioMetaReady] = useState(false);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [audioLoading, setAudioLoading] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [audioCurrentSec, setAudioCurrentSec] = useState(0);
  const [repeatOn, setRepeatOn] = useState(false);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const repeatRef = useRef(false);
  const rangeBoundsRef = useRef<{ startSec: number; endSec: number } | null>(null);

  useEffect(() => {
    repeatRef.current = repeatOn;
  }, [repeatOn]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [item.id]);

  // Fetch verified Quran verses when viewing a quran_ref item (reloads translation cleanly on language switch)
  useEffect(() => {
    if (!quranRef) {
      setAyahs([]);
      setVersesLoading(false);
      setVersesError(false);
      return;
    }

    const controller = new AbortController();
    setVersesLoading(true);
    setVersesError(false);

    const translationKey = getDefaultQuranKeyForLanguage(language);
    fetchQuranSurah(translationKey, quranRef.surah, { signal: controller.signal })
      .then((res) => {
        if (controller.signal.aborted) return;
        const subset = res.ayahs.filter(
          (a) => a.aya >= quranRef.startAyah && a.aya <= quranRef.endAyah
        );
        setAyahs(subset);
        setVersesLoading(false);
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setVersesError(true);
        setVersesLoading(false);
      });

    return () => controller.abort();
  }, [quranRef?.surah, quranRef?.startAyah, quranRef?.endAyah, language, versesReloadKey]);

  // Fetch verified MP3Quran v4 continuous track + ayah timings (independent of translation language)
  useEffect(() => {
    if (!quranRef) {
      setAudioUrl(null);
      setAyahTimings([]);
      setAudioMetaReady(false);
      return;
    }

    const controller = new AbortController();
    const reciter = getReciterById(DEFAULT_EDUCATION_RECITER_ID);
    setAudioMetaReady(false);
    setAudioUrl(null);
    setAyahTimings([]);
    setAudioError(null);
    setAudioCurrentSec(0);
    setAudioPlaying(false);

    if (!reciter.syncSupported || !reciter.mp3QuranCode) {
      setAudioMetaReady(true);
      return () => controller.abort();
    }

    Promise.all([
      fetchMp3QuranSurahMeta(reciter.mp3QuranCode, quranRef.surah, controller.signal),
      fetchMp3QuranAyahTimings(reciter.mp3QuranCode, quranRef.surah, controller.signal),
    ])
      .then(([meta, timings]) => {
        if (controller.signal.aborted) return;
        setAudioUrl(meta?.originalUrl || null);
        setAyahTimings(Array.isArray(timings) ? timings : []);
        setAudioMetaReady(true);
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setAudioMetaReady(true);
      });

    return () => controller.abort();
  }, [quranRef?.surah, quranRef?.startAyah, quranRef?.endAyah]);

  // Compute strict range bounds ONLY from verified ayah timestamps (never estimate/invent)
  const rangeBounds = useMemo(() => {
    if (!quranRef || ayahTimings.length === 0) return null;
    const first = ayahTimings.find((t) => t.aya === quranRef.startAyah);
    const last = ayahTimings.find((t) => t.aya === quranRef.endAyah);
    if (!first || !last || last.endMs <= first.startMs) return null;
    return {
      startSec: first.startMs / 1000,
      endSec: last.endMs / 1000,
      durationSec: (last.endMs - first.startMs) / 1000,
    };
  }, [quranRef, ayahTimings]);

  useEffect(() => {
    rangeBoundsRef.current = rangeBounds
      ? { startSec: rangeBounds.startSec, endSec: rangeBounds.endSec }
      : null;
  }, [rangeBounds]);

  // Manage dedicated HTMLAudioElement cleanly with range clamping & repeat
  useEffect(() => {
    if (!audioUrl) return;
    const el = new Audio();
    el.preload = 'none';
    el.src = audioUrl;
    audioElRef.current = el;

    const onPlay = () => {
      setAudioPlaying(true);
      setAudioLoading(false);
      setAudioError(null);
    };
    const onPause = () => setAudioPlaying(false);
    const onWaiting = () => setAudioLoading(true);
    const onCanPlay = () => setAudioLoading(false);
    const onError = () => {
      setAudioPlaying(false);
      setAudioLoading(false);
      setAudioError(es.audioError);
    };
    const onTimeUpdate = () => {
      const bounds = rangeBoundsRef.current;
      const t = el.currentTime || 0;
      if (bounds && t >= bounds.endSec - 0.08) {
        if (repeatRef.current) {
          el.currentTime = bounds.startSec;
          setAudioCurrentSec(bounds.startSec);
          void el.play().catch(() => {});
          return;
        }
        el.pause();
        el.currentTime = bounds.startSec;
        setAudioPlaying(false);
        setAudioCurrentSec(bounds.startSec);
        return;
      }
      setAudioCurrentSec(t);
    };
    const onEnded = () => {
      const bounds = rangeBoundsRef.current;
      if (repeatRef.current && bounds) {
        el.currentTime = bounds.startSec;
        setAudioCurrentSec(bounds.startSec);
        void el.play().catch(() => {});
        return;
      }
      setAudioPlaying(false);
      setAudioCurrentSec(bounds ? bounds.startSec : 0);
    };

    el.addEventListener('play', onPlay);
    el.addEventListener('pause', onPause);
    el.addEventListener('waiting', onWaiting);
    el.addEventListener('canplay', onCanPlay);
    el.addEventListener('error', onError);
    el.addEventListener('timeupdate', onTimeUpdate);
    el.addEventListener('ended', onEnded);

    return () => {
      el.pause();
      el.removeAttribute('src');
      el.load();
      el.removeEventListener('play', onPlay);
      el.removeEventListener('pause', onPause);
      el.removeEventListener('waiting', onWaiting);
      el.removeEventListener('canplay', onCanPlay);
      el.removeEventListener('error', onError);
      el.removeEventListener('timeupdate', onTimeUpdate);
      el.removeEventListener('ended', onEnded);
      audioElRef.current = null;
    };
  }, [audioUrl, es.audioError]);

  const handleToggleQuranAudio = useCallback(() => {
    const el = audioElRef.current;
    if (!el || !audioUrl) return;
    if (audioPlaying) {
      el.pause();
      return;
    }
    audioPlayer.pause();
    setAudioError(null);
    setAudioLoading(true);
    const bounds = rangeBoundsRef.current;
    if (bounds && (el.currentTime < bounds.startSec || el.currentTime >= bounds.endSec - 0.1)) {
      el.currentTime = bounds.startSec;
      setAudioCurrentSec(bounds.startSec);
    }
    void el.play().catch(() => {
      setAudioLoading(false);
      setAudioError(es.audioError);
    });
  }, [audioPlaying, audioUrl, es.audioError]);

  const handleStopQuranAudio = useCallback(() => {
    const el = audioElRef.current;
    if (!el) return;
    el.pause();
    const bounds = rangeBoundsRef.current;
    el.currentTime = bounds ? bounds.startSec : 0;
    setAudioPlaying(false);
    setAudioCurrentSec(bounds ? bounds.startSec : 0);
  }, []);

  const handleSeekLocal = useCallback((localSec: number) => {
    const el = audioElRef.current;
    const bounds = rangeBoundsRef.current;
    if (!el || !bounds) return;
    const clamped = Math.max(0, Math.min(bounds.endSec - bounds.startSec, localSec));
    const target = bounds.startSec + clamped;
    el.currentTime = target;
    setAudioCurrentSec(target);
  }, []);

  // Derive active ayah strictly from verified timing metadata when playing/scrubbing
  const activeAyahNumber = useMemo(() => {
    if (!quranRef || !rangeBounds || ayahTimings.length === 0) return null;
    if (!audioPlaying && audioCurrentSec <= rangeBounds.startSec + 0.01) return null;
    const ms = audioCurrentSec * 1000;
    const match = ayahTimings.find(
      (t) =>
        t.aya >= quranRef.startAyah &&
        t.aya <= quranRef.endAyah &&
        ms >= t.startMs &&
        ms < t.endMs
    );
    return match ? match.aya : null;
  }, [quranRef, rangeBounds, ayahTimings, audioPlaying, audioCurrentSec]);

  const category = getEducationCategoryById(item.categoryId);
  const subcategory = category?.subcategories.find((s) => s.id === item.subcategoryId);
  const lesson = item.source.kind === 'lesson' ? getEducationLesson(item.source.lessonId) : undefined;
  const dua = item.source.kind === 'dua' ? getDuaById(item.source.duaId) : undefined;
  const structured =
    item.source.kind === 'structured_lesson'
      ? getEducationStructuredLesson(item.source.structuredId)
      : undefined;
  const title = resolveEducationItemTitle(item, language);
  const [savedOrderVersion, setSavedOrderVersion] = useState(0);
  useEffect(() => {
    const onUpdate = () => setSavedOrderVersion((v) => v + 1);
    window.addEventListener(SAVED_ORDER_EVENT, onUpdate);
    return () => window.removeEventListener(SAVED_ORDER_EVENT, onUpdate);
  }, []);

  const currentSavedOrder = useMemo(() => {
    void savedOrderVersion;
    return readSavedOrder();
  }, [savedOrderVersion]);

  const isDuaSaved = dua ? bookmarks.includes(dua.id) || hasSavedEntry(currentSavedOrder, dua.id) : false;
  const isEduSaved = !dua && item.status !== 'pending' ? hasSavedEntry(currentSavedOrder, item.id) : false;
  const isItemSaved = dua ? isDuaSaved : isEduSaved;

  const handleToggleItemBookmark = () => {
    if (dua) {
      const wasSaved = bookmarks.includes(dua.id);
      handleToggleBookmark(dua.id, 'dua');
      if (wasSaved) {
        writeSavedOrder(removeSavedEntry(readSavedOrder(), dua.id));
      } else if (!hasSavedEntry(readSavedOrder(), dua.id)) {
        toggleUnifiedSaved(dua.id, 'dua');
      }
      return;
    }
    if (item.status !== 'pending') {
      toggleUnifiedSaved(item.id, 'education');
    }
  };

  const duaVerifiedAudio = useMemo(() => (dua ? getVerifiedAudioForDua(dua.id) : []), [dua]);
  const reciter = getReciterById(DEFAULT_EDUCATION_RECITER_ID);

  const localElapsedSec = rangeBounds
    ? Math.max(0, Math.min(rangeBounds.durationSec, audioCurrentSec - rangeBounds.startSec))
    : 0;

  return (
    <div
      className="w-full flex flex-col gap-3.5 animate-soft-fade"
      style={{ paddingBottom: 'calc(var(--player-offset, 0px) + 5rem)' }}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 rounded-xl bg-white dark:bg-[#0f1715] border border-[#e6e1d6] dark:border-[#1d2b27] text-xs font-semibold text-[#131b19] dark:text-[#eef2f0] hover:border-emerald-500/60 cursor-pointer tap-press"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180 shrink-0" />
          <span>{es.backToCategory}</span>
        </button>

        <div className="flex items-center gap-1.5">
          {dua && onOpenDua && (
            <button
              type="button"
              onClick={() => onOpenDua(dua.id)}
              className="min-h-[42px] inline-flex items-center gap-1.5 px-3 rounded-xl bg-white dark:bg-[#0f1715] border border-[#e6e1d6] dark:border-[#1d2b27] text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:border-emerald-500/60 cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">{es.openInDuaLibrary}</span>
            </button>
          )}
          {item.status !== 'pending' && (
            <button
              type="button"
              onClick={handleToggleItemBookmark}
              aria-pressed={isItemSaved}
              aria-label={isItemSaved ? es.savedLabel : es.saveLabel}
              className={`min-h-[42px] min-w-[42px] inline-flex items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                isItemSaved
                  ? 'bg-emerald-800 text-white border-emerald-700'
                  : 'bg-white dark:bg-[#0f1715] border-[#e6e1d6] dark:border-[#1d2b27] text-[#35423e] dark:text-[#c7d3cf]'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isItemSaved ? 'fill-current' : ''}`} />
            </button>
          )}
        </div>
      </div>

      {/* Main Reader Surface */}
      <article className="p-4 sm:p-6 rounded-2xl bg-white dark:bg-[#0f1715] border border-[#e6e1d6] dark:border-[#1d2b27] space-y-4">
        {/* Header Metadata */}
        <header className="space-y-2 pb-3.5 border-b border-[#ece7dc] dark:border-[#1d2b27]">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
            {category && (
              <span className="text-[#57635f] dark:text-[#9aa8a3]">
                {category.title[language] || category.title.en}
                {subcategory ? ` · ${subcategory.title[language] || subcategory.title.en}` : ''}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[11px] font-semibold border ${
                item.status === 'pending'
                  ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800/60'
                  : 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900/60'
              }`}
            >
              {item.status === 'pending' ? (
                <>
                  <Clock className="w-3 h-3" />
                  <span>{es.statusPending}</span>
                </>
              ) : (
                <span>{dua ? es.statusRefLinked : es.statusAvailable}</span>
              )}
            </span>

            {item.classificationBadge && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                {getBadgeText(item.classificationBadge, language)}
              </span>
            )}
            {item.recitationRole === 'required' && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-[11px] font-semibold bg-emerald-100 dark:bg-emerald-950/70 text-emerald-900 dark:text-emerald-200 border border-emerald-300/70 dark:border-emerald-800">
                {es.requiredRecitationBadge}
              </span>
            )}
            {item.recitationRole === 'optional' && item.source.kind === 'quran_ref' && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                {es.optionalSurahBadge}
              </span>
            )}
          </div>

          <h2 className="text-lg sm:text-xl font-bold text-[#131b19] dark:text-[#eef2f0] leading-snug">
            {title}
          </h2>
        </header>

        {/* ===== CASE 1: PENDING SLOT ===== */}
        {item.source.kind === 'pending' && (
          <div className="p-5 sm:p-6 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-dashed border-slate-300 dark:border-slate-700 space-y-2 text-center">
            <Clock className="w-8 h-8 text-amber-600 dark:text-amber-400 mx-auto" />
            <h3 className="text-sm font-bold text-[#131b19] dark:text-[#eef2f0]">
              {es.pendingCardTitle}
            </h3>
            <p className="text-xs text-[#57635f] dark:text-[#9aa8a3] max-w-md mx-auto leading-relaxed">
              {es.pendingCardBody}
            </p>
            <div className="pt-2 inline-flex items-center gap-1.5 text-[11px] font-medium text-[#57635f] dark:text-[#9aa8a3]">
              <VolumeX className="w-3.5 h-3.5" />
              <span>{es.audioUnavailable}</span>
            </div>
          </div>
        )}

        {/* ===== CASE 1B: PHASE 2 STRUCTURED VERIFIED LESSON / RECITATION ===== */}
        {structured && (
          <div className="space-y-4">
            <p className="text-xs sm:text-sm text-[#57635f] dark:text-[#b0bdb8] leading-relaxed">
              {structured.subtitle[language] || structured.subtitle.en}
            </p>

            {/* Arabic Recitation Card (when verified Arabic text exists) */}
            {structured.arabicText && (
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setShowTranslit((v) => !v)}
                      className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                        showTranslit
                          ? 'bg-emerald-800 text-white border-emerald-700'
                          : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {es.transliterationLabel}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowMeaning((v) => !v)}
                      className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                        showMeaning
                          ? 'bg-emerald-800 text-white border-emerald-700'
                          : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {es.meaningLabel}
                    </button>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setArabicScale((s) => Math.max(0.85, Number((s - 0.1).toFixed(2))))}
                      aria-label={`${es.fontSizeLabel} -`}
                      className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setArabicScale((s) => Math.min(1.5, Number((s + 0.1).toFixed(2))))}
                      aria-label={`${es.fontSizeLabel} +`}
                      className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 space-y-2.5">
                  <div className="text-[11px] font-semibold text-[#57635f] dark:text-[#9aa8a3]">
                    {es.originalArabicLabel}
                  </div>
                  <p
                    dir="rtl"
                    lang="ar"
                    className="font-amiri text-[#131b19] dark:text-[#eef2f0] leading-[2.2] text-end select-text"
                    style={{ fontSize: `${1.5 * arabicScale}rem` }}
                  >
                    {structured.arabicText}
                  </p>
                  {showTranslit && language !== 'ar' && structured.transliteration && (
                    <p className="text-xs sm:text-sm font-medium text-emerald-700 dark:text-emerald-400">
                      {structured.transliteration[language] || structured.transliteration.en}
                    </p>
                  )}
                  {showMeaning && structured.translation && (
                    <p className="text-sm text-[#131b19] dark:text-[#eef2f0] leading-relaxed select-text">
                      {structured.translation[language] || structured.translation.en}
                    </p>
                  )}
                </div>
              </div>
            )}

            {structured.whenToSay && (
              <p className="text-xs sm:text-sm text-[#35423e] dark:text-[#c7d3cf] leading-relaxed">
                <strong className="text-[#131b19] dark:text-[#eef2f0]">{es.whenToReciteLabel}: </strong>
                {structured.whenToSay[language] || structured.whenToSay.en}
              </p>
            )}

            {/* Live Local Prayer Times Table (for 5 daily prayers timing guide) */}
            {structured.showLivePrayerTimes && (
              <div className="p-4 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/25 border border-emerald-200/70 dark:border-emerald-900/50 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-[#131b19] dark:text-[#eef2f0]">
                      {es.livePrayerTimesTitle}
                    </h3>
                    <p className="text-[11px] text-[#57635f] dark:text-[#9aa8a3]">
                      {activeLocation.name} · {es.livePrayerTimesMethodLabel}: {prayerSettings.methodName} · {es.livePrayerTimesSchoolLabel}: {prayerSettings.asrSchool === 'hanafi' ? 'Hanafi' : 'Standard'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('home', undefined, { scrollToTop: true })}
                    className="min-h-[34px] px-3 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white text-[11px] font-semibold cursor-pointer"
                  >
                    {es.livePrayerTimesOpenHome}
                  </button>
                </div>

                {todayPrayerTimes ? (
                  <div className="overflow-x-auto rounded-lg border border-emerald-200/70 dark:border-emerald-900/60 bg-white dark:bg-[#0f1715]">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-800 text-[#57635f] dark:text-[#9aa8a3]">
                          <th className="py-2 px-3 text-start font-semibold">{es.livePrayerTimesPrayerCol}</th>
                          <th className="py-2 px-3 text-start font-semibold">{es.livePrayerTimesStartCol}</th>
                          <th className="py-2 px-3 text-start font-semibold">{es.livePrayerTimesEndCol}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                        {(
                          [
                            ['Fajr', todayPrayerTimes.timings.Fajr, todayPrayerTimes.windowEnds.Fajr],
                            ['Dhuhr', todayPrayerTimes.timings.Dhuhr, todayPrayerTimes.windowEnds.Dhuhr],
                            ['Asr', todayPrayerTimes.timings.Asr, todayPrayerTimes.windowEnds.Asr],
                            ['Maghrib', todayPrayerTimes.timings.Maghrib, todayPrayerTimes.windowEnds.Maghrib],
                            ['Isha', todayPrayerTimes.timings.Isha, todayPrayerTimes.windowEnds.Isha],
                          ] as const
                        ).map(([name, start, end]) => (
                          <tr key={name}>
                            <td className="py-2 px-3 font-semibold text-[#131b19] dark:text-[#eef2f0]">{name}</td>
                            <td className="py-2 px-3 font-mono tabular-nums text-[#35423e] dark:text-[#c7d3cf]" dir="ltr">{start}</td>
                            <td className="py-2 px-3 font-mono tabular-nums text-[#57635f] dark:text-[#9aa8a3]" dir="ltr">{end}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-xs text-[#57635f] dark:text-[#9aa8a3]">{es.livePrayerTimesUnavailable}</p>
                )}
              </div>
            )}

            {/* Structured Reference Table (Rakats / All 12 Hijri Months) */}
            {structured.table && (
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-[#131b19] dark:text-[#eef2f0]">
                  {structured.table.heading[language] || structured.table.heading.en}
                </h3>
                <div className="overflow-x-auto rounded-xl border border-[#e6e1d6] dark:border-[#1d2b27]">
                  <table className="w-full text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-800/60">
                      <tr className="border-b border-[#e6e1d6] dark:border-[#1d2b27]">
                        {structured.table.columns.map((col, idx) => (
                          <th key={idx} className="py-2.5 px-3 text-start font-bold text-[#131b19] dark:text-[#eef2f0] whitespace-nowrap">
                            {col[language] || col.en}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ece7dc] dark:divide-[#1d2b27]">
                      {structured.table.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="bg-white dark:bg-[#0f1715]">
                          {row.map((cell, cIdx) => (
                            <td key={cIdx} className={`py-2.5 px-3 text-[#35423e] dark:text-[#c7d3cf] align-top ${cIdx === 0 ? 'font-semibold text-[#131b19] dark:text-[#eef2f0] whitespace-nowrap' : ''}`}>
                              {cell[language] || cell.en}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Structured Sections */}
            {structured.sections.length > 0 && (
              <div className="space-y-3">
                {structured.sections.map((sec, idx) => (
                  <div key={idx} className="p-3.5 sm:p-4 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-700/60 space-y-1.5">
                    <h3 className="text-xs sm:text-sm font-bold text-[#131b19] dark:text-[#eef2f0]">
                      {sec.title[language] || sec.title.en}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#35423e] dark:text-[#c7d3cf] leading-relaxed">
                      {sec.body[language] || sec.body.en}
                    </p>
                    {sec.bullets && sec.bullets.length > 0 && (
                      <ol className="list-decimal ps-5 pt-1 space-y-1 text-xs sm:text-sm text-[#35423e] dark:text-[#c7d3cf]">
                        {sec.bullets.map((b, bIdx) => (
                          <li key={bIdx} className="leading-relaxed">
                            {b[language] || b.en}
                          </li>
                        ))}
                      </ol>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Related Canonical Duas */}
            {structured.relatedDuaIds && structured.relatedDuaIds.length > 0 && onOpenDua && (
              <div className="space-y-2">
                <div className="text-xs font-bold text-[#131b19] dark:text-[#eef2f0]">{es.relatedDuasLabel}</div>
                <div className="flex flex-wrap gap-2">
                  {structured.relatedDuaIds.map((duaId) => {
                    const relDua = getDuaById(duaId);
                    if (!relDua) return null;
                    return (
                      <button
                        key={duaId}
                        type="button"
                        onClick={() => onOpenDua(duaId)}
                        className="min-h-[38px] px-3 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/60 text-emerald-900 dark:text-emerald-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:border-emerald-500"
                      >
                        <ExternalLink className="w-3 h-3 shrink-0" />
                        <span>{relDua.title[language] || relDua.title.en}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Linked Canonical Education Guides (e.g., Eid -> Salah, Munajat -> Rabbana/Post-Salah, Purity -> Bathroom Duas) */}
            {item.linkedEducationIds && item.linkedEducationIds.length > 0 && onSelectItem && (
              <div className="space-y-2">
                <div className="text-xs font-bold text-[#131b19] dark:text-[#eef2f0]">{es.linkedEducationLabel}</div>
                <div className="flex flex-wrap gap-2">
                  {item.linkedEducationIds.map((linkedId) => {
                    const linked = getEducationItemById(linkedId);
                    if (!linked) return null;
                    return (
                      <button
                        key={linkedId}
                        type="button"
                        onClick={() => onSelectItem(linkedId)}
                        className="min-h-[38px] px-3 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-[#131b19] dark:text-[#eef2f0] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:border-emerald-500"
                      >
                        <ExternalLink className="w-3 h-3 shrink-0 text-emerald-700 dark:text-emerald-400" />
                        <span>{resolveEducationItemTitle(linked, language)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Verified Human / Chapter Audio Player or Honest Unavailable Notice */}
            {structured.verifiedAudio && structured.verifiedAudio.length > 0 ? (
              <VerifiedAudioPlayer sources={structured.verifiedAudio} />
            ) : (
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/70 flex items-center gap-2 text-xs text-[#57635f] dark:text-[#9aa8a3]">
                <VolumeX className="w-4 h-4 shrink-0" />
                <span>{es.educationAudioNote}</span>
              </div>
            )}

            {/* Primary References */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#ece7dc] dark:border-[#1d2b27] text-xs text-[#57635f] dark:text-[#9aa8a3]">
              <span>
                <strong className="text-[#131b19] dark:text-[#eef2f0]">{es.referencesLabel}:</strong>{' '}
                {structured.references.join(' · ')}
              </span>
              {structured.sourceUrl && (
                <a
                  href={structured.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold hover:underline"
                >
                  <span>{es.verifySourceLabel}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
            {/* Bottom Neutral Expandable Notes */}
            {(structured.gradingNote || structured.schoolNote) && (
              <div className="space-y-2 pt-1">
                {structured.gradingNote && (
                  <CollapsibleNote title={es.gradingNoteLabel}>
                    <p>{structured.gradingNote[language] || structured.gradingNote.en}</p>
                  </CollapsibleNote>
                )}
                {structured.schoolNote && (
                  <CollapsibleNote title={es.schoolNoteLabel}>
                    <p>{structured.schoolNote[language] || structured.schoolNote.en}</p>
                  </CollapsibleNote>
                )}
              </div>
            )}
          </div>
        )}

        {/* ===== CASE 2: ADHAN / IQAMAH (REUSES VERIFIED HUMAN AUDIO & PHRASE GUIDE) ===== */}
        {item.source.kind === 'adhan_iqamah' && (
          <div className="space-y-3">
            <AdhanIqamahCard />
            <p className="text-[11px] text-[#57635f] dark:text-[#9aa8a3]">{es.verifiedAudioFootnote}</p>
          </div>
        )}

        {/* ===== CASE 3: CANONICAL LEARN LESSON ===== */}
        {lesson && (
          <div className="space-y-4">
            <p className="text-xs sm:text-sm text-[#35423e] dark:text-[#c7d3cf] leading-relaxed">
              <strong className="text-[#131b19] dark:text-[#eef2f0]">{es.situationLabel}:</strong>{' '}
              {lesson.situation[language] || lesson.situation.en}
            </p>

            {/* Controls for Arabic scale + optional toggles */}
            {lesson.whatToSayArabic && (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowTranslit((v) => !v)}
                    className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                      showTranslit
                        ? 'bg-emerald-800 text-white border-emerald-700'
                        : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {es.transliterationLabel}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowMeaning((v) => !v)}
                    className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                      showMeaning
                        ? 'bg-emerald-800 text-white border-emerald-700'
                        : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {es.meaningLabel}
                  </button>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setArabicScale((s) => Math.max(0.85, Number((s - 0.1).toFixed(2))))}
                    aria-label={`${es.fontSizeLabel} -`}
                    className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setArabicScale((s) => Math.min(1.5, Number((s + 0.1).toFixed(2))))}
                    aria-label={`${es.fontSizeLabel} +`}
                    className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {lesson.whatToSayArabic && (
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 space-y-2.5">
                <div className="text-[11px] font-semibold text-[#57635f] dark:text-[#9aa8a3]">
                  {es.whatToSayLabel} · {es.originalArabicLabel}
                </div>
                <p
                  dir="rtl"
                  lang="ar"
                  className="font-amiri text-[#131b19] dark:text-[#eef2f0] leading-[2.1] text-end select-text"
                  style={{ fontSize: `${1.45 * arabicScale}rem` }}
                >
                  {lesson.whatToSayArabic}
                </p>
                {showTranslit &&
                  language !== 'ar' &&
                  (lesson.whatToSayTransliterationByLang?.[language] || lesson.whatToSayTransliteration) && (
                    <p className="text-xs sm:text-sm font-medium text-emerald-700 dark:text-emerald-400">
                      {lesson.whatToSayTransliterationByLang?.[language] || lesson.whatToSayTransliteration}
                    </p>
                  )}

                {lesson.responseArabic && (
                  <div className="pt-3 mt-2 border-t border-slate-200/80 dark:border-slate-700/70 space-y-1.5">
                    <div className="text-[11px] font-semibold text-[#57635f] dark:text-[#9aa8a3]">
                      {es.howToReplyLabel}
                    </div>
                    <p
                      dir="rtl"
                      lang="ar"
                      className="font-amiri text-[#131b19] dark:text-[#eef2f0] leading-[2] text-end select-text"
                      style={{ fontSize: `${1.3 * arabicScale}rem` }}
                    >
                      {lesson.responseArabic}
                    </p>
                    {showTranslit &&
                      language !== 'ar' &&
                      (lesson.responseTransliterationByLang?.[language] || lesson.responseTransliteration) && (
                        <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                          {lesson.responseTransliterationByLang?.[language] || lesson.responseTransliteration}
                        </p>
                      )}
                  </div>
                )}
              </div>
            )}

            {showMeaning && (
              <div className="space-y-1.5">
                <div className="text-xs font-bold text-[#131b19] dark:text-[#eef2f0]">
                  {es.explanationLabel}
                </div>
                <p className="text-xs sm:text-sm text-[#35423e] dark:text-[#c7d3cf] leading-relaxed">
                  {lesson.guidance[language] || lesson.guidance.en}
                </p>
              </div>
            )}

            {/* Honest Audio Status */}
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/70 flex items-center gap-2 text-xs text-[#57635f] dark:text-[#9aa8a3]">
              <VolumeX className="w-4 h-4 shrink-0" />
              <span>{es.educationAudioNote}</span>
            </div>

            {/* Source Verification */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#ece7dc] dark:border-[#1d2b27] text-xs text-[#57635f] dark:text-[#9aa8a3]">
              <span>
                <strong className="text-[#131b19] dark:text-[#eef2f0]">{es.sourceLabel}:</strong>{' '}
                {lesson.sourceReference}
              </span>
              {lesson.sourceUrl && (
                <a
                  href={lesson.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold hover:underline"
                >
                  <span>{es.verifySourceLabel}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
            {lesson.id === 'lesson_dua_request_absence' && (
              <CollapsibleNote>
                <p>{es.duaRequestHonestyNote}</p>
              </CollapsibleNote>
            )}
          </div>
        )}

        {/* ===== CASE 4: CANONICAL DUA CROSS-REFERENCE ===== */}
        {dua && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#57635f] dark:text-[#9aa8a3]">
              <span
                className={`font-semibold ${
                  dua.verificationStatus === 'reviewed_with_note'
                    ? 'text-amber-700 dark:text-amber-400'
                    : 'text-emerald-700 dark:text-emerald-400'
                }`}
              >
                {dua.verificationStatus === 'reviewed_with_note'
                  ? es.badgeWeakNote
                  : localizeHadithGrade(dua.grade, language)}
              </span>
              <span>·</span>
              <span>{dua.reference}</span>
              {dua.prescribedCount ? (
                <>
                  <span>·</span>
                  <span className="tabular-nums">{fmtNum(dua.prescribedCount)}×</span>
                </>
              ) : null}
            </div>

            {/* Reader toggles & Arabic scale */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowTranslit((v) => !v)}
                  className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                    showTranslit
                      ? 'bg-emerald-800 text-white border-emerald-700'
                      : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {es.transliterationLabel}
                </button>
                <button
                  type="button"
                  onClick={() => setShowMeaning((v) => !v)}
                  className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                    showMeaning
                      ? 'bg-emerald-800 text-white border-emerald-700'
                      : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {es.meaningLabel}
                </button>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setArabicScale((s) => Math.max(0.85, Number((s - 0.1).toFixed(2))))}
                  aria-label={`${es.fontSizeLabel} -`}
                  className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setArabicScale((s) => Math.min(1.5, Number((s + 0.1).toFixed(2))))}
                  aria-label={`${es.fontSizeLabel} +`}
                  className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 space-y-2.5">
              <div className="text-[11px] font-semibold text-[#57635f] dark:text-[#9aa8a3]">
                {es.originalArabicLabel}
              </div>
              <p
                dir="rtl"
                lang="ar"
                className="font-amiri text-[#131b19] dark:text-[#eef2f0] leading-[2.2] text-end select-text"
                style={{ fontSize: `${1.55 * arabicScale}rem` }}
              >
                {dua.arabicText}
              </p>
              {showTranslit && dua.transliteration && language !== 'ar' && (
                <p className="text-xs sm:text-sm font-medium italic text-emerald-700 dark:text-emerald-400">
                  {dua.transliteration}
                </p>
              )}
              {showMeaning && (
                <p className="text-sm text-[#131b19] dark:text-[#eef2f0] leading-relaxed select-text">
                  {dua.translations[language] || dua.translations.en}
                </p>
              )}
            </div>

            {showMeaning && (
              <div className="space-y-2 text-xs text-[#35423e] dark:text-[#c7d3cf] leading-relaxed">
                <p>
                  <strong className="text-[#131b19] dark:text-[#eef2f0]">{es.explanationLabel}: </strong>
                  {dua.meaning[language] || dua.meaning.en}
                </p>
                <p>
                  <strong className="text-[#131b19] dark:text-[#eef2f0]">{es.whenToReciteLabel}: </strong>
                  {dua.whenToRecite[language] || dua.whenToRecite.en}
                </p>
                {dua.howToRecite && (
                  <p>
                    <strong className="text-[#131b19] dark:text-[#eef2f0]">{es.howToReciteLabel}: </strong>
                    {dua.howToRecite[language] || dua.howToRecite.en}
                  </p>
                )}
                {dua.sunnahVirtue && (
                  <div className="p-3 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-900/50">
                    <strong className="text-emerald-900 dark:text-emerald-300">{es.virtueLabel}: </strong>
                    {dua.sunnahVirtue[language] || dua.sunnahVirtue.en}
                  </div>
                )}
              </div>
            )}

            {/* Verified Chapter Audio (IslamHouse) or Honest Unavailable Status */}
            {duaVerifiedAudio.length > 0 ? (
              <VerifiedAudioPlayer sources={duaVerifiedAudio} />
            ) : (
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/70 flex items-center gap-2 text-xs text-[#57635f] dark:text-[#9aa8a3]">
                <VolumeX className="w-4 h-4 shrink-0" />
                <span>{es.audioUnavailable}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => startTasbihSession(dua)}
                className="min-h-[42px] inline-flex items-center gap-2 px-4 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
              >
                <HeartHandshake className="w-4 h-4" />
                <span>{es.countInTasbih}</span>
              </button>
              {onOpenDua && (
                <button
                  type="button"
                  onClick={() => onOpenDua(dua.id)}
                  className="min-h-[42px] inline-flex items-center gap-2 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 text-[#131b19] dark:text-[#eef2f0] text-xs font-semibold cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>{es.openInDuaLibrary}</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#ece7dc] dark:border-[#1d2b27] text-xs text-[#57635f] dark:text-[#9aa8a3]">
              <span>
                <strong className="text-[#131b19] dark:text-[#eef2f0]">{es.sourceLabel}:</strong>{' '}
                {dua.sourceReference} · {es.gradedByLabel}: {dua.grader}
              </span>
              <a
                href={dua.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold hover:underline"
              >
                <span>{es.verifySourceLabel}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            {dua.verificationStatus === 'reviewed_with_note' && (
              <CollapsibleNote title={es.reviewedWithNoteLabel}>
                <p>{dua.meaning[language] || dua.meaning.en}</p>
              </CollapsibleNote>
            )}
          </div>
        )}

        {/* ===== CASE 5: VERIFIED QURAN REFERENCE WITH VERIFIED AUDIO & VERSE SYNC ===== */}
        {quranRef && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowMeaning((v) => !v)}
                  className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                    showMeaning
                      ? 'bg-emerald-800 text-white border-emerald-700'
                      : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {es.meaningLabel}
                </button>
                <span className="text-xs text-[#57635f] dark:text-[#9aa8a3] px-1">
                  {es.ayahRangeLabel} {fmtNum(quranRef.startAyah)}–{fmtNum(quranRef.endAyah)}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setArabicScale((s) => Math.max(0.85, Number((s - 0.1).toFixed(2))))}
                  aria-label={`${es.fontSizeLabel} -`}
                  className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setArabicScale((s) => Math.min(1.5, Number((s + 0.1).toFixed(2))))}
                  aria-label={`${es.fontSizeLabel} +`}
                  className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Verified Quran Audio Controls (Play/Pause, Repeat, Seek) */}
            <div className="p-3 sm:p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/70 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#57635f] dark:text-[#9aa8a3]">
                <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-400">
                  {audioUrl ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                  <span>{audioUrl ? es.audioVerifiedQuran : audioMetaReady ? es.audioUnavailable : es.audioLoading}</span>
                </span>
                {audioUrl && (
                  <span className="truncate">
                    {es.reciterLabel}: {language === 'ar' ? reciter.nameAr : reciter.name}
                  </span>
                )}
              </div>

              {audioUrl && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleToggleQuranAudio}
                    aria-label={audioPlaying ? es.pauseLabel : es.playLabel}
                    className="min-h-[42px] min-w-[42px] inline-flex items-center justify-center rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white shrink-0 cursor-pointer"
                  >
                    {audioLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : audioPlaying ? (
                      <Pause className="w-4 h-4" />
                    ) : (
                      <Play className="w-4 h-4 fill-current ms-0.5" />
                    )}
                  </button>

                  <div className="flex-1 min-w-0 flex items-center gap-2">
                    <span className="text-[11px] font-mono tabular-nums text-[#35423e] dark:text-[#c7d3cf] shrink-0" dir="ltr">
                      {rangeBounds ? formatClock(localElapsedSec) : '--:--'}
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={rangeBounds ? rangeBounds.durationSec : 1}
                      step={0.1}
                      value={rangeBounds ? localElapsedSec : 0}
                      disabled={!rangeBounds}
                      onChange={(e) => handleSeekLocal(Number(e.target.value))}
                      aria-label={es.seekLabel}
                      className="flex-1 accent-emerald-700 cursor-pointer disabled:opacity-40"
                    />
                    <span className="text-[11px] font-mono tabular-nums text-[#57635f] dark:text-[#9aa8a3] shrink-0" dir="ltr">
                      {rangeBounds ? formatClock(rangeBounds.durationSec) : '--:--'}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setRepeatOn((v) => !v)}
                    aria-pressed={repeatOn}
                    aria-label={repeatOn ? es.repeatOnLabel : es.repeatLabel}
                    title={repeatOn ? es.repeatOnLabel : es.repeatLabel}
                    className={`min-h-[42px] min-w-[42px] inline-flex items-center justify-center rounded-xl border shrink-0 cursor-pointer transition-colors ${
                      repeatOn
                        ? 'bg-emerald-800 text-white border-emerald-700'
                        : 'bg-white dark:bg-[#0f1715] border-slate-200 dark:border-slate-700 text-[#35423e] dark:text-[#c7d3cf]'
                    }`}
                  >
                    <Repeat className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={handleStopQuranAudio}
                    aria-label={es.stopLabel}
                    title={es.stopLabel}
                    className="min-h-[42px] min-w-[42px] inline-flex items-center justify-center rounded-xl bg-white dark:bg-[#0f1715] border border-slate-200 dark:border-slate-700 text-[#35423e] dark:text-[#c7d3cf] shrink-0 cursor-pointer"
                  >
                    <Square className="w-3.5 h-3.5 fill-current" />
                  </button>
                </div>
              )}

              {audioMetaReady && audioUrl && !rangeBounds && (
                <p className="text-[11px] text-[#57635f] dark:text-[#9aa8a3]">
                  {es.audioTimingUnavailable}
                </p>
              )}
              {audioError && (
                <p className="text-[11px] text-amber-700 dark:text-amber-400">{audioError}</p>
              )}
            </div>

            {/* Verse List with subtle highlight synced ONLY to verified MP3Quran ayah timings */}
            {versesLoading ? (
              <div className="p-6 text-center text-xs text-[#57635f] dark:text-[#9aa8a3] flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{es.loadingVerses}</span>
              </div>
            ) : versesError ? (
              <div className="p-6 rounded-xl bg-slate-50 dark:bg-slate-800/40 text-center space-y-2.5">
                <p className="text-xs text-[#57635f] dark:text-[#9aa8a3]">{es.versesLoadError}</p>
                <button
                  type="button"
                  onClick={() => setVersesReloadKey((k) => k + 1)}
                  className="min-h-[38px] px-4 rounded-xl bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
                >
                  {es.retryLabel}
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[#ece7dc] dark:divide-[#1d2b27] rounded-xl border border-[#ece7dc] dark:border-[#1d2b27] overflow-hidden">
                {ayahs.map((ayah) => {
                  const isActive = activeAyahNumber === ayah.aya;
                  return (
                    <div
                      key={`${ayah.sura}:${ayah.aya}`}
                      className={`p-3.5 sm:p-4 space-y-2 transition-colors ${
                        isActive
                          ? 'bg-emerald-50/90 dark:bg-emerald-950/50 border-s-4 border-s-emerald-600'
                          : 'bg-white dark:bg-[#0f1715]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className="text-[11px] font-mono tabular-nums px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[#35423e] dark:text-[#c7d3cf] shrink-0"
                          dir="ltr"
                        >
                          {fmtNum(ayah.sura)}:{fmtNum(ayah.aya)}
                        </span>
                        <p
                          dir="rtl"
                          lang="ar"
                          className="flex-1 font-amiri text-[#131b19] dark:text-[#eef2f0] leading-[2.2] text-end select-text"
                          style={{ fontSize: `${1.45 * arabicScale}rem` }}
                        >
                          {ayah.arabicText}
                        </p>
                      </div>
                      {showMeaning && language !== 'ar' && ayah.translation && (
                        <p className="text-xs sm:text-sm text-[#35423e] dark:text-[#c7d3cf] leading-relaxed select-text">
                          {ayah.translation}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <div className="text-[11px] text-[#57635f] dark:text-[#9aa8a3] flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#ece7dc] dark:border-[#1d2b27]">
              <span>
                {es.sourceLabel}: Quran {quranRef.surah}:{quranRef.startAyah}–{quranRef.endAyah} · QuranEnc · MP3Quran.net
              </span>
              <a
                href={`https://quran.com/${quranRef.surah}/${quranRef.startAyah}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold hover:underline"
              >
                <span>{es.verifySourceLabel}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <p className="text-[11px] text-[#57635f] dark:text-[#9aa8a3]">{es.verifiedAudioFootnote}</p>
          </div>
        )}
        {/* Neutral bottom expandable classification/legend notes */}
        {category?.disclaimerKey === 'kalima' && (
          <CollapsibleNote title={es.kalimaDisclaimerTitle}>
            <p>{es.kalimaDisclaimerBody}</p>
          </CollapsibleNote>
        )}
        {category?.disclaimerKey === 'hijri_stars' && (
          <CollapsibleNote title={es.hijriStarsLegendTitle}>
            <p>{es.hijriStarsLegendBody}</p>
          </CollapsibleNote>
        )}
      </article>
    </div>
  );
};
