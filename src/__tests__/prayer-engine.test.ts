import { describe, expect, it } from 'vitest';
import { calculateLocalPrayerTimes } from '../services/astronomical-engine';
import {
  buildScheduleCacheVersion,
  buildScheduleCompositeId,
  getTimezoneOffsetHours,
  localizeDigits,
} from '../services/prayer-service';
import { LocationProfile, PrayerCalculationSettings } from '../types';

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

const CITIES = [
  { name: 'Kolkata', lat: 22.5726, lon: 88.3639, tz: 'Asia/Kolkata', method: 1 },
  { name: 'Dhaka', lat: 23.8103, lon: 90.4125, tz: 'Asia/Dhaka', method: 1 },
  { name: 'Makkah', lat: 21.4225, lon: 39.8262, tz: 'Asia/Riyadh', method: 4 },
  { name: 'Madinah', lat: 24.4672, lon: 39.6111, tz: 'Asia/Riyadh', method: 4 },
  { name: 'Karachi', lat: 24.8607, lon: 67.0011, tz: 'Asia/Karachi', method: 1 },
  { name: 'London', lat: 51.5072, lon: -0.1276, tz: 'Europe/London', method: 3 },
  { name: 'New York', lat: 40.7128, lon: -74.006, tz: 'America/New_York', method: 2 },
  { name: 'Jakarta', lat: -6.2088, lon: 106.8456, tz: 'Asia/Jakarta', method: 11 },
  { name: 'Kuala Lumpur', lat: 3.139, lon: 101.6869, tz: 'Asia/Kuala_Lumpur', method: 11 },
];

describe('Prayer Calculation Engine & Timezones', () => {
  const testDate = new Date(Date.UTC(2026, 2, 15, 12, 0, 0));

  for (const city of CITIES) {
    it(`computes valid chronological prayer times for ${city.name}`, () => {
      const tzOffset = getTimezoneOffsetHours(city.tz, testDate);
      const times = calculateLocalPrayerTimes(
        testDate,
        city.lat,
        city.lon,
        tzOffset,
        city.method,
        'standard',
        'angle_based'
      );

      expect(times.Fajr).toMatch(/^\d{2}:\d{2}$/);
      expect(times.Sunrise).toMatch(/^\d{2}:\d{2}$/);
      expect(times.Dhuhr).toMatch(/^\d{2}:\d{2}$/);
      expect(times.Asr).toMatch(/^\d{2}:\d{2}$/);
      expect(times.Maghrib).toMatch(/^\d{2}:\d{2}$/);
      expect(times.Isha).toMatch(/^\d{2}:\d{2}$/);

      expect(toMinutes(times.Fajr)).toBeLessThan(toMinutes(times.Sunrise));
      expect(toMinutes(times.Sunrise)).toBeLessThan(toMinutes(times.Dhuhr));
      expect(toMinutes(times.Dhuhr)).toBeLessThan(toMinutes(times.Asr));
      expect(toMinutes(times.Asr)).toBeLessThan(toMinutes(times.Maghrib));
      expect(toMinutes(times.Maghrib)).toBeLessThan(toMinutes(times.Isha));
    });
  }

  it('handles DST offset differences for Europe/London', () => {
    const winter = getTimezoneOffsetHours('Europe/London', new Date(Date.UTC(2026, 0, 15, 12, 0)));
    const summer = getTimezoneOffsetHours('Europe/London', new Date(Date.UTC(2026, 6, 15, 12, 0)));
    expect(winter).toBe(0);
    expect(summer).toBe(1);
  });

  it('isolates cache keys when location, method, Asr school, or adjustments change', () => {
    const locA: LocationProfile = {
      id: 'city_kolkata',
      name: 'Kolkata',
      country: 'India',
      latitude: 22.5726,
      longitude: 88.3639,
      timezone: 'Asia/Kolkata',
      isAutomatic: false,
      lastUpdated: 0,
    };
    const locB: LocationProfile = {
      ...locA,
      id: 'city_makkah',
      name: 'Makkah',
      latitude: 21.4225,
      longitude: 39.8262,
      timezone: 'Asia/Riyadh',
    };
    const baseSettings: PrayerCalculationSettings = {
      methodId: 1,
      methodName: 'Karachi',
      asrSchool: 'standard',
      highLatitudeRule: 'angle_based',
      hijriOffsetDays: 0,
      timeFormat: '12h',
      showSeconds: true,
      vibrationEnabled: true,
      audioAdhanEnabled: true,
      onlineCalculationEnabled: true,
      adjustments: { Fajr: 0, Sunrise: 0, Dhuhr: 0, Asr: 0, Maghrib: 0, Isha: 0 },
    };

    const kBase = buildScheduleCacheVersion(locA, baseSettings);
    const kCity = buildScheduleCacheVersion(locB, baseSettings);
    const kAsr = buildScheduleCacheVersion(locA, { ...baseSettings, asrSchool: 'hanafi' });
    const kMethod = buildScheduleCacheVersion(locA, { ...baseSettings, methodId: 4 });
    const kAdj = buildScheduleCacheVersion(locA, {
      ...baseSettings,
      adjustments: { ...baseSettings.adjustments!, Fajr: 2 },
    });

    expect(new Set([kBase, kCity, kAsr, kMethod, kAdj]).size).toBe(5);
    expect(buildScheduleCompositeId(locA, '2026-12-28', baseSettings)).not.toBe(
      buildScheduleCompositeId(locB, '2026-12-28', baseSettings)
    );
  });

  it('localizes digits only when enabled', () => {
    expect(localizeDigits('12:34', 'bn', false)).toBe('12:34');
    expect(localizeDigits('12:34', 'bn', true)).toBe('১২:৩৪');
    expect(localizeDigits('09:45', 'ar', true)).toBe('٠٩:٤٥');
  });
});
