import { DailyPrayerTimes, SupportedLanguage } from '../../types';

export type SpecialOccasionKind = 'eid_al_fitr' | 'eid_al_adha' | 'ramadan' | 'none';

export interface EidPrayerWindow {
  kind: 'eid_al_fitr' | 'eid_al_adha';
  startTime: string; // HH:mm — Ishraq (Sunrise + 15 min)
  endTime: string;   // HH:mm — before Zawal (Dhuhr - 10 min)
  status: 'upcoming' | 'open' | 'ended';
  remainingMs: number;
  elapsedPercent: number;
}

export interface RamadanFastingWindow {
  day: number;
  year: number;
  sehriEndTime: string; // HH:mm — Fajr (binding fast start)
  imsakTime: string;    // HH:mm — precautionary buffer (~10 min before Fajr)
  iftarTime: string;    // HH:mm — Maghrib
  phase: 'before_sehri' | 'fasting' | 'after_iftar';
  nextMilestone: 'sehri' | 'iftar';
  nextTimeRemainingMs: number;
  fastProgressPercent: number;
}

export interface SpecialOccasionStrings {
  eidAlFitrPrayer: string;
  eidAlAdhaPrayer: string;
  eidWindowLabel: string;
  eidWindowOpen: string;
  eidWindowUpcoming: string;
  eidWindowEnded: string;
  eidJamaatNote: string;
  ramadanDayLabel: string;
  sehriEnds: string;
  iftarAt: string;
  nextSehri: string;
  fastingNow: string;
}

export const SPECIAL_OCCASION_STRINGS: Record<SupportedLanguage, SpecialOccasionStrings> = {
  en: {
    eidAlFitrPrayer: 'Eid al-Fitr Prayer',
    eidAlAdhaPrayer: 'Eid al-Adha Prayer',
    eidWindowLabel: 'Ishraq to Zawal',
    eidWindowOpen: 'Prayer window open',
    eidWindowUpcoming: 'Starts in',
    eidWindowEnded: 'Window ended',
    eidJamaatNote: 'Exact jamaat time is set by your local Eidgah or masjid.',
    ramadanDayLabel: 'Ramadan Day',
    sehriEnds: 'Sehri ends',
    iftarAt: 'Iftar',
    nextSehri: 'Next Sehri',
    fastingNow: 'Fasting',
  },
  bn: {
    eidAlFitrPrayer: 'ঈদুল ফিতরের নামাজ',
    eidAlAdhaPrayer: 'ঈদুল আজহার নামাজ',
    eidWindowLabel: 'ইশরাক থেকে জাওয়ালের আগে',
    eidWindowOpen: 'নামাজের সময় চলছে',
    eidWindowUpcoming: 'শুরু হতে বাকি',
    eidWindowEnded: 'সময় শেষ',
    eidJamaatNote: 'সঠিক জামাতের সময় স্থানীয় ঈদগাহ বা মসজিদ অনুযায়ী।',
    ramadanDayLabel: 'রমজান দিন',
    sehriEnds: 'সেহরি শেষ',
    iftarAt: 'ইফতার',
    nextSehri: 'পরবর্তী সেহরি',
    fastingNow: 'রোজা চলছে',
  },
  hi: {
    eidAlFitrPrayer: 'ईद उल-फ़ित्र की नमाज़',
    eidAlAdhaPrayer: 'ईद उल-अज़हा की नमाज़',
    eidWindowLabel: 'इशराक़ से ज़वाल से पहले',
    eidWindowOpen: 'नमाज़ का समय जारी है',
    eidWindowUpcoming: 'शुरू होने में शेष',
    eidWindowEnded: 'समय समाप्त',
    eidJamaatNote: 'सही जमात का समय स्थानीय ईदगाह या मस्जिद के अनुसार।',
    ramadanDayLabel: 'रमज़ान दिन',
    sehriEnds: 'सेहरी समाप्त',
    iftarAt: 'इफ़्तार',
    nextSehri: 'अगली सेहरी',
    fastingNow: 'रोज़ा जारी',
  },
  ur: {
    eidAlFitrPrayer: 'نماز عید الفطر',
    eidAlAdhaPrayer: 'نماز عید الاضحیٰ',
    eidWindowLabel: 'اشراق سے زوال سے پہلے',
    eidWindowOpen: 'نماز کا وقت جاری ہے',
    eidWindowUpcoming: 'شروع ہونے میں باقی',
    eidWindowEnded: 'وقت ختم',
    eidJamaatNote: 'جماعت کا اصل وقت مقامی عیدگاہ یا مسجد کے مطابق ہوتا ہے۔',
    ramadanDayLabel: 'رمضان دن',
    sehriEnds: 'سحری ختم',
    iftarAt: 'افطار',
    nextSehri: 'اگلی سحری',
    fastingNow: 'روزہ جاری',
  },
  ar: {
    eidAlFitrPrayer: 'صلاة عيد الفطر',
    eidAlAdhaPrayer: 'صلاة عيد الأضحى',
    eidWindowLabel: 'من الإشراق إلى ما قبل الزوال',
    eidWindowOpen: 'وقت الصلاة متاح الآن',
    eidWindowUpcoming: 'تبدأ بعد',
    eidWindowEnded: 'انتهى الوقت',
    eidJamaatNote: 'وقت الجماعة الدقيق يحدده المسجد أو المصلى المحلي.',
    ramadanDayLabel: 'يوم رمضان',
    sehriEnds: 'نهاية السحور',
    iftarAt: 'الإفطار',
    nextSehri: 'السحور القادم',
    fastingNow: 'صيام الآن',
  },
};

export const EID_ISHRAQ_OFFSET_MINUTES = 15;
export const EID_ZAWAL_BUFFER_MINUTES = 10;

function addMinutesToHHMM(timeStr: string, offsetMinutes: number): string | null {
  if (!timeStr || typeof timeStr !== 'string') return null;
  const parts = timeStr.trim().split(':');
  if (parts.length < 2) return null;
  const h = parseInt(parts[0], 10);
  const m = parseInt(parts[1], 10);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  const total = (((h * 60 + m + offsetMinutes) % 1440) + 1440) % 1440;
  const nh = Math.floor(total / 60);
  const nm = total % 60;
  return `${String(nh).padStart(2, '0')}:${String(nm).padStart(2, '0')}`;
}

function parseHHMMOnDate(timeStr: string, baseDate: Date): Date | null {
  if (!timeStr) return null;
  const [hStr, mStr] = timeStr.trim().split(':');
  const h = parseInt(hStr, 10);
  const m = parseInt(mStr, 10);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  const d = new Date(baseDate);
  d.setHours(h, m, 0, 0);
  return d;
}

/**
 * Identifies whether a given Hijri calendar date is Eid al-Fitr (1 Shawwal),
 * Eid al-Adha (10 Dhul Hijjah), Ramadan (month 9), or an ordinary day.
 */
export function detectSpecialOccasion(
  hijri: { month: number; day: number } | null | undefined
): SpecialOccasionKind {
  if (!hijri) return 'none';
  if (hijri.month === 10 && hijri.day === 1) return 'eid_al_fitr';
  if (hijri.month === 12 && hijri.day === 10) return 'eid_al_adha';
  if (hijri.month === 9 && hijri.day >= 1 && hijri.day <= 30) return 'ramadan';
  return 'none';
}

/**
 * Calculates the authentic Eid prayer window for the user's exact local schedule:
 * - Starts at Ishraq (Sunrise + 15 minutes, aligned with sunrise Makruh end)
 * - Ends just before Zawal (Dhuhr - 10 minutes, aligned with zenith Makruh start)
 */
export function computeEidPrayerWindow(
  daily: DailyPrayerTimes,
  nowInLoc: Date,
  kind: 'eid_al_fitr' | 'eid_al_adha'
): EidPrayerWindow | null {
  const startTime = addMinutesToHHMM(daily.timings.Sunrise, EID_ISHRAQ_OFFSET_MINUTES);
  const endTime = addMinutesToHHMM(daily.timings.Dhuhr, -EID_ZAWAL_BUFFER_MINUTES);
  if (!startTime || !endTime) return null;

  const startDate = parseHHMMOnDate(startTime, nowInLoc);
  const endDate = parseHHMMOnDate(endTime, nowInLoc);
  if (!startDate || !endDate || endDate.getTime() <= startDate.getTime()) return null;

  const nowMs = nowInLoc.getTime();
  if (nowMs < startDate.getTime()) {
    return {
      kind,
      startTime,
      endTime,
      status: 'upcoming',
      remainingMs: Math.max(0, startDate.getTime() - nowMs),
      elapsedPercent: 0,
    };
  }
  if (nowMs < endDate.getTime()) {
    const total = Math.max(1, endDate.getTime() - startDate.getTime());
    const elapsed = nowMs - startDate.getTime();
    return {
      kind,
      startTime,
      endTime,
      status: 'open',
      remainingMs: Math.max(0, endDate.getTime() - nowMs),
      elapsedPercent: Math.min(100, Math.max(0, (elapsed / total) * 100)),
    };
  }

  return {
    kind,
    startTime,
    endTime,
    status: 'ended',
    remainingMs: 0,
    elapsedPercent: 100,
  };
}

/**
 * Computes location-bound Ramadan Sehri & Iftar fasting window and live countdown.
 * Uses Fajr as binding Sehri end and Maghrib as Iftar strictly in the active location timezone.
 */
export function computeRamadanFastingWindow(
  daily: DailyPrayerTimes,
  nowInLoc: Date
): RamadanFastingWindow | null {
  const fajrDate = parseHHMMOnDate(daily.timings.Fajr, nowInLoc);
  const maghribDate = parseHHMMOnDate(daily.timings.Maghrib, nowInLoc);
  if (!fajrDate || !maghribDate || maghribDate.getTime() <= fajrDate.getTime()) return null;

  const nowMs = nowInLoc.getTime();
  const base = {
    day: daily.hijriDate.day,
    year: daily.hijriDate.year,
    sehriEndTime: daily.timings.Fajr,
    imsakTime: daily.timings.Imsak || addMinutesToHHMM(daily.timings.Fajr, -10) || daily.timings.Fajr,
    iftarTime: daily.timings.Maghrib,
  };

  if (nowMs < fajrDate.getTime()) {
    return {
      ...base,
      phase: 'before_sehri',
      nextMilestone: 'sehri',
      nextTimeRemainingMs: Math.max(0, fajrDate.getTime() - nowMs),
      fastProgressPercent: 0,
    };
  }

  if (nowMs < maghribDate.getTime()) {
    const total = Math.max(1, maghribDate.getTime() - fajrDate.getTime());
    const elapsed = nowMs - fajrDate.getTime();
    return {
      ...base,
      phase: 'fasting',
      nextMilestone: 'iftar',
      nextTimeRemainingMs: Math.max(0, maghribDate.getTime() - nowMs),
      fastProgressPercent: Math.min(100, Math.max(0, (elapsed / total) * 100)),
    };
  }

  // After Maghrib: count down to tomorrow's Fajr (approximate next Sehri using today's local Fajr + 24h)
  const tomorrowFajr = new Date(fajrDate);
  tomorrowFajr.setDate(tomorrowFajr.getDate() + 1);
  return {
    ...base,
    phase: 'after_iftar',
    nextMilestone: 'sehri',
    nextTimeRemainingMs: Math.max(0, tomorrowFajr.getTime() - nowMs),
    fastProgressPercent: 100,
  };
}
