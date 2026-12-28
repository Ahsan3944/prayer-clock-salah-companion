import { SupportedLanguage } from '../types';

export type FaqCategoryId =
  | 'getting_started'
  | 'prayer_location'
  | 'qibla_calendar'
  | 'quran_audio'
  | 'hadith_duas'
  | 'offline_privacy';

export interface FaqItem {
  id: string;
  category: FaqCategoryId;
  question: Record<SupportedLanguage, string>;
  answer: Record<SupportedLanguage, string>;
  link?: { label: Record<SupportedLanguage, string>; route: 'home' | 'quran' | 'hadith' | 'dua' | 'calendar' | 'settings' | 'downloads' | 'privacy' | 'sources' | 'support' | 'about' };
}

export const FAQ_CATEGORIES: Array<{
  id: FaqCategoryId;
  label: Record<SupportedLanguage, string>;
}> = [
  {
    id: 'getting_started',
    label: { en: 'Getting Started', bn: 'শুরু করা', hi: 'शुरुआत', ur: 'آغاز', ar: 'البداية' },
  },
  {
    id: 'prayer_location',
    label: { en: 'Prayer Times & Location', bn: 'নামাজের সময় ও অবস্থান', hi: 'नमाज़ समय व स्थान', ur: 'نماز اوقات و مقام', ar: 'مواقيت الصلاة والموقع' },
  },
  {
    id: 'qibla_calendar',
    label: { en: 'Qibla & Calendar', bn: 'কিবলা ও ক্যালেন্ডার', hi: 'क़िबला व कैलेंडर', ur: 'قبلہ اور کیلنڈر', ar: 'القبلة والتقويم' },
  },
  {
    id: 'quran_audio',
    label: { en: 'Quran & Audio', bn: 'কুরআন ও অডিও', hi: 'क़ुरआन व ऑडियो', ur: 'قرآن اور آڈیو', ar: 'القرآن والصوت' },
  },
  {
    id: 'hadith_duas',
    label: { en: 'Hadith, Duas & Tasbih', bn: 'হাদিস, দোয়া ও তাসবিহ', hi: 'हदीस, दुआ व तस्बीह', ur: 'حدیث، دعائیں و تسبیح', ar: 'الحديث والأذكار والمسبحة' },
  },
  {
    id: 'offline_privacy',
    label: { en: 'Offline, Privacy & Support', bn: 'অফলাইন, গোপনীয়তা ও সাপোর্ট', hi: 'ऑफ़लाइन, गोपनीयता व सपोर्ट', ur: 'آف لائن، رازداری و سپورٹ', ar: 'دون إنترنت والخصوصية والدعم' },
  },
];

export const FAQ_UI_LABELS: Record<
  SupportedLanguage,
  {
    searchPlaceholder: string;
    allCategories: string;
    noResults: string;
    expandAll: string;
    collapseAll: string;
    countSuffix: string;
  }
> = {
  en: {
    searchPlaceholder: 'Search 35 questions...',
    allCategories: 'All',
    noResults: 'No matching questions found.',
    expandAll: 'Expand all',
    collapseAll: 'Collapse all',
    countSuffix: 'questions',
  },
  bn: {
    searchPlaceholder: '৩৫টি প্রশ্ন খুঁজুন...',
    allCategories: 'সব',
    noResults: 'কোনো মিল পাওয়া যায়নি।',
    expandAll: 'সব খুলুন',
    collapseAll: 'সব বন্ধ করুন',
    countSuffix: 'টি প্রশ্ন',
  },
  hi: {
    searchPlaceholder: '35 प्रश्न खोजें...',
    allCategories: 'सभी',
    noResults: 'कोई मिलान प्रश्न नहीं मिला।',
    expandAll: 'सभी खोलें',
    collapseAll: 'सभी बंद करें',
    countSuffix: 'प्रश्न',
  },
  ur: {
    searchPlaceholder: '35 سوالات تلاش کریں...',
    allCategories: 'سب',
    noResults: 'کوئی متعلقہ سوال نہیں ملا۔',
    expandAll: 'سب کھولیں',
    collapseAll: 'سب بند کریں',
    countSuffix: 'سوالات',
  },
  ar: {
    searchPlaceholder: 'ابحث في 35 سؤالاً...',
    allCategories: 'الكل',
    noResults: 'لم يتم العثور على أسئلة مطابقة.',
    expandAll: 'فتح الكل',
    collapseAll: 'إغلاق الكل',
    countSuffix: 'سؤالاً',
  },
};

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'what-is-prayer-clock',
    category: 'getting_started',
    question: {
      en: 'What is Prayer Clock – Salah Companion?',
      bn: 'Prayer Clock – Salah Companion কী?',
      hi: 'Prayer Clock – Salah Companion क्या है?',
      ur: 'Prayer Clock – Salah Companion کیا ہے؟',
      ar: 'ما هو تطبيق Prayer Clock – Salah Companion؟',
    },
    answer: {
      en: 'It is a free, ad-free Islamic web app offering prayer times, multilingual Quran reading and audio, Hadith libraries, 44 daily Duas, 15 beginner lessons, Qibla direction, Hijri calendar, and a digital Tasbih counter.',
      bn: 'এটি একটি বিনামূল্যে ও বিজ্ঞাপনমুক্ত ইসলামিক ওয়েব অ্যাপ, যেখানে নামাজের সময়, কুরআন ও তেলাওয়াত, হাদিস, ৪৪টি দোয়া, ১৫টি পাঠ, কিবলা, হিজরি ক্যালেন্ডার ও ডিজিটাল তাসবিহ রয়েছে।',
      hi: 'यह एक निःशुल्क और विज्ञापन-मुक्त इस्लामी वेब ऐप है जिसमें नमाज़ का समय, क़ुरआन व तिलावत, हदीस, 44 दुआएँ, 15 पाठ, क़िबला, हिजरी कैलेंडर और डिजिटल तस्बीह शामिल हैं।',
      ur: 'یہ ایک مفت اور اشتہارات سے پاک اسلامی ویب ایپ ہے جس میں نماز کے اوقات، قرآن و تلاوت، حدیث، 44 دعائیں، 15 اسباق، قبلہ، ہجری کیلنڈر اور تسبیح شامل ہیں۔',
      ar: 'تطبيق ويب إسلامي مجاني بلا إعلانات يجمع مواقيت الصلاة وقراءة القرآن وتلاوته والأحاديث و44 دعاءً و15 درساً واتجاه القبلة والتقويم الهجري والمسبحة.',
    },
    link: { label: { en: 'About Prayer Clock', bn: 'আমাদের সম্পর্কে', hi: 'हमारे बारे में', ur: 'ہمارے بارے میں', ar: 'عن التطبيق' }, route: 'about' },
  },
  {
    id: 'is-it-free',
    category: 'getting_started',
    question: {
      en: 'Is the application completely free?',
      bn: 'অ্যাপটি কি সম্পূর্ণ বিনামূল্যে?',
      hi: 'क्या यह एप्लिकेशन पूरी तरह मुफ्त है?',
      ur: 'کیا یہ ایپ مکمل طور پر مفت ہے؟',
      ar: 'هل التطبيق مجاني بالكامل؟',
    },
    answer: {
      en: 'Yes. Every feature is completely free with no subscriptions or paid tiers.',
      bn: 'হ্যাঁ। সব সুবিধাই সম্পূর্ণ বিনামূল্যে—কোনো সাবস্ক্রিপশন বা পেইড প্ল্যান নেই।',
      hi: 'हाँ। सभी सुविधाएँ पूरी तरह मुफ्त हैं—कोई सब्सक्रिप्शन या शुल्क नहीं है।',
      ur: 'جی ہاں۔ تمام خصوصیات مکمل طور پر مفت ہیں، کوئی سبسکرپشن نہیں۔',
      ar: 'نعم، جميع الميزات مجانية بالكامل دون اشتراكات أو خطط مدفوعة.',
    },
  },
  {
    id: 'contains-ads',
    category: 'getting_started',
    question: {
      en: 'Does the application contain advertisements?',
      bn: 'এই অ্যাপে কি কোনো বিজ্ঞাপন আছে?',
      hi: 'क्या इस एप्लिकेशन में विज्ञापन हैं?',
      ur: 'کیا اس ایپ میں اشتہارات ہیں؟',
      ar: 'هل يحتوي التطبيق على إعلانات؟',
    },
    answer: {
      en: 'No. Prayer Clock contains zero ads, pop-ups, or advertising trackers.',
      bn: 'না। এতে কোনো বিজ্ঞাপন, পপ-আপ বা অ্যাড ট্র্যাকার নেই।',
      hi: 'नहीं। इसमें कोई विज्ञापन, पॉप-अप या विज्ञापन ट्रैकर नहीं है।',
      ur: 'نہیں۔ اس میں کوئی اشتہار، پاپ اپ یا ٹریکر نہیں ہے۔',
      ar: 'لا، التطبيق خالٍ تماماً من الإعلانات والنوافذ المنبثقة وأدوات التتبع.',
    },
  },
  {
    id: 'need-account',
    category: 'getting_started',
    question: {
      en: 'Do I need to create an account?',
      bn: 'আমাকে কি কোনো অ্যাকাউন্ট খুলতে হবে?',
      hi: 'क्या मुझे खाता बनाने की ज़रूरत है?',
      ur: 'کیا مجھے اکاؤنٹ بنانے کی ضرورت ہے؟',
      ar: 'هل أحتاج إلى إنشاء حساب؟',
    },
    answer: {
      en: 'No. All settings, bookmarks, reading history, and Tasbih sessions work locally without signing in.',
      bn: 'না। কোনো লগইন ছাড়াই সব সেটিংস, বুকমার্ক, পড়ার ইতিহাস ও তাসবিহ লোকালি কাজ করে।',
      hi: 'नहीं। सभी सेटिंग्स, बुकमार्क और तस्बीह बिना साइन-इन के स्थानीय रूप से काम करते हैं।',
      ur: 'نہیں۔ تمام سیٹنگز اور بک مارکس لاگ ان کے بغیر مقامی طور پر محفوظ رہتے ہیں۔',
      ar: 'لا، تعمل جميع الإعدادات والمفضلة والتسبيح محلياً دون تسجيل دخول.',
    },
  },
  {
    id: 'todays-prayer-times',
    category: 'prayer_location',
    question: {
      en: 'How do I check today’s prayer times?',
      bn: 'আজকের নামাজের সময়সূচি কীভাবে দেখব?',
      hi: 'मैं आज की नमाज़ का समय कैसे देखूँ?',
      ur: 'میں آج کے نماز کے اوقات کیسے دیکھوں؟',
      ar: 'كيف أتحقق من مواقيت الصلاة اليوم؟',
    },
    answer: {
      en: 'Open the Home screen to see the live clock, active prayer window, next prayer countdown, and all daily times (Fajr, Sunrise, Dhuhr, Asr, Maghrib, and Isha).',
      bn: 'হোম স্ক্রিনে লাইভ ঘড়ি, চলমান ওয়াক্ত, পরবর্তী নামাজের কাউন্টডাউন এবং ফজর থেকে ইশা পর্যন্ত সব সময় দেখা যাবে।',
      hi: 'होम स्क्रीन खोलें—वहाँ लाइव घड़ी, वर्तमान नमाज़, अगली नमाज़ का काउंटडाउन और सभी दैनिक समय दिखाई देते हैं।',
      ur: 'ہوم اسکرین پر لائیو گھڑی، موجودہ نماز، اگلی نماز کا کاؤنٹ ڈاؤن اور فجر تا عشاء تمام اوقات موجود ہیں۔',
      ar: 'افتح الصفحة الرئيسية لعرض الساعة المباشرة ووقت الصلاة الحالي والعد التنازلي للصلاة القادمة وجميع المواقيت.',
    },
  },
  {
    id: 'how-calculated',
    category: 'prayer_location',
    question: {
      en: 'How are prayer times calculated?',
      bn: 'নামাজের সময় কীভাবে হিসাব করা হয়?',
      hi: 'नमाज़ के समय की गणना कैसे की जाती है?',
      ur: 'نماز کے اوقات کا حساب کیسے ہوتا ہے؟',
      ar: 'كيف تُحسب مواقيت الصلاة؟',
    },
    answer: {
      en: 'They are computed using standard solar-angle astronomical formulas (or optionally fetched from AlAdhan API when online calculation is enabled) based on your city coordinates, timezone, method, and Asr school.',
      bn: 'আপনার অবস্থান, টাইমজোন, হিসাব পদ্ধতি ও আসর মাজহাব অনুযায়ী সূর্যের কৌণিক জ্যোতির্বৈজ্ঞানিক সূত্রে (অথবা ঐচ্ছিক AlAdhan API-এর মাধ্যমে) হিসাব করা হয়।',
      hi: 'आपकी लोकेशन, टाइमज़ोन, विधि और असर नियम के आधार पर खगोलीय सूत्रों (या वैकल्पिक AlAdhan API) से गणना होती है।',
      ur: 'آپ کے مقام، ٹائم زون، طریقہ حساب اور عصر مسلک کے مطابق فلکیاتی فارمولے (یا اختیاری AlAdhan API) سے حساب ہوتا ہے۔',
      ar: 'تُحسب وفق معادلات فلكية لزاوية الشمس (أو اختيارياً عبر AlAdhan API) بناءً على الإحداثيات والمنطقة الزمنية وطريقة الحساب ومذهب العصر.',
    },
  },
  {
    id: 'differ-from-mosque',
    category: 'prayer_location',
    question: {
      en: 'Why can prayer times differ from my local mosque?',
      bn: 'স্থানীয় মসজিদের সাথে নামাজের সময়ের পার্থক্য কেন হতে পারে?',
      hi: 'मेरी स्थानीय मस्जिद से समय अलग क्यों हो सकता है?',
      ur: 'مقامی مسجد سے نماز کے اوقات مختلف کیوں ہو سکتے ہیں؟',
      ar: 'لماذا قد تختلف المواقيت عن مسجدي المحلي؟',
    },
    answer: {
      en: 'Different regions use distinct twilight angles for Fajr/Isha, Standard vs. Hanafi Asr shadow ratios, and precautionary minute offsets. Use Settings to switch methods or apply minute adjustments, and follow your mosque for Jamaat times.',
      bn: 'অঞ্চলভেদে ফজর/ইশার কোণ, স্ট্যান্ডার্ড বনাম হানাফি আসর ও সতর্কতামূলক মিনিট পার্থক্য থাকে। সেটিংস থেকে পদ্ধতি বা ± মিনিট পরিবর্তন করুন এবং জামাতের জন্য মসজিদ অনুসরণ করুন।',
      hi: 'विभिन्न क्षेत्र फज्र/इशा कोण, मानक/हनफ़ी असर और एहतियाती मिनट अंतर रखते हैं। सेटिंग्स से समायोजन करें और जमात के लिए स्थानीय मस्जिद का पालन करें।',
      ur: 'مختلف علاقے فجر/عشاء کے زاویوں، حنفی/معیاری عصر اور احتیاطی منٹس کا استعمال کرتے ہیں۔ سیٹنگز میں ایڈجسٹ کریں۔',
      ar: 'تختلف طرق الحساب في زوايا الفجر والعشاء ومذهب العصر ودقائق الاحتياط. يمكنك التعديل من الإعدادات ومتابعة مواعيد مسجدك للجماعة.',
    },
  },
  {
    id: 'change-location',
    category: 'prayer_location',
    question: {
      en: 'How do I change my location?',
      bn: 'আমার অবস্থান (শহর) কীভাবে পরিবর্তন করব?',
      hi: 'मैं अपना स्थान (शहर) कैसे बदलूँ?',
      ur: 'میں اپنا مقام (شہر) کیسے تبدیل کروں؟',
      ar: 'كيف أغير موقعي أو مدينتي؟',
    },
    answer: {
      en: 'Tap your city name on Home or the Header, or open Settings → Location to select a preset city or request device GPS once.',
      bn: 'হোম বা হেডারে শহরের নামে ট্যাপ করুন, অথবা সেটিংস → অবস্থানে গিয়ে শহর বেছে নিন বা একবার GPS ব্যবহার করুন।',
      hi: 'होम या हेडर पर शहर का नाम टैप करें, या सेटिंग्स → लोकेशन में जाकर शहर चुनें।',
      ur: 'ہوم یا ہیڈر پر شہر کے نام پر ٹیپ کریں، یا سیٹنگز → مقام سے شہر منتخب کریں۔',
      ar: 'اضغط على اسم المدينة في الرئيسية أو الشريط العلوي، أو افتح الإعدادات لاختيار مدينة يدوياً أو استخدام GPS.',
    },
    link: { label: { en: 'Open Settings', bn: 'সেটিংস খুলুন', hi: 'सेटिंग्स खोलें', ur: 'سیٹنگز کھولیں', ar: 'افتح الإعدادات' }, route: 'settings' },
  },
  {
    id: 'without-location-permission',
    category: 'prayer_location',
    question: {
      en: 'Can I use the app without location permission?',
      bn: 'লোকেশন পারমিশন ছাড়া কি অ্যাপটি ব্যবহার করা যাবে?',
      hi: 'क्या लोकेशन अनुमति के बिना ऐप उपयोग किया जा सकता है?',
      ur: 'کیا مقام کی اجازت کے بغیر ایپ استعمال ہو سکتا ہے؟',
      ar: 'هل يعمل التطبيق بدون إذن الموقع؟',
    },
    answer: {
      en: 'Yes. Location permission is strictly optional—you can choose from built-in preset cities anytime.',
      bn: 'হ্যাঁ। লোকেশন পারমিশন সম্পূর্ণ ঐচ্ছিক—যেকোনো সময় তালিকা থেকে শহর বেছে নিতে পারবেন।',
      hi: 'हाँ। लोकेशन अनुमति वैकल्पिक है—आप कभी भी सूची से शहर चुन सकते हैं।',
      ur: 'جی ہاں۔ مقام کی اجازت اختیاری ہے—آپ کسی بھی وقت فہرست سے شہر چن سکتے ہیں۔',
      ar: 'نعم، إذن الموقع اختياري تماماً ويمكنك اختيار المدينة من القائمة في أي وقت.',
    },
  },
  {
    id: 'find-qibla',
    category: 'qibla_calendar',
    question: {
      en: 'How do I find the Qibla direction?',
      bn: 'কিবলার দিক কীভাবে নির্ণয় করব?',
      hi: 'क़िबला दिशा कैसे पता करें?',
      ur: 'قبلہ کی سمت کیسے معلوم کریں؟',
      ar: 'كيف أعرف اتجاه القبلة؟',
    },
    answer: {
      en: 'Tap the Qibla button in the header or Home Quick Actions. You receive a great-circle degree bearing from North toward the Kaaba, plus an optional compass sensor mode.',
      bn: 'হেডার বা হোমের কিবলা বাটনে ট্যাপ করুন। উত্তর দিক থেকে কাবার সঠিক ডিগ্রি কোণ ও ঐচ্ছিক কম্পাস সেন্সর পাবেন।',
      hi: 'हेडर या होम में क़िबला बटन दबाएँ। उत्तर से काबा की सटीक डिग्री और वैकल्पिक कंपास मोड मिलेगा।',
      ur: 'ہیڈر یا ہوم میں قبلہ بٹن دبائیں۔ آپ کو شمال سے کعبہ کا زاویہ اور اختیاری کمپاس ملے گا۔',
      ar: 'اضغط على زر القبلة في الشريط العلوي أو الرئيسية لعرض الزاوية الدقيقة من الشمال مع خيار تفعيل البوصلة.',
    },
  },
  {
    id: 'compass-not-working',
    category: 'qibla_calendar',
    question: {
      en: 'Why is my compass not working?',
      bn: 'আমার কম্পাস কাজ করছে না কেন?',
      hi: 'मेरा कंपास काम क्यों नहीं कर रहा है?',
      ur: 'میرا کمپاس کام کیوں نہیں کر رہا؟',
      ar: 'لماذا لا تعمل البوصلة في جهازي؟',
    },
    answer: {
      en: 'Desktop browsers and some phones lack magnetometer access or block sensor permissions. Move away from metal/magnets, grant motion permission on iOS, or rely on the displayed static degree bearing.',
      bn: 'ডেস্কটপ বা কিছু ফোনে কম্পাস সেন্সর/পারমিশন থাকে না। চুম্বক বা ধাতু থেকে দূরে থাকুন, iOS-এ মোশন পারমিশন দিন অথবা প্রদর্শিত স্ট্যাটিক ডিগ্রি ব্যবহার করুন।',
      hi: 'डेस्कटॉप और कुछ फ़ोन में सेंसर नहीं होता। धातु/चुंबक से दूर रहें, iOS अनुमति दें, या दिखाई गई स्थिर डिग्री का उपयोग करें।',
      ur: 'کچھ ڈیوائسز میں سینسر دستیاب نہیں ہوتا۔ مقناطیس سے دور رہیں یا دکھائے گئے زاویے سے رہنمائی لیں۔',
      ar: 'بعض المتصفحات والأجهزة لا تدعم مستشعر المغناطيسية. ابتعد عن المعادن أو استخدم الزاوية الرقمية الثابتة المعروضة.',
    },
  },
  {
    id: 'read-quran-online',
    category: 'quran_audio',
    question: {
      en: 'How can I read the Quran online?',
      bn: 'অনলাইনে কুরআন কীভাবে পড়ব?',
      hi: 'ऑनलाइन क़ुरआन कैसे पढ़ें?',
      ur: 'آن لائن قرآن کیسے پڑھیں؟',
      ar: 'كيف أقرأ القرآن الكريم عبر الإنترنت؟',
    },
    answer: {
      en: 'Open the Quran tab to browse all 114 Surahs or 30 Juz using searchable dropdowns, switch reading modes (Arabic, translation, both, or compare), adjust font sizes, and expand footnotes.',
      bn: 'কুরআন ট্যাবে গিয়ে ১১৪ সূরা বা ৩০ পারা ড্রপডাউন থেকে বেছে নিন; আরবি, অনুবাদ, উভয় বা তুলনা মোড ও ফন্ট সাইজ পরিবর্তন করুন।',
      hi: 'क़ुरआन टैब खोलें और 114 सूरह या 30 पारे चुनें। अरबी, अनुवाद या तुलना मोड और फ़ॉन्ट आकार बदलें।',
      ur: 'قرآن ٹیب کھول کر 114 سورتوں یا 30 پاروں میں سے انتخاب کریں اور پڑھنے کا انداز تبدیل کریں۔',
      ar: 'افتح تبويب القرآن لتصفح جميع السور الـ114 والأجزاء الـ30 والتبديل بين العرض العربي والترجمة والمقارنة.',
    },
    link: { label: { en: 'Open Quran', bn: 'কুরআন খুলুন', hi: 'क़ुरआन खोलें', ur: 'قرآن کھولیں', ar: 'افتح القرآن' }, route: 'quran' },
  },
  {
    id: 'quran-in-bengali',
    category: 'quran_audio',
    question: {
      en: 'How can I read the Quran in Bengali?',
      bn: 'বাংলা অনুবাদসহ কুরআন কীভাবে পড়ব?',
      hi: 'बंगाली अनुवाद में क़ुरआन कैसे पढ़ें?',
      ur: 'بنگالی ترجمے میں قرآن کیسے پڑھیں؟',
      ar: 'كيف أقرأ القرآن باللغة البنغالية؟',
    },
    answer: {
      en: 'Inside the Quran Reader Settings, select Bengali as your text language and choose either Rowwad Translation Center or Dr. Abu Bakr Muhammad Zakaria.',
      bn: 'কুরআন রিডার সেটিংসে অনুবাদ ভাষা বাংলা নির্বাচন করে রাওয়াদ ট্রান্সলেশন সেন্টার অথবা ড. আবু বকর মুহাম্মাদ জাকারিয়া বেছে নিন।',
      hi: 'क़ुरआन रीडर सेटिंग्स में बंगाली चुनें और रव्वाद या डॉ. ज़करिया संस्करण चुनें।',
      ur: 'قرآن ریڈر سیٹنگز میں بنگالی منتخب کریں اور رواد یا ڈاکٹر زکریا ترجمہ چنیں۔',
      ar: 'من إعدادات قارئ القرآن اختر البنغالية ثم اختر ترجمة رواد أو د. زكريا.',
    },
  },
  {
    id: 'quran-in-hindi',
    category: 'quran_audio',
    question: {
      en: 'How can I read the Quran in Hindi?',
      bn: 'হিন্দি অনুবাদে কুরআন কীভাবে পড়ব?',
      hi: 'मैं हिंदी में क़ुरआन कैसे पढ़ सकता हूँ?',
      ur: 'ہندی ترجمے میں قرآن کیسے پڑھیں؟',
      ar: 'كيف أقرأ القرآن باللغة الهندية؟',
    },
    answer: {
      en: 'Open Quran Reader Settings and select Hindi (Al-Omari translation via QuranEnc) independently of your interface language.',
      bn: 'কুরআন রিডার সেটিংসে গিয়ে ইন্টারফেস ভাষা না বদলিয়েই হিন্দি (আল-ওমারী) অনুবাদ নির্বাচন করুন।',
      hi: 'क़ुरआन रीडर सेटिंग्स खोलें और इंटरफ़ेस भाषा बदले बिना हिंदी (अल-ओमरी अनुवाद) चुनें।',
      ur: 'قرآن ریڈر سیٹنگز میں ہندی (العمری ترجمہ) منتخب کریں۔',
      ar: 'من إعدادات قارئ القرآن اختر اللغة الهندية (ترجمة العمري).',
    },
  },
  {
    id: 'listen-recitation',
    category: 'quran_audio',
    question: {
      en: 'How do I listen to Quran recitation?',
      bn: 'কুরআন তেলাওয়াত কীভাবে শুনব?',
      hi: 'क़ुरआन तिलावत कैसे सुनें?',
      ur: 'قرآن کی تلاوت کیسے سنیں؟',
      ar: 'كيف أستمع إلى تلاوة القرآن؟',
    },
    answer: {
      en: 'Press Play on any Surah or individual Ayah to stream Arabic recitation (such as Mahmoud Khalil Al-Hussary, Alafasy, or Minshawi) via MP3Quran.net or EveryAyah.com.',
      bn: 'যেকোনো সূরা বা আয়াতের প্লে বাটনে চাপ দিন—MP3Quran.net বা EveryAyah.com থেকে আরবি তেলাওয়াত (হুসারী, আফাসী, মিনশাওয়ী) সরাসরি চলবে।',
      hi: 'किसी भी सूरह या आयत पर प्ले दबाएँ—MP3Quran.net या EveryAyah.com से अरबी तिलावत स्ट्रीम होती है।',
      ur: 'کسی بھی سورت یا آیت پر پلے دبائیں تاکہ عربی تلاوت براہ راست شروع ہو۔',
      ar: 'اضغط على تشغيل في أي سورة أو آية لبث التلاوة العربية عبر MP3Quran.net أو EveryAyah.com.',
    },
  },
  {
    id: 'listen-translation',
    category: 'quran_audio',
    question: {
      en: 'Can I listen to Quran translation?',
      bn: 'আমি কি কুরআনের অনুবাদও শুনতে পারি?',
      hi: 'क्या मैं क़ुरआन का अनुवाद सुन सकता हूँ?',
      ur: 'کیا میں قرآن کا ترجمہ سن سکتا ہوں؟',
      ar: 'هل يمكنني الاستماع إلى ترجمة القرآن؟',
    },
    answer: {
      en: 'Yes. Select "Arabic then Translation" or "Translation Only" inside Reader Settings. Verified recorded translation audio exists for select editions (English Rowwad, French Rashid Maash); other languages can use optional Device Read Aloud.',
      bn: 'হ্যাঁ। রিডার সেটিংস থেকে "আরবি তারপর অনুবাদ" বা "শুধু অনুবাদ" বেছে নিন। ইংরেজি রাওয়াদ ও ফরাসি রাশিদ মাআশে রেকর্ডকৃত অডিও রয়েছে; অন্য ভাষায় ঐচ্ছিক ডিভাইস ভয়েস ব্যবহার করা যায়।',
      hi: 'हाँ। रीडर सेटिंग्स में "अरबी फिर अनुवाद" या "केवल अनुवाद" चुनें। चुनिंदा संस्करणों में रिकॉर्डेड ऑडियो है, बाकी में वैकल्पिक डिवाइस वॉयस।',
      ur: 'جی ہاں۔ سیٹنگز سے "عربی پھر ترجمہ" یا "صرف ترجمہ" منتخب کریں۔ چند تراجم میں ریکارڈ شدہ آڈیو دستیاب ہے۔',
      ar: 'نعم، اختر "العربية ثم الترجمة" أو "الترجمة فقط"؛ يتوفر الصوت المسجل لإصدارات مختارة، ويمكن استخدام صوت الجهاز للغات الأخرى.',
    },
  },
  {
    id: 'continuous-playback',
    category: 'quran_audio',
    question: {
      en: 'How does continuous Quran playback work?',
      bn: 'ধারাবাহিক সূরা তেলাওয়াত কীভাবে কাজ করে?',
      hi: 'निरंतर क़ुरआन प्लेबैक कैसे काम करता है?',
      ur: 'مسلسل قرآن پلے بیک کیسے کام کرتا ہے؟',
      ar: 'كيف يعمل التشغيل المتواصل للقرآن؟',
    },
    answer: {
      en: 'When Auto-Next Ayah and Auto-Next Surah are enabled, playback automatically moves through the current Surah and advances into the next Surah (for example from Al-Fatihah 1:7 to Al-Baqarah 2:1).',
      bn: 'অটো-নেক্সট আয়াত ও অটো-নেক্সট সূরা চালু থাকলে এক সূরা শেষ হলেই (যেমন ১:৭ থেকে ২:১) পরের সূরা স্বয়ংক্রিয়ভাবে চালু হয়।',
      hi: 'ऑटो-नेक्स्ट आयत और ऑटो-नेक्स्ट सूरह चालू होने पर प्लेबैक स्वतः अगली सूरह (जैसे 1:7 से 2:1) में बढ़ जाता है।',
      ur: 'آٹو نیکسٹ آیت اور آٹو نیکسٹ سورت فعال ہونے پر تلاوت خودبخود اگلی سورت پر چلی جاتی ہے۔',
      ar: 'عند تفعيل الانتقال التلقائي للآية والسورة، ينتقل التشغيل تلقائياً من نهاية السورة إلى التي تليها (مثل 1:7 إلى 2:1).',
    },
  },
  {
    id: 'translation-voice-human',
    category: 'quran_audio',
    question: {
      en: 'Is the translation voice a human recording?',
      bn: 'অনুবাদের কণ্ঠ কি মানুষের রেকর্ড করা?',
      hi: 'क्या अनुवाद की आवाज़ मानव रिकॉर्डिंग है?',
      ur: 'کیا ترجمے کی آواز انسانی ریکارڈنگ ہے؟',
      ar: 'هل صوت الترجمة تسجيل بشري؟',
    },
    answer: {
      en: 'Only editions explicitly marked "Recorded Translation" (English Rowwad, French Rashid Maash) are human recordings. All other "Device Read Aloud" voices are synthetic speech generated locally by your browser/OS and are clearly labeled.',
      bn: 'শুধু ইংরেজি রাওয়াদ ও ফরাসি রাশিদ মাআশ মানুষের রেকর্ড করা। অন্য সব "ডিভাইস ভয়েস (কৃত্রিম কণ্ঠ)" আপনার ব্রাউজার বা অপারেটিং সিস্টেমের তৈরি।',
      hi: 'केवल अंग्रेज़ी रव्वाद और फ़्रेंच राशिद मआश मानव रिकॉर्डिंग हैं। अन्य "डिवाइस वॉयस" आपके डिवाइस की सिंथेटिक आवाज़ होती है।',
      ur: 'صرف انگریزی رواد اور فرانسیسی راشد معاش انسانی ریکارڈنگ ہیں۔ باقی "ڈیوائس آواز" مصنوعی ہوتی ہے۔',
      ar: 'فقط الإصدارات المعلَّمة كترجمة مسجلة (رواد الإنجليزية وراشد معاش الفرنسية) بشرية؛ أما "صوت الجهاز" فاصطناعي.',
    },
  },
  {
    id: 'where-quran-translations',
    category: 'quran_audio',
    question: {
      en: 'Where do Quran translations come from?',
      bn: 'কুরআনের অনুবাদগুলো কোথা থেকে নেওয়া হয়?',
      hi: 'क़ुरआन अनुवाद कहाँ से आते हैं?',
      ur: 'قرآنی تراجم کہاں سے آتے ہیں؟',
      ar: 'من أين تأتي ترجمات القرآن؟',
    },
    answer: {
      en: 'Translations are retrieved verbatim from QuranEnc.com under written project confirmation from IslamHouse (2026-12-28), keeping exact translator attribution and version numbers visible.',
      bn: 'IslamHouse-এর লিখিত অনুমোদন (২০২৬-১২-২৮) অনুযায়ী QuranEnc.com থেকে অনুবাদকের নাম ও সংস্করণসহ সরাসরি নেওয়া হয়।',
      hi: 'IslamHouse की लिखित पुष्टि (2026-12-28) के साथ QuranEnc.com से अनुवादक व संस्करण जानकारी सहित लिए जाते हैं।',
      ur: 'IslamHouse کی تحریری تصدیق (2026-12-28) کے تحت QuranEnc.com سے براہ راست لیے جاتے ہیں۔',
      ar: 'تُجلب حرفياً من QuranEnc.com بموجب تأكيد كتابي من IslamHouse (2026-12-28) مع ذكر المترجم ورقم الإصدار.',
    },
    link: { label: { en: 'View Sources', bn: 'উৎসসমূহ দেখুন', hi: 'स्रोत देखें', ur: 'ذرائع دیکھیں', ar: 'عرض المصادر' }, route: 'sources' },
  },
  {
    id: 'where-hadith-content',
    category: 'hadith_duas',
    question: {
      en: 'Where does Hadith content come from?',
      bn: 'হাদিসের কনটেন্ট কোথা থেকে নেওয়া হয়?',
      hi: 'हदीस सामग्री कहाँ से आती है?',
      ur: 'احادیث کا مواد کہاں سے آتا ہے؟',
      ar: 'من أين يأتي محتوى الحديث؟',
    },
    answer: {
      en: 'Sahih al-Bukhari chapters load from fawazahmed0/hadith-api with Sunnah.com reference links, and multilingual encyclopedic records load from HadeethEnc.com with authoritative Arabic grading disclosures.',
      bn: 'সহিহ বুখারী fawazahmed0/hadith-api ও Sunnah.com লিঙ্কসহ এবং বিশ্বকোষীয় হাদিস HadeethEnc.com থেকে আরবি মানদণ্ডসহ দেখানো হয়।',
      hi: 'सहीह अल-बुख़ारी fawazahmed0/hadith-api से और विश्वकोश रिकॉर्ड HadeethEnc.com से प्रामाणिक अरबी दर्जे सहित आते हैं।',
      ur: 'صحیح البخاری fawazahmed0/hadith-api سے اور موسوعہ HadeethEnc.com سے عربی درجہ بندی سمیت لیا جاتا ہے۔',
      ar: 'صحيح البخاري من fawazahmed0/hadith-api مع روابط Sunnah.com، والموسوعة من HadeethEnc.com مع توضيح الحكم العربي.',
    },
    link: { label: { en: 'Open Hadith', bn: 'হাদিস খুলুন', hi: 'हदीस खोलें', ur: 'حدیث کھولیں', ar: 'افتح الحديث' }, route: 'hadith' },
  },
  {
    id: 'access-daily-duas',
    category: 'hadith_duas',
    question: {
      en: 'How can I access daily Duas?',
      bn: 'দৈনন্দিন দোয়াগুলো কীভাবে পাব?',
      hi: 'मैं दैनिक दुआएँ कैसे देखूँ?',
      ur: 'میں روزانہ کی دعائیں کیسے دیکھوں؟',
      ar: 'كيف أصل إلى الأدعية اليومية؟',
    },
    answer: {
      en: 'Open the Dua tab to browse 44 supplications across 17 categories, use grid or list view, search in Arabic or your language, or open the Learn tab for 15 everyday etiquette lessons.',
      bn: 'দোয়া ট্যাবে ১৭টি ক্যাটাগরিতে ৪৪টি দোয়া পাবেন। সার্চ, গ্রিড/লিস্ট ভিউ এবং Learn ট্যাবে ১৫টি ইসলামিক আদবের পাঠ রয়েছে।',
      hi: 'दुआ टैब खोलें और 17 श्रेणियों में 44 दुआएँ खोजें, या 15 दैनिक पाठों के लिए Learn टैब देखें।',
      ur: 'دعا ٹیب میں 17 زمروں میں 44 دعائیں دیکھیں یا Learn ٹیب میں 15 اسباق پڑھیں۔',
      ar: 'افتح تبويب الأذكار لتصفح 44 دعاءً في 17 قسماً، أو تبويب التعليم لقراءة 15 درساً.',
    },
    link: { label: { en: 'Open Duas', bn: 'দোয়া খুলুন', hi: 'दुआ खोलें', ur: 'دعائیں کھولیں', ar: 'افتح الأذكار' }, route: 'dua' },
  },
  {
    id: 'morning-evening-adhkar',
    category: 'hadith_duas',
    question: {
      en: 'How can I learn morning and evening Adhkar?',
      bn: 'সকাল ও সন্ধ্যার আযকার কীভাবে শিখব?',
      hi: 'सुबह और शाम के अज़कार कैसे सीखें?',
      ur: 'صبح اور شام کے اذکار کیسے سیکھیں؟',
      ar: 'كيف أتعلم أذكار الصباح والمساء؟',
    },
    answer: {
      en: 'Use the Morning and Evening routine chips inside the Dua tab to view each remembrance with Arabic text, transliteration, meaning, Sunnah count, and Tasbih launch button.',
      bn: 'দোয়া ট্যাবে সকাল ও সন্ধ্যার রুটিন বাটনে ক্লিক করে আরবি, উচ্চারণ, অর্থ, সুন্নাহ সংখ্যা ও তাসবিহ চালু করতে পারবেন।',
      hi: 'दुआ टैब में सुबह और शाम के रूटीन चुनकर अरबी, उच्चारण, अर्थ और सुन्नत गिनती देखें।',
      ur: 'دعا ٹیب میں صبح اور شام کے روٹین بٹن سے عربی، تلفظ، معنی اور مسنون تعداد دیکھیں۔',
      ar: 'استخدم أزرار روتين الصباح والمساء داخل تبويب الأذكار لعرض النص العربي والأعداد المسنونة وزر التسبيح.',
    },
  },
  {
    id: 'use-tasbih',
    category: 'hadith_duas',
    question: {
      en: 'How do I use the Tasbih counter?',
      bn: 'ডিজিটাল তাসবিহ কাউন্টার কীভাবে ব্যবহার করব?',
      hi: 'तस्बीह काउंटर का उपयोग कैसे करें?',
      ur: 'تسبیح کاؤنٹر کیسے استعمال کریں؟',
      ar: 'كيف أستخدم عداد المسبحة الرقمية؟',
    },
    answer: {
      en: 'Open Tasbih from Home Quick Actions or inside the Dua tab. Choose a Sunnah preset (like 33/33/34 or 33/33/33+1) or open a free counter with optional vibration feedback.',
      bn: 'হোম বা দোয়া ট্যাব থেকে তাসবিহ খুলুন। সুন্নাহ প্রিসেট (যেমন ৩৩/৩৩/৩৪ বা ৩৩/৩৩/৩৩+১) অথবা মুক্ত কাউন্টার বেছে নিন।',
      hi: 'होम या दुआ टैब से तस्बीह खोलें। सुन्नत प्रीसेट (33/33/34) या मुक्त काउंटर चुनें।',
      ur: 'ہوم یا دعا ٹیب سے تسبیح کھولیں اور مسنون سیٹ (33/33/34) یا آزاد کاؤنٹر منتخب کریں۔',
      ar: 'افتح المسبحة من الرئيسية أو تبويب الأذكار واختر قالباً مسنوناً (33/33/34) أو عداداً حراً.',
    },
  },
  {
    id: 'save-bookmark',
    category: 'hadith_duas',
    question: {
      en: 'How do I save a Dua or Quran verse?',
      bn: 'কোনো দোয়া বা কুরআনের আয়াত কীভাবে সংরক্ষণ করব?',
      hi: 'दुआ या क़ुरआन की आयत कैसे सहेजें?',
      ur: 'دعا یا قرآنی آیت کیسے محفوظ کریں؟',
      ar: 'كيف أحفظ دعاءً أو آية قرآنية؟',
    },
    answer: {
      en: 'Tap the Bookmark icon on any Ayah, Hadith, or Dua. View your saved items inside the Saved quick action on Home or the Saved tab in Duas.',
      bn: 'যেকোনো আয়াত, হাদিস বা দোয়ার বুকমার্ক আইকনে ট্যাপ করুন। হোমের Saved বাটনে বা দোয়া ট্যাবের Saved অংশে সব পাওয়া যাবে।',
      hi: 'किसी भी आयत, हदीस या दुआ पर बुकमार्क आइकन दबाएँ और होम के Saved बटन में देखें।',
      ur: 'کسی بھی آیت، حدیث یا دعا پر بک مارک آئیکن دبائیں اور Saved میں دیکھیں۔',
      ar: 'اضغط على أيقونة الحفظ في أي آية أو حديث أو دعاء وستجدها في قسم المحفوظات.',
    },
  },
  {
    id: 'offline-reading',
    category: 'offline_privacy',
    question: {
      en: 'How does offline reading work?',
      bn: 'অফলাইনে পড়া কীভাবে কাজ করে?',
      hi: 'ऑफ़लाइन पढ़ना कैसे काम करता है?',
      ur: 'آف لائن مطالعہ کیسے کام کرتا ہے؟',
      ar: 'كيف تعمل القراءة دون إنترنت؟',
    },
    answer: {
      en: 'Every Surah or Bukhari book you open or explicitly download is stored in your browser’s IndexedDB. Manage and delete cached packs anytime inside Downloads & Storage.',
      bn: 'আপনি যে সূরা বা বুখারী অধ্যায় খোলেন বা ডাউনলোড করেন তা ব্রাউজারের IndexedDB-তে সংরক্ষিত থাকে। ডাউনলোড ও স্টোরেজ থেকে এটি পরিচালনা করুন।',
      hi: 'जो भी सूरह या बुख़ारी अध्याय आप खोलते या डाउनलोड करते हैं वह ब्राउज़र में सहेजा जाता है।',
      ur: 'ہر کھولی گئی یا ڈاؤن لوڈ کی گئی سورت اور بخاری کتاب براؤزر میں محفوظ رہتی ہے۔',
      ar: 'كل سورة أو كتاب بخاري تفتحه أو تنزله يُحفظ في IndexedDB، ويمكنك إدارته من صفحة التنزيلات والتخزين.',
    },
    link: { label: { en: 'Downloads & Storage', bn: 'ডাউনলোড ও স্টোরেজ', hi: 'डाउनलोड व स्टोरेज', ur: 'ڈاؤن لوڈز و اسٹوریج', ar: 'التنزيلات والتخزين' }, route: 'downloads' },
  },
  {
    id: 'change-language',
    category: 'getting_started',
    question: {
      en: 'How do I change the application language?',
      bn: 'অ্যাপের ভাষা কীভাবে পরিবর্তন করব?',
      hi: 'ऐप की भाषा कैसे बदलें?',
      ur: 'ایپ کی زبان کیسے تبدیل کریں؟',
      ar: 'كيف أغير لغة التطبيق؟',
    },
    answer: {
      en: 'Open Settings → Language to switch between English, Bengali, Hindi, Urdu, and Arabic, or visit a localized URL like /bn/, /hi/, /ur/, or /ar/.',
      bn: 'সেটিংস → ভাষা থেকে ইংরেজি, বাংলা, হিন্দি, উর্দু বা আরবি বেছে নিন, অথবা সরাসরি /bn/, /hi/, /ur/, /ar/ লিঙ্কে যান।',
      hi: 'सेटिंग्स → भाषा से अपनी भाषा चुनें या सीधे /bn/, /hi/, /ur/, /ar/ पर जाएँ।',
      ur: 'سیٹنگز → زبان سے زبان منتخب کریں یا /bn/، /hi/، /ur/، /ar/ کھولیں۔',
      ar: 'افتح الإعدادات → اللغة للتبديل بين اللغات الخمس أو انتقل مباشرة إلى /ar/ أو /en/.',
    },
  },
  {
    id: 'enable-dark-mode',
    category: 'getting_started',
    question: {
      en: 'How do I enable dark mode?',
      bn: 'ডার্ক মোড কীভাবে চালু করব?',
      hi: 'डार्क मोड कैसे चालू करें?',
      ur: 'ڈارک موڈ کیسے فعال کریں؟',
      ar: 'كيف أفعّل الوضع الداكن؟',
    },
    answer: {
      en: 'Go to Settings → Appearance and choose Light, Dark, or System theme.',
      bn: 'সেটিংস → অ্যাপিয়ারেন্সে গিয়ে লাইট, ডার্ক অথবা সিস্টেম থিম বেছে নিন।',
      hi: 'सेटिंग्स → थीम में जाकर लाइट, डार्क या सिस्टम चुनें।',
      ur: 'سیٹنگز → تھیم میں لائٹ، ڈارک یا سسٹم منتخب کریں۔',
      ar: 'انتقل إلى الإعدادات → المظهر واختر فاتح أو داكن أو النظام.',
    },
  },
  {
    id: 'hijri-calculated',
    category: 'qibla_calendar',
    question: {
      en: 'How is the Hijri date calculated?',
      bn: 'হিজরি তারিখ কীভাবে হিসাব করা হয়?',
      hi: 'हिजरी तिथि की गणना कैसे होती है?',
      ur: 'ہجری تاریخ کا حساب کیسے ہوتا ہے؟',
      ar: 'كيف يُحسب التاريخ الهجري؟',
    },
    answer: {
      en: 'Prayer Clock uses Umm al-Qura calendar formatting via the browser Intl API with a tabular fallback. Because local moon sighting may differ by 1–2 days, adjust the Moon Sighting Offset (-2 to +2 days) inside Calendar or Settings.',
      bn: 'ব্রাউজারের Umm al-Qura ক্যালেন্ডার (ট্যাবুলার ফলব্যাকসহ) ব্যবহৃত হয়। স্থানীয় চাঁদ দেখার সাথে পার্থক্য হলে ক্যালেন্ডার বা সেটিংসে ±২ দিন সমন্বয় করুন।',
      hi: 'ब्राउज़र के उम्म अल-क़ुरा कैलेंडर से गणना होती है; स्थानीय चाँद दिखने के अनुसार -2 से +2 दिन समायोजित करें।',
      ur: 'ام القریٰ کیلنڈر سے حساب ہوتا ہے؛ مقامی رویت ہلال کے لیے -2 سے +2 دن تبدیل کیے جا سکتے ہیں۔',
      ar: 'يُستخدم تقويم أم القرى عبر المتصفح مع إمكانية تعديل إزاحة رؤية الهلال بين -2 و+2 يوم.',
    },
    link: { label: { en: 'Open Calendar', bn: 'ক্যালেন্ডার খুলুন', hi: 'कैलेंडर खोलें', ur: 'کیلنڈر کھولیں', ar: 'افتح التقويم' }, route: 'calendar' },
  },
  {
    id: 'store-personal-data',
    category: 'offline_privacy',
    question: {
      en: 'Does the application store my personal data?',
      bn: 'অ্যাপটি কি আমার ব্যক্তিগত তথ্য সংরক্ষণ করে?',
      hi: 'क्या ऐप मेरा व्यक्तिगत डेटा सहेजता है?',
      ur: 'کیا ایپ میرا ذاتی ڈیٹا محفوظ کرتی ہے؟',
      ar: 'هل يخزن التطبيق بياناتي الشخصية؟',
    },
    answer: {
      en: 'No personal data is uploaded to any user database. Your settings, bookmarks, and saved packs stay only in your browser. Issue reports are sent only when you press Submit.',
      bn: 'কোনো ইউজার ডেটাবেজে ব্যক্তিগত তথ্য আপলোড করা হয় না। সব পছন্দ ও বুকমার্ক আপনার ব্রাউজারেই থাকে; শুধু রিপোর্ট সাবমিট করলেই তা পাঠানো হয়।',
      hi: 'कोई व्यक्तिगत डेटा सर्वर डेटाबेस पर नहीं भेजा जाता; सब कुछ केवल आपके ब्राउज़र में रहता है।',
      ur: 'کوئی ذاتی ڈیٹا کسی ڈیٹا بیس میں محفوظ نہیں کیا جاتا؛ سب کچھ آپ کے براؤزر میں رہتا ہے۔',
      ar: 'لا تُرفع أي بيانات شخصية إلى قاعدة بيانات؛ يبقى كل شيء محلياً في متصفحك ولا يُرسل إلا البلاغ الذي توافق على إرساله.',
    },
    link: { label: { en: 'Privacy Policy', bn: 'গোপনীয়তা নীতি', hi: 'गोपनीयता नीति', ur: 'رازداری کی پالیسی', ar: 'سياسة الخصوصية' }, route: 'privacy' },
  },
  {
    id: 'report-translation',
    category: 'offline_privacy',
    question: {
      en: 'How can I report an incorrect translation?',
      bn: 'ভুল অনুবাদ কীভাবে রিপোর্ট করব?',
      hi: 'गलत अनुवाद की रिपोर्ट कैसे करें?',
      ur: 'غلط ترجمے کی اطلاع کیسے دیں؟',
      ar: 'كيف أبلغ عن ترجمة غير صحيحة؟',
    },
    answer: {
      en: 'Use the Report Issue button inside the action menu of any Quran verse, Hadith, or Dua. It attaches the item reference without exposing your GPS coordinates or bookmarks.',
      bn: 'যেকোনো আয়াত, হাদিস বা দোয়ার মেনু থেকে "রিপোর্ট করুন" চাপুন। এটি আপনার GPS অবস্থান বা বুকমার্ক ছাড়াই আইটেম রেফারেন্স পাঠায়।',
      hi: 'किसी भी आयत, हदीस या दुआ के मेनू में रिपोर्ट बटन दबाएँ। यह आपकी GPS लोकेशन साझा नहीं करता।',
      ur: 'کسی بھی آیت، حدیث یا دعا کے مینو سے رپورٹ کا اختیار استعمال کریں۔',
      ar: 'استخدم زر الإبلاغ في قائمة أي آية أو حديث أو دعاء لإرسال المرجع دون مشاركة موقعك أو مفضلتك.',
    },
  },
  {
    id: 'report-technical',
    category: 'offline_privacy',
    question: {
      en: 'How do I report a technical problem?',
      bn: 'কোনো কারিগরি সমস্যা কীভাবে জানাব?',
      hi: 'तकनीकी समस्या की रिपोर्ट कैसे करें?',
      ur: 'تکنیکی مسئلے کی اطلاع کیسے دیں؟',
      ar: 'كيف أبلغ عن مشكلة تقنية؟',
    },
    answer: {
      en: 'Visit More → Support & Feedback to submit a report. If email delivery is unconfigured on a static host, you can use the pre-filled email app option or copy the report text.',
      bn: 'More → সাপোর্ট ও মতামত পাতায় গিয়ে রিপোর্ট পাঠান; সার্ভার ইমেইল না থাকলে প্রি-ফিল্ড ইমেইল অ্যাপ বা কপি অপশন ব্যবহার করতে পারবেন।',
      hi: 'More → सपोर्ट व फ़ीडबैक पर जाएँ; फ़ॉलबैक में ईमेल ऐप खोलने या टेक्स्ट कॉपी करने की सुविधा है।',
      ur: 'More → سپورٹ میں جائیں؛ متبادل طور پر ای میل ایپ یا کاپی رپورٹ کا اختیار دستیاب ہے۔',
      ar: 'افتح المزيد → الدعم والملاحظات لإرسال البلاغ، أو استخدم فتح تطبيق البريد أو نسخ نص البلاغ.',
    },
    link: { label: { en: 'Open Support', bn: 'সাপোর্ট খুলুন', hi: 'सपोर्ट खोलें', ur: 'سپورٹ کھولیں', ar: 'افتح الدعم' }, route: 'support' },
  },
  {
    id: 'install-on-phone',
    category: 'getting_started',
    question: {
      en: 'Can I install this application on my phone?',
      bn: 'আমি কি ফোনে এই অ্যাপটি ইনস্টল করতে পারি?',
      hi: 'क्या मैं इस ऐप को अपने फ़ोन में इंस्टॉल कर सकता हूँ?',
      ur: 'کیا میں یہ ایپ اپنے فون پر انسٹال کر سکتا ہوں؟',
      ar: 'هل يمكنني تثبيت التطبيق على هاتفي؟',
    },
    answer: {
      en: 'Yes. Prayer Clock is a Progressive Web App (PWA). Tap the Install button on supported browsers, or use "Add to Home Screen" in Safari on iOS.',
      bn: 'হ্যাঁ। এটি একটি PWA। সমর্থিত ব্রাউজারে Install বাটনে ট্যাপ করুন অথবা iOS Safari-তে "Add to Home Screen" ব্যবহার করুন।',
      hi: 'हाँ। यह एक PWA है। समर्थित ब्राउज़र पर इंस्टॉल दबाएँ या Safari में "Add to Home Screen" चुनें।',
      ur: 'جی ہاں۔ یہ ایک PWA ہے—Install دبائیں یا iOS Safari میں "Add to Home Screen" استعمال کریں۔',
      ar: 'نعم، يدعم التطبيق التثبيت كـ PWA عبر زر التثبيت أو خيار "الإضافة إلى الشاشة الرئيسية" في Safari.',
    },
  },
  {
    id: 'audio-unavailable',
    category: 'quran_audio',
    question: {
      en: 'What should I do when audio is unavailable?',
      bn: 'অডিও চালু না হলে কী করব?',
      hi: 'ऑडियो उपलब्ध न हो तो क्या करें?',
      ur: 'آڈیو دستیاب نہ ہو تو کیا کریں؟',
      ar: 'ماذا أفعل إذا لم يعمل الصوت؟',
    },
    answer: {
      en: 'Check your internet connection, press Retry, switch Arabic reciter (MP3Quran / EveryAyah), or switch translation mode to optional Device Read Aloud. Note that some languages lack installed OS speech voices.',
      bn: 'ইন্টারনেট সংযোগ পরীক্ষা করুন, Retry চাপুন, তিলাওয়াতকারী পরিবর্তন করুন অথবা অনুবাদের জন্য ঐচ্ছিক ডিভাইস ভয়েস চেষ্টা করুন। কিছু ডিভাইসে বাংলা/হিন্দি/উর্দু ভয়েস ইনস্টল নাও থাকতে পারে।',
      hi: 'इंटरनेट जाँचें, पुनः प्रयास करें, क़ारी बदलें, या वैकल्पिक डिवाइस वॉयस चुनें।',
      ur: 'انٹرنیٹ چیک کریں، دوبارہ کوشش کریں یا قاری تبدیل کریں۔',
      ar: 'تحقق من الاتصال واضغط إعادة المحاولة أو غيّر القارئ أو استخدم صوت الجهاز الاختياري.',
    },
  },
  {
    id: 'translations-offline',
    category: 'offline_privacy',
    question: {
      en: 'Why are some translations unavailable offline?',
      bn: 'কিছু অনুবাদ অফলাইনে পাওয়া যায় না কেন?',
      hi: 'कुछ अनुवाद ऑफ़लाइन उपलब्ध क्यों नहीं हैं?',
      ur: 'کچھ تراجم آف لائن دستیاب کیوں نہیں؟',
      ar: 'لماذا لا تتوفر بعض الترجمات دون إنترنت؟',
    },
    answer: {
      en: 'To respect repository size and provider licensing, we do not bundle full multi-language datasets inside the app. Only Surahs you open or explicitly save are cached locally in your browser.',
      bn: 'অ্যাপের সাইজ ও লাইসেন্সিং নীতি মেনে সম্পূর্ণ ডেটাসেট অ্যাপে বান্ডেল করা হয় না। আপনি যে সূরাগুলো খুলবেন বা ডাউনলোড করবেন, শুধু সেগুলোই অফলাইনে থাকবে।',
      hi: 'लाइसेंसिंग और आकार के कारण पूरा डेटासेट बंडल नहीं किया जाता; केवल सहेजी गई सूरहें ऑफ़लाइन रहती हैं।',
      ur: 'لائسنس اور سائز کی وجہ سے پورا ڈیٹاسیٹ شامل نہیں؛ صرف محفوظ شدہ سورتیں آف لائن رہتی ہیں۔',
      ar: 'احتراماً لحجم التطبيق والترخيص لا تُضمن قواعد البيانات الكاملة؛ فقط السور التي تفتحها أو تحفظها تبقى متاحة محلياً.',
    },
  },
  {
    id: 'delete-local-data',
    category: 'offline_privacy',
    question: {
      en: 'How can I delete locally stored application data?',
      bn: 'ব্রাউজারে সংরক্ষিত অ্যাপের সব ডেটা কীভাবে মুছে ফেলব?',
      hi: 'स्थानीय रूप से सहेजा गया डेटा कैसे हटाएँ?',
      ur: 'مقامی طور پر محفوظ ڈیٹا کیسے حذف کریں؟',
      ar: 'كيف أحذف البيانات المحفوظة محلياً؟',
    },
    answer: {
      en: 'Open More → Downloads & Storage to clear only the prayer cache, clear only offline downloads, or purge all Prayer Clock data (prefix salah_) with confirmation.',
      bn: 'More → ডাউনলোড ও স্টোরেজে গিয়ে শুধু নামাজ ক্যাশ, শুধু ডাউনলোড অথবা নিশ্চিত করে অ্যাপের সব ডেটা (salah_) মুছে ফেলতে পারবেন।',
      hi: 'More → डाउनलोड व स्टोरेज में जाकर केवल कैश, डाउनलोड, या सारा Prayer Clock डेटा मिटा सकते हैं।',
      ur: 'More → ڈاؤن لوڈز اور اسٹوریج میں کیش، ڈاؤن لوڈز یا تمام ایپ ڈیٹا حذف کیا جا سکتا ہے۔',
      ar: 'افتح المزيد → التنزيلات والتخزين لمسح الذاكرة المؤقتة أو التنزيلات أو حذف جميع بيانات التطبيق بعد التأكيد.',
    },
  },
];
