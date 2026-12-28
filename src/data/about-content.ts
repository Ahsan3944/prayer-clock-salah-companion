import { SupportedLanguage } from '../types';

export interface AboutSection {
  id: string;
  heading: string;
  paragraphs: string[];
  link?: { label: string; route: 'faq' | 'sources' | 'privacy' | 'support' | 'whats-new' | 'quran' | 'hadith' | 'dua' };
}

export interface AboutPageData {
  intro: string;
  sections: AboutSection[];
  quickLinksHeading: string;
}

export const ABOUT_CONTENT: Record<SupportedLanguage, AboutPageData> = {
  en: {
    intro:
      'Prayer Clock – Salah Companion is a free, ad-free Islamic web application designed to help Muslims with their daily worship. Check local prayer times, read the Quran with multilingual translations, listen to Quran recitation, explore Hadith, learn daily supplications, find the Qibla direction, and use a digital Tasbih counter from one accessible platform.',
    quickLinksHeading: 'Explore More',
    sections: [
      {
        id: 'about',
        heading: '1. About Prayer Clock – Salah Companion',
        paragraphs: [
          'Prayer Clock brings everyday worship utilities into one calm, distraction-free interface that works smoothly across mobile phones, tablets, and desktop browsers without requiring an account.',
        ],
      },
      {
        id: 'mission',
        heading: '2. Our Mission',
        paragraphs: [
          'Our goal is to make essential Islamic tools simple, honest about their sources, respectful of user privacy, and genuinely accessible in multiple languages without paywalls or advertising banners.',
        ],
      },
      {
        id: 'audience',
        heading: '3. Who Can Use This Application',
        paragraphs: [
          'The app is designed for Muslims of all backgrounds—including beginners seeking clear daily etiquette lessons, multilingual readers comparing Quran translations, travelers checking Qibla bearings, and anyone who prefers an offline-resilient prayer clock.',
        ],
      },
      {
        id: 'prayer-times',
        heading: '4. Prayer Times and Calculation Methods',
        paragraphs: [
          'Prayer times vary legitimately across regions depending on twilight angles (Fajr and Isha), Asr shadow conventions (Standard 1× vs. Hanafi 2×), and high-latitude rules. Prayer Clock lets you choose recognized calculation methods, apply minute adjustments, and toggle between optional AlAdhan online calculation and built-in offline astronomical calculation.',
          'Always verify local congregation (Jamaat) schedules and moon-sighting announcements with your local mosque and qualified scholars.',
        ],
      },
      {
        id: 'quran-audio',
        heading: '5. Quran Reading and Audio',
        paragraphs: [
          'Read all 114 Surahs and 30 Juz with Arabic text, adjustable font sizes, side-by-side comparison, footnotes, bookmarks, and offline caching per Surah. Arabic recitation is streamed on demand via MP3Quran.net and EveryAyah.com with synchronized ayah, word, and letter highlighting when timing data is available.',
          'We clearly distinguish real human Arabic recitation, published human-recorded translation audio (such as English Rowwad and French Rashid Maash), and optional browser-generated synthetic speech (Device Read Aloud).',
        ],
        link: { label: 'Open Quran Reader', route: 'quran' },
      },
      {
        id: 'quran-translations',
        heading: '6. Quran Translations',
        paragraphs: [
          'Translations represent human interpretations of the meaning of the Noble Quran—never a replacement for the original Arabic revelation. Editions are retrieved from QuranEnc.com with translator attribution and version numbers shown in the reader.',
        ],
      },
      {
        id: 'hadith-sources',
        heading: '7. Hadith Sources and References',
        paragraphs: [
          'The Hadith section includes curated prophetic narrations, Sahih al-Bukhari chapters (via fawazahmed0/hadith-api), and HadeethEnc encyclopedia records with source links to Sunnah.com and HadeethEnc.com. Where upstream translations differ from authoritative Arabic grading (such as records 65065 and 10877), we explicitly display the Arabic grading note rather than mislabeling weak narrations as authentic.',
        ],
        link: { label: 'Browse Hadith Library', route: 'hadith' },
      },
      {
        id: 'duas-learning',
        heading: '8. Daily Duas and Islamic Learning',
        paragraphs: [
          'Our Dua library contains 44 categorized supplications across 17 everyday categories (morning and evening Adhkar, sleep, purification, travel, mosque, protection, repentance, and more) alongside 15 concise beginner lessons covering daily Islamic etiquette and responses.',
        ],
        link: { label: 'Open Duas & Learn', route: 'dua' },
      },
      {
        id: 'multilingual',
        heading: '9. Multilingual Accessibility',
        paragraphs: [
          'The interface supports English, Bengali, Hindi, Urdu, and Arabic with proper right-to-left (RTL) layout mirroring for Arabic and Urdu. Your interface language and Quran translation language remain completely independent.',
        ],
      },
      {
        id: 'offline',
        heading: '10. Offline Features and Their Limitations',
        paragraphs: [
          'Once loaded, astronomical prayer calculations, Qibla bearings, Tasbih sessions, bookmarks, and any Surahs or Bukhari books you save are stored locally in your browser. Live audio streaming, uncached Surahs, online AlAdhan schedules, and email issue reporting require an internet connection.',
        ],
      },
      {
        id: 'free-ad-free',
        heading: '11. Our Free and Ad-Free Commitment',
        paragraphs: [
          'Prayer Clock – Salah Companion is completely free to use, contains zero advertisements, sells no subscriptions, and requires no user registration.',
        ],
      },
      {
        id: 'accuracy',
        heading: '12. Content Accuracy and Corrections',
        paragraphs: [
          'No software project can guarantee that all translated religious text is 100 percent free of errors. When upstream issues are verified—such as grading discrepancies or misplaced footnotes—we preserve the original reference, apply transparent presentation disclosures, and invite users to flag suspected mistakes immediately.',
        ],
      },
      {
        id: 'privacy',
        heading: '13. Privacy and Location Usage',
        paragraphs: [
          'Preferences, reading history, bookmarks, and offline packs remain locally inside your browser (localStorage and IndexedDB). Location permission is strictly optional and you can pick any city manually. No tracking scripts or advertising pixels are included.',
        ],
        link: { label: 'Read Privacy Policy', route: 'privacy' },
      },
      {
        id: 'accessibility',
        heading: '14. Accessibility',
        paragraphs: [
          'The app provides Light, Dark, and System themes, text scaling, Easy Reading Mode, High Contrast, Reduced Motion, localized numeral toggles, generous touch targets, keyboard focus styles, and quiet live timers for screen-reader comfort.',
        ],
      },
      {
        id: 'providers',
        heading: '15. Content Providers and Credits',
        paragraphs: [
          'Religious texts and audio rely on respected public providers including QuranEnc.com, HadeethEnc.com, MP3Quran.net, EveryAyah.com, fawazahmed0/hadith-api, Sunnah.com, and AlAdhan.com. We do not claim scholarly endorsements, institutional memberships, awards, or government partnerships.',
        ],
        link: { label: 'View Sources & Credits', route: 'sources' },
      },
      {
        id: 'contact',
        heading: '16. Contact and Feedback',
        paragraphs: [
          'Found a translation error, grading issue, or bug? Use the in-app Report Issue option on any verse, Hadith, or Dua, or visit Support & Feedback to send a report or copy it to your email app.',
        ],
        link: { label: 'Open Support & Feedback', route: 'support' },
      },
      {
        id: 'faq-link',
        heading: '17. Frequently Asked Questions',
        paragraphs: [
          'Explore 35 practical questions and answers covering prayer calculations, Qibla compass troubleshooting, Quran audio, offline caching, privacy, and installing the app.',
        ],
        link: { label: 'Read FAQ', route: 'faq' },
      },
      {
        id: 'improvements',
        heading: '18. Latest Improvements',
        paragraphs: [
          'Recent updates introduced crawlable multilingual SEO pages, expanded About and searchable FAQ sections, continuous Surah audio with live highlighting, 44 categorized Duas, 15 etiquette lessons, and transparent IslamHouse grading/footnote disclosures.',
        ],
        link: { label: 'See What’s New', route: 'whats-new' },
      },
    ],
  },
  bn: {
    intro:
      'Prayer Clock – Salah Companion একটি বিনামূল্যে ও বিজ্ঞাপনমুক্ত ইসলামিক ওয়েব অ্যাপ, যা মুসলিমদের দৈনন্দিন ইবাদতকে সহজ করতে তৈরি। একটি সহজ ও অ্যাক্সেসযোগ্য প্ল্যাটফর্ম থেকে স্থানীয় নামাজের সময়সূচি দেখুন, বহুভাষিক অনুবাদসহ কুরআন পড়ুন, তেলাওয়াত শুনুন, হাদিস জানুন, দৈনন্দিন দোয়া শিখুন, কিবলার দিক নির্ণয় করুন এবং ডিজিটাল তাসবিহ ব্যবহার করুন।',
    quickLinksHeading: 'আরও দেখুন',
    sections: [
      { id: 'about', heading: '১. Prayer Clock – সালাত সহায়ক সম্পর্কে', paragraphs: ['কোনো অ্যাকাউন্ট বা লগইন ছাড়াই মোবাইল, ট্যাবলেট ও ডেস্কটপ ব্রাউজারে দৈনন্দিন ইবাদতের সকল প্রয়োজনীয় সুবিধা একত্রে পাওয়া যায়।'] },
      { id: 'mission', heading: '২. আমাদের লক্ষ্য', paragraphs: ['পেওয়াল ও বিজ্ঞাপনমুক্ত রেখে সহজ, সূত্র-স্বচ্ছ, গোপনীয়তা-বান্ধব এবং বহুভাষিক ইসলামিক টুল সবার জন্য উন্মুক্ত রাখা।'] },
      { id: 'audience', heading: '৩. কারা এই অ্যাপ ব্যবহার করতে পারেন', paragraphs: ['যারা দৈনন্দিন আদব শিখতে চান, বাংলা বা অন্য ভাষায় কুরআন পড়তে চান, ভ্রমণে কিবলা নির্ণয় করতে চান বা অফলাইন-সক্ষম নামাজের সময়সূচি চান—সবার জন্যই উপযোগী।'] },
      { id: 'prayer-times', heading: '৪. নামাজের সময়সূচি ও হিসাব পদ্ধতি', paragraphs: ['ফজর ও ইশার কোণ, আসরের মাজহাব (স্ট্যান্ডার্ড ১× বনাম হানাফি ২×) এবং উচ্চ অক্ষাংশের নিয়মের কারণে স্থানভেদে নামাজের সময়ে বৈধ পার্থক্য হয়। সেটিংস থেকে হিসাব পদ্ধতি পরিবর্তন ও ± মিনিট সমন্বয় করা যায়।'] },
      { id: 'quran-audio', heading: '৫. কুরআন পাঠ ও অডিও', paragraphs: ['১১৪ সূরা ও ৩০ পারা আরবি পাঠ, অনুবাদ, তুলনা মোড, পাদটীকা ও অফলাইন সংরক্ষণসহ পড়া যায়। আরবি তেলাওয়াত MP3Quran.net ও EveryAyah.com থেকে অন-ডিমান্ড স্ট্রিম হয়। আমরা মানব কণ্ঠের আরবি তেলাওয়াত, রেকর্ডকৃত অনুবাদ অডিও এবং ডিভাইসের কৃত্রিম কণ্ঠ (Read Aloud) স্পষ্টভাবে আলাদা করে দেখাই।'], link: { label: 'কুরআন রিডার খুলুন', route: 'quran' } },
      { id: 'quran-translations', heading: '৬. কুরআনের অনুবাদসমূহ', paragraphs: ['অনুবাদ হলো কুরআনের অর্থের মানবীয় ব্যাখ্যা—কখনই মূল আরবি ওহীর বিকল্প নয়। QuranEnc.com থেকে অনুবাদকের নাম ও সংস্করণসহ অনুবাদ প্রদর্শিত হয়।'] },
      { id: 'hadith-sources', heading: '৭. হাদিসের উৎস ও রেফারেন্স', paragraphs: ['সহিহ আল-বুখারী অধ্যায় (fawazahmed0/hadith-api) ও HadeethEnc বিশ্বকোষ রেফারেন্সসহ দেখানো হয়। আরবি মানদণ্ডের সাথে অনুবাদের অমিল থাকলে (যেমন ৬৫০৬৫ ও ১০৮৭৭) আমরা তা স্পষ্টভাবে উল্লেখ করি।'], link: { label: 'হাদিস লাইব্রেরি দেখুন', route: 'hadith' } },
      { id: 'duas-learning', heading: '৮. দৈনন্দিন দোয়া ও ইসলামিক শিক্ষা', paragraphs: ['১৭টি ক্যাটাগরিতে ৪৪টি দৈনন্দিন দোয়া ও আযকার এবং নতুনদের জন্য ১৫টি ইসলামিক আদব ও শিক্ষামূলক পাঠ অন্তর্ভুক্ত রয়েছে।'], link: { label: 'দোয়া ও শিক্ষা খুলুন', route: 'dua' } },
      { id: 'multilingual', heading: '৯. বহুভাষিক সুবিধা', paragraphs: ['ইংরেজি, বাংলা, হিন্দি, উর্দু ও আরবি—এই ৫ ভাষায় ইন্টারফেস ও আরবি/উর্দুতে RTL সমর্থন রয়েছে। ইন্টারফেস ভাষা ও কুরআন অনুবাদ ভাষা সম্পূর্ণ আলাদা রাখা হয়েছে।'] },
      { id: 'offline', heading: '১০. অফলাইন সুবিধা ও সীমাবদ্ধতা', paragraphs: ['অফলাইন নামাজের হিসাব, কিবলা কোণ, তাসবিহ, বুকমার্ক এবং সংরক্ষিত সূরা/বুখারী অধ্যায় ব্রাউজারেই থাকে। লাইভ অডিও, অসংরক্ষিত সূরা ও অনলাইন রিপোর্ট পাঠাতে ইন্টারনেট প্রয়োজন।'] },
      { id: 'free-ad-free', heading: '১১. বিনামূল্যে ও বিজ্ঞাপনমুক্ত অঙ্গীকার', paragraphs: ['অ্যাপটি সম্পূর্ণ বিনামূল্যে, বিজ্ঞাপনমুক্ত এবং কোনো সাবস্ক্রিপশন বা বাধ্যতামূলক নিবন্ধন ছাড়াই ব্যবহারযোগ্য।'] },
      { id: 'accuracy', heading: '১২. তথ্যের নির্ভুলতা ও সংশোধন', paragraphs: ['কোনো সফটওয়্যারই ১০০% ত্রুটিমুক্ত বলে দাবি করতে পারে না। কোনো অসঙ্গতি ধরা পড়লে মূল রেফারেন্স অক্ষুণ্ণ রেখে স্বচ্ছ নোট প্রদর্শন করা হয় এবং ব্যবহারকারীরা রিপোর্ট করতে পারেন।'] },
      { id: 'privacy', heading: '১৩. গোপনীয়তা ও অবস্থানের ব্যবহার', paragraphs: ['পছন্দসমূহ, ইতিহাস ও বুকমার্ক ব্রাউজারের localStorage ও IndexedDB-তে থাকে। অবস্থান অনুমতি সম্পূর্ণ ঐচ্ছিক; আপনি ম্যানুয়ালি শহর বেছে নিতে পারেন।'], link: { label: 'গোপনীয়তা নীতি পড়ুন', route: 'privacy' } },
      { id: 'accessibility', heading: '১৪. অ্যাক্সেসিবিলিটি', paragraphs: ['লাইট/ডার্ক/সিস্টেম থিম, ফন্ট স্কেলিং, সহজ পঠন মোড, হাই কনট্রাস্ট, কম অ্যানিমেশন, স্থানীয় সংখ্যা ও স্ক্রিন-রিডার বান্ধব টাইমার রয়েছে।'] },
      { id: 'providers', heading: '১৫. কনটেন্ট প্রদানকারী ও কৃতজ্ঞতা', paragraphs: ['QuranEnc.com, HadeethEnc.com, MP3Quran.net, EveryAyah.com, fawazahmed0/hadith-api, Sunnah.com এবং AlAdhan.com-এর ওপর ভিত্তি করে তথ্য প্রদর্শিত হয়। আমরা কোনো অসত্য প্রাতিষ্ঠানিক স্বীকৃতি, পুরস্কার বা সনদ দাবি করি না।'], link: { label: 'উৎসসমূহ দেখুন', route: 'sources' } },
      { id: 'contact', heading: '১৬. যোগাযোগ ও মতামত', paragraphs: ['অনুবাদ, মানদণ্ড বা প্রযুক্তিগত ত্রুটি জানাতে যেকোনো আইটেমের রিপোর্ট অপশন বা সাপোর্ট পাতা ব্যবহার করুন।'], link: { label: 'সাপোর্ট ও মতামত খুলুন', route: 'support' } },
      { id: 'faq-link', heading: '১৭. সাধারণ প্রশ্নোত্তর', paragraphs: ['নামাজের সময়, কিবলা, কুরআন অডিও, অফলাইন ও গোপনীয়তা সংক্রান্ত ৩৫টি সাধারণ প্রশ্নের উত্তর পড়ুন।'], link: { label: 'FAQ পড়ুন', route: 'faq' } },
      { id: 'improvements', heading: '১৮. সাম্প্রতিক উন্নতিসমূহ', paragraphs: ['বহুভাষিক SEO পাতা, বিস্তারিত About ও সার্চযোগ্য FAQ, লাইভ হাইলাইটসহ ধারাবাহিক তেলাওয়াত, ৪৪টি দোয়া ও ১৫টি পাঠ এবং IslamHouse সংশোধন নোট যুক্ত করা হয়েছে।'], link: { label: 'নতুন কী আছে দেখুন', route: 'whats-new' } },
    ],
  },
  hi: {
    intro:
      'Prayer Clock – Salah Companion एक निःशुल्क और विज्ञापन-मुक्त इस्लामी वेब ऐप है, जिसे मुसलमानों की दैनिक इबादत में सहायता के लिए बनाया गया है। एक सुलभ मंच से नमाज़ का समय देखें, अनुवाद के साथ क़ुरआन पढ़ें, तिलावत सुनें, हदीस देखें, दैनिक दुआएँ सीखें, क़िबला दिशा जानें और डिजिटल तस्बीह का उपयोग करें।',
    quickLinksHeading: 'और देखें',
    sections: [
      { id: 'about', heading: '1. Prayer Clock – सलात साथी के बारे में', paragraphs: ['बिना खाते के मोबाइल, टैबलेट और डेस्कटॉप पर दैनिक इबादत की प्रमुख सुविधाएँ एक शांत इंटरफ़ेस में।'] },
      { id: 'mission', heading: '2. हमारा उद्देश्य', paragraphs: ['बिना विज्ञापन और बिना शुल्क के स्पष्ट स्रोतों, गोपनीयता सम्मान और बहुभाषी पहुँच के साथ उपयोगी इस्लामी टूल उपलब्ध कराना।'] },
      { id: 'audience', heading: '3. यह ऐप किसके लिए है', paragraphs: ['शुरुआती शिक्षार्थियों, बहुभाषी क़ुरआन पाठकों, यात्रियों और ऑफ़लाइन नमाज़ घड़ी पसंद करने वाले सभी उपयोगकर्ताओं के लिए।'] },
      { id: 'prayer-times', heading: '4. नमाज़ का समय और गणना विधियाँ', paragraphs: ['फज्र/इशा के कोण और असर के नियम (मानक 1× बनाम हनफ़ी 2×) के कारण स्थानीय समय भिन्न हो सकता है। अपनी मस्जिद के जमात समय से पुष्टि अवश्य करें।'] },
      { id: 'quran-audio', heading: '5. क़ुरआन पाठ और ऑडियो', paragraphs: ['114 सूरह व 30 पारे, ऑफ़लाइन सेव और MP3Quran.net/EveryAyah.com से अरबी तिलावत। मानव रिकॉर्डिंग और डिवाइस सिंथेटिक आवाज़ को स्पष्ट रूप से अलग दिखाया जाता है।'], link: { label: 'क़ुरआन रीडर खोलें', route: 'quran' } },
      { id: 'quran-translations', heading: '6. क़ुरआन अनुवाद', paragraphs: ['अनुवाद क़ुरआन के अर्थ की मानवीय व्याख्या हैं, मूल अरबी पाठ का विकल्प नहीं।'] },
      { id: 'hadith-sources', heading: '7. हदीस स्रोत और संदर्भ', paragraphs: ['सहीह अल-बुख़ारी और HadeethEnc संदर्भ लिंक सहित। जहाँ अरबी दर्जा अलग है (जैसे 65065 और 10877), वहाँ स्पष्ट सूचना दिखाई जाती है।'], link: { label: 'हदीस लाइब्रेरी देखें', route: 'hadith' } },
      { id: 'duas-learning', heading: '8. दैनिक दुआएँ और इस्लामी शिक्षा', paragraphs: ['17 श्रेणियों में 44 दुआएँ व अज़कार और दैनिक आदाब पर 15 सरल पाठ।'], link: { label: 'दुआ व शिक्षा खोलें', route: 'dua' } },
      { id: 'multilingual', heading: '9. बहुभाषी पहुँच', paragraphs: ['अंग्रेज़ी, बंगाली, हिंदी, उर्दू और अरबी समर्थन तथा अरबी/उर्दू में RTL व्यवस्था।'] },
      { id: 'offline', heading: '10. ऑफ़लाइन सुविधाएँ और सीमाएँ', paragraphs: ['ऑफ़लाइन गणना, क़िबला कोण, तस्बीह, बुकमार्क और सहेजी गई सूरहें बिना इंटरनेट काम करती हैं। लाइव ऑडियो के लिए इंटरनेट चाहिए।'] },
      { id: 'free-ad-free', heading: '11. निःशुल्क और विज्ञापन-मुक्त संकल्प', paragraphs: ['यह ऐप पूरी तरह मुफ्त है, इसमें कोई विज्ञापन, सब्सक्रिप्शन या अनिवार्य पंजीकरण नहीं है।'] },
      { id: 'accuracy', heading: '12. सटीकता और सुधार', paragraphs: ['हम 100% त्रुटि-मुक्त होने का दावा नहीं करते। सत्यापित त्रुटियाँ स्पष्ट रूप से चिह्नित की जाती हैं और उपयोगकर्ता रिपोर्ट भेज सकते हैं।'] },
      { id: 'privacy', heading: '13. गोपनीयता और स्थान उपयोग', paragraphs: ['सभी पसंद व बुकमार्क आपके ब्राउज़र में स्थानीय रूप से रहते हैं। स्थान अनुमति वैकल्पिक है।'], link: { label: 'गोपनीयता नीति पढ़ें', route: 'privacy' } },
      { id: 'accessibility', heading: '14. सुगम्यता', paragraphs: ['लाइट/डार्क/सिस्टम थीम, टेक्स्ट स्केल, हाई कंट्रास्ट, कम मोशन और स्थानीय अंक उपलब्ध हैं।'] },
      { id: 'providers', heading: '15. सामग्री प्रदाता और श्रेय', paragraphs: ['QuranEnc.com, HadeethEnc.com, MP3Quran.net, EveryAyah.com, fawazahmed0/hadith-api, Sunnah.com और AlAdhan.com। हम किसी झूठी मान्यता या पुरस्कार का दावा नहीं करते।'], link: { label: 'स्रोत देखें', route: 'sources' } },
      { id: 'contact', heading: '16. संपर्क और प्रतिक्रिया', paragraphs: ['किसी त्रुटि या सुझाव की रिपोर्ट ऐप के अंदर रिपोर्ट विकल्प या सपोर्ट पृष्ठ से भेजें।'], link: { label: 'सपोर्ट खोलें', route: 'support' } },
      { id: 'faq-link', heading: '17. अक्सर पूछे जाने वाले प्रश्न', paragraphs: ['ऐप से जुड़े 35 आम प्रश्नों के स्पष्ट उत्तर देखें।'], link: { label: 'FAQ पढ़ें', route: 'faq' } },
      { id: 'improvements', heading: '18. नवीनतम सुधार', paragraphs: ['बहुभाषी SEO पृष्ठ, विस्तृत About व खोज योग्य FAQ, निरंतर तिलावत, 44 दुआएँ और 15 पाठ।'], link: { label: 'नया क्या है देखें', route: 'whats-new' } },
    ],
  },
  ur: {
    intro:
      'Prayer Clock – Salah Companion ایک مفت اور اشتہارات سے پاک اسلامی ویب ایپ ہے جو مسلمانوں کی روزمرہ عبادت میں مدد کے لیے بنائی گئی ہے۔ ایک ہی جگہ سے نماز کے اوقات دیکھیں، متعدد تراجم کے ساتھ قرآن پڑھیں، تلاوت سنیں، احادیث دیکھیں، روزانہ کی دعائیں سیکھیں، قبلہ رخ معلوم کریں اور ڈیجیٹل تسبیح استعمال کریں۔',
    quickLinksHeading: 'مزید دیکھیں',
    sections: [
      { id: 'about', heading: '1. Prayer Clock کے بارے میں', paragraphs: ['بغیر اکاؤنٹ کے موبائل، ٹیبلیٹ اور ڈیسک ٹاپ پر روزمرہ عبادت کے تمام اہم ٹولز۔'] },
      { id: 'mission', heading: '2. ہمارا مشن', paragraphs: ['مفت، اشتہارات سے پاک، رازداری کا خیال رکھنے والا اور شفاف ذرائع پر مبنی اسلامی پلیٹ فارم فراہم کرنا۔'] },
      { id: 'audience', heading: '3. یہ ایپ کون استعمال کر سکتا ہے', paragraphs: ['مبتدی طلبہ، مختلف زبانوں میں قرآن پڑھنے والے، مسافر اور آف لائن نماز گھڑی چاہنے والے تمام صارفین۔'] },
      { id: 'prayer-times', heading: '4. نماز کے اوقات اور طریقۂ حساب', paragraphs: ['فجر/عشاء کے زاویے اور عصر کے مسلک (معیاری 1× بمقابلہ حنفی 2×) کی وجہ سے اوقات میں جائز فرق ہو سکتا ہے۔ مسجد کی جماعت سے تصدیق ضرور کریں۔'] },
      { id: 'quran-audio', heading: '5. قرآن مطالعہ اور آڈیو', paragraphs: ['114 سورتیں اور 30 پارے، آف لائن محفوظ اور MP3Quran.net / EveryAyah.com سے عربی تلاوت۔ انسانی ریکارڈنگ اور مصنوعی ڈیوائس آواز واضح طور پر الگ دکھائی جاتی ہے۔'], link: { label: 'قرآن ریڈر کھولیں', route: 'quran' } },
      { id: 'quran-translations', heading: '6. قرآنی تراجم', paragraphs: ['تراجم قرآن کے معانی کی انسانی تعبیر ہیں، اصل عربی متن کا نعم البدل نہیں۔'] },
      { id: 'hadith-sources', heading: '7. حدیث کے ذرائع اور حوالے', paragraphs: ['صحیح البخاری اور HadeethEnc مستند حوالوں کے ساتھ۔ جہاں عربی درجہ بندی مختلف ہو (مثلاً 65065 اور 10877) وہاں واضح وضاحت شامل ہے۔'], link: { label: 'حدیث لائبریری دیکھیں', route: 'hadith' } },
      { id: 'duas-learning', heading: '8. روزانہ کی دعائیں اور اسلامی تعلیم', paragraphs: ['17 زمروں میں 44 دعائیں اور روزمرہ آداب کے 15 آسان اسباق۔'], link: { label: 'دعائیں اور تعلیم کھولیں', route: 'dua' } },
      { id: 'multilingual', heading: '9. کثیر لسانی رسائی', paragraphs: ['انگریزی، بنگالی، ہندی، اردو اور عربی میں انٹرفیس اور اردو/عربی کے لیے RTL ترتیب۔'] },
      { id: 'offline', heading: '10. آف لائن سہولیات اور حدود', paragraphs: ['فلکیاتی اوقات، قبلہ زاویہ، تسبیح، بک مارکس اور محفوظ شدہ سورتیں آف لائن دستیاب ہیں۔ لائیو آڈیو کے لیے انٹرنیٹ درکار ہے۔'] },
      { id: 'free-ad-free', heading: '11. مفت اور اشتہارات سے پاک عزم', paragraphs: ['یہ ایپ مکمل طور پر مفت ہے اور اس میں کوئی اشتہار یا لازمی اکاؤنٹ نہیں۔'] },
      { id: 'accuracy', heading: '12. درستگی اور اصلاح', paragraphs: ['ہم 100 فیصد غلطیوں سے پاک ہونے کا دعویٰ نہیں کرتے۔ تصدیق شدہ غلطیوں کی شفاف وضاحت دی جاتی ہے۔'] },
      { id: 'privacy', heading: '13. رازداری اور مقام کا استعمال', paragraphs: ['آپ کی ترجیحات اور بک مارکس براؤزر میں محفوظ رہتے ہیں۔ مقام کی اجازت اختیاری ہے۔'], link: { label: 'رازداری پالیسی پڑھیں', route: 'privacy' } },
      { id: 'accessibility', heading: '14. رسائی کی سہولیات', paragraphs: ['لائٹ/ڈارک/سسٹم تھیم، متن کا سائز، ہائی کنٹراسٹ اور کم اینیمیشن کے اختیارات دستیاب ہیں۔'] },
      { id: 'providers', heading: '15. مواد فراہم کنندگان', paragraphs: ['QuranEnc.com، HadeethEnc.com، MP3Quran.net، EveryAyah.com، fawazahmed0/hadith-api، Sunnah.com اور AlAdhan.com۔ ہم کسی فرضی اعزاز یا رکنیت کا دعویٰ نہیں کرتے۔'], link: { label: 'ذرائع دیکھیں', route: 'sources' } },
      { id: 'contact', heading: '16. رابطہ اور رائے', paragraphs: ['کسی غلطی کی اطلاع رپورٹ آپشن یا سپورٹ صفحے کے ذریعے دیں۔'], link: { label: 'سپورٹ کھولیں', route: 'support' } },
      { id: 'faq-link', heading: '17. عام سوالات', paragraphs: ['ایپ کے بارے میں 35 عملی سوالات اور جوابات دیکھیں۔'], link: { label: 'FAQ پڑھیں', route: 'faq' } },
      { id: 'improvements', heading: '18. حالیہ بہتری', paragraphs: ['کثیر لسانی SEO صفحات، تفصیلی About اور قابل تلاش FAQ، مسلسل تلاوت، 44 دعائیں اور 15 اسباق۔'], link: { label: 'نئی تبدیلیاں دیکھیں', route: 'whats-new' } },
    ],
  },
  ar: {
    intro:
      'Prayer Clock – Salah Companion هو تطبيق ويب إسلامي مجاني وخالٍ من الإعلانات صُمم لمساعدة المسلمين في عبادتهم اليومية. تحقق من مواقيت الصلاة المحلية واقرأ القرآن الكريم مع ترجمات متعددة اللغات واستمع إلى التلاوة وتصفح الأحاديث وتعلم الأذكار اليومية واعرف اتجاه القبلة واستخدم المسبحة الرقمية من منصة واحدة سهلة الوصول.',
    quickLinksHeading: 'استكشف المزيد',
    sections: [
      { id: 'about', heading: '1. عن Prayer Clock – رفيق الصلاة', paragraphs: ['تجمع المنصة أدوات العبادة اليومية في واجهة هادئة تعمل على الهواتف والأجهزة اللوحية والحواسيب دون الحاجة لإنشاء حساب.'] },
      { id: 'mission', heading: '2. رسالتنا', paragraphs: ['توفير أدوات إسلامية بسيطة وشفافة في مصادرها ومحترمة للخصوصية ومتاحة بعدة لغات دون إعلانات أو اشتراكات.'] },
      { id: 'audience', heading: '3. لمن صُمم التطبيق', paragraphs: ['يناسب المبتدئين الباحثين عن آداب يومية واضحة، والقراء متعددي اللغات، والمسافرين، وكل من يفضل ساعة صلاة تعمل دون إنترنت.'] },
      { id: 'prayer-times', heading: '4. مواقيت الصلاة وطرق الحساب', paragraphs: ['تختلف المواقيت باختلاف زوايا الفجر والعشاء ومذهب العصر (الجمهور 1× مقابل الحنفي 2×). يُنصح دائماً بمراجعة مواعيد المسجد المحلي.'] },
      { id: 'quran-audio', heading: '5. قراءة القرآن والصوت', paragraphs: ['جميع السور الـ114 والأجزاء الـ30 مع التلاوة العربية عبر MP3Quran.net وEveryAyah.com، مع تمييز واضح بين التلاوة البشرية وصوت الترجمة المسجل وصوت الجهاز الاصطناعي.'], link: { label: 'افتح قارئ القرآن', route: 'quran' } },
      { id: 'quran-translations', heading: '6. ترجمات القرآن الكريم', paragraphs: ['الترجمات اجتهادات بشرية لنقل المعنى وليست بديلاً عن النص العربي الأصلي.'] },
      { id: 'hadith-sources', heading: '7. مصادر الحديث والمراجع', paragraphs: ['كتب صحيح البخاري وموسوعة الحديث HadeethEnc مع روابط المراجع. تُوضَّح الفروق المعتمدة في الحكم العربي (مثل السجلين 65065 و10877).'], link: { label: 'تصفح مكتبة الحديث', route: 'hadith' } },
      { id: 'duas-learning', heading: '8. الأدعية اليومية والتعليم الإسلامي', paragraphs: ['44 دعاءً وذكراً في 17 قسماً إلى جانب 15 درساً مبسطاً في الآداب اليومية.'], link: { label: 'افتح الأذكار والتعليم', route: 'dua' } },
      { id: 'multilingual', heading: '9. الوصول متعدد اللغات', paragraphs: ['دعم كامل للإنجليزية والبنغالية والهندية والأردية والعربية مع اتجاه RTL للعربية والأردية.'] },
      { id: 'offline', heading: '10. ميزات العمل دون إنترنت وحدودها', paragraphs: ['تعمل الحسابات الفلكية واتجاه القبلة والمسبحة والمفضلة والسور المحفوظة محلياً؛ بينما يتطلب البث الصوتي المباشر اتصالاً بالإنترنت.'] },
      { id: 'free-ad-free', heading: '11. التزامنا بالمجانية وخلو الإعلانات', paragraphs: ['التطبيق مجاني تماماً ولا يحتوي على إعلانات أو اشتراكات أو تسجيل إلزامي.'] },
      { id: 'accuracy', heading: '12. دقة المحتوى والتصحيحات', paragraphs: ['لا ندعي خلو المحتوى المترجم بنسبة 100% من الأخطاء؛ نعرض الملاحظات الموثقة بشفافية ونرحب ببلاغات المستخدمين.'] },
      { id: 'privacy', heading: '13. الخصوصية واستخدام الموقع', paragraphs: ['تبقى الإعدادات والمفضلة محلياً في متصفحك، وإذن الموقع اختياري بالكامل.'], link: { label: 'اقرأ سياسة الخصوصية', route: 'privacy' } },
      { id: 'accessibility', heading: '14. إمكانية الوصول', paragraphs: ['سمات فاتحة وداكنة ونظام، وتحجيم النص، والتباين العالي، وتقليل الحركة، والأرقام المحلية.'] },
      { id: 'providers', heading: '15. مزودو المحتوى وحقوق الإسناد', paragraphs: ['QuranEnc.com وHadeethEnc.com وMP3Quran.net وEveryAyah.com وfawazahmed0/hadith-api وSunnah.com وAlAdhan.com. لا ندعي شهادات أو جوائز أو شراكات رسمية غير موثقة.'], link: { label: 'عرض المصادر', route: 'sources' } },
      { id: 'contact', heading: '16. التواصل والملاحظات', paragraphs: ['للإبلاغ عن أي خطأ أو اقتراح، استخدم خيار الإبلاغ داخل التطبيق أو صفحة الدعم.'], link: { label: 'افتح الدعم', route: 'support' } },
      { id: 'faq-link', heading: '17. الأسئلة الشائعة', paragraphs: ['اطلع على 35 سؤالاً وجواباً عملياً حول خصائص التطبيق.'], link: { label: 'اقرأ الأسئلة الشائعة', route: 'faq' } },
      { id: 'improvements', heading: '18. أحدث التحسينات', paragraphs: ['صفحات SEO متعددة اللغات، وصفحة تعريفية شاملة وأسئلة شائعة قابلة للبحث، وتلاوة متواصلة، و44 دعاءً و15 درساً.'], link: { label: 'شاهد الجديد', route: 'whats-new' } },
    ],
  },
};
