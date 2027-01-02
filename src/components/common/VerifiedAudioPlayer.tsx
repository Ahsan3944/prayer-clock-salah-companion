import React, { useEffect, useRef, useState } from 'react';
import { ExternalLink, Info, Pause, Play, Repeat, Square, Volume2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { VerifiedAudioSource } from '../../data/education-types-phase2';
import { audioPlayer } from '../../services/audio/audio-player';
import { SupportedLanguage } from '../../types';

const PLAYER_COPY: Record<
  SupportedLanguage,
  {
    chapterBadge: string;
    exactBadge: string;
    transcodedNote: string;
    authorLabel: string;
    sourceLabel: string;
    licenseLabel: string;
    errorText: string;
    repeatAria: string;
    stopAria: string;
    playAria: string;
    pauseAria: string;
    realHumanLabel: string;
  }
> = {
  en: {
    chapterBadge: 'Full chapter MP3 (may contain multiple duas)',
    exactBadge: 'Real human Arabic audio',
    transcodedNote: 'MP3 transcode (original .ogg fallback included)',
    authorLabel: 'Reciter / Author',
    sourceLabel: 'Source',
    licenseLabel: 'License',
    errorText: 'Could not stream audio right now. Check connection or open the source page.',
    repeatAria: 'Toggle repeat',
    stopAria: 'Stop',
    playAria: 'Play',
    pauseAria: 'Pause',
    realHumanLabel: 'Verified Human Audio',
  },
  bn: {
    chapterBadge: 'সম্পূর্ণ অধ্যায় MP3 (একাধিক দুআ থাকতে পারে)',
    exactBadge: 'আসল মানব কণ্ঠে আরবি অডিও',
    transcodedNote: 'MP3 ট্রান্সকোড (মূল .ogg ফলব্যাক যুক্ত)',
    authorLabel: 'পাঠক / লেখক',
    sourceLabel: 'উৎস',
    licenseLabel: 'লাইসেন্স',
    errorText: 'এই মুহূর্তে অডিও চালানো যায়নি। ইন্টারনেট সংযোগ পরীক্ষা করুন বা উৎস পেজ খুলুন।',
    repeatAria: 'পুনরাবৃত্তি চালু/বন্ধ',
    stopAria: 'বন্ধ',
    playAria: 'চালান',
    pauseAria: 'বিরতি',
    realHumanLabel: 'মানব কণ্ঠের অডিও',
  },
  hi: {
    chapterBadge: 'पूरा अध्याय MP3 (कई दुआएँ हो सकती हैं)',
    exactBadge: 'असली मानवीय अरबी ऑडियो',
    transcodedNote: 'MP3 ट्रांसकोड (मूल .ogg फ़ॉलबैक सहित)',
    authorLabel: 'पाठक / लेखक',
    sourceLabel: 'स्रोत',
    licenseLabel: 'लाइसेंस',
    errorText: 'अभी ऑडियो नहीं चल सका। कनेक्शन जाँचें या स्रोत पृष्ठ खोलें।',
    repeatAria: 'दोहराना चालू/बंद',
    stopAria: 'रोकें',
    playAria: 'चलाएँ',
    pauseAria: 'रोकें',
    realHumanLabel: 'सत्यापित मानवीय ऑडियो',
  },
  ur: {
    chapterBadge: 'مکمل باب MP3 (متعدد دعائیں ہو سکتی ہیں)',
    exactBadge: 'اصل انسانی عربی آڈیو',
    transcodedNote: 'MP3 ٹرانسکوڈ (اصل .ogg فال بیک شامل)',
    authorLabel: 'قاری / مصنف',
    sourceLabel: 'ماخذ',
    licenseLabel: 'لائسنس',
    errorText: 'اس وقت آڈیو نہیں چل سکا۔ کنکشن چیک کریں یا اصل صفحہ کھولیں۔',
    repeatAria: 'دہرانا آن/آف',
    stopAria: 'بند',
    playAria: 'چلائیں',
    pauseAria: 'روکیں',
    realHumanLabel: 'انسانی آواز میں آڈیو',
  },
  ar: {
    chapterBadge: 'تسجيل فصل كامل MP3 (قد يشمل أكثر من دعاء)',
    exactBadge: 'تسجيل بشري عربي حقيقي',
    transcodedNote: 'تحويل MP3 رسمي (مع بديل .ogg الأصلي)',
    authorLabel: 'القارئ / المؤلف',
    sourceLabel: 'المصدر',
    licenseLabel: 'الترخيص',
    errorText: 'تعذر تشغيل الصوت حالياً. تحقق من الاتصال أو افتح صفحة المصدر.',
    repeatAria: 'تكرار',
    stopAria: 'إيقاف',
    playAria: 'تشغيل',
    pauseAria: 'إيقاف مؤقت',
    realHumanLabel: 'صوت بشري موثق',
  },
};

function fmtSec(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

interface VerifiedAudioPlayerProps {
  sources: VerifiedAudioSource[];
  compact?: boolean;
}

export const VerifiedAudioPlayer: React.FC<VerifiedAudioPlayerProps> = ({ sources, compact = false }) => {
  const { language } = useApp();
  const copy = PLAYER_COPY[language] || PLAYER_COPY.en;

  const [activeId, setActiveId] = useState<string>(sources[0]?.id || '');
  const [isPlaying, setIsPlaying] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [triedFallback, setTriedFallback] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const active = sources.find((s) => s.id === activeId) || sources[0];

  useEffect(() => {
    setActiveId(sources[0]?.id || '');
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setTriedFallback(false);
    setErrorMsg(null);
  }, [sources]);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.loop = repeat;
  }, [repeat]);

  if (!active || sources.length === 0) return null;

  const handleTogglePlay = () => {
    const el = audioRef.current;
    if (!el) return;
    setErrorMsg(null);
    if (isPlaying) {
      el.pause();
      return;
    }
    audioPlayer.pause();
    void el.play().catch(() => {
      if (!triedFallback && active.fallbackUrl) {
        setTriedFallback(true);
        el.src = active.fallbackUrl;
        el.load();
        void el.play().catch(() => setErrorMsg(copy.errorText));
      } else {
        setErrorMsg(copy.errorText);
      }
    });
  };

  const handleStop = () => {
    const el = audioRef.current;
    if (!el) return;
    el.pause();
    el.currentTime = 0;
    setIsPlaying(false);
    setCurrentTime(0);
  };

  const handleSwitchSource = (nextId: string) => {
    const el = audioRef.current;
    if (el) {
      el.pause();
      el.currentTime = 0;
    }
    setActiveId(nextId);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setTriedFallback(false);
    setErrorMsg(null);
  };

  const handleMediaError = () => {
    const el = audioRef.current;
    if (el && !triedFallback && active.fallbackUrl) {
      setTriedFallback(true);
      el.src = active.fallbackUrl;
      el.load();
      return;
    }
    setIsPlaying(false);
    setErrorMsg(copy.errorText);
  };

  return (
    <div
      className={`rounded-2xl border border-emerald-200/80 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/25 ${
        compact ? 'p-3 space-y-2.5' : 'p-4 space-y-3'
      }`}
    >
      <audio
        ref={audioRef}
        preload="none"
        src={triedFallback && active.fallbackUrl ? active.fallbackUrl : active.url}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
        onLoadedMetadata={(e) =>
          setDuration(Number.isFinite(e.currentTarget.duration) ? e.currentTarget.duration : 0)
        }
        onPlay={() => {
          setIsPlaying(true);
          setErrorMsg(null);
        }}
        onPause={() => setIsPlaying(false)}
        onEnded={() => {
          if (!repeat) {
            setIsPlaying(false);
            setCurrentTime(0);
          }
        }}
        onError={handleMediaError}
      />

      {/* Header & scope honesty badge */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-900 dark:text-emerald-200">
          <Volume2 className="w-4 h-4 shrink-0" />
          <span>{active.title[language] || active.title.en}</span>
        </div>
        <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded-md bg-white/80 dark:bg-slate-900/70 border border-emerald-200/70 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300">
          {active.scope === 'chapter_recording' ? copy.chapterBadge : copy.exactBadge}
        </span>
      </div>

      {/* Multi-recording selector when multiple verified reciters exist */}
      {sources.length > 1 && (
        <div className="flex flex-wrap gap-1.5">
          {sources.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => handleSwitchSource(s.id)}
              className={`min-h-[32px] px-2.5 rounded-lg text-[11px] font-semibold border cursor-pointer transition-colors ${
                s.id === active.id
                  ? 'bg-emerald-800 text-white border-emerald-700'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
              }`}
            >
              {s.author}
            </button>
          ))}
        </div>
      )}

      {/* Playback controls */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleTogglePlay}
          aria-label={isPlaying ? copy.pauseAria : copy.playAria}
          className="min-h-[40px] min-w-[40px] rounded-full bg-emerald-800 hover:bg-emerald-700 text-white inline-flex items-center justify-center shrink-0 cursor-pointer tap-press"
        >
          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current ms-0.5" />}
        </button>

        <span className="text-[11px] font-mono tabular-nums text-emerald-950 dark:text-emerald-200 shrink-0">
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
          aria-label={active.title[language] || active.title.en}
          className="flex-1 min-w-0 accent-emerald-700 cursor-pointer h-1.5"
        />

        <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
          {duration > 0 ? fmtSec(duration) : active.durationLabel || '--:--'}
        </span>

        <button
          type="button"
          onClick={() => setRepeat((v) => !v)}
          aria-label={copy.repeatAria}
          aria-pressed={repeat}
          className={`min-h-[34px] min-w-[34px] rounded-lg inline-flex items-center justify-center border cursor-pointer shrink-0 ${
            repeat
              ? 'bg-emerald-800 text-white border-emerald-700'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-500'
          }`}
        >
          <Repeat className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={handleStop}
          aria-label={copy.stopAria}
          className="min-h-[34px] min-w-[34px] rounded-lg inline-flex items-center justify-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer shrink-0"
        >
          <Square className="w-3 h-3 fill-current" />
        </button>
      </div>

      {errorMsg && (
        <p className="text-[11px] text-amber-800 dark:text-amber-300 font-medium">{errorMsg}</p>
      )}

      {/* Attribution, License, Transcode & Source links */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] text-slate-600 dark:text-slate-400">
        <span>
          <strong className="text-slate-800 dark:text-slate-200">{copy.authorLabel}:</strong>{' '}
          {active.author}
        </span>
        <a
          href={active.sourcePageUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 hover:underline font-medium"
        >
          <span>{active.sourceLabel}</span>
          <ExternalLink className="w-3 h-3" />
        </a>
        {active.licenseShort && active.licenseUrl && (
          <a
            href={active.licenseUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 hover:underline font-medium"
          >
            <span>
              {copy.licenseLabel}: {active.licenseShort}
            </span>
            <ExternalLink className="w-3 h-3" />
          </a>
        )}
        {active.isTranscoded && (
          <span className="italic opacity-85">{copy.transcodedNote}</span>
        )}
      </div>

      {active.pronunciationReviewNote && (
        <div className="flex items-start gap-1.5 text-[10.5px] text-[#495753] dark:text-[#a8b6b2] bg-slate-100/75 dark:bg-slate-800/45 border border-[#e6e1d6] dark:border-[#1d2b27] rounded-xl px-2.5 py-2">
          <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#57635f] dark:text-[#8e9e99]" />
          <span>{active.pronunciationReviewNote[language] || active.pronunciationReviewNote.en}</span>
        </div>
      )}
    </div>
  );
};
