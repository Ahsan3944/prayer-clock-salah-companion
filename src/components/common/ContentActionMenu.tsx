import React, { useState, useRef, useEffect } from 'react';
import {
  MoreHorizontal,
  Copy,
  Share2,
  Bookmark,
  Flag,
  ExternalLink,
  Volume2,
} from 'lucide-react';
import { copyTextSafely, shareContentSafely } from '../../services/content/clipboard';
import { EXTRA_TRANSLATIONS } from '../../localization/extra-strings';
import { SupportedLanguage } from '../../types';
import { isSafeExternalUrl } from '../../config/app-config';

interface ContentActionMenuProps {
  language: SupportedLanguage;
  title: string;
  arabicText?: string;
  translationText?: string;
  referenceText: string;
  sourceUrl?: string | null;
  isBookmarked?: boolean;
  onToggleBookmark?: () => void;
  onReport?: () => void;
  onListen?: () => void;
  listenLabel?: string;
  onNotify: (msg: string, tone?: 'success' | 'info' | 'warning') => void;
}

export const ContentActionMenu: React.FC<ContentActionMenuProps> = ({
  language,
  title,
  arabicText,
  translationText,
  referenceText,
  sourceUrl,
  isBookmarked,
  onToggleBookmark,
  onReport,
  onListen,
  listenLabel,
  onNotify,
}) => {
  const ex = EXTRA_TRANSLATIONS[language];
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const safeUrl = sourceUrl && isSafeExternalUrl(sourceUrl) ? sourceUrl : null;

  const doCopy = async (text: string) => {
    const res = await copyTextSafely(text);
    onNotify(res.ok ? ex.copiedSuccess : ex.copyFailed, res.ok ? 'success' : 'warning');
    setOpen(false);
  };

  const doShare = async () => {
    const combined = [
      arabicText,
      translationText,
      `— ${referenceText}`,
    ]
      .filter(Boolean)
      .join('\n\n');
    const res = await shareContentSafely({
      title,
      text: combined,
      url: safeUrl || undefined,
    });
    if (res.ok) {
      onNotify(res.method === 'clipboard' ? ex.copiedSuccess : ex.sharedSuccess, 'success');
    }
    setOpen(false);
  };

  return (
    <div ref={menuRef} className="relative inline-flex items-center gap-1">
      {onListen && (
        <button
          type="button"
          onClick={onListen}
          className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          title={listenLabel || ex.listen}
          aria-label={listenLabel || ex.listen}
        >
          <Volume2 className="w-4 h-4" />
        </button>
      )}
      {onToggleBookmark && (
        <button
          type="button"
          onClick={onToggleBookmark}
          className={`min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
            isBookmarked
              ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50'
              : 'text-slate-500 dark:text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
          title={isBookmarked ? ex.saved : ex.save}
          aria-label={isBookmarked ? ex.saved : ex.save}
        >
          <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
        </button>
      )}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={ex.open}
      >
        <MoreHorizontal className="w-4 h-4" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute end-0 top-full mt-1.5 z-40 w-56 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xl py-1.5 text-xs text-slate-700 dark:text-slate-200"
        >
          {arabicText && (
            <button
              type="button"
              role="menuitem"
              onClick={() => doCopy(arabicText)}
              className="w-full px-3.5 py-2.5 flex items-center gap-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-start cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{ex.copyArabic}</span>
            </button>
          )}
          {translationText && (
            <button
              type="button"
              role="menuitem"
              onClick={() => doCopy(`${translationText}\n— ${referenceText}`)}
              className="w-full px-3.5 py-2.5 flex items-center gap-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-start cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{ex.copyTranslation}</span>
            </button>
          )}
          {arabicText && translationText && (
            <button
              type="button"
              role="menuitem"
              onClick={() =>
                doCopy(
                  `${arabicText}\n\n${translationText}\n\n— ${referenceText}${safeUrl ? `\n${safeUrl}` : ''}`
                )
              }
              className="w-full px-3.5 py-2.5 flex items-center gap-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-start cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>{ex.copyBoth}</span>
            </button>
          )}
          <button
            type="button"
            role="menuitem"
            onClick={() => doCopy(referenceText)}
            className="w-full px-3.5 py-2.5 flex items-center gap-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-start cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>{ex.copyRef}</span>
          </button>
          {safeUrl && (
            <>
              <button
                type="button"
                role="menuitem"
                onClick={() => doCopy(safeUrl)}
                className="w-full px-3.5 py-2.5 flex items-center gap-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-start cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>{ex.copyLink}</span>
              </button>
              <a
                href={safeUrl}
                target="_blank"
                rel="noopener noreferrer"
                role="menuitem"
                onClick={() => setOpen(false)}
                className="w-full px-3.5 py-2.5 flex items-center gap-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-start"
              >
                <ExternalLink className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>{ex.source}</span>
              </a>
            </>
          )}
          <button
            type="button"
            role="menuitem"
            onClick={doShare}
            className="w-full px-3.5 py-2.5 flex items-center gap-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-start cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>{ex.share}</span>
          </button>
          {onReport && (
            <>
              <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  onReport();
                }}
                className="w-full px-3.5 py-2.5 flex items-center gap-2.5 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-700 dark:text-rose-400 text-start cursor-pointer"
              >
                <Flag className="w-3.5 h-3.5 shrink-0" />
                <span>{ex.reportIssue}</span>
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
};
