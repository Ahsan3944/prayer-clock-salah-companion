import { SupportedLanguage } from '../../types';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export const PWA_STORAGE_KEYS = {
  shown: 'prayer_clock_pwa_prompt_shown_v1',
  dismissed: 'prayer_clock_pwa_prompt_dismissed_v1',
  installed: 'prayer_clock_pwa_installed_v1',
} as const;

export type PwaInstallMode = 'standalone' | 'prompt_ready' | 'ios_safari' | 'unsupported';

export interface PwaInstallFlags {
  shown: boolean;
  dismissed: boolean;
  installed: boolean;
}

export interface StorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
}

function getSafeStorage(storage?: StorageLike | null): StorageLike | null {
  if (storage !== undefined) return storage;
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function readPwaInstallFlags(storage?: StorageLike | null): PwaInstallFlags {
  const s = getSafeStorage(storage);
  if (!s) return { shown: false, dismissed: false, installed: false };
  try {
    return {
      shown: s.getItem(PWA_STORAGE_KEYS.shown) === '1',
      dismissed: s.getItem(PWA_STORAGE_KEYS.dismissed) === '1',
      installed: s.getItem(PWA_STORAGE_KEYS.installed) === '1',
    };
  } catch {
    return { shown: false, dismissed: false, installed: false };
  }
}

export function markPwaFlag(
  flag: keyof typeof PWA_STORAGE_KEYS,
  storage?: StorageLike | null
): void {
  const s = getSafeStorage(storage);
  if (!s) return;
  try {
    s.setItem(PWA_STORAGE_KEYS[flag], '1');
  } catch {
    // ignore quota/private-mode storage errors
  }
}

export function isStandaloneMode(win?: Pick<Window, 'matchMedia' | 'navigator'> | null): boolean {
  const w = win ?? (typeof window !== 'undefined' ? window : null);
  if (!w) return false;
  try {
    const mediaMatch =
      typeof w.matchMedia === 'function' && w.matchMedia('(display-mode: standalone)').matches;
    const iosStandalone =
      Boolean((w.navigator as unknown as { standalone?: boolean } | undefined)?.standalone);
    return Boolean(mediaMatch || iosStandalone);
  } catch {
    return false;
  }
}

export function isIOSSafariBrowser(userAgent: string, maxTouchPoints = 0): boolean {
  const ua = userAgent.toLowerCase();
  const isIOSDevice =
    /iphone|ipad|ipod/.test(ua) || (ua.includes('macintosh') && maxTouchPoints > 1);
  if (!isIOSDevice) return false;
  // Exclude third-party iOS browsers that do not expose Safari's bottom Share -> Add to Home Screen flow cleanly
  const isOtherIosBrowser = /crios|fxios|edgios|opios/.test(ua);
  return !isOtherIosBrowser && ua.includes('safari');
}

export function detectPwaInstallMode(options: {
  isStandalone: boolean;
  hasDeferredPrompt: boolean;
  isIOSSafari: boolean;
}): PwaInstallMode {
  if (options.isStandalone) return 'standalone';
  if (options.hasDeferredPrompt) return 'prompt_ready';
  if (options.isIOSSafari) return 'ios_safari';
  return 'unsupported';
}

/**
 * Determines whether the compact one-time Add to Home Screen banner should appear
 * on first eligible arrival. Never relies on document.referrer.
 */
export function shouldShowOneTimePwaPrompt(options: {
  flags: PwaInstallFlags;
  isStandalone: boolean;
}): boolean {
  if (options.isStandalone) return false;
  if (options.flags.installed) return false;
  if (options.flags.dismissed) return false;
  if (options.flags.shown) return false;
  return true;
}

export interface PwaInstallCopy {
  bannerTitle: string;
  bannerDescPrompt: string;
  bannerDescIos: string;
  bannerDescUnsupported: string;
  installBtn: string;
  howToBtn: string;
  dismissBtn: string;
  manualMenuTitle: string;
  manualMenuDesc: string;
  modalTitle: string;
  installedStatus: string;
  iosStep1: string;
  iosStep2: string;
  iosStep3: string;
  unsupportedTitle: string;
  unsupportedBody: string;
  closeBtn: string;
}

export const PWA_INSTALL_STRINGS: Record<SupportedLanguage, PwaInstallCopy> = {
  en: {
    bannerTitle: 'Add to Home Screen',
    bannerDescPrompt: 'Open Prayer Clock faster directly from your home screen.',
    bannerDescIos: 'On iPhone/iPad Safari, tap Share and choose “Add to Home Screen”.',
    bannerDescUnsupported: 'Use your browser menu to add a shortcut to your home screen.',
    installBtn: 'Install',
    howToBtn: 'How to Add',
    dismissBtn: 'Not now',
    manualMenuTitle: 'Install / Add to Home Screen',
    manualMenuDesc: 'Quick home-screen shortcut & offline guide',
    modalTitle: 'Add Prayer Clock to Home Screen',
    installedStatus: 'Already installed on this device.',
    iosStep1: 'Tap the Share button in Safari’s toolbar.',
    iosStep2: 'Scroll down and tap “Add to Home Screen”.',
    iosStep3: 'Confirm “Add” to launch Prayer Clock from your home screen.',
    unsupportedTitle: 'Manual Browser Shortcut',
    unsupportedBody:
      'Your current browser does not offer a one-tap install prompt here. Open your browser menu (⋮ or Share) and choose “Install app” or “Add to Home Screen” if available.',
    closeBtn: 'Close',
  },
  bn: {
    bannerTitle: 'হোম স্ক্রিনে যুক্ত করুন',
    bannerDescPrompt: 'দ্রুত ব্যবহারের জন্য আপনার হোম স্ক্রিন থেকে সরাসরি Prayer Clock খুলুন।',
    bannerDescIos: 'iPhone/iPad Safari-তে Share বাটনে ট্যাপ করে “Add to Home Screen” বেছে নিন।',
    bannerDescUnsupported: 'হোম স্ক্রিনে শর্টকাট যোগ করতে আপনার ব্রাউজারের মেনু ব্যবহার করুন।',
    installBtn: 'ইনস্টল করুন',
    howToBtn: 'নিয়ম দেখুন',
    dismissBtn: 'এখন না',
    manualMenuTitle: 'অ্যাপ ইনস্টল / হোম স্ক্রিন গাইড',
    manualMenuDesc: 'হোম স্ক্রিনে শর্টকাট যোগ করার নির্দেশনা',
    modalTitle: 'হোম স্ক্রিনে Prayer Clock যুক্ত করুন',
    installedStatus: 'এই ডিভাইসে ইতিমধ্যে ইনস্টল করা আছে।',
    iosStep1: 'Safari-র টুলবারে থাকা Share বাটনে ট্যাপ করুন।',
    iosStep2: 'নিচে স্ক্রল করে “Add to Home Screen” নির্বাচন করুন।',
    iosStep3: 'উপরে “Add” ট্যাপ করলে হোম স্ক্রিনে আইকন যুক্ত হবে।',
    unsupportedTitle: 'ব্রাউজার মেনু থেকে যোগ করুন',
    unsupportedBody:
      'এই ব্রাউজারে সরাসরি এক-ক্লিক ইনস্টল প্রম্পট উপলব্ধ নয়। ব্রাউজার মেনু (⋮ বা Share) খুলে “Install app” অথবা “Add to Home Screen” অপশনটি বেছে নিন।',
    closeBtn: 'বন্ধ করুন',
  },
  hi: {
    bannerTitle: 'होम स्क्रीन पर जोड़ें',
    bannerDescPrompt: 'सीधे होम स्क्रीन से Prayer Clock को तेज़ी से खोलें।',
    bannerDescIos: 'iPhone/iPad Safari में Share दबाएँ और “Add to Home Screen” चुनें।',
    bannerDescUnsupported: 'शॉर्टकट जोड़ने के लिए अपने ब्राउज़र मेनू का उपयोग करें।',
    installBtn: 'इंस्टॉल करें',
    howToBtn: 'तरीका देखें',
    dismissBtn: 'अभी नहीं',
    manualMenuTitle: 'ऐप इंस्टॉल / होम स्क्रीन गाइड',
    manualMenuDesc: 'होम स्क्रीन पर जोड़ने के निर्देश',
    modalTitle: 'होम स्क्रीन पर Prayer Clock जोड़ें',
    installedStatus: 'यह ऐप पहले से इस डिवाइस पर इंस्टॉल है।',
    iosStep1: 'Safari के टूलबार में Share बटन पर टैप करें।',
    iosStep2: 'नीचे स्क्रॉल करके “Add to Home Screen” चुनें।',
    iosStep3: 'पुष्टि करने के लिए “Add” पर टैप करें।',
    unsupportedTitle: 'मैन्युअल ब्राउज़र शॉर्टकट',
    unsupportedBody:
      'यह ब्राउज़र यहाँ वन-टैप इंस्टॉल प्रॉम्प्ट नहीं देता। ब्राउज़र मेनू (⋮ या Share) खोलकर “Install app” या “Add to Home Screen” चुनें।',
    closeBtn: 'बंद करें',
  },
  ur: {
    bannerTitle: 'ہوم اسکرین پر شامل کریں',
    bannerDescPrompt: 'اپنی ہوم اسکرین سے Prayer Clock فوری کھولیں۔',
    bannerDescIos: 'iPhone/iPad Safari میں Share دبا کر “Add to Home Screen” منتخب کریں۔',
    bannerDescUnsupported: 'ہوم اسکرین شارٹ کٹ کے لیے براؤزر مینو استعمال کریں۔',
    installBtn: 'انسٹال کریں',
    howToBtn: 'طریقہ دیکھیں',
    dismissBtn: 'ابھی نہیں',
    manualMenuTitle: 'ایپ انسٹال / ہوم اسکرین رہنمائی',
    manualMenuDesc: 'ہوم اسکرین شارٹ کٹ شامل کرنے کا طریقہ',
    modalTitle: 'Prayer Clock ہوم اسکرین پر شامل کریں',
    installedStatus: 'یہ ایپ پہلے ہی اس ڈیوائس پر انسٹال ہے۔',
    iosStep1: 'Safari کے ٹول بار میں Share بٹن پر ٹیپ کریں۔',
    iosStep2: 'نیچے جا کر “Add to Home Screen” منتخب کریں۔',
    iosStep3: 'تصدیق کے لیے “Add” پر ٹیپ کریں۔',
    unsupportedTitle: 'براؤزر مینو سے شامل کریں',
    unsupportedBody:
      'یہ براؤزر یہاں ون ٹیپ انسٹال پرامپٹ فراہم نہیں کرتا۔ براؤزر مینو (⋮ یا Share) کھول کر “Install app” یا “Add to Home Screen” منتخب کریں۔',
    closeBtn: 'بند کریں',
  },
  ar: {
    bannerTitle: 'إضافة إلى الشاشة الرئيسية',
    bannerDescPrompt: 'افتح Prayer Clock بسرعة مباشرة من شاشتك الرئيسية.',
    bannerDescIos: 'في متصفح Safari، اضغط مشاركة ثم «إضافة إلى الشاشة الرئيسية».',
    bannerDescUnsupported: 'استخدم قائمة المتصفح لإضافة اختصار إلى الشاشة الرئيسية.',
    installBtn: 'تثبيت',
    howToBtn: 'طريقة الإضافة',
    dismissBtn: 'ليس الآن',
    manualMenuTitle: 'تثبيت التطبيق / الشاشة الرئيسية',
    manualMenuDesc: 'دليل الإضافة اليدوية إلى الشاشة الرئيسية',
    modalTitle: 'إضافة Prayer Clock إلى الشاشة الرئيسية',
    installedStatus: 'التطبيق مثبت بالفعل على هذا الجهاز.',
    iosStep1: 'اضغط على زر المشاركة (Share) في شريط أدوات Safari.',
    iosStep2: 'مرّر للأسفل واختر «إضافة إلى الشاشة الرئيسية».',
    iosStep3: 'اضغط «إضافة» لإظهار الأيقونة على شاشتك الرئيسية.',
    unsupportedTitle: 'الإضافة اليدوية عبر المتصفح',
    unsupportedBody:
      'لا يدعم هذا المتصفح نافذة التثبيت الفوري هنا. افتح قائمة المتصفح واختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية» إن توفرت.',
    closeBtn: 'إغلاق',
  },
};
