import { JUZ_STARTS } from '../../data/surahs-meta';

export interface ScrollSnapshot {
  key: string;
  scrollY: number;
  anchorId?: string;
  anchorOffset?: number;
  meta?: Record<string, string | number | boolean | undefined>;
  updatedAt: number;
}

const SESSION_PREFIX = 'salah_scroll_';
const memoryStore = new Map<string, ScrollSnapshot>();

export function saveScrollSnapshot(key: string, snapshot: Omit<ScrollSnapshot, 'key' | 'updatedAt'>): void {
  const entry: ScrollSnapshot = {
    key,
    ...snapshot,
    updatedAt: Date.now(),
  };
  memoryStore.set(key, entry);
  if (typeof window !== 'undefined' && window.sessionStorage) {
    try {
      window.sessionStorage.setItem(`${SESSION_PREFIX}${key}`, JSON.stringify(entry));
    } catch {
      // ignore quota errors
    }
  }
}

export function getScrollSnapshot(key: string): ScrollSnapshot | null {
  const mem = memoryStore.get(key);
  if (mem) return mem;
  if (typeof window !== 'undefined' && window.sessionStorage) {
    try {
      const raw = window.sessionStorage.getItem(`${SESSION_PREFIX}${key}`);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as ScrollSnapshot;
      if (parsed && typeof parsed.scrollY === 'number') {
        memoryStore.set(key, parsed);
        return parsed;
      }
    } catch {
      return null;
    }
  }
  return null;
}

export function captureWindowScroll(
  key: string,
  options?: { anchorSelector?: string; meta?: Record<string, string | number | boolean | undefined> }
): ScrollSnapshot {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { key, scrollY: 0, updatedAt: Date.now() };
  }
  const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
  let anchorId: string | undefined;
  let anchorOffset: number | undefined;

  if (options?.anchorSelector) {
    const candidates = document.querySelectorAll<HTMLElement>(options.anchorSelector);
    for (const el of candidates) {
      const rect = el.getBoundingClientRect();
      if (rect.bottom >= 80 && el.id) {
        anchorId = el.id;
        anchorOffset = Math.round(rect.top);
        break;
      }
    }
  }

  const snap: ScrollSnapshot = {
    key,
    scrollY,
    anchorId,
    anchorOffset,
    meta: options?.meta,
    updatedAt: Date.now(),
  };
  saveScrollSnapshot(key, snap);
  return snap;
}

/**
 * Restores a previously saved anchor or scrollY position after async content renders.
 * Uses bounded requestAnimationFrame retries (no arbitrary long setTimeout loops).
 */
export function restoreScrollSnapshot(
  key: string,
  options?: { maxAttempts?: number; preferAnchor?: boolean }
): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => {};
  }
  const snap = getScrollSnapshot(key);
  if (!snap) return () => {};

  const maxAttempts = options?.maxAttempts ?? 12;
  const preferAnchor = options?.preferAnchor ?? true;
  let cancelled = false;
  let rafId = 0;
  let attempt = 0;

  const tryRestore = () => {
    if (cancelled) return;
    attempt += 1;

    if (preferAnchor && snap.anchorId) {
      const el = document.getElementById(snap.anchorId);
      if (el) {
        const rect = el.getBoundingClientRect();
        const targetOffset = snap.anchorOffset ?? 120;
        const delta = rect.top - targetOffset;
        window.scrollTo({ top: Math.max(0, window.scrollY + delta), behavior: 'auto' });
        return;
      }
    }

    const docHeight = document.documentElement.scrollHeight;
    if (docHeight >= snap.scrollY || attempt >= maxAttempts) {
      window.scrollTo({ top: Math.max(0, snap.scrollY), behavior: 'auto' });
      return;
    }

    rafId = window.requestAnimationFrame(tryRestore);
  };

  rafId = window.requestAnimationFrame(tryRestore);
  return () => {
    cancelled = true;
    if (rafId) window.cancelAnimationFrame(rafId);
  };
}

/**
 * Returns the exact Juz (1-30) containing a given (surah, ayah) coordinate
 * using verified canonical Juz boundaries.
 */
export function getJuzForAyah(sura: number, aya: number): number {
  let matched = 1;
  for (const entry of JUZ_STARTS) {
    if (sura > entry.surah || (sura === entry.surah && aya >= entry.ayah)) {
      matched = entry.juz;
    } else {
      break;
    }
  }
  return matched;
}

/**
 * Clears session scroll snapshots (used by tests or explicit reset).
 */
export function clearAllScrollSnapshots(): void {
  memoryStore.clear();
  if (typeof window !== 'undefined' && window.sessionStorage) {
    try {
      const toRemove: string[] = [];
      for (let i = 0; i < window.sessionStorage.length; i++) {
        const k = window.sessionStorage.key(i);
        if (k && k.startsWith(SESSION_PREFIX)) toRemove.push(k);
      }
      toRemove.forEach((k) => window.sessionStorage.removeItem(k));
    } catch {
      // ignore
    }
  }
}
