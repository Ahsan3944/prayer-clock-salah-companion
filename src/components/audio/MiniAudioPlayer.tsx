import React, { useEffect, useRef, useState } from 'react';
import {
  Loader2,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { audioPlayer, AudioPlayerSnapshot } from '../../services/audio/audio-player';
import { VERIFIED_ARABIC_RECITERS } from '../../services/providers/quran-audio-adapter';
import { useApp } from '../../context/AppContext';
import { getAudioStrings } from '../../localization/audio-strings';
import { AudioPlaybackMode, AudioRepeatMode } from '../../types';
import {
  formatAudioTrackSubtitle,
  formatAudioTrackTitle,
} from '../../services/content/display-labels';

function formatSecs(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '0:00';
  const total = Math.floor(sec);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const MiniAudioPlayer: React.FC = () => {
  const { language, ex, contentPrefs, updateContentPrefs, accessibilityPrefs } = useApp();
  const useLocalDigits = accessibilityPrefs.localizedNumerals;
  const aStr = getAudioStrings(language);
  const [snap, setSnap] = useState<AudioPlayerSnapshot | null>(null);
  const [expanded, setExpanded] = useState(false);
  const playerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return audioPlayer.subscribe(setSnap);
  }, []);

  // Expose exact measured player height as --player-offset so content padding never overlaps
  useEffect(() => {
    const root = document.documentElement;
    if (!snap || !snap.track) {
      root.style.setProperty('--player-offset', '0px');
      return;
    }

    const updateHeight = () => {
      const h = playerRef.current?.getBoundingClientRect().height || 0;
      root.style.setProperty('--player-offset', `${Math.ceil(h + 8)}px`);
    };

    updateHeight();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateHeight) : null;
    if (playerRef.current && ro) ro.observe(playerRef.current);
    window.addEventListener('resize', updateHeight, { passive: true });
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', updateHeight);
      root.style.setProperty('--player-offset', '0px');
    };
  }, [snap?.track?.id, expanded, snap?.error]);

  if (!snap || !snap.track) return null;

  const progress =
    snap.duration > 0 ? Math.min(100, (snap.currentTime / snap.duration) * 100) : 0;

  const activePlaybackMode: AudioPlaybackMode = contentPrefs.playbackMode || 'arabic';
  const activeReciterId = contentPrefs.selectedReciter || VERIFIED_ARABIC_RECITERS[0].id;
  const repeatLabel =
    snap.repeatMode === 'ayah'
      ? aStr.repeatAyah
      : snap.repeatMode === 'queue'
      ? aStr.repeatAll
      : aStr.repeatOff;

  // Keep Next usable across Surahs (e.g. Al-Fatihah 1:7 -> Al-Baqarah 2:1)
  const canGoNext =
    snap.queueIndex < snap.queue.length - 1 ||
    (Boolean(snap.track.sura) && (snap.track.sura || 0) < 114 && !snap.track.hadithId);

  const canGoPrev =
    snap.queueIndex > 0 ||
    (Boolean(snap.track.sura) && (snap.track.sura || 0) > 1 && !snap.track.hadithId);

  const sourceBadge =
    snap.track.kind === 'tts_reading'
      ? aStr.deviceVoiceBadge
      : snap.track.isRecordedTranslation
      ? aStr.recordedTranslationBadge
      : formatAudioTrackSubtitle(snap.track, language);

  return (
    <div
      role="region"
      aria-label={ex.audioPlayerTitle}
      className="fixed bottom-[calc(4rem+env(safe-area-inset-bottom,0px))] md:bottom-3 inset-x-0 z-40 px-2 sm:px-4 pointer-events-none"
    >
      <div
        ref={playerRef}
        className="pointer-events-auto max-w-2xl mx-auto rounded-2xl bg-slate-900/97 dark:bg-slate-900/97 backdrop-blur-md text-white border border-slate-700/90 shadow-2xl overflow-hidden"
      >
        {/* Expandable Advanced Audio Drawer */}
        {expanded && (
          <div className="p-3 border-b border-slate-700/80 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px] bg-slate-950/40">
            <label className="flex flex-col gap-1">
              <span className="text-slate-400">{aStr.reciterLabel}</span>
              <select
                value={activeReciterId}
                onChange={(e) => updateContentPrefs({ selectedReciter: e.target.value })}
                className="min-h-[38px] bg-slate-800 border border-slate-600 rounded-lg px-2 py-1.5 text-white text-xs"
              >
                {VERIFIED_ARABIC_RECITERS.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} {r.syncSupported ? '· Sync' : ''}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-slate-400">{aStr.audioModeLabel}</span>
              <select
                value={activePlaybackMode}
                onChange={(e) =>
                  updateContentPrefs({ playbackMode: e.target.value as AudioPlaybackMode })
                }
                className="min-h-[38px] bg-slate-800 border border-slate-600 rounded-lg px-2 py-1.5 text-white text-xs"
              >
                <option value="arabic">{aStr.modeRecitation}</option>
                <option value="arabic_then_translation">{aStr.modeRecitationMeaning}</option>
                <option value="tts">{aStr.modeMeaningOnly}</option>
              </select>
            </label>

            <div className="flex flex-wrap items-center gap-1.5 sm:col-span-2">
              <button
                type="button"
                onClick={() => {
                  const next = !snap.autoNextSurah;
                  audioPlayer.setAutoNextSurah(next);
                  updateContentPrefs({ autoNextSurah: next });
                }}
                className={`min-h-[34px] px-2.5 py-1 rounded-lg font-semibold cursor-pointer ${
                  snap.autoNextSurah ? 'bg-emerald-700 text-white' : 'bg-white/10 text-slate-300'
                }`}
              >
                {aStr.autoNextSurah}: {snap.autoNextSurah ? 'ON' : 'OFF'}
              </button>

              <button
                type="button"
                onClick={() => {
                  const next = !snap.autoScroll;
                  audioPlayer.setAutoScroll(next);
                  updateContentPrefs({ autoScroll: next });
                }}
                className={`min-h-[34px] px-2.5 py-1 rounded-lg font-semibold cursor-pointer ${
                  snap.autoScroll ? 'bg-emerald-700 text-white' : 'bg-white/10 text-slate-300'
                }`}
              >
                {aStr.autoScroll}: {snap.autoScroll ? 'ON' : 'OFF'}
              </button>

              <button
                type="button"
                onClick={() => {
                  const order: AudioRepeatMode[] = ['off', 'ayah', 'queue'];
                  const next = order[(order.indexOf(snap.repeatMode) + 1) % order.length];
                  audioPlayer.setRepeatMode(next);
                  updateContentPrefs({ repeatMode: next });
                }}
                className={`min-h-[34px] px-2.5 py-1 rounded-lg font-semibold cursor-pointer inline-flex items-center gap-1 ${
                  snap.repeatMode !== 'off' ? 'bg-emerald-700 text-white' : 'bg-white/10 text-slate-300'
                }`}
              >
                <Repeat className="w-3 h-3" />
                <span>{repeatLabel}</span>
              </button>

              <select
                value={snap.playbackRate}
                onChange={(e) => audioPlayer.setPlaybackRate(Number(e.target.value))}
                aria-label={ex.speedLabel}
                className="min-h-[34px] bg-white/10 text-[11px] rounded-lg px-2 py-1 text-white"
              >
                {[0.75, 0.85, 1, 1.15, 1.25, 1.5].map((r) => (
                  <option key={r} value={r} className="text-slate-900">
                    {r}×
                  </option>
                ))}
              </select>

              <select
                value={snap.sleepTimerMinutes ?? ''}
                onChange={(e) => {
                  const val = e.target.value ? Number(e.target.value) : null;
                  audioPlayer.setSleepTimer(val);
                  updateContentPrefs({ sleepTimerMinutes: val });
                }}
                aria-label={ex.sleepTimerLabel}
                className="min-h-[34px] bg-white/10 text-[11px] rounded-lg px-2 py-1 text-white"
              >
                <option value="" className="text-slate-900">
                  {ex.sleepTimerLabel}: {aStr.sleepOff}
                </option>
                <option value="10" className="text-slate-900">10m</option>
                <option value="20" className="text-slate-900">20m</option>
                <option value="30" className="text-slate-900">30m</option>
              </select>
            </div>

            {snap.track.kind !== 'tts_reading' && (
              <div className="sm:col-span-2 flex items-center gap-2 text-[10px] font-mono text-slate-300">
                <span>{formatSecs(snap.currentTime)}</span>
                <div
                  className="flex-1 h-1.5 bg-white/15 rounded-full overflow-hidden cursor-pointer"
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                    audioPlayer.seek(ratio * snap.duration);
                  }}
                >
                  <div className="h-full bg-emerald-400" style={{ width: `${progress}%` }} />
                </div>
                <span>{formatSecs(snap.duration)}</span>
              </div>
            )}
          </div>
        )}

        {/* Compact Primary Mobile Bar (~58px) */}
        <div className="px-2.5 py-1.5 flex items-center justify-between gap-1.5 min-h-[56px]">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="min-w-0 flex-1 text-start py-1 px-1 rounded-lg hover:bg-white/5 cursor-pointer"
            aria-expanded={expanded}
            aria-label={aStr.audioModeLabel}
          >
            <div className="text-xs font-bold truncate leading-tight">
              {formatAudioTrackTitle(snap.track, language, useLocalDigits)}
              {snap.track.totalAyahs && snap.track.aya ? (
                <span className="font-normal text-slate-400 ms-1 font-mono text-[10px]">
                  {snap.track.aya}/{snap.track.totalAyahs}
                </span>
              ) : null}
            </div>
            <div className="text-[10px] text-emerald-300/90 truncate leading-tight mt-0.5">
              {snap.isAdvancingSurah || snap.isLoading || snap.isBuffering
                ? aStr.loadingAudio
                : sourceBadge}
            </div>
          </button>

          <div className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              onClick={() => audioPlayer.prev()}
              disabled={!canGoPrev}
              className="min-h-[40px] min-w-[36px] inline-flex items-center justify-center rounded-lg hover:bg-white/10 disabled:opacity-30 cursor-pointer"
              aria-label={ex.previous}
            >
              <SkipBack className="w-4 h-4 rtl:rotate-180" />
            </button>

            <button
              type="button"
              onClick={() => audioPlayer.togglePlayPause()}
              className="min-h-[42px] min-w-[42px] inline-flex items-center justify-center rounded-full bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
              aria-label={snap.isPlaying ? aStr.pauseBtn : aStr.resumeBtn}
            >
              {snap.isLoading || snap.isBuffering ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : snap.isPlaying ? (
                <Pause className="w-4 h-4" />
              ) : (
                <Play className="w-4 h-4 ms-0.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => audioPlayer.next()}
              disabled={!canGoNext}
              className="min-h-[40px] min-w-[36px] inline-flex items-center justify-center rounded-lg hover:bg-white/10 disabled:opacity-30 cursor-pointer"
              aria-label={ex.next}
            >
              <SkipForward className="w-4 h-4 rtl:rotate-180" />
            </button>

            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className={`hidden sm:inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg cursor-pointer ${
                expanded ? 'bg-emerald-700 text-white' : 'hover:bg-white/10 text-slate-300'
              }`}
              aria-label={aStr.audioModeLabel}
              aria-expanded={expanded}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => audioPlayer.close()}
              className="min-h-[40px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-white cursor-pointer"
              aria-label={ex.stop}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Actionable error bar (autoplay blocked / missing voice / network failure) */}
        {snap.error && (
          <div className="px-3 py-1.5 bg-amber-950/80 border-t border-amber-700/60 flex items-center justify-between gap-2 text-[11px] text-amber-200">
            <span className="truncate">
              {snap.error === 'AUTOPLAY_BLOCKED'
                ? aStr.autoplayBlockedMsg
                : snap.error === 'TTS_VOICE_MISSING'
                ? aStr.voiceUnavailableMsg
                : snap.error === 'TTS_UNSUPPORTED'
                ? aStr.ttsUnsupportedMsg
                : ex.audioFailedRetry}
            </span>
            <button
              type="button"
              onClick={() =>
                snap.error === 'AUTOPLAY_BLOCKED'
                  ? audioPlayer.resume()
                  : audioPlayer.retryCurrent()
              }
              className="shrink-0 inline-flex items-center gap-1 font-bold underline cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{snap.error === 'AUTOPLAY_BLOCKED' ? aStr.tapToResume : ex.retry}</span>
            </button>
          </div>
        )}

        {/* Thin Progress Bar Underneath */}
        {snap.track.kind !== 'tts_reading' && (
          <div
            className="h-[3px] w-full bg-white/10 cursor-pointer"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
              audioPlayer.seek(ratio * snap.duration);
            }}
          >
            <div
              className="h-full bg-emerald-400 transition-[width] duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
      </div>
    </div>
  );
};
