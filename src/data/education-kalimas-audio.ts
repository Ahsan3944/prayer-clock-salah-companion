import { StructuredEducationLesson, VerifiedAudioSource } from './education-types-phase2';
import { SupportedLanguage } from '../types';

const HAWK786_REVIEW_NOTE: Record<SupportedLanguage, string> = {
  en: 'Self-published community recording (Hawk786, Wikimedia Commons) — openly licensed for educational listening. Not scholar-certified; please compare pronunciation with the rendered Arabic text and a qualified teacher.',
  bn: 'এটি উন্মুক্ত লাইসেন্সপ্রাপ্ত কমিউনিটি রেকর্ডিং (Hawk786, Wikimedia Commons)। কোনো আলেম কর্তৃক প্রত্যয়িত নয়; উচ্চারণ প্রদর্শিত আরবি পাঠ ও যোগ্য শিক্ষকের সাথে মিলিয়ে নিন।',
  hi: 'यह मुक्त लाइसेंस वाली सामुदायिक रिकॉर्डिंग है (Hawk786, Wikimedia Commons)। किसी विद्वान द्वारा प्रमाणित नहीं है; कृपया उच्चारण अरबी पाठ व योग्य शिक्षक से मिला लें।',
  ur: 'یہ آزاد لائسنس یافتہ کمیونٹی ریکارڈنگ ہے (Hawk786, Wikimedia Commons)۔ کسی مستند عالم کی تصدیق شدہ نہیں؛ تلفظ عربی متن اور استاد سے ملا کر سیکھیں۔',
  ar: 'تسجيل مجتمعي مفتوح الترخيص (Hawk786، ويكيميديا كومنز) غير معتمد رسمياً؛ يُرجى مطابقة النطق مع النص العربي ومعلم مؤهل.',
};

const TRADITIONAL_COMPILATION_SOURCE =
  'https://data2.dawateislami.net/Data/Books/Html/ur/2014/64/part-1.html';
const DEOBAND_EXPLANATION_EN =
  'https://darulifta-deoband.com/home/en/islamic-beliefs/11034';
const DEOBAND_EXPLANATION_UR =
  'https://darulifta-deoband.com/home/ur/islamic-beliefs/30816';

/**
 * Six openly licensed actual human Arabic audio recordings resolved directly via
 * the Wikimedia Commons API (prop=imageinfo & prop=videoinfo viprop=derivatives).
 *
 * Verified directly via Wikimedia Commons API (imageinfo + wikitext revision):
 *   Kalimah1.ogg -> CC BY 3.0
 *   Kalimah2.ogg -> CC BY 3.0  (direct File:Kalimah2.ogg wikitext: {{self|cc-by-3.0}}, Author=Hawk786, Date=2011-01-19)
 *   Kalimah3.ogg -> CC BY-SA 3.0
 *   Kalimah4.ogg -> CC BY-SA 3.0
 *   Kalimah5.ogg -> CC BY 3.0
 *   Kalimah6.ogg -> CC BY-SA 3.0
 */
export const KALIMA_AUDIO_SOURCES: Record<1 | 2 | 3 | 4 | 5 | 6, VerifiedAudioSource> = {
  1: {
    id: 'wiki_kalimah_1',
    url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/a/af/Kalimah1.ogg/Kalimah1.ogg.mp3',
    fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/a/af/Kalimah1.ogg',
    mimeType: 'audio/mpeg',
    fallbackMimeType: 'audio/ogg',
    scope: 'exact_item',
    title: {
      en: 'First Kalima — Tayyibah (Audio)',
      bn: 'প্রথম কালিমা — তাইয়্যিবা (অডিও)',
      hi: 'पहला कलिमा — तय्यिबा (ऑडियो)',
      ur: 'پہلا کلمہ — طیبہ (آڈیو)',
      ar: 'الكلمة الأولى — الطيبة (صوت)',
    },
    author: 'Hawk786',
    licenseShort: 'CC BY 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/3.0/',
    sourcePageUrl: 'https://commons.wikimedia.org/wiki/File:Kalimah1.ogg',
    sourceLabel: 'Wikimedia Commons',
    durationLabel: '~0:11',
    isTranscoded: true,
    pronunciationReviewNote: HAWK786_REVIEW_NOTE,
  },
  2: {
    id: 'wiki_kalimah_2',
    url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/b/bc/Kalimah2.ogg/Kalimah2.ogg.mp3',
    fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/b/bc/Kalimah2.ogg',
    mimeType: 'audio/mpeg',
    fallbackMimeType: 'audio/ogg',
    scope: 'exact_item',
    title: {
      en: 'Second Kalima — Shahadah (Audio)',
      bn: 'দ্বিতীয় কালিমা — শাহাদাত (অডিও)',
      hi: 'दूसरा कलिमा — शहादत (ऑडियो)',
      ur: 'دوسرا کلمہ — شہادت (آڈیو)',
      ar: 'الكلمة الثانية — الشهادة (صوت)',
    },
    author: 'Hawk786',
    licenseShort: 'CC BY 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/3.0/',
    sourcePageUrl: 'https://commons.wikimedia.org/wiki/File:Kalimah2.ogg',
    sourceLabel: 'Wikimedia Commons',
    durationLabel: '~0:22',
    isTranscoded: true,
    pronunciationReviewNote: HAWK786_REVIEW_NOTE,
  },
  3: {
    id: 'wiki_kalimah_3',
    url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/f/fc/Kalimah3.ogg/Kalimah3.ogg.mp3',
    fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/f/fc/Kalimah3.ogg',
    mimeType: 'audio/mpeg',
    fallbackMimeType: 'audio/ogg',
    scope: 'exact_item',
    title: {
      en: 'Third Kalima — Tamjid (Audio)',
      bn: 'তৃতীয় কালিমা — তামজীদ (অডিও)',
      hi: 'तीसरा कलिमा — तमजीद (ऑडियो)',
      ur: 'تیسرا کلمہ — تمجید (آڈیو)',
      ar: 'الكلمة الثالثة — التمجيد (صوت)',
    },
    author: 'Hawk786',
    licenseShort: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    sourcePageUrl: 'https://commons.wikimedia.org/wiki/File:Kalimah3.ogg',
    sourceLabel: 'Wikimedia Commons',
    durationLabel: '~0:29',
    isTranscoded: true,
    pronunciationReviewNote: HAWK786_REVIEW_NOTE,
  },
  4: {
    id: 'wiki_kalimah_4',
    url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/d/d5/Kalimah4.ogg/Kalimah4.ogg.mp3',
    fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/d/d5/Kalimah4.ogg',
    mimeType: 'audio/mpeg',
    fallbackMimeType: 'audio/ogg',
    scope: 'exact_item',
    title: {
      en: 'Fourth Kalima — Tawhid (Audio)',
      bn: 'চতুর্থ কালিমা — তাওহীদ (অডিও)',
      hi: 'चौथा कलिमा — तौहीद (ऑडियो)',
      ur: 'چوتھا کلمہ — توحید (آڈیو)',
      ar: 'الكلمة الرابعة — التوحيد (صوت)',
    },
    author: 'Hawk786',
    licenseShort: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    sourcePageUrl: 'https://commons.wikimedia.org/wiki/File:Kalimah4.ogg',
    sourceLabel: 'Wikimedia Commons',
    durationLabel: '~0:42',
    isTranscoded: true,
    pronunciationReviewNote: HAWK786_REVIEW_NOTE,
  },
  5: {
    id: 'wiki_kalimah_5',
    url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/a/a0/Kalimah5.ogg/Kalimah5.ogg.mp3',
    fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/a/a0/Kalimah5.ogg',
    mimeType: 'audio/mpeg',
    fallbackMimeType: 'audio/ogg',
    scope: 'exact_item',
    title: {
      en: 'Fifth Kalima — Istighfar (Audio)',
      bn: 'পঞ্চম কালিমা — ইস্তিগফার (অডিও)',
      hi: 'पाँचवाँ कलिमा — इस्तिग़फ़ार (ऑडियो)',
      ur: 'پانچواں کلمہ — استغفار (آڈیو)',
      ar: 'الكلمة الخامسة — الاستغفار (صوت)',
    },
    author: 'Hawk786',
    licenseShort: 'CC BY 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/3.0/',
    sourcePageUrl: 'https://commons.wikimedia.org/wiki/File:Kalimah5.ogg',
    sourceLabel: 'Wikimedia Commons',
    durationLabel: '~1:04',
    isTranscoded: true,
    pronunciationReviewNote: HAWK786_REVIEW_NOTE,
  },
  6: {
    id: 'wiki_kalimah_6',
    url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/7/77/Kalimah6.ogg/Kalimah6.ogg.mp3',
    fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/7/77/Kalimah6.ogg',
    mimeType: 'audio/mpeg',
    fallbackMimeType: 'audio/ogg',
    scope: 'exact_item',
    title: {
      en: 'Sixth Kalima — Radd al-Kufr (Audio)',
      bn: 'ষষ্ঠ কালিমা — রদ্দে কুফর (অডিও)',
      hi: 'छठा कलिमा — रद्द-ए-कुफ़्र (ऑडियो)',
      ur: 'چھٹا کلمہ — ردِّ کفر (آڈیو)',
      ar: 'الكلمة السادسة — ردّ الكفر (صوت)',
    },
    author: 'Hawk786',
    licenseShort: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    sourcePageUrl: 'https://commons.wikimedia.org/wiki/File:Kalimah6.ogg',
    sourceLabel: 'Wikimedia Commons',
    durationLabel: '~1:03',
    isTranscoded: true,
    pronunciationReviewNote: HAWK786_REVIEW_NOTE,
  },
};

const COMPILATION_DISCLAIMER_NOTE: Record<SupportedLanguage, string> = {
  en: 'Traditional learning compilation — not narrated together as a single fixed six-item hadith, nor are all six numbering labels obligatory. Individual phrases rest on authentic Islamic teachings of Tawheed, praise, repentance, and rejecting disbelief (see Darul Ifta Deoband explanations below).',
  bn: 'ঐতিহ্যগত শিক্ষামূলক সংকলন — এই ছয়টি একত্রে কোনো একক হাদীসে ধারাবাহিকভাবে বর্ণিত নয় এবং ছয়টি ক্রমবিন্যাস ফরজও নয়। তবে প্রতিটি বাক্যের মূল ভাব তাওহীদ, তাসবীহ, ইস্তিগফার ও শিরক-কুফর থেকে মুক্তির বিশুদ্ধ শিক্ষার ওপর প্রতিষ্ঠিত।',
  hi: 'पारंपरिक शैक्षिक संकलन — ये छहों एक साथ किसी एक हदीस में तय क्रम से वर्णित नहीं हैं और न ही सभी छह अनिवार्य हैं। इनके मूल भाव शुद्ध तौहीद, तस्बीह, इस्तिग़फ़ार और कुफ़्र से बचाव पर आधारित हैं।',
  ur: 'روایتی تعلیمی مجموعہ — یہ چھ کلمے ایک ہی حدیث میں اس ترتیب سے وارد نہیں اور نہ ہی ان سب کا اس ترتیب میں پڑھنا فرض ہے۔ البتہ ہر کلمے کا مفہوم توحید، تسبیح، استغفار اور شرک و کفر سے براءت کی صحیح تعلیم پر مبنی ہے۔',
  ar: 'تجميع تعليمي تقليدي — لم ترد الكلمات الست بهذا الترقيم في حديث واحد ولا يجب الالتزام بهذا الترتيب، إلا أن معانيها تقوم على أصول التوحيد والتسبيح والاستغفار والبراءة من الشرك.',
};

/**
 * Complete Kalimas 3, 4, 5 & 6 structured lessons using verified traditional Arabic
 * text from the cited public educational reference, with independent 5-language translations.
 */
export const PHASE2_EXTENDED_KALIMA_LESSONS: Record<string, StructuredEducationLesson> = {
  kalima_3_tamjid: {
    id: 'kalima_3_tamjid',
    title: {
      en: '3. Third Kalima — Tamjid (Glorification)',
      bn: '৩. তৃতীয় কালিমা — তামজীদ',
      hi: '3. तीसरा कलिमा — तमजीद',
      ur: '3. تیسرا کلمہ — تمجید',
      ar: '3. الكلمة الثالثة — التمجيد',
    },
    subtitle: {
      en: 'Core praise phrases in Sahih al-Bukhari 1154 & Sahih Muslim 597; traditional regional label',
      bn: 'মূল প্রশংসা বাক্য বুখারী ১১৫৪ ও মুসলিম ৫৯৭-এ বর্ণিত; আঞ্চলিক শিক্ষামূলক সংকলন',
      hi: 'मूल शब्द बुख़ारी 1154 और मुस्लिम 597 में; पारंपरिक संकलन',
      ur: 'اصل کلمات بخاری 1154 اور مسلم 597 میں؛ روایتی تعلیمی مجموعہ',
      ar: 'أصل الذكر في البخاري 1154 ومسلم 597 ضمن تجميع تعليمي تقليدي',
    },
    grading: 'traditional_compilation',
    gradingNote: COMPILATION_DISCLAIMER_NOTE,
    arabicText:
      'سُبْحَانَ اللَّهِ وَالْحَمْدُ لِلَّهِ وَلَا إِلَهَ إِلَّا اللَّهُ وَاللَّهُ أَكْبَرُ وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ الْعَلِيِّ الْعَظِيمِ',
    transliteration: {
      en: 'Subhanallahi wal-hamdulillahi wa la ilaha illallahu wallahu Akbar, wa la hawla wa la quwwata illa billahil-‘Aliyyil-‘Azim.',
      bn: 'সুবহানাল্লাহি ওয়াল হামদুলিল্লাহি ওয়া লা ইলাহা ইল্লাল্লাহু ওয়াল্লাহু আকবার, ওয়া লা হাওলা ওয়া লা কুওয়াতা ইল্লা বিল্লাহিল আলিয়্যিল আযীম।',
      hi: 'सुब्हानल्लाहि वल-हम्दुलिल्लाहि व ला इलाहा इल्लल्लाहु वल्लाहु अकबर, व ला हौला व ला क़ुव्वता इल्ला बिल्लाहिल-अलिय्यिल-अज़ीम।',
      ur: 'سُبْحَانَ اللہِ وَالْحَمْدُ لِلّٰہِ وَلَا إِلٰہَ إِلَّا اللہُ وَاللہُ أَکْبَرُ، وَلَا حَوْلَ وَلَا قُوَّۃَ إِلَّا بِاللہِ الْعَلِیِّ الْعَظِیْمِ۔',
      ar: 'سُبْحَانَ اللَّهِ وَالْحَمْدُ لِلَّهِ وَلَا إِلَهَ إِلَّا اللَّهُ وَاللَّهُ أَكْبَرُ وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ الْعَلِيِّ الْعَظِيمِ',
    },
    translation: {
      en: 'Glory be to Allah, all praise belongs to Allah, there is no deity worthy of worship except Allah, and Allah is the Greatest. There is no power and no strength except through Allah, the Most High, the Supreme.',
      bn: 'আল্লাহ পবিত্র, সকল প্রশংসা আল্লাহর জন্য, আল্লাহ ছাড়া কোনো সত্য উপাস্য নেই, এবং আল্লাহ সর্বশ্রেষ্ঠ। গুনাহ থেকে বেঁচে থাকা ও নেক কাজ করার কোনো ক্ষমতা নেই একমাত্র সুউচ্চ, মহান আল্লাহর তাওফিক ছাড়া।',
      hi: 'अल्लाह पाक है, सब तारीफ़ अल्लाह के लिए है, अल्लाह के सिवा कोई सच्चा माबूद नहीं और अल्लाह सबसे बड़ा है। बुराई से बचने और नेकी करने की कोई ताक़त नहीं सिवाय बुलंद व महान अल्लाह की मदद के।',
      ur: 'اللہ پاک ہے، تمام تعریفیں اللہ ہی کے لیے ہیں، اللہ کے سوا کوئی معبود نہیں اور اللہ سب سے بڑا ہے۔ گناہ سے بچنے اور نیکی کرنے کی کوئی قوت نہیں مگر بلند و عظیم اللہ کی توفیق سے۔',
      ar: 'تنزيه لله، والحمد كله لله، ولا معبود بحق إلا الله، والله أكبر من كل شيء، ولا تحوّل ولا قوة إلا بالله العلي العظيم.',
    },
    sections: [
      {
        title: { en: 'Scriptural Roots & Compilation Note', bn: 'মূল হাদীস উৎস ও সংকলন পরিচিতি', hi: 'हदीस स्रोत व संकलन नोट', ur: 'ماخذ اور تعلیمی وضاحت', ar: 'الأصل الشرعي وتوضيح التجميع' },
        body: {
          en: 'The opening praise sequence (Subhanallah, Alhamdulillah, La ilaha illallah, Allahu Akbar) and La hawla wa la quwwata illa billah are widely authenticated phrases in Sahih al-Bukhari (1154) and Sahih Muslim (2137, 2704). Combining them under the numbered heading "Third Kalima — Tamjid" is a traditional South Asian learning practice.',
          bn: 'প্রথম অংশের চারটি তাসবীহ ও "লা হাওলা ওয়া লা কুওয়াতা ইল্লা বিল্লাহ" সহীহ বুখারী ও মুসলিমে প্রমাণিত। এগুলোকে একত্রে "তৃতীয় কালিমা তামজীদ" নামে শেখানো একটি প্রচলিত শিক্ষামূলক পদ্ধতি।',
          hi: 'यह तसबीह और हौक़ला सहीह बुख़ारी व मुस्लिम से साबित हैं; इन्हें "तीसरा कलिमा तमजीद" कहना एक पारंपरिक शैक्षिक तरीका है।',
          ur: 'یہ تسبیح اور حوقلہ صحیح بخاری و مسلم میں ثابت ہیں؛ انہیں "تیسرا کلمہ تمجید" کے عنوان سے پڑھانا ایک معروف تعلیمی طریقہ ہے۔',
          ar: 'الباقيات الصالحات والحوقلة ثابتة في الصحيحين، وجمعها بعنوان «الكلمة الثالثة» اصطلاح تعليمي تقليدي.',
        },
      },
    ],
    references: [
      'Sahih al-Bukhari 1154',
      'Sahih Muslim 2137',
      `Traditional Arabic compilation text: ${TRADITIONAL_COMPILATION_SOURCE}`,
      `Darul Ifta Deoband (EN): ${DEOBAND_EXPLANATION_EN}`,
      `Darul Ifta Deoband (UR): ${DEOBAND_EXPLANATION_UR}`,
    ],
    sourceUrl: DEOBAND_EXPLANATION_EN,
    verifiedAudio: [KALIMA_AUDIO_SOURCES[3]],
    searchKeywords: ['kalima 3', 'third kalima', 'tamjid', 'tamjeed', 'subhanallah', 'তৃতীয় কালিমা', 'তামজীদ', 'تمجيد'],
  },

  kalima_4_tawhid: {
    id: 'kalima_4_tawhid',
    title: {
      en: '4. Fourth Kalima — Tawhid (Oneness of Allah)',
      bn: '৪. চতুর্থ কালিমা — তাওহীদ',
      hi: '4. चौथा कलिमा — तौहीद',
      ur: '4. چوتھا کلمہ — توحید',
      ar: '4. الكلمة الرابعة — التوحيد',
    },
    subtitle: {
      en: 'Core Tawhid phrase in Sahih Muslim 597 & Jami‘ at-Tirmidhi 3428; traditional regional compilation',
      bn: 'মূল তাওহীদ বাক্য সহীহ মুসলিম ৫৯৭ ও তিরমিযী ৩৪২৮-এ বর্ণিত; আঞ্চলিক সংকলন',
      hi: 'मूल वाक्य सहीह मुस्लिम 597 व तिर्मिज़ी 3428 में; पारंपरिक संकलन',
      ur: 'اصل کلمات صحیح مسلم 597 اور ترمذی 3428 میں؛ روایتی مجموعہ',
      ar: 'أصل الذكر في مسلم 597 والترمذي 3428 ضمن تجميع تقليدي',
    },
    grading: 'traditional_compilation',
    gradingNote: COMPILATION_DISCLAIMER_NOTE,
    arabicText:
      'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ يُحْيِي وَيُمِيتُ وَهُوَ حَيٌّ لَا يَمُوتُ أَبَدًا أَبَدًا ذُو الْجَلَالِ وَالْإِكْرَامِ بِيَدِهِ الْخَيْرُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
    transliteration: {
      en: 'La ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu, yuhyi wa yumitu wa huwa hayyun la yamutu abadan abada, dhul-jalali wal-ikram, bi-yadihil-khayru, wa huwa ‘ala kulli shay’in qadir.',
      bn: 'লা ইলাহা ইল্লাল্লাহু ওয়াহদাহু লা শারীকা লাহু, লাহুল মুলকু ওয়া লাহুল হামদু, ইউহ্‌য়ী ওয়া ইউমীতু ওয়া হুয়া হাইয়্যুন লা ইয়ামূতু আবাদান আবাদা, যুল-জালালি ওয়াল-ইকরাম, বিয়াদিহিল খাইরু, ওয়া হুয়া আলা কুল্লি শাইয়িন কাদীর।',
      hi: 'ला इलाहा इल्लल्लाहु वहदहु ला शरीका लह, लहुल-मुल्कु व लहुल-हम्दु, युहयी व युमीतु व हुवा हय्युन ला यमूतु अबदन अबदा, ज़ुल-जलालि वल-इकराम, बियदिहिल-ख़ैरु, व हुवा अला कुल्लि शैइन क़दीर।',
      ur: 'لَا إِلٰہَ إِلَّا اللہُ وَحْدَہٗ لَا شَرِیْکَ لَہٗ، لَہُ الْمُلْکُ وَلَہُ الْحَمْدُ، یُحْیِیْ وَیُمِیْتُ وَھُوَ حَیٌّ لَّا یَمُوْتُ أَبَدًا أَبَدًا، ذُو الْجَلَالِ وَالْإِکْرَامِ، بِیَدِہِ الْخَیْرُ، وَھُوَ عَلٰی کُلِّ شَیْءٍ قَدِیْرٌ۔',
      ar: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ يُحْيِي وَيُمِيتُ وَهُوَ حَيٌّ لَا يَمُوتُ أَبَدًا أَبَدًا ذُو الْجَلَالِ وَالْإِكْرَامِ بِيَدِهِ الْخَيْرُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
    },
    translation: {
      en: 'There is no deity worthy of worship except Allah alone, without any partner. To Him belongs all dominion and all praise. He gives life and causes death, and He is Ever-Living, never dying forever and ever. Possessor of Majesty and Honor; in His hand is all good, and He is over all things Capable.',
      bn: 'আল্লাহ ছাড়া কোনো সত্য উপাস্য নেই, তিনি এক ও অদ্বিতীয়, তাঁর কোনো শরীক নেই। সকল রাজত্ব ও সকল প্রশংসা তাঁরই। তিনিই জীবন দেন ও মৃত্যু ঘটান; তিনি চিরঞ্জীব, কখনো মৃত্যুবরণ করবেন না। তিনি মহিমাময় ও সম্মানিত; তাঁরই হাতে সকল কল্যাণ এবং তিনি সর্ববিষয়ে সর্বশক্তিমান।',
      hi: 'अल्लाह के सिवा कोई सच्चा माबूद नहीं, वह अकेला है और उसका कोई साझी नहीं। उसी के लिए बादशाही और सारी तारीफ़ है। वही ज़िंदगी और मौत देता है और वह हमेशा ज़िंदा है। वह जलाल व इज़्ज़त वाला है, उसी के हाथ में भलाई है और वह हर चीज़ पर क़ादिर है।',
      ur: 'اللہ کے سوا کوئی معبود نہیں، وہ اکیلا ہے اس کا کوئی شریک نہیں۔ اسی کے لیے بادشاہی اور تمام تعریف ہے۔ وہی زندہ کرتا اور مارتا ہے اور وہ ہمیشہ زندہ رہنے والا ہے، بڑے جلال و اکرام والا، اسی کے ہاتھ میں ہر بھلائی ہے اور وہ ہر چیز پر قادر ہے۔',
      ar: 'لا معبود بحق إلا الله وحده لا شريك له، له الملك والحمد، يحيي ويميت وهو حي لا يموت أبداً، ذو الجلال والإكرام، بيده الخير وهو على كل شيء قدير.',
    },
    sections: [
      {
        title: { en: 'Authentic Short Form vs Extended Compilation', bn: 'সহীহ সংক্ষিপ্ত পাঠ বনাম দীর্ঘ সংকলন', hi: 'सहीह संक्षिप्त रूप बनाम विस्तृत पाठ', ur: 'مختصر صحیح صیغہ اور طویل تعلیمی شکل', ar: 'الصيغة الصحيحة المختصرة والتجميع التعليمي' },
        body: {
          en: 'The short core formula (La ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu, wa huwa ‘ala kulli shay’in qadir) is authenticated directly in Sahih al-Bukhari (3293) and Sahih Muslim (2691, 597). Phrases like "yuhyi wa yumitu, bi-yadihil-khayr" also appear in market-entry and related narrations (Tirmidhi 3428). Note that some reciters say "abadan" once or twice.',
          bn: 'মূল সংক্ষিপ্ত বাক্যটি সহীহ বুখারী (৩২৯৩) ও মুসলিম (২৬৯১, ৫৯৭)-এ প্রমাণিত। "ইউহ্‌য়ী ওয়া ইউমীতু, বিয়াদিহিল খাইর" বাক্যাংশটি তিরমিযীর (৩৪২৮) বর্ণনায় রয়েছে। এটি চর্চার জন্য প্রচলিত শিক্ষামূলক রূপ।',
          hi: 'मुख्य संक्षिप्त रूप बुख़ारी (3293) और मुस्लिम (2691, 597) में प्रमाणित है। अतिरिक्त शब्द अन्य रिवायतों (तिर्मिज़ी 3428) से लिए गए हैं।',
          ur: 'مختصر بنیادی کلمہ صحیح بخاری (3293) اور مسلم (2691، 597) میں ثابت ہے، اور اضافی الفاظ دیگر روایات (ترمذی 3428) میں وارد ہیں۔',
          ar: 'الصيغة الأساسية ثابتة في البخاري (3293) ومسلم (2691، 597)، وبعض الزيادات وردت في روايات أخرى كدعاء السوق (الترمذي 3428).',
        },
      },
    ],
    references: [
      'Sahih al-Bukhari 3293',
      'Sahih Muslim 597 & 2691',
      `Traditional Arabic compilation text: ${TRADITIONAL_COMPILATION_SOURCE}`,
      `Darul Ifta Deoband (EN): ${DEOBAND_EXPLANATION_EN}`,
    ],
    sourceUrl: DEOBAND_EXPLANATION_EN,
    verifiedAudio: [KALIMA_AUDIO_SOURCES[4]],
    searchKeywords: ['kalima 4', 'fourth kalima', 'tawhid', 'tawheed', 'la ilaha', 'চতুর্থ কালিমা', 'তাওহীদ', 'توحيد'],
  },

  kalima_5_istighfar: {
    id: 'kalima_5_istighfar',
    title: {
      en: '5. Fifth Kalima — Istighfar (Seeking Forgiveness)',
      bn: '৫. পঞ্চম কালিমা — ইস্তিগফার',
      hi: '5. पाँचवाँ कलिमा — इस्तिग़फ़ार',
      ur: '5. پانچواں کلمہ — استغفار',
      ar: '5. الكلمة الخامسة — الاستغفار',
    },
    subtitle: {
      en: 'Traditional compiled supplication for repentance; Sayyid al-Istighfar is the primary authentic Sunnah text',
      bn: 'প্রচলিত শিক্ষামূলক তওবার দুআ; সহীহ হাদীসে সাইয়্যিদুল ইস্তিগফার সর্বোচ্চ মর্যাদাপূর্ণ',
      hi: 'पारंपरिक तौबा दुआ; सहीह हदीस में सय्यिदुल इस्तिग़फ़ार मुख्य है',
      ur: 'روایتی توبہ کی دعا؛ صحیح حدیث میں سید الاستغفار افضل ہے',
      ar: 'صيغة تقليدية للاستغفار؛ وسيد الاستغفار هو الثابت الأصح في السنة',
    },
    grading: 'traditional_compilation',
    gradingNote: COMPILATION_DISCLAIMER_NOTE,
    arabicText:
      'أَسْتَغْفِرُ اللَّهَ رَبِّي مِنْ كُلِّ ذَنْبٍ أَذْنَبْتُهُ عَمَدًا أَوْ خَطَأً سِرًّا أَوْ عَلَانِيَةً وَأَتُوبُ إِلَيْهِ مِنَ الذَّنْبِ الَّذِي أَعْلَمُ وَمِنَ الذَّنْبِ الَّذِي لَا أَعْلَمُ إِنَّكَ أَنْتَ عَلَّامُ الْغُيُوبِ وَسَتَّارُ الْعُيُوبِ وَغَفَّارُ الذُّنُوبِ وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ الْعَلِيِّ الْعَظِيمِ',
    transliteration: {
      en: 'Astaghfirullaha Rabbi min kulli dhanbin adhnabtuhu ‘amadan aw khata’an, sirran aw ‘alaniyatan, wa atubu ilayhi minadh-dhanbilladhi a‘lamu wa minadh-dhanbilladhi la a‘lamu. Innaka Anta ‘Allamul-ghuyubi wa Sattarul-‘uyubi wa Ghaffarudh-dhunubi, wa la hawla wa la quwwata illa billahil-‘Aliyyil-‘Azim.',
      bn: 'আস্তাগফিরুল্লাহা রাব্বী মিন কুল্লি যাম্বিন আযনাবতুহু আমাদান আও খাতাআন, সিররান আও আলানিয়াতান, ওয়া আতূবু ইলাইহি মিনায-যাম্বিল্লাযী আ‘লামু ওয়া মিনায-যাম্বিল্লাযী লা আ‘লামু। ইন্নাকা আনতা আল্লামুল গুয়ূবি ওয়া সাত্তারুল উয়ূবি ওয়া গাফফারুয যুনূব, ওয়া লা হাওলা ওয়া লা কুওয়াতা ইল্লা বিল্লাহিল আলিয়্যিল আযীম।',
      hi: 'अस्तग़फ़िरुल्लाहा रब्बी मिन कुल्लि ज़म्बिन अज़नबतुहु अमदन औ ख़तअन, सिर्रन औ अलानियतन, व अतूबु इलैहि मिनज़-ज़म्बिल्लज़ी अलमु व मिनज़-ज़म्बिल्लज़ी ला अलमु। इन्नका अन्त अल्लामुल-ग़ुयूबि व सत्तारुल-उयूबि व ग़फ़्फ़ारुज़-ज़ुनूब, व ला हौला व ला क़ुव्वता इल्ला बिल्लाहिल-अलिय्यिल-अज़ीम।',
      ur: 'أَسْتَغْفِرُ اللہَ رَبِّیْ مِنْ کُلِّ ذَنْبٍ أَذْنَبْتُہٗ عَمَدًا أَوْ خَطَأً، سِرًّا أَوْ عَلَانِیَۃً، وَأَتُوْبُ إِلَیْہِ مِنَ الذَّنْبِ الَّذِیْ أَعْلَمُ وَمِنَ الذَّنْبِ الَّذِیْ لَا أَعْلَمُ، إِنَّکَ أَنْتَ عَلَّامُ الْغُیُوْبِ وَسَتَّارُ الْعُیُوْبِ وَغَفَّارُ الذُّنُوْبِ، وَلَا حَوْلَ وَلَا قُوَّۃَ إِلَّا بِاللہِ الْعَلِیِّ الْعَظِیْمِ۔',
      ar: 'أَسْتَغْفِرُ اللَّهَ رَبِّي مِنْ كُلِّ ذَنْبٍ أَذْنَبْتُهُ عَمَدًا أَوْ خَطَأً سِرًّا أَوْ عَلَانِيَةً وَأَتُوبُ إِلَيْهِ مِنَ الذَّنْبِ الَّذِي أَعْلَمُ وَمِنَ الذَّنْبِ الَّذِي لَا أَعْلَمُ إِنَّكَ أَنْتَ عَلَّامُ الْغُيُوبِ وَسَتَّارُ الْعُيُوبِ وَغَفَّارُ الذُّنُوبِ وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ الْعَلِيِّ الْعَظِيمِ',
    },
    translation: {
      en: 'I seek forgiveness from Allah, my Lord, from every sin I committed knowingly or mistakenly, secretly or openly. I turn in repentance to Him from the sin I know and the sin I do not know. Surely You are the Knower of all unseen matters, the Concealer of faults, and the Forgiver of sins. There is no power and no strength except through Allah, the Most High, the Supreme.',
      bn: 'আমি আমার প্রতিপালক আল্লাহর কাছে ক্ষমা প্রার্থনা করছি প্রতিটি গুনাহের জন্য যা আমি জেনে বা না জেনে, গোপনে বা প্রকাশ্যে করেছি। আমি তাঁর কাছে তওবা করছি জানা ও অজানা সকল গুনাহ থেকে। নিশ্চয়ই আপনি অদৃশ্য বিষয়ের মহাজ্ঞানী, দোষত্রুটি গোপনকারী এবং গুনাহ ক্ষমাকারী। একমাত্র সুউচ্চ ও মহান আল্লাহর তাওফিক ছাড়া কোনো ক্ষমতা নেই।',
      hi: 'मैं अपने रब अल्लाह से हर उस गुनाह की माफ़ी माँगता हूँ जो मैंने जानबूझकर या ग़लती से, छुपकर या ज़ाहिर होकर किया। मैं जाने और अनजाने हर गुनाह से तौबा करता हूँ। बेशक तू गै़ब जानने वाला, ऐब छुपाने वाला और गुनाह माफ़ करने वाला है।',
      ur: 'میں اپنے رب اللہ سے ہر اس گناہ کی معافی مانگتا ہوں جو میں نے جان بوجھ کر یا بھول کر، چھپ کر یا کھلم کھلا کیا۔ میں معلوم اور نامعلوم ہر گناہ سے توبہ کرتا ہوں۔ بے شک تو غیبوں کا جاننے والا، عیبوں کا چھپانے والا اور گناہوں کا بخشنے والا ہے۔',
      ar: 'أستغفر الله ربي من كل ذنب أذنبته عمداً أو خطأً سراً أو علانية، وأتوب إليه من الذنب الذي أعلم والذي لا أعلم، إنك أنت علام الغيوب وستار العيوب وغفار الذنوب، ولا حول ولا قوة إلا بالله العلي العظيم.',
    },
    sections: [
      {
        title: { en: 'Educational Status & Recommended Alternative', bn: 'মানদণ্ড ও সহীহ হাদীসের উত্তম বিকল্প', hi: 'शैक्षिक स्थिति व सहीह विकल्प', ur: 'تعلیمی حیثیت اور صحیح حدیث کا متبادل', ar: 'الحكم التعليمي والبديل الثابت' },
        body: {
          en: 'The wording of the Fifth Kalima is a wholesome, permissible repentance supplication compiled by teachers, though this exact complete paragraph is not narrated verbatim as one hadith. For the primary Prophetic master-prayer of forgiveness, see Sayyid al-Istighfar (Sahih al-Bukhari 6306) linked below.',
          bn: 'পঞ্চম কালিমার এই পূর্ণ পাঠটি হুবহু একটি একক হাদীসে বর্ণিত নয়, তবে এর অর্থ অত্যন্ত উত্তম ও বৈধ তওবার দুআ। রাসূল (সা.)-এর শেখানো শ্রেষ্ঠ ইস্তিগফার হলো নিচে সংযুক্ত "সাইয়্যিদুল ইস্তিগফার" (সহীহ বুখারী ৬৩০৬)।',
          hi: 'यह पूरा पाठ एक ही हदीस में हूबहू वर्णित नहीं है, लेकिन अर्थ की दृष्टि से उत्तम तौबा दुआ है। नबी (स.) का सबसे श्रेष्ठ इस्तिग़फ़ार (सय्यिदुल इस्तिग़फ़ार, बुख़ारी 6306) नीचे जुड़ा है।',
          ur: 'یہ مکمل عبارت بعینہ کسی ایک حدیث میں وارد نہیں البتہ معنی کے اعتبار سے پاکیزہ دعا ہے۔ نبی ﷺ کا سکھایا ہوا افضل استغفار یعنی سید الاستغفار (بخاری 6306) نیچے منسلک ہے۔',
          ar: 'هذه الصيغة الكاملة من الأدعية التعليمية الحسنة وليست حديثاً واحداً بنصّه، والبديل النبوي الأصح هو سيد الاستغفار (البخاري 6306) المرفق أدناه.',
        },
      },
    ],
    references: [
      `Traditional Arabic compilation text: ${TRADITIONAL_COMPILATION_SOURCE}`,
      `Darul Ifta Deoband (EN): ${DEOBAND_EXPLANATION_EN}`,
      'Compare with Sayyid al-Istighfar: Sahih al-Bukhari 6306',
    ],
    sourceUrl: DEOBAND_EXPLANATION_EN,
    relatedDuaIds: ['dua_sayyidul_istighfar', 'dua_repentance_short'],
    verifiedAudio: [KALIMA_AUDIO_SOURCES[5]],
    searchKeywords: ['kalima 5', 'fifth kalima', 'istighfar', 'astaghfirullah', 'পঞ্চম কালিমা', 'ইস্তিগফার', 'استغفار'],
  },

  kalima_6_radd_kufr: {
    id: 'kalima_6_radd_kufr',
    title: {
      en: '6. Sixth Kalima — Radd al-Kufr (Rejection of Disbelief)',
      bn: '৬. ষষ্ঠ কালিমা — রদ্দে কুফর',
      hi: '6. छठा कलिमा — रद्द-ए-कुफ़्र',
      ur: '6. چھٹا کلمہ — ردِّ کفر',
      ar: '6. الكلمة السادسة — ردّ الكفر',
    },
    subtitle: {
      en: 'Traditional compiled supplication rejecting shirk, kufr, lying, backbiting & major sins',
      bn: 'শিরক, কুফর, মিথ্যা, গীবত ও পাপাচার থেকে আশ্রয় চাওয়ার প্রচলিত শিক্ষামূলক সংকলন',
      hi: 'शिर्क, कुफ़्र, झूठ, ग़ीबत व गुनाहों से पनाह की पारंपरिक दुआ',
      ur: 'شرک، کفر، جھوٹ، غیبت اور گناہوں سے براءت کا روایتی تعلیمی کلمہ',
      ar: 'صيغة تقليدية للاستعاذة من الشرك والكفر والمعاصي',
    },
    grading: 'traditional_compilation',
    gradingNote: COMPILATION_DISCLAIMER_NOTE,
    arabicText:
      'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ أَنْ أُشْرِكَ بِكَ شَيْئًا وَأَنَا أَعْلَمُ بِهِ وَأَسْتَغْفِرُكَ لِمَا لَا أَعْلَمُ بِهِ تُبْتُ عَنْهُ وَتَبَرَّأْتُ مِنَ الْكُفْرِ وَالشِّرْكِ وَالْكِذْبِ وَالْغِيبَةِ وَالْبِدْعَةِ وَالنَّمِيمَةِ وَالْفَوَاحِشِ وَالْبُهْتَانِ وَالْمَعَاصِي كُلِّهَا وَأَسْلَمْتُ وَأَقُولُ لَا إِلَهَ إِلَّا اللَّهُ مُحَمَّدٌ رَسُولُ اللَّهِ',
    transliteration: {
      en: 'Allahumma inni a‘udhu bika min an ushrika bika shay’an wa ana a‘lamu bihi, wa astaghfiruka lima la a‘lamu bihi. Tubtu ‘anhu wa tabarra’tu minal-kufri wash-shirki wal-kidhbi wal-ghibati wal-bid‘ati wan-namimati wal-fawahishi wal-buhtani wal-ma‘asi kulliha, wa aslamtu wa aqulu: La ilaha illallahu Muhammadur-Rasulullah.',
      bn: 'আল্লাহুম্মা ইন্নী আঊযু বিকা মিন আন উশরিকা বিকা শাইয়ান ওয়া আনা আ‘লামু বিহী, ওয়া আস্তাগফিরুকা লিমা লা আ‘লামু বিহী। তুবতু আনহু ওয়া তাবাররা’তু মিনাল কুফরি ওয়াশ-শিরকি ওয়াল-কিযবি ওয়াল-গীবাতি ওয়াল-বিদআতি ওয়ান-নামীমাতি ওয়াল-ফাওয়াহিশি ওয়াল-বুহতানি ওয়াল-মা‘আসী কুল্লিহা, ওয়া আসলামতু ওয়া আকূলু: লা ইলাহা ইল্লাল্লাহু মুহাম্মাদুর রাসূলুল্লাহ।',
      hi: 'अल्लाहुम्मा इन्नी अऊज़ु बिका मिन अन उश्रिका बिका शैअन व अना अलमु बिही, व अस्तग़फ़िरुका लिमा ला अलमु बिही। तुब्तु अन्हु व तबर्रअतु मिनल-कुफ़्रि वश-शिर्कि वल-किज़्बि वल-ग़ीबति वल-बिदअति वन-नमीमति वल-फ़वाहिशि वल-बुहतानि वल-मआसी कुल्लिहा, व अस्लमतु व अक़ूलु: ला इलाहा इल्लल्लाहु मुहम्मदुर-रसूलुल्लाह।',
      ur: 'اَللّٰھُمَّ إِنِّیْ أَعُوْذُ بِکَ مِنْ أَنْ أُشْرِکَ بِکَ شَیْئًا وَّأَنَا أَعْلَمُ بِہٖ، وَأَسْتَغْفِرُکَ لِمَا لَا أَعْلَمُ بِہٖ، تُبْتُ عَنْہُ وَتَبَرَّأْتُ مِنَ الْکُفْرِ وَالشِّرْکِ وَالْکِذْبِ وَالْغِیْبَۃِ وَالْبِدْعَۃِ وَالنَّمِیْمَۃِ وَالْفَوَاحِشِ وَالْبُھْتَانِ وَالْمَعَاصِیْ کُلِّھَا، وَأَسْلَمْتُ وَأَقُوْلُ لَا إِلٰہَ إِلَّا اللہُ مُحَمَّدٌ رَّسُوْلُ اللہِ۔',
      ar: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ أَنْ أُشْرِكَ بِكَ شَيْئًا وَأَنَا أَعْلَمُ بِهِ وَأَسْتَغْفِرُكَ لِمَا لَا أَعْلَمُ بِهِ تُبْتُ عَنْهُ وَتَبَرَّأْتُ مِنَ الْكُفْرِ وَالشِّرْكِ وَالْكِذْبِ وَالْغِيبَةِ وَالْبِدْعَةِ وَالنَّمِيمَةِ وَالْفَوَاحِشِ وَالْبُهْتَانِ وَالْمَعَاصِي كُلِّهَا وَأَسْلَمْتُ وَأَقُولُ لَا إِلَهَ إِلَّا اللَّهُ مُحَمَّدٌ رَسُولُ اللَّهِ',
    },
    translation: {
      en: 'O Allah, I seek refuge in You from associating anything with You knowingly, and I ask Your forgiveness for what I do not know. I repent from it and disavow disbelief, polytheism, lying, backbiting, religious innovation, tale-carrying, indecency, slander, and all sins. I submit to Islam and declare: There is no deity worthy of worship except Allah, and Muhammad is the Messenger of Allah.',
      bn: 'হে আল্লাহ! জেনে-বুঝে আপনার সাথে কোনো কিছুকে শরীক করা থেকে আপনার আশ্রয় চাই এবং অজানা শিরকের জন্য আপনার ক্ষমা চাই। আমি তা থেকে তওবা করছি এবং কুফর, শিরক, মিথ্যা, গীবত, বিদআত, চোগলখুরি, অশ্লীলতা, অপবাদ ও সকল পাপাচার থেকে নিজেকে মুক্ত ঘোষণা করছি। আমি ইসলাম গ্রহণ করছি এবং বলছি: আল্লাহ ছাড়া কোনো সত্য উপাস্য নেই, মুহাম্মদ (সা.) আল্লাহর রাসূল।',
      hi: 'ऐ अल्लाह! मैं तेरी पनाह माँगता हूँ कि जानबूझकर किसी चीज़ को तेरा शरीक बनाऊँ और अनजाने शिर्क की माफ़ी माँगता हूँ। मैंने उससे तौबा की और कुफ़्र, शिर्क, झूठ, ग़ीबत, बिदअत, चुग़ली, बेहयाई, तोहमत और सभी गुनाहों से बेज़ार हुआ। मैं इस्लाम लाया और कहता हूँ: अल्लाह के सिवा कोई माबूद नहीं, मुहम्मद (स.) अल्लाह के रसूल हैं।',
      ur: 'اے اللہ! میں تیری پناہ مانگتا ہوں کہ جان بوجھ کر کسی کو تیرا شریک بناؤں اور نادانستہ شرک کی بخشش مانگتا ہوں۔ میں نے اس سے توبہ کی اور کفر، شرک، جھوٹ، غیبت، بدعت، چغلی، بے حیائی، بہتان اور تمام گناہوں سے بیزار ہوا۔ میں اسلام لایا اور کہتا ہوں: اللہ کے سوا کوئی معبود نہیں، محمد ﷺ اللہ کے رسول ہیں۔',
      ar: 'اللهم إني أعوذ بك من أن أشرك بك شيئاً وأنا أعلم، وأستغفرك لما لا أعلم، تبت عنه وتبرأت من الكفر والشرك والكذب والغيبة والبدعة والنميمة والفواحش والبهتان والمعاصي كلها، وأسلمت وأقول: لا إله إلا الله محمد رسول الله.',
    },
    sections: [
      {
        title: { en: 'Authentic Opening Refuge vs Compiled Extension', bn: 'সহীহ প্রারম্ভিক অংশ ও সংকলিত বিস্তার', hi: 'सहीह शुरुआत व संकलित विस्तार', ur: 'ثابت آغاز اور مرتب توسیع', ar: 'الجزء النبوي الثابت والتكملة التعليمية' },
        body: {
          en: 'The opening sentence ("Allahumma inni a‘udhu bika min an ushrika bika wa ana a‘lamu, wa astaghfiruka lima la a‘lamu") is authenticated in Al-Adab al-Mufrad (716, graded Sahih by Al-Albani). The extended list of sins disavowed afterward is a traditional educational compilation written for learners.',
          bn: 'শুরুর বাক্যটি ("আল্লাহুম্মা ইন্নী আঊযু বিকা মিন আন উশরিকা...") আল-আদাবুল মুফরাদ (৭১৬)-এ সহীহ হিসেবে প্রমাণিত। পরবর্তী অংশটি শিক্ষার্থীদের জন্য একটি প্রচলিত শিক্ষামূলক সংকলন।',
          hi: 'प्रारंभिक वाक्य अल-अदबुल मुफ़रद (716) में सहीह है; शेष भाग शिक्षा के लिए पारंपरिक रूप से संकलित है।',
          ur: 'ابتدائی جملہ الادب المفرد (716) میں صحیح ثابت ہے؛ بقیہ فہرست تعلیم کے لیے روایتی طور پر مرتب کی گئی ہے۔',
          ar: 'الجملة الافتتاحية ثابتة في الأدب المفرد (716)، وبقية العبارات تجميع تعليمي تقليدي.',
        },
      },
    ],
    references: [
      'Al-Adab al-Mufrad 716 (opening refuge)',
      `Traditional Arabic compilation text: ${TRADITIONAL_COMPILATION_SOURCE}`,
      `Darul Ifta Deoband (UR): ${DEOBAND_EXPLANATION_UR}`,
    ],
    sourceUrl: DEOBAND_EXPLANATION_EN,
    verifiedAudio: [KALIMA_AUDIO_SOURCES[6]],
    searchKeywords: ['kalima 6', 'sixth kalima', 'radd al kufr', 'radde kufr', 'shirk', 'ষষ্ঠ কালিমা', 'রদ্দে কুফর', 'رد الكفر'],
  },
};
