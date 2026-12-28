import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Globe, Search, X } from 'lucide-react';
import { JUZ_STARTS, SURAHS_META, getSurahMeta } from '../../data/surahs-meta';
import { QURAN_LANGUAGE_OPTIONS } from '../../services/providers/quran-audio-adapter';
import { SupportedLanguage } from '../../types';
import { localizeDigits } from '../../services/prayer-service';
import { formatJuzLabel, formatSurahName } from '../../services/content/display-labels';

function useDismiss(ref: React.RefObject<HTMLElement | null>, open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose, ref]);
}

interface SurahDropdownProps {
  selectedSurah: number;
  language: SupportedLanguage;
  useLocalDigits: boolean;
  onSelectSurah: (sura: number) => void;
  searchPlaceholder: string;
  ayahsLabel: string;
}

export const SurahDropdown: React.FC<SurahDropdownProps> = ({
  selectedSurah,
  language,
  useLocalDigits,
  onSelectSurah,
  searchPlaceholder,
  ayahsLabel,
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const wrapRef = useRef<HTMLDivElement>(null);
  const activeItemRef = useRef<HTMLButtonElement>(null);

  useDismiss(wrapRef, open, () => setOpen(false));

  useEffect(() => {
    if (open) {
      setQuery('');
      requestAnimationFrame(() => {
        activeItemRef.current?.scrollIntoView({ block: 'center' });
      });
    }
  }, [open]);

  const currentMeta = getSurahMeta(selectedSurah) || SURAHS_META[0];
  const displayName = formatSurahName(currentMeta.number, language);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SURAHS_META;
    return SURAHS_META.filter(
      (s) =>
        String(s.number).includes(q) ||
        s.nameEn.toLowerCase().includes(q) ||
        s.nameBn.toLowerCase().includes(q) ||
        s.nameAr.includes(q)
    );
  }, [query]);

  return (
    <div ref={wrapRef} className="relative min-w-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="min-h-[38px] max-w-[138px] sm:max-w-[230px] inline-flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700/80 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-bold text-slate-900 dark:text-white cursor-pointer"
      >
        <span className="truncate">
          {localizeDigits(currentMeta.number, language, useLocalDigits)}. {displayName}
        </span>
        <ChevronDown className={`w-3.5 h-3.5 shrink-0 text-slate-500 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Select Surah"
          className="fixed inset-x-3 bottom-20 sm:absolute sm:inset-auto sm:top-full sm:start-0 sm:mt-1.5 sm:w-80 z-50 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl flex flex-col max-h-[65vh] sm:max-h-96 overflow-hidden"
        >
          <div className="p-2.5 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute start-2.5 top-1/2 -translate-y-1/2" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full ps-8 pe-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
              />
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="sm:hidden p-1.5 text-slate-400 cursor-pointer"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div role="listbox" className="overflow-y-auto p-1.5 space-y-0.5">
            {filtered.map((s) => {
              const selected = s.number === selectedSurah;
              const sName = formatSurahName(s.number, language);
              return (
                <button
                  key={s.number}
                  ref={selected ? activeItemRef : undefined}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    onSelectSurah(s.number);
                    setOpen(false);
                  }}
                  className={`w-full px-3 py-2 rounded-xl flex items-center justify-between gap-2 text-start text-xs cursor-pointer transition-colors ${
                    selected
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 font-bold'
                      : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-6 h-6 rounded-md bg-slate-100 dark:bg-slate-800 font-mono text-[11px] flex items-center justify-center shrink-0">
                      {localizeDigits(s.number, language, useLocalDigits)}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate font-semibold">{sName}</div>
                      <div className="text-[10px] text-slate-500">
                        {localizeDigits(s.ayahs, language, useLocalDigits)} {ayahsLabel}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="font-amiri text-sm text-emerald-800 dark:text-emerald-400">
                      {s.nameAr}
                    </span>
                    {selected && <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />}
                  </div>
                </button>
              );
            })}
            {filtered.length === 0 && (
              <div className="p-4 text-center text-xs text-slate-400">—</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

interface JuzDropdownProps {
  currentJuz: number;
  language: SupportedLanguage;
  useLocalDigits: boolean;
  juzLabel: string;
  onSelectJuz: (juz: number, surah: number, ayah: number) => void;
}

export const JuzDropdown: React.FC<JuzDropdownProps> = ({
  currentJuz,
  language,
  useLocalDigits,
  juzLabel,
  onSelectJuz,
}) => {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const activeItemRef = useRef<HTMLButtonElement>(null);

  useDismiss(wrapRef, open, () => setOpen(false));

  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => {
        activeItemRef.current?.scrollIntoView({ block: 'center' });
      });
    }
  }, [open]);

  const shortJuzTitle = formatJuzLabel(currentJuz, language, useLocalDigits);

  return (
    <div ref={wrapRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="min-h-[38px] inline-flex items-center gap-0.5 sm:gap-1 px-2 sm:px-2.5 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-200 dark:border-emerald-800/70 text-xs font-semibold text-emerald-900 dark:text-emerald-300 whitespace-nowrap cursor-pointer"
      >
        <span>{shortJuzTitle}</span>
        <ChevronDown className={`w-3.5 h-3.5 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Select Juz"
          className="fixed inset-x-3 bottom-20 sm:absolute sm:inset-auto sm:top-full sm:start-0 sm:mt-1.5 sm:w-72 z-50 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl flex flex-col max-h-[60vh] sm:max-h-96 overflow-hidden"
        >
          <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-200">
            <span>{juzLabel} (1–30)</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="sm:hidden p-1 text-slate-400 cursor-pointer"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div role="listbox" className="overflow-y-auto p-1.5 space-y-0.5">
            {JUZ_STARTS.map((j) => {
              const s = getSurahMeta(j.surah);
              const selected = j.juz === currentJuz;
              const sName = s ? formatSurahName(j.surah, language) : String(j.surah);
              return (
                <button
                  key={j.juz}
                  ref={selected ? activeItemRef : undefined}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    onSelectJuz(j.juz, j.surah, j.ayah);
                    setOpen(false);
                  }}
                  className={`w-full px-3 py-2 rounded-xl flex items-center justify-between gap-2 text-start text-xs cursor-pointer transition-colors ${
                    selected
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 font-bold'
                      : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-semibold">
                      {formatJuzLabel(j.juz, language, useLocalDigits)}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {sName} · {localizeDigits(`${j.surah}:${j.ayah}`, language, useLocalDigits)}
                    </div>
                  </div>
                  {selected && <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

interface LanguageDropdownProps {
  selectedLanguageCode: string;
  onSelectLanguage: (code: SupportedLanguage) => void;
  ariaLabel?: string;
}

/**
 * Simplified primary language dropdown showing ONLY simple native names
 * (e.g. বাংলা, English, हिन्दी, اردو, العربية) with globe icon and search.
 */
export const LanguageDropdown: React.FC<LanguageDropdownProps> = ({
  selectedLanguageCode,
  onSelectLanguage,
  ariaLabel = 'Select language',
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const wrapRef = useRef<HTMLDivElement>(null);

  useDismiss(wrapRef, open, () => setOpen(false));

  const current =
    QURAN_LANGUAGE_OPTIONS.find((l) => l.code === selectedLanguageCode) ||
    QURAN_LANGUAGE_OPTIONS[1];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return QURAN_LANGUAGE_OPTIONS;
    return QURAN_LANGUAGE_OPTIONS.filter(
      (l) => l.nativeName.toLowerCase().includes(q) || l.englishName.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        className="min-h-[38px] inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700/80 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white cursor-pointer whitespace-nowrap"
      >
        <Globe className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
        <span>{current.nativeName}</span>
        <ChevronDown className={`w-3.5 h-3.5 text-slate-500 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={ariaLabel}
          className="fixed inset-x-3 bottom-20 sm:absolute sm:inset-auto sm:top-full sm:start-0 sm:mt-1.5 sm:w-56 z-50 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden"
        >
          <div className="p-2 border-b border-slate-100 dark:border-slate-800">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute start-2.5 top-1/2 -translate-y-1/2" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search..."
                className="w-full ps-8 pe-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none"
              />
            </div>
          </div>
          <div role="listbox" className="p-1.5 space-y-0.5 max-h-60 overflow-y-auto">
            {filtered.map((opt) => {
              const selected = opt.code === current.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    onSelectLanguage(opt.code);
                    setOpen(false);
                  }}
                  className={`w-full px-3 py-2 rounded-xl flex items-center justify-between text-xs cursor-pointer ${
                    selected
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 font-bold'
                      : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  <span>{opt.nativeName}</span>
                  {selected && <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
