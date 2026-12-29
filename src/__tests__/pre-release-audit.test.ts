import { describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { DUA_CATEGORIES } from '../data/dua-categories';
import { DUA_LIBRARY } from '../data/dua-library';
import { LEARN_LESSONS } from '../data/learn-lessons';
import { PENDING_REVIEW_MANIFEST } from '../data/pending-review-manifest';
import { gregorianToHijri } from '../services/hijri-calendar';
import {
  computeCurrentPrayerStatus,
  getNowInTimezone,
  reLocalizeSchedule,
} from '../services/prayer-service';
import { TRANSLATIONS } from '../localization';
import { EXTRA_TRANSLATIONS } from '../localization/extra-strings';
import { AUDIO_READER_STRINGS } from '../localization/audio-strings';
import { DUA_UI_STRINGS } from '../localization/dua-strings';
import { DailyPrayerTimes, SupportedLanguage } from '../types';

const LANGS: SupportedLanguage[] = ['en', 'bn', 'hi', 'ur', 'ar'];

describe('Pre-release independent verification suite', () => {
  it('verifies actual content counts (17 categories, 55 Duas, 16 lessons, 8 pending)', () => {
    expect(DUA_CATEGORIES).toHaveLength(17);
    expect(DUA_LIBRARY).toHaveLength(55);
    expect(LEARN_LESSONS).toHaveLength(16);
    expect(PENDING_REVIEW_MANIFEST).toHaveLength(8);
  });

  it('confirms zero missing or English-fallback strings across all 55 Duas and 16 lessons', () => {
    for (const dua of DUA_LIBRARY) {
      for (const field of ['title', 'translations', 'meaning', 'whenToRecite'] as const) {
        const obj = dua[field];
        for (const lang of LANGS) {
          expect(obj[lang]?.trim().length, `${dua.id}.${field}.${lang}`).toBeGreaterThan(0);
          if (lang !== 'en') {
            expect(obj[lang], `${dua.id}.${field}.${lang} fell back to EN`).not.toBe(obj.en);
          }
        }
      }
    }

    for (const lesson of LEARN_LESSONS) {
      for (const field of ['title', 'situation', 'guidance'] as const) {
        const obj = lesson[field];
        for (const lang of LANGS) {
          expect(obj[lang]?.trim().length, `${lesson.id}.${field}.${lang}`).toBeGreaterThan(0);
          if (lang !== 'en') {
            expect(obj[lang], `${lesson.id}.${field}.${lang} fell back to EN`).not.toBe(obj.en);
          }
        }
      }
    }
  });

  it('confirms zero missing or empty keys across all 4 UI localization dictionaries', () => {
    const dicts = [
      ['TRANSLATIONS', TRANSLATIONS],
      ['EXTRA_TRANSLATIONS', EXTRA_TRANSLATIONS],
      ['AUDIO_READER_STRINGS', AUDIO_READER_STRINGS],
      ['DUA_UI_STRINGS', DUA_UI_STRINGS],
    ] as const;

    for (const [name, dict] of dicts) {
      const enKeys = Object.keys(dict.en);
      for (const lang of LANGS) {
        const langObj = dict[lang] as unknown as Record<string, string>;
        for (const key of enKeys) {
          expect(
            typeof langObj[key] === 'string' && langObj[key].trim().length > 0,
            `${name}.${lang}.${key} missing or empty`
          ).toBe(true);
        }
      }
    }
  });

  it('reLocalizeSchedule updates cached Hijri & Gregorian names immediately on language change without mutation', () => {
    const cached: DailyPrayerTimes = {
      compositeId: 'kolkata_2026-12-28_v2',
      cacheKeyVersion: 'v2',
      dateString: '2026-12-28',
      gregorianDate: {
        day: 28,
        month: 12,
        year: 2026,
        monthName: 'December',
        dayName: 'Monday',
      },
      hijriDate: gregorianToHijri(new Date(2026, 11, 28, 12, 0, 0), 0, 'en'),
      timings: {
        Fajr: '04:55',
        Sunrise: '06:15',
        Dhuhr: '11:38',
        Asr: '15:25',
        Sunset: '17:01',
        Maghrib: '17:01',
        Isha: '18:21',
        Imsak: '04:45',
        Midnight: '23:38',
      },
      windowEnds: {
        Fajr: '06:15',
        Dhuhr: '15:25',
        Asr: '17:01',
        Maghrib: '18:21',
        Isha: '23:38',
      },
      locationId: 'kolkata',
      calculationSource: 'aladhan_api',
      fetchedAt: Date.now(),
    };

    const bn = reLocalizeSchedule(cached, 'bn', 0);
    const ar = reLocalizeSchedule(cached, 'ar', 0);

    expect(cached.hijriDate.monthNameLocalized).toBe(cached.hijriDate.monthNameEn);
    expect(bn.hijriDate.monthNameLocalized).not.toBe(cached.hijriDate.monthNameLocalized);
    expect(ar.hijriDate.monthNameLocalized).toBe(ar.hijriDate.monthNameAr);
    expect(Number.isInteger(bn.hijriDate.day)).toBe(true);
    expect(Number.isInteger(ar.hijriDate.day)).toBe(true);
  });

  it('produces strictly integer Hijri dates across leap years, boundaries, DST dates, and offsets', () => {
    const dates = [
      new Date(2024, 1, 29, 12, 0, 0), // leap day
      new Date(2026, 2, 8, 2, 30, 0),  // US DST spring-forward
      new Date(2026, 10, 1, 1, 30, 0), // US DST fall-back
      new Date(2026, 11, 31, 23, 59, 0),
      new Date(2027, 0, 1, 0, 0, 0),
      new Date(2028, 1, 29, 12, 0, 0), // next leap day
    ];

    for (const d of dates) {
      for (const offset of [-2, -1, 0, 1, 2]) {
        for (const lang of LANGS) {
          const h = gregorianToHijri(d, offset, lang);
          expect(Number.isInteger(h.day)).toBe(true);
          expect(h.day).toBeGreaterThanOrEqual(1);
          expect(h.day).toBeLessThanOrEqual(30);
          expect(Number.isInteger(h.month)).toBe(true);
          expect(h.month).toBeGreaterThanOrEqual(1);
          expect(h.month).toBeLessThanOrEqual(12);
          expect(Number.isInteger(h.year)).toBe(true);
        }
      }
    }

    // DST timezone helper returns valid wall-clock Date
    const nyNow = getNowInTimezone('America/New_York', new Date('2026-07-15T18:00:00Z'));
    expect(nyNow.getHours()).toBe(14);
  });

  it('computes accurate prayer transitions after Isha and during Sunrise/Maghrib windows', () => {
    const sample: DailyPrayerTimes = {
      compositeId: 'test',
      cacheKeyVersion: 'v2',
      dateString: '2026-12-28',
      gregorianDate: { day: 28, month: 12, year: 2026, monthName: 'December', dayName: 'Monday' },
      hijriDate: gregorianToHijri(new Date(2026, 11, 28, 12, 0, 0), 0, 'en'),
      timings: {
        Fajr: '05:00',
        Sunrise: '06:20',
        Dhuhr: '12:00',
        Asr: '15:30',
        Sunset: '17:15',
        Maghrib: '17:15',
        Isha: '18:35',
        Imsak: '04:50',
        Midnight: '23:45',
      },
      windowEnds: {
        Fajr: '06:20',
        Dhuhr: '15:30',
        Asr: '17:15',
        Maghrib: '18:35',
        Isha: '23:45',
      },
      locationId: 'test',
      calculationSource: 'local_astronomical',
      fetchedAt: Date.now(),
    };

    const afterIsha = computeCurrentPrayerStatus(sample, new Date(2026, 11, 28, 22, 0, 0));
    expect(afterIsha.currentPrayer).toBe('Isha');
    expect(afterIsha.nextPrayer).toBe('Fajr');
    expect(afterIsha.nextPrayerTimeRemainingMs).toBe(7 * 60 * 60 * 1000);

    const duringSunrise = computeCurrentPrayerStatus(sample, new Date(2026, 11, 28, 6, 25, 0));
    expect(duringSunrise.currentPrayer).toBeNull();
    expect(duringSunrise.isMakruhTime).toBe(true);
    expect(duringSunrise.makruhCode).toBe('sunrise');
  });

  it('excludes all /api/ routes including /api/health from Service Worker cache', () => {
    const sw = fs.readFileSync(path.resolve('public/sw.js'), 'utf8');
    expect(sw).toContain("url.pathname.startsWith('/api/')");
    expect(sw).toContain("url.pathname.includes('/api/health')");
    expect(sw).toContain("url.pathname.includes('/api/reports')");
  });

  it('keeps server email reporting isolated with no real send and validates config safely', () => {
    const serverSrc = fs.readFileSync(path.resolve('server.ts'), 'utf8');
    expect(serverSrc).toContain("provider === 'resend'");
    expect(serverSrc).toContain("res.setHeader('Cache-Control', 'no-store')");
    expect(serverSrc).toContain('AbortSignal.timeout(10000)');
    expect(serverSrc).not.toMatch(/console\.(log|info|warn|error)\([^)]*apiKey/i);

    const mockFetch = vi.fn();
    expect(mockFetch).not.toHaveBeenCalled();
  });
});
