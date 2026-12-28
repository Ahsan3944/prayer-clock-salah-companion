import { AppRoute, SupportedLanguage } from '../types';
import { getSurahMeta } from '../data/surahs-meta';
import { PRESET_CITIES, PresetCity } from '../services/preset-cities';

export const SEO_LANGUAGES: SupportedLanguage[] = ['en', 'bn', 'hi', 'ur', 'ar'];

export const DEFAULT_PUBLIC_ORIGIN = 'https://prayer-clock-salah-companion.ai.studio';
export const SEO_SITE_NAME = 'Prayer Clock – Salah Companion';
export const SEO_OG_IMAGE_PATH = '/og-image.jpg';
export const SEO_OG_IMAGE_WIDTH = 1376;
export const SEO_OG_IMAGE_HEIGHT = 768;
export const SEO_LASTMOD_DATE = '2026-12-28';

export const OG_LOCALE_BY_LANG: Record<SupportedLanguage, string> = {
  en: 'en_US',
  bn: 'bn_BD',
  hi: 'hi_IN',
  ur: 'ur_PK',
  ar: 'ar_AR',
};

export const LANG_NATIVE_LABELS: Record<SupportedLanguage, string> = {
  en: 'English',
  bn: 'বাংলা',
  hi: 'हिन्दी',
  ur: 'اردو',
  ar: 'العربية',
};

export function isPreviewOrLocalHostname(hostname: string): boolean {
  const h = (hostname || '').toLowerCase();
  if (!h) return true;
  if (h === 'localhost' || h === '127.0.0.1' || h === '::1') return true;
  if (h.startsWith('ais-dev-') || h.startsWith('ais-pre-')) return true;
  if (h.endsWith('.run.app') || h.endsWith('.local')) return true;
  return false;
}

/**
 * Resolves the canonical public origin, rejecting localhost/preview domains.
 * Owners can override via APP_PUBLIC_ORIGIN or SITE_ORIGIN environment variables.
 */
export function resolvePublicOrigin(rawOrigin?: string | null): string {
  if (!rawOrigin || !rawOrigin.trim()) return DEFAULT_PUBLIC_ORIGIN;
  try {
    const parsed = new URL(rawOrigin.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return DEFAULT_PUBLIC_ORIGIN;
    }
    if (isPreviewOrLocalHostname(parsed.hostname)) {
      return DEFAULT_PUBLIC_ORIGIN;
    }
    return parsed.origin.replace(/\/+$/, '');
  } catch {
    return DEFAULT_PUBLIC_ORIGIN;
  }
}

export interface SeoSurahDef {
  number: number;
  slug: string;
}

export const FEATURED_SEO_SURAHS: SeoSurahDef[] = [
  { number: 1, slug: 'al-fatihah' },
  { number: 2, slug: 'al-baqarah' },
  { number: 3, slug: 'ali-imran' },
  { number: 12, slug: 'yusuf' },
  { number: 18, slug: 'al-kahf' },
  { number: 19, slug: 'maryam' },
  { number: 20, slug: 'ta-ha' },
  { number: 36, slug: 'ya-sin' },
  { number: 55, slug: 'ar-rahman' },
  { number: 56, slug: 'al-waqiah' },
  { number: 67, slug: 'al-mulk' },
  { number: 112, slug: 'al-ikhlas' },
];

export interface SeoCityDef {
  id: string;
  slug: string;
  names: Record<SupportedLanguage, string>;
  countries: Record<SupportedLanguage, string>;
  city: PresetCity;
}

function getPresetCityOrFallback(id: string): PresetCity {
  const found = PRESET_CITIES.find((c) => c.id === id);
  if (!found) {
    throw new Error(`Missing verified preset city: ${id}`);
  }
  return found;
}

export const FEATURED_SEO_CITIES: SeoCityDef[] = [
  {
    id: 'kolkata',
    slug: 'kolkata',
    names: { en: 'Kolkata', bn: 'কলকাতা', hi: 'कोलकाता', ur: 'کولکاتا', ar: 'كولكاتا' },
    countries: { en: 'India', bn: 'ভারত', hi: 'भारत', ur: 'بھارت', ar: 'الهند' },
    city: getPresetCityOrFallback('kolkata'),
  },
  {
    id: 'dhaka',
    slug: 'dhaka',
    names: { en: 'Dhaka', bn: 'ঢাকা', hi: 'ढाका', ur: 'ڈھاکہ', ar: 'دكا' },
    countries: { en: 'Bangladesh', bn: 'বাংলাদেশ', hi: 'बांग्लादेश', ur: 'بنگلہ دیش', ar: 'بنغلاديش' },
    city: getPresetCityOrFallback('dhaka'),
  },
  {
    id: 'delhi',
    slug: 'delhi',
    names: { en: 'Delhi', bn: 'দিল্লি', hi: 'दिल्ली', ur: 'دہلی', ar: 'دلهي' },
    countries: { en: 'India', bn: 'ভারত', hi: 'भारत', ur: 'بھارت', ar: 'الهند' },
    city: getPresetCityOrFallback('delhi'),
  },
  {
    id: 'mumbai',
    slug: 'mumbai',
    names: { en: 'Mumbai', bn: 'মুম্বাই', hi: 'मुंबई', ur: 'ممبئی', ar: 'مومباي' },
    countries: { en: 'India', bn: 'ভারত', hi: 'भारत', ur: 'بھارت', ar: 'الهند' },
    city: getPresetCityOrFallback('mumbai'),
  },
  {
    id: 'karachi',
    slug: 'karachi',
    names: { en: 'Karachi', bn: 'করাচি', hi: 'कराची', ur: 'کراچی', ar: 'كراتشي' },
    countries: { en: 'Pakistan', bn: 'পাকিস্তান', hi: 'पाकिस्तान', ur: 'پاکستان', ar: 'باكستان' },
    city: getPresetCityOrFallback('karachi'),
  },
  {
    id: 'makkah',
    slug: 'makkah',
    names: { en: 'Makkah', bn: 'মক্কা', hi: 'मक्का', ur: 'مکہ مکرمہ', ar: 'مكة المكرمة' },
    countries: { en: 'Saudi Arabia', bn: 'সৌদি আরব', hi: 'सऊदी अरब', ur: 'سعودی عرب', ar: 'المملكة العربية السعودية' },
    city: getPresetCityOrFallback('makkah'),
  },
  {
    id: 'madinah',
    slug: 'madinah',
    names: { en: 'Madinah', bn: 'মদিনা', hi: 'मदीना', ur: 'مدینہ منورہ', ar: 'المدينة المنورة' },
    countries: { en: 'Saudi Arabia', bn: 'সৌদি আরব', hi: 'सऊदी अरब', ur: 'سعودی عرب', ar: 'المملكة العربية السعودية' },
    city: getPresetCityOrFallback('madinah'),
  },
];

export const CORE_SEO_SLUGS = [
  '',
  'prayer-times',
  'quran',
  'hadith',
  'duas',
  'duas/morning',
  'duas/evening',
  'learn',
  'qibla',
  'tasbih',
  'islamic-calendar',
  'about',
  'faq',
  'sources',
  'privacy',
] as const;

export type CoreSeoSlug = (typeof CORE_SEO_SLUGS)[number];

export interface ParsedPublicPath {
  lang: SupportedLanguage;
  slug: string; // '' for lang home, 'about', 'quran/al-fatihah', 'prayer-times/kolkata', etc.
  route: AppRoute;
  param?: string;
  surahNumber?: number;
  cityDef?: SeoCityDef;
  isRootAlias?: boolean;
  openQiblaModal?: boolean;
  openTasbihTab?: boolean;
}

export function buildPublicPath(lang: SupportedLanguage, slug: string): string {
  const cleanSlug = slug.replace(/^\/+|\/+$/g, '');
  return cleanSlug ? `/${lang}/${cleanSlug}` : `/${lang}/`;
}

export function getAllIndexableSlugs(): string[] {
  const slugs: string[] = [...CORE_SEO_SLUGS];
  for (const s of FEATURED_SEO_SURAHS) {
    slugs.push(`quran/${s.slug}`);
  }
  for (const c of FEATURED_SEO_CITIES) {
    slugs.push(`prayer-times/${c.slug}`);
  }
  return slugs;
}

export function getAllIndexablePaths(): string[] {
  const paths: string[] = [];
  for (const lang of SEO_LANGUAGES) {
    for (const slug of getAllIndexableSlugs()) {
      paths.push(buildPublicPath(lang, slug));
    }
  }
  return paths;
}

export function parsePublicPath(rawPathname: string): ParsedPublicPath | null {
  const pathname = (rawPathname || '/').split('?')[0].split('#')[0];

  if (pathname === '/' || pathname === '') {
    return { lang: 'en', slug: '', route: 'home', isRootAlias: true };
  }

  const trimmed = pathname.replace(/^\/+|\/+$/g, '');
  const parts = trimmed.split('/');
  const maybeLang = parts[0] as SupportedLanguage;
  if (!SEO_LANGUAGES.includes(maybeLang)) {
    return null;
  }

  const rest = parts.slice(1).join('/');
  if (rest === '') {
    return { lang: maybeLang, slug: '', route: 'home' };
  }

  if (rest === 'prayer-times') {
    return { lang: maybeLang, slug: 'prayer-times', route: 'home' };
  }
  if (rest.startsWith('prayer-times/')) {
    const citySlug = rest.slice('prayer-times/'.length);
    const cityDef = FEATURED_SEO_CITIES.find((c) => c.slug === citySlug);
    if (!cityDef) return null;
    return { lang: maybeLang, slug: `prayer-times/${cityDef.slug}`, route: 'home', cityDef };
  }
  if (rest === 'quran') {
    return { lang: maybeLang, slug: 'quran', route: 'quran' };
  }
  if (rest.startsWith('quran/')) {
    const seg = rest.slice('quran/'.length);
    const bySlug = FEATURED_SEO_SURAHS.find((s) => s.slug === seg);
    if (bySlug) {
      return {
        lang: maybeLang,
        slug: `quran/${bySlug.slug}`,
        route: 'quran',
        param: String(bySlug.number),
        surahNumber: bySlug.number,
      };
    }
    if (/^\d+$/.test(seg)) {
      const n = Number(seg);
      if (n >= 1 && n <= 114) {
        const featured = FEATURED_SEO_SURAHS.find((s) => s.number === n);
        return {
          lang: maybeLang,
          slug: featured ? `quran/${featured.slug}` : `quran/${n}`,
          route: 'quran',
          param: String(n),
          surahNumber: n,
        };
      }
    }
    return null;
  }
  if (rest === 'hadith') return { lang: maybeLang, slug: 'hadith', route: 'hadith' };
  if (rest === 'duas') return { lang: maybeLang, slug: 'duas', route: 'dua' };
  if (rest === 'duas/morning') {
    return { lang: maybeLang, slug: 'duas/morning', route: 'dua', param: 'morning' };
  }
  if (rest === 'duas/evening') {
    return { lang: maybeLang, slug: 'duas/evening', route: 'dua', param: 'evening' };
  }
  if (rest === 'learn') return { lang: maybeLang, slug: 'learn', route: 'dua', param: 'learn' };
  if (rest === 'qibla') {
    return { lang: maybeLang, slug: 'qibla', route: 'home', openQiblaModal: true };
  }
  if (rest === 'tasbih') {
    return { lang: maybeLang, slug: 'tasbih', route: 'dua', param: 'tasbih', openTasbihTab: true };
  }
  if (rest === 'islamic-calendar') {
    return { lang: maybeLang, slug: 'islamic-calendar', route: 'calendar' };
  }
  if (rest === 'about') return { lang: maybeLang, slug: 'about', route: 'about' };
  if (rest === 'faq') return { lang: maybeLang, slug: 'faq', route: 'faq' };
  if (rest === 'sources') return { lang: maybeLang, slug: 'sources', route: 'sources' };
  if (rest === 'privacy') return { lang: maybeLang, slug: 'privacy', route: 'privacy' };

  return null;
}

/** Maps an internal AppRoute back to its clean public SEO slug when one exists. */
export function appRouteToPublicSlug(route: AppRoute, param?: string): string | null {
  switch (route) {
    case 'home':
      return '';
    case 'quran': {
      if (param) {
        const surahNum = parseInt(param.split(':')[0], 10);
        const featured = FEATURED_SEO_SURAHS.find((s) => s.number === surahNum);
        if (featured) return `quran/${featured.slug}`;
        if (Number.isInteger(surahNum) && surahNum >= 1 && surahNum <= 114) {
          return `quran/${surahNum}`;
        }
      }
      return 'quran';
    }
    case 'hadith':
      return 'hadith';
    case 'dua':
      if (param === 'morning') return 'duas/morning';
      if (param === 'evening') return 'duas/evening';
      if (param === 'learn') return 'learn';
      if (param === 'tasbih') return 'tasbih';
      if (param === 'saved') return null; // keep private/saved view as hash state
      return 'duas';
    case 'calendar':
      return 'islamic-calendar';
    case 'about':
      return 'about';
    case 'faq':
      return 'faq';
    case 'sources':
      return 'sources';
    case 'privacy':
      return 'privacy';
    default:
      return null;
  }
}

interface CoreCopy {
  title: string;
  description: string;
  h1: string;
  lead: string;
  breadcrumb: string;
}

const CORE_SEO_COPY: Record<SupportedLanguage, Record<CoreSeoSlug, CoreCopy>> = {
  en: {
    '': {
      title: 'Prayer Clock – Prayer Times, Quran, Hadith & Duas',
      description:
        'Check local prayer times, read and listen to the Quran, explore Hadith, learn daily duas and find the Qibla direction with a free, ad-free Islamic app.',
      h1: 'Prayer Clock – Salah Companion',
      lead: 'A free, ad-free Islamic web app for daily prayer times, multilingual Quran reading and recitation, Hadith references, 44 daily Duas, Qibla direction, Hijri calendar, and digital Tasbih.',
      breadcrumb: 'Home',
    },
    'prayer-times': {
      title: 'Prayer Times Today – Salah Timings & Methods | Prayer Clock',
      description:
        'View accurate daily prayer times (Fajr, Sunrise, Dhuhr, Asr, Maghrib, Isha) with Hanafi and Standard Asr schools, offline calculation, and local city guides.',
      h1: 'Prayer Times Today & Calculation Methods',
      lead: 'Check Fajr, Sunrise, Dhuhr, Asr, Maghrib, and Isha timings using recognized calculation methods with offline astronomical fallback and optional AlAdhan online sync.',
      breadcrumb: 'Prayer Times',
    },
    quran: {
      title: 'Online Quran Reader – Translations & Audio | Prayer Clock',
      description:
        'Read all 114 Surahs and 30 Juz of the Quran online with Bengali, Hindi, Urdu, and English translations, Arabic audio recitation, live word sync, and offline caching.',
      h1: 'Al-Quran Reader with Translations & Recitation',
      lead: 'Explore all 114 Surahs and 30 Juz with Arabic text, authorized QuranEnc translations, side-by-side compare mode, footnotes, and continuous Arabic recitation.',
      breadcrumb: 'Quran',
    },
    hadith: {
      title: 'Read Sahih Bukhari & Hadith Online | Prayer Clock',
      description:
        'Explore Sahih al-Bukhari chapters and HadeethEnc translations across five languages with clear Arabic grading disclosures, word meanings, and source references.',
      h1: 'Hadith Library – Sahih al-Bukhari & HadeethEnc',
      lead: 'Browse curated prophetic narrations, Sahih al-Bukhari books, and HadeethEnc encyclopedia records with source links, explanations, and authoritative grading notes.',
      breadcrumb: 'Hadith',
    },
    duas: {
      title: 'Daily Islamic Duas & Adhkar Library | Prayer Clock',
      description:
        'Discover 44 authentic daily Islamic duas and adhkar across 17 categories with Arabic text, transliteration, translations in five languages, references, and Tasbih.',
      h1: 'Daily Duas & Adhkar Library',
      lead: 'Read 44 supplications organized into 17 practical categories—covering morning and evening Adhkar, sleep, travel, purification, mosque entry, forgiveness, and protection.',
      breadcrumb: 'Duas',
    },
    'duas/morning': {
      title: 'Morning Adhkar & Duas with Arabic & Meaning | Prayer Clock',
      description:
        'Recite daily morning adhkar and prophetic supplications with Arabic text, transliteration, translations, Sunnah counts, and source references.',
      h1: 'Morning Adhkar & Supplications',
      lead: 'Start the day with authentic morning remembrance and supplications, complete with prescribed counts, translations, and a guided Tasbih mode.',
      breadcrumb: 'Morning Adhkar',
    },
    'duas/evening': {
      title: 'Evening Adhkar & Night Duas | Prayer Clock',
      description:
        'Recite authentic evening adhkar and protective supplications after Asr or Maghrib with Arabic text, transliteration, meanings, and references.',
      h1: 'Evening Adhkar & Protection Duas',
      lead: 'Reflect with daily evening remembrance and bedtime supplications accompanied by translations in five languages and reference citations.',
      breadcrumb: 'Evening Adhkar',
    },
    learn: {
      title: 'Islamic Education for Beginners – 15 Lessons | Prayer Clock',
      description:
        'Learn everyday Islamic etiquette, greetings, responses, and prophetic manners through 15 concise lessons with Arabic phrases and source references.',
      h1: 'Daily Islamic Education & Etiquette',
      lead: 'Explore 15 practical beginner-friendly lessons covering greetings, travel manners, hygiene, worship etiquette, family relationships, and responding with mercy.',
      breadcrumb: 'Learn',
    },
    qibla: {
      title: 'Qibla Direction Online & Kaaba Bearing | Prayer Clock',
      description:
        'Find the accurate Qibla direction toward the Kaaba in Makkah from your city using great-circle bearing calculations with optional compass sensor mode.',
      h1: 'Qibla Direction Finder',
      lead: 'Calculate the direction to the Kaaba from any location with a static degree bearing fallback and optional opt-in device compass sensor support.',
      breadcrumb: 'Qibla',
    },
    tasbih: {
      title: 'Digital Tasbih Counter & Dhikr Tracker | Prayer Clock',
      description:
        'Use a free, distraction-free digital Tasbih counter for post-prayer adhkar (33/33/34 and 33/33/33+1) or open custom dhikr sessions offline.',
      h1: 'Digital Tasbih Counter',
      lead: 'Track daily dhikr and post-Salah remembrances with Sunnah presets, optional vibration feedback, and local offline progress saving.',
      breadcrumb: 'Tasbih',
    },
    'islamic-calendar': {
      title: 'Islamic Calendar & Hijri Date Today | Prayer Clock',
      description:
        'Check today’s Hijri date alongside the Gregorian calendar, monthly prayer timetables, and moon sighting adjustment (-2 to +2 days).',
      h1: 'Islamic Hijri Calendar & Monthly Timetable',
      lead: 'View calculated Hijri dates (Umm al-Qura with tabular fallback), browse notable historical events, and adjust for local moon sighting by up to two days.',
      breadcrumb: 'Islamic Calendar',
    },
    about: {
      title: 'About Prayer Clock – Free, Ad-Free Islamic Companion',
      description:
        'Learn about Prayer Clock’s mission, prayer calculation methods, Quran and Hadith sources, audio transparency, offline capabilities, and ad-free commitment.',
      h1: 'About Prayer Clock – Salah Companion',
      lead: 'Prayer Clock – Salah Companion is a free, ad-free Islamic web application designed to help Muslims with their daily worship in one accessible platform.',
      breadcrumb: 'About',
    },
    faq: {
      title: 'FAQ – Prayer Times, Quran, Audio & Privacy | Prayer Clock',
      description:
        'Find clear answers to 35 common questions about prayer calculations, Quran translations, Arabic audio, Hadith references, offline use, and privacy.',
      h1: 'Frequently Asked Questions',
      lead: 'Search 35 practical answers covering prayer timings, location privacy, Qibla compass, Quran reading and audio, Hadith sources, Duas, offline caching, and support.',
      breadcrumb: 'FAQ',
    },
    sources: {
      title: 'Content Sources & Attribution Credits | Prayer Clock',
      description:
        'Review all external providers used by Prayer Clock, including QuranEnc, HadeethEnc, MP3Quran, EveryAyah, AlAdhan, Sunnah.com, and IslamHouse confirmation.',
      h1: 'Content Sources & Attribution Credits',
      lead: 'Full transparency on every Quran translation, Hadith dataset, audio stream, and prayer timetable provider used inside Prayer Clock.',
      breadcrumb: 'Sources',
    },
    privacy: {
      title: 'Privacy Policy – Local Storage & Location | Prayer Clock',
      description:
        'Understand how Prayer Clock handles local browser storage, optional location requests, third-party APIs, and issue reporting with no mandatory accounts.',
      h1: 'Privacy Policy',
      lead: 'No accounts, no ads, and no tracking scripts. Read how your settings, bookmarks, and optional location requests are handled locally in your browser.',
      breadcrumb: 'Privacy Policy',
    },
  },
  bn: {
    '': {
      title: 'নামাজের সময়সূচি, বাংলা কুরআন, হাদিস ও দোয়া | Prayer Clock',
      description:
        'আজকের নামাজের সময়সূচি দেখুন, বাংলা অনুবাদসহ কুরআন পড়ুন ও তেলাওয়াত শুনুন। হাদিস, দৈনন্দিন দোয়া, কিবলা ও ডিজিটাল তাসবিহ ব্যবহার করুন বিনামূল্যে।',
      h1: 'Prayer Clock – সালাত ও দৈনন্দিন ইবাদত সহায়ক',
      lead: 'বিনামূল্যে ও বিজ্ঞাপনমুক্ত ইসলামিক ওয়েব অ্যাপ: আজকের নামাজের সময়সূচি, বাংলা অনুবাদসহ কুরআন ও তেলাওয়াত, হাদিস, ৪৪টি দৈনন্দিন দোয়া, কিবলা নির্ণয়, হিজরি তারিখ ও ডিজিটাল তাসবিহ।',
      breadcrumb: 'হোম',
    },
    'prayer-times': {
      title: 'আজকের নামাজের সময়সূচি ও হিসাব পদ্ধতি | Prayer Clock',
      description:
        'আজকের ফজর, সূর্যোদয়, যোহর, আসর, মাগরিব ও ইশার সময় জানুন। হানাফি ও স্ট্যান্ডার্ড আসর, অফলাইন জ্যোতির্বৈজ্ঞানিক হিসাব ও শহরভিত্তিক সময়সূচি।',
      h1: 'আজকের নামাজের সময়সূচি ও হিসাব পদ্ধতি',
      lead: 'স্বীকৃত হিসাব পদ্ধতি ও হানাফি/স্ট্যান্ডার্ড আসর বিকল্পসহ ফজর থেকে ইশা পর্যন্ত দৈনিক নামাজের সময় জানুন—ইন্টারনেট ছাড়াই কাজ করে।',
      breadcrumb: 'নামাজের সময়',
    },
    quran: {
      title: 'বাংলা কুরআন – অনুবাদ ও তেলাওয়াত শুনুন | Prayer Clock',
      description:
        '১১৪ সূরা ও ৩০ পারা বাংলা অনুবাদসহ কুরআন পড়ুন, আরবি তেলাওয়াত শুনুন, লাইভ শব্দ সিঙ্ক দেখুন এবং অফলাইনে সংরক্ষণ করুন।',
      h1: 'বাংলা অনুবাদসহ আল-কুরআন ও তেলাওয়াত',
      lead: 'আরবি পাঠ, অনুমোদিত QuranEnc অনুবাদ (রাওয়াদ ও ড. জাকারিয়া), তুলনা মোড, পাদটীকা ও ধারাবাহিক তেলাওয়াতসহ সম্পূর্ণ ১১৪ সূরা পড়ুন।',
      breadcrumb: 'কুরআন',
    },
    hadith: {
      title: 'বাংলা হাদিস ও সহিহ বুখারি পড়ুন | Prayer Clock',
      description:
        'সহিহ বুখারি অধ্যায় ও HadeethEnc অনুবাদ ৫ ভাষায় পড়ুন—প্রামাণিক আরবি মানদণ্ড, ব্যাখ্যা, শব্দের অর্থ ও রেফারেন্স লিঙ্কসহ।',
      h1: 'হাদিস লাইব্রেরি – সহিহ বুখারি ও HadeethEnc',
      lead: 'বাছাইকৃত হাদিস, সহিহ বুখারি অধ্যায় ও HadeethEnc বিশ্বকোষ ব্রাউজ করুন স্পষ্ট আরবি মানদণ্ড ও সূত্র উল্লেখসহ।',
      breadcrumb: 'হাদিস',
    },
    duas: {
      title: 'দৈনন্দিন দোয়া ও সকাল-সন্ধ্যার আযকার | Prayer Clock',
      description:
        '১৭টি ক্যাটাগরিতে ৪৪টি দৈনন্দিন দোয়া ও আযকার—আরবি পাঠ, উচ্চারণ, বাংলা অর্থ, রেফারেন্স ও তাসবিহসহ বিনামূল্যে পড়ুন।',
      h1: 'দৈনন্দিন দোয়া ও আযকার লাইব্রেরি',
      lead: 'সকাল-সন্ধ্যা, ঘুম, সফর, ওযু, মসজিদ, ক্ষমা প্রার্থনা ও আরোগ্যের জন্য ৪৪টি প্রামাণিক দোয়া ১৭টি ক্যাটাগরিতে সাজানো।',
      breadcrumb: 'দোয়া',
    },
    'duas/morning': {
      title: 'সকালের দোয়া ও আযকার – অর্থ ও আমল | Prayer Clock',
      description:
        'সকালের প্রামাণিক দোয়া ও আযকার আরবি পাঠ, উচ্চারণ, বাংলা অনুবাদ, সুন্নাহ সংখ্যা ও রেফারেন্সসহ পড়ুন।',
      h1: 'সকালের দোয়া ও আযকার',
      lead: 'সুন্নাহ সংখ্যা, বাংলা অনুবাদ ও গাইডেড তাসবিহ সুবিধাসহ সকালের আযকার শুরু করুন।',
      breadcrumb: 'সকালের দোয়া',
    },
    'duas/evening': {
      title: 'সন্ধ্যার দোয়া ও ঘুমানোর আমল | Prayer Clock',
      description:
        'সন্ধ্যার আযকার ও সুরক্ষার দোয়া আরবি, উচ্চারণ, বাংলা অর্থ ও নির্ভরযোগ্য রেফারেন্সসহ পড়ুন।',
      h1: 'সন্ধ্যার দোয়া ও আযকার',
      lead: 'আসর বা মাগরিবের পর এবং ঘুমানোর আগে পড়ার মতো প্রামাণিক দোয়া ও আযকার।',
      breadcrumb: 'সন্ধ্যার দোয়া',
    },
    learn: {
      title: 'নতুনদের জন্য ইসলামিক শিক্ষা – ১৫টি পাঠ | Prayer Clock',
      description:
        'দৈনন্দিন সালাম, আদব, সফর, পবিত্রতা ও ইবাদতের ১৫টি সহজ ইসলামিক শিক্ষা পাঠ আরবি ও রেফারেন্সসহ শিখুন।',
      h1: 'দৈনন্দিন ইসলামিক শিক্ষা ও আদব',
      lead: 'নতুন ও সাধারণ পাঠকের জন্য ১৫টি সংক্ষিপ্ত ও বাস্তবভিত্তিক ইসলামিক আদব ও শিক্ষামূলক পাঠ।',
      breadcrumb: 'শিক্ষা',
    },
    qibla: {
      title: 'কিবলা নির্ণয় – কাবার সঠিক দিক | Prayer Clock',
      description:
        'আপনার অবস্থান থেকে মক্কার কাবা শরীফের সঠিক কিবলা দিক ও ডিগ্রি নির্ণয় করুন—কম্পাস সেন্সর ও স্ট্যাটিক ফলব্যাকসহ।',
      h1: 'কিবলা নির্ণয় ও কম্পাস',
      lead: 'যে কোনো শহর থেকে কাবার সঠিক দিক নির্ণয় করুন; সেন্সর না থাকলেও স্ট্যাটিক ডিগ্রি হিসাব সর্বদা কাজ করে।',
      breadcrumb: 'কিবলা',
    },
    tasbih: {
      title: 'ডিজিটাল তাসবিহ কাউন্টার ও যিকির | Prayer Clock',
      description:
        'নামাজের পরের তাসবিহ (৩৩/৩৩/৩৪ ও ৩৩/৩৩/৩৩+১) ও ব্যক্তিগত যিকিরের জন্য সহজ ও অফলাইন ডিজিটাল তাসবিহ কাউন্টার।',
      h1: 'ডিজিটাল তাসবিহ কাউন্টার',
      lead: 'বিনামূল্যে, বিজ্ঞাপনমুক্ত ও অফলাইনে কাজ করে এমন সহজ ডিজিটাল তাসবিহ।',
      breadcrumb: 'তাসবিহ',
    },
    'islamic-calendar': {
      title: 'আজকের হিজরি তারিখ ও ইসলামিক ক্যালেন্ডার | Prayer Clock',
      description:
        'আজকের হিজরি তারিখ, গ্রেগরিয়ান তারিখ, মাসিক নামাজের সময়সূচি এবং চাঁদ দেখার সমন্বয় (-২ থেকে +২ দিন) দেখুন।',
      h1: 'ইসলামিক হিজরি ক্যালেন্ডার ও মাসিক সূচি',
      lead: 'হিসাবকৃত হিজরি তারিখ ও মাসিক নামাজের সময়সূচি দেখুন; স্থানীয় চাঁদ দেখার ভিত্তিতে ±২ দিন সমন্বয় করুন।',
      breadcrumb: 'হিজরি ক্যালেন্ডার',
    },
    about: {
      title: 'আমাদের সম্পর্কে – Prayer Clock | বিনামূল্যে ইসলামিক অ্যাপ',
      description:
        'Prayer Clock-এর লক্ষ্য, নামাজের হিসাব পদ্ধতি, কুরআন ও হাদিসের উৎস, অডিও স্বচ্ছতা, অফলাইন সুবিধা ও বিজ্ঞাপনমুক্ত অঙ্গীকার জানুন।',
      h1: 'Prayer Clock – সালাত সহায়ক সম্পর্কে',
      lead: 'Prayer Clock একটি বিনামূল্যে ও বিজ্ঞাপনমুক্ত ইসলামিক ওয়েব অ্যাপ, যা দৈনন্দিন ইবাদতকে সহজ ও নির্ভরযোগ্য করতে তৈরি।',
      breadcrumb: 'আমাদের সম্পর্কে',
    },
    faq: {
      title: 'সাধারণ প্রশ্নোত্তর (FAQ) | Prayer Clock',
      description:
        'নামাজের সময়, বাংলা কুরআন, তেলাওয়াত অডিও, হাদিস, দোয়া, অফলাইন ব্যবহার, গোপনীয়তা ও রিপোর্ট সংক্রান্ত ৩৫টি প্রশ্নের উত্তর।',
      h1: 'সাধারণ প্রশ্নোত্তর (FAQ)',
      lead: 'অ্যাপের প্রকৃত কার্যকারিতা ভিত্তিক ৩৫টি প্রয়োজনীয় প্রশ্ন ও সহজ উত্তর খুঁজুন।',
      breadcrumb: 'প্রশ্নোত্তর',
    },
    sources: {
      title: 'কনটেন্ট উৎস ও কৃতজ্ঞতা স্বীকার | Prayer Clock',
      description:
        'QuranEnc, HadeethEnc, MP3Quran, EveryAyah, AlAdhan, Sunnah.com এবং IslamHouse অনুমোদনসহ সকল উৎসের তালিকা।',
      h1: 'কনটেন্ট উৎস ও কৃতজ্ঞতা',
      lead: 'কুরআন অনুবাদ, হাদিস, অডিও স্ট্রিম এবং নামাজের সময়সূচির প্রতিটি উৎসের স্পষ্ট বিবরণ।',
      breadcrumb: 'উৎসসমূহ',
    },
    privacy: {
      title: 'গোপনীয়তা নীতি – লোকাল স্টোরেজ ও অবস্থান | Prayer Clock',
      description:
        'Prayer Clock কীভাবে লোকাল স্টোরেজ, ঐচ্ছিক অবস্থান ও বাহ্যিক API ব্যবহার করে—অ্যাকাউন্ট বা ট্র্যাকিং ছাড়া।',
      h1: 'গোপনীয়তা নীতি',
      lead: 'কোনো অ্যাকাউন্ট, বিজ্ঞাপন বা ট্র্যাকিং স্ক্রিপ্ট নেই। আপনার তথ্য ব্রাউজারেই সুরক্ষিত থাকে।',
      breadcrumb: 'গোপনীয়তা',
    },
  },
  hi: {
    '': {
      title: 'आज की नमाज़ का समय, क़ुरआन हिंदी, हदीस और दुआ | Prayer Clock',
      description:
        'आज की नमाज़ का समय देखें, हिंदी अनुवाद के साथ क़ुरआन पढ़ें और तिलावत सुनें। हदीस, दैनिक दुआ, क़िबला दिशा और डिजिटल तस्बीह बिल्कुल मुफ्त।',
      h1: 'Prayer Clock – नमाज़ और दैनिक इबादत साथी',
      lead: 'निःशुल्क और विज्ञापन-मुक्त इस्लामी वेब ऐप: नमाज़ का समय, बहुभाषी क़ुरआन व तिलावत, हदीस, 44 दैनिक दुआएँ, क़िबला दिशा, हिजरी कैलेंडर और तस्बीह।',
      breadcrumb: 'होम',
    },
    'prayer-times': {
      title: 'आज की नमाज़ का समय और गणना विधि | Prayer Clock',
      description: 'फज्र, सूर्योदय, ज़ुहर, असर, मग़रिब और इशा का दैनिक समय जानें—हनफ़ी व मानक असर और ऑफ़लाइन गणना सहित।',
      h1: 'आज की नमाज़ का समय और गणना विधियाँ',
      lead: 'मान्यता प्राप्त गणना विधियों के साथ फज्र से इशा तक का समय देखें, ऑनलाइन या पूरी तरह ऑफ़लाइन।',
      breadcrumb: 'नमाज़ का समय',
    },
    quran: {
      title: 'क़ुरआन हिंदी में – अनुवाद और तिलावत | Prayer Clock',
      description: 'सभी 114 सूरह और 30 पारे हिंदी, बंगाली, उर्दू और अंग्रेज़ी अनुवाद व अरबी तिलावत के साथ ऑनलाइन पढ़ें।',
      h1: 'अल-क़ुरआन रीडर – अनुवाद और तिलावत',
      lead: 'अरबी पाठ, प्रामाणिक QuranEnc अनुवाद, तुलना मोड, फुटनोट और निरंतर अरबी तिलावत का आनंद लें।',
      breadcrumb: 'क़ुरआन',
    },
    hadith: {
      title: 'हदीस हिंदी में – सहीह बुख़ारी और विश्वकोश | Prayer Clock',
      description: 'सहीह अल-बुख़ारी अध्याय और HadeethEnc अनुवाद पाँच भाषाओं में प्रामाणिक अरबी दर्जे और संदर्भ के साथ पढ़ें।',
      h1: 'हदीस लाइब्रेरी – सहीह बुख़ारी और HadeethEnc',
      lead: 'प्रामाणिक हदीस संदर्भ, व्याख्या और शब्दार्थ पाँच भाषाओं में खोजें।',
      breadcrumb: 'हदीस',
    },
    duas: {
      title: 'इस्लामिक दुआ और दैनिक अज़कार | Prayer Clock',
      description: '17 श्रेणियों में 44 प्रामाणिक इस्लामिक दुआएँ अरबी पाठ, उच्चारण, हिंदी अर्थ और संदर्भ के साथ पढ़ें।',
      h1: 'दैनिक दुआ और अज़कार लाइब्रेरी',
      lead: 'सुबह-शाम के अज़कार, नींद, सफ़र, वुज़ू, मस्जिद और सुरक्षा के लिए 44 प्रमाणित दुआएँ।',
      breadcrumb: 'दुआ',
    },
    'duas/morning': {
      title: 'सुबह के अज़कार और दुआएँ | Prayer Clock',
      description: 'सुबह की प्रामाणिक दुआएँ अरबी, उच्चारण, अनुवाद, सुन्नत गिनती और संदर्भ के साथ पढ़ें।',
      h1: 'सुबह के अज़कार और दुआएँ',
      lead: 'सुन्नत गिनती और गाइडेड तस्बीह के साथ अपने दिन की शुरुआत करें।',
      breadcrumb: 'सुबह की दुआएँ',
    },
    'duas/evening': {
      title: 'शाम के अज़कार और सुरक्षा की दुआएँ | Prayer Clock',
      description: 'शाम की दुआएँ और सोने से पहले के अज़कार अरबी पाठ, अर्थ और संदर्भ सहित पढ़ें।',
      h1: 'शाम के अज़कार और दुआएँ',
      lead: 'असर या मग़रिब के बाद और सोने से पहले की प्रामाणिक दुआएँ।',
      breadcrumb: 'शाम की दुआएँ',
    },
    learn: {
      title: 'शुरुआती इस्लामी शिक्षा – 15 पाठ | Prayer Clock',
      description: 'सलाम, रोज़मर्रा के आदाब, सफ़र और इबादत से जुड़े 15 आसान इस्लामी पाठ संदर्भ सहित सीखें।',
      h1: 'दैनिक इस्लामी शिक्षा और आदाब',
      lead: 'नए सीखने वालों के लिए 15 सरल और व्यावहारिक इस्लामी पाठ।',
      breadcrumb: 'सीखें',
    },
    qibla: {
      title: 'क़िबला दिशा ऑनलाइन – काबा की दिशा | Prayer Clock',
      description: 'किसी भी शहर से मक्का स्थित काबा की सही क़िबला दिशा और डिग्री तुरंत जानें।',
      h1: 'क़िबला दिशा खोजक',
      lead: 'कंपास सेंसर और स्टैटिक डिग्री फ़ॉलबैक दोनों के साथ सटीक क़िबला कोण जानें।',
      breadcrumb: 'क़िबला',
    },
    tasbih: {
      title: 'डिजिटल तस्बीह काउंटर और ज़िक्र | Prayer Clock',
      description: 'नमाज़ के बाद के अज़कार (33/33/34 और 33/33/33+1) के लिए निःशुल्क ऑफ़लाइन डिजिटल तस्बीह।',
      h1: 'डिजिटल तस्बीह काउंटर',
      lead: 'सरल, शांत और ऑफ़लाइन चलने वाला दैनिक ज़िक्र काउंटर।',
      breadcrumb: 'तस्बीह',
    },
    'islamic-calendar': {
      title: 'इस्लामी कैलेंडर और आज की हिजरी तिथि | Prayer Clock',
      description: 'आज की हिजरी तिथि, ग्रेगोरियन कैलेंडर, मासिक नमाज़ समय और चाँद समायोजन (-2 से +2 दिन) देखें।',
      h1: 'इस्लामी हिजरी कैलेंडर',
      lead: 'गणना की गई हिजरी तिथि और मासिक समय-सारणी, स्थानीय चाँद समायोजन सहित।',
      breadcrumb: 'इस्लामी कैलेंडर',
    },
    about: {
      title: 'हमारे बारे में – Prayer Clock | निःशुल्क इस्लामी ऐप',
      description: 'Prayer Clock के मिशन, नमाज़ गणना विधियों, क़ुरआन व हदीस स्रोतों, ऑडियो पारदर्शिता और विज्ञापन-मुक्त संकल्प के बारे में जानें।',
      h1: 'Prayer Clock – सलात साथी के बारे में',
      lead: 'Prayer Clock एक निःशुल्क, विज्ञापन-मुक्त इस्लामी वेब ऐप है जो आपकी दैनिक इबादत में सहायता करता है।',
      breadcrumb: 'हमारे बारे में',
    },
    faq: {
      title: 'अक्सर पूछे जाने वाले प्रश्न (FAQ) | Prayer Clock',
      description: 'नमाज़ के समय, क़ुरआन अनुवाद, ऑडियो, हदीस, ऑफ़लाइन उपयोग और गोपनीयता से जुड़े 35 प्रश्नों के उत्तर।',
      h1: 'अक्सर पूछे जाने वाले प्रश्न',
      lead: 'ऐप की वास्तविक सुविधाओं पर आधारित 35 उपयोगी प्रश्न और स्पष्ट उत्तर।',
      breadcrumb: 'FAQ',
    },
    sources: {
      title: 'सामग्री स्रोत और श्रेय | Prayer Clock',
      description: 'QuranEnc, HadeethEnc, MP3Quran, EveryAyah, AlAdhan और IslamHouse पुष्टि सहित सभी स्रोतों की सूची।',
      h1: 'सामग्री स्रोत और श्रेय',
      lead: 'प्रत्येक अनुवाद, हदीस संग्रह, ऑडियो और समय-सारणी प्रदाता की स्पष्ट जानकारी।',
      breadcrumb: 'स्रोत',
    },
    privacy: {
      title: 'गोपनीयता नीति – लोकल स्टोरेज व स्थान | Prayer Clock',
      description: 'जानें कि Prayer Clock बिना किसी खाते या विज्ञापन के लोकल स्टोरेज और वैकल्पिक स्थान का उपयोग कैसे करता है।',
      h1: 'गोपनीयता नीति',
      lead: 'कोई खाता नहीं, कोई विज्ञापन नहीं, कोई ट्रैकिंग नहीं।',
      breadcrumb: 'गोपनीयता',
    },
  },
  ur: {
    '': {
      title: 'نماز کے اوقات، قرآن اردو ترجمہ، حدیث اور دعائیں | Prayer Clock',
      description:
        'مقامی نماز کے اوقات دیکھیں، اردو ترجمہ کے ساتھ قرآن پڑھیں اور تلاوت سنیں۔ صحیح بخاری، روزانہ کی دعائیں، قبلہ کی سمت اور ڈیجیٹل تسبیح مفت استعمال کریں۔',
      h1: 'Prayer Clock – نماز اور روزمرہ عبادت کا ساتھی',
      lead: 'مفت اور اشتہارات سے پاک اسلامی ویب ایپ: نماز کے اوقات، کثیر لسانی قرآن و تلاوت، حدیث، 44 دعائیں، قبلہ رخ، ہجری کیلنڈر اور ڈیجیٹل تسبیح۔',
      breadcrumb: 'ہوم',
    },
    'prayer-times': {
      title: 'آج کے نماز کے اوقات اور طریقہ حساب | Prayer Clock',
      description: 'فجر، طلوع آفتاب، ظہر، عصر، مغرب اور عشاء کے اوقات حنفی و معیاری عصر اور آف لائن حساب کے ساتھ دیکھیں۔',
      h1: 'نماز کے اوقات اور طریقۂ حساب',
      lead: 'مستند فلکیاتی حساب اور اختیار کے مطابق آن لائن AlAdhan کے ساتھ روزانہ نماز کے اوقات۔',
      breadcrumb: 'نماز کے اوقات',
    },
    quran: {
      title: 'قرآن اردو ترجمہ اور تلاوت آن لائن | Prayer Clock',
      description: '114 سورتیں اور 30 پارے اردو، بنگالی، ہندی اور انگریزی تراجم اور عربی تلاوت کے ساتھ پڑھیں اور آف لائن محفوظ کریں۔',
      h1: 'القرآن ریڈر مع ترجمہ و تلاوت',
      lead: 'عربی متن، مستند QuranEnc تراجم، موازنہ موڈ، حواشی اور مسلسل عربی تلاوت۔',
      breadcrumb: 'قرآن',
    },
    hadith: {
      title: 'صحیح بخاری اور احادیث آن لائن | Prayer Clock',
      description: 'صحیح البخاری کے ابواب اور HadeethEnc تراجم پانچ زبانوں میں مستند عربی درجہ بندی اور حوالہ جات کے ساتھ پڑھیں۔',
      h1: 'حدیث لائبریری – صحیح بخاری اور HadeethEnc',
      lead: 'مستند احادیث، تشریح اور الفاظ کے معانی حوالہ جات کے ساتھ۔',
      breadcrumb: 'حدیث',
    },
    duas: {
      title: 'روزانہ کی دعائیں اور اذکار | Prayer Clock',
      description: '17 زمروں میں 44 مستند دعائیں عربی متن، تلفظ، اردو ترجمہ اور حوالوں کے ساتھ پڑھیں۔',
      h1: 'روزانہ کی دعائیں اور اذکار لائبریری',
      lead: 'صبح و شام کے اذکار، نیند، سفر، وضو، مسجد اور حفاظت کی 44 دعائیں۔',
      breadcrumb: 'دعائیں',
    },
    'duas/morning': {
      title: 'صبح کے اذکار اور دعائیں | Prayer Clock',
      description: 'صبح کے مسنون اذکار عربی متن، ترجمہ، تعداد اور حوالوں کے ساتھ پڑھیں۔',
      h1: 'صبح کے اذکار اور دعائیں',
      lead: 'مسنون تعداد اور تسبیح کاؤنٹر کے ساتھ اپنے دن کا آغاز کریں۔',
      breadcrumb: 'صبح کے اذکار',
    },
    'duas/evening': {
      title: 'شام کے اذکار اور حفاظتی دعائیں | Prayer Clock',
      description: 'شام کے مسنون اذکار اور سونے سے پہلے کی دعائیں ترجمے اور حوالوں سمیت پڑھیں۔',
      h1: 'شام کے اذکار اور دعائیں',
      lead: 'عصر یا مغرب کے بعد اور رات کے لیے مستند اذکار و دعائیں۔',
      breadcrumb: 'شام کے اذکار',
    },
    learn: {
      title: 'ابتدائی اسلامی تعلیم – 15 اسباق | Prayer Clock',
      description: 'سلام، روزمرہ آداب، سفر اور عبادت سے متعلق 15 آسان اسلامی اسباق حوالوں کے ساتھ سیکھیں۔',
      h1: 'روزمرہ اسلامی تعلیم اور آداب',
      lead: 'نئے سیکھنے والوں کے لیے 15 مختصر اور عملی اسباق۔',
      breadcrumb: 'تعلیم',
    },
    qibla: {
      title: 'قبلہ کی سمت آن لائن – کعبہ کا رخ | Prayer Clock',
      description: 'اپنے شہر سے مکہ مکرمہ میں کعبہ کی درست قبلہ سمت اور زاویہ معلوم کریں۔',
      h1: 'قبلہ کی سمت تلاش کریں',
      lead: 'ڈیوائس کمپاس سینسر اور مستند جغرافیائی زاویہ کے ساتھ قبلہ رخ معلوم کریں۔',
      breadcrumb: 'قبلہ',
    },
    tasbih: {
      title: 'ڈیجیٹل تسبیح کاؤنٹر اور اذکار | Prayer Clock',
      description: 'نماز کے بعد کے اذکار (33/33/34 اور 33/33/33+1) کے لیے مفت اور آف لائن ڈیجیٹل تسبیح۔',
      h1: 'ڈیجیٹل تسبیح کاؤنٹر',
      lead: 'روزانہ کے اذکار کے لیے سادہ اور آف لائن تسبیح کاؤنٹر۔',
      breadcrumb: 'تسبیح',
    },
    'islamic-calendar': {
      title: 'اسلامی کیلنڈر اور آج کی ہجری تاریخ | Prayer Clock',
      description: 'آج کی ہجری تاریخ، عیسوی کیلنڈر، ماہانہ نماز اوقات اور رویت ہلال کی ایڈجسٹمنٹ (-2 تا +2 دن) دیکھیں۔',
      h1: 'اسلامی ہجری کیلنڈر',
      lead: 'حساب شدہ ہجری تاریخ اور ماہانہ نماز جدول، مقامی رویت ہلال کی ایڈجسٹمنٹ کے ساتھ۔',
      breadcrumb: 'ہجری کیلنڈر',
    },
    about: {
      title: 'ہمارے بارے میں – Prayer Clock | مفت اسلامی ایپ',
      description: 'Prayer Clock کے مقصد، نماز کے طریقۂ حساب، قرآن و حدیث کے ذرائع، آڈیو شفافیت اور اشتہار سے پاک عزم کے بارے میں جانیں۔',
      h1: 'Prayer Clock – صلاۃ ساتھی کے بارے میں',
      lead: 'Prayer Clock ایک مفت اور اشتہارات سے پاک اسلامی ویب ایپ ہے۔',
      breadcrumb: 'ہمارے بارے میں',
    },
    faq: {
      title: 'عام سوالات اور جوابات (FAQ) | Prayer Clock',
      description: 'نماز کے اوقات، قرآن، آڈیو، حدیث، آف لائن استعمال اور رازداری سے متعلق 35 سوالات کے جوابات۔',
      h1: 'عام سوالات اور جوابات',
      lead: 'ایپ کی اصل خصوصیات پر مبنی 35 مفید سوالات اور مختصر جوابات۔',
      breadcrumb: 'سوالات',
    },
    sources: {
      title: 'مواد کے ذرائع اور حوالہ جات | Prayer Clock',
      description: 'QuranEnc، HadeethEnc، MP3Quran، EveryAyah، AlAdhan اور IslamHouse کی تصدیق سمیت تمام ذرائع کی فہرست۔',
      h1: 'مواد کے ذرائع اور حوالہ جات',
      lead: 'تمام تراجم، حدیث کے مجموعوں اور آڈیو ذرائع کی مکمل شفافیت۔',
      breadcrumb: 'ذرائع',
    },
    privacy: {
      title: 'رازداری کی پالیسی | Prayer Clock',
      description: 'جانیں کہ Prayer Clock بغیر اکاؤنٹ یا اشتہار کے لوکل اسٹوریج اور اختیاری مقام کا استعمال کیسے کرتا ہے۔',
      h1: 'رازداری کی پالیسی',
      lead: 'کوئی اکاؤنٹ نہیں، کوئی اشتہار نہیں، کوئی ٹریکنگ نہیں۔',
      breadcrumb: 'رازداری',
    },
  },
  ar: {
    '': {
      title: 'مواقيت الصلاة والقرآن الكريم والأحاديث والأذكار | Prayer Clock',
      description:
        'تحقق من مواقيت الصلاة اليومية واقرأ واستمع إلى القرآن الكريم وتصفح الأحاديث والأذكار اليومية واتجاه القبلة مجاناً وبدون إعلانات.',
      h1: 'Prayer Clock – رفيق الصلاة والعبادة اليومية',
      lead: 'تطبيق ويب إسلامي مجاني وبدون إعلانات لمواقيت الصلاة وقراءة القرآن الكريم وتلاوته والأحاديث النبوية و44 دعاءً يومياً واتجاه القبلة والتقويم الهجري والمسبحة.',
      breadcrumb: 'الرئيسية',
    },
    'prayer-times': {
      title: 'مواقيت الصلاة اليوم وطرق الحساب | Prayer Clock',
      description: 'اعرض مواقيت الفجر والشروق والظهر والعصر والمغرب والعشاء مع المذهب الحنفي والجمهور والحساب دون إنترنت.',
      h1: 'مواقيت الصلاة اليوم وطرق الحساب',
      lead: 'تحقق من أوقات الصلوات الخمس باستخدام طرق حساب معترف بها مع إمكانية العمل دون إنترنت.',
      breadcrumb: 'مواقيت الصلاة',
    },
    quran: {
      title: 'القرآن الكريم – قراءة وتلاوة وترجمات | Prayer Clock',
      description: 'اقرأ 114 سورة و30 جزءاً من القرآن الكريم مع ترجمات معتمدة وتلاوة عربية متواصلة وتزامن للكلمات وحفظ دون إنترنت.',
      h1: 'قارئ القرآن الكريم مع التلاوة والترجمات',
      lead: 'تصفح جميع السور مع النص العربي وترجمات QuranEnc المعتمدة ووضع المقارنة والحواشي والتلاوة المستمرة.',
      breadcrumb: 'القرآن الكريم',
    },
    hadith: {
      title: 'الأحاديث النبوية – صحيح البخاري وموسوعة الحديث | Prayer Clock',
      description: 'تصفح كتب صحيح البخاري وترجمات موسوعة الحديث بخمس لغات مع توضيح الحكم العربي المعتمد ومعاني الكلمات.',
      h1: 'مكتبة الحديث – صحيح البخاري وموسوعة الحديث',
      lead: 'استكشف الأحاديث النبوية الموثقة والشروح ومعاني المفردات مع روابط المراجع الأصلية.',
      breadcrumb: 'الحديث',
    },
    duas: {
      title: 'أذكار الصباح والمساء والأدعية اليومية | Prayer Clock',
      description: 'تصفح 44 دعاءً وذكراً مأثوراً في 17 قسماً مع النص العربي والترجمات والمراجع والمسبحة الرقمية.',
      h1: 'مكتبة الأدعية والأذكار اليومية',
      lead: 'أدعية وأذكار موثقة للصباح والمساء والنوم والسفر والطهارة والمسجد والاستغفار والشفاء.',
      breadcrumb: 'الأذكار',
    },
    'duas/morning': {
      title: 'أذكار الصباح مع العدد والمرجع | Prayer Clock',
      description: 'اقرأ أذكار الصباح المأثورة مع النص العربي والأعداد المسنونة والترجمات والمراجع.',
      h1: 'أذكار الصباح',
      lead: 'ابدأ يومك بأذكار الصباح المأثورة مع مسبحة مدمجة وسهلة الاستخدام.',
      breadcrumb: 'أذكار الصباح',
    },
    'duas/evening': {
      title: 'أذكار المساء وأدعية الحفظ | Prayer Clock',
      description: 'اقرأ أذكار المساء والنوم المأثورة مع النص العربي والترجمات والمراجع الموثقة.',
      h1: 'أذكار المساء',
      lead: 'أذكار المساء والحفظ اليومية بعد العصر أو المغرب وقبل النوم.',
      breadcrumb: 'أذكار المساء',
    },
    learn: {
      title: 'التعليم الإسلامي للمبتدئين – 15 درساً | Prayer Clock',
      description: 'تعلم آداب السلام والسفر والنظافة والعبادة اليومية عبر 15 درساً مبسطاً مع المراجع.',
      h1: 'التعليم الإسلامي والآداب اليومية',
      lead: '15 درساً عملياً مبسطاً تناسب المبتدئين وجميع المستخدمين.',
      breadcrumb: 'التعليم',
    },
    qibla: {
      title: 'اتجاه القبلة عبر الإنترنت نحو الكعبة | Prayer Clock',
      description: 'اعرف اتجاه القبلة الدقيق نحو الكعبة المشرفة من مدينتك مع دعم البوصلة والزاوية الثابتة.',
      h1: 'تحديد اتجاه القبلة',
      lead: 'حساب دقيق لزاوية القبلة مع خيار تفعيل مستشعر البوصلة في جهازك.',
      breadcrumb: 'القبلة',
    },
    tasbih: {
      title: 'المسبحة الرقمية وعداد الذكر | Prayer Clock',
      description: 'استخدم مسبحة رقمية مجانية وخالية من الإعلانات لأذكار بعد الصلاة والذكر اليومي دون إنترنت.',
      h1: 'المسبحة الرقمية',
      lead: 'عداد ذكر هادئ يعمل دون إنترنت مع قوالب الأذكار المسنونة.',
      breadcrumb: 'المسبحة',
    },
    'islamic-calendar': {
      title: 'التقويم الهجري والتاريخ اليوم | Prayer Clock',
      description: 'اعرض التاريخ الهجري والميلادي اليوم وجدول مواقيت الصلاة الشهري وتعديل رؤية الهلال (-2 إلى +2 يوم).',
      h1: 'التقويم الهجري وجدول الصلاة الشهري',
      lead: 'متابعة التاريخ الهجري المحسوب مع إمكانية التعديل حسب الرؤية المحلية.',
      breadcrumb: 'التقويم الهجري',
    },
    about: {
      title: 'عن Prayer Clock – تطبيق إسلامي مجاني بلا إعلانات',
      description: 'تعرف على رسالة Prayer Clock وطرق حساب الصلاة ومصادر القرآن والحديث وشفافية الصوت والتزامنا بالمجانية.',
      h1: 'عن Prayer Clock – رفيق الصلاة',
      lead: 'تطبيق ويب إسلامي مجاني وخالٍ من الإعلانات صُمم لمساعدة المسلمين في عبادتهم اليومية.',
      breadcrumb: 'عن التطبيق',
    },
    faq: {
      title: 'الأسئلة الشائعة (FAQ) | Prayer Clock',
      description: 'إجابات واضحة على 35 سؤالاً حول مواقيت الصلاة والقرآن والصوت والحديث والعمل دون إنترنت والخصوصية.',
      h1: 'الأسئلة الشائعة',
      lead: 'ابحث في 35 إجابة عملية حول ميزات التطبيق الحقيقية والخصوصية ومصادر المحتوى.',
      breadcrumb: 'الأسئلة الشائعة',
    },
    sources: {
      title: 'مصادر المحتوى وحقوق الإسناد | Prayer Clock',
      description: 'قائمة جميع المصادر الخارجية المعتمدة: QuranEnc وHadeethEnc وMP3Quran وEveryAyah وAlAdhan وIslamHouse.',
      h1: 'مصادر المحتوى وحقوق الإسناد',
      lead: 'شفافية كاملة حول كل ترجمة قرآنية ومصدر حديث وبث صوتي وخدمة مواقيت صلاة.',
      breadcrumb: 'المصادر',
    },
    privacy: {
      title: 'سياسة الخصوصية والتخزين المحلي | Prayer Clock',
      description: 'تعرف على كيفية تعامل Prayer Clock مع التخزين المحلي وطلبات الموقع الاختيارية دون حسابات أو إعلانات.',
      h1: 'سياسة الخصوصية',
      lead: 'لا حسابات ولا إعلانات ولا أدوات تتبع. تُحفظ بياناتك محلياً في متصفحك.',
      breadcrumb: 'الخصوصية',
    },
  },
};

export interface InternalNavLink {
  href: string;
  label: string;
}

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export interface ResolvedPageMetadata {
  lang: SupportedLanguage;
  dir: 'ltr' | 'rtl';
  slug: string;
  canonicalUrl: string;
  ogUrl: string;
  ogLocale: string;
  title: string;
  description: string;
  h1: string;
  lead: string;
  alternates: Array<{ hreflang: string; href: string }>;
  breadcrumbs: BreadcrumbItem[];
  internalLinks: InternalNavLink[];
  schemaType: 'WebPage' | 'AboutPage';
  surahNumber?: number;
  cityDef?: SeoCityDef;
}

function getCoreLinks(lang: SupportedLanguage): InternalNavLink[] {
  const c = CORE_SEO_COPY[lang];
  return [
    { href: buildPublicPath(lang, ''), label: c[''].breadcrumb },
    { href: buildPublicPath(lang, 'prayer-times'), label: c['prayer-times'].breadcrumb },
    { href: buildPublicPath(lang, 'quran'), label: c.quran.breadcrumb },
    { href: buildPublicPath(lang, 'hadith'), label: c.hadith.breadcrumb },
    { href: buildPublicPath(lang, 'duas'), label: c.duas.breadcrumb },
    { href: buildPublicPath(lang, 'learn'), label: c.learn.breadcrumb },
    { href: buildPublicPath(lang, 'qibla'), label: c.qibla.breadcrumb },
    { href: buildPublicPath(lang, 'tasbih'), label: c.tasbih.breadcrumb },
    { href: buildPublicPath(lang, 'islamic-calendar'), label: c['islamic-calendar'].breadcrumb },
    { href: buildPublicPath(lang, 'about'), label: c.about.breadcrumb },
    { href: buildPublicPath(lang, 'faq'), label: c.faq.breadcrumb },
    { href: buildPublicPath(lang, 'sources'), label: c.sources.breadcrumb },
    { href: buildPublicPath(lang, 'privacy'), label: c.privacy.breadcrumb },
  ];
}

export function getPageMetadata(
  lang: SupportedLanguage,
  slug: string,
  publicOrigin: string
): ResolvedPageMetadata {
  const origin = resolvePublicOrigin(publicOrigin);
  const cleanSlug = slug.replace(/^\/+|\/+$/g, '');
  const canonicalPath = buildPublicPath(lang, cleanSlug);
  const canonicalUrl = `${origin}${canonicalPath}`;
  const dir: 'ltr' | 'rtl' = lang === 'ar' || lang === 'ur' ? 'rtl' : 'ltr';
  const copy = CORE_SEO_COPY[lang];

  const alternates = [
    ...SEO_LANGUAGES.map((l) => ({
      hreflang: l,
      href: `${origin}${buildPublicPath(l, cleanSlug)}`,
    })),
    {
      hreflang: 'x-default',
      href: `${origin}${buildPublicPath('en', cleanSlug)}`,
    },
  ];

  // Dynamic Surah SEO pages
  if (cleanSlug.startsWith('quran/')) {
    const surahSlug = cleanSlug.slice('quran/'.length);
    const featured = FEATURED_SEO_SURAHS.find((s) => s.slug === surahSlug || String(s.number) === surahSlug);
    const num = featured?.number ?? Number(surahSlug);
    const meta = getSurahMeta(num);
    if (meta) {
      const sName = lang === 'bn' ? meta.nameBn : lang === 'ar' ? meta.nameAr : meta.nameEn;
      const revLabel =
        meta.revelation === 'Meccan'
          ? { en: 'Meccan', bn: 'মাক্কী', hi: 'मक्की', ur: 'مکی', ar: 'مكية' }[lang]
          : { en: 'Medinan', bn: 'মাদানী', hi: 'मदनी', ur: 'مدنی', ar: 'مدنية' }[lang];
      const titleByLang: Record<SupportedLanguage, string> = {
        en: `Surah ${meta.nameEn} (${meta.number}) – Read & Listen | Prayer Clock`,
        bn: `সূরা ${meta.nameBn} (${meta.number}) – বাংলা অনুবাদ ও তেলাওয়াত | Prayer Clock`,
        hi: `सूरह ${meta.nameEn} (${meta.number}) – हिंदी अनुवाद और तिलावत | Prayer Clock`,
        ur: `سورہ ${meta.nameAr} (${meta.number}) – ترجمہ اور تلاوت | Prayer Clock`,
        ar: `سورة ${meta.nameAr} (${meta.number}) – قراءة وتلاوة | Prayer Clock`,
      };
      const descByLang: Record<SupportedLanguage, string> = {
        en: `Read Surah ${meta.nameEn} (${meta.nameAr}) online with ${meta.ayahs} ayahs (${revLabel}, Juz ${meta.juzStart}), multilingual translations, footnotes, and Arabic recitation audio.`,
        bn: `সূরা ${meta.nameBn} (${meta.nameAr}) পড়ুন ও তেলাওয়াত শুনুন—মোট ${meta.ayahs} আয়াত (${revLabel}, পারা ${meta.juzStart}), বাংলা অনুবাদ ও পাদটীকাসহ।`,
        hi: `सूरह ${meta.nameEn} (${meta.nameAr}) ऑनलाइन पढ़ें—${meta.ayahs} आयतें (${revLabel}, पारा ${meta.juzStart}), अनुवाद और अरबी तिलावत सहित।`,
        ur: `سورہ ${meta.nameAr} آن لائن پڑھیں—${meta.ayahs} آیات (${revLabel}، پارہ ${meta.juzStart})، ترجمے اور عربی تلاوت کے ساتھ۔`,
        ar: `اقرأ سورة ${meta.nameAr} (${meta.ayahs} آية، ${revLabel}، الجزء ${meta.juzStart}) مع التلاوة العربية والترجمات المعتمدة والحواشي.`,
      };
      return {
        lang,
        dir,
        slug: cleanSlug,
        canonicalUrl,
        ogUrl: canonicalUrl,
        ogLocale: OG_LOCALE_BY_LANG[lang],
        title: titleByLang[lang],
        description: descByLang[lang],
        h1: `${lang === 'bn' ? 'সূরা ' : lang === 'ar' || lang === 'ur' ? 'سورة ' : 'Surah '}${sName} (${meta.number})`,
        lead: descByLang[lang],
        alternates,
        breadcrumbs: [
          { name: copy[''].breadcrumb, url: `${origin}${buildPublicPath(lang, '')}` },
          { name: copy.quran.breadcrumb, url: `${origin}${buildPublicPath(lang, 'quran')}` },
          { name: sName, url: canonicalUrl },
        ],
        internalLinks: getCoreLinks(lang),
        schemaType: 'WebPage',
        surahNumber: meta.number,
      };
    }
  }

  // Dynamic City Prayer Time SEO pages (7 verified cities only)
  if (cleanSlug.startsWith('prayer-times/')) {
    const citySlug = cleanSlug.slice('prayer-times/'.length);
    const cityDef = FEATURED_SEO_CITIES.find((c) => c.slug === citySlug);
    if (cityDef) {
      const cityName = cityDef.names[lang];
      const countryName = cityDef.countries[lang];
      const titleByLang: Record<SupportedLanguage, string> = {
        en: `Prayer Times in ${cityName} Today | Prayer Clock`,
        bn: `${cityName} আজকের নামাজের সময়সূচি | Prayer Clock`,
        hi: `${cityName} में आज की नमाज़ का समय | Prayer Clock`,
        ur: `${cityName} میں آج کے نماز کے اوقات | Prayer Clock`,
        ar: `مواقيت الصلاة اليوم في ${cityName} | Prayer Clock`,
      };
      const descByLang: Record<SupportedLanguage, string> = {
        en: `Check today’s Fajr, Sunrise, Dhuhr, Asr, Maghrib, and Isha prayer times in ${cityName}, ${countryName} (${cityDef.city.timezone}) with calculation method and Qibla details.`,
        bn: `${cityName}, ${countryName} (${cityDef.city.timezone})-এর আজকের ফজর, সূর্যোদয়, যোহর, আসর, মাগরিব ও ইশার নামাজের সময়সূচি ও হিসাব পদ্ধতি দেখুন।`,
        hi: `${cityName}, ${countryName} (${cityDef.city.timezone}) के लिए आज की फज्र, सूर्योदय, ज़ुहर, असर, मग़रिब और इशा का समय देखें।`,
        ur: `${cityName}، ${countryName} (${cityDef.city.timezone}) کے آج کے فجر، طلوع، ظہر، عصر، مغرب اور عشاء کے اوقات دیکھیں۔`,
        ar: `اعرض مواقيت الفجر والشروق والظهر والعصر والمغرب والعشاء اليوم في ${cityName}، ${countryName} (${cityDef.city.timezone}).`,
      };
      return {
        lang,
        dir,
        slug: cleanSlug,
        canonicalUrl,
        ogUrl: canonicalUrl,
        ogLocale: OG_LOCALE_BY_LANG[lang],
        title: titleByLang[lang],
        description: descByLang[lang],
        h1: titleByLang[lang].replace(/\s*\|\s*Prayer Clock$/, ''),
        lead: descByLang[lang],
        alternates,
        breadcrumbs: [
          { name: copy[''].breadcrumb, url: `${origin}${buildPublicPath(lang, '')}` },
          { name: copy['prayer-times'].breadcrumb, url: `${origin}${buildPublicPath(lang, 'prayer-times')}` },
          { name: cityName, url: canonicalUrl },
        ],
        internalLinks: getCoreLinks(lang),
        schemaType: 'WebPage',
        cityDef,
      };
    }
  }

  const core = copy[cleanSlug as CoreSeoSlug] || copy[''];
  const breadcrumbs: BreadcrumbItem[] = [
    { name: copy[''].breadcrumb, url: `${origin}${buildPublicPath(lang, '')}` },
  ];
  if (cleanSlug) {
    breadcrumbs.push({ name: core.breadcrumb, url: canonicalUrl });
  }

  return {
    lang,
    dir,
    slug: cleanSlug,
    canonicalUrl,
    ogUrl: canonicalUrl,
    ogLocale: OG_LOCALE_BY_LANG[lang],
    title: core.title,
    description: core.description,
    h1: core.h1,
    lead: core.lead,
    alternates,
    breadcrumbs,
    internalLinks: getCoreLinks(lang),
    schemaType: cleanSlug === 'about' ? 'AboutPage' : 'WebPage',
  };
}

/**
 * Generates clean, honest Schema.org JSON-LD graph without fabricated ratings,
 * download counts, publisher claims, SearchAction hacks, or deprecated FAQPage rich results.
 */
export function buildJsonLdGraph(meta: ResolvedPageMetadata, publicOrigin: string): Record<string, unknown> {
  const origin = resolvePublicOrigin(publicOrigin);
  const iconUrl = `${origin}/icon.svg`;

  const graph: Array<Record<string, unknown>> = [
    {
      '@type': 'WebSite',
      '@id': `${origin}/#website`,
      name: SEO_SITE_NAME,
      url: `${origin}${buildPublicPath(meta.lang, '')}`,
      inLanguage: SEO_LANGUAGES,
      description: meta.description,
    },
    {
      '@type': 'WebApplication',
      '@id': `${origin}/#webapp`,
      name: SEO_SITE_NAME,
      url: `${origin}${buildPublicPath(meta.lang, '')}`,
      applicationCategory: 'LifestyleApplication',
      operatingSystem: 'Any (Web Browser, PWA)',
      browserRequirements: 'Requires JavaScript for interactive features',
      inLanguage: SEO_LANGUAGES,
      description: meta.description,
      image: `${origin}${SEO_OG_IMAGE_PATH}`,
      screenshot: `${origin}${SEO_OG_IMAGE_PATH}`,
      isAccessibleForFree: true,
      featureList: [
        'Local and offline prayer time calculations',
        'Multilingual Quran reader with translations and Arabic audio recitation',
        'Hadith library (Sahih al-Bukhari and HadeethEnc)',
        '44 daily Duas and Adhkar across 17 categories',
        '15 beginner Islamic education lessons',
        'Qibla direction bearing calculator',
        'Hijri and Gregorian calendar with moon sighting adjustment',
        'Digital Tasbih counter',
      ],
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
      icon: iconUrl,
    },
    {
      '@type': meta.schemaType,
      '@id': `${meta.canonicalUrl}#webpage`,
      url: meta.canonicalUrl,
      name: meta.title,
      description: meta.description,
      inLanguage: meta.lang,
      isPartOf: { '@id': `${origin}/#website` },
      about: { '@id': `${origin}/#webapp` },
    },
  ];

  if (meta.breadcrumbs.length > 1) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: meta.breadcrumbs.map((b, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: b.name,
        item: b.url,
      })),
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}
