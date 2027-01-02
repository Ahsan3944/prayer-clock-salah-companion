import { getDuaById } from '../../data/dua-library';
import { getEducationItemById } from '../../data/education-hierarchy';

export type SavedEntryKind = 'amal' | 'education' | 'tasbih' | 'dua';
export type SavedFilterKind = 'all' | 'amal' | 'education' | 'tasbih';

export interface SavedOrderEntry {
  id: string;
  kind: SavedEntryKind;
  addedAt: number;
}

export const SAVED_ORDER_STORAGE_KEY = 'prayer_clock_saved_order_v1';
export const SAVED_ORDER_EVENT = 'prayer-clock-saved-order-updated';

function safeLocalStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' && window.localStorage ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function isValidSavedKind(val: unknown): val is SavedEntryKind {
  return val === 'amal' || val === 'education' || val === 'tasbih' || val === 'dua';
}

export function inferSavedKind(id: string): SavedEntryKind | null {
  if (!id || typeof id !== 'string') return null;
  if (id.startsWith('amal:')) return 'amal';
  if (id.startsWith('tasbih:')) return 'tasbih';
  if (id.startsWith('edu_')) return 'education';
  if (getDuaById(id)) return 'dua';
  if (getEducationItemById(id)) return 'education';
  return null;
}

export function readSavedOrder(): SavedOrderEntry[] {
  const storage = safeLocalStorage();
  if (!storage) return [];
  try {
    const raw = storage.getItem(SAVED_ORDER_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const out: SavedOrderEntry[] = [];
    for (const item of parsed) {
      if (!item || typeof item !== 'object') continue;
      const id = typeof (item as SavedOrderEntry).id === 'string' ? (item as SavedOrderEntry).id.trim() : '';
      const kind = (item as SavedOrderEntry).kind;
      const addedAt = typeof (item as SavedOrderEntry).addedAt === 'number' ? (item as SavedOrderEntry).addedAt : 0;
      if (!id || !isValidSavedKind(kind) || seen.has(id)) continue;
      seen.add(id);
      out.push({ id, kind, addedAt });
    }
    return out;
  } catch {
    return [];
  }
}

export function writeSavedOrder(entries: SavedOrderEntry[]): void {
  const storage = safeLocalStorage();
  if (!storage) return;
  try {
    // Always dedupe by canonical id while preserving order
    const seen = new Set<string>();
    const clean: SavedOrderEntry[] = [];
    for (const e of entries) {
      if (!e.id || seen.has(e.id)) continue;
      seen.add(e.id);
      clean.push(e);
    }
    storage.setItem(SAVED_ORDER_STORAGE_KEY, JSON.stringify(clean));
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      window.dispatchEvent(new CustomEvent(SAVED_ORDER_EVENT));
    }
  } catch {
    // ignore storage quota errors gracefully
  }
}

/**
 * Gracefully merges existing legacy AppContext `bookmarks: string[]` IDs with the
 * ordered unified store without duplicates and without removing any existing order.
 */
export function mergeSavedEntriesWithLegacyBookmarks(
  savedOrder: SavedOrderEntry[],
  legacyBookmarkIds: string[]
): SavedOrderEntry[] {
  const seen = new Set<string>();
  const result: SavedOrderEntry[] = [];
  for (const entry of savedOrder) {
    if (!entry.id || seen.has(entry.id)) continue;
    seen.add(entry.id);
    result.push(entry);
  }
  const now = Date.now();
  for (const id of legacyBookmarkIds) {
    if (!id || seen.has(id)) continue;
    const inferred = inferSavedKind(id);
    if (!inferred) continue;
    seen.add(id);
    result.push({ id, kind: inferred, addedAt: now });
  }
  return result;
}

export function hasSavedEntry(entries: SavedOrderEntry[], id: string): boolean {
  return entries.some((e) => e.id === id);
}

export function toggleSavedEntry(
  entries: SavedOrderEntry[],
  id: string,
  kind: SavedEntryKind,
  now: number = Date.now()
): { entries: SavedOrderEntry[]; saved: boolean } {
  const idx = entries.findIndex((e) => e.id === id);
  if (idx >= 0) {
    const next = entries.filter((e) => e.id !== id);
    return { entries: next, saved: false };
  }
  return {
    entries: [{ id, kind, addedAt: now }, ...entries],
    saved: true,
  };
}

export function removeSavedEntry(entries: SavedOrderEntry[], id: string): SavedOrderEntry[] {
  return entries.filter((e) => e.id !== id);
}

export function moveSavedEntry(
  entries: SavedOrderEntry[],
  fromIndex: number,
  toIndex: number
): SavedOrderEntry[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= entries.length ||
    toIndex >= entries.length ||
    fromIndex === toIndex
  ) {
    return entries;
  }
  const next = entries.slice();
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export function moveSavedEntryById(
  entries: SavedOrderEntry[],
  id: string,
  delta: -1 | 1
): SavedOrderEntry[] {
  const idx = entries.findIndex((e) => e.id === id);
  if (idx < 0) return entries;
  return moveSavedEntry(entries, idx, idx + delta);
}

/**
 * Reorders items while respecting an active filtered subset so other saved items stay
 * anchored cleanly in their relative positions.
 */
export function reorderSubsetInFullList(
  entries: SavedOrderEntry[],
  visibleIds: string[],
  fromVisibleIdx: number,
  toVisibleIdx: number
): SavedOrderEntry[] {
  if (
    fromVisibleIdx < 0 ||
    toVisibleIdx < 0 ||
    fromVisibleIdx >= visibleIds.length ||
    toVisibleIdx >= visibleIds.length ||
    fromVisibleIdx === toVisibleIdx
  ) {
    return entries;
  }
  const fromId = visibleIds[fromVisibleIdx];
  const toId = visibleIds[toVisibleIdx];
  const fromFullIdx = entries.findIndex((e) => e.id === fromId);
  const toFullIdx = entries.findIndex((e) => e.id === toId);
  if (fromFullIdx < 0 || toFullIdx < 0) return entries;
  return moveSavedEntry(entries, fromFullIdx, toFullIdx);
}

export function filterSavedEntries(
  entries: SavedOrderEntry[],
  filter: SavedFilterKind
): SavedOrderEntry[] {
  if (filter === 'all') return entries;
  if (filter === 'amal') {
    return entries.filter((e) => e.kind === 'amal' || e.kind === 'dua');
  }
  return entries.filter((e) => e.kind === filter);
}

/** Convenience mutation that reads + toggles + writes immediately. */
export function toggleUnifiedSaved(id: string, kind: SavedEntryKind): boolean {
  const current = readSavedOrder();
  const { entries, saved } = toggleSavedEntry(current, id, kind);
  writeSavedOrder(entries);
  return saved;
}
