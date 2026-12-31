import React, { useEffect, useState } from 'react';
import { AppRoute } from '../../types';

/**
 * Delays showing a skeleton briefly so cached or fast loads swap instantaneously
 * without a distracting skeleton flash.
 */
export const DeferredReveal: React.FC<{
  delayMs?: number;
  children: React.ReactNode;
}> = ({ delayMs = 120, children }) => {
  const [visible, setVisible] = useState(delayMs <= 0);

  useEffect(() => {
    if (delayMs <= 0) {
      setVisible(true);
      return;
    }
    const timer = window.setTimeout(() => setVisible(true), delayMs);
    return () => window.clearTimeout(timer);
  }, [delayMs]);

  if (!visible) return null;
  return <div className="animate-soft-fade">{children}</div>;
};

const SkelBlock: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`skel rounded-lg ${className}`} aria-hidden="true" />
);

export const HomeSkeleton: React.FC = () => (
  <div className="w-full flex flex-col gap-2.5 sm:gap-3.5 pb-1" aria-busy="true" aria-live="polite">
    <span className="sr-only">Loading</span>
    {/* DigitalClock */}
    <div className="flex flex-col items-center gap-1.5 py-2">
      <SkelBlock className="h-9 sm:h-11 w-44 rounded-xl" />
      <SkelBlock className="h-3.5 w-52" />
      <SkelBlock className="h-3 w-40" />
    </div>
    {/* CurrentPrayerBanner */}
    <div className="w-full rounded-xl sm:rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
      <div className="flex items-end justify-between gap-3">
        <div className="space-y-2">
          <SkelBlock className="h-3 w-20" />
          <SkelBlock className="h-6 w-36" />
        </div>
        <div className="space-y-2 flex flex-col items-end">
          <SkelBlock className="h-3 w-16" />
          <SkelBlock className="h-6 w-24" />
        </div>
      </div>
      <SkelBlock className="h-1.5 w-full rounded-full" />
    </div>
    {/* PrayerStrip */}
    <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className="h-12 sm:h-16 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-2 flex sm:flex-col items-center justify-between"
        >
          <SkelBlock className="h-3.5 w-14" />
          <SkelBlock className="h-4 w-16" />
        </div>
      ))}
    </div>
    {/* Quick actions */}
    <div className="grid grid-cols-4 gap-1.5 sm:gap-2.5">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="h-[58px] rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center gap-1.5"
        >
          <SkelBlock className="h-4 w-4 rounded-full" />
          <SkelBlock className="h-2.5 w-10" />
        </div>
      ))}
    </div>
    {/* Continue reading */}
    <div className="h-16 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 flex items-center gap-3">
      <SkelBlock className="w-8 h-8 rounded-lg shrink-0" />
      <div className="flex-1 space-y-1.5">
        <SkelBlock className="h-2.5 w-24" />
        <SkelBlock className="h-4 w-40" />
      </div>
      <SkelBlock className="h-8 w-16 rounded-lg shrink-0" />
    </div>
    {/* Companion cards */}
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      <div className="h-36 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-2.5">
        <SkelBlock className="h-3.5 w-28" />
        <SkelBlock className="h-5 w-44" />
        <SkelBlock className="h-10 w-full rounded-xl" />
      </div>
      <div className="h-36 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-2.5">
        <SkelBlock className="h-3.5 w-28" />
        <SkelBlock className="h-4 w-full" />
        <SkelBlock className="h-4 w-5/6" />
      </div>
    </div>
  </div>
);

export const QuranIndexSkeleton: React.FC = () => (
  <div className="w-full max-w-5xl mx-auto flex flex-col gap-4 pb-20" aria-busy="true" aria-live="polite">
    <span className="sr-only">Loading</span>
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
      <div className="space-y-2">
        <SkelBlock className="h-7 w-40" />
        <SkelBlock className="h-3.5 w-60 max-w-full" />
      </div>
      <SkelBlock className="h-10 w-36 rounded-xl" />
    </div>
    <div className="flex gap-2">
      <SkelBlock className="h-11 flex-1 rounded-xl" />
      <SkelBlock className="h-11 w-28 rounded-xl" />
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
      {Array.from({ length: 9 }).map((_, i) => (
        <div
          key={i}
          className="h-[68px] rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3.5 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <SkelBlock className="w-8 h-8 rounded-lg shrink-0" />
            <div className="space-y-1.5 flex-1">
              <SkelBlock className="h-3.5 w-28" />
              <SkelBlock className="h-2.5 w-20" />
            </div>
          </div>
          <SkelBlock className="h-5 w-14 rounded-md shrink-0" />
        </div>
      ))}
    </div>
  </div>
);

export const QuranAyahsSkeleton: React.FC<{ count?: number }> = ({ count = 3 }) => (
  <div className="flex flex-col gap-3" aria-busy="true" aria-live="polite">
    <span className="sr-only">Loading</span>
    {Array.from({ length: count }).map((_, i) => (
      <div
        key={i}
        className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-6 space-y-4"
      >
        <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
          <SkelBlock className="h-4 w-12" />
          <div className="flex gap-1.5">
            <SkelBlock className="h-8 w-8 rounded-lg" />
            <SkelBlock className="h-8 w-8 rounded-lg" />
          </div>
        </div>
        <div className="flex flex-col items-end gap-2">
          <SkelBlock className="h-6 w-11/12" />
          <SkelBlock className="h-6 w-3/4" />
        </div>
        <div className="space-y-2 pt-1">
          <SkelBlock className="h-4 w-full" />
          <SkelBlock className="h-4 w-5/6" />
        </div>
      </div>
    ))}
  </div>
);

export const HadithSkeleton: React.FC = () => (
  <div className="w-full flex flex-col gap-3 pb-20" aria-busy="true" aria-live="polite">
    <span className="sr-only">Loading</span>
    <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
      {Array.from({ length: 4 }).map((_, i) => (
        <SkelBlock key={i} className="h-8 rounded-lg" />
      ))}
    </div>
    <div className="flex gap-2">
      <SkelBlock className="h-10 flex-1 rounded-xl" />
      <SkelBlock className="h-10 w-10 rounded-xl shrink-0" />
      <SkelBlock className="h-10 w-24 rounded-xl shrink-0" />
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
      {Array.from({ length: 2 }).map((_, i) => (
        <div
          key={i}
          className="h-28 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5 space-y-2"
        >
          <SkelBlock className="h-3 w-28" />
          <SkelBlock className="h-4 w-full" />
          <SkelBlock className="h-4 w-2/3" />
        </div>
      ))}
    </div>
    <div className="space-y-2">
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className="h-14 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3.5 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <SkelBlock className="w-7 h-7 rounded-lg shrink-0" />
            <div className="space-y-1.5 flex-1">
              <SkelBlock className="h-3.5 w-44 max-w-full" />
              <SkelBlock className="h-2.5 w-24" />
            </div>
          </div>
          <SkelBlock className="h-4 w-4 rounded shrink-0" />
        </div>
      ))}
    </div>
  </div>
);

export const HadeethEncCategoriesSkeleton: React.FC = () => (
  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" aria-busy="true" aria-live="polite">
    <span className="sr-only">Loading</span>
    {Array.from({ length: 8 }).map((_, i) => (
      <div
        key={i}
        className="h-[60px] px-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3"
      >
        <div className="flex items-center gap-2.5 flex-1 min-w-0">
          <SkelBlock className="w-4 h-4 rounded shrink-0" />
          <SkelBlock className="h-3.5 w-36 max-w-full" />
        </div>
        <SkelBlock className="h-3.5 w-8 shrink-0" />
      </div>
    ))}
  </div>
);

export const HadeethEncListSkeleton: React.FC = () => (
  <div className="space-y-2" aria-busy="true" aria-live="polite">
    <span className="sr-only">Loading</span>
    {Array.from({ length: 6 }).map((_, i) => (
      <div
        key={i}
        className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2"
      >
        <SkelBlock className="h-3 w-24" />
        <SkelBlock className="h-4 w-11/12" />
        <SkelBlock className="h-4 w-2/3" />
      </div>
    ))}
  </div>
);

export const BukhariReaderSkeleton: React.FC = () => (
  <div className="space-y-4" aria-busy="true" aria-live="polite">
    <span className="sr-only">Loading</span>
    {Array.from({ length: 3 }).map((_, i) => (
      <div
        key={i}
        className="p-4 sm:p-5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-3"
      >
        <div className="flex items-center justify-between">
          <SkelBlock className="h-3.5 w-28" />
          <SkelBlock className="h-7 w-7 rounded-lg" />
        </div>
        <div className="flex flex-col items-end gap-2">
          <SkelBlock className="h-5 w-11/12" />
          <SkelBlock className="h-5 w-4/5" />
        </div>
        <div className="space-y-1.5 pt-1">
          <SkelBlock className="h-3.5 w-full" />
          <SkelBlock className="h-3.5 w-5/6" />
        </div>
      </div>
    ))}
  </div>
);

export const DuaSkeleton: React.FC = () => (
  <div className="w-full flex flex-col gap-3 pb-20" aria-busy="true" aria-live="polite">
    <span className="sr-only">Loading</span>
    <div className="flex items-center gap-1.5">
      <div className="flex-1 grid grid-cols-4 gap-0.5 p-0.5 rounded-xl bg-slate-200/75 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
        {Array.from({ length: 4 }).map((_, i) => (
          <SkelBlock key={i} className="h-[34px] rounded-lg" />
        ))}
      </div>
      <SkelBlock className="h-9 w-9 rounded-xl shrink-0" />
    </div>
    <div className="flex items-center gap-1.5">
      <SkelBlock className="h-8 w-28 rounded-xl" />
      <SkelBlock className="h-8 w-20 rounded-xl" />
      <SkelBlock className="h-8 w-20 rounded-xl" />
      <SkelBlock className="h-8 w-20 rounded-xl" />
    </div>
    {Array.from({ length: 3 }).map((_, row) => (
      <div key={row} className="space-y-2">
        <SkelBlock className="h-3.5 w-32" />
        <div className="flex gap-2 overflow-hidden sm:grid sm:grid-cols-3 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="w-[104px] sm:w-auto shrink-0 h-[82px] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 flex flex-col justify-between"
            >
              <SkelBlock className="w-5 h-5 rounded-md" />
              <div className="space-y-1">
                <SkelBlock className="h-3 w-16" />
                <SkelBlock className="h-2.5 w-8" />
              </div>
            </div>
          ))}
        </div>
      </div>
    ))}
  </div>
);

export const MoreSkeleton: React.FC = () => (
  <div className="w-full max-w-3xl mx-auto flex flex-col gap-5 pb-24 md:pb-10" aria-busy="true" aria-live="polite">
    <span className="sr-only">Loading</span>
    <SkelBlock className="h-7 w-24 mx-1" />
    {[3, 2, 1, 2, 4].map((rowCount, gIdx) => (
      <section key={gIdx} className="flex flex-col gap-1.5">
        <SkelBlock className="h-3 w-28 mx-1" />
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
          {Array.from({ length: rowCount }).map((_, rIdx) => (
            <div
              key={rIdx}
              className="px-4 py-3.5 min-h-[52px] flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <SkelBlock className="w-4 h-4 rounded shrink-0" />
                <div className="space-y-1.5 flex-1">
                  <SkelBlock className="h-3.5 w-36 max-w-full" />
                  {gIdx === 0 && <SkelBlock className="h-2.5 w-24" />}
                </div>
              </div>
              <SkelBlock className="w-4 h-4 rounded shrink-0" />
            </div>
          ))}
        </div>
      </section>
    ))}
  </div>
);

export const SettingsSkeleton: React.FC = () => (
  <div className="w-full flex flex-col gap-5 pb-24" aria-busy="true" aria-live="polite">
    <span className="sr-only">Loading</span>
    {/* Language card */}
    <section className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
      <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
        <SkelBlock className="w-4 h-4 rounded" />
        <SkelBlock className="h-4 w-32" />
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <SkelBlock key={i} className="h-[54px] rounded-xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <SkelBlock className="h-12 rounded-xl" />
        <SkelBlock className="h-12 rounded-xl" />
      </div>
    </section>
    {/* Appearance & Accessibility card */}
    <section className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
      <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
        <SkelBlock className="w-4 h-4 rounded" />
        <SkelBlock className="h-4 w-44" />
      </div>
      <div className="grid grid-cols-3 gap-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <SkelBlock key={i} className="h-11 rounded-xl" />
        ))}
      </div>
      <div className="grid grid-cols-4 gap-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <SkelBlock key={i} className="h-10 rounded-xl" />
        ))}
      </div>
      <div className="space-y-2.5">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-[52px] px-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3"
          >
            <SkelBlock className="h-3.5 w-36" />
            <SkelBlock className="w-12 h-7 rounded-full shrink-0" />
          </div>
        ))}
      </div>
    </section>
    {/* Location card */}
    <section className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
      <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
        <SkelBlock className="w-4 h-4 rounded" />
        <SkelBlock className="h-4 w-40" />
      </div>
      <SkelBlock className="h-20 rounded-xl" />
      <SkelBlock className="h-11 rounded-xl" />
      <SkelBlock className="h-11 rounded-xl" />
    </section>
  </div>
);

export const CalendarTableSkeleton: React.FC = () => (
  <div className="p-3 space-y-2" aria-busy="true" aria-live="polite">
    <span className="sr-only">Loading</span>
    {Array.from({ length: 10 }).map((_, i) => (
      <div key={i} className="grid grid-cols-8 gap-2 items-center py-1.5">
        <SkelBlock className="h-3.5 col-span-2" />
        <SkelBlock className="h-3.5" />
        <SkelBlock className="h-3.5" />
        <SkelBlock className="h-3.5" />
        <SkelBlock className="h-3.5" />
        <SkelBlock className="h-3.5" />
        <SkelBlock className="h-3.5" />
      </div>
    ))}
  </div>
);

export const CalendarSkeleton: React.FC = () => (
  <div className="w-full flex flex-col gap-4 pb-20" aria-busy="true" aria-live="polite">
    <span className="sr-only">Loading</span>
    <div className="flex items-center justify-between gap-2">
      <SkelBlock className="h-7 w-44" />
      <div className="flex gap-2">
        <SkelBlock className="h-9 w-16 rounded-lg" />
        <SkelBlock className="h-9 w-16 rounded-lg" />
      </div>
    </div>
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
      <CalendarTableSkeleton />
    </div>
  </div>
);

export const DownloadsSkeleton: React.FC = () => (
  <div className="w-full flex flex-col gap-4 pb-24" aria-busy="true" aria-live="polite">
    <span className="sr-only">Loading</span>
    <div className="flex items-center gap-3">
      <SkelBlock className="w-[42px] h-[42px] rounded-xl" />
      <SkelBlock className="h-6 w-36" />
    </div>
    <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
      <SkelBlock className="h-4 w-32" />
      <SkelBlock className="h-2.5 w-full rounded-full" />
      <div className="grid grid-cols-2 gap-2">
        <SkelBlock className="h-14 rounded-xl" />
        <SkelBlock className="h-14 rounded-xl" />
      </div>
    </div>
    <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5">
      {Array.from({ length: 3 }).map((_, i) => (
        <SkelBlock key={i} className="h-12 rounded-xl" />
      ))}
    </div>
  </div>
);

export const LibrarySkeleton: React.FC = () => (
  <div className="w-full flex flex-col gap-4 pb-24" aria-busy="true" aria-live="polite">
    <span className="sr-only">Loading</span>
    <div className="flex items-center gap-3">
      <SkelBlock className="w-[42px] h-[42px] rounded-xl" />
      <SkelBlock className="h-6 w-40" />
    </div>
    <SkelBlock className="h-20 rounded-2xl" />
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="h-32 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between"
        >
          <div className="space-y-2">
            <SkelBlock className="h-4 w-32" />
            <SkelBlock className="h-3 w-full" />
          </div>
          <SkelBlock className="h-3 w-20" />
        </div>
      ))}
    </div>
  </div>
);

export const GenericPageSkeleton: React.FC = () => (
  <div className="w-full max-w-3xl mx-auto flex flex-col gap-4 pb-24" aria-busy="true" aria-live="polite">
    <span className="sr-only">Loading</span>
    <div className="flex items-center gap-3">
      <SkelBlock className="w-[42px] h-[42px] rounded-xl" />
      <SkelBlock className="h-6 w-44" />
    </div>
    <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
      <SkelBlock className="h-4 w-2/3" />
      <SkelBlock className="h-3.5 w-full" />
      <SkelBlock className="h-3.5 w-11/12" />
      <SkelBlock className="h-3.5 w-4/5" />
    </div>
    <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
      <SkelBlock className="h-4 w-1/2" />
      <SkelBlock className="h-3.5 w-full" />
      <SkelBlock className="h-3.5 w-3/4" />
    </div>
  </div>
);

export const RouteSkeleton: React.FC<{ route: AppRoute }> = ({ route }) => {
  switch (route) {
    case 'home':
      return <HomeSkeleton />;
    case 'quran':
      return <QuranIndexSkeleton />;
    case 'hadith':
      return <HadithSkeleton />;
    case 'dua':
      return <DuaSkeleton />;
    case 'more':
      return <MoreSkeleton />;
    case 'settings':
      return <SettingsSkeleton />;
    case 'calendar':
      return <CalendarSkeleton />;
    case 'downloads':
      return <DownloadsSkeleton />;
    case 'library':
      return <LibrarySkeleton />;
    default:
      return <GenericPageSkeleton />;
  }
};
