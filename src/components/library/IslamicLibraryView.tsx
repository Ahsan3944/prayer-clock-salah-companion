import React, { useEffect } from 'react';
import { captureWindowScroll, restoreScrollSnapshot } from '../../services/navigation/scroll-restoration';
import { ArrowLeft, BookMarked, ExternalLink, Info } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getIslamHouseStatus } from '../../services/providers/islamhouse-adapter';
import { APP_CONFIG } from '../../config/app-config';

export const IslamicLibraryView: React.FC = () => {
  const { ex, navigate } = useApp();
  const status = getIslamHouseStatus();

  useEffect(() => {
    const cancel = restoreScrollSnapshot('library', { maxAttempts: 8 });
    return () => {
      cancel();
      captureWindowScroll('library');
    };
  }, []);

  const resources = [
    {
      title: 'IslamHouse.com',
      url: APP_CONFIG.officialLinks.islamHouse,
      desc: status.available ? ex.libraryTitle : ex.errLibraryUnavailableMsg,
      label: 'islamhouse.com',
    },
    {
      title: 'QuranEnc.com',
      url: APP_CONFIG.officialLinks.quranEnc,
      desc: ex.quranAttribution,
      label: 'quranenc.com',
    },
    {
      title: 'HadeethEnc.com',
      url: APP_CONFIG.officialLinks.hadeethEnc,
      desc: ex.hadeethEncAttribution,
      label: 'hadeethenc.com',
    },
    {
      title: 'Sunnah.com',
      url: APP_CONFIG.officialLinks.sunnahCom,
      desc: ex.originalSourceRef,
      label: 'sunnah.com',
    },
  ];

  return (
    <div className="w-full max-w-3xl mx-auto flex flex-col gap-4 pb-24">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate('more')}
          className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl bg-white dark:bg-[#0f1715] border border-[#e6e1d6] dark:border-[#1d2b27] tap-press cursor-pointer"
          aria-label={ex.previous}
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
        </button>
        <h1 className="text-lg sm:text-xl font-bold text-[#131b19] dark:text-[#eef2f0]">
          {ex.libraryTitle}
        </h1>
      </div>

      {/* Calm, non-technical attribution note with direct official links */}
      <div className="px-4 py-3 rounded-2xl bg-[#edf5f1] dark:bg-[#10241f] border border-[#c8e1d5] dark:border-[#1e3d35] flex items-start gap-2.5 text-xs text-[#1d3b32] dark:text-[#c7dfd6]">
        <Info className="w-4 h-4 shrink-0 text-emerald-700 dark:text-emerald-400 mt-0.5" />
        <p className="leading-relaxed">{ex.errLibraryUnavailableMsg}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {resources.map((res) => (
          <a
            key={res.title}
            href={res.url}
            target="_blank"
            rel="noopener noreferrer"
            className="p-5 rounded-2xl bg-white dark:bg-[#0f1715] border border-[#e6e1d6] dark:border-[#1d2b27] hover:border-emerald-600/60 dark:hover:border-emerald-500/60 shadow-xs transition-colors flex flex-col justify-between gap-3"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-bold text-sm text-[#131b19] dark:text-[#eef2f0]">
                  <BookMarked className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                  <span>{res.title}</span>
                </div>
                <ExternalLink className="w-4 h-4 text-[#57635f] shrink-0" />
              </div>
              {res.desc && (
                <p className="text-xs text-[#57635f] dark:text-[#9aa8a3] mt-2 leading-relaxed">
                  {res.desc}
                </p>
              )}
            </div>
            <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
              {res.label}
            </span>
          </a>
        ))}
      </div>
    </div>
  );
};
