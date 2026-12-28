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
      desc: status.available ? '' : ex.errLibraryUnavailableMsg,
      badge: `${status.lastCheckedDate} · HTTP 404`,
    },
    {
      title: 'QuranEnc.com',
      url: APP_CONFIG.officialLinks.quranEnc,
      desc: ex.quranAttribution,
      badge: ex.online,
    },
    {
      title: 'HadeethEnc.com',
      url: APP_CONFIG.officialLinks.hadeethEnc,
      desc: ex.hadeethEncAttribution,
      badge: ex.online,
    },
    {
      title: 'Sunnah.com',
      url: APP_CONFIG.officialLinks.sunnahCom,
      desc: ex.originalSourceRef,
      badge: ex.source,
    },
  ];

  return (
    <div className="w-full flex flex-col gap-4 pb-24">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate('more')}
          className="min-h-[42px] min-w-[42px] inline-flex items-center justify-center rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 cursor-pointer"
          aria-label={ex.previous}
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
        </button>
        <h1 className="text-lg font-bold text-slate-900 dark:text-white">{ex.libraryTitle}</h1>
      </div>

      {/* Honest IslamHouse API status notice */}
      <div className="p-4 rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 flex items-start gap-3 text-xs text-amber-900 dark:text-amber-200">
        <Info className="w-5 h-5 shrink-0 text-amber-700 dark:text-amber-400 mt-0.5" />
        <div className="space-y-1">
          <div className="font-bold">IslamHouse API — {ex.errMaintenanceTitle}</div>
          <p className="leading-relaxed">{ex.errLibraryUnavailableMsg}</p>
          <div className="font-mono text-[11px] opacity-80">
            {status.checkedUrl} · {status.lastCheckedDate}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {resources.map((res) => (
          <a
            key={res.title}
            href={res.url}
            target="_blank"
            rel="noopener noreferrer"
            className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500 transition-colors flex flex-col justify-between gap-3"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
                  <BookMarked className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                  <span>{res.title}</span>
                </div>
                <ExternalLink className="w-4 h-4 text-slate-400 shrink-0" />
              </div>
              {res.desc && (
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                  {res.desc}
                </p>
              )}
            </div>
            <span className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400">
              {res.badge}
            </span>
          </a>
        ))}
      </div>
    </div>
  );
};
