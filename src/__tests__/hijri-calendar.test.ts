import { describe, expect, it } from 'vitest';
import { getHijriDisclaimer, gregorianToHijri } from '../services/hijri-calendar';

describe('Hijri Calendar Conversion', () => {
  const testDates = [
    new Date(2026, 0, 1),
    new Date(2026, 1, 18),
    new Date(2026, 2, 20),
    new Date(2026, 4, 27),
    new Date(2026, 5, 16),
    new Date(2026, 11, 28),
    new Date(2025, 2, 1),
    new Date(2027, 11, 31),
  ];

  for (const offset of [-2, -1, 0, 1, 2]) {
    it(`produces strict integer days (1-30) and months (1-12) with offset ${offset}`, () => {
      for (const d of testDates) {
        const res = gregorianToHijri(d, offset, 'en');
        expect(Number.isInteger(res.day)).toBe(true);
        expect(Number.isInteger(res.month)).toBe(true);
        expect(Number.isInteger(res.year)).toBe(true);
        expect(res.day).toBeGreaterThanOrEqual(1);
        expect(res.day).toBeLessThanOrEqual(30);
        expect(res.month).toBeGreaterThanOrEqual(1);
        expect(res.month).toBeLessThanOrEqual(12);
        expect(res.year).toBeGreaterThan(1400);
        expect(res.isCalculated).toBe(true);
      }
    });
  }

  it('provides localized disclaimer text for all 5 supported languages', () => {
    for (const lang of ['en', 'bn', 'hi', 'ur', 'ar'] as const) {
      expect(getHijriDisclaimer(lang).length).toBeGreaterThan(15);
    }
  });
});
