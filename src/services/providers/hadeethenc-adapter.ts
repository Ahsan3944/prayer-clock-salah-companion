import { APP_CONFIG } from '../../config/app-config';
import {
  HadeethEncCategory,
  HadeethEncDetail,
  HadeethEncListItem,
  SupportedLanguage,
  WordMeaningEntry,
} from '../../types';
import { fetchJson } from '../api/api-client';
import { filterQuarantinedItems, isContentQuarantined } from '../content/quarantine-registry';
import { getHadeethEncDetail, saveHadeethEncDetail } from '../storage';

function sanitizeApiLanguage(lang: SupportedLanguage): string {
  return ['ar', 'en', 'bn', 'hi', 'ur'].includes(lang) ? lang : 'en';
}

function normalizeWordMeanings(raw: unknown): WordMeaningEntry[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((entry) => {
      if (!entry || typeof entry !== 'object') return null;
      const obj = entry as Record<string, unknown>;
      const word = typeof obj.word === 'string' ? obj.word.trim() : '';
      const meaning = typeof obj.meaning === 'string' ? obj.meaning.trim() : '';
      if (!word || !meaning) return null;
      return { word, meaning };
    })
    .filter((v): v is WordMeaningEntry => v !== null);
}

export async function fetchHadeethEncCategories(
  language: SupportedLanguage,
  signal?: AbortSignal
): Promise<HadeethEncCategory[]> {
  const lang = sanitizeApiLanguage(language);
  const url = `${APP_CONFIG.apis.hadeethEncBaseUrl}/categories/roots/?language=${encodeURIComponent(lang)}`;
  const data = await fetchJson<HadeethEncCategory[]>(url, { signal, timeoutMs: 9000, maxRetries: 2 });
  if (!Array.isArray(data)) return [];
  return data;
}

export async function fetchHadeethEncList(params: {
  language: SupportedLanguage;
  categoryId: string;
  page?: number;
  perPage?: number;
  signal?: AbortSignal;
}): Promise<{ items: HadeethEncListItem[]; lastPage: number; total: number }> {
  const lang = sanitizeApiLanguage(params.language);
  const page = Math.max(1, params.page || 1);
  const perPage = Math.min(50, Math.max(1, params.perPage || 20));
  const url = `${APP_CONFIG.apis.hadeethEncBaseUrl}/hadeeths/list/?language=${encodeURIComponent(lang)}&category_id=${encodeURIComponent(params.categoryId)}&page=${page}&per_page=${perPage}`;

  const res = await fetchJson<{
    data?: HadeethEncListItem[];
    meta?: { last_page?: string | number; total?: string | number };
  }>(url, { signal: params.signal, timeoutMs: 9000, maxRetries: 2 });

  const rawItems = Array.isArray(res?.data) ? res.data : [];
  // Exclude quarantined items (65065, 10877) from lists, search, and recommendations
  const safeItems = filterQuarantinedItems('hadeethenc', rawItems, (item) => item.id);

  return {
    items: safeItems,
    lastPage: Number(res?.meta?.last_page) || 1,
    total: Number(res?.meta?.total) || safeItems.length,
  };
}

export async function fetchHadeethEncOne(
  id: string,
  language: SupportedLanguage,
  options: { forceRefresh?: boolean; signal?: AbortSignal } = {}
): Promise<HadeethEncDetail> {
  const cleanId = String(id).trim();
  if (isContentQuarantined('hadeethenc', cleanId)) {
    throw new Error('QUARANTINED');
  }

  const lang = sanitizeApiLanguage(language);
  if (!options.forceRefresh) {
    const cached = await getHadeethEncDetail(cleanId, lang);
    if (cached) return cached;
  }

  const url = `${APP_CONFIG.apis.hadeethEncBaseUrl}/hadeeths/one/?language=${encodeURIComponent(lang)}&id=${encodeURIComponent(cleanId)}`;
  const raw = await fetchJson<Record<string, unknown>>(url, {
    signal: options.signal,
    timeoutMs: 9000,
    maxRetries: 2,
  });

  const detail: HadeethEncDetail = {
    id: String(raw.id || cleanId),
    language: lang,
    title: String(raw.title || ''),
    hadeeth: String(raw.hadeeth || ''),
    attribution: String(raw.attribution || ''),
    grade: String(raw.grade || ''),
    explanation: String(raw.explanation || ''),
    hints: Array.isArray(raw.hints) ? raw.hints.map(String).filter(Boolean) : [],
    wordsMeanings: normalizeWordMeanings(raw.words_meanings ?? raw.words_meanings_ar),
    reference: typeof raw.reference === 'string' ? raw.reference : undefined,
    translations: Array.isArray(raw.translations) ? raw.translations.map(String) : [],
    categories: Array.isArray(raw.categories) ? raw.categories.map(String) : [],
    arabicHadeeth: typeof raw.hadeeth_ar === 'string' ? raw.hadeeth_ar : lang === 'ar' ? String(raw.hadeeth || '') : undefined,
    arabicAttribution: typeof raw.attribution_ar === 'string' ? raw.attribution_ar : undefined,
    arabicGrade: typeof raw.grade_ar === 'string' ? raw.grade_ar : undefined,
    originalProviderGrade: String(raw.grade || ''),
    originalProviderAttribution: String(raw.attribution || ''),
    fetchedAt: Date.now(),
  };

  await saveHadeethEncDetail(detail);
  return detail;
}
