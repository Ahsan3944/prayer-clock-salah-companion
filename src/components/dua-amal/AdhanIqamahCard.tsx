import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Pause, Play, Square, Volume2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  ADHAN_IQAMAH_AUDIO_TRACKS,
  ADHAN_PHRASES,
  ADHAN_UI_STRINGS,
  IQAMAH_PHRASES,
} from '../../data/adhan-iqamah-data';
import { audioPlayer } from '../../services/audio/audio-player';

function fmtSec(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const AdhanIqamahCard: React.FC = () => {
  const { language } = useApp();
  const str = ADHAN_UI_STRINGS[language] || ADHAN_UI_STRINGS.en;

  const [tab, setTab] = useState<'adhan' | 'iqamah'>('adhan');
  const [expanded, setExpanded] = useState<boolean>(true);
  const [activeTrackId, setActiveTrackId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const el = new Audio();
    el.preload = 'none';
    audioRef.current = el;

    const onTime = () => setCurrentTime(el.currentTime || 0);
    const onDur = () => setDuration(Number.isFinite(el.duration) ? el.duration : 0);
    const onPlay = () => {
      setIsPlaying(true);
      setErrorMsg(null);
    };
    const onPause = () => setIsPlaying(false);
    const onEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };
    const onErr = () => {
      setIsPlaying(false);
      setErrorMsg(str.audioError);
    };

    el.addEventListener('timeupdate', onTime);
    el.addEventListener('loadedmetadata', onDur);
    el.addEventListener('play', onPlay);
    el.addEventListener('pause', onPause);
    el.addEventListener('ended', onEnded);
    el.addEventListener('error', onErr);

    return () => {
      el.pause();
      el.removeAttribute('src');
      el.load();
      el.removeEventListener('timeupdate', onTime);
      el.removeEventListener('loadedmetadata', onDur);
      el.removeEventListener('play', onPlay);
      el.removeEventListener('pause', onPause);
      el.removeEventListener('ended', onEnded);
      el.removeEventListener('error', onErr);
    };
  }, [str.audioError]);

  const handlePlayTrack = (trackId: string, url: string) => {
    const el = audioRef.current;
    if (!el) return;
    setErrorMsg(null);

    if (activeTrackId === trackId) {
      if (isPlaying) {
        el.pause();
      } else {
        audioPlayer.pause();
        void el.play().catch(() => setErrorMsg(str.audioError));
      }
      return;
    }

    audioPlayer.pause();
    setActiveTrackId(trackId);
    setCurrentTime(0);
    setDuration(0);
    el.src = url;
    el.load();
    void el.play().catch(() => setErrorMsg(str.audioError));
  };

  const handleStop = () => {
    const el = audioRef.current;
    if (!el) return;
    el.pause();
    el.currentTime = 0;
    setIsPlaying(false);
    setCurrentTime(0);
    setActiveTrackId(null);
  };

  const visibleTracks = ADHAN_IQAMAH_AUDIO_TRACKS.filter((t) =>
    tab === 'adhan' ? t.type === 'adhan' || t.type === 'fajr_adhan' : t.type === 'iqamah'
  );
  const phrases = tab === 'adhan' ? ADHAN_PHRASES : IQAMAH_PHRASES;
  const activeTrack = ADHAN_IQAMAH_AUDIO_TRACKS.find((t) => t.id === activeTrackId);

  return (
    <section className="rounded-2xl bg-white dark:bg-slate-900 border border-emerald-200/80 dark:border-emerald-900/60 overflow-hidden shadow-xs">
      {/* Header */}
      <div className="p-3.5 sm:p-4 bg-gradient-to-r from-emerald-900 to-teal-900 text-white space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 text-emerald-200 text-[11px] font-semibold">
              <Volume2 className="w-3.5 h-3.5" />
              <span>{str.sourceLabel}</span>
            </div>
            <h2 className="text-sm sm:text-base font-bold leading-snug mt-0.5">{str.heading}</h2>
            <p className="text-[11px] text-emerald-100/85 mt-0.5 leading-snug">{str.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-label={expanded ? str.hideLines : str.showLines}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white shrink-0 cursor-pointer"
          >
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>

        {/* Adhan | Iqamah Tabs */}
        <div className="grid grid-cols-2 gap-1 p-0.5 rounded-xl bg-black/20">
          <button
            type="button"
            onClick={() => setTab('adhan')}
            className={`min-h-[34px] px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              tab === 'adhan'
                ? 'bg-white text-emerald-950 shadow-xs'
                : 'text-emerald-100 hover:bg-white/10'
            }`}
          >
            {str.tabAdhan}
          </button>
          <button
            type="button"
            onClick={() => setTab('iqamah')}
            className={`min-h-[34px] px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              tab === 'iqamah'
                ? 'bg-white text-emerald-950 shadow-xs'
                : 'text-emerald-100 hover:bg-white/10'
            }`}
          >
            {str.tabIqamah}
          </button>
        </div>
      </div>

      {/* Audio Track Selector Buttons */}
      <div className="p-3 sm:p-4 space-y-2.5 border-b border-slate-100 dark:border-slate-800">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {visibleTracks.map((tr) => {
            const isThisActive = activeTrackId === tr.id;
            const isThisPlaying = isThisActive && isPlaying;
            return (
              <button
                key={tr.id}
                type="button"
                onClick={() => handlePlayTrack(tr.id, tr.url)}
                className={`p-2.5 rounded-xl border flex items-center justify-between gap-2.5 text-start transition-colors cursor-pointer ${
                  isThisActive
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500/70'
                    : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800 hover:border-emerald-500/50'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                      isThisPlaying
                        ? 'bg-emerald-700 text-white'
                        : 'bg-emerald-800 text-white'
                    }`}
                  >
                    {isThisPlaying ? (
                      <Pause className="w-3.5 h-3.5" />
                    ) : (
                      <Play className="w-3.5 h-3.5 fill-current ms-0.5" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {tr.label[language] || tr.label.en}
                    </div>
                    <div className="text-[10.5px] text-slate-500 dark:text-slate-400 truncate">
                      {tr.reciter[language] || tr.reciter.en} · {tr.durationLabel}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Progress Scrubber */}
        {activeTrack && (
          <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200/70 dark:border-emerald-900/50 text-[11px]">
            <span className="font-mono tabular-nums text-emerald-900 dark:text-emerald-200 shrink-0">
              {fmtSec(currentTime)}
            </span>
            <input
              type="range"
              min={0}
              max={duration > 0 ? duration : 100}
              value={Math.min(currentTime, duration > 0 ? duration : 100)}
              onChange={(e) => {
                const el = audioRef.current;
                if (!el || duration <= 0) return;
                el.currentTime = Number(e.target.value);
              }}
              aria-label={str.heading}
              className="flex-1 accent-emerald-700 cursor-pointer h-1.5"
            />
            <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
              {duration > 0 ? fmtSec(duration) : activeTrack.durationLabel}
            </span>
            <button
              type="button"
              onClick={handleStop}
              aria-label={str.stopBtn}
              title={str.stopBtn}
              className="p-1 rounded-md text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              <Square className="w-3 h-3 fill-current" />
            </button>
          </div>
        )}

        {errorMsg && (
          <p className="text-[11px] text-amber-700 dark:text-amber-400 px-1">{errorMsg}</p>
        )}
      </div>

      {/* Collapsible Line-by-Line Guide */}
      {expanded && (
        <div className="p-3 sm:p-4 space-y-2.5">
          <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
            {tab === 'adhan' ? str.adhanTip : str.iqamahNote}
          </p>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 rounded-xl border border-slate-200/80 dark:border-slate-800 overflow-hidden">
            {phrases.map((p) => (
              <div
                key={p.id}
                className={`p-3 space-y-1 ${
                  p.fajrOnly ? 'bg-amber-50/50 dark:bg-amber-950/20' : 'bg-white dark:bg-slate-900'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p
                    dir="rtl"
                    lang="ar"
                    className="flex-1 text-lg font-amiri text-slate-900 dark:text-slate-100 leading-relaxed text-end"
                  >
                    {p.arabic}
                  </p>
                  <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-900/60 shrink-0 whitespace-nowrap">
                    {p.repeatLabel[language] || p.repeatLabel.en}
                  </span>
                </div>
                {language !== 'ar' && (
                  <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-400">
                    {p.pronunciation[language] || p.pronunciation.en}
                  </p>
                )}
                <p className="text-[11.5px] text-slate-600 dark:text-slate-300 leading-snug">
                  {p.meaning[language] || p.meaning.en}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
