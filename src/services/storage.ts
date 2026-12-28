import { APP_CONFIG } from '../config/app-config';
import {
  AudioPositionRecord,
  BukhariHadithItem,
  ContentPackMeta,
  DailyPrayerTimes,
  HadeethEncDetail,
  LocationProfile,
  QuranSurahCacheRecord,
  ReadingHistoryItem,
  ReportDraft,
  StorageBreakdown,
  SyncMetadata,
  TasbihSession,
  VocabularyEntry,
} from '../types';

const DB_NAME = APP_CONFIG.storageDbName;
const DB_VERSION = APP_CONFIG.storageSchemaVersion; // v4

let dbPromise: Promise<IDBDatabase> | null = null;

function getDB(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      dbPromise = null;
      reject(new Error('IndexedDB is not available in this environment'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event: IDBVersionChangeEvent) => {
      const db = (event.target as IDBOpenDBRequest).result;

      // Non-destructive upgrade: preserve all existing stores and user records
      if (!db.objectStoreNames.contains('schedules')) {
        const scheduleStore = db.createObjectStore('schedules', { keyPath: 'compositeId' });
        scheduleStore.createIndex('locationId', 'locationId', { unique: false });
        scheduleStore.createIndex('dateString', 'dateString', { unique: false });
      }
      if (!db.objectStoreNames.contains('locations')) {
        db.createObjectStore('locations', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('bookmarks')) {
        db.createObjectStore('bookmarks', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('tasbih_sessions')) {
        db.createObjectStore('tasbih_sessions', { keyPath: 'sessionId' });
      }
      if (!db.objectStoreNames.contains('sync_metadata')) {
        db.createObjectStore('sync_metadata', { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains('bukhari_hadiths')) {
        const hadithStore = db.createObjectStore('bukhari_hadiths', { keyPath: 'hadithNumber' });
        hadithStore.createIndex('bookNumber', 'bookNumber', { unique: false });
      }
      if (!db.objectStoreNames.contains('bukhari_books_cached')) {
        db.createObjectStore('bukhari_books_cached', { keyPath: 'bookNumber' });
      }
      // v4 additions
      if (!db.objectStoreNames.contains('quran_surahs')) {
        const qStore = db.createObjectStore('quran_surahs', { keyPath: 'cacheId' });
        qStore.createIndex('translationKey', 'translationKey', { unique: false });
        qStore.createIndex('sura', 'sura', { unique: false });
      }
      if (!db.objectStoreNames.contains('hadeeth_enc_items')) {
        const hStore = db.createObjectStore('hadeeth_enc_items', { keyPath: 'cacheId' });
        hStore.createIndex('id', 'id', { unique: false });
        hStore.createIndex('language', 'language', { unique: false });
      }
      if (!db.objectStoreNames.contains('content_packs')) {
        db.createObjectStore('content_packs', { keyPath: 'packId' });
      }
      if (!db.objectStoreNames.contains('reading_history')) {
        db.createObjectStore('reading_history', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('vocabulary')) {
        db.createObjectStore('vocabulary', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('report_drafts')) {
        db.createObjectStore('report_drafts', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('audio_positions')) {
        db.createObjectStore('audio_positions', { keyPath: 'trackId' });
      }
    };

    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => {
        db.close();
        dbPromise = null;
      };
      resolve(db);
    };

    request.onerror = () => {
      dbPromise = null;
      reject(request.error);
    };
  });

  return dbPromise;
}

export async function savePrayerSchedule(schedule: DailyPrayerTimes): Promise<void> {
  try {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('schedules', 'readwrite');
      const store = tx.objectStore('schedules');
      const compositeId = schedule.compositeId || `${schedule.locationId}_${schedule.dateString}`;
      const req = store.put({ ...schedule, compositeId });
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (e) {
    console.warn('Storage fallback: unable to save schedule to IndexedDB', e);
  }
}

export async function savePrayerSchedulesBatch(schedules: DailyPrayerTimes[]): Promise<void> {
  try {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('schedules', 'readwrite');
      const store = tx.objectStore('schedules');
      for (const s of schedules) {
        const compositeId = s.compositeId || `${s.locationId}_${s.dateString}`;
        store.put({ ...s, compositeId });
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (e) {
    console.warn('Storage fallback: unable to batch save schedules to IndexedDB', e);
  }
}

export async function getPrayerScheduleByKey(compositeId: string): Promise<DailyPrayerTimes | null> {
  try {
    const db = await getDB();
    return new Promise((resolve) => {
      const tx = db.transaction('schedules', 'readonly');
      const store = tx.objectStore('schedules');
      const req = store.get(compositeId);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function getPrayerSchedule(locationId: string, dateString: string): Promise<DailyPrayerTimes | null> {
  return getPrayerScheduleByKey(`${locationId}_${dateString}`);
}

export async function getMonthlySchedules(
  locationId: string,
  year: number,
  month: number,
  cacheKeyVersion?: string
): Promise<DailyPrayerTimes[]> {
  try {
    const db = await getDB();
    return new Promise((resolve) => {
      const tx = db.transaction('schedules', 'readonly');
      const store = tx.objectStore('schedules');
      const req = store.getAll();
      req.onsuccess = () => {
        const all: DailyPrayerTimes[] = req.result || [];
        const prefix = `${year}-${month.toString().padStart(2, '0')}`;
        const filtered = all.filter((s) => {
          if (s.locationId !== locationId || !s.dateString.startsWith(prefix)) return false;
          if (cacheKeyVersion && s.cacheKeyVersion !== cacheKeyVersion) return false;
          return true;
        });
        filtered.sort((a, b) => a.dateString.localeCompare(b.dateString));
        resolve(filtered);
      };
      req.onerror = () => resolve([]);
    });
  } catch {
    return [];
  }
}

export async function saveLocation(location: LocationProfile): Promise<void> {
  try {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('locations', 'readwrite');
      const store = tx.objectStore('locations');
      const req = store.put(location);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (e) {
    console.warn('Storage fallback', e);
  }
}

export async function getSavedLocations(): Promise<LocationProfile[]> {
  try {
    const db = await getDB();
    return new Promise((resolve) => {
      const tx = db.transaction('locations', 'readonly');
      const store = tx.objectStore('locations');
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => resolve([]);
    });
  } catch {
    return [];
  }
}

export async function toggleBookmark(
  id: string,
  type: 'hadith' | 'dua' | 'quran' | 'hadeethenc'
): Promise<boolean> {
  try {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('bookmarks', 'readwrite');
      const store = tx.objectStore('bookmarks');
      const getReq = store.get(id);
      getReq.onsuccess = () => {
        if (getReq.result) {
          store.delete(id);
          resolve(false);
        } else {
          store.put({ id, type, savedAt: Date.now() });
          resolve(true);
        }
      };
      getReq.onerror = () => reject(getReq.error);
    });
  } catch {
    return false;
  }
}

export async function getBookmarks(): Promise<string[]> {
  try {
    const db = await getDB();
    return new Promise((resolve) => {
      const tx = db.transaction('bookmarks', 'readonly');
      const store = tx.objectStore('bookmarks');
      const req = store.getAll();
      req.onsuccess = () => resolve((req.result || []).map((b: { id: string }) => b.id));
      req.onerror = () => resolve([]);
    });
  } catch {
    return [];
  }
}

export async function saveTasbihSession(session: TasbihSession): Promise<void> {
  try {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('tasbih_sessions', 'readwrite');
      const store = tx.objectStore('tasbih_sessions');
      const req = store.put(session);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (e) {
    console.warn('Storage fallback', e);
  }
}

export async function getActiveTasbihSession(): Promise<TasbihSession | null> {
  try {
    const db = await getDB();
    return new Promise((resolve) => {
      const tx = db.transaction('tasbih_sessions', 'readonly');
      const store = tx.objectStore('tasbih_sessions');
      const req = store.getAll();
      req.onsuccess = () => {
        const sessions: TasbihSession[] = req.result || [];
        const active = sessions
          .filter((s) => s.status === 'in_progress')
          .sort((a, b) => b.lastUpdatedAt - a.lastUpdatedAt)[0];
        resolve(active || null);
      };
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function getAllTasbihSessions(): Promise<TasbihSession[]> {
  try {
    const db = await getDB();
    return new Promise((resolve) => {
      const tx = db.transaction('tasbih_sessions', 'readonly');
      const store = tx.objectStore('tasbih_sessions');
      const req = store.getAll();
      req.onsuccess = () => {
        const sessions: TasbihSession[] = req.result || [];
        sessions.sort((a, b) => b.lastUpdatedAt - a.lastUpdatedAt);
        resolve(sessions);
      };
      req.onerror = () => resolve([]);
    });
  } catch {
    return [];
  }
}

export async function saveSyncMetadata(metadata: SyncMetadata): Promise<void> {
  try {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('sync_metadata', 'readwrite');
      const store = tx.objectStore('sync_metadata');
      const req = store.put(metadata);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (e) {
    console.warn('Storage fallback', e);
  }
}

export async function getSyncMetadata(key: string): Promise<SyncMetadata | null> {
  try {
    const db = await getDB();
    return new Promise((resolve) => {
      const tx = db.transaction('sync_metadata', 'readonly');
      const store = tx.objectStore('sync_metadata');
      const req = store.get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

// QuranEnc Surah cache
export async function saveQuranSurah(record: QuranSurahCacheRecord): Promise<void> {
  try {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('quran_surahs', 'readwrite');
      const req = tx.objectStore('quran_surahs').put(record);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (e) {
    console.warn('Unable to cache Quran surah', e);
  }
}

export async function getQuranSurah(
  translationKey: string,
  sura: number
): Promise<QuranSurahCacheRecord | null> {
  try {
    const db = await getDB();
    return new Promise((resolve) => {
      const tx = db.transaction('quran_surahs', 'readonly');
      const req = tx.objectStore('quran_surahs').get(`${translationKey}_${sura}`);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function getCachedQuranSurahsMeta(): Promise<Array<{ cacheId: string; translationKey: string; sura: number; version: string; fetchedAt: number; count: number }>> {
  try {
    const db = await getDB();
    return new Promise((resolve) => {
      const tx = db.transaction('quran_surahs', 'readonly');
      const req = tx.objectStore('quran_surahs').getAll();
      req.onsuccess = () => {
        const list: QuranSurahCacheRecord[] = req.result || [];
        resolve(
          list.map((r) => ({
            cacheId: r.cacheId,
            translationKey: r.translationKey,
            sura: r.sura,
            version: r.version,
            fetchedAt: r.fetchedAt,
            count: r.ayahs.length,
          }))
        );
      };
      req.onerror = () => resolve([]);
    });
  } catch {
    return [];
  }
}

export async function deleteQuranSurahCache(cacheId: string): Promise<void> {
  try {
    const db = await getDB();
    return new Promise((resolve) => {
      const tx = db.transaction('quran_surahs', 'readwrite');
      tx.objectStore('quran_surahs').delete(cacheId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // ignore
  }
}

// HadeethEnc item cache
export async function saveHadeethEncDetail(detail: HadeethEncDetail): Promise<void> {
  try {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('hadeeth_enc_items', 'readwrite');
      const cacheId = `${detail.language}_${detail.id}`;
      const req = tx.objectStore('hadeeth_enc_items').put({ ...detail, cacheId });
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (e) {
    console.warn('Unable to cache HadeethEnc item', e);
  }
}

export async function getHadeethEncDetail(
  id: string,
  language: string
): Promise<HadeethEncDetail | null> {
  try {
    const db = await getDB();
    return new Promise((resolve) => {
      const tx = db.transaction('hadeeth_enc_items', 'readonly');
      const req = tx.objectStore('hadeeth_enc_items').get(`${language}_${id}`);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

// Content packs
export async function saveContentPack(pack: ContentPackMeta): Promise<void> {
  try {
    const db = await getDB();
    return new Promise((resolve) => {
      const tx = db.transaction('content_packs', 'readwrite');
      tx.objectStore('content_packs').put(pack);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // ignore
  }
}

export async function getContentPacks(): Promise<ContentPackMeta[]> {
  try {
    const db = await getDB();
    return new Promise((resolve) => {
      const tx = db.transaction('content_packs', 'readonly');
      const req = tx.objectStore('content_packs').getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => resolve([]);
    });
  } catch {
    return [];
  }
}

export async function deleteContentPack(packId: string): Promise<void> {
  try {
    const db = await getDB();
    return new Promise((resolve) => {
      const tx = db.transaction('content_packs', 'readwrite');
      tx.objectStore('content_packs').delete(packId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // ignore
  }
}

// Reading history
export async function saveReadingHistoryItem(item: ReadingHistoryItem): Promise<void> {
  try {
    const db = await getDB();
    return new Promise((resolve) => {
      const tx = db.transaction('reading_history', 'readwrite');
      tx.objectStore('reading_history').put(item);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // ignore
  }
}

export async function getReadingHistory(): Promise<ReadingHistoryItem[]> {
  try {
    const db = await getDB();
    return new Promise((resolve) => {
      const tx = db.transaction('reading_history', 'readonly');
      const req = tx.objectStore('reading_history').getAll();
      req.onsuccess = () => {
        const list: ReadingHistoryItem[] = req.result || [];
        list.sort((a, b) => b.updatedAt - a.updatedAt);
        resolve(list);
      };
      req.onerror = () => resolve([]);
    });
  } catch {
    return [];
  }
}

// Vocabulary
export async function saveVocabularyEntry(entry: VocabularyEntry): Promise<void> {
  try {
    const db = await getDB();
    return new Promise((resolve) => {
      const tx = db.transaction('vocabulary', 'readwrite');
      tx.objectStore('vocabulary').put(entry);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // ignore
  }
}

export async function getVocabularyEntries(): Promise<VocabularyEntry[]> {
  try {
    const db = await getDB();
    return new Promise((resolve) => {
      const tx = db.transaction('vocabulary', 'readonly');
      const req = tx.objectStore('vocabulary').getAll();
      req.onsuccess = () => {
        const list: VocabularyEntry[] = req.result || [];
        list.sort((a, b) => b.savedAt - a.savedAt);
        resolve(list);
      };
      req.onerror = () => resolve([]);
    });
  } catch {
    return [];
  }
}

export async function deleteVocabularyEntry(id: string): Promise<void> {
  try {
    const db = await getDB();
    return new Promise((resolve) => {
      const tx = db.transaction('vocabulary', 'readwrite');
      tx.objectStore('vocabulary').delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // ignore
  }
}

// Report drafts
export async function saveReportDraft(draft: ReportDraft): Promise<void> {
  try {
    const db = await getDB();
    return new Promise((resolve) => {
      const tx = db.transaction('report_drafts', 'readwrite');
      tx.objectStore('report_drafts').put(draft);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // ignore
  }
}

export async function getReportDrafts(): Promise<ReportDraft[]> {
  try {
    const db = await getDB();
    return new Promise((resolve) => {
      const tx = db.transaction('report_drafts', 'readonly');
      const req = tx.objectStore('report_drafts').getAll();
      req.onsuccess = () => {
        const list: ReportDraft[] = req.result || [];
        list.sort((a, b) => b.createdAt - a.createdAt);
        resolve(list);
      };
      req.onerror = () => resolve([]);
    });
  } catch {
    return [];
  }
}

export async function deleteReportDraft(id: string): Promise<void> {
  try {
    const db = await getDB();
    return new Promise((resolve) => {
      const tx = db.transaction('report_drafts', 'readwrite');
      tx.objectStore('report_drafts').delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // ignore
  }
}

// Audio resume positions
export async function saveAudioPosition(record: AudioPositionRecord): Promise<void> {
  try {
    const db = await getDB();
    return new Promise((resolve) => {
      const tx = db.transaction('audio_positions', 'readwrite');
      tx.objectStore('audio_positions').put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // ignore
  }
}

export async function getAudioPosition(trackId: string): Promise<number> {
  try {
    const db = await getDB();
    return new Promise((resolve) => {
      const tx = db.transaction('audio_positions', 'readonly');
      const req = tx.objectStore('audio_positions').get(trackId);
      req.onsuccess = () => resolve((req.result as AudioPositionRecord | undefined)?.currentTimeSec || 0);
      req.onerror = () => resolve(0);
    });
  } catch {
    return 0;
  }
}

async function countStore(db: IDBDatabase, storeName: string): Promise<number> {
  if (!db.objectStoreNames.contains(storeName)) return 0;
  return new Promise((resolve) => {
    const tx = db.transaction(storeName, 'readonly');
    const req = tx.objectStore(storeName).count();
    req.onsuccess = () => resolve(req.result || 0);
    req.onerror = () => resolve(0);
  });
}

export async function getStorageBreakdown(): Promise<StorageBreakdown> {
  let usageBytes: number | null = null;
  let quotaBytes: number | null = null;
  try {
    if (typeof navigator !== 'undefined' && navigator.storage?.estimate) {
      const est = await navigator.storage.estimate();
      usageBytes = typeof est.usage === 'number' ? est.usage : null;
      quotaBytes = typeof est.quota === 'number' ? est.quota : null;
    }
  } catch {
    // ignore
  }

  try {
    const db = await getDB();
    const [
      schedulesCount,
      quranSurahsCount,
      bukhariBooksCount,
      hadeethEncCount,
      bookmarksCount,
      tasbihSessionsCount,
    ] = await Promise.all([
      countStore(db, 'schedules'),
      countStore(db, 'quran_surahs'),
      countStore(db, 'bukhari_books_cached'),
      countStore(db, 'hadeeth_enc_items'),
      countStore(db, 'bookmarks'),
      countStore(db, 'tasbih_sessions'),
    ]);
    return {
      schedulesCount,
      quranSurahsCount,
      bukhariBooksCount,
      hadeethEncCount,
      bookmarksCount,
      tasbihSessionsCount,
      usageBytes,
      quotaBytes,
    };
  } catch {
    return {
      schedulesCount: 0,
      quranSurahsCount: 0,
      bukhariBooksCount: 0,
      hadeethEncCount: 0,
      bookmarksCount: 0,
      tasbihSessionsCount: 0,
      usageBytes,
      quotaBytes,
    };
  }
}

/**
 * Clears ONLY prayer timetable caches (preserves bookmarks, Tasbih, downloads, preferences).
 */
export async function clearCache(): Promise<void> {
  try {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(['schedules', 'sync_metadata'], 'readwrite');
      tx.objectStore('schedules').clear();
      tx.objectStore('sync_metadata').clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (e) {
    console.warn('Clear cache error', e);
  }
}

/**
 * Clears downloaded Quran, Bukhari, and HadeethEnc caches (preserves bookmarks, Tasbih, preferences).
 */
export async function clearContentDownloads(): Promise<void> {
  try {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(
        ['quran_surahs', 'bukhari_hadiths', 'bukhari_books_cached', 'hadeeth_enc_items', 'content_packs'],
        'readwrite'
      );
      tx.objectStore('quran_surahs').clear();
      tx.objectStore('bukhari_hadiths').clear();
      tx.objectStore('bukhari_books_cached').clear();
      tx.objectStore('hadeeth_enc_items').clear();
      tx.objectStore('content_packs').clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (e) {
    console.warn('Clear downloads error', e);
  }
}

/**
 * Safely deletes ONLY data owned by Prayer Clock (never calls window.localStorage.clear()).
 */
export function clearAppOwnedLocalStorage(): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  const keysToRemove: string[] = [];
  for (let i = 0; i < window.localStorage.length; i++) {
    const key = window.localStorage.key(i);
    if (key && key.startsWith(APP_CONFIG.localStoragePrefix)) {
      keysToRemove.push(key);
    }
  }
  for (const key of keysToRemove) {
    window.localStorage.removeItem(key);
  }
}

export async function purgeAllData(): Promise<void> {
  try {
    if (dbPromise) {
      const db = await dbPromise;
      db.close();
      dbPromise = null;
    }
    if (typeof window !== 'undefined' && window.indexedDB) {
      await new Promise<void>((resolve, reject) => {
        const req = window.indexedDB.deleteDatabase(DB_NAME);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
        req.onblocked = () => resolve();
      });
    }
    clearAppOwnedLocalStorage();
  } catch (e) {
    console.warn('Purge data error', e);
  }
}

// Existing Sahih al-Bukhari offline helpers (preserved)
export async function saveBukhariHadithsBatch(
  hadiths: BukhariHadithItem[],
  bookNumber: number
): Promise<void> {
  try {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(['bukhari_hadiths', 'bukhari_books_cached'], 'readwrite');
      const hadithStore = tx.objectStore('bukhari_hadiths');
      const bookStore = tx.objectStore('bukhari_books_cached');

      for (const item of hadiths) {
        hadithStore.put(item);
      }
      bookStore.put({ bookNumber, cachedAt: Date.now(), count: hadiths.length });

      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (e) {
    console.warn('Unable to save Bukhari hadiths batch', e);
  }
}

export async function getBukhariHadithsByBook(bookNumber: number): Promise<BukhariHadithItem[]> {
  try {
    const db = await getDB();
    return new Promise((resolve) => {
      const tx = db.transaction('bukhari_hadiths', 'readonly');
      const store = tx.objectStore('bukhari_hadiths');
      const index = store.index('bookNumber');
      const req = index.getAll(bookNumber);
      req.onsuccess = () => {
        const results: BukhariHadithItem[] = req.result || [];
        results.sort((a, b) => a.hadithNumber - b.hadithNumber);
        resolve(results);
      };
      req.onerror = () => resolve([]);
    });
  } catch {
    return [];
  }
}

export async function getBukhariHadithByNumber(hadithNumber: number): Promise<BukhariHadithItem | null> {
  try {
    const db = await getDB();
    return new Promise((resolve) => {
      const tx = db.transaction('bukhari_hadiths', 'readonly');
      const store = tx.objectStore('bukhari_hadiths');
      const req = store.get(hadithNumber);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function isBukhariBookCached(bookNumber: number): Promise<boolean> {
  try {
    const db = await getDB();
    return new Promise((resolve) => {
      const tx = db.transaction('bukhari_books_cached', 'readonly');
      const store = tx.objectStore('bukhari_books_cached');
      const req = store.get(bookNumber);
      req.onsuccess = () => resolve(!!req.result);
      req.onerror = () => resolve(false);
    });
  } catch {
    return false;
  }
}

export async function getCachedBukhariBookNumbers(): Promise<number[]> {
  try {
    const db = await getDB();
    return new Promise((resolve) => {
      const tx = db.transaction('bukhari_books_cached', 'readonly');
      const store = tx.objectStore('bukhari_books_cached');
      const req = store.getAll();
      req.onsuccess = () => {
        const records = req.result || [];
        resolve(records.map((r: { bookNumber: number }) => r.bookNumber));
      };
      req.onerror = () => resolve([]);
    });
  } catch {
    return [];
  }
}
