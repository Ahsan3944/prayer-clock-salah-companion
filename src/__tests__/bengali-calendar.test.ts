import { describe, expect, it } from 'vitest';
import { getBengaliDate, getLocalDateKey } from '../services/bengali-calendar';

describe('Bengali Calendar (Bangabda) Conversion & Date Rollover', () => {
  it('converts Pohela Boishakh boundary accurately (13 Apr vs 14 Apr)', () => {
    const chaitraLast = getBengaliDate(new Date(2026, 3, 13), 'bn', true);
    expect(chaitraLast.day).toBe(30);
    expect(chaitraLast.monthIndex).toBe(11);
    expect(chaitraLast.monthName).toBe('চৈত্র');
    expect(chaitraLast.year).toBe(1432);

    const pohelaBoishakh = getBengaliDate(new Date(2026, 3, 14), 'bn', true);
    expect(pohelaBoishakh.day).toBe(1);
    expect(pohelaBoishakh.monthIndex).toBe(0);
    expect(pohelaBoishakh.monthName).toBe('বৈশাখ');
    expect(pohelaBoishakh.year).toBe(1433);
    expect(pohelaBoishakh.formatted).toBe('১ বৈশাখ ১৪৩৩ বঙ্গাব্দ');
  });

  it('matches known dates across revised Bangla calendar (21 Feb & 29 Dec 2026)', () => {
    const feb21 = getBengaliDate(new Date(2026, 1, 21), 'bn', true);
    expect(feb21.day).toBe(8);
    expect(feb21.monthName).toBe('ফাল্গুন');
    expect(feb21.year).toBe(1432);

    const dec29 = getBengaliDate(new Date(2026, 11, 29), 'bn', true);
    expect(dec29.day).toBe(14);
    expect(dec29.monthName).toBe('পৌষ');
    expect(dec29.year).toBe(1433);
    expect(dec29.formatted).toBe('১৪ পৌষ ১৪৩৩ বঙ্গাব্দ');
  });

  it('handles leap year Falgun having 30 days (2028-02-29 → 16 Falgun 1434)', () => {
    const leapDay = getBengaliDate(new Date(2028, 1, 29), 'en', false);
    expect(leapDay.day).toBe(16);
    expect(leapDay.monthName).toBe('Falgun');
    expect(leapDay.year).toBe(1434);
  });

  it('formats all 5 supported languages cleanly without empty labels', () => {
    const d = new Date(2026, 11, 29);
    for (const lang of ['en', 'bn', 'hi', 'ur', 'ar'] as const) {
      const res = getBengaliDate(d, lang, lang !== 'en');
      expect(res.monthName.length).toBeGreaterThan(0);
      expect(res.eraLabel.length).toBeGreaterThan(0);
      expect(res.formatted.length).toBeGreaterThan(5);
    }
  });

  it('produces stable YYYY-MM-DD local rollover keys', () => {
    expect(getLocalDateKey(new Date(2026, 11, 29, 23, 59, 59))).toBe('2026-12-29');
    expect(getLocalDateKey(new Date(2026, 11, 30, 0, 0, 1))).toBe('2026-12-30');
  });
});
