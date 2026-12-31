import React, { useEffect, useState } from 'react';
import { Maximize2, Minimize2, RotateCcw, Volume2, X } from 'lucide-react';
import {
  AudioPlaybackMode,
  AudioRepeatMode,
  ContentLanguagePreferences,
  GlowIntensity,
  HighlightColorPreset,
  QuranTranslationMeta,
  RecitationHighlightLevel,
  SupportedLanguage,
} from '../../types';
import {
  QURAN_LANGUAGE_OPTIONS,
  VERIFIED_ARABIC_RECITERS,
  getLanguageOption,
  getShortTranslatorName,
  listTtsVoicesForLanguage,
  waitForTtsVoices,
} from '../../services/providers/quran-audio-adapter';
import { AudioReaderStrings } from '../../localization/audio-strings';
import { ExtraTranslations } from '../../localization/extra-strings';
import { audioPlayer } from '../../services/audio/audio-player';

interface ReaderSettingsSheetProps {
  open: boolean;
  onClose: () => void;
  initialSection?: 'all' | 'text' | 'audio';
  language: SupportedLanguage;
  aStr: AudioReaderStrings;
  ex: ExtraTranslations;
  contentPrefs: ContentLanguagePreferences;
  updateContentPrefs: (p: Partial<ContentLanguagePreferences>) => void;
  onResetPrefs: () => void;
  translations: QuranTranslationMeta[];
  activeTextLangCode: SupportedLanguage;
  onSelectLanguage: (code: SupportedLanguage) => void;
  activeTranslationMeta: QuranTranslationMeta;
  maxAyah: number;
  onJumpToAyah: (aya: number) => void;
  onGoLastRead?: () => void;
  onReturnToPlaying?: () => void;
  canReturnToPlaying: boolean;
  onNotify: (text: string, tone?: 'info' | 'success' | 'warning') => void;
}

export const ReaderSettingsSheet: React.FC<ReaderSettingsSheetProps> = ({
  open,
  onClose,
  language,
  aStr,
  ex,
  contentPrefs,
  updateContentPrefs,
  onResetPrefs,
  translations,
  activeTextLangCode,
  onSelectLanguage,
  activeTranslationMeta,
  maxAyah,
  onJumpToAyah,
  onGoLastRead,
  onReturnToPlaying,
  canReturnToPlaying,
  onNotify,
}) => {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [jumpVal, setJumpVal] = useState('');
  const [testingVoice, setTestingVoice] = useState(false);

  useEffect(() => {
    if (!open) return;
    let alive = true;
    waitForTtsVoices(1200).then(() => {
      if (!alive) return;
      setVoices(listTtsVoicesForLanguage(activeTextLangCode));
    });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      alive = false;
      document.removeEventListener('keydown', onKey);
    };
  }, [open, activeTextLangCode, onClose]);

  if (!open) return null;

  const sameLangEditions = translations.filter((t) => t.languageCode === activeTextLangCode);
  const activeMode: AudioPlaybackMode = contentPrefs.playbackMode || 'arabic';
  const activeReciter = contentPrefs.selectedReciter || VERIFIED_ARABIC_RECITERS[0].id;
  const activeHighlight: RecitationHighlightLevel = contentPrefs.highlightLevel || 'letter';
  const activeIntensity: GlowIntensity = contentPrefs.glowIntensity || 'subtle';
  const activeColor: HighlightColorPreset = contentPrefs.highlightColor || 'gold';
  const transScale = contentPrefs.translationFontScale ?? 1.0;
  const lineH = contentPrefs.arabicLineHeight ?? 2.25;
  const repeatMode: AudioRepeatMode = contentPrefs.repeatMode || 'off';

  const getEditionLabel = (ed: QuranTranslationMeta) => {
    if (ed.key === 'bengali_rwwad' && language === 'bn') return aStr.translatorRowwadName;
    if (ed.key === 'bengali_zakaria' && language === 'bn') return aStr.translatorZakariaName;
    if (ed.key === 'bengali_rwwad') return aStr.translatorRowwadName;
    if (ed.key === 'bengali_zakaria') return aStr.translatorZakariaName;
    return ed.title || getShortTranslatorName(ed.title, ed.key);
  };

  const handleTestVoice = async () => {
    setTestingVoice(true);
    const sample = activeTextLangCode === 'bn'
      ? 'পরম করুণাময় অতি দয়ালু আল্লাহর নামে।'
      : activeTextLangCode === 'hi'
      ? 'अल्लाह के नाम से जो अत्यन्त दयालु है।'
      : activeTextLangCode === 'ur'
      ? 'اللہ کے نام سے جو نہایت مہربان ہے۔'
      : aStr.voiceTestSample;
    const res = await audioPlayer.testVoice(
      activeTextLangCode,
      sample,
      contentPrefs.selectedTtsVoiceUri
    );
    setTestingVoice(false);
    if (res === 'voice_missing') onNotify(aStr.voiceUnavailableMsg, 'warning');
    else if (res === 'unsupported') onNotify(aStr.ttsUnsupportedMsg, 'warning');
    else if (res === 'failed') onNotify(ex.audioFailedRetry, 'warning');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={aStr.readerSettingsTitle}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-xs animate-backdrop-in"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[86dvh] bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden animate-sheet-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            {aStr.readerSettingsTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={aStr.close}
            className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-4 space-y-5 text-xs pb-safe">
          {/* READING VIEW */}
          <section className="space-y-2">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              {aStr.groupReadingView}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {(
                [
                  { id: 'both', label: aStr.viewBothShort },
                  { id: 'arabic', label: aStr.viewArabicShort },
                  { id: 'translation', label: aStr.viewTranslationShort },
                  { id: 'compare', label: aStr.viewCompareShort },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => updateContentPrefs({ quranViewMode: m.id })}
                  className={`min-h-[40px] px-2.5 py-2 rounded-xl border font-semibold cursor-pointer transition-colors ${
                    contentPrefs.quranViewMode === m.id
                      ? 'bg-emerald-700 border-emerald-700 text-white'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </section>

          {/* TEXT */}
          <section className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              {aStr.groupText}
            </h3>
            <label className="flex flex-col gap-1">
              <div className="flex justify-between text-slate-700 dark:text-slate-300 font-medium">
                <span>{aStr.arabicSizeLabel}</span>
                <span className="font-mono">{Math.round(contentPrefs.arabicFontScale * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.85}
                max={1.6}
                step={0.05}
                value={contentPrefs.arabicFontScale}
                onChange={(e) => updateContentPrefs({ arabicFontScale: Number(e.target.value) })}
                className="accent-emerald-700"
              />
            </label>
            <label className="flex flex-col gap-1">
              <div className="flex justify-between text-slate-700 dark:text-slate-300 font-medium">
                <span>{aStr.translationSizeLabel}</span>
                <span className="font-mono">{Math.round(transScale * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.85}
                max={1.5}
                step={0.05}
                value={transScale}
                onChange={(e) => updateContentPrefs({ translationFontScale: Number(e.target.value) })}
                className="accent-emerald-700"
              />
            </label>
            <label className="flex flex-col gap-1">
              <div className="flex justify-between text-slate-700 dark:text-slate-300 font-medium">
                <span>{aStr.lineSpacingLabel}</span>
                <span className="font-mono">{lineH.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={1.9}
                max={2.8}
                step={0.05}
                value={lineH}
                onChange={(e) => updateContentPrefs({ arabicLineHeight: Number(e.target.value) })}
                className="accent-emerald-700"
              />
            </label>
            <div className="flex items-center justify-between pt-1">
              <label className="inline-flex items-center gap-2 text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={contentPrefs.showFootnotes}
                  onChange={(e) => updateContentPrefs({ showFootnotes: e.target.checked })}
                  className="accent-emerald-700"
                />
                <span>{ex.showFootnotes}</span>
              </label>
              <button
                type="button"
                onClick={onResetPrefs}
                className="inline-flex items-center gap-1 text-slate-500 hover:text-emerald-700 dark:hover:text-emerald-400 font-medium cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{aStr.resetReadingPrefs}</span>
              </button>
            </div>
          </section>

          {/* TRANSLATION */}
          <section className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              {aStr.groupTranslation}
            </h3>
            <label className="flex flex-col gap-1">
              <span className="text-slate-600 dark:text-slate-400 font-medium">
                {aStr.translationAudioLangLabel}
              </span>
              <select
                value={activeTextLangCode}
                onChange={(e) => onSelectLanguage(e.target.value as SupportedLanguage)}
                className="min-h-[40px] px-3 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              >
                {QURAN_LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.nativeName}
                  </option>
                ))}
              </select>
            </label>

            {sameLangEditions.length > 0 && (
              <div className="space-y-1.5">
                <span className="text-slate-600 dark:text-slate-400 font-medium block">
                  {aStr.translatorSelectTitle}
                </span>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {aStr.translatorSelectHint}
                </p>
                <div className="space-y-1.5">
                  {sameLangEditions.map((ed) => {
                    const selected = ed.key === activeTranslationMeta.key;
                    return (
                      <button
                        key={ed.key}
                        type="button"
                        onClick={() => updateContentPrefs({ quranTranslationKey: ed.key })}
                        className={`w-full text-start px-3 py-2.5 rounded-xl border cursor-pointer transition-colors ${
                          selected
                            ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-semibold'
                            : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        <div>{getEditionLabel(ed)}</div>
                        <div className="text-[10px] font-normal text-slate-500 dark:text-slate-400">
                          {ed.title} · v{ed.version}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {contentPrefs.quranViewMode === 'compare' && (
              <label className="flex flex-col gap-1">
                <span className="text-slate-600 dark:text-slate-400 font-medium">
                  {ex.secondaryTranslation}
                </span>
                <select
                  value={contentPrefs.quranSecondaryTranslationKey || 'english_rwwad'}
                  onChange={(e) =>
                    updateContentPrefs({ quranSecondaryTranslationKey: e.target.value })
                  }
                  className="min-h-[40px] px-3 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                >
                  {translations.map((tr) => (
                    <option key={tr.key} value={tr.key}>
                      {getLanguageOption(tr.languageCode).nativeName} · {getShortTranslatorName(tr.title, tr.key)}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </section>

          {/* AUDIO */}
          <section className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              {aStr.groupAudio}
            </h3>

            <label className="flex flex-col gap-1">
              <span className="text-slate-600 dark:text-slate-400 font-medium">
                {aStr.reciterLabel}
              </span>
              <select
                value={activeReciter}
                onChange={(e) => updateContentPrefs({ selectedReciter: e.target.value })}
                className="min-h-[40px] px-3 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              >
                {VERIFIED_ARABIC_RECITERS.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} {r.syncSupported ? '· Sync' : ''}
                  </option>
                ))}
              </select>
            </label>

            <div className="space-y-1.5">
              <span className="text-slate-600 dark:text-slate-400 font-medium block">
                {aStr.audioModeLabel}
              </span>
              {(
                [
                  { id: 'arabic', label: aStr.modeRecitation, desc: aStr.modeRecitationDesc },
                  {
                    id: 'arabic_then_translation',
                    label: aStr.modeRecitationMeaning,
                    desc: aStr.modeRecitationMeaningDesc,
                  },
                  { id: 'tts', label: aStr.modeMeaningOnly, desc: aStr.modeMeaningOnlyDesc },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => updateContentPrefs({ playbackMode: m.id })}
                  className={`w-full text-start px-3 py-2 rounded-xl border cursor-pointer transition-colors ${
                    activeMode === m.id
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-900 dark:text-emerald-200'
                      : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  <div className="font-semibold">{m.label}</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">{m.desc}</div>
                </button>
              ))}
            </div>

            {activeTextLangCode !== 'ar' && (
              <div className="space-y-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    {aStr.voiceSelectLabel}
                  </span>
                  <button
                    type="button"
                    disabled={testingVoice}
                    onClick={handleTestVoice}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-700 text-white font-semibold cursor-pointer disabled:opacity-50"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>{aStr.voiceTestLabel}</span>
                  </button>
                </div>
                {voices.length > 0 ? (
                  <select
                    value={contentPrefs.selectedTtsVoiceUri || ''}
                    onChange={(e) => {
                      const uri = e.target.value || null;
                      audioPlayer.setPreferredTtsVoiceUri(uri);
                      updateContentPrefs({ selectedTtsVoiceUri: uri });
                    }}
                    className="w-full min-h-[38px] px-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
                  >
                    <option value="">{aStr.voiceAutoOption}</option>
                    {voices.map((v) => (
                      <option key={v.voiceURI} value={v.voiceURI}>
                        {v.name} ({v.lang})
                      </option>
                    ))}
                  </select>
                ) : (
                  <p className="text-[11px] text-amber-700 dark:text-amber-400">
                    {aStr.voiceUnavailableMsg}
                  </p>
                )}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  const next = !(contentPrefs.autoNext ?? true);
                  audioPlayer.setAutoNext(next);
                  updateContentPrefs({ autoNext: next });
                }}
                className={`min-h-[38px] px-2.5 rounded-xl border font-semibold cursor-pointer ${
                  (contentPrefs.autoNext ?? true)
                    ? 'bg-emerald-700 border-emerald-700 text-white'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {aStr.autoNextAyah}: {(contentPrefs.autoNext ?? true) ? 'ON' : 'OFF'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = !(contentPrefs.autoNextSurah ?? true);
                  audioPlayer.setAutoNextSurah(next);
                  updateContentPrefs({ autoNextSurah: next });
                }}
                className={`min-h-[38px] px-2.5 rounded-xl border font-semibold cursor-pointer ${
                  (contentPrefs.autoNextSurah ?? true)
                    ? 'bg-emerald-700 border-emerald-700 text-white'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {aStr.autoNextSurah}: {(contentPrefs.autoNextSurah ?? true) ? 'ON' : 'OFF'}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={repeatMode}
                onChange={(e) => {
                  const next = e.target.value as AudioRepeatMode;
                  audioPlayer.setRepeatMode(next);
                  updateContentPrefs({ repeatMode: next });
                }}
                className="min-h-[38px] px-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                aria-label={aStr.repeatLabel}
              >
                <option value="off">{aStr.repeatLabel}: {aStr.repeatOff}</option>
                <option value="ayah">{aStr.repeatLabel}: {aStr.repeatAyah}</option>
                <option value="queue">{aStr.repeatLabel}: {aStr.repeatAll}</option>
              </select>

              <select
                value={contentPrefs.sleepTimerMinutes ?? ''}
                onChange={(e) => {
                  const val = e.target.value ? Number(e.target.value) : null;
                  audioPlayer.setSleepTimer(val);
                  updateContentPrefs({ sleepTimerMinutes: val });
                }}
                className="min-h-[38px] px-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                aria-label={ex.sleepTimerLabel}
              >
                <option value="">{ex.sleepTimerLabel}: {aStr.sleepOff}</option>
                <option value="10">10m</option>
                <option value="20">20m</option>
                <option value="30">30m</option>
                <option value="60">60m</option>
              </select>
            </div>
          </section>

          {/* HIGHLIGHT */}
          <section className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              {aStr.highlightSection}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {(
                [
                  { id: 'letter', label: aStr.highlightLetter },
                  { id: 'word', label: aStr.highlightWord },
                  { id: 'ayah', label: aStr.highlightAyah },
                  { id: 'off', label: aStr.highlightOff },
                ] as const
              ).map((lvl) => (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => updateContentPrefs({ highlightLevel: lvl.id })}
                  className={`min-h-[38px] px-2 rounded-xl border font-semibold cursor-pointer ${
                    activeHighlight === lvl.id
                      ? 'bg-emerald-700 border-emerald-700 text-white'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {lvl.label}
                </button>
              ))}
            </div>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">
              {aStr.highlightFallbackNote}
            </p>
            <div className="grid grid-cols-2 gap-2">
              <label className="flex flex-col gap-1">
                <span className="text-slate-600 dark:text-slate-400">{aStr.glowIntensity}</span>
                <select
                  value={activeIntensity}
                  onChange={(e) =>
                    updateContentPrefs({ glowIntensity: e.target.value as GlowIntensity })
                  }
                  className="min-h-[38px] px-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                >
                  <option value="subtle">{aStr.intensitySubtle}</option>
                  <option value="medium">{aStr.intensityMedium}</option>
                  <option value="vivid">{aStr.intensityVivid}</option>
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-slate-600 dark:text-slate-400">{aStr.highlightColor}</span>
                <select
                  value={activeColor}
                  onChange={(e) =>
                    updateContentPrefs({ highlightColor: e.target.value as HighlightColorPreset })
                  }
                  className="min-h-[38px] px-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                >
                  <option value="gold">{aStr.colorGold}</option>
                  <option value="emerald">{aStr.colorEmerald}</option>
                  <option value="amber">{aStr.colorAmber}</option>
                </select>
              </label>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() =>
                  updateContentPrefs({ followRecitation: !(contentPrefs.followRecitation ?? true) })
                }
                className={`min-h-[38px] px-2.5 rounded-xl border font-semibold cursor-pointer ${
                  (contentPrefs.followRecitation ?? true)
                    ? 'bg-emerald-700 border-emerald-700 text-white'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {aStr.followRecitation}: {(contentPrefs.followRecitation ?? true) ? 'ON' : 'OFF'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = !(contentPrefs.autoScroll ?? true);
                  audioPlayer.setAutoScroll(next);
                  updateContentPrefs({ autoScroll: next });
                }}
                className={`min-h-[38px] px-2.5 rounded-xl border font-semibold cursor-pointer ${
                  (contentPrefs.autoScroll ?? true)
                    ? 'bg-emerald-700 border-emerald-700 text-white'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {aStr.autoScroll}: {(contentPrefs.autoScroll ?? true) ? 'ON' : 'OFF'}
              </button>
            </div>
          </section>

          {/* NAVIGATION */}
          <section className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              {aStr.groupNavigation}
            </h3>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={1}
                max={maxAyah}
                value={jumpVal}
                onChange={(e) => setJumpVal(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    const n = parseInt(jumpVal, 10);
                    if (Number.isInteger(n)) {
                      onJumpToAyah(Math.max(1, Math.min(maxAyah, n)));
                      setJumpVal('');
                      onClose();
                    }
                  }
                }}
                placeholder={`${ex.jumpToAyah} (1–${maxAyah})`}
                className="flex-1 min-h-[40px] px-3 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
              <button
                type="button"
                onClick={() => {
                  const n = parseInt(jumpVal, 10);
                  if (Number.isInteger(n)) {
                    onJumpToAyah(Math.max(1, Math.min(maxAyah, n)));
                    setJumpVal('');
                    onClose();
                  }
                }}
                className="min-h-[40px] px-4 rounded-xl bg-emerald-700 text-white font-semibold cursor-pointer"
              >
                {ex.jump}
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  updateContentPrefs({ focusReadingMode: !contentPrefs.focusReadingMode });
                  onClose();
                }}
                className="min-h-[38px] inline-flex items-center gap-1.5 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold cursor-pointer"
              >
                {contentPrefs.focusReadingMode ? (
                  <Minimize2 className="w-3.5 h-3.5" />
                ) : (
                  <Maximize2 className="w-3.5 h-3.5" />
                )}
                <span>{contentPrefs.focusReadingMode ? ex.exitFocusMode : ex.focusMode}</span>
              </button>

              {onGoLastRead && (
                <button
                  type="button"
                  onClick={() => {
                    onGoLastRead();
                    onClose();
                  }}
                  className="min-h-[38px] px-3 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold cursor-pointer"
                >
                  {aStr.goToLastRead}
                </button>
              )}

              {canReturnToPlaying && onReturnToPlaying && (
                <button
                  type="button"
                  onClick={() => {
                    onReturnToPlaying();
                    onClose();
                  }}
                  className="min-h-[38px] px-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300 font-semibold cursor-pointer"
                >
                  {aStr.returnToPlaying}
                </button>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
