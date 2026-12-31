import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  SPECIAL_OCCASION_STRINGS,
  computeEidPrayerWindow,
  computeRamadanFastingWindow,
  detectSpecialOccasion,
} from '../services/prayer/special-occasion-service';
import { calculateLocalPrayerTimes } from '../services/astronomical-engine';
import type { DailyPrayerTimes } from '../types';

const ROOT_DIR = process.cwd();
const readText = (rel: string) => fs.readFileSync(path.join(ROOT_DIR, rel), 'utf-8');

function makeDaily(params: {
  date: Date;
  lat: number;
  lon: number;
  hijriMonth: number;
  hijriDay: number;
  hijriYear?: number;
}): DailyPrayerTimes {
  const { date, lat, lon, hijriMonth, hijriDay, hijriYear = 1447 } = params;
  const timings = calculateLocalPrayerTimes(date, lat, lon, 5.5, 1, 'hanafi', 'angle_based');
  return {
    compositeId: 'test',
    cacheKeyVersion: 'v1',
    dateString: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`,
    gregorianDate: {
      day: date.getDate(),
      month: date.getMonth() + 1,
      year: date.getFullYear(),
      monthName: 'March',
      dayName: 'Friday',
    },
    hijriDate: {
      day: hijriDay,
      month: hijriMonth,
      year: hijriYear,
      monthNameEn: 'Test',
      monthNameAr: 'اختبار',
      monthNameLocalized: 'Test',
      designation: 'AH',
      method: 'umm_al_qura_intl',
      isCalculated: true,
    },
    timings,
    windowEnds: {
      Fajr: timings.Sunrise,
      Dhuhr: timings.Asr,
      Asr: timings.Sunset,
      Maghrib: timings.Isha,
      Isha: timings.Midnight,
    },
    locationId: 'kolkata',
    calculationSource: 'local_astronomical',
    fetchedAt: Date.now(),
  };
}

describe('Eid & Ramadan Location-Bound Occasion Timings', () => {
  it('shows nothing on ordinary days and detects Ramadan, Eid al-Fitr, and Eid al-Adha strictly on their Hijri dates', () => {
    expect(detectSpecialOccasion({ month: 7, day: 15 })).toBe('none');
    expect(detectSpecialOccasion({ month: 8, day: 29 })).toBe('none');
    expect(detectSpecialOccasion({ month: 10, day: 2 })).toBe('none');
    expect(detectSpecialOccasion({ month: 12, day: 9 })).toBe('none');
    expect(detectSpecialOccasion({ month: 12, day: 11 })).toBe('none');
    expect(detectSpecialOccasion(null)).toBe('none');

    expect(detectSpecialOccasion({ month: 9, day: 1 })).toBe('ramadan');
    expect(detectSpecialOccasion({ month: 9, day: 27 })).toBe('ramadan');
    expect(detectSpecialOccasion({ month: 9, day: 30 })).toBe('ramadan');

    expect(detectSpecialOccasion({ month: 10, day: 1 })).toBe('eid_al_fitr');
    expect(detectSpecialOccasion({ month: 12, day: 10 })).toBe('eid_al_adha');
  });

  it('computes accurate local Eid prayer window (Ishraq = Sunrise+15m to Zawal = Dhuhr-10m) for Kolkata and Hooghly', () => {
    const eidDate = new Date(2026, 2, 21, 12, 0, 0);
    const kolkataDaily = makeDaily({
      date: eidDate,
      lat: 22.5726,
      lon: 88.3639,
      hijriMonth: 10,
      hijriDay: 1,
    });
    const hooghlyDaily = makeDaily({
      date: eidDate,
      lat: 22.9089,
      lon: 88.3967,
      hijriMonth: 10,
      hijriDay: 1,
    });

    const wKolMorning = computeEidPrayerWindow(
      kolkataDaily,
      new Date(2026, 2, 21, 5, 0, 0),
      'eid_al_fitr'
    );
    expect(wKolMorning).not.toBeNull();
    expect(wKolMorning!.status).toBe('upcoming');
    expect(wKolMorning!.remainingMs).toBeGreaterThan(0);

    const wKolOpen = computeEidPrayerWindow(
      kolkataDaily,
      new Date(2026, 2, 21, 8, 30, 0),
      'eid_al_fitr'
    );
    expect(wKolOpen!.status).toBe('open');
    expect(wKolOpen!.elapsedPercent).toBeGreaterThan(0);
    expect(wKolOpen!.elapsedPercent).toBeLessThan(100);

    const wKolEnded = computeEidPrayerWindow(
      kolkataDaily,
      new Date(2026, 2, 21, 13, 0, 0),
      'eid_al_fitr'
    );
    expect(wKolEnded!.status).toBe('ended');
    expect(wKolEnded!.remainingMs).toBe(0);

    const wHooghly = computeEidPrayerWindow(
      hooghlyDaily,
      new Date(2026, 2, 21, 8, 30, 0),
      'eid_al_adha'
    );
    expect(wHooghly).not.toBeNull();
    expect(wHooghly!.kind).toBe('eid_al_adha');
    // Ishraq must strictly follow sunrise and Zawal must precede Dhuhr
    expect(wHooghly!.startTime > hooghlyDaily.timings.Sunrise).toBe(true);
    expect(wHooghly!.endTime < hooghlyDaily.timings.Dhuhr).toBe(true);
  });

  it('computes accurate Ramadan Sehri/Iftar phases & progress strictly from Kolkata local Fajr & Maghrib', () => {
    const ramDate = new Date(2026, 2, 1, 12, 0, 0);
    const kolkata = makeDaily({
      date: ramDate,
      lat: 22.5726,
      lon: 88.3639,
      hijriMonth: 9,
      hijriDay: 11,
    });

    const beforeSehri = computeRamadanFastingWindow(kolkata, new Date(2026, 2, 1, 3, 30, 0));
    expect(beforeSehri).not.toBeNull();
    expect(beforeSehri!.phase).toBe('before_sehri');
    expect(beforeSehri!.nextMilestone).toBe('sehri');
    expect(beforeSehri!.sehriEndTime).toBe(kolkata.timings.Fajr);
    expect(beforeSehri!.iftarTime).toBe(kolkata.timings.Maghrib);

    const duringFast = computeRamadanFastingWindow(kolkata, new Date(2026, 2, 1, 12, 30, 0));
    expect(duringFast!.phase).toBe('fasting');
    expect(duringFast!.nextMilestone).toBe('iftar');
    expect(duringFast!.fastProgressPercent).toBeGreaterThan(20);
    expect(duringFast!.fastProgressPercent).toBeLessThan(90);

    const afterIftar = computeRamadanFastingWindow(kolkata, new Date(2026, 2, 1, 20, 0, 0));
    expect(afterIftar!.phase).toBe('after_iftar');
    expect(afterIftar!.nextMilestone).toBe('sehri');
    expect(afterIftar!.nextTimeRemainingMs).toBeGreaterThan(0);
  });

  it('provides full localized strings across all 5 languages and embeds conditionally inside CurrentPrayerBanner & CalendarView', () => {
    for (const lang of ['en', 'bn', 'hi', 'ur', 'ar'] as const) {
      const s = SPECIAL_OCCASION_STRINGS[lang];
      expect(s.eidAlFitrPrayer.length).toBeGreaterThan(0);
      expect(s.eidAlAdhaPrayer.length).toBeGreaterThan(0);
      expect(s.eidJamaatNote.length).toBeGreaterThan(0);
      expect(s.sehriEnds.length).toBeGreaterThan(0);
      expect(s.iftarAt.length).toBeGreaterThan(0);
    }

    const banner = readText('src/components/home/CurrentPrayerBanner.tsx');
    expect(banner).toContain('detectSpecialOccasion');
    expect(banner).toContain('{eidWindow && (');
    expect(banner).toContain('{ramadanWindow && (');
    expect(banner).toContain('data-occasion={eidWindow.kind}');
    expect(banner).toContain('data-occasion="ramadan"');

    const calendar = readText('src/components/calendar/CalendarView.tsx');
    expect(calendar).toContain('computeEidPrayerWindow');
    expect(calendar).toContain('selectedEidWindow');
  });
});
