import { StructuredEducationLesson } from './education-types-phase2';
import { ISLAMHOUSE_CHAPTER_AUDIO } from './islamhouse-audio';

/**
 * Top-level Education Category 11:
 * Janaza, Burial & Grave Visitation (জানাজা, দাফন ও কবর জিয়ারত).
 * Uses verified unchanged IslamHouse Arabic Hisnul Muslim chapter MP3s (#263352 & #289563).
 */
export const PHASE2_JANAZA_LESSONS: Record<string, StructuredEducationLesson> = {
  janaza_death_news_condolence: {
    id: 'janaza_death_news_condolence',
    title: {
      en: 'When Someone Is Dying, News of Death & Condolence (Ta‘ziyah)',
      bn: 'মুমূর্ষু অবস্থা, মৃত্যু সংবাদ ও শোক-সান্ত্বনা (তাযিয়া)',
      hi: 'मरते वक़्त, मौत की ख़बर और ताज़ियत (संवेदना)',
      ur: 'محتضر، خبرِ وفات اور تعزیت کے آداب',
      ar: 'تلقين المحتضر وخبر الوفاة وآداب التعزية',
    },
    subtitle: {
      en: 'Gentle Talqin, closing eyes, Inna lillahi & authentic condolence wording',
      bn: 'কোমল তালকীন, চোখ বন্ধ করা, ইন্না লিল্লাহি ও সহীহ সান্ত্বনার বাক্য',
      hi: 'तलक़ीन, आँखें बंद करना, इन्ना लिल्लाहि व ताज़ियत',
      ur: 'تلقین، آنکھیں بند کرنا، انا للہ اور مسنون تعزیت',
      ar: 'تلقين لا إله إلا الله وإغماض الميت وصيغة التعزية الثابتة',
    },
    grading: 'sahih',
    arabicText:
      'إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ • إِنَّ لِلَّهِ مَا أَخَذَ، وَلَهُ مَا أَعْطَى، وَكُلٌّ عِنْدَهُ بِأَجَلٍ مُسَمًّى، فَلْتَصْبِرْ وَلْتَحْتَسِبْ',
    transliteration: {
      en: 'Inna lillahi wa inna ilayhi raji‘un. Condolence: Inna lillahi ma akhadha, wa lahu ma a‘ta, wa kullun ‘indahu bi-ajalin musamman, faltasbir waltahtasib.',
      bn: 'ইন্না লিল্লাহি ওয়া ইন্না ইলাইহি রাজিঊন। সান্ত্বনা: ইন্না লিল্লাহি মা আখাযা ওয়া লাহু মা আ‘তা, ওয়া কুল্লুন ইনদাহু বি-আজালিম মুসাম্মা, ফালতাসবির ওয়ালতাহতাসিব।',
      hi: 'इन्ना लिल्लाहि व इन्ना इलैहि राजिऊन। ताज़ियत: इन्ना लिल्लाहि मा अख़ज़ा व लहु मा अअता, व कुल्लुन इन्दहु बि-अजलिम मुसम्मा, फ़ल्तस्बिर वल्तह्तसिब।',
      ur: 'إِنَّا لِلّٰہِ وَإِنَّا إِلَیْہِ رَاجِعُوْنَ۔ تعزیت: إِنَّ لِلّٰہِ مَا أَخَذَ وَلَہٗ مَا أَعْطٰی وَکُلٌّ عِنْدَہٗ بِأَجَلٍ مُّسَمًّی فَلْتَصْبِرْ وَلْتَحْتَسِبْ۔',
      ar: 'إنا لله وإنا إليه راجعون • إن لله ما أخذ وله ما أعطى وكل عنده بأجل مسمى فلتصبر ولتحتسب',
    },
    translation: {
      en: 'Indeed, to Allah we belong and to Him we shall return. Condolence: To Allah belongs what He took and to Him belongs what He gave; everything with Him has an appointed term, so be patient and hope for reward.',
      bn: 'নিশ্চয়ই আমরা আল্লাহর এবং তাঁরই কাছে ফিরে যাব। সান্ত্বনা: আল্লাহ যা নিয়েছেন তা তাঁরই এবং যা দিয়েছেন তাও তাঁরই; তাঁর কাছে সবকিছুর নির্দিষ্ট সময় আছে। অতএব ধৈর্য ধরুন ও সওয়াবের আশা করুন।',
      hi: 'बेशक हम अल्लाह ही के हैं और उसी की ओर लौटेंगे। ताज़ियत: जो अल्लाह ने लिया वह उसी का था और जो दिया वह भी उसी का है; हर चीज़ का समय तय है, इसलिए सब्र करें और सवाब की उम्मीद रखें।',
      ur: 'بے شک ہم اللہ ہی کے ہیں اور اسی کی طرف لوٹنے والے ہیں۔ تعزیت: اللہ کا ہی ہے جو اس نے لیا اور اسی کا ہے جو اس نے دیا، ہر چیز کا اس کے نزدیک ایک مقرر وقت ہے، پس صبر کیجیے اور ثواب کی امید رکھیے۔',
      ar: 'إنا لله وإنا إليه راجعون. وإن لله ما أخذ وله ما أعطى وكل شيء عنده بأجل مسمى، فلتصبر ولتحتسب.',
    },
    sections: [
      {
        title: { en: 'Key Sunnah Steps', bn: 'প্রধান সুন্নাত করণীয়', hi: 'मुख्य सुन्नत कदम', ur: 'اہم مسنون مراحل', ar: 'السنن الأساسية' },
        body: {
          en: 'Gently prompt the dying person with "La ilaha illallah" without pressuring (Muslim 916). After passing, gently close the eyes, make a brief dua for forgiveness (Muslim 920), cover the body cleanly, inform family, pay off/assume debts promptly, and prepare burial without unnecessary delay.',
          bn: 'মুমূর্ষু ব্যক্তিকে চাপ না দিয়ে কোমলভাবে "লা ইলাহা ইল্লাল্লাহ" স্মরণ করান (মুসলিম ৯১৬)। মৃত্যুর পর চোখ বন্ধ করে ক্ষমার দুআ করুন (মুসলিম ৯২০), পবিত্র কাপড়ে ঢেকে দিন, দ্রুত ঋণ ও দাফনের ব্যবস্থা করুন।',
          hi: 'बिना दबाव के नरमी से "ला इलाहा इल्लल्लाह" की तलक़ीन करें (मुस्लिम 916)। इंतक़ाल के बाद आँखें बंद कर दुआ करें और जल्द दफ़्न की तैयारी करें।',
          ur: 'بغیر سختی کے نرمی سے کلمہ طیبہ کی تلقین کریں (مسلم 916)، انتقال کے بعد آنکھیں بند کریں اور مغفرت کی دعا کریں (مسلم 920)۔',
          ar: 'تلقين المحتضر لا إله إلا الله برفق (مسلم 916)، وإغماض العينين والدعاء له (مسلم 920)، والمبادرة بالتجهيز وقضاء الدين.',
        },
      },
      {
        title: { en: 'What Is NOT Established', bn: 'যা প্রমাণিত নয়', hi: 'जो प्रमाणित नहीं है', ur: 'جو ثابت نہیں', ar: 'مما لم يثبت' },
        body: {
          en: 'Wailing, tearing clothes, or striking cheeks are prohibited (Bukhari 1294). Mandatory paid collective gatherings on fixed days (3rd, 4th, 10th, or 40th day) are NOT established from the Prophet ﷺ; ongoing charity (Sadaqah) and sincere personal dua are always valid.',
          bn: 'চিৎকার করে বিলাপ করা বা বুক চাপড়ানো নিষিদ্ধ (বুখারী ১২৯৪)। নির্দিষ্ট দিনে (যেমন ৩য়, ৪র্থ বা চল্লিশা) বাধ্যতামূলক সম্মিলিত ভোজ বা অনুষ্ঠান নবী (সা.) থেকে প্রমাণিত নয়; তবে যেকোনো সময় সাদাকা ও ব্যক্তিগত দুআ উত্তম।',
          hi: 'नौहा व मातम मनाना मना है (बुख़ारी 1294)। तीसरे या चालीसवें दिन की अनिवार्य रस्में सुन्नत से साबित नहीं हैं; दुआ व सदक़ा हमेशा जायज़ है।',
          ur: 'نوحہ اور بین کرنا ممنوع ہے (بخاری 1294)۔ تیجا یا چالیسواں کی لازم رسمیں سنت سے ثابت نہیں؛ البتہ دعا اور صدقہ ہمیشہ مشروع ہے۔',
          ar: 'يُنهى عن النياحة وشق الجيوب (البخاري 1294)، ولم يثبت تحديد أيام كالثالث أو الأربعين لمآتم راتبة؛ ويُشرع الدعاء والصدقة دائماً.',
        },
      },
    ],
    references: ['Sahih Muslim 916', 'Sahih Muslim 920', 'Sahih al-Bukhari 1284', 'Sahih al-Bukhari 1294'],
    verifiedAudio: [
      ISLAMHOUSE_CHAPTER_AUDIO.talqin_dying,
      ISLAMHOUSE_CHAPTER_AUDIO.closing_eyes_deceased,
      ISLAMHOUSE_CHAPTER_AUDIO.condolence_dua,
    ],
    relatedDuaIds: ['dua_calamity_inna_lillahi'],
    searchKeywords: ['death', 'dying', 'talqin', 'condolence', 'taziyah', 'মৃত্যু', 'তাযিয়া', 'শোক', 'تلقين', 'تعزية'],
  },

  janaza_ghusl_kafan: {
    id: 'janaza_ghusl_kafan',
    title: {
      en: 'Preparing the Deceased: Ghusl & Kafan (Male, Female & Child)',
      bn: 'মৃতের গোসল ও কাফন (পুরুষ, নারী ও শিশু)',
      hi: 'मय्यित का ग़ुस्ल और कफ़न (पुरुष, महिला व बच्चा)',
      ur: 'میت کا غسل اور کفن (مرد، عورت اور بچہ)',
      ar: 'غسل الميت وتكفينه (الرجل والمرأة والطفل)',
    },
    subtitle: {
      en: 'Fard Kifayah bathing steps, shrouding cloths & respectful dignity',
      bn: 'ফরজে কিফায়া গোসলের নিয়ম, কাফনের কাপড়ের সংখ্যা ও মর্যাদা রক্ষা',
      hi: 'फ़र्ज़ किफ़ाया ग़ुस्ल व कफ़न के कपड़ों की संख्या',
      ur: 'فرض کفایہ غسل اور کفن کے کپڑوں کی تعداد و آداب',
      ar: 'خطوات الغسل والتكفين وحفظ حرمة الميت',
    },
    grading: 'madhhab_ruling',
    table: {
      heading: { en: 'Standard Sunnah Kafan (Shroud) Pieces', bn: 'সুন্নাত কাফনের কাপড়ের সংখ্যা', hi: 'सुन्नत कफ़न के कपड़े', ur: 'مسنون کفن کے کپڑے', ar: 'عدد أثواب الكفن المسنونة' },
      columns: [
        { en: 'Deceased', bn: 'মৃত ব্যক্তি', hi: 'मय्यित', ur: 'میت', ar: 'المتوفى' },
        { en: 'Sunnah Pieces', bn: 'সুন্নাত সংখ্যা', hi: 'संख्या', ur: 'تعداد', ar: 'العدد المسنون' },
      ],
      rows: [
        [
          { en: 'Adult Male', bn: 'প্রাপ্তবয়স্ক পুরুষ', hi: 'बालिग़ पुरुष', ur: 'بالغ مرد', ar: 'الرجل' },
          { en: '3 clean white sheets (Hanafi: Izar, Qamis, Lifafah; Majority: 3 wrap sheets — Bukhari 1264)', bn: '৩টি সাদা কাপড় (হানাফী: ইজার, কামিস, লিফাফা; জমহুর: ৩টি চাদর — বুখারী ১২৬৪)', hi: '3 सफ़ेद चादरें (बुख़ारी 1264)', ur: '3 سفید کپڑے (بخاری 1264)', ar: 'ثلاث لفائف بيضاء (البخاري 1264)' },
        ],
        [
          { en: 'Adult Female', bn: 'প্রাপ্তবয়স্ক নারী', hi: 'बालिग़ महिला', ur: 'بالغ عورت', ar: 'المرأة' },
          { en: '5 pieces (Izar, Qamis, Khimar/headscarf, chest wrap, Lifafah)', bn: '৫টি কাপড় (ইজার, কামিস, খিমার/ওড়না, সিনাবন্দ, লিফাফা)', hi: '5 कपड़े (इज़ार, क़मीस, दुपट्टा, सीनाबंद, लिफ़ाफ़ा)', ur: '5 کپڑے (ازار، قمیص، اوڑھنی، سینہ بند، لفافہ)', ar: 'خمسة أثواب (إزار ودرع وخمار ولفافتان)' },
        ],
        [
          { en: 'Small Child', bn: 'অপ্রাপ্তবয়স্ক শিশু', hi: 'छोटा बच्चा', ur: 'نابالغ بچہ', ar: 'الطفل الصغير' },
          { en: '1–3 white cloths (sufficient covering); stillborn/miscarried guidance follows local qualified scholars', bn: '১–৩টি সাদা কাপড় (পূর্ণ ঢেকে রাখা); গর্ভপাত/মৃতজাত শিশুর ক্ষেত্রে স্থানীয় আলেমের পরামর্শ নিন', hi: '1–3 सफ़ेद कपड़े; मृतजात शिशु पर विद्वान से पूछें', ur: '1 سے 3 سفید کپڑے؛ سقطِ حمل کی صورت میں مفتی سے رجوع کریں', ar: 'لفافة إلى ثلاث؛ وللسقط تفصيل فقهي' },
        ],
      ],
    },
    sections: [
      {
        title: { en: 'Ghusl Procedure & Privacy', bn: 'গোসলের পদ্ধতি ও গোপনীয়তা', hi: 'ग़ुस्ल का तरीका व पर्दा', ur: 'غسل کا طریقہ اور پردہ', ar: 'صفة الغسل والستر' },
        body: {
          en: 'Only trusted same-gender washers (or spouse) wash the deceased while keeping the awrah covered at all times. Wash an odd number of times (3, 5, or 7) with lukewarm water, gentle cleanser/lotus leaves, and mild scent/camphor on the final rinse (Sahih al-Bukhari 1253). Conceal any physical faults seen during washing (Sahih Muslim 2590 / Hakim).',
          bn: 'মৃতের সতর সর্বদা ঢেকে রেখে সমলিঙ্গের বিশ্বস্ত ব্যক্তি বা স্বামী/স্ত্রী গোসল দেবেন। কুসুম গরম পানি ও বরই পাতা/সাবান দিয়ে বিজোড় সংখ্যকবার (৩, ৫ বা ৭) ধুয়ে শেষবার কর্পূর ব্যবহার করুন (বুখারী ১২৫৩)। গোসলদাতা কোনো ত্রুটি দেখলে তা গোপন রাখবেন।',
          hi: 'सतर ढंककर समान लिंग के भरोसेमंद लोग या जीवनसाथी ग़ुस्ल दें। गुनगुने पानी से 3, 5 या 7 बार धोएँ और आख़िर में कपूर इस्तेमाल करें (बुख़ारी 1253)।',
          ur: 'ستر ڈھانپ کر ہم جنس یا شریکِ حیات غسل دیں، طاق عدد (3، 5 یا 7 بار) دھوئیں اور عیب چھپائیں (بخاری 1253)۔',
          ar: 'تستر العورة ويغسله الأمين من جنسه أو الزوج/ة وتراً (3 أو 5 أو 7) بالماء والسدر وآخره كافور (البخاري 1253) مع ستر العيوب.',
        },
      },
      {
        title: { en: 'Martyr / Stillborn Considerations', bn: 'শহীদ ও মৃতজাত শিশুর ব্যতিক্রম', hi: 'शहीद व मृतजात शिशु', ur: 'شہید اور سقط کا حکم', ar: 'الشهيد والسقط' },
        body: {
          en: 'A martyr killed in battle is buried in their blood-stained garments without ghusl (Bukhari 1343). Schools differ on whether a child born without signs of life receives Janaza prayer (Hanafi/Shafi‘i: no prayer if no life sign; Hanbali: prayer after 4 months gestation). Consult a trusted local imam.',
          bn: 'যুদ্ধক্ষেত্রে নিহত শহীদকে গোসল ছাড়া রক্তমাখা পোশাকেই দাফন করা হয় (বুখারী ১৩৪৩)। মৃতজাত শিশুর জানাজা নিয়ে মাযহাবগত মতপার্থক্য রয়েছে (হানাফী/শাফেয়ী: জীবনের চিহ্ন না থাকলে নামাজ নেই; হাম্বলী: ৪ মাস পূর্ণ হলে পড়া যায়)।',
          hi: 'जंग के शहीद को बिना ग़ुस्ल दफ़्न किया जाता है (बुख़ारी 1343)। मृतजात शिशु पर मज़हबी अंतर है।',
          ur: 'شہیدِ معرکہ کو بغیر غسل دفن کیا جاتا ہے (بخاری 1343)۔ سقطِ حمل پر مذاہب میں تفصیل ہے۔',
          ar: 'لا يُغسَّل شهيد المعركة (البخاري 1343)، وفي السقط خلاف فقهي معتبر يُراجع فيه أهل العلم.',
        },
      },
    ],
    references: ['Sahih al-Bukhari 1253', 'Sahih al-Bukhari 1264', 'Sahih al-Bukhari 1343'],
    searchKeywords: ['ghusl mayyit', 'kafan', 'shroud', 'washing deceased', 'গোসল', 'কাফন', 'غسل الميت', 'كفن'],
  },

  janaza_prayer_steps_duas: {
    id: 'janaza_prayer_steps_duas',
    title: {
      en: 'Janaza Prayer Steps & Duas (Adult & Child Variants)',
      bn: 'জানাজার নামাজের নিয়ম ও দুআ (প্রাপ্তবয়স্ক ও শিশু)',
      hi: 'जनाज़ा नमाज़ के कदम और दुआएँ (बालिग़ व बच्चा)',
      ur: 'نمازِ جنازہ کا طریقہ اور دعائیں (بالغ اور بچہ)',
      ar: 'صفة صلاة الجنازة وأدعيتها (للبالغ والطفل)',
    },
    subtitle: {
      en: '4 standing Takbirs — no ruku or sujud — with sourced adult & child supplications',
      bn: 'দাঁড়িয়ে ৪ তাকবীর (রুকু-সিজদা নেই) এবং প্রাপ্তবয়স্ক ও শিশুর প্রমাণিত দুআ',
      hi: 'खड़े होकर 4 तकबीरें (रुकू-सजदा नहीं) व बालिग़/बच्चे की दुआ',
      ur: 'کھڑے ہو کر 4 تکبیریں (بلا رکوع و سجود) اور بالغ و بچے کی دعائیں',
      ar: 'أربع تكبيرات قياماً بلا ركوع ولا سجود مع أدعية البالغ والفرط',
    },
    grading: 'sahih',
    arabicText:
      'اللَّهُمَّ اغْفِرْ لِحَيِّنَا وَمَيِّتِنَا، وَشَاهِدِنَا وَغَائِبِنَا، وَصَغِيرِنَا وَكَبِيرِنَا، وَذَكَرِنَا وَأُنْثَانَا • اللَّهُمَّ مَنْ أَحْيَيْتَهُ مِنَّا فَأَحْيِهِ عَلَى الْإِسْلَامِ، وَمَنْ تَوَفَّيْتَهُ مِنَّا فَتَوَفَّهُ عَلَى الْإِيمَانِ',
    transliteration: {
      en: 'Allahummaghfir li-hayyina wa mayyitina, wa shahidina wa gha’ibina, wa saghirina wa kabirina, wa dhakarina wa unthana. Allahumma man ahyaytahu minna fa-ahyihi ‘alal-Islam, wa man tawaffaytahu minna fatawaffahu ‘alal-Iman.',
      bn: 'আল্লাহুম্মাগফির লি-হাইয়্যিনা ওয়া মাইয়্যিতিনা, ওয়া শাহিদিনা ওয়া গাইবিনা, ওয়া সাগীরিনা ওয়া কাবীরিনা, ওয়া যাকারিনা ওয়া উনসানা। আল্লাহুম্মা মান আহইয়াইতাহু মিন্না ফা-আহয়িহি আলাল ইসলাম, ওয়া মান তাওয়াফফাইতাহু মিন্না ফাতাওয়াফফাহু আলাল ঈমান।',
      hi: 'अल्लाहुम्मग़फ़िर लि-हय्यिना व मय्यितिना, व शाहिदिना व ग़ाइबिना, व सग़ीरिना व कबीरिना, व ज़करिना व उन्साना।',
      ur: 'اَللّٰھُمَّ اغْفِرْ لِحَیِّنَا وَمَیِّتِنَا وَشَاھِدِنَا وَغَائِبِنَا وَصَغِیْرِنَا وَکَبِیْرِنَا وَذَکَرِنَا وَأُنْثَانَا۔',
      ar: 'اللهم اغفر لحينا وميتنا وشاهدنا وغائبنا وصغيرنا وكبيرنا وذكرنا وأنثانا، اللهم من أحييته منا فأحيه على الإسلام ومن توفيته منا فتوفه على الإيمان.',
    },
    translation: {
      en: 'O Allah, forgive our living and our dead, those present and absent, our young and old, our males and females. O Allah, whomever among us You keep alive, keep him alive upon Islam; whomever You cause to die, cause him to die upon faith.',
      bn: 'হে আল্লাহ! আমাদের জীবিত ও মৃত, উপস্থিত ও অনুপস্থিত, ছোট ও বড়, পুরুষ ও নারী সকলকে ক্ষমা করুন। যাকে জীবিত রাখেন তাকে ইসলামের ওপর জীবিত রাখুন এবং যাকে মৃত্যু দেন তাকে ঈমানের ওপর মৃত্যু দিন।',
      hi: 'ऐ अल्लाह! हमारे ज़िंदा व मुर्दा, हाज़िर व ग़ाइब, छोटे व बड़े, मर्द व औरत सबको माफ़ कर दे।',
      ur: 'اے اللہ! ہمارے زندہ اور مردہ، حاضر اور غائب، چھوٹے اور بڑے، مرد اور عورت سب کی مغفرت فرما۔',
      ar: 'اللهم اغفر لحينا وميتنا وشاهدنا وغائبنا وصغيرنا وكبيرنا وذكرنا وأنثانا.',
    },
    sections: [
      {
        title: { en: '4-Takbir Standing Sequence', bn: '৪ তাকবীরের ধারাবাহিক নিয়ম', hi: '4 तकबीरों का क्रम', ur: '4 تکبیروں کی ترتیب', ar: 'ترتيب التكبيرات الأربع' },
        body: {
          en: '1st Takbir: Recite Sana (Hanafi) or Surah Al-Fatihah (Shafi‘i/Hanbali/Maliki — Bukhari 1335). 2nd Takbir: Recite Durood Ibrahim. 3rd Takbir: Sincere dua for the deceased (adult text above or Muslim 963 "Allahummaghfir lahu warhamhu..."; for a child: "Allahummaj‘alhu lana faratan wa salafan wa ajra"). 4th Takbir: Brief pause then Salam to the right (and left per Hanafi/Shafi‘i/majority; single Salam right in Maliki/Hanbali view).',
          bn: '১ম তাকবীর: সানা (হানাফী) বা সূরা ফাতিহা (শাফেয়ী/হাম্বলী/মালেকী — বুখারী ১৩৩৫)। ২য় তাকবীর: দরূদে ইবরাহীম। ৩য় তাকবীর: মৃতের জন্য দুআ (প্রাপ্তবয়স্ক বা শিশু: "আল্লাহুম্মাজআলহু লানা ফারাতাও ওয়া সালাফাও ওয়া আজরা")। ৪র্থ তাকবীর: সংক্ষিপ্ত বিরতির পর সালাম।',
          hi: '1ली तकबीर: सना/फ़ातिहा। 2री: दरूद इब्राहीम। 3री: मय्यित (बालिग़ या बच्चा) की दुआ। 4थी: सलाम।',
          ur: 'پہلی تکبیر: ثنا یا فاتحہ۔ دوسری: درود ابراہیم۔ تیسری: میت کی دعا (بالغ یا بچہ)۔ چوتھی: سلام۔',
          ar: 'الأولى: الاستفتاح أو الفاتحة (البخاري 1335). الثانية: الصلاة الإبراهيمية. الثالثة: الدعاء للميت (البالغ أو الفرط). الرابعة: التسليم.',
        },
      },
      {
        title: { en: 'Adult Child/Female Pronoun Note', bn: 'নারী ও শিশুর সর্বনাম পার্থক্য', hi: 'महिला/बच्चे के शब्द', ur: 'عورت اور بچے کے الفاظ', ar: 'فروق الضمائر للأنثى والطفل' },
        body: {
          en: 'In "Allahummaghfir lahu warhamhu..." (Sahih Muslim 963), use feminine pronouns (laha/warhamha) for a female adult. For a young child not yet accountable for sin, ask Allah to make the child a source of reward and intercession for parents (faratan wa ajra — verified in Hisnul Muslim chapter ar_057 below).',
          bn: 'প্রাপ্তবয়স্ক নারীর ক্ষেত্রে পুরুষবাচক "লাহু"-এর পরিবর্তে স্ত্রীবাচক "লাহা" বলবেন। আর অপ্রাপ্তবয়স্ক শিশুর ক্ষেত্রে পাপ মাফের বদলে পিতামাতার জন্য অগ্রগামী সওয়াব ও সুপারিশের দুআ করবেন (নিচের শিশু জানাজা অধ্যায় অডিও শুনুন)।',
          hi: 'महिला के लिए "लहा" और बच्चे के लिए माँ-बाप के सवाब व फ़रत की दुआ पढ़ें।',
          ur: 'عورت کے لیے "لہا" کے ضمائر، اور بچے کے لیے والدین کے لیے فرط و اجر کی دعا کریں۔',
          ar: 'يُؤَنَّث الضمير للمرأة (لها)، وللطفل يُدعى بأن يجعله الله فرطاً وذخراً لوالديه.',
        },
      },
    ],
    references: ['Sahih al-Bukhari 1335', 'Sahih Muslim 963', 'Sunan Abi Dawud 3201', 'Hisnul Muslim ch. 156–157'],
    verifiedAudio: [
      ISLAMHOUSE_CHAPTER_AUDIO.janaza_prayer_adult,
      ISLAMHOUSE_CHAPTER_AUDIO.janaza_prayer_child,
    ],
    searchKeywords: ['janaza prayer', 'funeral prayer', '4 takbir', 'জানাজার নামাজ', 'জানাজার দুআ', 'صلاة الجنازة'],
  },

  janaza_burial_etiquette: {
    id: 'janaza_burial_etiquette',
    title: {
      en: 'Burial, Placing in the Grave & Putting Earth',
      bn: 'দাফন, কবরে রাখা ও মাটি দেওয়ার নিয়ম',
      hi: 'दफ़्न, क़ब्र में रखना और मिट्टी देना',
      ur: 'تدفین، قبر میں اتارنا اور مٹی دینا',
      ar: 'الدفن وإنزال الميت وحثو التراب',
    },
    subtitle: {
      en: 'Lowering toward Qiblah, verified placing & post-burial steadfastness supplications',
      bn: 'কিবলামুখী করে রাখা, মাটি দেওয়া ও দাফনের পর দৃঢ়তার দুআ',
      hi: 'क़िब्ला रुख़ रखना, मिट्टी देना व दफ़्न के बाद दुआ',
      ur: 'قبلہ رخ لٹانا، مٹی ڈالنا اور بعد از تدفین استقامت کی دعا',
      ar: 'إنزال الميت إلى القبلة وحثو التراب والدعاء بالتثبيت',
    },
    grading: 'sahih',
    arabicText:
      'بِسْمِ اللَّهِ وَعَلَى مِلَّةِ رَسُولِ اللَّهِ • اسْتَغْفِرُوا لِأَخِيكُمْ، وَسَلُوا لَهُ التَّثْبِيتَ، فَإِنَّهُ الْآنَ يُسْأَلُ',
    transliteration: {
      en: 'Bismillahi wa ‘ala millati Rasulillah (Abi Dawud 3213). After burial: Istaghfiru li-akhikum was’alu lahut-tathbit, fa-innahul-ana yus’al (Abi Dawud 3221).',
      bn: 'বিসমিল্লাহি ওয়া আলা মিল্লাতি রাসূলিল্লাহ (আবু দাউদ ৩২১৩)। দাফনের পর: "তোমাদের ভাইয়ের জন্য ক্ষমা ও দৃঢ়তা প্রার্থনা করো, কেননা তাকে এখন জিজ্ঞাসা করা হচ্ছে" (আবু দাউদ ৩২২১)।',
      hi: 'बिस्मिल्लाहि व अला मिल्लति रसूलिल्लाह (अबू दाऊद 3213)। दफ़्न के बाद मग़फ़िरत व साबितक़दमी की दुआ करें (अबू दाऊद 3221)।',
      ur: 'بِسْمِ اللہِ وَعَلٰی مِلَّۃِ رَسُوْلِ اللہِ (ابو داؤد 3213)۔ تدفین کے بعد مغفرت و ثابت قدمی کی دعا کریں (ابو داؤد 3221)۔',
      ar: 'بسم الله وعلى ملة رسول الله، واستغفروا لأخيكم وسلوا له التثبيت فإنه الآن يُسأل.',
    },
    translation: {
      en: 'In the name of Allah and upon the way of the Messenger of Allah. After burial, seek forgiveness for your brother/sister and ask Allah to make them steadfast, for now they are being questioned.',
      bn: 'আল্লাহর নামে ও রাসূলুল্লাহ (সা.)-এর সুন্নাতের ওপর। দাফন শেষে মৃতের জন্য ক্ষমা ও প্রশ্নোত্তরে দৃঢ়তার দুআ করুন।',
      hi: 'अल्लाह के नाम से और रसूलुल्लाह (स.) के तरीके पर। दफ़्न के बाद अपने भाई/बहन के लिए माफ़ी व साबितक़दमी माँगें।',
      ur: 'اللہ کے نام سے اور رسول اللہ ﷺ کے طریقے پر۔ تدفین کے بعد اپنے بھائی/بہن کے لیے مغفرت اور ثابت قدمی مانگیں۔',
      ar: 'بسم الله وعلى ملة رسول الله، ثم الدعاء له بالمغفرت والتثبيت.',
    },
    sections: [
      {
        title: { en: 'Putting Earth & Grave Shape', bn: 'মাটি দেওয়া ও কবরের আকৃতি', hi: 'मिट्टी देना व क़ब्र की बनावट', ur: 'مٹی دینا اور قبر کی شکل', ar: 'حثو التراب وتسوية القبر' },
        body: {
          en: 'Turn the deceased gently onto their right side facing the Qiblah inside the grave. It is narrated to throw three handfuls of earth with both hands starting from the head side (Ibn Majah 1565; note: the Quranic verse 20:55 "Minha khalaqnakum..." is commonly recited in South Asian practice though scholars note weak chains for binding it specifically to throwing earth). Keep the grave mound modest (about a hand-span high), never plastered or elevated into a shrine (Muslim 969).',
          bn: 'কবরে ডান কাত করে কিবলামুখী শুইয়ে দিন। মাথার দিক থেকে দুই হাতে তিন মুঠো মাটি দেওয়ার বর্ণনা রয়েছে (ইবনে মাজাহ ১৫৬৫)। "মিনহা খালাকনাকুম..." আয়াতটি প্রচলিত হলেও মাটি দেওয়ার সাথে এর নির্দিষ্ট সনদ দুর্বল। কবর এক বিঘতের মতো সামান্য উঁচু রাখুন; পাকা করা বা মাজার বানানো নিষিদ্ধ (মুসলিম ৯৬৯)।',
          hi: 'क़िब्ला रुख़ दाहिनी करवट लिटाएँ। तीन मुट्ठी मिट्टी डालें। क़ब्र को ज़्यादा ऊँचा या पक्का न करें (मुस्लिम 969)।',
          ur: 'قبلہ رخ دائیں کروٹ لٹائیں، تین چلو مٹی ڈالنا مروی ہے، اور قبر کو پختہ یا بلند نہ بنائیں (مسلم 969)۔',
          ar: 'يوضع على شقه الأيمن مستقبل القبلة، ويُحثى ثلاث حثيات من التراب، ويُرفع القبر نحو شبر بلا تجصيص (مسلم 969).',
        },
      },
    ],
    references: ['Sunan Abi Dawud 3213', 'Sunan Abi Dawud 3221', 'Sahih Muslim 969', 'Sunan Ibn Majah 1565'],
    verifiedAudio: [
      ISLAMHOUSE_CHAPTER_AUDIO.placing_in_grave,
      ISLAMHOUSE_CHAPTER_AUDIO.after_burial,
    ],
    searchKeywords: ['burial', 'dafan', 'grave', 'earth', 'দাফন', 'কবর', 'মাটি দেওয়া', 'دفن'],
  },

  janaza_grave_visitation_salam: {
    id: 'janaza_grave_visitation_salam',
    title: {
      en: 'Grave Visitation, Salam & Duas for the Deceased',
      bn: 'কবর জিয়ারত, সালাম ও মৃতদের জন্য দুআ',
      hi: 'क़ब्र ज़ियारत, सलाम और दुआएँ',
      ur: 'زیارتِ قبور، سلام اور میت کے لیے دعائیں',
      ar: 'زيارة القبور والسلام والدعاء لأهلها',
    },
    subtitle: {
      en: 'Authentic Salam upon entering graveyards, etiquette & what to avoid',
      bn: 'কবরস্থানে প্রবেশের সহীহ সালাম, আদব ও বর্জনীয় বিষয়সমূহ',
      hi: 'क़ब्रिस्तान का सहीह सलाम, आदाब व मनाही',
      ur: 'قبرستان کا مسنون سلام، آداب اور ممنوع کام',
      ar: 'السلام الثابت على أهل القبور والآداب الشرعية',
    },
    grading: 'sahih',
    arabicText:
      'السَّلَامُ عَلَيْكُمْ أَهْلَ الدِّيَارِ مِنَ الْمُؤْمِنِينَ وَالْمُسْلِمِينَ، وَإِنَّا إِنْ شَاءَ اللَّهُ لَلَاحِقُونَ، نَسْأَلُ اللَّهَ لَنَا وَلَكُمُ الْعَافِيَةَ',
    transliteration: {
      en: 'As-salamu ‘alaykum ahlad-diyari minal-mu’minina wal-muslimin, wa inna in sha’Allahu lalahiqun, nas’alullaha lana wa lakumul-‘afiyah.',
      bn: 'আসসালামু আলাইকুম আহলাদ দিয়ারি মিনাল মু’মিনীনা ওয়াল মুসলিমীন, ওয়া ইন্না ইনশাআল্লাহু লালাহিকূন, নাসআলুল্লাহা লানা ওয়া লাকুমুল আফিয়াহ।',
      hi: 'अस्सलामु अलैकुम अहलद-दियारि मिनल-मुमिनीन वल-मुस्लिमीन, व इन्ना इंशाअल्लाहु ललाहिक़ून, नसअलुल्लाहा लना व लकुमुल-आफ़ियह।',
      ur: 'اَلسَّلَامُ عَلَیْکُمْ أَھْلَ الدِّیَارِ مِنَ الْمُؤْمِنِیْنَ وَالْمُسْلِمِیْنَ، وَإِنَّا إِنْ شَاءَ اللہُ لَلَاحِقُوْنَ، نَسْأَلُ اللہَ لَنَا وَلَکُمُ الْعَافِیَۃَ۔',
      ar: 'السلام عليكم أهل الديار من المؤمنين والمسلمين، وإنا إن شاء الله للاحقون، نسأل الله لنا ولكم العافية.',
    },
    translation: {
      en: 'Peace be upon you, dwellers of these abodes among the believers and Muslims. Indeed, if Allah wills, we shall join you. We ask Allah for well-being for ourselves and for you.',
      bn: 'হে মুমিন ও মুসলিম কবরবাসীগণ! আপনাদের ওপর শান্তি বর্ষিত হোক। ইনশাআল্লাহ আমরাও আপনাদের সাথে মিলিত হবো। আল্লাহর কাছে আমাদের ও আপনাদের জন্য নিরাপত্তা ও কল্যাণ প্রার্থনা করছি।',
      hi: 'ऐ मोमिन व मुस्लिम क़ब्र वालों! तुम पर सलामती हो। इंशाअल्लाह हम भी तुमसे आ मिलेंगे। हम अपने और तुम्हारे लिए अल्लाह से आफ़ियत माँगते हैं।',
      ur: 'اے مومن اور مسلمان قبر والو! تم پر سلامتی ہو۔ ان شاء اللہ ہم بھی تم سے ملنے والے ہیں۔ ہم اللہ سے اپنے اور تمہارے لیے عافیت مانگتے ہیں۔',
      ar: 'السلام عليكم أهل الديار من المؤمنين والمسلمين وإنا إن شاء الله بكم لاحقون، نسأل الله لنا ولكم العافية.',
    },
    sections: [
      {
        title: { en: 'Purpose & Etiquette', bn: 'উদ্দেশ্য ও আদব', hi: 'मक़सद व आदाब', ur: 'مقصد اور آداب', ar: 'المقصد والآداب' },
        body: {
          en: 'Visit graves to remember the Hereafter and pray FOR the deceased — never praying TO the deceased (Muslim 976–977). Avoid stepping or sitting on graves (Muslim 970), lighting candles, tying threads, or worshipping at tombs. Pray facing the Qiblah with sincerity.',
          bn: 'আখিরাত স্মরণ ও মৃতদের জন্য দুআ করতে কবর জিয়ারত করুন (মুসলিম ৯৭৬–৯৭৭)। কখনো মৃতের কাছে কিছু চাইবেন না। কবরের ওপর পা রাখা বা বসা নিষিদ্ধ (মুসলিম ৯৭০); মোমবাতি জ্বালানো, সুতা বাঁধা বা কবরে সিজদা করা থেকে বিরত থাকুন।',
          hi: 'आख़िरत की याद व मय्यित के लिए दुआ करने जाएँ; क़ब्र वालों से न माँगें। क़ब्र पर बैठना मना है (मुस्लिम 970)।',
          ur: 'آخرت کی یاد اور میت کے لیے دعا کریں؛ صاحبِ قبر سے نہ مانگیں اور قبر پر بیٹھنے سے بچیں (مسلم 970)۔',
          ar: 'تُزار القبور لتذكّر الآخرة والدعاء للأموات فقط، ويُنهى عن الجلوس عليها (مسلم 970) أو الدعاء لغير الله.',
        },
      },
    ],
    references: ['Sahih Muslim 970', 'Sahih Muslim 974–977'],
    verifiedAudio: [
      ISLAMHOUSE_CHAPTER_AUDIO.grave_visitation,
      ISLAMHOUSE_CHAPTER_AUDIO.grave_visitation_faris,
    ],
    relatedDuaIds: ['dua_visiting_graveyard'],
    searchKeywords: ['grave visitation', 'ziyarat', 'graveyard salam', 'কবর জিয়ারত', 'কবরের সালাম', 'زيارة القبور'],
  },
};
