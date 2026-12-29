import { SupportedLanguage } from '../types';
import { localizeDigits } from './prayer-service';

export interface BengaliDateParts {
  day: number;
  monthIndex: number; // 0..11 (Boishakh..Chaitra)
  monthName: string;
  year: number;
  eraLabel: string;
  weekday: string;
  formatted: string;
}

const BENGALI_MONTHS: Record<SupportedLanguage, string[]> = {
  bn: ['বৈশাখ', 'জ্যৈষ্ঠ', 'আষাঢ়', 'শ্রাবণ', 'ভাদ্র', 'আশ্বিন', 'কার্তিক', 'অগ্রহায়ণ', 'পৌষ', 'মাঘ', 'ফাল্গুন', 'চৈত্র'],
  en: ['Boishakh', 'Joishtho', 'Asharh', 'Shrabon', 'Bhadro', 'Ashwin', 'Kartik', 'Agrahayan', 'Poush', 'Magh', 'Falgun', 'Chaitra'],
  hi: ['बैशाख', 'ज्येष्ठ', 'आषाढ़', 'श्रावण', 'भाद्र', 'आश्विन', 'कार्तिक', 'अग्रहायण', 'पौष', 'माघ', 'फाल्गुन', 'चैत्र'],
  ur: ['بیساکھ', 'جیٹھ', 'آساڑھ', 'ساون', 'بھادوں', 'اسوج', 'کاتک', 'اگھن', 'پوس', 'ماگھ', 'پھاگن', 'چیت'],
  ar: ['بايشاخ', 'جيشتو', 'آشار', 'شرابون', 'بادرو', 'أشوين', 'كارتيك', 'أغراهايان', 'بوش', 'ماغ', 'فالغون', 'تشايترا'],
};

const BENGALI_WEEKDAYS: Record<SupportedLanguage, string[]> = {
  bn: ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'],
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  hi: ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'],
  ur: ['اتوار', 'پیر', 'منگل', 'بدھ', 'جمعرات', 'جمعہ', 'ہفتہ'],
  ar: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
};

const BENGALI_ERA: Record<SupportedLanguage, string> = {
  bn: 'বঙ্গাব্দ',
  en: 'Bangabda',
  hi: 'बंगाब्द',
  ur: 'بنگالہ',
  ar: 'بنغابدا',
};

function isGregorianLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/**
 * Converts a Gregorian local calendar date (from `currentTime` in the user's active timezone)
 * to the revised Bengali solar calendar (Bangabda / বঙ্গাব্দ, Pohela Boishakh = 14 April).
 * Pure UTC-day arithmetic avoids DST off-by-one bugs.
 */
export function getBengaliDate(
  date: Date,
  language: SupportedLanguage = 'bn',
  useLocalDigits = true
): BengaliDateParts {
  const gYear = date.getFullYear();
  const gMonth = date.getMonth(); // 0..11
  const gDay = date.getDate();

  const pohelaThisYearUtc = Date.UTC(gYear, 3, 14); // April 14
  const targetUtc = Date.UTC(gYear, gMonth, gDay);

  const isBeforePohela = targetUtc < pohelaThisYearUtc;
  const bengaliYear = isBeforePohela ? gYear - 594 : gYear - 593;
  const startGregorianYear = isBeforePohela ? gYear - 1 : gYear;
  const startUtc = Date.UTC(startGregorianYear, 3, 14);

  let dayOfYear = Math.floor((targetUtc - startUtc) / 86_400_000) + 1;

  // Revised Bangla calendar (2019): 6×31, 4×30, Falgun (29 / 30 leap in the Feb's Gregorian year), Chaitra (30)
  const falgunGregorianYear = startGregorianYear + 1;
  const monthLengths = [
    31, // Boishakh
    31, // Joishtho
    31, // Asharh
    31, // Shrabon
    31, // Bhadro
    31, // Ashwin
    30, // Kartik
    30, // Agrahayan
    30, // Poush
    30, // Magh
    isGregorianLeapYear(falgunGregorianYear) ? 30 : 29, // Falgun
    30, // Chaitra
  ];

  let monthIndex = 0;
  while (monthIndex < monthLengths.length - 1 && dayOfYear > monthLengths[monthIndex]) {
    dayOfYear -= monthLengths[monthIndex];
    monthIndex++;
  }

  const months = BENGALI_MONTHS[language] || BENGALI_MONTHS.en;
  const weekdays = BENGALI_WEEKDAYS[language] || BENGALI_WEEKDAYS.en;
  const eraLabel = BENGALI_ERA[language] || BENGALI_ERA.en;
  const monthName = months[monthIndex] || months[0];
  const weekday = weekdays[date.getDay()] || '';

  const dStr = localizeDigits(dayOfYear, language, useLocalDigits);
  const yStr = localizeDigits(bengaliYear, language, useLocalDigits);

  return {
    day: dayOfYear,
    monthIndex,
    monthName,
    year: bengaliYear,
    eraLabel,
    weekday,
    formatted: `${dStr} ${monthName} ${yStr} ${eraLabel}`,
  };
}

/**
 * Stable local YYYY-MM-DD key used to detect midnight rollovers cleanly.
 */
export function getLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
