import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, Globe, Search, X } from 'lucide-react';
import { JUZ_STARTS, SURAHS_META, getSurahMeta } from '../../data/surahs-meta';
import { QURAN_LANGUAGE_OPTIONS } from '../../services/providers/quran-audio-adapter';
import { SupportedLanguage } from '../../types';
import { localizeDigits } from '../../services/prayer-service';
import { formatJuzLabel, formatSurahName } from '../../services/content/display-labels';

interface PopoverCoords {
  top: number;
  backdropTop: number;
  startX: number;
  isRtl: boolean;
  isDesktop: boolean;
}

function normalizeQueryDigits(input: string): string {
  const map: Record<string, string> = {
    '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4',
    '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9',
    '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4',
    '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9',
    '۰': '0', '۱': '1', '۲': '2', '۳': '3', '۴': '4',
    '۵': '5', '۶': '6', '۷': '7', '۸': '8', '۹': '9',
  };
  return input.replace(/[০-৯٠-٩۰-۹]/g, (ch) => map[ch] || ch);
}

function measurePopover(wrapEl: HTMLElement | null): PopoverCoords {
  if (typeof window === 'undefined' || !wrapEl) {
    return { top: 112, backdropTop: 104, startX: 12, isRtl: false, isDesktop: false };
  }
  const toolbar = wrapEl.closest('[data-reader-toolbar]') as HTMLElement | null;
  const triggerRect = wrapEl.getBoundingClientRect();
  const toolbarBottom = toolbar ? toolbar.getBoundingClientRect().bottom : triggerRect.bottom;
  const backdropTop = Math.max(0, Math.round(toolbarBottom));
  const top = backdropTop + 8;
  const isRtl = document.documentElement.dir === 'rtl';
  const isDesktop = window.innerWidth >= 640;
  const startX = isRtl
    ? Math.max(12, Math.round(window.innerWidth - triggerRect.right))
    : Math.max(12, Math.round(triggerRect.left));
  return { top, backdropTop, startX, isRtl, isDesktop };
}

function buildPanelStyle(coords: PopoverCoords, widthPx: number): React.CSSProperties {
  return {
    top: `${coords.top}px`,
    maxHeight: `calc(100dvh - ${coords.top + 84}px)`,
    ...(coords.isDesktop
      ? coords.isRtl
        ? { right: `${Math.min(coords.startX, Math.max(12, window.innerWidth - widthPx - 12))}px` }
        : { left: `${Math.min(coords.startX, Math.max(12, window.innerWidth - widthPx - 12))}px` }
      : {}),
  };
}

function useDropdownDismiss(
  triggerRef: React.RefObject<HTMLElement | null>,
  panelRef: React.RefObject<HTMLElement | null>,
  open: boolean,
  onClose: () => void
) {
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (triggerRef.current?.contains(target)) return;
      if (panelRef.current?.contains(target)) return;
      onClose();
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
  }, [open, onClose, triggerRef, panelRef]);
}

function usePopoverPosition(wrapRef: React.RefObject<HTMLElement | null>, open: boolean): PopoverCoords {
  const [coords, setCoords] = useState<PopoverCoords>({
    top: 112,
    backdropTop: 104,
    startX: 12,
    isRtl: false,
    isDesktop: false,
  });

  useEffect(() => {
    if (!open) return;
    const update = () => setCoords(measurePopover(wrapRef.current));
    update();
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, { passive: true });
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update);
    };
  }, [open, wrapRef]);

  return coords;
}

interface BackdropPortalProps {
  backdropTop: number;
  onClose: () => void;
  children: React.ReactNode;
}

const DropdownBlurPortal: React.FC<BackdropPortalProps> = ({
  backdropTop,
  onClose,
  children,
}) => {
  if (typeof document === 'undefined') return null;

  return createPortal(
    <>
      {/* Subtle blur backdrop covering content below the crisp reader toolbar */}
      <div
        aria-hidden="true"
        onClick={onClose}
        style={{ top: `${backdropTop}px` }}
        className="fixed inset-x-0 bottom-0 z-40 bg-slate-950/20 dark:bg-slate-950/50 backdrop-blur-[3px] transition-opacity touch-none"
      />
      {children}
    </>,
    document.body
  );
};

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
  const panelRef = useRef<HTMLDivElement>(null);
  const activeItemRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => setOpen(false), []);
  useDropdownDismiss(wrapRef, panelRef, open, close);
  const coords = usePopoverPosition(wrapRef, open);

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
    const raw = query.trim();
    if (!raw) return SURAHS_META;
    const q = raw.toLowerCase();
    const qDigits = normalizeQueryDigits(raw);
    return SURAHS_META.filter(
      (s) =>
        String(s.number).includes(qDigits) ||
        s.nameEn.toLowerCase().includes(q) ||
        s.nameBn.toLowerCase().includes(q) ||
        s.nameAr.includes(raw)
    );
  }, [query]);

  const panelStyle = buildPanelStyle(coords, 320);

  return (
    <div ref={wrapRef} className="relative min-w-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="min-h-[38px] max-w-[144px] sm:max-w-[230px] inline-flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700/80 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-bold text-slate-900 dark:text-white cursor-pointer"
      >
        <span className="truncate">
          {localizeDigits(currentMeta.number, language, useLocalDigits)}. {displayName}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 shrink-0 text-slate-500 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <DropdownBlurPortal backdropTop={coords.backdropTop} onClose={close}>
          <div
            ref={panelRef}
            role="dialog"
            aria-label="Select Surah"
            style={panelStyle}
            className="fixed inset-x-3 sm:inset-x-auto sm:w-80 z-50 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700/90 shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Search Input */}
            <div className="p-2.5 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2 shrink-0">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  autoFocus
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="w-full ps-9 pe-8 py-2 rounded-xl bg-slate-100/90 dark:bg-slate-800/90 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear search"
                    className="absolute end-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={close}
                className="sm:hidden p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer min-h-[36px] min-w-[36px] inline-flex items-center justify-center"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Clean Checkmark-Aligned Surah List */}
            <div role="listbox" className="overflow-y-auto overscroll-contain p-1.5 space-y-0.5">
              {filtered.map((s) => {
                const selected = s.number === selectedSurah;
                const sName = formatSurahName(s.number, language);
                const sNum = localizeDigits(s.number, language, useLocalDigits);
                return (
                  <button
                    key={s.number}
                    ref={selected ? activeItemRef : undefined}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    aria-label={`${sNum}. ${sName}, ${localizeDigits(s.ayahs, language, useLocalDigits)} ${ayahsLabel}`}
                    onClick={() => {
                      onSelectSurah(s.number);
                      close();
                    }}
                    className={`w-full min-h-[44px] px-3 py-2 rounded-xl flex items-center justify-between gap-3 text-start text-sm cursor-pointer transition-colors ${
                      selected
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 font-bold'
                        : 'hover:bg-slate-100 dark:hover:bg-slate-800/80 text-slate-800 dark:text-slate-100'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span className="w-4 shrink-0 flex items-center justify-center" aria-hidden="true">
                        {selected && <Check className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />}
                      </span>
                      <span className="tabular-nums font-medium shrink-0">{sNum}.</span>
                      <span className="truncate">{sName}</span>
                    </span>

                    {language !== 'ar' && (
                      <span
                        dir="rtl"
                        lang="ar"
                        className="font-amiri text-base text-emerald-800/90 dark:text-emerald-400 shrink-0"
                      >
                        {s.nameAr}
                      </span>
                    )}
                  </button>
                );
              })}
              {filtered.length === 0 && (
                <div className="p-6 text-center text-sm text-slate-400">—</div>
              )}
            </div>
          </div>
        </DropdownBlurPortal>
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
  const panelRef = useRef<HTMLDivElement>(null);
  const activeItemRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => setOpen(false), []);
  useDropdownDismiss(wrapRef, panelRef, open, close);
  const coords = usePopoverPosition(wrapRef, open);

  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => {
        activeItemRef.current?.scrollIntoView({ block: 'center' });
      });
    }
  }, [open]);

  const shortJuzTitle = formatJuzLabel(currentJuz, language, useLocalDigits);
  const panelStyle = buildPanelStyle(coords, 288);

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
        <DropdownBlurPortal backdropTop={coords.backdropTop} onClose={close}>
          <div
            ref={panelRef}
            role="dialog"
            aria-label="Select Juz"
            style={panelStyle}
            className="fixed inset-x-3 sm:inset-x-auto sm:w-72 z-50 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700/90 shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="px-3.5 py-2.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-200 shrink-0">
              <span>{juzLabel} ({localizeDigits(1, language, useLocalDigits)}–{localizeDigits(30, language, useLocalDigits)})</span>
              <button
                type="button"
                onClick={close}
                className="sm:hidden p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div role="listbox" className="overflow-y-auto overscroll-contain p-1.5 space-y-0.5">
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
                      close();
                    }}
                    className={`w-full min-h-[44px] px-3 py-2 rounded-xl flex items-center justify-between gap-2 text-start text-sm cursor-pointer transition-colors ${
                      selected
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 font-bold'
                        : 'hover:bg-slate-100 dark:hover:bg-slate-800/80 text-slate-800 dark:text-slate-100'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span className="w-4 shrink-0 flex items-center justify-center" aria-hidden="true">
                        {selected && <Check className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />}
                      </span>
                      <span className="truncate">{formatJuzLabel(j.juz, language, useLocalDigits)}</span>
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate shrink-0 max-w-[130px]">
                      {sName} · {localizeDigits(`${j.surah}:${j.ayah}`, language, useLocalDigits)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </DropdownBlurPortal>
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
  const panelRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => setOpen(false), []);
  useDropdownDismiss(wrapRef, panelRef, open, close);
  const coords = usePopoverPosition(wrapRef, open);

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

  const panelStyle = buildPanelStyle(coords, 224);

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
        <DropdownBlurPortal backdropTop={coords.backdropTop} onClose={close}>
          <div
            ref={panelRef}
            role="dialog"
            aria-label={ariaLabel}
            style={panelStyle}
            className="fixed inset-x-3 sm:inset-x-auto sm:w-56 z-50 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700/90 shadow-2xl overflow-hidden flex flex-col"
          >
            <div className="p-2 border-b border-slate-100 dark:border-slate-800 shrink-0">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute start-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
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
            <div role="listbox" className="p-1.5 space-y-0.5 overflow-y-auto overscroll-contain">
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
                      close();
                    }}
                    className={`w-full min-h-[40px] px-3 py-2 rounded-xl flex items-center gap-2 text-start text-sm cursor-pointer ${
                      selected
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 font-bold'
                        : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    <span className="w-4 shrink-0 flex items-center justify-center" aria-hidden="true">
                      {selected && <Check className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />}
                    </span>
                    <span>{opt.nativeName}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </DropdownBlurPortal>
      )}
    </div>
  );
};
