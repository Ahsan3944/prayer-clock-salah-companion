import { APP_CONFIG } from '../config/app-config';
import {
  CurrentPrayerStatus,
  DailyPrayerTimes,
  LocationProfile,
  PrayerCalculationSettings,
  PrayerMinuteAdjustments,
  PrayerName,
  PrayerTimesRecord,
  SupportedLanguage,
} from '../types';
import { fetchJson } from './api/api-client';
import { calculateLocalPrayerTimes } from './astronomical-engine';
import { gregorianToHijri } from './hijri-calendar';
import {
  getMonthlySchedules,
  getPrayerScheduleByKey,
  getSyncMetadata,
  savePrayerSchedule,
  savePrayerSchedulesBatch,
  saveSyncMetadata,
} from './storage';

const DIGIT_MAPS: Record<SupportedLanguage, string[] | null> = {
  en: null,
  bn: ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'],
  hi: ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'],
  ur: ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'],
  ar: ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'],
};

export function localizeDigits(value: string | number, lang: SupportedLanguage, enabled = false): string {
  const str = String(value);
  if (!enabled) return str;
  const map = DIGIT_MAPS[lang];
  if (!map) return str;
  return str.replace(/[0-9]/g, (d) => map[Number(d)] ?? d);
}

/**
 * Returns wall-clock date/time components in the target IANA timezone.
 */
export function getNowInTimezone(timezone?: string, referenceDate: Date = new Date()): Date {
  if (!timezone) return referenceDate;
  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    const parts = formatter.formatToParts(referenceDate);
    const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
    const hour = get('hour') === 24 ? 0 : get('hour');
    return new Date(get('year'), get('month') - 1, get('day'), hour, get('minute'), get('second'), 0);
  } catch {
    return referenceDate;
  }
}

/**
 * Computes exact UTC offset in hours for a given IANA timezone at a specific date (DST-aware).
 */
export function getTimezoneOffsetHours(timezone?: string, referenceDate: Date = new Date()): number {
  if (timezone) {
    try {
      const utcStr = referenceDate.toLocaleString('en-US', { timeZone: 'UTC' });
      const tzStr = referenceDate.toLocaleString('en-US', { timeZone: timezone });
      const utcDate = new Date(utcStr);
      const tzDate = new Date(tzStr);
      const diffHours = (tzDate.getTime() - utcDate.getTime()) / (1000 * 60 * 60);
      if (Number.isFinite(diffHours) && diffHours >= -14 && diffHours <= 14) {
        return Math.round(diffHours * 4) / 4; // quarter-hour precision (e.g. Asia/Kathmandu +5.75)
      }
    } catch {
      // fall through
    }
  }
  return -referenceDate.getTimezoneOffset() / 60;
}

export function buildScheduleCacheVersion(location: LocationProfile, settings: PrayerCalculationSettings): string {
  const lat = Number(location.latitude).toFixed(3);
  const lon = Number(location.longitude).toFixed(3);
  const adj = settings.adjustments
    ? `${settings.adjustments.Fajr},${settings.adjustments.Sunrise},${settings.adjustments.Dhuhr},${settings.adjustments.Asr},${settings.adjustments.Maghrib},${settings.adjustments.Isha}`
    : '0,0,0,0,0,0';
  return [
    APP_CONFIG.engineVersion,
    lat,
    lon,
    location.timezone,
    settings.methodId,
    settings.asrSchool,
    settings.highLatitudeRule,
    adj,
    settings.hijriOffsetDays,
  ].join('|');
}

export function buildScheduleCompositeId(
  location: LocationProfile,
  dateString: string,
  settings: PrayerCalculationSettings
): string {
  return `${location.id}_${dateString}_${buildScheduleCacheVersion(location, settings)}`;
}

function addMinutesToTimeStr(timeStr: string, offsetMinutes: number): string {
  if (!offsetMinutes) return timeStr;
  const [hStr, mStr] = timeStr.split(':');
  const h = parseInt(hStr, 10);
  const m = parseInt(mStr, 10);
  if (Number.isNaN(h) || Number.isNaN(m)) return timeStr;
  const total = ((h * 60 + m + offsetMinutes) % 1440 + 1440) % 1440;
  const newH = Math.floor(total / 60);
  const newM = total % 60;
  return `${String(newH).padStart(2, '0')}:${String(newM).padStart(2, '0')}`;
}

function applyAdjustments(timings: PrayerTimesRecord, adjustments?: PrayerMinuteAdjustments): PrayerTimesRecord {
  if (!adjustments) return timings;
  return {
    ...timings,
    Fajr: addMinutesToTimeStr(timings.Fajr, adjustments.Fajr),
    Sunrise: addMinutesToTimeStr(timings.Sunrise, adjustments.Sunrise),
    Dhuhr: addMinutesToTimeStr(timings.Dhuhr, adjustments.Dhuhr),
    Asr: addMinutesToTimeStr(timings.Asr, adjustments.Asr),
    Maghrib: addMinutesToTimeStr(timings.Maghrib, adjustments.Maghrib),
    Sunset: addMinutesToTimeStr(timings.Sunset, adjustments.Maghrib),
    Isha: addMinutesToTimeStr(timings.Isha, adjustments.Isha),
    Imsak: addMinutesToTimeStr(timings.Fajr, adjustments.Fajr - 10),
  };
}

function parseTimeToTodayDate(timeStr: string, baseDate: Date): Date {
  const [h, m] = timeStr.split(':').map((v) => parseInt(v, 10));
  const d = new Date(baseDate);
  d.setHours(h || 0, m || 0, 0, 0);
  return d;
}

function cleanApiTime(t: string): string {
  return String(t || '').split(' ')[0].trim();
}

export async function fetchTodayPrayerTimesFromApi(
  location: LocationProfile,
  settings: PrayerCalculationSettings,
  lang: SupportedLanguage = 'en',
  signal?: AbortSignal
): Promise<DailyPrayerTimes | null> {
  if (settings.onlineCalculationEnabled === false) {
    return null;
  }

  try {
    const asrParam = settings.asrSchool === 'hanafi' ? 1 : 0;
    const tzParam = location.timezone ? `&timezonestring=${encodeURIComponent(location.timezone)}` : '';
    const url = `${APP_CONFIG.apis.aladhanBaseUrl}/timings?latitude=${encodeURIComponent(location.latitude)}&longitude=${encodeURIComponent(location.longitude)}&method=${encodeURIComponent(settings.methodId)}&school=${asrParam}${tzParam}`;

    const data = await fetchJson<{ code: number; data?: { timings?: Record<string, string> } }>(url, {
      timeoutMs: APP_CONFIG.network.prayerTimeoutMs,
      maxRetries: 1,
      signal,
    });

    if (!data || data.code !== 200 || !data.data?.timings) return null;

    const rawTimings = data.data.timings;
    const baseTimings: PrayerTimesRecord = {
      Fajr: cleanApiTime(rawTimings.Fajr),
      Sunrise: cleanApiTime(rawTimings.Sunrise),
      Dhuhr: cleanApiTime(rawTimings.Dhuhr),
      Asr: cleanApiTime(rawTimings.Asr),
      Sunset: cleanApiTime(rawTimings.Sunset || rawTimings.Maghrib),
      Maghrib: cleanApiTime(rawTimings.Maghrib),
      Isha: cleanApiTime(rawTimings.Isha),
      Imsak: cleanApiTime(rawTimings.Imsak || rawTimings.Fajr),
      Midnight: cleanApiTime(rawTimings.Midnight),
    };
    const timings = applyAdjustments(baseTimings, settings.adjustments);

    const nowInLoc = getNowInTimezone(location.timezone);
    const year = nowInLoc.getFullYear();
    const month = nowInLoc.getMonth() + 1;
    const day = nowInLoc.getDate();
    const dateStr = `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
    const cacheKeyVersion = buildScheduleCacheVersion(location, settings);
    const hijri = gregorianToHijri(nowInLoc, settings.hijriOffsetDays, lang);

    const schedule: DailyPrayerTimes = {
      compositeId: `${location.id}_${dateStr}_${cacheKeyVersion}`,
      cacheKeyVersion,
      dateString: dateStr,
      gregorianDate: {
        day,
        month,
        year,
        monthName: nowInLoc.toLocaleString(lang, { month: 'long' }),
        dayName: nowInLoc.toLocaleString(lang, { weekday: 'long' }),
      },
      hijriDate: hijri,
      timings,
      windowEnds: {
        Fajr: timings.Sunrise,
        Dhuhr: timings.Asr,
        Asr: timings.Sunset,
        Maghrib: timings.Isha,
        Isha: timings.Midnight,
      },
      locationId: location.id,
      calculationSource: 'aladhan_api',
      fetchedAt: Date.now(),
    };

    await savePrayerSchedule(schedule);
    return schedule;
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') return null;
    console.info('AlAdhan single-day timings API unavailable; falling back locally');
    return null;
  }
}

export async function fetchOrComputeMonthSchedule(
  year: number,
  month: number,
  location: LocationProfile,
  settings: PrayerCalculationSettings,
  lang: SupportedLanguage = 'en',
  signal?: AbortSignal
): Promise<DailyPrayerTimes[]> {
  const cacheKeyVersion = buildScheduleCacheVersion(location, settings);
  const syncKey = `${location.id}_${year}_${month}_${cacheKeyVersion}`;
  const existingSchedules = await getMonthlySchedules(location.id, year, month, cacheKeyVersion);
  const daysInMonth = new Date(year, month, 0).getDate();

  if (existingSchedules.length >= daysInMonth) {
    return existingSchedules.map((s) => reLocalizeSchedule(s, lang, settings.hijriOffsetDays));
  }

  const syncMeta = await getSyncMetadata(syncKey);
  const now = Date.now();
  const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;

  let schedules: DailyPrayerTimes[] = [];
  let fetchedFromApi = false;

  if (
    settings.onlineCalculationEnabled !== false &&
    isOnline &&
    (!syncMeta || now >= syncMeta.nextEligibleSync)
  ) {
    try {
      const asrParam = settings.asrSchool === 'hanafi' ? 1 : 0;
      const url = `${APP_CONFIG.apis.aladhanBaseUrl}/calendar/${year}/${month}?latitude=${encodeURIComponent(location.latitude)}&longitude=${encodeURIComponent(location.longitude)}&method=${encodeURIComponent(settings.methodId)}&school=${asrParam}`;

      const data = await fetchJson<{ code: number; data?: Array<{ timings: Record<string, string>; date: { gregorian: { day: string } } }> }>(url, {
        timeoutMs: APP_CONFIG.network.defaultTimeoutMs,
        maxRetries: 1,
        signal,
      });

      if (data && data.code === 200 && Array.isArray(data.data)) {
        schedules = data.data.map((dayItem) => {
          const rawTimings = dayItem.timings;
          const baseTimings: PrayerTimesRecord = {
            Fajr: cleanApiTime(rawTimings.Fajr),
            Sunrise: cleanApiTime(rawTimings.Sunrise),
            Dhuhr: cleanApiTime(rawTimings.Dhuhr),
            Asr: cleanApiTime(rawTimings.Asr),
            Sunset: cleanApiTime(rawTimings.Sunset || rawTimings.Maghrib),
            Maghrib: cleanApiTime(rawTimings.Maghrib),
            Isha: cleanApiTime(rawTimings.Isha),
            Imsak: cleanApiTime(rawTimings.Imsak || rawTimings.Fajr),
            Midnight: cleanApiTime(rawTimings.Midnight),
          };
          const timings = applyAdjustments(baseTimings, settings.adjustments);

          const dayNum = parseInt(dayItem.date.gregorian.day, 10);
          const dateStr = `${year}-${month.toString().padStart(2, '0')}-${dayNum.toString().padStart(2, '0')}`;
          const gDate = new Date(year, month - 1, dayNum);
          const hijri = gregorianToHijri(gDate, settings.hijriOffsetDays, lang);

          return {
            compositeId: `${location.id}_${dateStr}_${cacheKeyVersion}`,
            cacheKeyVersion,
            dateString: dateStr,
            gregorianDate: {
              day: dayNum,
              month,
              year,
              monthName: gDate.toLocaleString(lang, { month: 'long' }),
              dayName: gDate.toLocaleString(lang, { weekday: 'long' }),
            },
            hijriDate: hijri,
            timings,
            windowEnds: {
              Fajr: timings.Sunrise,
              Dhuhr: timings.Asr,
              Asr: timings.Sunset,
              Maghrib: timings.Isha,
              Isha: timings.Midnight,
            },
            locationId: location.id,
            calculationSource: 'aladhan_api',
            fetchedAt: now,
          };
        });

        fetchedFromApi = true;
      }
    } catch {
      // fallback to local astronomical engine below
    }
  }

  if (!fetchedFromApi || schedules.length === 0) {
    schedules = [];

    for (let dayNum = 1; dayNum <= daysInMonth; dayNum++) {
      // Compute target-date DST-aware timezone offset (noon UTC avoids boundary ambiguity)
      const refUtc = new Date(Date.UTC(year, month - 1, dayNum, 12, 0, 0));
      const timezoneOffset = getTimezoneOffsetHours(location.timezone, refUtc);
      const gDate = new Date(year, month - 1, dayNum, 12, 0, 0);

      const baseTimings = calculateLocalPrayerTimes(
        gDate,
        location.latitude,
        location.longitude,
        timezoneOffset,
        settings.methodId,
        settings.asrSchool,
        settings.highLatitudeRule
      );
      const timings = applyAdjustments(baseTimings, settings.adjustments);

      const dateStr = `${year}-${month.toString().padStart(2, '0')}-${dayNum.toString().padStart(2, '0')}`;
      const hijri = gregorianToHijri(gDate, settings.hijriOffsetDays, lang);

      schedules.push({
        compositeId: `${location.id}_${dateStr}_${cacheKeyVersion}`,
        cacheKeyVersion,
        dateString: dateStr,
        gregorianDate: {
          day: dayNum,
          month,
          year,
          monthName: gDate.toLocaleString(lang, { month: 'long' }),
          dayName: gDate.toLocaleString(lang, { weekday: 'long' }),
        },
        hijriDate: hijri,
        timings,
        windowEnds: {
          Fajr: timings.Sunrise,
          Dhuhr: timings.Asr,
          Asr: timings.Sunset,
          Maghrib: timings.Isha,
          Isha: timings.Midnight,
        },
        locationId: location.id,
        calculationSource: 'local_astronomical',
        fetchedAt: now,
      });
    }
  }

  await savePrayerSchedulesBatch(schedules);
  await saveSyncMetadata({
    key: syncKey,
    lastSuccessfulSync: now,
    nextEligibleSync: now + APP_CONFIG.network.cacheTtlMs,
    provider: fetchedFromApi ? 'AlAdhan API' : 'Local Astronomical Engine',
    daysCached: schedules.length,
    lastError: null,
  });

  return schedules;
}

export function reLocalizeSchedule(
  schedule: DailyPrayerTimes,
  lang: SupportedLanguage,
  hijriOffsetDays = 0
): DailyPrayerTimes {
  const { year, month, day } = schedule.gregorianDate;
  const gDate = new Date(year, month - 1, day, 12, 0, 0);
  const hijri = gregorianToHijri(gDate, hijriOffsetDays, lang);
  return {
    ...schedule,
    gregorianDate: {
      ...schedule.gregorianDate,
      monthName: gDate.toLocaleString(lang, { month: 'long' }),
      dayName: gDate.toLocaleString(lang, { weekday: 'long' }),
    },
    hijriDate: hijri,
  };
}

export async function getTodayPrayerTimes(
  location: LocationProfile,
  settings: PrayerCalculationSettings,
  lang: SupportedLanguage = 'en',
  forceFresh = false,
  signal?: AbortSignal
): Promise<DailyPrayerTimes> {
  const nowInLoc = getNowInTimezone(location.timezone);
  const year = nowInLoc.getFullYear();
  const month = nowInLoc.getMonth() + 1;
  const day = nowInLoc.getDate();
  const dateStr = `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
  const cacheKeyVersion = buildScheduleCacheVersion(location, settings);
  const compositeId = `${location.id}_${dateStr}_${cacheKeyVersion}`;

  if (!forceFresh) {
    const cached = await getPrayerScheduleByKey(compositeId);
    if (cached && cached.locationId === location.id && cached.timings?.Maghrib) {
      return reLocalizeSchedule(cached, lang, settings.hijriOffsetDays);
    }
  }

  const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
  if (settings.onlineCalculationEnabled !== false && isOnline) {
    const apiSchedule = await fetchTodayPrayerTimesFromApi(location, settings, lang, signal);
    if (apiSchedule) {
      // Background refresh of monthly schedule for calendar
      fetchOrComputeMonthSchedule(year, month, location, settings, lang, signal).catch(() => {});
      return apiSchedule;
    }
  }

  const monthSchedules = await fetchOrComputeMonthSchedule(year, month, location, settings, lang, signal);
  const todaySchedule = monthSchedules.find((s) => s.dateString === dateStr && s.locationId === location.id);
  if (todaySchedule) return todaySchedule;

  const tzOffset = getTimezoneOffsetHours(location.timezone, new Date());
  const baseTimings = calculateLocalPrayerTimes(
    nowInLoc,
    location.latitude,
    location.longitude,
    tzOffset,
    settings.methodId,
    settings.asrSchool,
    settings.highLatitudeRule
  );
  const timings = applyAdjustments(baseTimings, settings.adjustments);
  const hijri = gregorianToHijri(nowInLoc, settings.hijriOffsetDays, lang);

  const fallbackSchedule: DailyPrayerTimes = {
    compositeId,
    cacheKeyVersion,
    dateString: dateStr,
    gregorianDate: {
      day,
      month,
      year,
      monthName: nowInLoc.toLocaleString(lang, { month: 'long' }),
      dayName: nowInLoc.toLocaleString(lang, { weekday: 'long' }),
    },
    hijriDate: hijri,
    timings,
    windowEnds: {
      Fajr: timings.Sunrise,
      Dhuhr: timings.Asr,
      Asr: timings.Sunset,
      Maghrib: timings.Isha,
      Isha: timings.Midnight,
    },
    locationId: location.id,
    calculationSource: 'local_astronomical',
    fetchedAt: Date.now(),
  };

  await savePrayerSchedule(fallbackSchedule);
  return fallbackSchedule;
}

function parseWindowEndAfterStart(
  startDate: Date,
  endTimeStr: string | undefined,
  fallbackDate: Date
): Date {
  if (!endTimeStr) return new Date(fallbackDate);
  const candidate = parseTimeToTodayDate(endTimeStr, startDate);
  // Roll overnight prayer window ends (e.g., 00:00 or 00:30 after 18:21 Isha start) forward by 1 day
  if (candidate.getTime() <= startDate.getTime()) {
    candidate.setDate(candidate.getDate() + 1);
  }
  return candidate;
}

function clampProgressPercent(elapsedMs: number, totalMs: number): number {
  if (!Number.isFinite(totalMs) || totalMs <= 0) return 0;
  return Math.min(100, Math.max(0, (elapsedMs / totalMs) * 100));
}

function buildActiveWindowStatus(params: {
  prayer: PrayerName;
  startTime: string;
  endTime: string;
  startDate: Date;
  endDate: Date;
  nextPrayer: PrayerName;
  nextPrayerStartTime: string;
  nextPrayerStartDate: Date;
  nowMs: number;
  isMakruhTime: boolean;
  makruhReason: string;
  makruhCode?: 'sunrise' | 'zenith' | 'sunset';
}): CurrentPrayerStatus {
  const totalMs = Math.max(1, params.endDate.getTime() - params.startDate.getTime());
  const elapsedMs = params.nowMs - params.startDate.getTime();
  return {
    currentPrayer: params.prayer,
    currentPrayerStartTime: params.startTime,
    currentPrayerEndTime: params.endTime,
    currentPrayerTimeRemainingMs: Math.max(0, params.endDate.getTime() - params.nowMs),
    currentPrayerElapsedPercent: clampProgressPercent(elapsedMs, totalMs),
    windowEnded: false,
    lastEndedPrayer: null,
    nextPrayer: params.nextPrayer,
    nextPrayerStartTime: params.nextPrayerStartTime,
    nextPrayerTimeRemainingMs: Math.max(0, params.nextPrayerStartDate.getTime() - params.nowMs),
    isMakruhTime: params.isMakruhTime,
    makruhReason: params.makruhReason,
    makruhCode: params.makruhCode,
  };
}

function buildEndedWindowStatus(params: {
  lastEndedPrayer: PrayerName;
  startTime: string;
  endTime: string;
  nextPrayer: PrayerName;
  nextPrayerStartTime: string;
  nextPrayerStartDate: Date;
  nowMs: number;
  isMakruhTime: boolean;
  makruhReason: string;
  makruhCode?: 'sunrise' | 'zenith' | 'sunset';
}): CurrentPrayerStatus {
  return {
    currentPrayer: null,
    currentPrayerStartTime: params.startTime,
    currentPrayerEndTime: params.endTime,
    currentPrayerTimeRemainingMs: 0,
    currentPrayerElapsedPercent: 100,
    windowEnded: true,
    lastEndedPrayer: params.lastEndedPrayer,
    nextPrayer: params.nextPrayer,
    nextPrayerStartTime: params.nextPrayerStartTime,
    nextPrayerTimeRemainingMs: Math.max(0, params.nextPrayerStartDate.getTime() - params.nowMs),
    isMakruhTime: params.isMakruhTime,
    makruhReason: params.makruhReason,
    makruhCode: params.makruhCode,
  };
}

export function computeCurrentPrayerStatus(
  daily: DailyPrayerTimes,
  currentDate: Date = new Date()
): CurrentPrayerStatus {
  const { timings, windowEnds } = daily;

  const fajrStart = parseTimeToTodayDate(timings.Fajr, currentDate);
  const sunrise = parseTimeToTodayDate(timings.Sunrise, currentDate);
  const dhuhrStart = parseTimeToTodayDate(timings.Dhuhr, currentDate);
  const asrStart = parseTimeToTodayDate(timings.Asr, currentDate);
  const maghribStart = parseTimeToTodayDate(timings.Maghrib, currentDate);
  const ishaStart = parseTimeToTodayDate(timings.Isha, currentDate);

  const tomorrowFajr = new Date(fajrStart);
  tomorrowFajr.setDate(tomorrowFajr.getDate() + 1);

  const fajrEndTime = windowEnds.Fajr || timings.Sunrise;
  const dhuhrEndTime = windowEnds.Dhuhr || timings.Asr;
  const asrEndTime = windowEnds.Asr || timings.Sunset || timings.Maghrib;
  const maghribEndTime = windowEnds.Maghrib || timings.Isha;
  const ishaEndTime = windowEnds.Isha || timings.Midnight || timings.Fajr;

  const fajrEnd = parseWindowEndAfterStart(fajrStart, fajrEndTime, sunrise);
  const dhuhrEnd = parseWindowEndAfterStart(dhuhrStart, dhuhrEndTime, asrStart);
  const asrEnd = parseWindowEndAfterStart(asrStart, asrEndTime, maghribStart);
  const maghribEnd = parseWindowEndAfterStart(maghribStart, maghribEndTime, ishaStart);
  const ishaEnd = parseWindowEndAfterStart(ishaStart, ishaEndTime, tomorrowFajr);

  const prevIshaStart = new Date(ishaStart);
  prevIshaStart.setDate(prevIshaStart.getDate() - 1);
  const prevIshaEnd = parseWindowEndAfterStart(prevIshaStart, ishaEndTime, fajrStart);

  const nowMs = currentDate.getTime();

  let isMakruhTime = false;
  let makruhReason = '';
  let makruhCode: 'sunrise' | 'zenith' | 'sunset' | undefined;

  const sunriseMs = sunrise.getTime();
  if (nowMs >= sunriseMs && nowMs <= sunriseMs + 15 * 60 * 1000) {
    isMakruhTime = true;
    makruhCode = 'sunrise';
    makruhReason = 'During Sunrise (Shuruq) — Prohibited prayer period';
  } else if (nowMs >= dhuhrStart.getTime() - 10 * 60 * 1000 && nowMs < dhuhrStart.getTime()) {
    isMakruhTime = true;
    makruhCode = 'zenith';
    makruhReason = 'Solar Zenith (Istawa/Zawal) — Disliked prayer period before Dhuhr';
  } else if (nowMs >= maghribStart.getTime() - 15 * 60 * 1000 && nowMs < maghribStart.getTime()) {
    isMakruhTime = true;
    makruhCode = 'sunset';
    makruhReason = 'During Sunset (Ghurub) — Disliked prayer period except Asr of the day';
  }

  // Before today's Fajr: either yesterday's overnight Isha window is still active, or it has ended
  if (nowMs < fajrStart.getTime()) {
    if (nowMs < prevIshaEnd.getTime()) {
      return buildActiveWindowStatus({
        prayer: 'Isha',
        startTime: timings.Isha,
        endTime: ishaEndTime,
        startDate: prevIshaStart,
        endDate: prevIshaEnd,
        nextPrayer: 'Fajr',
        nextPrayerStartTime: timings.Fajr,
        nextPrayerStartDate: fajrStart,
        nowMs,
        isMakruhTime,
        makruhReason,
        makruhCode,
      });
    }
    return buildEndedWindowStatus({
      lastEndedPrayer: 'Isha',
      startTime: timings.Isha,
      endTime: ishaEndTime,
      nextPrayer: 'Fajr',
      nextPrayerStartTime: timings.Fajr,
      nextPrayerStartDate: fajrStart,
      nowMs,
      isMakruhTime,
      makruhReason,
      makruhCode,
    });
  }

  // Fajr -> Sunrise
  if (nowMs >= fajrStart.getTime() && nowMs < sunrise.getTime()) {
    if (nowMs < fajrEnd.getTime()) {
      return buildActiveWindowStatus({
        prayer: 'Fajr',
        startTime: timings.Fajr,
        endTime: fajrEndTime,
        startDate: fajrStart,
        endDate: fajrEnd,
        nextPrayer: 'Sunrise',
        nextPrayerStartTime: timings.Sunrise,
        nextPrayerStartDate: sunrise,
        nowMs,
        isMakruhTime,
        makruhReason,
        makruhCode,
      });
    }
    return buildEndedWindowStatus({
      lastEndedPrayer: 'Fajr',
      startTime: timings.Fajr,
      endTime: fajrEndTime,
      nextPrayer: 'Sunrise',
      nextPrayerStartTime: timings.Sunrise,
      nextPrayerStartDate: sunrise,
      nowMs,
      isMakruhTime,
      makruhReason,
      makruhCode,
    });
  }

  // Sunrise -> Dhuhr (no obligatory prayer active)
  if (nowMs >= sunrise.getTime() && nowMs < dhuhrStart.getTime()) {
    return buildEndedWindowStatus({
      lastEndedPrayer: 'Fajr',
      startTime: timings.Fajr,
      endTime: fajrEndTime,
      nextPrayer: 'Dhuhr',
      nextPrayerStartTime: timings.Dhuhr,
      nextPrayerStartDate: dhuhrStart,
      nowMs,
      isMakruhTime,
      makruhReason,
      makruhCode,
    });
  }

  // Dhuhr -> Asr
  if (nowMs >= dhuhrStart.getTime() && nowMs < asrStart.getTime()) {
    if (nowMs < dhuhrEnd.getTime()) {
      return buildActiveWindowStatus({
        prayer: 'Dhuhr',
        startTime: timings.Dhuhr,
        endTime: dhuhrEndTime,
        startDate: dhuhrStart,
        endDate: dhuhrEnd,
        nextPrayer: 'Asr',
        nextPrayerStartTime: timings.Asr,
        nextPrayerStartDate: asrStart,
        nowMs,
        isMakruhTime,
        makruhReason,
        makruhCode,
      });
    }
    return buildEndedWindowStatus({
      lastEndedPrayer: 'Dhuhr',
      startTime: timings.Dhuhr,
      endTime: dhuhrEndTime,
      nextPrayer: 'Asr',
      nextPrayerStartTime: timings.Asr,
      nextPrayerStartDate: asrStart,
      nowMs,
      isMakruhTime,
      makruhReason,
      makruhCode,
    });
  }

  // Asr -> Maghrib
  if (nowMs >= asrStart.getTime() && nowMs < maghribStart.getTime()) {
    if (nowMs < asrEnd.getTime()) {
      return buildActiveWindowStatus({
        prayer: 'Asr',
        startTime: timings.Asr,
        endTime: asrEndTime,
        startDate: asrStart,
        endDate: asrEnd,
        nextPrayer: 'Maghrib',
        nextPrayerStartTime: timings.Maghrib,
        nextPrayerStartDate: maghribStart,
        nowMs,
        isMakruhTime,
        makruhReason,
        makruhCode,
      });
    }
    return buildEndedWindowStatus({
      lastEndedPrayer: 'Asr',
      startTime: timings.Asr,
      endTime: asrEndTime,
      nextPrayer: 'Maghrib',
      nextPrayerStartTime: timings.Maghrib,
      nextPrayerStartDate: maghribStart,
      nowMs,
      isMakruhTime,
      makruhReason,
      makruhCode,
    });
  }

  // Maghrib -> Isha
  if (nowMs >= maghribStart.getTime() && nowMs < ishaStart.getTime()) {
    if (nowMs < maghribEnd.getTime()) {
      return buildActiveWindowStatus({
        prayer: 'Maghrib',
        startTime: timings.Maghrib,
        endTime: maghribEndTime,
        startDate: maghribStart,
        endDate: maghribEnd,
        nextPrayer: 'Isha',
        nextPrayerStartTime: timings.Isha,
        nextPrayerStartDate: ishaStart,
        nowMs,
        isMakruhTime,
        makruhReason,
        makruhCode,
      });
    }
    return buildEndedWindowStatus({
      lastEndedPrayer: 'Maghrib',
      startTime: timings.Maghrib,
      endTime: maghribEndTime,
      nextPrayer: 'Isha',
      nextPrayerStartTime: timings.Isha,
      nextPrayerStartDate: ishaStart,
      nowMs,
      isMakruhTime,
      makruhReason,
      makruhCode,
    });
  }

  // Isha -> configured Isha end (progress & remaining strictly use windowEnds.Isha;
  // nextPrayerTimeRemainingMs always counts down independently to tomorrow's Fajr)
  if (nowMs < ishaEnd.getTime()) {
    return buildActiveWindowStatus({
      prayer: 'Isha',
      startTime: timings.Isha,
      endTime: ishaEndTime,
      startDate: ishaStart,
      endDate: ishaEnd,
      nextPrayer: 'Fajr',
      nextPrayerStartTime: timings.Fajr,
      nextPrayerStartDate: tomorrowFajr,
      nowMs,
      isMakruhTime,
      makruhReason,
      makruhCode,
    });
  }

  // After configured Isha end and before tomorrow's Fajr
  return buildEndedWindowStatus({
    lastEndedPrayer: 'Isha',
    startTime: timings.Isha,
    endTime: ishaEndTime,
    nextPrayer: 'Fajr',
    nextPrayerStartTime: timings.Fajr,
    nextPrayerStartDate: tomorrowFajr,
    nowMs,
    isMakruhTime,
    makruhReason,
    makruhCode,
  });
}

export function formatTimeDisplay(
  timeStr: string,
  format: '12h' | '24h',
  lang: SupportedLanguage = 'en',
  useLocalizedDigits = false
): string {
  if (!timeStr) return '';
  const [hStr, mStr] = timeStr.split(':');
  let h = parseInt(hStr, 10);
  const m = parseInt(mStr, 10);

  if (Number.isNaN(h) || Number.isNaN(m)) return timeStr;

  if (format === '24h') {
    const out = `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
    return localizeDigits(out, lang, useLocalizedDigits);
  }

  const period = h >= 12 ? 'PM' : 'AM';
  h = h % 12;
  h = h ? h : 12;
  const out = `${h}:${m.toString().padStart(2, '0')} ${period}`;
  return localizeDigits(out, lang, useLocalizedDigits);
}

export function formatCountdownMs(
  ms: number,
  lang: SupportedLanguage = 'en',
  useLocalizedDigits = false
): string {
  if (ms <= 0) return localizeDigits('00:00:00', lang, useLocalizedDigits);
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const out =
    hours > 0
      ? `${hours}h ${minutes}m ${seconds}s`
      : `${minutes}m ${seconds}s`;
  return localizeDigits(out, lang, useLocalizedDigits);
}

export function getPrayerDurationMinutes(start: string, end: string): number {
  const [sh, sm] = start.split(':').map(Number);
  const [eh, em] = end.split(':').map(Number);
  if ([sh, sm, eh, em].some(Number.isNaN)) return 0;
  let diff = eh * 60 + em - (sh * 60 + sm);
  if (diff < 0) diff += 1440;
  return diff;
}
