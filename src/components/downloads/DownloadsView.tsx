import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Database,
  HardDrive,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  deleteContentPack,
  deleteQuranSurahCache,
  getCachedQuranSurahsMeta,
  getContentPacks,
  getStorageBreakdown,
} from '../../services/storage';
import { ContentPackMeta, StorageBreakdown } from '../../types';
import { localizeDigits } from '../../services/prayer-service';
import { getSurahMeta } from '../../data/surahs-meta';
import {
  formatContentPackTitle,
  formatSurahName,
  formatTranslationEditionLabel,
} from '../../services/content/display-labels';

function formatBytes(bytes: number | null): string {
  if (bytes === null || !Number.isFinite(bytes)) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const DownloadsView: React.FC = () => {
  const {
    language,
    ex,
    t,
    accessibilityPrefs,
    navigate,
    handleClearCache,
    handleClearDownloads,
    handlePurgeAllData,
    notify,
  } = useApp();

  const [breakdown, setBreakdown] = useState<StorageBreakdown | null>(null);
  const [quranCached, setQuranCached] = useState<
    Array<{ cacheId: string; translationKey: string; sura: number; version: string; fetchedAt: number; count: number }>
  >([]);
  const [packs, setPacks] = useState<ContentPackMeta[]>([]);
  const [showPurgeConfirm, setShowPurgeConfirm] = useState(false);
  const [busy, setBusy] = useState(false);

  const fmtNum = (n: number | string) =>
    localizeDigits(n, language, accessibilityPrefs.localizedNumerals);

  const loadInfo = async () => {
    const [b, q, p] = await Promise.all([
      getStorageBreakdown(),
      getCachedQuranSurahsMeta(),
      getContentPacks(),
    ]);
    setBreakdown(b);
    setQuranCached(q);
    setPacks(p);
  };

  useEffect(() => {
    loadInfo();
  }, []);

  const handleRemoveSurah = async (cacheId: string) => {
    await deleteQuranSurahCache(cacheId);
    notify(ex.remove, 'info');
    await loadInfo();
  };

  const handleRemovePack = async (packId: string) => {
    await deleteContentPack(packId);
    notify(ex.remove, 'info');
    await loadInfo();
  };

  const onClearPrayerCache = async () => {
    setBusy(true);
    await handleClearCache();
    await loadInfo();
    notify(ex.clearPrayerCacheOnly, 'success');
    setBusy(false);
  };

  const onClearDownloadsOnly = async () => {
    setBusy(true);
    await handleClearDownloads();
    await loadInfo();
    notify(ex.clearDownloadsOnly, 'success');
    setBusy(false);
  };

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
        <h1 className="text-lg sm:text-xl font-bold text-[#131b19] dark:text-[#eef2f0]">{ex.downloadsTitle}</h1>
      </div>

      {/* Storage Overview */}
      <section className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0f1715] border border-[#e6e1d6] dark:border-[#1d2b27] shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold text-[#131b19] dark:text-[#eef2f0]">
            <HardDrive className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            <span>{ex.storageUsedLabel}</span>
          </div>
          <span className="font-mono text-xs text-slate-600 dark:text-slate-300">
            {formatBytes(breakdown?.usageBytes ?? null)}
            {breakdown?.quotaBytes ? ` / ${formatBytes(breakdown.quotaBytes)}` : ''}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          {[
            { label: ex.cachedSchedulesLabel, count: breakdown?.schedulesCount ?? 0 },
            { label: ex.cachedQuranLabel, count: breakdown?.quranSurahsCount ?? 0 },
            { label: ex.cachedBukhariLabel, count: breakdown?.bukhariBooksCount ?? 0 },
            { label: ex.cachedHadeethEncLabel, count: breakdown?.hadeethEncCount ?? 0 },
          ].map((item) => (
            <div
              key={item.label}
              className="p-3 rounded-xl bg-[#f4f0e8]/75 dark:bg-[#13201d] border border-[#e8e2d5] dark:border-[#1d2b27]"
            >
              <div className="text-lg font-bold font-mono tabular-nums text-emerald-800 dark:text-emerald-300">
                {fmtNum(item.count)}
              </div>
              <div className="text-[11px] text-[#57635f] dark:text-[#9aa8a3] mt-0.5 leading-snug">
                {item.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Installed Content Packs */}
      {packs.length > 0 && (
        <section className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <Database className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            <span>{ex.downloaded}</span>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {packs.map((pack) => (
              <div key={pack.packId} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {formatContentPackTitle(pack, language, accessibilityPrefs.localizedNumerals)}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {pack.provider} · {ex.version} {pack.version} · {fmtNum(pack.itemCount)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemovePack(pack.packId)}
                  className="min-h-[38px] px-3 rounded-lg text-xs font-semibold text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                >
                  {ex.remove}
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Cached Quran Surahs */}
      <section className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0f1715] border border-[#e6e1d6] dark:border-[#1d2b27] shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold text-[#131b19] dark:text-[#eef2f0]">
            <BookOpen className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            <span>{ex.cachedQuranLabel}</span>
          </div>
          <button
            type="button"
            onClick={() => navigate('quran')}
            className="min-h-[36px] px-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
          >
            {ex.navQuran}
          </button>
        </div>

        {quranCached.length === 0 ? (
          <p className="text-xs text-[#57635f] dark:text-[#9aa8a3]">{ex.noRecentReading}</p>
        ) : (
          <div className="divide-y divide-[#ece7dc] dark:divide-[#1d2b27]">
            {quranCached.map((item) => {
              const meta = getSurahMeta(item.sura);
              return (
                <div key={item.cacheId} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {fmtNum(item.sura)}. {meta ? formatSurahName(item.sura, language) : String(item.sura)}
                    </span>
                    <span className="block text-[11px] text-slate-500">
                      {formatTranslationEditionLabel(item.translationKey, language, 'short')} · v{item.version} · {fmtNum(item.count)} {ex.ayahsLabel}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveSurah(item.cacheId)}
                    className="min-h-[36px] px-2.5 rounded-lg text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 font-semibold cursor-pointer"
                  >
                    {ex.delete}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Safe Scoped Cleanup Actions */}
      <section className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0f1715] border border-[#e6e1d6] dark:border-[#1d2b27] shadow-xs space-y-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={onClearPrayerCache}
            className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${busy ? 'animate-spin' : ''}`} />
            <span>{ex.clearPrayerCacheOnly}</span>
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={onClearDownloadsOnly}
            className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs font-semibold text-amber-900 dark:text-amber-300 cursor-pointer disabled:opacity-50"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{ex.clearDownloadsOnly}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowPurgeConfirm(true)}
            className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-xs font-semibold text-rose-700 dark:text-rose-400 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{t.purgeAllDataBtn}</span>
          </button>
        </div>
      </section>

      {showPurgeConfirm && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl">
            <h4 className="text-base font-bold text-rose-600 dark:text-rose-400">
              {t.purgeConfirmTitle}
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
              {t.purgeConfirmMessage}
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => setShowPurgeConfirm(false)}
                className="flex-1 min-h-[42px] py-2 text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg cursor-pointer"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={handlePurgeAllData}
                className="flex-1 min-h-[42px] py-2 text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white rounded-lg cursor-pointer"
              >
                {ex.confirm}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
