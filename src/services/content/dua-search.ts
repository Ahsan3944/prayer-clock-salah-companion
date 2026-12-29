import { DuaCategoryId, DuaEntry, DuaRoutineId, LessonEntry } from '../../types';

/**
 * Strips Arabic diacritics (tashkeel), tatweel, and normalizes hamza/alif variants
 * strictly for SEARCH MATCHING ONLY. Never mutates displayed religious text!
 */
export function normalizeArabicForSearch(text: string): string {
  return text
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export function normalizeQuery(q: string): string {
  return normalizeArabicForSearch(q)
    .replace(/[’'`]/g, '')
    .replace(/[-_]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface DuaSearchFilters {
  query?: string;
  categoryId?: DuaCategoryId | null;
  routineId?: DuaRoutineId | null;
  grade?: DuaEntry['grade'] | null;
}

export function searchDuas(entries: DuaEntry[], filters: DuaSearchFilters): DuaEntry[] {
  const { query = '', categoryId = null, routineId = null, grade = null } = filters;
  const qNorm = normalizeQuery(query);

  return entries.filter((d) => {
    if (categoryId && d.categoryId !== categoryId) return false;
    if (routineId && !d.routines?.includes(routineId)) return false;
    if (grade && d.grade !== grade) return false;
    if (!qNorm) return true;

    const haystacks = [
      d.title.en,
      d.title.bn,
      d.title.hi,
      d.title.ur,
      d.title.ar,
      d.arabicText,
      d.transliteration,
      d.translations.en,
      d.translations.bn,
      d.translations.hi,
      d.translations.ur,
      d.meaning.en,
      d.meaning.bn,
      d.subcategory,
      d.reference,
      d.sourceReference,
      d.collection,
      ...d.searchKeywords,
    ];

    return haystacks.some((h) => normalizeQuery(h).includes(qNorm));
  });
}

export function searchLessons(
  lessons: LessonEntry[],
  query: string,
  topicGroup: LessonEntry['topicGroup'] | 'all',
  classification: LessonEntry['classification'] | 'all' = 'all'
): LessonEntry[] {
  const qNorm = normalizeQuery(query);
  return lessons.filter((l) => {
    if (topicGroup !== 'all' && l.topicGroup !== topicGroup) return false;
    if (classification !== 'all' && l.classification !== classification) return false;
    if (!qNorm) return true;
    const haystacks = [
      l.title.en,
      l.title.bn,
      l.title.hi,
      l.title.ur,
      l.title.ar,
      l.situation.en,
      l.situation.bn,
      l.situation.hi,
      l.situation.ur,
      l.guidance.en,
      l.guidance.bn,
      l.guidance.hi,
      l.guidance.ur,
      l.whatToSayArabic || '',
      l.whatToSayTransliteration || '',
      l.whatToSayTransliterationByLang?.bn || '',
      l.whatToSayTransliterationByLang?.hi || '',
      l.whatToSayTransliterationByLang?.ur || '',
      l.responseTransliterationByLang?.bn || '',
      l.responseTransliterationByLang?.hi || '',
      l.responseTransliterationByLang?.ur || '',
      l.sourceReference,
      ...l.searchKeywords,
    ];
    return haystacks.some((h) => normalizeQuery(h).includes(qNorm));
  });
}

const RECENT_DUAS_KEY = 'salah_recent_duas';
const DUA_VIEW_MODE_KEY = 'salah_dua_view_mode';

export function readRecentDuaIds(): string[] {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(RECENT_DUAS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function pushRecentDuaId(id: string, maxItems = 12): string[] {
  const existing = readRecentDuaIds().filter((x) => x !== id);
  const next = [id, ...existing].slice(0, maxItems);
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(RECENT_DUAS_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }
  return next;
}

export function readDuaViewMode(): 'grid' | 'list' {
  if (typeof window === 'undefined' || !window.localStorage) return 'grid';
  return window.localStorage.getItem(DUA_VIEW_MODE_KEY) === 'list' ? 'list' : 'grid';
}

export function saveDuaViewMode(mode: 'grid' | 'list'): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(DUA_VIEW_MODE_KEY, mode);
  } catch {
    // ignore
  }
}
