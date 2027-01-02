import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Bookmark,
  Clock,
  GripVertical,
  Trash2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DUA_LIBRARY, getDuaById } from '../../data/dua-library';
import {
  getEducationItemById,
  resolveEducationItemSubtitle,
  resolveEducationItemTitle,
} from '../../data/education-hierarchy';
import { getAmalExtraPracticeById } from '../../data/amal-categories';
import { DUA_UI_STRINGS } from '../../localization/dua-strings';
import { localizeDigits } from '../../services/prayer-service';
import {
  SAVED_ORDER_EVENT,
  SavedFilterKind,
  SavedOrderEntry,
  filterSavedEntries,
  mergeSavedEntriesWithLegacyBookmarks,
  readSavedOrder,
  removeSavedEntry,
  reorderSubsetInFullList,
  writeSavedOrder,
} from '../../services/storage/saved-order';
import { buildTasbihPresets } from './TasbihTab';

interface SavedTabProps {
  recentIds: string[];
  onOpenDua: (id: string) => void;
  onOpenAmalPractice?: (practiceId: string) => void;
  onOpenEducationItem?: (eduId: string) => void;
  onOpenTasbihPreset?: (presetId: string) => void;
}

interface ResolvedSavedItem {
  entry: SavedOrderEntry;
  title: string;
  subtitle: string;
  sourceLabel: string;
  onOpen: () => void;
}

export const SavedTab: React.FC<SavedTabProps> = ({
  recentIds,
  onOpenDua,
  onOpenAmalPractice,
  onOpenEducationItem,
  onOpenTasbihPreset,
}) => {
  const { language, accessibilityPrefs, bookmarks, handleToggleBookmark } = useApp();
  const ds = DUA_UI_STRINGS[language] || DUA_UI_STRINGS.en;
  const fmtNum = (n: number | string) =>
    localizeDigits(n, language, accessibilityPrefs.localizedNumerals);

  const [filter, setFilter] = useState<SavedFilterKind>('all');
  const [savedOrderVersion, setSavedOrderVersion] = useState(0);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const rowRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const dragPointerIdRef = useRef<number | null>(null);
  const dragStartIndexRef = useRef<number | null>(null);

  useEffect(() => {
    const onUpdate = () => setSavedOrderVersion((v) => v + 1);
    window.addEventListener(SAVED_ORDER_EVENT, onUpdate);
    return () => window.removeEventListener(SAVED_ORDER_EVENT, onUpdate);
  }, []);

  const tasbihPresets = useMemo(
    () => buildTasbihPresets(language, fmtNum),
    [language, accessibilityPrefs.localizedNumerals]
  );

  // Gracefully merge any existing legacy bookmarks without modifying IndexedDB
  const allEntries = useMemo(() => {
    void savedOrderVersion;
    return mergeSavedEntriesWithLegacyBookmarks(readSavedOrder(), bookmarks);
  }, [savedOrderVersion, bookmarks]);

  const resolvedAll = useMemo<ResolvedSavedItem[]>(() => {
    const out: ResolvedSavedItem[] = [];
    for (const entry of allEntries) {
      if (entry.kind === 'dua') {
        const dua = getDuaById(entry.id);
        if (!dua) continue;
        out.push({
          entry,
          title: dua.title[language] || dua.title.en,
          subtitle: dua.reference,
          sourceLabel: ds.sourceDua,
          onOpen: () => onOpenDua(dua.id),
        });
      } else if (entry.kind === 'amal') {
        const practice = getAmalExtraPracticeById(entry.id);
        if (!practice) continue;
        out.push({
          entry,
          title: practice.title[language] || practice.title.en,
          subtitle: practice.reference,
          sourceLabel: ds.sourceAmal,
          onOpen: () => onOpenAmalPractice?.(practice.id),
        });
      } else if (entry.kind === 'education') {
        const edu = getEducationItemById(entry.id);
        if (!edu) continue;
        out.push({
          entry,
          title: resolveEducationItemTitle(edu, language),
          subtitle: resolveEducationItemSubtitle(edu, language),
          sourceLabel: ds.sourceEducation,
          onOpen: () => onOpenEducationItem?.(edu.id),
        });
      } else if (entry.kind === 'tasbih') {
        const preset = tasbihPresets.find((p) => p.id === entry.id);
        if (!preset) continue;
        out.push({
          entry,
          title: preset.title,
          subtitle: preset.subtitle,
          sourceLabel: ds.sourceTasbih,
          onOpen: () => onOpenTasbihPreset?.(preset.id),
        });
      }
    }
    return out;
  }, [
    allEntries,
    language,
    ds.sourceDua,
    ds.sourceAmal,
    ds.sourceEducation,
    ds.sourceTasbih,
    tasbihPresets,
    onOpenDua,
    onOpenAmalPractice,
    onOpenEducationItem,
    onOpenTasbihPreset,
  ]);

  const visibleEntries = useMemo(() => {
    const allowedIds = new Set(filterSavedEntries(allEntries, filter).map((e) => e.id));
    return resolvedAll.filter((item) => allowedIds.has(item.entry.id));
  }, [resolvedAll, allEntries, filter]);

  const filterCounts = useMemo(
    () => ({
      all: resolvedAll.length,
      amal: resolvedAll.filter((r) => r.entry.kind === 'amal' || r.entry.kind === 'dua').length,
      education: resolvedAll.filter((r) => r.entry.kind === 'education').length,
      tasbih: resolvedAll.filter((r) => r.entry.kind === 'tasbih').length,
    }),
    [resolvedAll]
  );

  const persistOrder = (nextEntries: SavedOrderEntry[]) => {
    writeSavedOrder(nextEntries);
    setSavedOrderVersion((v) => v + 1);
  };

  const handleRemove = (item: ResolvedSavedItem) => {
    const { id, kind } = item.entry;
    if (kind === 'dua' && bookmarks.includes(id)) {
      handleToggleBookmark(id, 'dua');
    }
    persistOrder(removeSavedEntry(allEntries, id));
  };

  const handleMoveVisible = (visibleIdx: number, delta: -1 | 1) => {
    const targetIdx = visibleIdx + delta;
    if (targetIdx < 0 || targetIdx >= visibleEntries.length) return;
    const visibleIds = visibleEntries.map((v) => v.entry.id);
    const next = reorderSubsetInFullList(allEntries, visibleIds, visibleIdx, targetIdx);
    persistOrder(next);
  };

  const handleHandlePointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    itemId: string,
    visibleIdx: number
  ) => {
    if (visibleEntries.length < 2) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragPointerIdRef.current = e.pointerId;
    dragStartIndexRef.current = visibleIdx;
    setDraggingId(itemId);
    setDragOverId(itemId);
  };

  const handleHandlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (dragPointerIdRef.current !== e.pointerId || dragStartIndexRef.current === null) return;
    const clientY = e.clientY;
    let hoveredId: string | null = null;
    for (const item of visibleEntries) {
      const el = rowRefs.current.get(item.entry.id);
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (clientY >= rect.top && clientY <= rect.bottom) {
        hoveredId = item.entry.id;
        break;
      }
    }
    if (hoveredId && hoveredId !== dragOverId) {
      setDragOverId(hoveredId);
    }
  };

  const handleHandlePointerEnd = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (dragPointerIdRef.current !== e.pointerId) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if already released
    }
    const startIdx = dragStartIndexRef.current;
    const targetId = dragOverId;
    dragPointerIdRef.current = null;
    dragStartIndexRef.current = null;
    setDraggingId(null);
    setDragOverId(null);

    if (startIdx === null || !targetId) return;
    const visibleIds = visibleEntries.map((v) => v.entry.id);
    const targetIdx = visibleIds.indexOf(targetId);
    if (targetIdx >= 0 && targetIdx !== startIdx) {
      const next = reorderSubsetInFullList(allEntries, visibleIds, startIdx, targetIdx);
      persistOrder(next);
    }
  };

  const handleHandleKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    visibleIdx: number
  ) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      handleMoveVisible(visibleIdx, -1);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      handleMoveVisible(visibleIdx, 1);
    }
  };

  const recentDuas = recentIds
    .map((id) => DUA_LIBRARY.find((d) => d.id === id))
    .filter((d): d is NonNullable<typeof d> => Boolean(d));
  const continueDua = recentDuas[0];

  const filterChips: Array<{ id: SavedFilterKind; label: string; count: number }> = [
    { id: 'all', label: ds.savedFilterAll, count: filterCounts.all },
    { id: 'amal', label: ds.savedFilterAmal, count: filterCounts.amal },
    { id: 'education', label: ds.savedFilterEducation, count: filterCounts.education },
    { id: 'tasbih', label: ds.savedFilterTasbih, count: filterCounts.tasbih },
  ];

  return (
    <div className="space-y-5">
      {/* Continue Reading */}
      {continueDua && (
        <button
          type="button"
          onClick={() => onOpenDua(continueDua.id)}
          className="w-full p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-900/60 flex items-center justify-between gap-3 text-start cursor-pointer hover:bg-emerald-50 dark:hover:bg-emerald-950/50 transition-colors"
        >
          <div className="min-w-0">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-400">
              {ds.continueReading}
            </span>
            <p className="text-sm font-bold text-slate-900 dark:text-white truncate mt-0.5">
              {continueDua.title[language] || continueDua.title.en}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400 truncate">
              {continueDua.reference}
            </p>
          </div>
          <ArrowRight className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 rtl:rotate-180" />
        </button>
      )}

      {/* Unified Saved Items with Source Filters + Drag/Button/Keyboard Reorder */}
      <section className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <Bookmark className="w-3.5 h-3.5" />
            <span>
              {ds.tabSaved} ({fmtNum(filterCounts.all)})
            </span>
          </div>
        </div>

        {/* Filter Chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          {filterChips.map((chip) => {
            const active = filter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(chip.id)}
                className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-emerald-800 text-white border-emerald-700'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {chip.label} ({fmtNum(chip.count)})
              </button>
            );
          })}
        </div>

        {visibleEntries.length > 1 && (
          <p className="text-[11px] text-slate-500 dark:text-slate-400 px-0.5">
            {ds.dragReorderHint}
          </p>
        )}

        {visibleEntries.length === 0 ? (
          <div className="p-6 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
            {ds.noFavorites}
          </div>
        ) : (
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
            {visibleEntries.map((item, idx) => {
              const isDragging = draggingId === item.entry.id;
              const isDragTarget = dragOverId === item.entry.id && draggingId !== item.entry.id;
              return (
                <div
                  key={item.entry.id}
                  ref={(el) => {
                    if (el) rowRefs.current.set(item.entry.id, el);
                    else rowRefs.current.delete(item.entry.id);
                  }}
                  className={`px-2.5 sm:px-3.5 py-3 flex items-center gap-2 transition-colors ${
                    isDragging
                      ? 'bg-emerald-50/90 dark:bg-emerald-950/50 opacity-85'
                      : isDragTarget
                      ? 'border-t-2 border-t-emerald-500 bg-slate-50 dark:bg-slate-800/70'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  {/* Touch / Mouse / Keyboard Drag Handle */}
                  <button
                    type="button"
                    aria-label={`${item.title} — ${ds.dragReorderHint}`}
                    onPointerDown={(e) => handleHandlePointerDown(e, item.entry.id, idx)}
                    onPointerMove={handleHandlePointerMove}
                    onPointerUp={handleHandlePointerEnd}
                    onPointerCancel={handleHandlePointerEnd}
                    onKeyDown={(e) => handleHandleKeyDown(e, idx)}
                    className="min-h-[40px] min-w-[30px] inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 touch-none cursor-grab active:cursor-grabbing shrink-0"
                  >
                    <GripVertical className="w-4 h-4" />
                  </button>

                  {/* Deep Link Row Content */}
                  <button
                    type="button"
                    onClick={item.onOpen}
                    className="min-w-0 flex-1 text-start cursor-pointer space-y-0.5"
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-900/60">
                        {item.sourceLabel}
                      </span>
                      <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {item.title}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {item.subtitle}
                    </div>
                  </button>

                  {/* Accessible Reorder Up/Down + Remove Controls */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMoveVisible(idx, -1)}
                      aria-label={`${ds.moveUpLabel}: ${item.title}`}
                      className="min-h-[34px] min-w-[32px] inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === visibleEntries.length - 1}
                      onClick={() => handleMoveVisible(idx, 1)}
                      aria-label={`${ds.moveDownLabel}: ${item.title}`}
                      className="min-h-[34px] min-w-[32px] inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemove(item)}
                      aria-label={`${ds.removeSavedLabel}: ${item.title}`}
                      className="min-h-[34px] min-w-[32px] inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Recently Read */}
      <section className="space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-0.5">
          <Clock className="w-3.5 h-3.5" />
          <span>{ds.recentlyRead}</span>
        </div>
        {recentDuas.length === 0 ? (
          <div className="p-6 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
            {ds.noRecent}
          </div>
        ) : (
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
            {recentDuas.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => onOpenDua(d.id)}
                className="w-full px-4 py-3 flex items-center justify-between gap-3 text-start hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                    {d.title[language] || d.title.en}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {d.reference}
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 shrink-0 rtl:rotate-180" />
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
