import { APP_CONFIG } from '../../config/app-config';
import { fetchJson } from '../api/api-client';

export type TimingLevel = 'ayah' | 'word' | 'letter' | 'phoneme';

export interface Mp3QuranSurahMeta {
  provider: 'mp3quran';
  recitationCode: string; // e.g. 'mahmoud-husary/r1'
  surah: number;
  durationMs: number | null;
  timings: TimingLevel[];
  originalUrl: string;
  catalogueVersion: number;
  fetchedAt: number;
}

export interface AyahTimingEntry {
  ayah: number;
  startMs: number;
  endMs: number;
}

export interface WordTimingEntry {
  ayah: number;
  wordPosition: number; // 1-based
  startMs: number;
  endMs: number;
  occurrence: number;
}

export interface LetterTimingEntry {
  ayah: number;
  wordPosition: number; // 1-based
  letterIndex: number; // 1-based
  startMs: number;
  endMs: number;
  occurrence: number;
  confidence: number | null;
}

export interface ActiveLetterGroup {
  ayah: number;
  wordPosition: number;
  letterIndices: number[]; // one or more simultaneous/grouped letters
  startMs: number;
  endMs: number;
  minConfidence: number | null;
  hasNullConfidence: boolean;
}

const MAX_CACHE_ENTRIES = 180;
const metaCache = new Map<string, Mp3QuranSurahMeta>();
const ayahCache = new Map<string, AyahTimingEntry[]>();
const wordCache = new Map<string, WordTimingEntry[]>();
const letterCache = new Map<string, LetterTimingEntry[]>();

function setBounded<T>(map: Map<string, T>, key: string, value: T) {
  if (map.size >= MAX_CACHE_ENTRIES) {
    const firstKey = map.keys().next().value;
    if (firstKey !== undefined) map.delete(firstKey);
  }
  map.set(key, value);
}

/**
 * Builds a strict cache key bound to provider, reciter edition, Surah, timing level,
 * and catalogue version so incompatible timestamps are never reused across recordings.
 */
export function buildTimingCacheKey(params: {
  provider: 'mp3quran';
  recitationCode: string;
  surah: number;
  level: TimingLevel | 'meta';
  catalogueVersion?: number;
  scope?: string;
}): string {
  const ver = params.catalogueVersion ?? 0;
  const scopePart = params.scope ? `|${params.scope}` : '';
  return `${params.provider}|${params.recitationCode}|s${params.surah}|${params.level}|v${ver}${scopePart}`;
}

export function clearRecitationTimingCache(): void {
  metaCache.clear();
  ayahCache.clear();
  wordCache.clear();
  letterCache.clear();
}

/**
 * Validates that a playing audio URL matches the exact metadata recording URL.
 * Prevents applying timestamps from a different reciter or per-Ayah file.
 */
export function doesRecordingMatchTimingMeta(
  playingUrl: string | undefined | null,
  meta: Mp3QuranSurahMeta | null | undefined
): boolean {
  if (!playingUrl || !meta || !meta.originalUrl) return false;
  try {
    const a = new URL(playingUrl);
    const b = new URL(meta.originalUrl);
    return a.origin === b.origin && a.pathname === b.pathname;
  } catch {
    return playingUrl.trim() === meta.originalUrl.trim();
  }
}

export function parseAyahTimingRows(rows: unknown): AyahTimingEntry[] {
  if (!Array.isArray(rows)) return [];
  const parsed: AyahTimingEntry[] = [];
  for (const row of rows) {
    if (!Array.isArray(row) || row.length < 3) continue;
    const [ayah, startMs, endMs] = row;
    if (
      typeof ayah === 'number' &&
      Number.isInteger(ayah) &&
      ayah >= 1 &&
      typeof startMs === 'number' &&
      Number.isFinite(startMs) &&
      typeof endMs === 'number' &&
      Number.isFinite(endMs) &&
      endMs >= startMs
    ) {
      parsed.push({ ayah, startMs, endMs });
    }
  }
  parsed.sort((a, b) => a.startMs - b.startMs || a.ayah - b.ayah);
  return parsed;
}

export function parseWordTimingRows(
  rows: unknown,
  estimated?: unknown
): WordTimingEntry[] {
  if (!Array.isArray(rows)) return [];
  // Track any segments the provider explicitly marks as estimated so we never highlight guesses
  const estimatedKeys = new Set<string>();
  if (Array.isArray(estimated)) {
    for (const item of estimated) {
      if (Array.isArray(item) && item.length >= 2) {
        estimatedKeys.add(`${item[0]}:${item[1]}`);
      } else if (typeof item === 'number') {
        estimatedKeys.add(`${item}`);
      }
    }
  }
  const parsed: WordTimingEntry[] = [];
  for (const row of rows) {
    if (!Array.isArray(row) || row.length < 4) continue;
    const [ayah, wordPosition, startMs, endMs, occurrence] = row;
    if (
      typeof ayah === 'number' &&
      typeof wordPosition === 'number' &&
      typeof startMs === 'number' &&
      typeof endMs === 'number' &&
      Number.isFinite(startMs) &&
      Number.isFinite(endMs) &&
      endMs >= startMs
    ) {
      if (estimatedKeys.has(`${ayah}:${wordPosition}`) || estimatedKeys.has(`${ayah}`)) {
        continue;
      }
      parsed.push({
        ayah,
        wordPosition,
        startMs,
        endMs,
        occurrence: typeof occurrence === 'number' ? occurrence : 1,
      });
    }
  }
  parsed.sort((a, b) => a.startMs - b.startMs || a.ayah - b.ayah || a.wordPosition - b.wordPosition);
  return parsed;
}

/**
 * Parses official MP3Quran v4 letter-timings schema:
 * [ayah, word_position, letter_index, start_ms, end_ms, occurrence, confidence]
 */
export function parseLetterTimingRows(rows: unknown): LetterTimingEntry[] {
  if (!Array.isArray(rows)) return [];
  const parsed: LetterTimingEntry[] = [];
  for (const row of rows) {
    if (!Array.isArray(row) || row.length < 5) continue;
    const [ayah, wordPosition, letterIndex, startMs, endMs, occurrence, confidence] = row;
    if (
      typeof ayah === 'number' &&
      typeof wordPosition === 'number' &&
      typeof letterIndex === 'number' &&
      typeof startMs === 'number' &&
      typeof endMs === 'number' &&
      Number.isFinite(startMs) &&
      Number.isFinite(endMs) &&
      endMs >= startMs
    ) {
      parsed.push({
        ayah,
        wordPosition,
        letterIndex,
        startMs,
        endMs,
        occurrence: typeof occurrence === 'number' ? occurrence : 1,
        confidence: typeof confidence === 'number' && Number.isFinite(confidence) ? confidence : null,
      });
    }
  }
  parsed.sort(
    (a, b) =>
      a.startMs - b.startMs ||
      a.ayah - b.ayah ||
      a.wordPosition - b.wordPosition ||
      a.letterIndex - b.letterIndex
  );
  return parsed;
}

/**
 * Binary search lookup returning the active Ayah entry for `timeMs`.
 * Returns null during opening silence, isti'adhah, bismillah before Ayah 1, or pauses.
 */
export function findActiveAyahTiming(
  entries: AyahTimingEntry[],
  timeMs: number
): AyahTimingEntry | null {
  if (entries.length === 0 || !Number.isFinite(timeMs) || timeMs < 0) return null;
  let lo = 0;
  let hi = entries.length - 1;
  let candidate = -1;

  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (entries[mid].startMs <= timeMs) {
      candidate = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }

  if (candidate === -1) return null;
  const entry = entries[candidate];
  if (timeMs <= entry.endMs) return entry;
  return null;
}

/**
 * Binary search lookup returning the active word timing entry for `timeMs`.
 */
export function findActiveWordTiming(
  entries: WordTimingEntry[],
  timeMs: number,
  ayahFilter?: number
): WordTimingEntry | null {
  if (entries.length === 0 || !Number.isFinite(timeMs) || timeMs < 0) return null;
  let lo = 0;
  let hi = entries.length - 1;
  let candidate = -1;

  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (entries[mid].startMs <= timeMs) {
      candidate = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }

  if (candidate === -1) return null;
  // Walk back briefly in case of overlapping timestamps
  for (let i = candidate; i >= 0 && candidate - i < 6; i--) {
    const e = entries[i];
    if (ayahFilter !== undefined && e.ayah !== ayahFilter) continue;
    if (timeMs >= e.startMs && timeMs <= e.endMs) {
      return e;
    }
    if (e.endMs < timeMs - 2000) break;
  }
  return null;
}

/**
 * Finds the active letter(s) at `timeMs`.
 * Groups letters sharing the exact same [startMs, endMs] window instead of inventing fake splits!
 */
export function findActiveLetterGroup(
  entries: LetterTimingEntry[],
  timeMs: number,
  ayahFilter?: number,
  wordFilter?: number
): ActiveLetterGroup | null {
  if (entries.length === 0 || !Number.isFinite(timeMs) || timeMs < 0) return null;

  let lo = 0;
  let hi = entries.length - 1;
  let candidate = -1;

  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (entries[mid].startMs <= timeMs) {
      candidate = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  if (candidate === -1) return null;

  // Collect overlapping/simultaneous entries covering timeMs
  const active: LetterTimingEntry[] = [];
  for (let i = candidate; i >= 0 && candidate - i < 16; i--) {
    const e = entries[i];
    if (timeMs >= e.startMs && timeMs <= e.endMs) {
      if (ayahFilter !== undefined && e.ayah !== ayahFilter) continue;
      if (wordFilter !== undefined && e.wordPosition !== wordFilter) continue;
      active.push(e);
    } else if (e.endMs < timeMs - 5000) {
      break;
    }
  }
  for (let i = candidate + 1; i < entries.length && i - candidate < 12; i++) {
    const e = entries[i];
    if (e.startMs > timeMs) break;
    if (timeMs >= e.startMs && timeMs <= e.endMs) {
      if (ayahFilter !== undefined && e.ayah !== ayahFilter) continue;
      if (wordFilter !== undefined && e.wordPosition !== wordFilter) continue;
      active.push(e);
    }
  }

  if (active.length === 0) return null;

  // Anchor to the primary word of the earliest-matching entry in chronological order
  active.sort((a, b) => a.ayah - b.ayah || a.wordPosition - b.wordPosition || a.letterIndex - b.letterIndex);
  const targetAyah = active[0].ayah;
  const targetWord = active[0].wordPosition;
  const sameWord = active.filter((e) => e.ayah === targetAyah && e.wordPosition === targetWord);

  let minConf: number | null = null;
  let hasNullConfidence = false;
  let startMs = sameWord[0].startMs;
  let endMs = sameWord[0].endMs;

  for (const e of sameWord) {
    if (e.confidence === null) {
      hasNullConfidence = true;
    } else if (minConf === null || e.confidence < minConf) {
      minConf = e.confidence;
    }
    if (e.startMs < startMs) startMs = e.startMs;
    if (e.endMs > endMs) endMs = e.endMs;
  }

  return {
    ayah: targetAyah,
    wordPosition: targetWord,
    letterIndices: Array.from(new Set(sameWord.map((e) => e.letterIndex))).sort((a, b) => a - b),
    startMs,
    endMs,
    minConfidence: minConf,
    hasNullConfidence,
  };
}

export async function fetchMp3QuranSurahMeta(
  recitationCode: string,
  surah: number,
  signal?: AbortSignal
): Promise<Mp3QuranSurahMeta | null> {
  if (!recitationCode || !Number.isInteger(surah) || surah < 1 || surah > 114) return null;
  const memKey = buildTimingCacheKey({
    provider: 'mp3quran',
    recitationCode,
    surah,
    level: 'meta',
  });
  const cached = metaCache.get(memKey);
  if (cached) return cached;

  try {
    const url = `${APP_CONFIG.apis.mp3QuranBaseUrl}/recitations/${recitationCode}/surahs/${surah}`;
    const res = await fetchJson<{
      data?: {
        surah?: number;
        duration_ms?: number | null;
        timings?: string[];
        files?: { original?: { url?: string } };
      };
      meta?: { catalogue_version?: number };
    }>(url, { signal, timeoutMs: 8500, maxRetries: 1 });

    const originalUrl = res?.data?.files?.original?.url;
    if (!originalUrl || !originalUrl.startsWith('https://')) return null;

    const timings = (res?.data?.timings || []).filter((t): t is TimingLevel =>
      t === 'ayah' || t === 'word' || t === 'letter' || t === 'phoneme'
    );

    const parsed: Mp3QuranSurahMeta = {
      provider: 'mp3quran',
      recitationCode,
      surah,
      durationMs: typeof res?.data?.duration_ms === 'number' ? res.data.duration_ms : null,
      timings,
      originalUrl,
      catalogueVersion: typeof res?.meta?.catalogue_version === 'number' ? res.meta.catalogue_version : 0,
      fetchedAt: Date.now(),
    };
    setBounded(metaCache, memKey, parsed);
    return parsed;
  } catch {
    return null;
  }
}

export async function fetchMp3QuranAyahTimingsFull(
  meta: Mp3QuranSurahMeta,
  signal?: AbortSignal
): Promise<AyahTimingEntry[] | null> {
  if (!meta.timings.includes('ayah')) return null;
  const key = buildTimingCacheKey({
    provider: 'mp3quran',
    recitationCode: meta.recitationCode,
    surah: meta.surah,
    level: 'ayah',
    catalogueVersion: meta.catalogueVersion,
  });
  const cached = ayahCache.get(key);
  if (cached) return cached;

  try {
    const url = `${APP_CONFIG.apis.mp3QuranBaseUrl}/recitations/${meta.recitationCode}/surahs/${meta.surah}/ayah-timings`;
    const res = await fetchJson<{
      data?: { ayahs?: unknown };
      meta?: { catalogue_version?: number };
    }>(url, { signal, timeoutMs: 9000, maxRetries: 1 });

    if (
      res?.meta?.catalogue_version !== undefined &&
      meta.catalogueVersion > 0 &&
      res.meta.catalogue_version !== meta.catalogueVersion
    ) {
      return null; // Reject mismatched dataset version
    }

    const parsed = parseAyahTimingRows(res?.data?.ayahs);
    if (parsed.length === 0) return null;
    setBounded(ayahCache, key, parsed);
    return parsed;
  } catch {
    return null;
  }
}

export async function fetchMp3QuranWordTimingsRange(
  meta: Mp3QuranSurahMeta,
  startAyah: number,
  endAyah: number,
  signal?: AbortSignal
): Promise<WordTimingEntry[]> {
  if (!meta.timings.includes('word')) return [];
  const scope = `${startAyah}-${endAyah}`;
  const key = buildTimingCacheKey({
    provider: 'mp3quran',
    recitationCode: meta.recitationCode,
    surah: meta.surah,
    level: 'word',
    catalogueVersion: meta.catalogueVersion,
    scope,
  });
  const cached = wordCache.get(key);
  if (cached) return cached;

  try {
    const ayahQuery = startAyah === endAyah ? `${startAyah}` : `${startAyah}-${endAyah}`;
    const url = `${APP_CONFIG.apis.mp3QuranBaseUrl}/recitations/${meta.recitationCode}/surahs/${meta.surah}/word-timings?ayah=${ayahQuery}`;
    const res = await fetchJson<{
      data?: { words?: unknown; estimated?: unknown };
      meta?: { catalogue_version?: number };
    }>(url, { signal, timeoutMs: 9000, maxRetries: 1 });

    if (
      res?.meta?.catalogue_version !== undefined &&
      meta.catalogueVersion > 0 &&
      res.meta.catalogue_version !== meta.catalogueVersion
    ) {
      return [];
    }

    const parsed = parseWordTimingRows(res?.data?.words, res?.data?.estimated);
    if (parsed.length > 0) {
      setBounded(wordCache, key, parsed);
    }
    return parsed;
  } catch {
    return [];
  }
}

export async function fetchMp3QuranLetterTimingsRange(
  meta: Mp3QuranSurahMeta,
  startAyah: number,
  endAyah: number,
  signal?: AbortSignal
): Promise<LetterTimingEntry[]> {
  if (!meta.timings.includes('letter')) return [];
  const scope = `${startAyah}-${endAyah}`;
  const key = buildTimingCacheKey({
    provider: 'mp3quran',
    recitationCode: meta.recitationCode,
    surah: meta.surah,
    level: 'letter',
    catalogueVersion: meta.catalogueVersion,
    scope,
  });
  const cached = letterCache.get(key);
  if (cached) return cached;

  try {
    const ayahQuery = startAyah === endAyah ? `${startAyah}` : `${startAyah}-${endAyah}`;
    const url = `${APP_CONFIG.apis.mp3QuranBaseUrl}/recitations/${meta.recitationCode}/surahs/${meta.surah}/letter-timings?ayah=${ayahQuery}`;
    const res = await fetchJson<{
      data?: { letters?: unknown };
      meta?: { catalogue_version?: number };
    }>(url, { signal, timeoutMs: 9500, maxRetries: 1 });

    if (
      res?.meta?.catalogue_version !== undefined &&
      meta.catalogueVersion > 0 &&
      res.meta.catalogue_version !== meta.catalogueVersion
    ) {
      return [];
    }

    const parsed = parseLetterTimingRows(res?.data?.letters);
    setBounded(letterCache, key, parsed);
    return parsed;
  } catch {
    return [];
  }
}
