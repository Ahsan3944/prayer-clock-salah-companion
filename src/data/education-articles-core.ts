import { StructuredEducationLesson } from './education-types-phase2';

/**
 * Structured Phase 2 core articles: Six Kalimas (with honest compilation status),
 * Purity & Modesty, and Salah & Worship (including live prayer windows & rakat tables).
 */
export const PHASE2_CORE_ARTICLES: Record<string, StructuredEducationLesson> = {
  // ===== 1. SIX KALIMAS (TRADITIONAL COMPILATION — HONEST FRAMING) =====
  kalima_overview: {
    id: 'kalima_overview',
    title: {
      en: 'About the Six Kalimas — Compilation Status',
      bn: 'ছয় কালিমা পরিচিতি — সংকলন ও উৎস সম্পর্কে',
      hi: 'छह कलिमों का परिचय — संकलन स्थिति',
      ur: 'چھ کلموں کا تعارف — تدوین و حیثیت',
      ar: 'نبذة عن الكلمات الست — حالة التجميع',
    },
    subtitle: {
      en: 'South Asian pedagogical compilation; not a single hadith collection',
      bn: 'দক্ষিণ এশিয়ার ঐতিহ্যগত শিক্ষাক্রম; একক কোনো হাদীস সংকলন নয়',
      hi: 'दक्षिण एशिया की पारंपरिक शिक्षण शैली; एकल हदीस संकलन नहीं',
      ur: 'جنوبی ایشیا کا روایتی تعلیمی نصاب؛ کسی ایک حدیث کا مجموعہ نہیں',
      ar: 'تجميع تعليمي تقليدي في جنوب آسيا وليس حديثاً واحداً',
    },
    grading: 'traditional_compilation',
    sections: [
      {
        title: {
          en: 'Historical Origin & Authenticity',
          bn: 'ঐতিহাসিক উৎস ও প্রামাণিকতা',
          hi: 'ऐतिहासिक स्रोत और प्रामाणिकता',
          ur: 'تاریخی ماخذ اور حیثیت',
          ar: 'الأصل التاريخي والتوثيق',
        },
        body: {
          en: 'The numbered set known as the "Six Kalimas" (Tayyibah, Shahadah, Tamjeed, Tawheed, Istighfar, Radde Kufr) was arranged by South Asian educators to teach foundational Islamic beliefs and remembrance to beginners. It does NOT appear together as a numbered set in the Quran or any single hadith collection, and memorizing all six in this exact order is NOT an obligation of faith.',
          bn: '"ছয় কালিমা" (তাইয়্যিবা, শাহাদাত, তামজীদ, তাওহীদ, ইস্তিগফার, রদ্দে কুফর) ক্রমিক তালিকা হিসেবে কুরআন বা কোনো একক হাদীস গ্রন্থে একসাথে আসেনি। দক্ষিণ এশিয়ার শিক্ষাবিদরা নতুনদের মৌলিক আকীদা ও যিকির শেখানোর জন্য এগুলো সাজিয়েছেন। ক্রমানুসারে ছয়টি মুখস্থ করা ঈমানের আলাদা কোনো ফরজ শর্ত নয়।',
          hi: '"छह कलिमे" एक क्रमांकित सेट के रूप में क़ुरआन या किसी एक हदीस ग्रंथ में साथ नहीं आए हैं। दक्षिण एशिया के शिक्षकों ने बुनियादी अक़ीदा व ज़िक्र सिखाने के लिए इन्हें सजाया है। इन्हें क्रम से याद करना अलग से फ़र्ज़ नहीं है।',
          ur: 'مشہور "چھ کلمے" نمبر وار مجموعے کی شکل میں قرآن یا کسی ایک حدیث میں یکجا نہیں آئے۔ جنوبی ایشیا کے علماء نے بنیادی عقائد و اذکار سکھانے کے لیے انہیں ترتیب دیا۔ ان چھوں کو اسی ترتیب سے یاد کرنا الگ فرض نہیں۔',
          ar: 'ترتيب «الكلمات الست» بهذا العدّ لم يرد مجتمعاً في القرآن ولا في حديث واحد، بل هو تجميع تعليمي في جنوب آسيا لتقريب أصول التوحيد والذكر للمبتدئين، ولا يُعد حفظها بهذا الترتيب فرضاً مستقلاً.',
        },
      },
      {
        title: {
          en: 'Core Creed vs Extended Wording',
          bn: 'মূল আকীদা বনাম প্রসারিত পাঠ',
          hi: 'मूल अक़ीदा बनाम विस्तृत पाठ',
          ur: 'اصل عقیدہ بمقابلہ طویل متن',
          ar: 'أصل العقيدة مقابل الصيغ المطوّلة',
        },
        body: {
          en: 'The core testimonies — La ilaha illallah Muhammadur Rasulullah and Ash-hadu an la ilaha illallah... — express the fundamental Islamic testimony of faith drawn directly from Quranic and authentic prophetic texts. The longer fifth and sixth phrases are compiled devotional texts whose wording varies across regional primers; their verified short roots (like Sayyid al-Istighfar or brief authentic dhikr) remain clearly linked in this app.',
          bn: 'মূল শাহাদাত বাক্যগুলো কুরআন ও সহীহ হাদীসের মৌলিক আকীদার প্রকাশ। তবে পঞ্চম ও ষষ্ঠ কালিমার দীর্ঘ পাঠগুলো আঞ্চলিক কিতাবে কিছুটা ভিন্ন ভিন্ন শব্দে পাওয়া যায়। সহীহ হাদীস থেকে প্রমাণিত ক্ষমা প্রার্থনা ও যিকিরের জন্য সাইয়্যিদুল ইস্তিগফার ও মূল দুআগুলো আলাদাভাবে যুক্ত রয়েছে।',
          hi: 'मूल शहादत क़ुरआन और सहीह हदीस के बुनियादी अक़ीदे से ली गई है। पाँचवें और छठे कलिमे की लंबी इबारतों में क्षेत्रीय किताबों में फ़र्क़ मिलता है।',
          ur: 'بنیادی شہادت قرآن و صحیح حدیث کے عقیدے پر مبنی ہے۔ پانچویں اور چھٹے کلمے کے طویل متن میں علاقائی کتابوں کے درمیان الفاظ کا فرق پایا جاتا ہے۔',
          ar: 'أصل الشهادتين ثابت من الكتاب والسنة، أما الصيغ المطوّلة في الكلمتين الخامسة والسادسة فتختلف ألفاظها بين الكتب التعليمية المحلية.',
        },
      },
    ],
    references: ['Quran 47:19 & 48:29 (core testimony concepts)', 'Sahih al-Bukhari 8 (pillars of Islam)', 'Sahih Muslim 27 (Shahadah)'],
    relatedDuaIds: ['dua_sayyidul_istighfar', 'dua_repentance_short', 'dua_morning_subhanallah_bihamdihi_100'],
    searchKeywords: ['kalima', 'six kalimas', 'tayyibah', 'shahadah', 'কালিমা', 'কলিমা', 'کلمہ'],
  },

  kalima_1_tayyibah: {
    id: 'kalima_1_tayyibah',
    title: {
      en: 'First Kalima — Tayyibah (Pure Word)',
      bn: 'প্রথম কালিমা — তাইয়্যিবা',
      hi: 'पहला कलिमा — तय्यिबा',
      ur: 'پہلا کلمہ — طیبہ',
      ar: 'الكلمة الأولى — الطيبة',
    },
    subtitle: {
      en: 'Core declaration of Tawheed and Messengership',
      bn: 'তাওহীদ ও রিসালাতের মৌলিক ঘোষণা',
      hi: 'तौहीद और रिसालत का बुनियादी ऐलान',
      ur: 'توحید و رسالت کا بنیادی اقرار',
      ar: 'إقرار التوحيد والرسالة',
    },
    grading: 'traditional_compilation',
    gradingNote: {
      en: 'Both halves are firmly established in the Quran (47:19 & 48:29); combining them as "First Kalima Tayyibah" is a teaching convention.',
      bn: 'উভয় অংশই কুরআনে (৪৭:১৯ ও ৪৮:২৯) প্রমাণিত; এগুলোকে "প্রথম কালিমা" নামকরণ করা ঐতিহ্যগত শিক্ষারীতি।',
      hi: 'दोनों हिस्से क़ुरआन (47:19 व 48:29) में साबित हैं; इसे "पहला कलिमा" कहना शिक्षण परंपरा है।',
      ur: 'دونوں اجزاء قرآن (47:19 اور 48:29) سے ثابت ہیں؛ اسے "پہلا کلمہ" کہنا تعلیمی اصطلاح ہے۔',
      ar: 'شطراها ثابتان في القرآن (47:19 و48:29)، أما تسميتها «الكلمة الأولى» فمن باب التعليم التقليدي.',
    },
    arabicText: 'لَا إِلَهَ إِلَّا اللَّهُ مُحَمَّدٌ رَسُولُ اللَّهِ',
    transliteration: {
      en: 'La ilaha illallahu Muhammadur Rasulullah.',
      bn: 'লা ইলাহা ইল্লাল্লাহু মুহাম্মাদুর রাসূলুল্লাহ।',
      hi: 'ला इलाहा इल्लल्लाहु मुहम्मदुर रसूलुल्लाह।',
      ur: 'لا إله إلا الله محمد رسول الله۔',
      ar: 'لَا إِلَهَ إِلَّا اللَّهُ مُحَمَّدٌ رَسُولُ اللَّهِ',
    },
    translation: {
      en: 'There is no deity worthy of worship except Allah; Muhammad is the Messenger of Allah.',
      bn: 'আল্লাহ ছাড়া কোনো সত্য উপাস্য নেই; মুহাম্মদ (সা.) আল্লাহর রাসূল।',
      hi: 'अल्लाह के सिवा कोई इबादत के लायक़ माबूद नहीं; मुहम्मद (स.) अल्लाह के रसूल हैं।',
      ur: 'اللہ کے سوا کوئی معبودِ برحق نہیں؛ محمد ﷺ اللہ کے رسول ہیں۔',
      ar: 'لا معبود بحق إلا الله، ومحمدٌ رسول الله ﷺ.',
    },
    sections: [],
    references: ['Quran 47:19', 'Quran 48:29'],
    searchKeywords: ['kalima 1', 'tayyibah', 'la ilaha illallah', 'তাইয়্যিবা', 'কালিমা'],
  },

  kalima_2_shahadah: {
    id: 'kalima_2_shahadah',
    title: {
      en: 'Second Kalima — Shahadah (Testimony)',
      bn: 'দ্বিতীয় কালিমা — শাহাদাত',
      hi: 'दूसरा कलिमा — शहादत',
      ur: 'دوسرا کلمہ — شہادت',
      ar: 'الكلمة الثانية — الشهادة',
    },
    subtitle: {
      en: 'The testimony of faith affirming worship of Allah alone and Muhammad as His servant & Messenger',
      bn: 'এক আল্লাহর ইবাদত ও মুহাম্মদ (সা.)-এর বান্দা ও রাসূল হওয়ার সাক্ষ্য',
      hi: 'एक अल्लाह की इबादत और मुहम्मद (स.) के बंदे व रसूल होने की गवाही',
      ur: 'اللہ کی وحدانیت اور محمد ﷺ کی عبدیت و رسالت کی گواہی',
      ar: 'شهادة التوحيد والرسالة',
    },
    grading: 'traditional_compilation',
    gradingNote: {
      en: 'This testimony wording is authentically established in Sahih Muslim 234 (recited after Wudu) and across the canonical hadith books.',
      bn: 'এই সাক্ষ্যবাক্যটি সহীহ মুসলিম ২৩৪ (ওজুর পর) সহ প্রামাণিক হাদীস গ্রন্থে সরাসরি প্রমাণিত।',
      hi: 'यह शहादत सहीह मुस्लिम 234 (वुज़ू के बाद) सहित प्रमुख हदीस ग्रंथों में प्रमाणित है।',
      ur: 'یہ شہادت صحیح مسلم 234 (وضو کے بعد) سمیت مستند کتبِ حدیث میں ثابت ہے۔',
      ar: 'صيغة الشهادة ثابتة في صحيح مسلم (234) عقب الوضوء وفي أمهات كتب السنة.',
    },
    arabicText:
      'أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ',
    transliteration: {
      en: 'Ash-hadu an la ilaha illallahu wahdahu la sharika lah, wa ash-hadu anna Muhammadan ‘abduhu wa rasuluh.',
      bn: 'আশহাদু আল লা ইলাহা ইল্লাল্লাহু ওয়াহদাহু লা শারীকা লাহু, ওয়া আশহাদু আন্না মুহাম্মাদান আবদুহু ওয়া রাসূলুহ।',
      hi: 'अश्हदु अल-ला इलाहा इल्लल्लाहु वह्दहु ला शरीका लह, व अश्हदु अन्न मुहम्मदन अब्दुहु व रसूलुह।',
      ur: 'أشهد أن لا إله إلا الله وحده لا شريك له وأشهد أن محمداً عبده ورسوله۔',
      ar: 'أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ',
    },
    translation: {
      en: 'I bear witness that there is no deity worthy of worship except Allah alone, with no partner, and I bear witness that Muhammad is His servant and Messenger.',
      bn: 'আমি সাক্ষ্য দিচ্ছি যে এক আল্লাহ ছাড়া কোনো সত্য উপাস্য নেই, তাঁর কোনো শরীক নেই; এবং আমি সাক্ষ্য দিচ্ছি যে মুহাম্মদ (সা.) তাঁর বান্দা ও রাসূল।',
      hi: 'मैं गवाही देता हूँ कि अल्लाह अकेला है, उसके सिवा कोई माबूद नहीं, उसका कोई साझी नहीं, और मैं गवाही देता हूँ कि मुहम्मद (स.) उसके बंदे और रसूल हैं।',
      ur: 'میں گواہی دیتا ہوں کہ اللہ اکیلا ہے، اس کے سوا کوئی معبود نہیں، اس کا کوئی شریک نہیں، اور میں گواہی دیتا ہوں کہ محمد ﷺ اس کے بندے اور رسول ہیں۔',
      ar: 'أشهد أن لا معبود بحق إلا الله وحده لا شريك له، وأشهد أن محمداً عبده ورسوله.',
    },
    sections: [],
    references: ['Sahih Muslim 234', 'Sahih al-Bukhari 831 (within Tashahhud)'],
    relatedDuaIds: ['dua_after_wudu'],
    searchKeywords: ['kalima 2', 'shahadah', 'testimony', 'শাহাদাত', 'কালিমা'],
  },

  // ===== 2. PURITY & MODESTY =====
  purity_pak_napak: {
    id: 'purity_pak_napak',
    title: {
      en: 'Purity (Taharah / Pak) & Impurity (Najasah / Napak)',
      bn: 'পবিত্রতা (পাক) ও অপবিত্রতা (নাপাক) দূর করার নিয়ম',
      hi: 'पाकीज़गी (पाक) और नापाकी (नजासत) दूर करने के नियम',
      ur: 'طہارت (پاک) اور نجاست (ناپاک) کا بیان',
      ar: 'الطهارة وإزالة النجاسة',
    },
    subtitle: {
      en: 'Distinguishing ritual impurity (hadath) from physical impurity (najasah) and cleaning methods',
      bn: 'হুকমি অপবিত্রতা (হাদাস) ও প্রকৃত অপবিত্রতা (নাজাসাত)-এর পার্থক্য ও পবিত্রতা অর্জন',
      hi: 'हुक्मी नापाकी (हदस) व असली नापाकी (नजासत) का अंतर और सफ़ाई',
      ur: 'حدث (حکمی ناپاکی) اور نجاست (حقیقی ناپاکی) میں فرق اور صفائی',
      ar: 'الفرق بين الحدث والنجاسة وكيفية التطهير',
    },
    grading: 'madhhab_ruling',
    sections: [
      {
        title: {
          en: 'Two Kinds of Purity in Worship',
          bn: 'ইবাদতে দুই ধরনের পবিত্রতা',
          hi: 'इबादत में दो तरह की पाकीज़गी',
          ur: 'عبادت میں طہارت کی دو قسمیں',
          ar: 'نوعا الطهارة في الإسلام',
        },
        body: {
          en: '1) Ritual impurity (Hadath): Minor (requires Wudu) or major (requires Ghusl). 2) Physical impurity (Najasah): Substances such as urine, stool, blood, vomit in large quantity, or intoxicants (fiqh classification varies slightly by school). Prayer requires purity of body, clothing, and the place of prayer.',
          bn: '১) হুকমি অপবিত্রতা (হাদাস): ছোট হাদাস (ওজু প্রয়োজন) ও বড় হাদাস (গোসল প্রয়োজন)। ২) প্রকৃত অপবিত্রতা (নাজাসাত): প্রস্রাব, পায়খানা, রক্ত ইত্যাদি। নামাজের জন্য শরীর, পোশাক ও নামাজের স্থান পাক হওয়া আবশ্যক।',
          hi: '1) हुक्मी नापाकी (हदस): छोटी (वुज़ू ज़रूरी) व बड़ी (ग़ुस्ल ज़रूरी)। 2) असली नापाकी (नजासत): पेशाब, पाखाना, खून आदि। नमाज़ के लिए बदन, कपड़े और जगह का पाक होना ज़रूरी है।',
          ur: '1) حدث: چھوٹا (وضو لازم) اور بڑا (غسل لازم)۔ 2) نجاست: پیشاب، پاخانہ، خون وغیرہ۔ نماز کے لیے بدن، لباس اور جگہ کا پاک ہونا شرط ہے۔',
          ar: '1) الطهارة من الحدث (الأصغر بالوضوء والأكبر بالغسل). 2) الطهارة من النجاسة في البدن والثوب ومكان الصلاة.',
        },
      },
      {
        title: {
          en: 'Removing Physical Impurity',
          bn: 'নাপাকি দূর করার পদ্ধতি',
          hi: 'नापाकी साफ़ करने का तरीका',
          ur: 'نجاست دور کرنے کا طریقہ',
          ar: 'طرق إزالة النجاسة',
        },
        body: {
          en: 'Wash visible impurity with clean water until its color, smell, and taste disappear. If impurity dries without a visible trace, wash the affected area thoroughly (commonly three times with wringing in Hanafi fiqh for absorbent cloth). Remember the bathroom entry and exit duas linked below.',
          bn: 'দৃশ্যমান নাপাকি পরিষ্কার পানি দিয়ে ততক্ষণ ধুতে হবে যতক্ষণ তার রঙ, গন্ধ ও স্বাদ দূর না হয়। হানাফি ফিকহে কাপড়ে অদৃশ্য নাপাকি তিনবার ধুয়ে নিংড়ানোর নিয়ম প্রচলিত। বাথরুমে প্রবেশ ও বের হওয়ার দুআ নিচে সংযুক্ত আছে।',
          hi: 'दिखने वाली नापाकी को साफ़ पानी से रंग, गंध व स्वाद हटने तक धोएँ। हनफ़ी फ़िक़्ह में कपड़े को तीन बार धोकर निचोड़ना प्रसिद्ध है।',
          ur: 'نظر آنے والی نجاست کو رنگ، بو اور ذائقہ ختم ہونے تک پاک پانی سے دھوئیں؛ حنفی فقہ میں کپڑے کو تین بار دھو کر نچوڑنے کا طریقہ معروف ہے۔',
          ar: 'تُزال النجاسة بغسلها بالماء الطهور حتى يزول أثرها من لون أو ريح أو طعم، مع مراعاة تفاصيل كل مذهب في النجاسة الحكمية.',
        },
      },
    ],
    references: ['Quran 74:4', 'Quran 5:6', 'Sahih Muslim 223 ("Purification is half of faith")'],
    relatedDuaIds: ['dua_entering_bathroom', 'dua_leaving_bathroom'],
    searchKeywords: ['pak', 'napak', 'taharah', 'najasah', 'impurity', 'cleanliness', 'পাক', 'নাপাক', 'পবিত্রতা'],
  },

  purity_wudu_guide: {
    id: 'purity_wudu_guide',
    title: {
      en: 'Wudu (Ablution) — Description, Types, Steps & Invalidators',
      bn: 'ওজু — বিবরণ, প্রকারভেদ, ধাপ ও ওজু ভঙ্গের কারণ',
      hi: 'वुज़ू — विवरण, प्रकार, कदम और वुज़ू टूटने के कारण',
      ur: 'وضو — تفصیل، اقسام، طریقہ اور نواقضِ وضو',
      ar: 'الوضوء — صفته وأنواعه وفروضه ونواقضه',
    },
    subtitle: {
      en: 'Obligatory (Fard) pillars vs Sunnah steps, plus school notes',
      bn: 'ওজুর ফরজ, সুন্নাত ধাপ, প্রকারভেদ এবং মাযহাবগত নোট',
      hi: 'वुज़ू के फ़र्ज़, सुन्नत कदम और मज़हबी अंतर',
      ur: 'وضو کے فرائض، سنت طریقے اور فقہی نوٹ',
      ar: 'فرائض الوضوء وسننه ونواقضه مع بيان المذاهب',
    },
    grading: 'quran',
    schoolNote: {
      en: 'Quran 5:6 establishes 4 core acts (face, arms with elbows, wiping head, feet with ankles). Hanafi fiqh treats those 4 as fard and order/niyyah as sunnah mu’akkadah; Shafi‘i & Hanbali include intention & sequential order as obligatory.',
      bn: 'সূরা মায়িদাহ (৫:৬)-এ ওজুর ৪টি মূল ফরজ বর্ণিত: মুখ ধোয়া, কনুইসহ হাত ধোয়া, মাথা মাসেহ এবং টাখনুসহ পা ধোয়া। হানাফি মতে এই ৪টি ফরজ; শাফেয়ী ও হাম্বলি মতে নিয়ত ও ধারাবাহিকতাও (তারতীব) ফরজ।',
      hi: 'क़ुरआन 5:6 में 4 बुनियादी फ़र्ज़ हैं: चेहरा, कुहनियों समेत हाथ, सिर का मसह और टखनों समेत पैर। शाफ़ई व हंबली में नीयत और क्रम भी फ़र्ज़ हैं।',
      ur: 'قرآن 5:6 میں 4 بنیادی فرائض ہیں: چہرہ، کہنیوں سمیت ہاتھ، سر کا مسح اور ٹخنوں سمیت پاؤں۔ شافعی و حنبلی مسلک میں نیت اور ترتیب بھی فرض ہیں۔',
      ar: 'الآية (المائدة: 6) ذكرت الأركان الأربعة؛ يعدّها الحنفية فروضاً، ويضيف الشافعية والحنابلة النية والترتيب كركنين.',
    },
    sections: [
      {
        title: {
          en: 'Step-by-Step Sunnah Order',
          bn: 'সুন্নাত অনুসারে ধারাবাহিক ধাপসমূহ',
          hi: 'सुन्नत के अनुसार क्रमबद्ध तरीके',
          ur: 'مسنون ترتیب',
          ar: 'صفة الوضوء المرتّبة',
        },
        body: {
          en: 'Make intention in the heart and say Bismillah. Avoid wasting water even beside a flowing river.',
          bn: 'অন্তরে নিয়ত করে বিসমিল্লাহ বলুন। প্রবাহমান নদীর পাশেও পানির অপচয় করবেন না।',
          hi: 'दिल में नीयत करें और बिस्मिल्लाह कहें। पानी बर्बाद न करें।',
          ur: 'دل میں نیت کریں اور بسم اللہ پڑھیں۔ پانی کے اسراف سے بچیں۔',
          ar: 'انوِ بقلبك وسمِّ الله، واقتصد في الماء ولو كنت على نهر جارٍ.',
        },
        bullets: [
          { en: 'Wash both hands up to the wrists (3×).', bn: 'কবজি পর্যন্ত উভয় হাত ধোয়া (৩ বার)।', hi: 'कलाई तक दोनों हाथ धोना (3 बार)।', ur: 'دونوں ہاتھ گٹوں تک دھونا (3 بار)۔', ar: 'غسل الكفين ثلاثاً.' },
          { en: 'Rinse mouth thoroughly (3×) and clean nose (3×).', bn: 'কুলি করা (৩ বার) ও নাকে পানি দিয়ে পরিষ্কার করা (৩ বার)।', hi: 'कुल्ली करना (3 बार) और नाक साफ़ करना (3 बार)।', ur: 'کلی کرنا اور ناک میں پانی ڈالنا (3، 3 بار)۔', ar: 'المضمضة والاستنشاق ثلاثاً.' },
          { en: 'Wash the entire face (hairline to chin, ear to ear) (3×).', bn: 'সম্পূর্ণ মুখমণ্ডল ধোয়া (৩ বার) [ফরজ]।', hi: 'पूरा चेहरा धोना (3 बार) [फ़र्ज़]।', ur: 'پورا چہرہ دھونا (3 بار) [فرض]۔', ar: 'غسل الوجه كاملاً ثلاثاً [فرض].' },
          { en: 'Wash right arm then left arm including elbows (3×).', bn: 'কনুইসহ ডান ও বাম হাত ধোয়া (৩ বার) [ফরজ]।', hi: 'कुहनियों समेत दायाँ फिर बायाँ हाथ धोना (3 बार) [फ़र्ज़]।', ur: 'کہنیوں سمیت دایاں پھر بایاں ہاتھ دھونا (3 بار) [فرض]۔', ar: 'غسل اليدين إلى المرفقين ثلاثاً [فرض].' },
          { en: 'Wipe (Masah) the head with wet hands once (plus ears as Sunnah).', bn: 'ভেজা হাতে মাথা মাসেহ করা (কানসহ সুন্নাত) [ফরজ]।', hi: 'गीले हाथों से सिर का मसह करना (कान सहित सुन्नत) [फ़र्ज़]।', ur: 'تر ہاتھوں سے سر کا مسح کرنا [فرض]۔', ar: 'مسح الرأس والأذنين مرة واحدة [فرض].' },
          { en: 'Wash right foot then left foot including ankles (3×).', bn: 'টাখনুসহ ডান ও বাম পা ধোয়া (৩ বার) [ফরজ]।', hi: 'टखनों समेत दायाँ फिर बायाँ पैर धोना (3 बार) [फ़र्ज़]।', ur: 'ٹخنوں سمیت دایاں پھر بایاں پاؤں دھونا (3 بار) [فرض]۔', ar: 'غسل الرجلين إلى الكعبين ثلاثاً [فرض].' },
        ],
      },
      {
        title: {
          en: 'Common Invalidators of Wudu',
          bn: 'ওজু ভঙ্গের প্রধান কারণসমূহ',
          hi: 'वुज़ू टूटने के मुख्य कारण',
          ur: 'وضو ٹوٹنے کے اہم اسباب',
          ar: 'أهم نواقض الوضوء',
        },
        body: {
          en: 'Natural exits (urine, stool, passing wind), deep sleep where self-awareness is lost, unconsciousness/intoxication. Additional school-specific cases include flowing blood/mouthful vomit (Hanafi) or direct skin contact with private parts (Shafi‘i/Hanbali).',
          bn: 'পায়খানা, প্রস্রাব, বায়ু নিঃসরণ, চেতনা হারানো গভীর ঘুম, অজ্ঞান হওয়া বা নেশাগ্রস্ততা। মাযহাবভেদে অতিরিক্ত কারণ: শরীর থেকে প্রবাহমান রক্ত বা মুখভর্তি বমি (হানাফি), অথবা লজ্জাস্থান স্পর্শ (শাফেয়ী/হাম্বলি)।',
          hi: 'पेशाब, पाखाना, हवा खारिज होना, गहरी नींद, बेहोशी। मज़हब के अनुसार अतिरिक्त कारण: बहता खून/मुँह भर उल्टी (हनफ़ी) या शर्मगाह छूना (शाफ़ई/हंबली)।',
          ur: 'پیشاب، پاخانہ، ریح، گہری نیند، بے ہوشی۔ فقہی فرق کے ساتھ: بہتا خون یا منہ بھر قے (حنفی)، شرمگاہ کا براہِ راست چھونا (شافعی/حنبلی)۔',
          ar: 'الخارج من السبيلين، النوم المستغرق، زوال العقل؛ وتختلف المذاهب في خروج الدم والقيء (الحنفية) ومس الفرج (الشافعية والحنابلة).',
        },
      },
    ],
    references: ['Quran 5:6', 'Sahih al-Bukhari 159', 'Sahih Muslim 234 (Dua after Wudu)'],
    relatedDuaIds: ['dua_after_wudu'],
    searchKeywords: ['wudu', 'ablution', 'fard', 'sunnah', 'invalidators', 'ওজু', 'অজু', 'وضو'],
  },

  purity_tayammum_guide: {
    id: 'purity_tayammum_guide',
    title: {
      en: 'Tayammum (Dry Purification) — Conditions, Intention & Steps',
      bn: 'তায়াম্মুম — বিবরণ, শর্ত, নিয়ত ও পালনের নিয়ম',
      hi: 'तयम्मुम — विवरण, शर्तें, नीयत और तरीका',
      ur: 'تیمم — تعارف، شرائط، نیت اور طریقہ',
      ar: 'التيمم — شروطه ونيته وصفته',
    },
    subtitle: {
      en: 'Permissible substitute when water is unavailable or harmful to use',
      bn: 'পানি না পাওয়া গেলে বা ব্যবহারে ক্ষতির আশঙ্কা থাকলে বৈধ বিকল্প',
      hi: 'पानी न मिलने या इस्तेमाल से नुक़सान के डर पर जायज़ विकल्प',
      ur: 'پانی نہ ملنے یا استعمال سے نقصان کے اندیشے پر شرعی متبادل',
      ar: 'بديل شرعي عند فقد الماء أو العجز عن استعماله',
    },
    grading: 'quran',
    sections: [
      {
        title: {
          en: 'When Allowed & Method',
          bn: 'কখন বৈধ ও পালনের পদ্ধতি',
          hi: 'कब जायज़ है और तरीका',
          ur: 'جواز اور طریقہ',
          ar: 'متى يشرع وكيفية أدائه',
        },
        body: {
          en: 'Allowed when clean water cannot be found after reasonable effort, or when using water risks illness or worsening a wound. Intention is in the heart (to purify oneself for Salah). Strike clean earth/dust/stone surface lightly with both palms, blow off excess dust, wipe the face once, then wipe both hands/wrists (or up to elbows per Hanafi/Shafi‘i schools — check school detail below).',
          bn: 'চেষ্টা করেও পানি না পাওয়া গেলে বা অসুস্থতা/ক্ষতের কারণে পানি ব্যবহার ক্ষতিকর হলে তায়াম্মুম বৈধ। অন্তরে পবিত্রতার নিয়ত করে পবিত্র মাটি বা ধুলাবালিযুক্ত পৃষ্ঠে দুই হাতের তালু আলতোভাবে মেরে অতিরিক্ত ধুলো ঝেড়ে মুখমণ্ডল একবার এবং দুই হাত (কনুই পর্যন্ত হানাফি/শাফেয়ী; কবজি পর্যন্ত হাম্বলি ও সহীহ বুখারী ৩৩৮) মাসেহ করুন।',
          hi: 'पानी न मिलने या बीमारी के डर से तयम्मुम जायज़ है। दिल में नीयत कर साफ़ मिट्टी पर दोनों हथेलियाँ मारें, चेहरा और हाथ (मज़हब अनुसार कलाई या कुहनी तक) मसह करें।',
          ur: 'پانی نہ ملنے یا بیماری کے اندیشے پر تیمم جائز ہے۔ دل میں نیت کر کے پاک مٹی پر ہاتھ ماریں، چہرہ اور ہاتھ (حنفی/شافعی میں کہنیوں تک، حنبلی میں گٹوں تک) مسح کریں۔',
          ar: 'يُباح عند فقد الماء أو الضرر؛ يُنوى بالقلب، ثم يُضرب الصعيد الطاهر بالكفين ويُمسح الوجه والكفان (إلى المرفقين عند الحنفية والشافعية، وإلى الكوعين عند الحنابلة).',
        },
      },
    ],
    references: ['Quran 4:43 & 5:6', 'Sahih al-Bukhari 338'],
    searchKeywords: ['tayammum', 'dry ablution', 'তায়াম্মুম', 'تیمم'],
  },

  purity_ghusl_guide: {
    id: 'purity_ghusl_guide',
    title: {
      en: 'Ghusl (Ritual Bath) — Types & Obligatory (Fard) Method',
      bn: 'গোসল — প্রকারভেদ ও ফরজ গোসলের নিয়ম',
      hi: 'ग़ुस्ल — प्रकार और फ़र्ज़ ग़ुस्ल का तरीका',
      ur: 'غسل — اقسام اور فرض غسل کا طریقہ',
      ar: 'الغسل — أنواعه وصفة الغسل الواجب',
    },
    subtitle: {
      en: 'Obligatory causes, Sunnah baths, and Hanafi/majority pillars',
      bn: 'ফরজ ও সুন্নাত গোসলের ক্ষেত্রসমূহ ও পালনের সঠিক ধাপ',
      hi: 'फ़र्ज़ व सुन्नत ग़ुस्ल के अवसर और सही कदम',
      ur: 'فرض و سنت غسل کے مواقع اور درست طریقہ',
      ar: 'موجبات الغسل والأغسال المسنونة والفرائض',
    },
    grading: 'madhhab_ruling',
    sections: [
      {
        title: {
          en: 'Types of Ghusl',
          bn: 'গোসলের প্রকারভেদ',
          hi: 'ग़ुस्ल के प्रकार',
          ur: 'غسل کی اقسام',
          ar: 'أنواع الغسل',
        },
        body: {
          en: 'Obligatory (Fard): After sexual intercourse, seminal emission (while awake or sleeping), completion of menstruation (hayd) or postpartum bleeding (nifas), and upon accepting Islam (majority view). Recommended (Sunnah): Before Jumuah, Eid prayers, entering Ihram, and after washing a deceased person.',
          bn: 'ফরজ গোসল: সহবাস, স্বপ্নদোষ বা বীর্যপাত, ঋতুস্রাব (হায়েজ) ও প্রসবোত্তর রক্তপাত (নিফাস) শেষ হলে। সুন্নাত গোসল: জুমা ও ঈদের নামাজের আগে, ইহরামের সময় ও মৃতকে গোসল দেওয়ার পর।',
          hi: 'फ़र्ज़ ग़ुस्ल: सोहबत, एहतेलाम, हैज़ व निफ़ास खत्म होने पर। सुन्नत: जुमा, ईद, एहराम से पहले।',
          ur: 'فرض غسل: صحبت، احتلام، حیض و نفاس کے بعد۔ سنت: جمعہ، عیدین، احرام سے پہلے۔',
          ar: 'الغسل الواجب: الجنابة والحيض والنفاس؛ والمسنون: للجمعة والعيدين والإحرام.',
        },
      },
      {
        title: {
          en: 'Obligatory Acts (Hanafi vs Majority)',
          bn: 'ফরজ গোসলের মূল কাজ',
          hi: 'फ़र्ज़ ग़ुस्ल के मुख्य काम',
          ur: 'غسل کے فرائض',
          ar: 'فرائض الغسل',
        },
        body: {
          en: 'Hanafi fiqh specifies 3 obligations: (1) Thoroughly rinsing the mouth, (2) thoroughly rinsing the nose, and (3) pouring water over the entire body including hair roots so no dry spot remains. Majority schools (Shafi‘i/Maliki/Hanbali) emphasize intention in the heart and washing the whole body thoroughly.',
          bn: 'হানাফি ফিকহে ৩টি ফরজ: (১) ভালোভাবে কুলি করা, (২) নাকে পানি দেওয়া এবং (৩) চুলের গোড়াসহ সম্পূর্ণ শরীরে পানি পৌঁছানো। অন্য মাযহাবগুলোতে অন্তরের নিয়তসহ পুরো শরীরে পানি পৌঁছানো মূল ফরজ।',
          hi: 'हनफ़ी फ़िक़्ह में 3 फ़र्ज़ हैं: (1) कुल्ली करना, (2) नाक में पानी डालना, (3) पूरे बदन पर पानी बहाना। बाक़ी मज़हबों में नीयत और पूरे बदन का धोना मुख्य है।',
          ur: 'حنفی فقہ میں 3 فرائض ہیں: (1) کلی کرنا، (2) ناک میں پانی ڈالنا، (3) تمام بدن پر پانی بہانا۔ دیگر مذاہب میں نیت اور تمام بدن دھونا فرض ہے۔',
          ar: 'عند الحنفية 3 فرائض: المضمضة والاستنشاق وتعميم البدن بالماء؛ وعند الجمهور النية وتعميم البدن بالماء.',
        },
      },
    ],
    references: ['Quran 4:43 & 5:6', 'Sahih al-Bukhari 248', 'Sahih Muslim 316'],
    searchKeywords: ['ghusl', 'fard ghusl', 'bath', 'গোসল', 'ফরজ গোসল', 'غسل'],
  },

  purity_masah_guide: {
    id: 'purity_masah_guide',
    title: {
      en: 'Masah (Wiping) Over Head & Leather Socks / Footwear',
      bn: 'মাসেহ — মাথা ও চামড়ার মোজা/খুফফাইনের নিয়ম',
      hi: 'मसह — सिर और चमड़े के मोज़ों (ख़ुफ़्फ़ैन) पर नियम',
      ur: 'مسح — سر اور موزوں (خفین) کا بیان',
      ar: 'المسح على الرأس والخفين',
    },
    subtitle: {
      en: 'Conditions and durations for residents vs travellers',
      bn: 'মুকিম ও মুসাফিরের জন্য সময়সীমা ও শর্তাবলী',
      hi: 'मुक़ीम और मुसाफ़िर के लिए अवधि और शर्तें',
      ur: 'مقیم اور مسافر کے لیے مدت اور شرائط',
      ar: 'شروط المسح ومدته للمقيم والمسافر',
    },
    grading: 'madhhab_ruling',
    sections: [
      {
        title: {
          en: 'Duration & Conditions (Khuffayn)',
          bn: 'শর্ত ও সময়সীমা',
          hi: 'शर्तें और अवधि',
          ur: 'شرائط اور مدت',
          ar: 'المدة والشروط',
        },
        body: {
          en: 'Put on valid leather socks (khuffayn) or sturdy opaque socks while in a state of complete Wudu. Residents may wipe over them for 1 day and night (24 hours) and travellers for 3 days and nights (72 hours) starting from the first break of Wudu after wearing them (Sahih Muslim 276). Wipe once over the upper surface of each foot.',
          bn: 'পূর্ণ ওজু অবস্থায় মোজা পরলে মুকিম ব্যক্তি ১ দিন ১ রাত (২৪ ঘণ্টা) এবং মুসাফির ব্যক্তি ৩ দিন ৩ রাত (৭২ ঘণ্টা) পায়ের ওপর মাসেহ করতে পারেন (সহীহ মুসলিম ২৭৬)। পায়ের উপরের ভাগে একবার ভেজা হাত বুলানোই সুন্নাহ।',
          hi: 'वुज़ू की हालत में मोज़े पहनने पर मुक़ीम 24 घंटे और मुसाफ़िर 72 घंटे तक ऊपर से मसह कर सकते हैं (सहीह मुस्लिम 276)।',
          ur: 'وضو کی حالت میں موزے پہننے پر مقیم 24 گھنٹے اور مسافر 72 گھنٹے تک مسح کر سکتا ہے (صحیح مسلم 276)۔',
          ar: 'إذا لُبسا على طهارة كاملة يمسح المقيم يوماً وليلة (24 ساعة) والمسافر ثلاثة أيام بلياليها (72 ساعة) (صحيح مسلم 276).',
        },
      },
    ],
    references: ['Sahih Muslim 276', 'Sahih al-Bukhari 206'],
    searchKeywords: ['masah', 'khuff', 'socks', 'wiping', 'মাসেহ', 'মোজা', 'مسح'],
  },

  purity_modesty_clothing: {
    id: 'purity_modesty_clothing',
    title: {
      en: 'Modesty, Awrah & Clothing of Men and Women',
      bn: 'পর্দা, সতর ও নারী-পুরুষের শালীন পোশাক',
      hi: 'पर्दा, सतर और पुरुष व महिलाओं का शालीन लिबास',
      ur: 'پردہ، ستر اور مرد و خواتین کا باوقار لباس',
      ar: 'الحياء والعورة ولباس الرجال والنساء',
    },
    subtitle: {
      en: 'Quranic principles of dignity, lowering the gaze, and modest dress',
      bn: 'দৃষ্টি অবনত রাখা, সতর ও শালীন পোশাকের কুরআনী মূলনীতি',
      hi: 'निगाह नीची रखने, सतर और शालीन लिबास के क़ुरआनी उसूल',
      ur: 'نگاہ نیچی رکھنے، ستر اور باوقار لباس کے قرآنی اصول',
      ar: 'الأسس القرآنية لغض البصر وستر العورة واللباس المحتشم',
    },
    grading: 'quran',
    schoolNote: {
      en: 'All four Sunni schools agree on covering the body modestly for both men (commonly navel to knee) and women (whole body except face and hands per majority, with scholarly differences regarding face-veil/niqab). Clothing should be loose, non-transparent, and dignified.',
      bn: 'চার মাযহাবই শালীন পোশাকের ওপর একমত: পুরুষের সতর সাধারণত নাভি থেকে হাঁটু পর্যন্ত; নারীদের ক্ষেত্রে অধিকাংশ মতে মুখমণ্ডল ও কবজি পর্যন্ত হাত ব্যতীত সম্পূর্ণ শরীর ঢেকে রাখা আবশ্যক (নিকাব নিয়ে আলেমদের মতভেদ রয়েছে)। পোশাক ঢিলেঢালা ও অস্বচ্ছ হওয়া চাই।',
      hi: 'चारों मज़हबों में पुरुषों का सतर नाफ़ से घुटने तक और महिलाओं के लिए चेहरा व हथेलियों को छोड़कर पूरा शरीर ढंकना (नक़ाब में राय का अंतर है) वर्णित है।',
      ur: 'چاروں مذاہب کے مطابق مرد کا ستر ناف سے گھٹنے تک اور عورت کا ستر چہرہ اور ہتھیلیوں کے سوا پورا بدن ہے (نقاب میں فقہی اختلاف ہے)۔',
      ar: 'يتفق الفقهاء على وجوب ستر العورة: للرجل ما بين السرة والركبة، وللمرأة جميع البدن عدا الوجه والكفين عند الجمهور (مع خلاف معتبر في النقاب).',
    },
    sections: [
      {
        title: {
          en: 'Mutual Responsibility & Dignity',
          bn: 'উভয়ের দায়িত্ব ও মর্যাদা',
          hi: 'आपसी ज़िम्मेदारी और सम्मान',
          ur: 'باہمی ذمہ داری اور وقار',
          ar: 'المسؤولية المشتركة والوقار',
        },
        body: {
          en: 'Quran 24:30 addresses men first to lower their gaze and guard modesty, followed by Quran 24:31 addressing women. Modesty encompasses speech, behavior, humility, and respectful treatment of others — not clothing alone.',
          bn: 'সূরা নূর (২৪:৩০)-এ প্রথমে পুরুষদের দৃষ্টি সংযত ও লজ্জাস্থান হেফাজতের নির্দেশ দেওয়া হয়েছে এবং পরে (২৪:৩১)-এ নারীদের পর্দার নির্দেশ এসেছে। পর্দা শুধু পোশাক নয়; আচরণ, কথা ও বিনয়ের সমন্বয়।',
          hi: 'सूरह नूर (24:30) में पहले पुरुषों और फिर (24:31) में महिलाओं को निगाह व शर्मगाह की हिफ़ाज़त का हुक्म दिया गया है।',
          ur: 'سورہ نور (24:30) میں پہلے مردوں اور پھر (24:31) میں خواتین کو نگاہ نیچی رکھنے اور حیا کا حکم دیا گیا ہے۔',
          ar: 'بدأ القرآن (النور: 30) بأمر المؤمنين بغض البصر وحفظ الفرج، ثم وجّه المؤمنات (النور: 31) بذات الأدب مع الستر.',
        },
      },
    ],
    references: ['Quran 24:30–31', 'Quran 33:59', 'Quran 7:26'],
    relatedDuaIds: ['dua_wearing_clothes', 'dua_wearing_new_garment'],
    searchKeywords: ['modesty', 'purdah', 'hijab', 'awrah', 'clothing', 'পর্দা', 'সতর', 'শালীনতা'],
  },

  // ===== 3. SALAH & WORSHIP =====
  salah_prerequisites_terms: {
    id: 'salah_prerequisites_terms',
    title: {
      en: 'Salah Prerequisites, Terminology & Intention',
      bn: 'নামাজের শর্তাবলী, পরিভাষা ও নিয়ত',
      hi: 'नमाज़ की शर्तें, शब्दावली और नीयत',
      ur: 'نماز کی شرائط، اصطلاحات اور نیت',
      ar: 'شروط الصلاة ومصطلحاتها والنية',
    },
    subtitle: {
      en: 'Ordered conditions before prayer, key terms (Fard/Wajib/Sunnah/Nafl), and heart-based intention',
      bn: 'নামাজ শুরুর পূর্বশর্ত, ফরজ/ওয়াজিব/সুন্নাত/নফল পরিভাষা এবং অন্তরের নিয়ত',
      hi: 'नमाज़ की पूर्व शर्तें, फ़र्ज़/वाजिब/सुन्नत/नफ़्ल और दिल की नीयत',
      ur: 'شرائطِ نماز، فرض/واجب/سنت/نفل اور قلبی نیت',
      ar: 'الشروط القبلية والمصطلحات الفقهية وحقيقة النية',
    },
    grading: 'madhhab_ruling',
    sections: [
      {
        title: {
          en: 'Six Pre-Conditions (Shurut)',
          bn: 'নামাজের পূর্বশর্তসমূহ',
          hi: 'नमाज़ की मुख्य शर्तें',
          ur: 'نماز کی شرائط',
          ar: 'شروط صحة الصلاة',
        },
        body: {
          en: 'Before standing for Salah, ensure: (1) Purity of body, clothing & place, (2) Wudu (or Ghusl/Tayammum if needed), (3) Covering Awrah, (4) Entering of the prayer’s prescribed time, (5) Facing the Qibla toward Makkah, and (6) Sincere intention (Niyyah) in the heart.',
          bn: 'নামাজ শুরুর আগে নিশ্চিত করুন: (১) শরীর, পোশাক ও স্থান পবিত্র, (২) ওজু/গোসল/তায়াম্মুম সম্পন্ন, (৩) সতর ঢাকা, (৪) নামাজের ওয়াক্ত হওয়া, (৫) কিবলামুখী হওয়া এবং (৬) অন্তরে নিয়ত থাকা।',
          hi: 'नमाज़ से पहले: (1) पाकीज़गी, (2) वुज़ू, (3) सतर ढंकना, (4) वक़्त होना, (5) क़िबला रुख़ और (6) दिल में नीयत।',
          ur: 'نماز سے قبل: (1) طہارت، (2) وضو، (3) ستر پوشی، (4) وقت کا داخل ہونا، (5) استقبالِ قبلہ اور (6) دل کی نیت۔',
          ar: 'الطهارة من الحدث والخبث، وستر العورة، ودخول الوقت، واستقبال القبلة، والنية في القلب.',
        },
      },
      {
        title: {
          en: 'Intention (Niyyah) Is in the Heart',
          bn: 'নিয়ত অন্তরের কাজ',
          hi: 'नीयत दिल का अमल है',
          ur: 'نیت دل کا عمل ہے',
          ar: 'النية محلها القلب',
        },
        body: {
          en: 'Niyyah is your internal awareness of which prayer you are offering for Allah alone (e.g., 2 rakats Fard of Fajr). Speaking a fixed Arabic formula aloud is NOT obligatory — and no fixed Arabic verbal niyyah is narrated from the Prophet ﷺ.',
          bn: 'নিয়ত অর্থ অন্তরে আল্লাহর সন্তুষ্টির জন্য কোন নামাজ পড়ছেন তা স্থির করা (যেমন ফজরের ২ রাকাত ফরজ)। মুখে আরবি কোনো নির্দিষ্ট বাক্য বলা ফরজ বা আবশ্যক নয়।',
          hi: 'नीयत दिल से इरादा करने का नाम है। ज़बान से कोई तयशुदा अरबी जुमला बोलना फ़र्ज़ या नबी (स.) से ज़रूरी नहीं।',
          ur: 'نیت دل کے ارادے کا نام ہے۔ زبان سے کوئی مخصوص عربی الفاظ کہنا لازم یا واجب نہیں۔',
          ar: 'النية محلها القلب بقصد الصلاة المعينة لله تعالى، ولا يُشترط التلفظ بصيغة عربية مخصوصة.',
        },
      },
    ],
    references: ['Sahih al-Bukhari 1 ("Actions are by intentions")', 'Quran 4:103'],
    searchKeywords: ['prerequisites', 'conditions', 'niyyah', 'intention', 'fard', 'wajib', 'sunnah', 'nafl', 'শর্ত', 'নিয়ত'],
  },

  prayer_times_guide: {
    id: 'prayer_times_guide',
    title: {
      en: 'Five Daily Prayers — Start, End, Preferred Times & School Differences',
      bn: 'পাঁচ ওয়াক্ত নামাজের সময় — শুরু, শেষ, মুস্তাহাব ও মাযহাবগত পার্থক্য',
      hi: 'पाँचों नमाज़ों के समय — शुरू, अंत, मुस्तहब व मज़हबी अंतर',
      ur: 'پانچوں نمازوں کے اوقات — آغاز، اختتام اور فقہی فرق',
      ar: 'مواقيت الصلوات الخمس والوقت المستحب وفروق المذاهب',
    },
    subtitle: {
      en: 'Linked directly to your live local calculated timings below',
      bn: 'নিচে আপনার বর্তমান অবস্থানের লাইভ নামাজের সময়সূচির সাথে সংযুক্ত',
      hi: 'नीचे आपके स्थानीय लाइव समय से सीधे जुड़ा हुआ',
      ur: 'ذیل میں آپ کے مقامی لائیو اوقات کے ساتھ منسلک',
      ar: 'مرتبط مباشرةً بمواقيت الصلاة المحلية اليوم أدناه',
    },
    grading: 'madhhab_ruling',
    showLivePrayerTimes: true,
    sections: [
      {
        title: {
          en: 'Asr School & Calculation Differences',
          bn: 'আসর মাযহাব ও হিসাব পদ্ধতির পার্থক্য',
          hi: 'अस्र मज़हब और गणना विधि के अंतर',
          ur: 'عصر کے مسلکی اور حسابی فرق',
          ar: 'اختلاف وقت العصر وطرق الحساب',
        },
        body: {
          en: 'Standard (Shafi‘i / Maliki / Hanbali): Asr begins when an object’s shadow equals 1× its height (plus noon shadow). Hanafi: Asr begins when the shadow equals 2× its height (plus noon shadow). Fajr and Isha twilight angles also vary by calculation authority (e.g., MWL, Karachi, Umm al-Qura, ISNA). Always follow your local mosque if praying in congregation.',
          bn: 'স্ট্যান্ডার্ড (শাফেয়ী/মালিকি/হাম্বলি): ছায়া ১ গুণ হলে আসর শুরু। হানাফি: ছায়া ২ গুণ হলে আসর শুরু। ফজর ও ইশার সূর্যাস্ত-পূর্ব কোণও হিসাব পদ্ধতি অনুযায়ী সামান্য ভিন্ন হতে পারে। জামাতে নামাজ পড়লে স্থানীয় মসজিদের সময় অনুসরণ করুন।',
          hi: 'स्टैंडर्ड में साया 1× और हनफ़ी में 2× होने पर अस्र शुरू होती है। फ़ज्र व इशा के कोण भी गणना विधि के अनुसार बदलते हैं।',
          ur: 'معیاری مسالک میں سایہ 1 مثل اور حنفی مسلک میں 2 مثل ہونے پر عصر شروع ہوتی ہے۔ فجر و عشاء کے درجات بھی طریقۂ حساب کے مطابق مختلف ہوتے ہیں۔',
          ar: 'يبدأ العصر عند الجمهور بمثل الظل وعند الحنفية بمثليه، وتختلف زوايا الفجر والعشاء حسب الهيئة المعتمدة للحساب.',
        },
      },
      {
        title: {
          en: 'Forbidden (Haram/Makruh Tahrimi) Times',
          bn: 'নামাজের নিষিদ্ধ (মাকরূহ তাহরীমী) তিন সময়',
          hi: 'नमाज़ के तीन मना (मकरूह) समय',
          ur: 'نماز کے تین ممنوع اوقات',
          ar: 'أوقات النهي عن الصلاة',
        },
        body: {
          en: 'Narrated in Sahih Muslim 831: (1) Right at sunrise until the sun rises well above the horizon (~15–20 min), (2) Exactly at solar zenith (noon) until it passes slightly past zenith, and (3) As the sun turns pale yellow and sets until complete sunset (note: an unperformed day’s Asr may still be prayed before sunset per major schools).',
          bn: 'সহীহ মুসলিম ৮৩১ অনুযায়ী তিনটি সময়: (১) সূর্যোদয়ের সময় থেকে প্রায় ১৫–২০ মিনিট, (২) ঠিক দ্বিপ্রহর বা সূর্য মাথার ওপর স্থির থাকার সময় এবং (৩) সূর্য হলুদ হয়ে ডুবতে শুরু করা থেকে পুরোপুরি অস্ত যাওয়া পর্যন্ত (তবে সেদিনের আসর বাদ থাকলে সূর্যাস্তের আগে পড়া যায়)।',
          hi: 'सहीह मुस्लिम 831: (1) सूर्योदय के समय, (2) ठीक दोपहर (ज़वाल) के समय, (3) सूर्यास्त के समय (उस दिन की अस्र को छोड़कर)।',
          ur: 'صحیح مسلم 831: (1) طلوعِ آفتاب، (2) عین زوال، (3) غروبِ آفتاب (اس دن کی عصر کی قضاء سے پہلے تک کی استثناء کے ساتھ)۔',
          ar: 'صحيح مسلم 831: عند طلوع الشمس حتى ترتفع، وعند الاستواء حتى تزول، وعند الغروب حتى تغرب (باستثناء عصر اليوم نفسه).',
        },
      },
    ],
    references: ['Sahih Muslim 612 (five prayer timings)', 'Sahih Muslim 831 (forbidden times)'],
    searchKeywords: ['times', 'prayer times', 'fajr', 'dhuhr', 'asr', 'maghrib', 'isha', 'forbidden times', 'ওয়াক্ত', 'সময়'],
  },

  salah_rakat_table: {
    id: 'salah_rakat_table',
    title: {
      en: 'Five Daily Prayers & Witr — Rakat Breakdown',
      bn: 'পাঁচ ওয়াক্ত নামাজ ও বিতরের রাকাত বিভাজন',
      hi: 'पाँचों नमाज़ों और वित्र की रकातें',
      ur: 'پانچوں نمازوں اور وتر کی رکعات',
      ar: 'جدول ركعات الصلوات الخمس والوتر',
    },
    subtitle: {
      en: 'Fard, Sunnah Mu’akkadah, Wajib/Sunnah Witr & optional Nafl',
      bn: 'ফরজ, সুন্নাতে মুআক্কাদা, ওয়াজিব/সুন্নাত বিতর ও নফল রাকাত',
      hi: 'फ़र्ज़, सुन्नत मुअक्कदा, वाजिब/सुन्नत वित्र और नफ़्ल',
      ur: 'فرض، سنتِ مؤکدہ، وتر اور نوافل کی تفصیل',
      ar: 'تفصيل الفرض والسنن الرواتب والوتر والنوافل',
    },
    grading: 'madhhab_ruling',
    table: {
      heading: {
        en: 'Daily Prayer Rakats (Common Sunni Summary)',
        bn: 'দৈনিক নামাজের রাকাত ছক (প্রসিদ্ধ সুন্নি বিভাজন)',
        hi: 'दैनिक नमाज़ रकात तालिका',
        ur: 'روزانہ نمازوں کی رکعات کا جدول',
        ar: 'جدول الركعات اليومية',
      },
      columns: [
        { en: 'Prayer', bn: 'নামাজ', hi: 'नमाज़', ur: 'نماز', ar: 'الصلاة' },
        { en: 'Before Fard', bn: 'ফরজের আগে', hi: 'फ़र्ज़ से पहले', ur: 'فرض سے پہلے', ar: 'قبل الفرض' },
        { en: 'Fard', bn: 'ফরজ', hi: 'फ़र्ज़', ur: 'فرض', ar: 'الفرض' },
        { en: 'After Fard', bn: 'ফরজের পরে', hi: 'फ़र्ज़ के बाद', ur: 'فرض کے بعد', ar: 'بعد الفرض' },
      ],
      rows: [
        [
          { en: 'Fajr', bn: 'ফজর', hi: 'फ़ज्र', ur: 'فجر', ar: 'الفجر' },
          { en: '2 Sunnah', bn: '২ সুন্নাত', hi: '2 सुन्नत', ur: '2 سنت', ar: '2 سنة' },
          { en: '2 Fard', bn: '২ ফরজ', hi: '2 फ़र्ज़', ur: '2 فرض', ar: '2 فرض' },
          { en: '—', bn: '—', hi: '—', ur: '—', ar: '—' },
        ],
        [
          { en: 'Dhuhr', bn: 'যোহর', hi: 'ज़ुहर', ur: 'ظہر', ar: 'الظهر' },
          { en: '4 Sunnah', bn: '৪ সুন্নাত', hi: '4 सुन्नत', ur: '4 سنت', ar: '4 سنة' },
          { en: '4 Fard', bn: '৪ ফরজ', hi: '4 फ़र्ज़', ur: '4 فرض', ar: '4 فرض' },
          { en: '2 Sunnah (+2 Nafl)', bn: '২ সুন্নাত (+২ নফল)', hi: '2 सुन्नत (+2 नफ़्ल)', ur: '2 سنت (+2 نفل)', ar: '2 سنة (+2 نفل)' },
        ],
        [
          { en: 'Asr', bn: 'আসর', hi: 'अस्र', ur: 'عصر', ar: 'العصر' },
          { en: '4 Ghair Mu’akkadah*', bn: '৪ গায়রে মুআক্কাদা*', hi: '4 ग़ैर मुअक्कदा*', ur: '4 غیر مؤکدہ*', ar: '4 مستحبة*' },
          { en: '4 Fard', bn: '৪ ফরজ', hi: '4 फ़र्ज़', ur: '4 فرض', ar: '4 فرض' },
          { en: '—', bn: '—', hi: '—', ur: '—', ar: '—' },
        ],
        [
          { en: 'Maghrib', bn: 'মাগরিব', hi: 'मग़रिब', ur: 'مغرب', ar: 'المغرب' },
          { en: '—', bn: '—', hi: '—', ur: '—', ar: '—' },
          { en: '3 Fard', bn: '৩ ফরজ', hi: '3 फ़र्ज़', ur: '3 فرض', ar: '3 فرض' },
          { en: '2 Sunnah', bn: '২ সুন্নাত', hi: '2 सुन्नत', ur: '2 سنت', ar: '2 سنة' },
        ],
        [
          { en: 'Isha', bn: 'ইশা', hi: 'ईशा', ur: 'عشاء', ar: 'العشاء' },
          { en: '4 Ghair Mu’akkadah*', bn: '৪ গায়রে মুআক্কাদা*', hi: '4 ग़ैर मुअक्कदा*', ur: '4 غیر مؤکدہ*', ar: '4 مستحبة*' },
          { en: '4 Fard', bn: '৪ ফরজ', hi: '4 फ़र्ज़', ur: '4 فرض', ar: '4 فرض' },
          { en: '2 Sunnah + Witr (3/1)', bn: '২ সুন্নাত + বিতর (৩/১)', hi: '2 सुन्नत + वित्र', ur: '2 سنت + وتر (3/1)', ar: '2 سنة + وتر' },
        ],
      ],
    },
    sections: [
      {
        title: {
          en: 'Note on Witr',
          bn: 'বিতর নামাজ সম্পর্কে নোট',
          hi: 'वित्र पर नोट',
          ur: 'وتر کے بارے میں نوٹ',
          ar: 'ملاحظة حول صلاة الوتر',
        },
        body: {
          en: 'Hanafi fiqh considers 3-rakat Witr Wajib (offered as one unit with sitting in the 2nd & 3rd rakats and Qunut in the 3rd). Majority schools (Shafi‘i/Maliki/Hanbali) consider Witr a strongly emphasized Sunnah (1, 3, or more odd rakats).',
          bn: 'হানাফি মাযহাবে ৩ রাকাত বিতর ওয়াজিব। শাফেয়ী, মালিকি ও হাম্বলি মাযহাবে বিতর সুন্নাতে মুআক্কাদা (১, ৩ বা বিজোড় রাকাত)।',
          hi: 'हनफ़ी में 3 रकात वित्र वाजिब है; अन्य मज़हबों में सुन्नत मुअक्कदा है।',
          ur: 'حنفی مسلک میں 3 رکعت وتر واجب ہے؛ جمہور کے نزدیک سنتِ مؤکدہ ہے۔',
          ar: 'الوتر واجب عند الحنفية (ثلاث ركعات متصلة)، وسنة مؤكدة عند الجمهور (ركعة أو ثلاث أو أكثر وتراً).',
        },
      },
    ],
    references: ['Sahih Muslim 728 (12 daily Sunnah Rawatib)', 'Sahih al-Bukhari 990 (Witr)'],
    searchKeywords: ['rakat', 'fajr', 'dhuhr', 'asr', 'maghrib', 'isha', 'witr', 'রাকাত'],
  },

  salah_sequence_invalidators: {
    id: 'salah_sequence_invalidators',
    title: {
      en: 'Step-by-Step Posture, Invalidators & Congregational Prayer',
      bn: 'নামাজের ধারাবাহিক নিয়ম, ভঙ্গের কারণ ও জামাত',
      hi: 'नमाज़ की क्रमबद्ध विधि, टूटने के कारण और जमाअत',
      ur: 'نماز کی ترتیب، مفسدات اور جماعت',
      ar: 'صفة الصلاة ومبطلاتها وصلاة الجماعة',
    },
    subtitle: {
      en: 'From Takbirat al-Ihram to Tasleem, plus congregation & mosque etiquette',
      bn: 'তাকবীরে তাহরীমা থেকে সালাম, নামাজ ভঙ্গের কারণ এবং জামাতের শর্তাবলী',
      hi: 'तकबीरे तहरीमा से सलाम तक, मफ़सिदात व जमाअत',
      ur: 'تکبیرِ تحریمہ سے سلام، مفسدات اور جماعت کے آداب',
      ar: 'من تكبيرة الإحرام إلى التسليم مع أحكام المبطلات والجماعة',
    },
    grading: 'sahih',
    sections: [
      {
        title: {
          en: 'Core Sequence (Every Rakat)',
          bn: 'প্রতি রাকাতের মূল ধারাবাহিকতা',
          hi: 'हर रकात का मुख्य क्रम',
          ur: 'ہر رکعت کی ترتیب',
          ar: 'الترتيب الأساسي لكل ركعة',
        },
        body: {
          en: '(1) Stand upright & say Allahu Akbar (Takbirat al-Ihram) → (2) Sana (1st rakat) → (3) Al-Fatihah (+ another surah in 1st & 2nd rakats) → (4) Ruku with tasbih → (5) Stand upright (Qawmah) → (6) First Sujud → (7) Pause sitting (Jalsah) → (8) Second Sujud → (9) Tashahhud in 2nd & final rakat → (10) Durood & Dua Masura in final sitting → (11) Salam right then left.',
          bn: '(১) দাঁড়িয়ে আল্লাহু আকবার বলে তাকবীরে তাহরীমা → (২) সানা (প্রথম রাকাত) → (৩) সূরা ফাতিহা ও অন্য সূরা → (৪) রুকু → (৫) কওমা → (৬) প্রথম সিজদা → (৭) জলসা → (৮) দ্বিতীয় সিজদা → (৯) তাশাহহুদ → (১০) দরূদ ও দুআ মাসূরা (শেষ বৈঠকে) → (১১) ডানে ও বামে সালাম।',
          hi: '(1) तकबीरे तहरीमा → (2) सना → (3) फ़ातिहा व सूरह → (4) रुकू → (5) क़ौमा → (6) पहला सजदा → (7) जलसा → (8) दूसरा सजदा → (9) तशह्हुद → (10) दरूद व दुआ → (11) सलाम।',
          ur: '(1) تکبیرِ تحریمہ → (2) ثنا → (3) فاتحہ اور سورت → (4) رکوع → (5) قومہ → (6) پہلا سجدہ → (7) جلسہ → (8) دوسرا سجدہ → (9) تشہد → (10) درود و دعا → (11) سلام۔',
          ar: '(1) تكبيرة الإحرام → (2) الاستفتاح → (3) الفاتحة وسورة → (4) الركوع → (5) الاعتدال → (6) السجدة الأولى → (7) الجلسة → (8) السجدة الثانية → (9) التشهد → (10) الصلاة الإبراهيمية والدعاء → (11) التسليم.',
        },
      },
      {
        title: {
          en: 'Common Invalidators of Salah',
          bn: 'নামাজ ভঙ্গের সাধারণ কারণসমূহ',
          hi: 'नमाज़ टूटने के आम कारण',
          ur: 'نماز توڑنے والے عام عوامل',
          ar: 'أهم مبطلات الصلاة',
        },
        body: {
          en: 'Breaking Wudu, deliberate worldly speech, eating or drinking, turning chest away from Qibla without excuse, excessive unnecessary movement, audible laughter (breaks Wudu too in Hanafi fiqh), or intentionally omitting an obligatory pillar.',
          bn: 'ওজু ভেঙে যাওয়া, ইচ্ছাকৃত কথা বলা, খাওয়া বা পান করা, বিনা ওজরে কিবলা থেকে ঘুরে যাওয়া, অপ্রয়োজনীয় বেশি নড়াচড়া, অট্টহাসি (হানাফি মতে ওজুও ভাঙে), বা কোনো ফরজ ইচ্ছাকৃতভাবে ছেড়ে দেওয়া।',
          hi: 'वुज़ू टूटना, जानबूझकर बात करना, खाना-पीना, क़िबले से फिर जाना, ज़्यादा हरकत, ज़ोर से हँसना।',
          ur: 'وضو ٹوٹنا، قصداً کلام کرنا، کھانا پینا، قبلے سے پھر جانا، عملِ کثیر، قہقہہ لگانا۔',
          ar: 'انتقاض الوضوء، الكلام العمد، الأكل والشرب، الانصراف عن القبلة، الحركة الكثيرة، الضحك، أو ترك ركن عمداً.',
        },
      },
    ],
    references: ['Sahih al-Bukhari 757 (Hadith of the one who prayed badly)', 'Sahih al-Bukhari 645 (congregation)'],
    searchKeywords: ['sequence', 'posture', 'invalidators', 'congregation', 'jamaat', 'নামাজ শিক্ষা', 'জামাত'],
  },

  salah_special_prayers: {
    id: 'salah_special_prayers',
    title: {
      en: 'Jumuah, Eid, Qada, Janaza, Tarawih, Tahajjud & Travel (Qasr)',
      bn: 'জুমা, ঈদ, কাজা, জানাজা, তারাবীহ, তাহাজ্জুদ ও সফর (কসর)',
      hi: 'जुमा, ईद, क़ज़ा, जनाज़ा, तरावीह, तहज्जुद और सफ़र (क़स्र)',
      ur: 'جمعہ، عیدین، قضاء، جنازہ، تراویح، تہجد اور قصر',
      ar: 'الجمعة والعيدين والقضاء والجنازة والتراويح والتهجد والقصر',
    },
    subtitle: {
      en: 'Concise overview of special & travel prayers with school differences',
      bn: 'বিশেষ নামাজসমূহ ও সফরে কসরের সংক্ষিপ্ত নির্ভরযোগ্য নির্দেশিকা',
      hi: 'विशेष नमाज़ों और सफ़र की क़स्र नमाज़ का संक्षिप्त विवरण',
      ur: 'مخصوص نمازوں اور سفر میں قصر کا مختصر جائزہ',
      ar: 'دليل مختصر للصلوات الخاصة وقصر الصلاة في السفر',
    },
    grading: 'madhhab_ruling',
    sections: [
      {
        title: { en: 'Jumuah (Friday Prayer)', bn: 'জুমার নামাজ', hi: 'जुमा की नमाज़', ur: 'نمازِ جمعہ', ar: 'صلاة الجمعة' },
        body: {
          en: '2 Fard rakats in congregation after two Khutbahs replacing Dhuhr. Prepare with Ghusl, clean clothes, miswak, perfume, and early arrival.',
          bn: 'দুটি খুতবার পর জামাতে ২ রাকাত ফরজ (যোহরের পরিবর্তে)। গোসল, পরিষ্কার পোশাক, মিসওয়াক ও আগে মসজিদে যাওয়া সুন্নাহ।',
          hi: 'दो ख़ुत्बों के बाद जमाअत से 2 रकात फ़र्ज़ (ज़ुहर की जगह)।',
          ur: 'دو خطبوں کے بعد جماعت سے 2 رکعت فرض (ظہر کے بدلے)۔',
          ar: 'ركعتان فرضاً في جماعة بعد خطبتين بدلاً من الظهر.',
        },
      },
      {
        title: { en: 'Eid al-Fitr & Eid al-Adha', bn: 'ঈদুল ফিতর ও ঈদুল আযহা', hi: 'ईद-उल-फ़ित्र और ईद-उल-अज़्हा', ur: 'عید الفطر اور عید الاضحیٰ', ar: 'صلاة عيد الفطر وعيد الأضحى' },
        body: {
          en: '2 rakats offered after sunrise with extra Takbirs (Hanafi: 3+3; Shafi‘i/Hanbali: 7+5), followed by the Khutbah. No Adhan or Iqamah.',
          bn: 'সূর্যোদয়ের পর অতিরিক্ত তাকবীরসহ ২ রাকাত (হানাফি: ৩+৩; শাফেয়ী/হাম্বলি: ৭+৫), এরপর খুতবা। আযান বা ইকামাত নেই।',
          hi: 'सूर्योदय के बाद अतिरिक्त तकबीरों सहित 2 रकात, फिर ख़ुत्बा। कोई अज़ान/इक़ामत नहीं।',
          ur: 'طلوعِ آفتاب کے بعد زائد تکبیروں کے ساتھ 2 رکعت، بعد میں خطبہ۔ اذان و اقامت نہیں۔',
          ar: 'ركعتان بتكبيرات زوائد بعد ارتفاع الشمس ثم الخطبة بلا أذان ولا إقامة.',
        },
      },
      {
        title: { en: 'Qada, Janaza, Tarawih, Tahajjud & Qasr', bn: 'কাজা, জানাজা, তারাবীহ, তাহাজ্জুদ ও কসর', hi: 'क़ज़ा, जनाज़ा, तरावीह, तहज्जुद व क़स्र', ur: 'قضاء، جنازہ، تراویح، تہجد و قصر', ar: 'القضاء والجنازة والتراويح والتهجد والقصر' },
        body: {
          en: 'Qada: Make up missed obligatory prayers as soon as possible. Janaza: Standing collective funeral prayer with 4 Takbirs (no Ruku or Sujud). Tarawih: Voluntary night prayer in Ramadan (8 or 20 rakats are both practiced across Muslim communities). Tahajjud: Voluntary night prayer after waking from sleep (best in last third of night). Qasr (Travel): Shorten 4-rakat Fard prayers (Dhuhr, Asr, Isha) to 2 rakats when travelling beyond school threshold (~77–80 km).',
          bn: 'কাজা: ছুটে যাওয়া ফরজ নামাজ দ্রুত আদায় করুন। জানাজা: ৪ তাকবীরসহ দাঁড়িয়ে পড়া নামাজ (রুকু-সিজদা নেই)। তারাবীহ: রমজানের রাতের সুন্নাত নামাজ (৮ বা ২০ রাকাত উভয়ই প্রচলিত)। তাহাজ্জুদ: রাতের শেষ প্রহরে ঘুম থেকে উঠে নফল নামাজ। কসর (সফর): সফরের দূরত্ব অতিক্রম করলে ৪ রাকাত ফরজ (যোহর, আসর, ইশা) ২ রাকাত পড়বেন।',
          hi: 'क़ज़ा: छूटी फ़र्ज़ नमाज़ अदा करें। जनाज़ा: 4 तकबीर, रुकू-सजदा नहीं। तरावीह: रमज़ान में रात की नमाज़ (8 या 20 रकात)। तहज्जुद: रात के आख़िरी हिस्से की नफ़्ल। क़स्र: सफ़र में 4 रकात फ़र्ज़ को 2 पढ़ना।',
          ur: 'قضاء: فوت شدہ فرض جلد ادا کریں۔ جنازہ: 4 تکبیریں، رکوع سجدہ نہیں۔ تراویح: رمضان کی رات کی نماز (8 یا 20 رکعات)۔ تہجد: رات کے آخری حصے کی نفل۔ قصر: سفر میں 4 رکعت فرض کو 2 پڑھنا۔',
          ar: 'القضاء: أداء الفائتة فوراً؛ الجنازة: 4 تكبيرات بلا ركوع ولا سجود؛ التراويح: قيام رمضان (8 أو 20)؛ التهجد: صلاة الليل؛ القصر: قصر الرباعية لركعتين في السفر.',
        },
      },
    ],
    references: ['Quran 4:101 (Qasr)', 'Quran 62:9 (Jumuah)', 'Sahih al-Bukhari 956 (Eid)', 'Sahih al-Bukhari 1131 (Tahajjud)'],
    searchKeywords: ['jumuah', 'friday', 'eid', 'qada', 'janaza', 'tarawih', 'tahajjud', 'qasr', 'travel', 'জুমা', 'ঈদ', 'জানাজা', 'কসর'],
  },
};
