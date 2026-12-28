import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  computeCurrentPrayerStatus,
  formatCountdownMs,
  getNowInTimezone,
  getTimezoneOffsetHours,
} from '../services/prayer-service';
import { calculateLocalPrayerTimes } from '../services/astronomical-engine';
import { gregorianToHijri } from '../services/hijri-calendar';
import { DailyPrayerTimes } from '../types';
import {
  DEFAULT_PUBLIC_ORIGIN,
  isPreviewOrLocalHostname,
  parsePublicPath,
  resolvePublicOrigin,
} from '../seo/seo-config';
import { generateRobotsTxt, injectSeoIntoHtml } from '../seo/seo-renderer';
import { TRANSLATIONS } from '../localization';

function makeDailySchedule(overrides?: {
  locationId?: string;
  timings?: Partial<DailyPrayerTimes['timings']>;
  windowEnds?: Partial<DailyPrayerTimes['windowEnds']>;
}): DailyPrayerTimes {
  const timings = {
    Fajr: '04:55',
    Sunrise: '06:15',
    Dhuhr: '11:45',
    Asr: '15:05',
    Sunset: '17:02',
    Maghrib: '17:02',
    Isha: '18:21',
    Imsak: '04:45',
    Midnight: '23:38',
    ...overrides?.timings,
  };
  const windowEnds = {
    Fajr: timings.Sunrise,
    Dhuhr: timings.Asr,
    Asr: timings.Sunset,
    Maghrib: timings.Isha,
    Isha: timings.Midnight,
    ...overrides?.windowEnds,
  };
  return {
    compositeId: `${overrides?.locationId || 'kolkata'}_2026-12-28`,
    cacheKeyVersion: 'test',
    dateString: '2026-12-28',
    gregorianDate: {
      day: 28,
      month: 12,
      year: 2026,
      monthName: 'December',
      dayName: 'Monday',
    },
    hijriDate: gregorianToHijri(new Date(2026, 11, 28, 12, 0, 0), 0, 'en'),
    timings,
    windowEnds,
    locationId: overrides?.locationId || 'kolkata',
    calculationSource: 'local_astronomical',
    fetchedAt: 0,
  };
}

describe('Prayer Countdown & Window Progress Regression Tests', () => {
  it('matches the exact Kolkata screenshot scenario (10:14:55 PM, Isha 6:21–11:38 PM, Fajr 4:55 AM)', () => {
    const kolkata = makeDailySchedule();
    const now = new Date(2026, 11, 28, 22, 14, 55, 0);
    const status = computeCurrentPrayerStatus(kolkata, now);

    expect(status.currentPrayer).toBe('Isha');
    expect(status.currentPrayerStartTime).toBe('18:21');
    expect(status.currentPrayerEndTime).toBe('23:38');
    expect(status.windowEnded).toBe(false);
    expect(status.nextPrayer).toBe('Fajr');
    expect(status.nextPrayerStartTime).toBe('04:55');

    // Next Fajr remaining: 6h 40m 5s
    expect(formatCountdownMs(status.nextPrayerTimeRemainingMs, 'en', false)).toBe('6h 40m 5s');
    // Current Isha remaining: 1h 23m 5s (NOT 6h 40m 5s!)
    expect(formatCountdownMs(status.currentPrayerTimeRemainingMs, 'en', false)).toBe('1h 23m 5s');
    // Progress: (22:14:55 - 18:21:00) / (23:38:00 - 18:21:00) * 100 = 73.7907% ≈ 74% (NOT 37%!)
    expect(status.currentPrayerElapsedPercent).toBeCloseTo(73.79, 1);
    expect(Math.round(status.currentPrayerElapsedPercent)).toBe(74);
  });

  it('handles every daytime prayer window and boundary accurately', () => {
    const schedule = makeDailySchedule();

    // Exact Fajr start boundary (04:55:00)
    const fajrStart = computeCurrentPrayerStatus(schedule, new Date(2026, 11, 28, 4, 55, 0));
    expect(fajrStart.currentPrayer).toBe('Fajr');
    expect(fajrStart.nextPrayer).toBe('Sunrise');
    expect(fajrStart.currentPrayerElapsedPercent).toBe(0);
    expect(formatCountdownMs(fajrStart.currentPrayerTimeRemainingMs, 'en')).toBe('1h 20m 0s');

    // Mid Fajr (05:35:00 -> 50%)
    const midFajr = computeCurrentPrayerStatus(schedule, new Date(2026, 11, 28, 5, 35, 0));
    expect(midFajr.currentPrayer).toBe('Fajr');
    expect(midFajr.currentPrayerElapsedPercent).toBeCloseTo(50, 1);

    // Sunrise to Dhuhr (07:00:00 -> Fajr ended, upcoming Dhuhr)
    const postSunrise = computeCurrentPrayerStatus(schedule, new Date(2026, 11, 28, 7, 0, 0));
    expect(postSunrise.currentPrayer).toBeNull();
    expect(postSunrise.windowEnded).toBe(true);
    expect(postSunrise.lastEndedPrayer).toBe('Fajr');
    expect(postSunrise.currentPrayerTimeRemainingMs).toBe(0);
    expect(postSunrise.currentPrayerElapsedPercent).toBe(100);
    expect(postSunrise.nextPrayer).toBe('Dhuhr');
    expect(formatCountdownMs(postSunrise.nextPrayerTimeRemainingMs, 'en')).toBe('4h 45m 0s');

    // Dhuhr to Asr (13:25:00 -> 100m elapsed / 200m total = 50%)
    const dhuhr = computeCurrentPrayerStatus(schedule, new Date(2026, 11, 28, 13, 25, 0));
    expect(dhuhr.currentPrayer).toBe('Dhuhr');
    expect(dhuhr.nextPrayer).toBe('Asr');
    expect(dhuhr.currentPrayerElapsedPercent).toBeCloseTo(50, 1);

    // Asr to Maghrib (16:00:00)
    const asr = computeCurrentPrayerStatus(schedule, new Date(2026, 11, 28, 16, 0, 0));
    expect(asr.currentPrayer).toBe('Asr');
    expect(asr.nextPrayer).toBe('Maghrib');
    expect(formatCountdownMs(asr.currentPrayerTimeRemainingMs, 'en')).toBe('1h 2m 0s');

    // Maghrib to Isha (17:41:30 -> 39.5m / 79m = 50%)
    const maghrib = computeCurrentPrayerStatus(schedule, new Date(2026, 11, 28, 17, 41, 30));
    expect(maghrib.currentPrayer).toBe('Maghrib');
    expect(maghrib.nextPrayer).toBe('Isha');
    expect(maghrib.currentPrayerElapsedPercent).toBeCloseTo(50, 1);
  });

  it('marks Isha as ended after its configured end (11:38 PM) and across midnight before Fajr', () => {
    const schedule = makeDailySchedule();

    // Exact end boundary 23:38:00
    const atEnd = computeCurrentPrayerStatus(schedule, new Date(2026, 11, 28, 23, 38, 0));
    expect(atEnd.currentPrayer).toBeNull();
    expect(atEnd.windowEnded).toBe(true);
    expect(atEnd.lastEndedPrayer).toBe('Isha');
    expect(atEnd.currentPrayerTimeRemainingMs).toBe(0);
    expect(atEnd.currentPrayerElapsedPercent).toBe(100);
    expect(atEnd.nextPrayer).toBe('Fajr');
    expect(formatCountdownMs(atEnd.nextPrayerTimeRemainingMs, 'en')).toBe('5h 17m 0s');

    // After Isha end before midnight (23:45:00)
    const lateNight = computeCurrentPrayerStatus(schedule, new Date(2026, 11, 28, 23, 45, 0));
    expect(lateNight.currentPrayer).toBeNull();
    expect(lateNight.windowEnded).toBe(true);
    expect(lateNight.lastEndedPrayer).toBe('Isha');
    expect(formatCountdownMs(lateNight.nextPrayerTimeRemainingMs, 'en')).toBe('5h 10m 0s');

    // After midnight rollover before Fajr (02:00:00)
    const afterMidnight = computeCurrentPrayerStatus(schedule, new Date(2026, 11, 29, 2, 0, 0));
    expect(afterMidnight.currentPrayer).toBeNull();
    expect(afterMidnight.windowEnded).toBe(true);
    expect(afterMidnight.lastEndedPrayer).toBe('Isha');
    expect(afterMidnight.nextPrayer).toBe('Fajr');
    expect(formatCountdownMs(afterMidnight.nextPrayerTimeRemainingMs, 'en')).toBe('2h 55m 0s');
  });

  it('handles overnight Isha windows crossing midnight (e.g. 19:30 -> 00:45 and 18:21 -> 00:00)', () => {
    const overnight = makeDailySchedule({
      timings: { Isha: '19:30', Midnight: '00:45' },
      windowEnds: { Isha: '00:45' },
    });

    // At 00:15 AM, overnight Isha (19:30 -> 00:45, 315 min) is STILL active with 30m remaining
    const status = computeCurrentPrayerStatus(overnight, new Date(2026, 11, 29, 0, 15, 0));
    expect(status.currentPrayer).toBe('Isha');
    expect(status.windowEnded).toBe(false);
    expect(formatCountdownMs(status.currentPrayerTimeRemainingMs, 'en')).toBe('30m 0s');
    expect(status.currentPrayerElapsedPercent).toBeCloseTo((285 / 315) * 100, 1);
    expect(status.nextPrayer).toBe('Fajr');
    expect(formatCountdownMs(status.nextPrayerTimeRemainingMs, 'en')).toBe('4h 40m 0s');

    // At 00:45:00 exact end -> ended
    const ended = computeCurrentPrayerStatus(overnight, new Date(2026, 11, 29, 0, 45, 0));
    expect(ended.currentPrayer).toBeNull();
    expect(ended.windowEnded).toBe(true);
    expect(ended.lastEndedPrayer).toBe('Isha');

    // Exact midnight 00:00 end boundary
    const midnightEnd = makeDailySchedule({
      timings: { Isha: '18:21', Midnight: '00:00' },
      windowEnds: { Isha: '00:00' },
    });
    const oneSecBefore = computeCurrentPrayerStatus(midnightEnd, new Date(2026, 11, 28, 23, 59, 59));
    expect(oneSecBefore.currentPrayer).toBe('Isha');
    expect(formatCountdownMs(oneSecBefore.currentPrayerTimeRemainingMs, 'en')).toBe('0m 1s');
    expect(oneSecBefore.currentPrayerElapsedPercent).toBeLessThanOrEqual(100);
    expect(oneSecBefore.currentPrayerElapsedPercent).toBeGreaterThanOrEqual(0);

    const exactMidnight = computeCurrentPrayerStatus(midnightEnd, new Date(2026, 11, 29, 0, 0, 0));
    expect(exactMidnight.currentPrayer).toBeNull();
    expect(exactMidnight.windowEnded).toBe(true);
    expect(exactMidnight.lastEndedPrayer).toBe('Isha');
  });

  it('calculates cleanly across different cities and timezones and provides localized windowEnded text', () => {
    const cities = [
      { id: 'kolkata', tz: 'Asia/Kolkata', lat: 22.5726, lon: 88.3639, method: 1 },
      { id: 'dhaka', tz: 'Asia/Dhaka', lat: 23.8103, lon: 90.4125, method: 1 },
      { id: 'makkah', tz: 'Asia/Riyadh', lat: 21.3891, lon: 39.8579, method: 4 },
      { id: 'london', tz: 'Europe/London', lat: 51.5072, lon: -0.1276, method: 3 },
      { id: 'nyc', tz: 'America/New_York', lat: 40.7128, lon: -74.006, method: 2 },
    ];
    const refUtc = new Date('2026-12-28T20:00:00Z');

    for (const c of cities) {
      const localNow = getNowInTimezone(c.tz, refUtc);
      const offset = getTimezoneOffsetHours(c.tz, refUtc);
      const times = calculateLocalPrayerTimes(localNow, c.lat, c.lon, offset, c.method, 'standard', 'angle_based');
      const daily = makeDailySchedule({ locationId: c.id, timings: times });
      const st = computeCurrentPrayerStatus(daily, localNow);

      expect(st.currentPrayerElapsedPercent).toBeGreaterThanOrEqual(0);
      expect(st.currentPrayerElapsedPercent).toBeLessThanOrEqual(100);
      expect(st.nextPrayerTimeRemainingMs).toBeGreaterThanOrEqual(0);
    }

    for (const lang of ['en', 'bn', 'hi', 'ur', 'ar'] as const) {
      expect(TRANSLATIONS[lang].windowEnded.trim().length).toBeGreaterThan(2);
    }
  });
});

describe('SEO Environment Configuration & Route Precedence Verification', () => {
  it('treats Google and Bing verification tokens as optional and omits empty tags', () => {
    const templateHtml = fs.readFileSync(path.resolve('index.html'), 'utf-8');
    const parsed = parsePublicPath('/en/')!;
    const withoutTokens = injectSeoIntoHtml({
      templateHtml,
      parsed,
      publicOrigin: DEFAULT_PUBLIC_ORIGIN,
      isPreviewOrDev: false,
      googleVerification: '   ',
      bingVerification: '',
    });

    expect(withoutTokens).not.toContain('google-site-verification');
    expect(withoutTokens).not.toContain('msvalidate.01');
    expect(withoutTokens).toContain('<meta name="robots" content="index, follow"');
  });

  it('guards preview hosts while keeping the real production origin indexable', () => {
    expect(isPreviewOrLocalHostname('prayer-clock-salah-companion.ai.studio')).toBe(false);
    expect(isPreviewOrLocalHostname('ais-dev-7fy2u2minln4dsjon4i47y-201778390947.asia-southeast1.run.app')).toBe(true);
    expect(isPreviewOrLocalHostname('ais-pre-7fy2u2minln4dsjon4i47y-201778390947.asia-southeast1.run.app')).toBe(true);

    expect(resolvePublicOrigin('https://prayer-clock-salah-companion.ai.studio')).toBe(
      'https://prayer-clock-salah-companion.ai.studio'
    );
    expect(resolvePublicOrigin('https://ais-dev-123.asia-southeast1.run.app')).toBe(
      DEFAULT_PUBLIC_ORIGIN
    );

    const prodRobots = generateRobotsTxt(DEFAULT_PUBLIC_ORIGIN, false);
    expect(prodRobots).toContain('Allow: /');
    expect(prodRobots).not.toContain('\nDisallow: /\n');
    expect(prodRobots).toContain(`Sitemap: ${DEFAULT_PUBLIC_ORIGIN}/sitemap.xml`);
  });

  it('registers dynamic /robots.txt and /sitemap.xml routes before express.static in server.ts', () => {
    const serverSrc = fs.readFileSync(path.resolve('server.ts'), 'utf-8');
    const robotsIdx = serverSrc.indexOf("app.get('/robots.txt'");
    const sitemapIdx = serverSrc.indexOf("app.get('/sitemap.xml'");
    const staticIdx = serverSrc.indexOf('express.static(distDir');

    expect(robotsIdx).toBeGreaterThan(-1);
    expect(sitemapIdx).toBeGreaterThan(-1);
    expect(staticIdx).toBeGreaterThan(-1);
    expect(robotsIdx).toBeLessThan(staticIdx);
    expect(sitemapIdx).toBeLessThan(staticIdx);
  });

  it('uses city-local date in seo-renderer.ts and preserves current slug in PublicFooter language links', () => {
    const rendererSrc = fs.readFileSync(path.resolve('src/seo/seo-renderer.ts'), 'utf-8');
    expect(rendererSrc).toContain('getNowInTimezone(city.timezone, now)');

    const footerSrc = fs.readFileSync(path.resolve('src/components/navigation/PublicFooter.tsx'), 'utf-8');
    expect(footerSrc).toContain('href={buildPublicPath(l, currentSlug)}');
    expect(footerSrc).not.toContain("href={buildPublicPath(l, '')}");
  });
});
