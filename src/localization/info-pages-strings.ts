import { SupportedLanguage } from '../types';

export interface InfoSourceItem {
  name: string;
  url: string;
  note: string;
}

export interface InfoFaqItem {
  question: string;
  answer: string;
}

export interface InfoPagesCopy {
  versionLabel: string;
  legalPendingNote: string;
  privacy: {
    localHeading: string;
    localBody: string;
    networkHeading: string;
    networkItems: string[];
  };
  terms: {
    paragraphs: string[];
  };
  contentPolicy: {
    intro: string;
    items: string[];
  };
  sources: {
    items: InfoSourceItem[];
  };
  accessibility: {
    intro: string;
    items: string[];
  };
  about: {
    schemaLabel: string;
  };
  faq: {
    items: InfoFaqItem[];
  };
  whatsNew: {
    items: string[];
  };
}

export const INFO_PAGES_COPY: Record<SupportedLanguage, InfoPagesCopy> = {
  en: {
    versionLabel: 'Version',
    legalPendingNote:
      'This legal text is a draft pending human and legal review. It does not constitute legal certification.',
    privacy: {
      localHeading: 'Local Storage & IndexedDB',
      localBody:
        'Preferences, bookmarks, reading history, Tasbih sessions, cached prayer timetables, and offline Quran/Hadith packs are stored locally in your browser using localStorage and IndexedDB. No account or sign-in is required.',
      networkHeading: 'External Network Requests',
      networkItems: [
        'AlAdhan API (api.aladhan.com): Called only when Online Prayer Calculation is enabled in Settings; receives date, latitude/longitude, and calculation method. Disable it for local-only astronomical calculation.',
        'QuranEnc API (quranenc.com): Called when you open or download a Surah translation. Audio streams from d.quranenc.com only when you press Listen on supported editions (English Rowwad, French Rashid Maash).',
        'EveryAyah & MP3Quran Audio (everyayah.com, mp3quran.net): Called only when you play Arabic Quran recitation or live word/letter recitation timing synchronization.',
        'HadeethEnc API (hadeethenc.com): Called when browsing the Encyclopedia tab inside Hadith.',
        'jsDelivr CDN (cdn.jsdelivr.net): Called when opening or caching Sahih al-Bukhari books.',
        'Device Voice (SpeechSynthesis): Optional browser speech synthesis used strictly for translation Read Aloud when requested; processed locally by your device.',
        'Issue Reporting (/api/reports): Sent only when you press Submit Report. Never attaches exact GPS coordinates, bookmarks, or browser secrets.',
      ],
    },
    terms: {
      paragraphs: [
        'Prayer Clock – Salah Companion is provided free of charge, ad-free, without subscriptions or mandatory accounts.',
        'Prayer times, Hijri dates, Qibla bearings, and translations are offered as helpful companions. Please verify critical religious rulings, local moon sightings, and mosque congregation schedules with qualified local scholars and community authorities.',
      ],
    },
    contentPolicy: {
      intro:
        'Quranic Arabic text and Hadith translations are retrieved verbatim from identifiable external providers without AI rewriting or fabrication.',
      items: [
        'Original Arabic text is preserved as returned by the source provider.',
        'Items flagged with verified integrity concerns are quarantined pending review, or display authoritative Arabic grading disclosures (such as records 65065 and 10877).',
        'Recorded translation audio is enabled strictly for editions returning live verified audio; device speech synthesis is clearly labeled when used.',
        'Users can flag suspected errors via the in-app Report Issue option on any item.',
      ],
    },
    sources: {
      items: [
        {
          name: 'QuranEnc.com',
          url: 'https://quranenc.com',
          note: 'Quran Arabic & authorized translations (Rowwad, Saheeh International, Al-Omari, Junagarhi, Dr. Zakaria) and English Rowwad audio. Used under written project confirmation from IslamHouse (2026-12-28).',
        },
        {
          name: 'MP3Quran.net',
          url: 'https://www.mp3quran.net',
          note: 'On-demand continuous Quran recitation audio and verified millisecond ayah/word/letter synchronization timings (v4 API).',
        },
        {
          name: 'EveryAyah.com',
          url: 'https://everyayah.com',
          note: 'On-demand per-Ayah Arabic Quran recitation streaming (no audio files bundled in repository).',
        },
        {
          name: 'HadeethEnc.com',
          url: 'https://hadeethenc.com',
          note: 'Encyclopedia of Translated Prophetic Hadiths across Arabic, English, Bengali, Hindi, and Urdu. Used under written project confirmation from IslamHouse (2026-12-28); records 65065 and 10877 follow authoritative Arabic grading.',
        },
        {
          name: 'fawazahmed0/hadith-api',
          url: 'https://github.com/fawazahmed0/hadith-api',
          note: 'Sahih al-Bukhari JSON editions cached via jsDelivr CDN.',
        },
        {
          name: 'Sunnah.com',
          url: 'https://sunnah.com',
          note: 'Reference verification links for major classical collections.',
        },
        {
          name: 'AlAdhan.com',
          url: 'https://aladhan.com',
          note: 'Optional online prayer timetable API.',
        },
        {
          name: 'IslamHouse.com',
          url: 'https://islamhouse.com',
          note: 'Written confirmation received on 2026-12-28 for free, attributed, offline-capable in-app use (no raw datasets committed to public GitHub). Amiri font (SIL OFL) is loaded via Google Fonts.',
        },
      ],
    },
    accessibility: {
      intro:
        'Prayer Clock aims to meet WCAG AA contrast, clear focus indicators, keyboard navigation, generous touch targets, logical RTL mirroring for Arabic and Urdu, and customizable reading ergonomics.',
      items: [
        'Theme options: Light, Dark, and System.',
        'Text scaling: Normal, Large, and Extra Large.',
        'Easy Reading Mode, High Contrast, Reduced Motion, and Localized Numerals.',
        'Live ticking clocks and countdowns silence screen-reader chatter to prevent interruptions.',
      ],
    },
    about: {
      schemaLabel: 'Schema',
    },
    faq: {
      items: [
        {
          question: 'Why does the Hijri date differ from my local mosque?',
          answer:
            'Calculated Hijri dates can differ by 1–2 days from local moon sightings. Adjust the Moon Sighting Offset (-2 to +2 days) inside Calendar or Settings.',
        },
        {
          question: 'Why do prayer times work without internet?',
          answer:
            'Prayer Clock includes an offline astronomical calculation engine and caches monthly timetables locally in your browser.',
        },
        {
          question: 'Why is audio only available for some Quran translations?',
          answer:
            'Verified recorded translation audio is currently published only for select editions (such as English Rowwad and French Rashid Maash). You can always listen to Arabic recitation independently or use optional Device Read Aloud.',
        },
      ],
    },
    whatsNew: {
      items: [
        'Added Al-Quran Reader (114 Surahs, 30 Juz, verified QuranEnc translations, compare mode, footnotes, and offline saving).',
        'Added continuous Surah recitation with live letter/word/ayah synchronization and independent Arabic/translation audio controls.',
        'Expanded Dua Library (44 entries across 17 categories) and Daily Islamic Education (15 lessons).',
        'Applied IslamHouse (2026-12-28) grading and footnote corrections for records 65065, 10877, and Bengali Zakaria 55:41–42.',
        'Improved Home Continue Reading display with human-readable edition names and compact daily cards.',
        'Added full 5-language Info pages, Downloads & Storage manager, accessibility controls, and safe email reporting fallback.',
      ],
    },
  },
  bn: {
    versionLabel: 'সংস্করণ',
    legalPendingNote:
      'এই আইনি অনুবাদটি খসড়া এবং মানবিক ও আইনি পর্যালোচনার অপেক্ষায় রয়েছে। এটি কোনো আইনি সনদ নয়।',
    privacy: {
      localHeading: 'লোকাল স্টোরেজ ও IndexedDB',
      localBody:
        'পছন্দসমূহ, বুকমার্ক, পড়ার ইতিহাস, তাসবিহ সেশন, সংরক্ষিত নামাজের সময়সূচি এবং অফলাইন কুরআন/হাদিস প্যাক আপনার ব্রাউজারেই (localStorage ও IndexedDB) সংরক্ষিত থাকে। কোনো অ্যাকাউন্ট বা লগইনের প্রয়োজন নেই।',
      networkHeading: 'বাহ্যিক নেটওয়ার্ক অনুরোধ',
      networkItems: [
        'AlAdhan API (api.aladhan.com): শুধু সেটিংসে অনলাইন নামাজের হিসাব চালু থাকলে ব্যবহৃত হয়; তারিখ, অক্ষাংশ/দ্রাঘিমাংশ ও হিসাব পদ্ধতি পাঠানো হয়। লোকাল জ্যোতির্বৈজ্ঞানিক হিসাব ব্যবহারের জন্য এটি বন্ধ করা যাবে।',
        'QuranEnc API (quranenc.com): কোনো সূরার অনুবাদ খুললে বা ডাউনলোড করলে ব্যবহৃত হয়। d.quranenc.com থেকে অডিও শুধু সমর্থিত সংস্করণে (ইংরেজি রাওয়াদ, ফরাসি রাশিদ মাআশ) প্লে চাপলে চালু হয়।',
        'EveryAyah ও MP3Quran অডিও (everyayah.com, mp3quran.net): শুধু আরবি তিলাওয়াত বা লাইভ আয়াত/শব্দ/হরফ সিঙ্ক চালু করলে ব্যবহৃত হয়।',
        'HadeethEnc API (hadeethenc.com): হাদিস পাতার বিশ্বকোষ ট্যাব ব্রাউজ করলে ব্যবহৃত হয়।',
        'jsDelivr CDN (cdn.jsdelivr.net): সহীহ আল-বুখারীর অধ্যায় খোলা বা ক্যাশ করার সময় ব্যবহৃত হয়।',
        'ডিভাইস ভয়েস (SpeechSynthesis): আপনি চাইলে শুধু অনুবাদ পড়ে শোনানোর জন্য ব্যবহৃত হয়; এটি আপনার ডিভাইসেই প্রক্রিয়াকৃত হয়।',
        'সমস্যা রিপোর্ট (/api/reports): শুধু রিপোর্ট পাঠান বোতামে চাপলে পাঠানো হয়। কখনোই সঠিক GPS অবস্থান, বুকমার্ক বা গোপন তথ্য সংযুক্ত করা হয় না।',
      ],
    },
    terms: {
      paragraphs: [
        'Prayer Clock – Salah Companion সম্পূর্ণ বিনামূল্যে, বিজ্ঞাপনমুক্ত এবং কোনো সাবস্ক্রিপশন বা বাধ্যতামূলক অ্যাকাউন্ট ছাড়াই সরবরাহ করা হয়।',
        'নামাজের সময়, হিজরি তারিখ, কিবলার দিক এবং অনুবাদসমূহ সহায়ক মাধ্যম হিসেবে দেওয়া হয়েছে। গুরুত্বপূর্ণ শরয়ি মাসআলা, স্থানীয় চাঁদ দেখা এবং মসজিদের জামাতের সময় স্থানীয় আলেম ও মসজিদ কর্তৃপক্ষের সাথে যাচাই করুন।',
      ],
    },
    contentPolicy: {
      intro:
        'কুরআনের আরবি পাঠ ও হাদিসের অনুবাদসমূহ কোনো এআই পুনর্লিখন বা বানানো তথ্য ছাড়াই নির্ভরযোগ্য বাহ্যিক উৎস থেকে সরাসরি প্রদর্শিত হয়।',
      items: [
        'মূল আরবি পাঠ উৎস প্রদানকারীর দেওয়া রূপেই সংরক্ষিত থাকে।',
        'যাচাইকৃত তথ্যগত ত্রুটি পাওয়া গেলে তা পর্যালোচনার জন্য পৃথক করা হয় অথবা প্রামাণিক আরবি মানদণ্ড (যেমন রেকর্ড ৬৫০৬৫ ও ১০৮৭৭) স্পষ্টভাবে জানানো হয়।',
        'রেকর্ডকৃত অনুবাদ অডিও কেবল লাইভ যাচাইকৃত সংস্করণের জন্য চালু থাকে; ডিভাইসের কৃত্রিম কণ্ঠ ব্যবহৃত হলে তা স্পষ্টভাবে চিহ্নিত করা হয়।',
        'যেকোনো বিষয়ে ভুল মনে হলে অ্যাপের রিপোর্ট অপশনের মাধ্যমে তা জানাতে পারেন।',
      ],
    },
    sources: {
      items: [
        {
          name: 'QuranEnc.com',
          url: 'https://quranenc.com',
          note: 'কুরআনের আরবি পাঠ, অনুমোদিত অনুবাদ (রাওয়াদ, সহীহ ইন্টারন্যাশনাল, আল-ওমারী, জুনাগড়ী, ড. জাকারিয়া) ও ইংরেজি রাওয়াদ অডিও। IslamHouse-এর লিখিত অনুমোদন (২০২৬-১২-২৮) অনুযায়ী ব্যবহৃত।',
        },
        {
          name: 'MP3Quran.net',
          url: 'https://www.mp3quran.net',
          note: 'প্রয়োজন অনুযায়ী ধারাবাহিক কুরআন তিলাওয়াত অডিও এবং আয়াত/শব্দ/হরফ মিলিসেকেন্ড সিঙ্ক টাইমিং (v4 API)।',
        },
        {
          name: 'EveryAyah.com',
          url: 'https://everyayah.com',
          note: 'আয়াত-ভিত্তিক আরবি তিলাওয়াত স্ট্রিমিং (রিপোজিটরিতে কোনো অডিও ফাইল সংযুক্ত নয়)।',
        },
        {
          name: 'HadeethEnc.com',
          url: 'https://hadeethenc.com',
          note: 'আরবি, ইংরেজি, বাংলা, হিন্দি ও উর্দু ভাষায় অনূদিত হাদিস বিশ্বকোষ। IslamHouse-এর লিখিত অনুমোদন (২০২৬-১২-২৮) অনুযায়ী ব্যবহৃত; রেকর্ড ৬৫০৬৫ ও ১০৮৭৭-এ আরবি মানদণ্ড অনুসরণ করা হয়েছে।',
        },
        {
          name: 'fawazahmed0/hadith-api',
          url: 'https://github.com/fawazahmed0/hadith-api',
          note: 'jsDelivr CDN-এর মাধ্যমে সহীহ আল-বুখারী JSON সংস্করণ সংরক্ষণ।',
        },
        {
          name: 'Sunnah.com',
          url: 'https://sunnah.com',
          note: 'প্রধান হাদিস গ্রন্থসমূহের রেফারেন্স যাচাইয়ের লিঙ্ক।',
        },
        {
          name: 'AlAdhan.com',
          url: 'https://aladhan.com',
          note: 'ঐচ্ছিক অনলাইন নামাজের সময়সূচি API।',
        },
        {
          name: 'IslamHouse.com',
          url: 'https://islamhouse.com',
          note: '২০২৬-১২-২৮ তারিখে বিনামূল্যে, সূত্র-উল্লেখসহ ও অফলাইন-সক্ষম অ্যাপ ব্যবহারের লিখিত অনুমোদন প্রাপ্ত (পাবলিক GitHub-এ কোনো কাঁচা ডেটাসেট রাখা হয়নি)। Amiri ফন্ট (SIL OFL) Google Fonts থেকে লোড হয়।',
        },
      ],
    },
    accessibility: {
      intro:
        'Prayer Clock WCAG AA কনট্রাস্ট, স্পষ্ট ফোকাস সূচক, কীবোর্ড নেভিগেশন, সহজ টাচ টার্গেট, আরবি ও উর্দুর জন্য RTL মিররিং এবং আরামদায়ক পড়ার সুবিধা নিশ্চিত করতে কাজ করে।',
      items: [
        'থিম অপশন: লাইট, ডার্ক ও সিস্টেম।',
        'লেখার আকার: সাধারণ, বড় ও অতি বড়।',
        'সহজ পঠন মোড, হাই কনট্রাস্ট, কম অ্যানিমেশন ও স্থানীয় সংখ্যা।',
        'স্ক্রিন রিডারে বিরক্তি এড়াতে লাইভ ঘড়ি ও কাউন্টডাউন নীরব রাখা হয়েছে।',
      ],
    },
    about: {
      schemaLabel: 'স্কিমা',
    },
    faq: {
      items: [
        {
          question: 'আমার স্থানীয় মসজিদের সাথে হিজরি তারিখের পার্থক্য কেন হয়?',
          answer:
            'হিসাবকৃত হিজরি তারিখ স্থানীয় চাঁদ দেখার সাথে ১–২ দিন পার্থক্য হতে পারে। ক্যালেন্ডার বা সেটিংস থেকে চাঁদ দেখার সমন্বয় (-২ থেকে +২ দিন) পরিবর্তন করুন।',
        },
        {
          question: 'ইন্টারনেট ছাড়াও নামাজের সময় কীভাবে কাজ করে?',
          answer:
            'Prayer Clock-এ একটি অফলাইন জ্যোতির্বৈজ্ঞানিক হিসাব ইঞ্জিন রয়েছে এবং মাসিক সময়সূচি ব্রাউজারে সংরক্ষণ করে রাখে।',
        },
        {
          question: 'শুধু কিছু কুরআন অনুবাদের জন্যই অডিও কেন আছে?',
          answer:
            'যাচাইকৃত রেকর্ডকৃত অনুবাদ অডিও বর্তমানে শুধু নির্দিষ্ট কিছু সংস্করণের জন্য প্রকাশিত (যেমন ইংরেজি রাওয়াদ ও ফরাসি রাশিদ মাআশ)। আপনি যেকোনো সময় আলাদাভাবে আরবি তিলাওয়াত শুনতে অথবা ঐচ্ছিক ডিভাইস ভয়েস ব্যবহার করতে পারেন।',
        },
      ],
    },
    whatsNew: {
      items: [
        'আল-কুরআন রিডার যুক্ত হয়েছে (১১৪ সূরা, ৩০ পারা, যাচাইকৃত QuranEnc অনুবাদ, তুলনা মোড, পাদটীকা ও অফলাইন সংরক্ষণ)।',
        'লাইভ হরফ/শব্দ/আয়াত সিঙ্কসহ ধারাবাহিক সূরা তিলাওয়াত এবং স্বাধীন আরবি/অনুবাদ অডিও নিয়ন্ত্রণ।',
        'দুআ লাইব্রেরি (১৭ ক্যাটাগরিতে ৪৪টি দুআ) ও দৈনিক ইসলামিক শিক্ষা (১৫টি পাঠ) সমৃদ্ধ করা হয়েছে।',
        'IslamHouse (২০২৬-১২-২৮) অনুযায়ী রেকর্ড ৬৫০৬৫, ১০৮৭৭ এবং বাংলা জাকারিয়া ৫৫:৪১–৪২ সংশোধন প্রয়োগ।',
        'হোম পাতায় সহজবোধ্য সংস্করণ নামসহ সংক্ষিপ্ত পড়া চালিয়ে যাওয়ার কার্ড ও পরিচ্ছন্ন দৈনিক কার্ড।',
        '৫ ভাষায় তথ্য পাতা, ডাউনলোড ও স্টোরেজ ম্যানেজার, অ্যাক্সেসিবিলিটি সুবিধা ও নিরাপদ ইমেইল রিপোর্ট ফলব্যাক।',
      ],
    },
  },
  hi: {
    versionLabel: 'संस्करण',
    legalPendingNote:
      'यह कानूनी अनुवाद एक मसौदा है और मानवीय व कानूनी समीक्षा के अधीन है। यह कानूनी प्रमाणन नहीं है।',
    privacy: {
      localHeading: 'लोकल स्टोरेज और IndexedDB',
      localBody:
        'पसंद, बुकमार्क, पढ़ने का इतिहास, तस्बीह सत्र, सहेजी गई नमाज़ समय-सारणी और ऑफ़लाइन क़ुरआन/हदीस पैक आपके ब्राउज़र में (localStorage और IndexedDB) स्थानीय रूप से सहेजे जाते हैं। किसी खाते या लॉगिन की आवश्यकता नहीं है।',
      networkHeading: 'बाहरी नेटवर्क अनुरोध',
      networkItems: [
        'AlAdhan API (api.aladhan.com): केवल सेटिंग्स में ऑनलाइन नमाज़ गणना चालू होने पर कॉल किया जाता है; दिनांक, अक्षांश/देशांतर और गणना विधि भेजी जाती है। स्थानीय गणना के लिए इसे बंद किया जा सकता है।',
        'QuranEnc API (quranenc.com): सूरह अनुवाद खोलने या डाउनलोड करने पर उपयोग होता है। समर्थित संस्करणों (अंग्रेज़ी रव्वाद, फ़्रेंच राशिद मआश) पर सुनें दबाने पर ही d.quranenc.com से ऑडियो चलता है।',
        'EveryAyah और MP3Quran ऑडियो (everyayah.com, mp3quran.net): केवल अरबी तिलावत या लाइव शब्द/अक्षर सिंक चालू करने पर उपयोग होते हैं।',
        'HadeethEnc API (hadeethenc.com): हदीस के विश्वकोश टैब को ब्राउज़ करने पर कॉल किया जाता है।',
        'jsDelivr CDN (cdn.jsdelivr.net): सहीह अल-बुख़ारी पुस्तकें खोलने या कैश करने पर उपयोग होता है।',
        'डिवाइस वॉयस (SpeechSynthesis): अनुरोध करने पर केवल अनुवाद पढ़कर सुनाने के लिए उपयोग होता है; यह आपके डिवाइस पर स्थानीय रूप से चलता है।',
        'समस्या रिपोर्ट (/api/reports): केवल रिपोर्ट सबमिट करने पर भेजा जाता है। सटीक GPS निर्देशांक, बुकमार्क या गुप्त डेटा कभी संलग्न नहीं किया जाता।',
      ],
    },
    terms: {
      paragraphs: [
        'Prayer Clock – Salah Companion निःशुल्क, विज्ञापन-मुक्त, बिना किसी सब्सक्रिप्शन या अनिवार्य खाते के उपलब्ध कराया जाता है।',
        'नमाज़ का समय, हिजरी तिथि, क़िबला दिशा और अनुवाद सहायक रूप में दिए गए हैं। महत्वपूर्ण धार्मिक मामलों, स्थानीय चाँद दिखने और मस्जिद के जमात समय की पुष्टि स्थानीय विद्वानों और मस्जिद प्रबंधन से करें।',
      ],
    },
    contentPolicy: {
      intro:
        'क़ुरआन का अरबी पाठ और हदीस अनुवाद बिना किसी AI पुनर्लेखन या मनगढ़ंत जानकारी के विश्वसनीय बाहरी स्रोतों से सीधे लिए जाते हैं।',
      items: [
        'मूल अरबी पाठ स्रोत प्रदाता द्वारा दिए गए रूप में ही सुरक्षित रखा जाता है।',
        'सत्यापित त्रुटियों वाले आइटम समीक्षा के लिए अलग रखे जाते हैं या प्रामाणिक अरबी दर्जा (जैसे रिकॉर्ड 65065 और 10877) स्पष्ट रूप से दिखाते हैं।',
        'रिकॉर्ड किया गया अनुवाद ऑडियो केवल प्रमाणित संस्करणों के लिए सक्रिय है; डिवाइस वॉयस का स्पष्ट लेबल दिखाया जाता है।',
        'किसी भी संदिग्ध त्रुटि की सूचना ऐप में रिपोर्ट विकल्प से दी जा सकती है।',
      ],
    },
    sources: {
      items: [
        {
          name: 'QuranEnc.com',
          url: 'https://quranenc.com',
          note: 'क़ुरआन अरबी और अधिकृत अनुवाद (रव्वाद, सहीह इंटरनेशनल, अल-ओमरी, जूनागढ़ी, डॉ. ज़करिया) व अंग्रेज़ी रव्वाद ऑडियो। IslamHouse की लिखित पुष्टि (2026-12-28) के तहत उपयोग।',
        },
        {
          name: 'MP3Quran.net',
          url: 'https://www.mp3quran.net',
          note: 'ऑन-डिमांड निरंतर क़ुरआन तिलावत ऑडियो और सत्यापित आयत/शब्द/अक्षर सिंक टाइमिंग (v4 API)।',
        },
        {
          name: 'EveryAyah.com',
          url: 'https://everyayah.com',
          note: 'ऑन-डिमांड आयत-दर-आयत अरबी तिलावत स्ट्रीमिंग (रिपॉज़िटरी में कोई ऑडियो बंडल नहीं)।',
        },
        {
          name: 'HadeethEnc.com',
          url: 'https://hadeethenc.com',
          note: 'अरबी, अंग्रेज़ी, बंगाली, हिन्दी और उर्दू में अनूदित हदीस विश्वकोश। IslamHouse की लिखित पुष्टि (2026-12-28) के तहत उपयोग; रिकॉर्ड 65065 और 10877 प्रामाणिक अरबी दर्जे का पालन करते हैं।',
        },
        {
          name: 'fawazahmed0/hadith-api',
          url: 'https://github.com/fawazahmed0/hadith-api',
          note: 'jsDelivr CDN के माध्यम से सहीह अल-बुख़ारी JSON संस्करण कैश।',
        },
        {
          name: 'Sunnah.com',
          url: 'https://sunnah.com',
          note: 'प्रमुख शास्त्रीय संग्रहों के लिए संदर्भ सत्यापन लिंक।',
        },
        {
          name: 'AlAdhan.com',
          url: 'https://aladhan.com',
          note: 'वैकल्पिक ऑनलाइन नमाज़ समय-सारणी API।',
        },
        {
          name: 'IslamHouse.com',
          url: 'https://islamhouse.com',
          note: '2026-12-28 को निःशुल्क, श्रेय-सहित और ऑफ़लाइन-सक्षम उपयोग के लिए लिखित पुष्टि प्राप्त (सार्वजनिक GitHub पर कोई कच्चा डेटासेट नहीं)। Amiri फ़ॉन्ट (SIL OFL) Google Fonts से लोड होता है।',
        },
      ],
    },
    accessibility: {
      intro:
        'Prayer Clock WCAG AA कंट्रास्ट, स्पष्ट फ़ोकस संकेतक, कीबोर्ड नेविगेशन, बड़े टच टारगेट, अरबी/उर्दू के लिए RTL मिररिंग और आरामदायक पठन विकल्पों का लक्ष्य रखता है।',
      items: [
        'थीम विकल्प: लाइट, डार्क और सिस्टम।',
        'टेक्स्ट आकार: सामान्य, बड़ा और बहुत बड़ा।',
        'आसान पठन मोड, हाई कंट्रास्ट, कम मोशन और स्थानीय अंक।',
        'स्क्रीन-रीडर व्यवधान से बचने के लिए लाइव घड़ियाँ और काउंटडाउन शांत रखे गए हैं।',
      ],
    },
    about: {
      schemaLabel: 'स्कीमा',
    },
    faq: {
      items: [
        {
          question: 'मेरी स्थानीय मस्जिद से हिजरी तिथि अलग क्यों है?',
          answer:
            'गणना की गई हिजरी तिथि स्थानीय चाँद दिखने से 1–2 दिन भिन्न हो सकती है। कैलेंडर या सेटिंग्स में चाँद समायोजन (-2 से +2 दिन) बदलें।',
        },
        {
          question: 'इंटरनेट के बिना नमाज़ का समय कैसे काम करता है?',
          answer:
            'Prayer Clock में ऑफ़लाइन खगोलीय गणना इंजन शामिल है और यह मासिक समय-सारणी ब्राउज़र में सहेजता है।',
        },
        {
          question: 'कुछ ही क़ुरआन अनुवादों के लिए ऑडियो क्यों उपलब्ध है?',
          answer:
            'सत्यापित रिकॉर्डेड अनुवाद ऑडियो अभी कुछ ही संस्करणों (जैसे अंग्रेज़ी रव्वाद और फ़्रेंच राशिद मआश) के लिए उपलब्ध है। आप हमेशा स्वतंत्र रूप से अरबी तिलावत सुन सकते हैं या वैकल्पिक डिवाइस वॉयस चुन सकते हैं।',
        },
      ],
    },
    whatsNew: {
      items: [
        'अल-क़ुरआन रीडर जोड़ा गया (114 सूरह, 30 पारे, सत्यापित QuranEnc अनुवाद, तुलना मोड, फुटनोट और ऑफ़लाइन सेव)।',
        'लाइव अक्षर/शब्द/आयत सिंक के साथ निरंतर सूरह तिलावत और स्वतंत्र अरबी/अनुवाद ऑडियो नियंत्रण।',
        'दुआ लाइब्रेरी (17 श्रेणियों में 44 दुआएँ) और दैनिक इस्लामी शिक्षा (15 पाठ) का विस्तार।',
        'IslamHouse (2026-12-28) के अनुसार रिकॉर्ड 65065, 10877 और बंगाली ज़करिया 55:41–42 के सुधार लागू।',
        'होम स्क्रीन पर स्पष्ट संस्करण नामों के साथ संक्षिप्त पढ़ाई जारी रखें कार्ड।',
        '5 भाषाओं में जानकारी पृष्ठ, डाउनलोड व स्टोरेज प्रबंधक, सुगम्यता नियंत्रण और सुरक्षित ईमेल रिपोर्ट फ़ॉलबैक।',
      ],
    },
  },
  ur: {
    versionLabel: 'ورژن',
    legalPendingNote:
      'یہ قانونی ترجمہ ایک مسودہ ہے اور انسانی و قانونی جائزے کے زیر التوا ہے۔ یہ قانونی تصدیق نہیں ہے۔',
    privacy: {
      localHeading: 'لوکل اسٹوریج اور IndexedDB',
      localBody:
        'ترجیحات، بک مارکس، مطالعہ کی تاریخ، تسبیح سیشنز، محفوظ شدہ نماز اوقات اور آف لائن قرآن/حدیث پیک آپ کے براؤزر میں (localStorage اور IndexedDB) محفوظ رہتے ہیں۔ کسی اکاؤنٹ یا لاگ ان کی ضرورت نہیں۔',
      networkHeading: 'بیرونی نیٹ ورک درخواستیں',
      networkItems: [
        'AlAdhan API (api.aladhan.com): صرف سیٹنگز میں آن لائن نماز حساب فعال ہونے پر استعمال ہوتا ہے؛ تاریخ، عرض البلد/طول البلد اور طریقہ حساب بھیجا جاتا ہے۔ مقامی حساب کے لیے اسے بند کیا جا سکتا ہے۔',
        'QuranEnc API (quranenc.com): سورت کا ترجمہ کھولنے یا ڈاؤن لوڈ کرنے پر استعمال ہوتا ہے۔ صرف معاون تراجم (انگریزی رواد، فرانسیسی راشد معاش) میں سننے کے بٹن پر d.quranenc.com سے آڈیو چلتا ہے۔',
        'EveryAyah اور MP3Quran آڈیو (everyayah.com, mp3quran.net): صرف عربی تلاوت یا لائیو لفظ/حرف ہم آہنگی کے دوران استعمال ہوتے ہیں۔',
        'HadeethEnc API (hadeethenc.com): حدیث کے دائرۃ المعارف ٹیب کو دیکھتے وقت استعمال ہوتا ہے۔',
        'jsDelivr CDN (cdn.jsdelivr.net): صحیح البخاری کی کتابیں کھولنے یا محفوظ کرنے کے وقت استعمال ہوتا ہے۔',
        'ڈیوائس آواز (SpeechSynthesis): آپ کی درخواست پر صرف ترجمہ پڑھ کر سنانے کے لیے استعمال ہوتی ہے؛ یہ آپ کے ڈیوائس پر ہی عمل میں آتی ہے۔',
        'رپورٹ بھیجیں (/api/reports): صرف رپورٹ جمع کرانے پر بھیجا جاتا ہے۔ درست GPS مقام، بک مارکس یا خفیہ ڈیٹا کبھی منسلک نہیں کیا جاتا۔',
      ],
    },
    terms: {
      paragraphs: [
        'Prayer Clock – Salah Companion مکمل طور پر مفت، اشتہارات سے پاک اور بغیر کسی سبسکرپشن یا لازمی اکاؤنٹ کے فراہم کیا جاتا ہے۔',
        'نماز کے اوقات، ہجری تاریخ، قبلہ رخ اور تراجم معاون کے طور پر دیے گئے ہیں۔ اہم شرعی مسائل، مقامی رویت ہلال اور مسجد کی جماعت کے اوقات مقامی علما اور مسجد انتظامیہ سے تصدیق کریں۔',
      ],
    },
    contentPolicy: {
      intro:
        'قرآن کا عربی متن اور احادیث کے تراجم بغیر کسی مصنوعی ذہانت کی تبدیلی کے مستند بیرونی ذرائع سے براہ راست حاصل کیے جاتے ہیں۔',
      items: [
        'اصل عربی متن ماخذ کے مطابق محفوظ رکھا جاتا ہے۔',
        'تصدیق شدہ خامیوں والے ریکارڈز جائزے کے لیے الگ رکھے جاتے ہیں یا ان میں مستند عربی درجہ بندی (جیسے ریکارڈ 65065 اور 10877) واضح کی جاتی ہے۔',
        'ریکارڈ شدہ ترجمہ آڈیو صرف لائیو تصدیق شدہ تراجم کے لیے فعال ہے؛ ڈیوائس کی مصنوعی آواز واضح طور پر نشان زد ہوتی ہے۔',
        'کسی بھی ممکنہ غلطی کی اطلاع ایپ کے رپورٹ آپشن سے دی جا سکتی ہے۔',
      ],
    },
    sources: {
      items: [
        {
          name: 'QuranEnc.com',
          url: 'https://quranenc.com',
          note: 'قرآن عربی اور مجاز تراجم (رواد، صحیح انٹرنیشنل، العمری، جوناگڑھی، ڈاکٹر زکریا) اور انگریزی رواد آڈیو۔ IslamHouse کی تحریری تصدیق (2026-12-28) کے تحت استعمال۔',
        },
        {
          name: 'MP3Quran.net',
          url: 'https://www.mp3quran.net',
          note: 'آن ڈیمانڈ مسلسل قرآن تلاوت آڈیو اور مستند آیت/لفظ/حرف ہم آہنگی ٹائمنگز (v4 API)۔',
        },
        {
          name: 'EveryAyah.com',
          url: 'https://everyayah.com',
          note: 'آیت بہ آیت عربی تلاوت اسٹریمنگ (ریپوزٹری میں کوئی آڈیو فائل شامل نہیں)۔',
        },
        {
          name: 'HadeethEnc.com',
          url: 'https://hadeethenc.com',
          note: 'عربی، انگریزی، بنگالی، ہندی اور اردو میں مترجم احادیث کا دائرۃ المعارف۔ IslamHouse کی تحریری تصدیق (2026-12-28) کے تحت؛ ریکارڈ 65065 اور 10877 عربی درجہ بندی کی پیروی کرتے ہیں۔',
        },
        {
          name: 'fawazahmed0/hadith-api',
          url: 'https://github.com/fawazahmed0/hadith-api',
          note: 'jsDelivr CDN کے ذریعے صحیح البخاری JSON ایڈیشنز کا کیش۔',
        },
        {
          name: 'Sunnah.com',
          url: 'https://sunnah.com',
          note: 'بڑے کلاسیکی مجموعوں کے لیے حوالہ جاتی تصدیق کے لنکس۔',
        },
        {
          name: 'AlAdhan.com',
          url: 'https://aladhan.com',
          note: 'اختیاری آن لائن اوقات نماز API۔',
        },
        {
          name: 'IslamHouse.com',
          url: 'https://islamhouse.com',
          note: '2026-12-28 کو مفت، حوالہ سمیت اور آف لائن قابل استعمال تحریری اجازت موصول ہوئی (عوامی GitHub میں خام ڈیٹاسیٹس نہیں)۔ Amiri فونٹ (SIL OFL) Google Fonts سے لوڈ ہوتا ہے۔',
        },
      ],
    },
    accessibility: {
      intro:
        'Prayer Clock WCAG AA کنٹراسٹ، واضح فوکس نشانات، کی بورڈ نیویگیشن، بڑے ٹچ بٹن، عربی و اردو کے لیے RTL ترتیب اور آرام دہ مطالعے کی سہولت فراہم کرنے کا ہدف رکھتا ہے۔',
      items: [
        'تھیم کے اختیارات: لائٹ، ڈارک اور سسٹم۔',
        'متن کا سائز: عام، بڑا اور بہت بڑا۔',
        'آسان مطالعہ موڈ، ہائی کنٹراسٹ، کم اینیمیشن اور مقامی اعداد۔',
        'اسکرین ریڈر کے خلل سے بچنے کے لیے لائیو گھڑیاں خاموش رکھی گئی ہیں۔',
      ],
    },
    about: {
      schemaLabel: 'اسکیما',
    },
    faq: {
      items: [
        {
          question: 'میری مقامی مسجد سے ہجری تاریخ مختلف کیوں ہے؟',
          answer:
            'حساب شدہ ہجری تاریخ مقامی رویت ہلال سے 1 تا 2 دن مختلف ہو سکتی ہے۔ کیلنڈر یا سیٹنگز میں رویت ہلال کی ایڈجسٹمنٹ (-2 سے +2 دن) تبدیل کریں۔',
        },
        {
          question: 'انٹرنیٹ کے بغیر نماز کے اوقات کیسے کام کرتے ہیں؟',
          answer:
            'Prayer Clock میں آف لائن فلکیاتی حساب کا انجن شامل ہے اور ماہانہ اوقات براؤزر میں محفوظ رہتے ہیں۔',
        },
        {
          question: 'صرف چند قرآنی تراجم کے لیے آڈیو کیوں دستیاب ہے؟',
          answer:
            'تصدیق شدہ ریکارڈ شدہ ترجمہ آڈیو فی الحال صرف چند تراجم (جیسے انگریزی رواد اور فرانسیسی راشد معاش) کے لیے دستیاب ہے۔ آپ ہمیشہ الگ سے عربی تلاوت سن سکتے ہیں یا ڈیوائس کی مصنوعی آواز استعمال کر سکتے ہیں۔',
        },
      ],
    },
    whatsNew: {
      items: [
        'القرآن ریڈر شامل کیا گیا (114 سورتیں، 30 پارے، مستند QuranEnc تراجم، موازنہ موڈ، حواشی اور آف لائن محفوظ)۔',
        'لائیو حرف/لفظ/آیت ہم آہنگی کے ساتھ مسلسل سورت کی تلاوت اور آزاد عربی/ترجمہ آڈیو کنٹرولز۔',
        'دعا لائبریری (17 زمروں میں 44 دعائیں) اور روزانہ اسلامی تعلیم (15 اسباق) میں توسیع۔',
        'IslamHouse (2026-12-28) کے مطابق ریکارڈ 65065، 10877 اور بنگالی زکریا 55:41–42 کی تصحیح۔',
        'ہوم اسکرین پر واضح ترجمہ ناموں کے ساتھ مختصر مطالعہ جاری رکھیں کارڈ۔',
        '5 زبانوں میں معلوماتی صفحات، ڈاؤن لوڈز و اسٹوریج مینیجر، رسائی کنٹرولز اور محفوظ ای میل رپورٹ فال بیک۔',
      ],
    },
  },
  ar: {
    versionLabel: 'الإصدار',
    legalPendingNote:
      'هذا النص القانوني مسودة بانتظار المراجعة البشرية والقانونية، ولا يُعد شهادة قانونية.',
    privacy: {
      localHeading: 'التخزين المحلي و IndexedDB',
      localBody:
        'تُحفظ التفضيلات والمفضلة وسجل القراءة وجلسات التسبيح ومواقيت الصلاة المخزنة وملفات القرآن والحديث محلياً في متصفحك (localStorage و IndexedDB). لا يتطلب التطبيق إنشاء حساب أو تسجيل دخول.',
      networkHeading: 'طلبات الشبكة الخارجية',
      networkItems: [
        'AlAdhan API (api.aladhan.com): يُستدعى فقط عند تفعيل الحساب عبر الإنترنت في الإعدادات؛ يُرسل التاريخ والإحداثيات وطريقة الحساب. يمكن تعطيله للحساب الفلكي المحلي فقط.',
        'QuranEnc API (quranenc.com): يُستدعى عند فتح أو تنزيل ترجمة سورة. يعمل الصوت من d.quranenc.com فقط عند الضغط على استماع في الإصدارات المدعومة (رواد الإنجليزية، راشد معاش الفرنسية).',
        'EveryAyah و MP3Quran (everyayah.com, mp3quran.net): يُستدعيان فقط عند تشغيل التلاوة العربية أو تزامن الكلمات والحروف.',
        'HadeethEnc API (hadeethenc.com): يُستدعى عند تصفح تبويب الموسوعة داخل قسم الحديث.',
        'jsDelivr CDN (cdn.jsdelivr.net): يُستدعى عند فتح أو حفظ كتب صحيح البخاري.',
        'صوت الجهاز (SpeechSynthesis): ميزة اختيارية لقراءة الترجمة صوتياً عند الطلب وتُعالج محلياً على جهازك.',
        'الإبلاغ عن المشكلات (/api/reports): يُرسل فقط عند الضغط على إرسال التقرير. لا تُرفق الإحداثيات الدقيقة أو المفضلة أو أي أسرار.',
      ],
    },
    terms: {
      paragraphs: [
        'يُقدَّم تطبيق Prayer Clock – Salah Companion مجاناً وبدون إعلانات أو اشتراكات أو حسابات إلزامية.',
        'تُقدَّم مواقيت الصلاة والتواريخ الهجرية واتجاه القبلة والترجمات كأدوات مساعدة. يُرجى التحقق من الأحكام الشرعية المهمة ورؤية الهلال المحلية ومواعيد الجماعة لدى العلماء والمساجد المحلية.',
      ],
    },
    contentPolicy: {
      intro:
        'يتم جلب النص القرآني العربي وترجمات الحديث حرفياً من مصادر خارجية معروفة دون إعادة صياغة بالذكاء الاصطناعي أو اختلاق.',
      items: [
        'يُحفظ النص العربي الأصلي كما يرده من المزود الرسمي.',
        'تُعزل السجلات ذات الإشكالات الموثقة للمراجعة أو يُعرض تصنيفها العربي المعتمد (مثل السجلين 65065 و 10877).',
        'يقتصر صوت الترجمة المسجل على الإصدارات الحية الموثقة؛ ويُوضَّح صراحةً عند استخدام صوت الجهاز الاصطناعي.',
        'يمكن للمستخدمين الإبلاغ عن أي خطأ محتمل عبر خيار الإبلاغ داخل التطبيق.',
      ],
    },
    sources: {
      items: [
        {
          name: 'QuranEnc.com',
          url: 'https://quranenc.com',
          note: 'القرآن العربي والترجمات المعتمدة (رواد، صحيح إنترناشيونال، العمري، جوناغري، د. زكريا) وصوت رواد الإنجليزية. مستخدم بموجب تأكيد كتابي من IslamHouse (2026-12-28).',
        },
        {
          name: 'MP3Quran.net',
          url: 'https://www.mp3quran.net',
          note: 'بث التلاوة المتواصلة عند الطلب وتوقيتات التزامن الدقيقة للآية والكلمة والحرف (v4 API).',
        },
        {
          name: 'EveryAyah.com',
          url: 'https://everyayah.com',
          note: 'بث التلاوة العربية لكل آية عند الطلب (لا توجد ملفات صوتية مضمنة في المستودع).',
        },
        {
          name: 'HadeethEnc.com',
          url: 'https://hadeethenc.com',
          note: 'موسوعة الأحاديث النبوية المترجمة بالعربية والإنجليزية والبنغالية والهندية والأردية. مستخدمة بموجب تأكيد كتابي من IslamHouse (2026-12-28)؛ السجلان 65065 و 10877 يتبعان الحكم العربي المعتمد.',
        },
        {
          name: 'fawazahmed0/hadith-api',
          url: 'https://github.com/fawazahmed0/hadith-api',
          note: 'نسخ JSON لصحيح البخاري المخزنة عبر jsDelivr CDN.',
        },
        {
          name: 'Sunnah.com',
          url: 'https://sunnah.com',
          note: 'روابط التحقق المرجعية للمصادر الحديثية الكلاسيكية.',
        },
        {
          name: 'AlAdhan.com',
          url: 'https://aladhan.com',
          note: 'واجهة مواقيت الصلاة الاختيارية عبر الإنترنت.',
        },
        {
          name: 'IslamHouse.com',
          url: 'https://islamhouse.com',
          note: 'تأكيد كتابي بتاريخ 2026-12-28 للاستخدام المجاني والمنسوب والقابل للعمل دون اتصال داخل التطبيق (دون إيداع البيانات الخام في GitHub العام). خط Amiri (SIL OFL) عبر Google Fonts.',
        },
      ],
    },
    accessibility: {
      intro:
        'يهدف Prayer Clock إلى تحقيق تباين WCAG AA ومؤشرات تركيز واضحة وتنقل بلوحة المفاتيح وأهداف لمس مريحة ودعم RTL للعربية والأردية وإعدادات قراءة مرنة.',
      items: [
        'خيارات المظهر: فاتح، داكن، والنظام.',
        'تحجيم النص: عادي، كبير، وكبير جداً.',
        'وضع القراءة السهلة، التباين العالي، تقليل الحركة، والأرقام المحلية.',
        'تُضبط الساعات المباشرة والعدادات لتجنب إزعاج قارئات الشاشة.',
      ],
    },
    about: {
      schemaLabel: 'المخطط',
    },
    faq: {
      items: [
        {
          question: 'لماذا يختلف التاريخ الهجري عن مسجدي المحلي؟',
          answer:
            'قد يختلف التاريخ الهجري المحسوب بيوم أو يومين عن الرؤية المحلية. عدّل إزاحة رؤية الهلال (-2 إلى +2 يوم) داخل التقويم أو الإعدادات.',
        },
        {
          question: 'كيف تعمل مواقيت الصلاة دون إنترنت؟',
          answer:
            'يتضمن Prayer Clock محرك حساب فلكي محلي ويخزن الجداول الشهرية في متصفحك.',
        },
        {
          question: 'لماذا يتوفر الصوت لبعض ترجمات القرآن فقط؟',
          answer:
            'يتوفر صوت الترجمة المسجل الموثق حالياً لإصدارات مختارة فقط (مثل رواد الإنجليزية وراشد معاش الفرنسية). يمكنك دائماً الاستماع إلى التلاوة العربية بشكل مستقل أو استخدام صوت الجهاز الاختياري.',
        },
      ],
    },
    whatsNew: {
      items: [
        'إضافة قارئ القرآن الكريم (114 سورة، 30 جزءاً، ترجمات QuranEnc الموثقة، وضع المقارنة، الحواشي والحفظ دون اتصال).',
        'تلاوة متواصلة للسور مع تزامن مباشر للحرف والكلمة والآية وتحكم مستقل بالصوت العربي والترجمة.',
        'توسيع مكتبة الأدعية (44 دعاءً في 17 قسماً) والتعليم الإسلامي اليومي (15 درساً).',
        'تطبيق تصحيحات IslamHouse (2026-12-28) للسجلات 65065 و 10877 والترجمة البنغالية لزكريا 55:41–42.',
        'تحسين بطاقة متابعة القراءة في الصفحة الرئيسية بأسماء إصدارات واضحة وبطاقات يومية مدمجة.',
        'توفير صفحات المعلومات باللغات الخمس ومدير التنزيلات والتخزين وخيارات إمكانية الوصول وبديل آمن للإبلاغ عبر البريد.',
      ],
    },
  },
};
