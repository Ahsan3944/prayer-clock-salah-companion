import React from 'react';
import { Bookmark, Copy, X } from 'lucide-react';
import { WordMeaningEntry } from '../../types';
import { useApp } from '../../context/AppContext';
import { copyTextSafely } from '../../services/content/clipboard';
import { saveVocabularyEntry } from '../../services/storage';

interface WordMeaningSheetProps {
  entry: WordMeaningEntry | null;
  sourceRef: string;
  onClose: () => void;
}

export const WordMeaningSheet: React.FC<WordMeaningSheetProps> = ({
  entry,
  sourceRef,
  onClose,
}) => {
  const { language, ex, notify, t } = useApp();

  if (!entry) return null;

  const handleCopy = async () => {
    const res = await copyTextSafely(`${entry.word}: ${entry.meaning} (${sourceRef})`);
    notify(res.ok ? ex.copiedSuccess : ex.copyFailed, res.ok ? 'success' : 'warning');
  };

  const handleSave = async () => {
    await saveVocabularyEntry({
      id: `${sourceRef}_${entry.word}`,
      word: entry.word,
      meaning: entry.meaning,
      language,
      sourceRef,
      savedAt: Date.now(),
    });
    notify(ex.saved, 'success');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              {ex.wordMeanings}
            </div>
            <h3 className="text-xl font-bold font-amiri text-slate-900 dark:text-white mt-0.5">
              {entry.word}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-800 dark:hover:text-white cursor-pointer"
            aria-label={t.close}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed select-text">
          {entry.meaning}
        </p>

        <div className="text-[11px] text-slate-500 dark:text-slate-400">
          {ex.source}: {sourceRef}
        </div>

        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={handleCopy}
            className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>{ex.copyRef.split(' ')[0]}</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>{ex.save}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
