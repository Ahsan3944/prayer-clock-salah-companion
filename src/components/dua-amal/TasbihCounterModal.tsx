import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Undo2,
  X,
  CheckCircle2,
  Sparkles,
  History,
  Target,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DuaAmalRecord, TasbihSession, TasbihSessionItem } from '../../types';
import {
  getActiveTasbihSession,
  getAllTasbihSessions,
  saveTasbihSession,
} from '../../services/storage';
import { localizeDigits } from '../../services/prayer-service';

interface TasbihCounterModalProps {
  initialItem: DuaAmalRecord | null;
  allSessionItems?: DuaAmalRecord[];
  onClose: () => void;
}

const TARGET_PRESETS = [33, 99, 100];

export const TasbihCounterModal: React.FC<TasbihCounterModalProps> = ({
  initialItem,
  allSessionItems,
  onClose,
}) => {
  const { language, prayerSettings, accessibilityPrefs, t, ex } = useApp();

  const sessionSourceList =
    allSessionItems && allSessionItems.length > 0
      ? allSessionItems
      : initialItem
      ? [initialItem]
      : [];

  const sessionKey = sessionSourceList
    .map((d) => `${d.id}:${d.prescribedCount || 33}`)
    .join('|');
  const sessionId = `session_${sessionKey || 'custom'}`;
  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) {
        clearTimeout(advanceTimerRef.current);
        advanceTimerRef.current = null;
      }
    };
  }, []);

  const [items, setItems] = useState<TasbihSessionItem[]>(() =>
    sessionSourceList.map((d) => ({
      duaId: d.id,
      title: d.title[language] || d.title.en,
      arabicText: d.arabicText,
      transliteration: d.transliteration,
      translation: d.translations[language] || d.translations.en,
      sourceReference: d.sourceReference,
      targetCount: d.prescribedCount || 33,
      currentCount: 0,
      isCompleted: false,
    }))
  );

  const [currentIndex, setCurrentIndex] = useState(0);
  const [historyStack, setHistoryStack] = useState<number[]>([]);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showTargetPicker, setShowTargetPicker] = useState(false);
  const [customTargetInput, setCustomTargetInput] = useState('33');
  const [isCompletedAlert, setIsCompletedAlert] = useState(false);
  const [isSessionFinished, setIsSessionFinished] = useState(false);
  const [resumableSession, setResumableSession] = useState<TasbihSession | null>(null);
  const [recentSessions, setRecentSessions] = useState<TasbihSession[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  const fmtNum = (n: number | string) =>
    localizeDigits(n, language, accessibilityPrefs.localizedNumerals);

  // Check for saved in-progress session & recent history on open
  useEffect(() => {
    getActiveTasbihSession()
      .then((saved) => {
        if (
          saved &&
          saved.sessionId === sessionId &&
          saved.items.some((i) => i.currentCount > 0 && !i.isCompleted)
        ) {
          setResumableSession(saved);
        }
      })
      .catch(() => {});
    getAllTasbihSessions()
      .then((all) => setRecentSessions(all.slice(0, 6)))
      .catch(() => {});
  }, [sessionId]);

  const currentItem = items[currentIndex];

  // Save progress to IndexedDB on state changes (only once count > 0 or finished)
  useEffect(() => {
    if (!currentItem) return;
    if (!isSessionFinished && items.every((i) => i.currentCount === 0)) return;

    const sessionRecord: TasbihSession = {
      sessionId,
      sessionType: 'today_amal',
      items,
      currentItemIndex: currentIndex,
      status: isSessionFinished ? 'completed' : 'in_progress',
      createdAt: Date.now(),
      lastUpdatedAt: Date.now(),
    };

    saveTasbihSession(sessionRecord).catch(() => {});
  }, [items, currentIndex, isSessionFinished, sessionId, currentItem]);

  if (!currentItem) return null;

  const target = currentItem.targetCount;
  const count = currentItem.currentCount;
  const progressPercent = Math.min(100, target > 0 ? (count / target) * 100 : 0);

  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progressPercent / 100) * circumference;

  const handleResumeSaved = () => {
    if (!resumableSession) return;
    setItems(resumableSession.items);
    setCurrentIndex(
      Math.min(resumableSession.currentItemIndex, resumableSession.items.length - 1)
    );
    setResumableSession(null);
  };

  const handleTap = () => {
    if (count >= target) return;

    if (prayerSettings.vibrationEnabled && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(25);
      } catch {
        // ignore
      }
    }

    const newCount = count + 1;
    setHistoryStack((prev) => [...prev, count]);

    const updatedItems = [...items];
    updatedItems[currentIndex] = {
      ...currentItem,
      currentCount: newCount,
      isCompleted: newCount >= target,
    };
    setItems(updatedItems);

    if (newCount >= target) {
      if (prayerSettings.vibrationEnabled && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        try {
          navigator.vibrate([40, 60, 80]);
        } catch {
          // ignore
        }
      }

      setIsCompletedAlert(true);
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = setTimeout(() => {
        advanceTimerRef.current = null;
        setIsCompletedAlert(false);
        if (currentIndex < items.length - 1) {
          setCurrentIndex((prev) => prev + 1);
          setHistoryStack([]);
        } else {
          setIsSessionFinished(true);
        }
      }, 650);
    }
  };

  const handleUndo = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (historyStack.length === 0) return;

    const prevCount = historyStack[historyStack.length - 1];
    setHistoryStack((prev) => prev.slice(0, -1));

    const updatedItems = [...items];
    updatedItems[currentIndex] = {
      ...currentItem,
      currentCount: prevCount,
      isCompleted: false,
    };
    setItems(updatedItems);
  };

  const handleConfirmReset = () => {
    const updatedItems = [...items];
    updatedItems[currentIndex] = {
      ...currentItem,
      currentCount: 0,
      isCompleted: false,
    };
    setItems(updatedItems);
    setHistoryStack([]);
    setShowResetConfirm(false);
  };

  const applyTarget = (newTarget: number) => {
    const safeTarget = Math.max(1, Math.min(9999, Math.trunc(newTarget)));
    const updatedItems = [...items];
    updatedItems[currentIndex] = {
      ...currentItem,
      targetCount: safeTarget,
      isCompleted: currentItem.currentCount >= safeTarget,
    };
    setItems(updatedItems);
    setShowTargetPicker(false);
  };

  if (isSessionFinished) {
    const totalReps = items.reduce((acc, curr) => acc + curr.currentCount, 0);

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-md p-4">
        <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center shadow-2xl">
          <div className="w-16 h-16 mx-auto rounded-full bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 flex items-center justify-center text-emerald-700 dark:text-emerald-400">
            <Sparkles className="w-8 h-8" />
          </div>

          <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-4">
            {t.sessionCompletedTitle}
          </h3>

          <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
            {t.sessionCompletedDesc}
          </p>

          <div className="my-6 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 flex justify-around font-mono text-center">
            <div>
              <span className="text-[11px] text-slate-500 uppercase font-sans">{t.itemProgress}</span>
              <div className="text-xl font-bold text-slate-900 dark:text-slate-100">
                {fmtNum(items.length)}
              </div>
            </div>
            <div className="w-px bg-slate-200 dark:bg-slate-700" />
            <div>
              <span className="text-[11px] text-slate-500 uppercase font-sans">{t.completed}</span>
              <div className="text-xl font-bold text-emerald-700 dark:text-emerald-400">
                {fmtNum(totalReps)}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[44px] py-3 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white font-semibold text-xs transition-colors cursor-pointer"
          >
            {t.finishSession}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-950 text-white select-none animate-soft-fade">
      {/* Top Bar */}
      <div className="flex items-center justify-between p-4 border-b border-white/10 shrink-0 gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xs font-semibold text-emerald-400">
            {t.itemProgress} {fmtNum(currentIndex + 1)} / {fmtNum(items.length)}
          </span>
          {isCompletedAlert && (
            <span className="flex items-center gap-1 text-[11px] text-emerald-300 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{t.itemCompleted}</span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => {
              setCustomTargetInput(String(target));
              setShowTargetPicker((v) => !v);
              setShowHistory(false);
            }}
            className="min-h-[40px] px-2.5 inline-flex items-center gap-1 text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/10 rounded-lg cursor-pointer"
            title={ex.adjustTarget}
          >
            <Target className="w-4 h-4" />
            <span className="hidden sm:inline">{ex.adjustTarget}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setShowHistory((v) => !v);
              setShowTargetPicker(false);
            }}
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 rounded-lg cursor-pointer"
            title={ex.sessionHistory}
            aria-label={ex.sessionHistory}
          >
            <History className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center text-slate-400 hover:text-white rounded-lg cursor-pointer"
            title={t.close}
            aria-label={t.close}
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Resume Banner */}
      {resumableSession && (
        <div className="px-4 py-2.5 bg-emerald-950/90 border-b border-emerald-800 flex items-center justify-between gap-2 text-xs">
          <span className="text-emerald-200 truncate">
            {ex.resumeLastSession} ({fmtNum(resumableSession.items[resumableSession.currentItemIndex]?.currentCount || 0)})
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleResumeSaved}
              className="px-3 py-1 rounded-lg bg-emerald-500 text-slate-950 font-bold cursor-pointer"
            >
              {ex.resumeLastSession}
            </button>
            <button
              type="button"
              onClick={() => setResumableSession(null)}
              className="p-1 text-emerald-300 cursor-pointer"
              aria-label={t.close}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Target Adjuster Bar */}
      {showTargetPicker && (
        <div className="p-4 bg-slate-900 border-b border-white/10 flex flex-wrap items-center justify-center gap-2">
          {TARGET_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => applyTarget(preset)}
              className={`min-h-[38px] px-3.5 rounded-lg text-xs font-mono font-bold cursor-pointer ${
                target === preset
                  ? 'bg-emerald-500 text-slate-950'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              {fmtNum(preset)}
            </button>
          ))}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const parsed = parseInt(customTargetInput, 10);
              if (!isNaN(parsed)) applyTarget(parsed);
            }}
            className="flex items-center gap-1.5"
          >
            <input
              type="number"
              min="1"
              max="9999"
              value={customTargetInput}
              onChange={(e) => setCustomTargetInput(e.target.value)}
              className="w-20 min-h-[38px] px-2.5 rounded-lg bg-white/10 border border-white/20 text-xs font-mono text-white"
              aria-label={ex.adjustTarget}
            />
            <button
              type="submit"
              className="min-h-[38px] px-3 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
            >
              {ex.save}
            </button>
          </form>
        </div>
      )}

      {/* Recent History Panel */}
      {showHistory && (
        <div className="p-4 bg-slate-900 border-b border-white/10 max-h-48 overflow-y-auto space-y-2 text-xs">
          <div className="font-semibold text-emerald-300">{ex.sessionHistory}</div>
          {recentSessions.length === 0 ? (
            <div className="text-slate-400">0</div>
          ) : (
            recentSessions.map((s) => (
              <div
                key={s.sessionId}
                className="flex items-center justify-between gap-2 py-1.5 border-b border-white/5 text-slate-300"
              >
                <span className="truncate">{s.items[0]?.title || s.sessionId}</span>
                <span className="font-mono text-emerald-400 shrink-0">
                  {fmtNum(s.items.reduce((acc, i) => acc + i.currentCount, 0))}
                </span>
              </div>
            ))
          )}
        </div>
      )}

      {/* Main Recitation Area */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center max-w-lg mx-auto w-full overflow-y-auto">
        <span className="text-xs uppercase font-medium tracking-wider text-slate-400">
          {currentItem.title}
        </span>

        <p
          dir="rtl"
          className="my-5 text-3xl sm:text-4xl font-amiri text-slate-50 leading-relaxed"
        >
          {currentItem.arabicText}
        </p>

        {currentItem.transliteration && (
          <p className="text-xs sm:text-sm text-emerald-300/90 font-medium italic mb-2">
            {currentItem.transliteration}
          </p>
        )}

        <p className="text-xs text-slate-300/85 leading-relaxed max-w-md">
          {currentItem.translation}
        </p>

        <span className="mt-3 text-[11px] text-slate-400 font-medium">
          {ex.source}: {currentItem.sourceReference}
        </span>
      </div>

      {/* Interactive Bottom Tap Area & Digital Ring */}
      <button
        type="button"
        onClick={handleTap}
        aria-label={`${t.tapToCount} (${count} / ${target})`}
        className="w-full h-72 sm:h-88 bg-gradient-to-t from-emerald-950/60 via-slate-900 to-transparent border-t border-white/10 flex flex-col items-center justify-center cursor-pointer active:scale-[0.99] transition-transform relative touch-manipulation"
      >
        <div className="relative flex items-center justify-center">
          <svg className="w-48 h-48 sm:w-52 sm:h-52 -rotate-90 transform" viewBox="0 0 200 200">
            <circle
              cx="100"
              cy="100"
              r={radius}
              stroke="currentColor"
              strokeWidth="8"
              fill="transparent"
              className="text-white/10"
            />
            <circle
              cx="100"
              cy="100"
              r={radius}
              stroke="currentColor"
              strokeWidth="8"
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              className="text-emerald-400 transition-all duration-150 ease-out"
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-5xl sm:text-6xl font-bold font-mono tabular-nums tracking-tight text-white">
              {fmtNum(count)}
            </span>
            <span className="text-xs text-slate-400 mt-1 font-mono">
              / {fmtNum(target)}
            </span>
          </div>
        </div>

        <span className="mt-4 text-xs font-semibold text-emerald-400 uppercase tracking-widest">
          {t.tapToCount}
        </span>
      </button>

      {/* Control Bar: Previous, Undo, Reset, Next */}
      <div className="flex items-center justify-between p-4 bg-slate-900 border-t border-white/10 shrink-0">
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={() => {
              setCurrentIndex((prev) => Math.max(0, prev - 1));
              setHistoryStack([]);
            }}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
            title={ex.previous}
            aria-label={ex.previous}
          >
            <ChevronLeft className="w-5 h-5 rtl:rotate-180" />
          </button>
          <button
            type="button"
            disabled={currentIndex === items.length - 1}
            onClick={() => {
              setCurrentIndex((prev) => Math.min(items.length - 1, prev + 1));
              setHistoryStack([]);
            }}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
            title={ex.next}
            aria-label={ex.next}
          >
            <ChevronRight className="w-5 h-5 rtl:rotate-180" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={historyStack.length === 0}
            onClick={handleUndo}
            className="min-h-[42px] flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-slate-200 hover:text-white bg-white/10 hover:bg-white/20 rounded-xl transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <Undo2 className="w-3.5 h-3.5" />
            <span>{ex.undoLastCount}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowResetConfirm(true)}
            className="min-h-[42px] flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-rose-300 hover:text-rose-100 bg-rose-950/40 hover:bg-rose-900/60 border border-rose-800/60 rounded-xl transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.reset}</span>
          </button>
        </div>
      </div>

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
          <div className="w-full max-w-xs rounded-2xl bg-slate-900 border border-white/20 p-5 text-center shadow-2xl">
            <h4 className="text-sm font-bold text-white">{t.resetConfirmTitle}</h4>
            <p className="text-xs text-slate-300 mt-2">{t.resetConfirmMessage}</p>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="flex-1 min-h-[42px] py-2 text-xs font-semibold bg-white/10 hover:bg-white/20 rounded-lg text-slate-200 transition-colors cursor-pointer"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="flex-1 min-h-[42px] py-2 text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white rounded-lg transition-colors cursor-pointer"
              >
                {t.confirmReset}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
