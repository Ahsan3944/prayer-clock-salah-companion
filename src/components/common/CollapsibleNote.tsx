import React, { useId, useState } from 'react';
import { ChevronDown, Info } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SupportedLanguage } from '../../types';

interface CollapsibleNoteCopy {
  readMore: string;
  hideNote: string;
}

export const COLLAPSIBLE_NOTE_LABELS: Record<SupportedLanguage, CollapsibleNoteCopy> = {
  en: { readMore: 'Read more', hideNote: 'Hide note' },
  bn: { readMore: 'আরও পড়ুন', hideNote: 'লুকান' },
  hi: { readMore: 'और पढ़ें', hideNote: 'छुपाएँ' },
  ur: { readMore: 'مزید پڑھیں', hideNote: 'چھپائیں' },
  ar: { readMore: 'اقرأ المزيد', hideNote: 'إخفاء الملاحظة' },
};

interface CollapsibleNoteProps {
  title?: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
  className?: string;
}

/**
 * Neutral, theme-aware expandable note placed at the bottom of lesson, dua, and amal views.
 * Keeps primary Arabic, audio, pronunciation, and meaning unobstructed at the top.
 */
export const CollapsibleNote: React.FC<CollapsibleNoteProps> = ({
  title,
  children,
  defaultOpen = false,
  className = '',
}) => {
  const { language } = useApp();
  const [open, setOpen] = useState(defaultOpen);
  const contentId = useId();
  const copy = COLLAPSIBLE_NOTE_LABELS[language] || COLLAPSIBLE_NOTE_LABELS.en;
  const heading = title ? title : copy.readMore;

  return (
    <div
      className={`rounded-xl border border-[#e6e1d6] dark:border-[#1d2b27] bg-slate-50/75 dark:bg-slate-900/45 text-[#35423e] dark:text-[#b6c3bf] ${className}`}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={contentId}
        className="w-full min-h-[38px] px-3 py-2 flex items-center justify-between gap-2 text-start text-xs font-medium hover:bg-slate-100/70 dark:hover:bg-slate-800/40 rounded-xl transition-colors cursor-pointer"
      >
        <span className="inline-flex items-center gap-2 min-w-0">
          <Info className="w-3.5 h-3.5 shrink-0 text-[#57635f] dark:text-[#8e9e99]" />
          <span className="truncate">{open && !title ? copy.hideNote : heading}</span>
        </span>
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#57635f] dark:text-[#8e9e99] shrink-0">
          {title && <span>{open ? copy.hideNote : copy.readMore}</span>}
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`}
          />
        </span>
      </button>

      {open && (
        <div
          id={contentId}
          className="px-3 pb-3 pt-1.5 border-t border-[#e6e1d6]/70 dark:border-[#1d2b27]/70 text-xs leading-relaxed space-y-1.5 text-[#495753] dark:text-[#a8b6b2]"
        >
          {children}
        </div>
      )}
    </div>
  );
};
