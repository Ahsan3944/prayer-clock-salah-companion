import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  Flag,
  HeartHandshake,
  Maximize2,
  Minimize2,
  Minus,
  Plus,
  Share2,
  Square,
  Volume2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AudioTrack, DuaEntry } from '../../types';
import { DUA_UI_STRINGS } from '../../localization/dua-strings';
import { localizeDigits } from '../../services/prayer-service';
import { audioPlayer, AudioPlayerSnapshot } from '../../services/audio/audio-player';
import { copyTextSafely } from '../../services/content/clipboard';
import { localizeHadithGrade } from '../../services/content/display-labels';
import { getVerifiedAudioForDua } from '../../data/islamhouse-audio';
import { VerifiedAudioPlayer } from '../common/VerifiedAudioPlayer';
import {
  hasSavedEntry,
  readSavedOrder,
  removeSavedEntry,
  toggleUnifiedSaved,
  writeSavedOrder,
} from '../../services/storage/saved-order';

interface DuaDetailViewProps {
  dua: DuaEntry;
  relatedDuas: DuaEntry[];
  onBack: () => void;
  onSelectDua: (id: string) => void;
  onPrev?: () => void;
  onNext?: () => void;
}

export const DuaDetailView: React.FC<DuaDetailViewProps> = ({
  dua,
  relatedDuas,
  onBack,
  onSelectDua,
  onPrev,
  onNext,
}) => {
  const {
    language,
    accessibilityPrefs,
    bookmarks,
    handleToggleBookmark,
    startTasbihSession,
    openReportModal,
    notify,
    ex,
  } = useApp();

  const ds = DUA_UI_STRINGS[language] || DUA_UI_STRINGS.en;
  const fmtNum = (n: number | string) =>
    localizeDigits(n, language, accessibilityPrefs.localizedNumerals);

  const [showTranslit, setShowTranslit] = useState(true);
  const [showMeaning, setShowMeaning] = useState(true);
  const [showExplanation, setShowExplanation] = useState(true);
  const [focusMode, setFocusMode] = useState(false);
  const [arabicScale, setArabicScale] = useState(1.0);
  const [audioSnap, setAudioSnap] = useState<AudioPlayerSnapshot | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [dua.id]);

  useEffect(() => {
    return audioPlayer.subscribe(setAudioSnap);
  }, []);

  const title = dua.title[language] || dua.title.en;
  const translation = dua.translations[language] || dua.translations.en;
  const meaning = dua.meaning[language] || dua.meaning.en;
  const whenText = dua.whenToRecite[language] || dua.whenToRecite.en;
  const howText = dua.howToRecite ? dua.howToRecite[language] || dua.howToRecite.en : null;
  const virtueText = dua.sunnahVirtue ? dua.sunnahVirtue[language] || dua.sunnahVirtue.en : null;
  const isBookmarked = bookmarks.includes(dua.id);
  const duaVerifiedAudio = getVerifiedAudioForDua(dua.id);

  const handleToggleDuaBookmark = () => {
    const wasSaved = bookmarks.includes(dua.id);
    handleToggleBookmark(dua.id, 'dua');
    if (wasSaved) {
      writeSavedOrder(removeSavedEntry(readSavedOrder(), dua.id));
    } else if (!hasSavedEntry(readSavedOrder(), dua.id)) {
      toggleUnifiedSaved(dua.id, 'dua');
    }
  };

  const trackId = `dua_tts_${dua.id}_${language}`;
  const isThisPlaying = audioSnap?.track?.id === trackId && (audioSnap.isPlaying || audioSnap.isLoading);

  const handleListenTranslation = () => {
    if (isThisPlaying) {
      audioPlayer.stop();
      return;
    }
    const track: AudioTrack = {
      id: trackId,
      kind: 'tts_reading',
      title,
      subtitle: ds.deviceVoiceBadge,
      url: translation,
      language,
      sourceLabel: ds.deviceVoiceBadge,
      hadithId: dua.id,
      phase: 'tts',
    };
    void audioPlayer.playTrack(track, ds.arabicAudioNote);
  };

  const copyText = async (text: string) => {
    const res = await copyTextSafely(text);
    notify(res.ok ? ex.copiedSuccess : ex.copyFailed, res.ok ? 'success' : 'warning');
  };

  const handleCopyFull = () => {
    const parts = [
      title,
      '',
      dua.arabicText,
      dua.transliteration ? `\n${dua.transliteration}` : '',
      `\n${translation}`,
      `\n${ds.sourceLabel}: ${dua.sourceReference}`,
    ];
    void copyText(parts.filter(Boolean).join('\n'));
  };

  const handleShare = async () => {
    const text = `${title}\n\n${dua.arabicText}\n\n${translation}\n\n— ${dua.sourceReference}`;
    if (navigator.share) {
      try {
        await navigator.share({ title, text });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    await copyText(text);
  };

  return (
    <div
      className="w-full flex flex-col gap-4"
      style={{ paddingBottom: 'calc(var(--player-offset, 0px) + 5.5rem)' }}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
          <span>{ds.backToCategories}</span>
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setFocusMode((v) => !v)}
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 cursor-pointer"
            title={focusMode ? ds.exitFocus : ds.focusReading}
            aria-label={focusMode ? ds.exitFocus : ds.focusReading}
          >
            {focusMode ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={handleToggleDuaBookmark}
            className={`min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl border cursor-pointer transition-colors ${
              isBookmarked
                ? 'bg-emerald-800 text-white border-emerald-700'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-emerald-500'
            }`}
            aria-label={isBookmarked ? ex.saved : ex.save}
            title={isBookmarked ? ex.saved : ex.save}
          >
            <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      {/* Main Reading Card */}
      <article className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-5">
        <header className="space-y-2 border-b border-slate-100 dark:border-slate-800 pb-4">
          {dua.methodVariantLabel && (
            <span className="inline-block text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/70 dark:border-emerald-900 px-2.5 py-0.5 rounded-lg">
              {dua.methodVariantLabel[language] || dua.methodVariantLabel.en}
            </span>
          )}
          <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug">
            {title}
          </h1>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-emerald-700 dark:text-emerald-400">
              {dua.prescribedCount ? `${fmtNum(dua.prescribedCount)}×` : ex.open}
            </span>
            <span>·</span>
            <span>{localizeHadithGrade(dua.grade, language)}</span>
            <span>·</span>
            <span>{dua.reference}</span>
          </div>
        </header>

        {/* Arabic Reading Block — Always RTL */}
        <div className="space-y-2">
          <div className="flex items-center justify-end gap-1.5">
            <button
              type="button"
              onClick={() => setArabicScale((s) => Math.max(0.85, Number((s - 0.1).toFixed(2))))}
              className="min-h-[32px] min-w-[32px] inline-flex items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
              aria-label={`${ex.fontSize} -`}
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setArabicScale((s) => Math.min(1.5, Number((s + 0.1).toFixed(2))))}
              className="min-h-[32px] min-w-[32px] inline-flex items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
              aria-label={`${ex.fontSize} +`}
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
          <p
            dir="rtl"
            lang="ar"
            className="font-amiri text-slate-900 dark:text-slate-50 text-end select-text leading-[2.2]"
            style={{ fontSize: `${1.65 * arabicScale}rem` }}
          >
            {dua.arabicText}
          </p>
        </div>

        {/* Reading Toggles (Compact) */}
        {!focusMode && (
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowTranslit((v) => !v)}
              className={`min-h-[32px] px-2.5 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                showTranslit
                  ? 'bg-emerald-800 border-emerald-700 text-white'
                  : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {ds.showTransliteration}
            </button>
            <button
              type="button"
              onClick={() => setShowMeaning((v) => !v)}
              className={`min-h-[32px] px-2.5 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                showMeaning
                  ? 'bg-emerald-800 border-emerald-700 text-white'
                  : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {ds.showMeaning}
            </button>
            <button
              type="button"
              onClick={() => setShowExplanation((v) => !v)}
              className={`min-h-[32px] px-2.5 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                showExplanation
                  ? 'bg-emerald-800 border-emerald-700 text-white'
                  : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {ds.showExplanation}
            </button>
          </div>
        )}

        {/* Transliteration */}
        {showTranslit && dua.transliteration && (
          <p className="text-sm text-emerald-700 dark:text-emerald-400 font-medium italic select-text leading-relaxed">
            {dua.transliteration}
          </p>
        )}

        {/* Translation */}
        {showMeaning && (
          <p className="text-sm sm:text-base text-slate-800 dark:text-slate-200 leading-relaxed select-text">
            {translation}
          </p>
        )}

        {/* Metadata & Scholarly Notes */}
        {!focusMode && showExplanation && (
          <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
            <div>
              <span className="font-semibold text-slate-900 dark:text-slate-100">{ds.explanationLabel}: </span>
              <span>{meaning}</span>
            </div>
            <div>
              <span className="font-semibold text-slate-900 dark:text-slate-100">{ds.whenToRecite}: </span>
              <span>{whenText}</span>
            </div>
            {howText && (
              <div>
                <span className="font-semibold text-slate-900 dark:text-slate-100">{ds.howToRecite}: </span>
                <span>{howText}</span>
              </div>
            )}
            {virtueText && (
              <div className="p-3 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-900/50">
                <span className="font-semibold text-emerald-900 dark:text-emerald-300">{ds.virtueLabel}: </span>
                <span>{virtueText}</span>
              </div>
            )}
          </div>
        )}

        {/* Real Human / Chapter Audio (when verified source exists) */}
        {duaVerifiedAudio.length > 0 && (
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <VerifiedAudioPlayer sources={duaVerifiedAudio} compact />
          </div>
        )}

        {/* Audio Bar (honestly labeled Device Voice TTS for translation only) */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleListenTranslation}
            className={`min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              isThisPlaying
                ? 'bg-rose-700 hover:bg-rose-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100'
            }`}
          >
            {isThisPlaying ? <Square className="w-3.5 h-3.5 fill-current" /> : <Volume2 className="w-4 h-4" />}
            <span>{isThisPlaying ? ds.stopAudio : ds.listenTranslation}</span>
          </button>

          <button
            type="button"
            onClick={() => startTasbihSession(dua)}
            className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <HeartHandshake className="w-4 h-4" />
            <span>{ds.countInTasbih}</span>
          </button>
        </div>

        {/* Source & Verification Details */}
        {!focusMode && (
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 text-slate-500 dark:text-slate-400">
              <span>
                <strong className="text-slate-700 dark:text-slate-300">{ds.sourceLabel}:</strong> {dua.sourceReference}
              </span>
              <span>
                <strong className="text-slate-700 dark:text-slate-300">{ds.gradedByLabel}:</strong> {dua.grader}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleCopyFull}
                className="min-h-[36px] inline-flex items-center gap-1.5 px-3 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-medium cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{ds.copyFullWithSource}</span>
              </button>
              <button
                type="button"
                onClick={() => void handleShare()}
                className="min-h-[36px] inline-flex items-center gap-1.5 px-3 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-medium cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>{ex.share}</span>
              </button>
              <a
                href={dua.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[36px] inline-flex items-center gap-1.5 px-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/70 dark:border-emerald-900 text-emerald-800 dark:text-emerald-300 font-medium hover:underline"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>{ds.openSourceLink}</span>
              </a>
              <button
                type="button"
                onClick={() =>
                  openReportModal({
                    category: 'dua_text',
                    subject: title,
                    contentRef: `dua:${dua.id} (${dua.sourceReference})`,
                    provider: dua.collection,
                  })
                }
                className="min-h-[36px] inline-flex items-center gap-1.5 px-3 rounded-lg text-slate-500 dark:text-slate-400 hover:text-rose-500 cursor-pointer"
              >
                <Flag className="w-3.5 h-3.5" />
                <span>{ex.reportIssue}</span>
              </button>
            </div>
            <p className="text-[11px] text-[#57635f] dark:text-[#9aa8a3] pt-1 leading-relaxed">
              {ds.arabicAudioNote}
            </p>
          </div>
        )}
      </article>

      {/* Prev / Next Navigation */}
      {(onPrev || onNext) && (
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={!onPrev}
            onClick={onPrev}
            className="min-h-[42px] flex-1 inline-flex items-center justify-center gap-1.5 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
            <span>{ex.previous}</span>
          </button>
          <button
            type="button"
            disabled={!onNext}
            onClick={onNext}
            className="min-h-[42px] flex-1 inline-flex items-center justify-center gap-1.5 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
          >
            <span>{ex.next}</span>
            <ChevronRight className="w-4 h-4 rtl:rotate-180" />
          </button>
        </div>
      )}

      {/* Related Duas */}
      {!focusMode && relatedDuas.length > 0 && (
        <section className="space-y-2 pt-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-1">
            {ds.relatedDuas}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {relatedDuas.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => onSelectDua(r.id)}
                className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500/60 text-start transition-colors cursor-pointer"
              >
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 line-clamp-1">
                  {r.title[language] || r.title.en}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                  {r.reference}
                </div>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
