import { StructuredEducationLesson } from './education-types-phase2';

/**
 * Structured Phase 2 life & annual worship articles:
 * - Munajat (distinguishing personal supplication from ritual prescriptions)
 * - Fasting & all 12 Hijri months (calendar order 1–12 with navigation-only star highlights)
 * - Qurbani
 * - Rights & Responsibilities
 */
export const PHASE2_LIFE_ARTICLES: Record<string, StructuredEducationLesson> = {
  // ===== 5. MUNAJAT =====
  munajat_guidance: {
    id: 'munajat_guidance',
    title: {
      en: 'Munajat — Personal Dua vs Ritual Prescription',
      bn: 'মোনাজাত — ব্যক্তিগত দুআ ও সুন্নাহর পার্থক্য',
      hi: 'मुनाजात — व्यक्तिगत दुआ बनाम अनिवार्य रस्म',
      ur: 'مناجات — ذاتی دعا اور مسنون عمل کا فرق',
      ar: 'المناجاة — الدعاء الشخصي مقابل التخصيص التعبدي',
    },
    subtitle: {
      en: 'How to make sincere supplication in your own language or authentic Arabic',
      bn: 'নিজের ভাষায় বা প্রামাণিক আরবি দুআয় আন্তরিক মোনাজাতের নিয়ম',
      hi: 'अपनी भाषा या प्रामाणिक अरबी दुआओं में सच्ची दुआ करने का तरीका',
      ur: 'اپنی زبان یا مستند عربی دعاؤں میں خالص مناجات کے آداب',
      ar: 'آداب الدعاء الصادق بالمأثور أو بلغة الداعي',
    },
    grading: 'etiquette',
    sections: [
      {
        title: {
          en: 'Personal Permissible Dua vs Prescribed Worship',
          bn: 'অনুমোদিত ব্যক্তিগত দুআ বনাম নির্ধারিত ইবাদত',
          hi: 'जायज़ निजी दुआ बनाम तयशुदा इबादत',
          ur: 'جائز ذاتی دعا بمقابلہ متعین عبادت',
          ar: 'الدعاء المباح مقابل التوقيف التعبدي',
        },
        body: {
          en: 'Outside obligatory ritual prayer recitation, speaking sincerely to Allah in any language (asking for guidance, forgiveness, health, family well-being, or lawful provision) is encouraged. Praise Allah and send Salawat on the Prophet ﷺ when making Dua. Avoid presenting newly coined collective post-Salah formulas as obligatory Sunnah.',
          bn: 'ফরজ নামাজের নির্ধারিত পাঠের বাইরে যেকোনো ভাষায় আল্লাহর কাছে আন্তরিকভাবে হেদায়েত, ক্ষমা, সুস্থতা, পরিবার ও হালাল রিজিকের জন্য দুআ করা উত্তম। দুআর শুরুতে আল্লাহর প্রশংসা ও নবী (সা.)-এর ওপর দরূদ পড়ুন। তবে নামাজ শেষে নির্দিষ্ট সমবেত মোনাজাতকে বাধ্যতামূলক ফরজ বা একক সুন্নাহ হিসেবে দাবি করা উচিত নয়।',
          hi: 'फ़र्ज़ नमाज़ के बाहर किसी भी भाषा में अल्लाह से सच्ची दुआ करना मुस्तहब है। दुआ से पहले हम्द और दरूद पढ़ें, लेकिन बाद के किसी नए सामूहिक तरीक़े को अनिवार्य सुन्नत न कहें।',
          ur: 'فرض نماز کے باہر کسی بھی زبان میں اللہ سے سچی دعا کرنا مستحب ہے؛ حمد و درود سے آغاز کریں اور کسی مخصوص اجتماعی طریقے کو فرض قرار نہ دیں۔',
          ar: 'خارج أذكار الصلاة المقررة يُشرع الدعاء الصادق بأي لغة، ويُستحب بدؤه بالحمد والصلاة على النبي ﷺ مع عدم إلزام الناس بصيغة جماعية مخترعة.',
        },
      },
    ],
    references: ['Quran 40:60 ("Call upon Me; I will respond")', 'Sunan Abi Dawud 1481 (praise & Salawat)'],
    relatedDuaIds: [
      'dua_rabbana_atina',
      'dua_rabbana_la_tuzigh',
      'dua_sayyidul_istighfar',
      'dua_post_salah_concluding_597a',
      'dua_post_salah_ainni_ala_dhikrika',
    ],
    searchKeywords: ['munajat', 'dua', 'supplication', 'মোনাজাত', 'দোয়া', 'مناجات'],
  },

  // ===== 7. FASTING & HIJRI MONTHS =====
  fasting_complete_guide: {
    id: 'fasting_complete_guide',
    title: {
      en: 'Fasting (Sawm) — Pillars, Suhoor, Iftar, Invalidators & Exemptions',
      bn: 'রোজা (সিয়াম) — বিধান, সেহরি, ইফতার, ভঙ্গের কারণ ও ছাড়',
      hi: 'रोज़ा (सौम) — शर्तें, सहरी, इफ़्तार, टूटने के कारण और छूट',
      ur: 'روزہ (صوم) — احکام، سحری، افطار، مفسدات اور رخصتیں',
      ar: 'الصيام — أركانه والسحور والإفطار والمفطرات والأعذار',
    },
    subtitle: {
      en: 'Ramadan essentials, Qada, Kaffarah, Fidyah, Tarawih, I‘tikaf & Laylat al-Qadr',
      bn: 'রমজানের ফরজ রোজা, কাজা, কাফফারা, ফিদিয়া, তারাবীহ, ইতিকাফ ও লাইলাতুল কদর',
      hi: 'रमज़ान, क़ज़ा, कफ़्फ़ारा, फ़िदया, तरावीह, एतिकाफ़ और लैलतुल क़द्र',
      ur: 'رمضان، قضاء، کفارہ، فدیہ، تراویح، اعتکاف اور لیلۃ القدر',
      ar: 'أساسيات رمضان والقضاء والكفارة والفدية والتراويح والاعتكاف وليلة القدر',
    },
    grading: 'quran',
    sections: [
      {
        title: { en: 'Core Rules & Intention', bn: 'মূল বিধান ও নিয়ত', hi: 'मुख्य नियम व नीयत', ur: 'بنیادی احکام و نیت', ar: 'الأحكام الأساسية والنية' },
        body: {
          en: 'Abstain from food, drink, and marital relations from true dawn (Fajr) until sunset (Maghrib) with sincere intention in the heart (no fixed Arabic spoken formula is required). Eat Suhoor before dawn (blessed Sunnah) and hasten Iftar at sunset.',
          bn: 'অন্তরে রোজার নিয়ত রেখে সুবহে সাদিক (ফজর) থেকে সূর্যাস্ত (মাগরিব) পর্যন্ত পানাহার ও দাম্পত্য সম্পর্ক থেকে বিরত থাকা। ফজরের আগে সেহরি খাওয়া বরকতময় সুন্নাহ এবং সূর্যাস্তের সাথে সাথে ইফতার করা উত্তম।',
          hi: 'दिल की नीयत के साथ फ़ज्र से मग़रिब तक खाने-पीने व हमबिस्तरी से रुकना। सहरी खाना सुन्नत है और वक़्त पर इफ़्तार करना बेहतर है।',
          ur: 'دل کی نیت کے ساتھ فجر سے غروبِ آفتاب تک کھانے پینے اور تعلقات سے رکنا۔ سحری مسنون ہے اور افطار میں جلدی کرنا بہتر ہے۔',
          ar: 'الإمساك عن المفطرات من الفجر الصادق حتى غروب الشمس بنية في القلب، ويُسن السحور وتعجيل الفطر.',
        },
      },
      {
        title: { en: 'Exemptions, Qada, Kaffarah & Fidyah', bn: 'ছাড়, কাজা, কাফফারা ও ফিদিয়া', hi: 'छूट, क़ज़ा, कफ़्फ़ारा और फ़िदया', ur: 'رخصتیں، قضاء، کفارہ اور فدیہ', ar: 'الأعذار والقضاء والكفارة والفدية' },
        body: {
          en: 'Temporarily ill people, travellers, and menstruating/postpartum women make up missed days later (Qada). Those with chronic inability to fast pay Fidyah (feeding a needy person per missed day). Deliberate marital violation during a Ramadan fast requires Kaffarah (severe expiation; consult a qualified scholar for individual cases).',
          bn: 'অস্থায়ী অসুস্থ, মুসাফির এবং ঋতুস্রাব/নিফাসকালীন নারীরা পরবর্তীতে কাজা করবেন। চিরস্থায়ী অক্ষম ব্যক্তি প্রতিটি রোজার বদলে ফিদিয়া দেবেন। রোজা অবস্থায় ইচ্ছাকৃত সহবাসের ক্ষেত্রে কাফফারা আবশ্যক (ব্যক্তিগত মাসআলার জন্য যোগ্য আলেমের পরামর্শ নিন)।',
          hi: 'बीमार, मुसाफ़िर और हैज़/निफ़ास वाली महिलाएँ बाद में क़ज़ा करें। स्थायी रूप से असमर्थ लोग फ़िदया दें।',
          ur: 'مریض، مسافر اور حیض و نفاس والی خواتین قضاء کریں؛ دائمی معذور فدیہ دیں۔',
          ar: 'المريض والمسافر والحائض والنفساء يقضون لاحقاً، والعاجز عجزاً دائماً يُطعم مسكيناً عن كل يوم (فدية).',
        },
      },
      {
        title: { en: 'I‘tikaf & Laylat al-Qadr', bn: 'ইতিকাফ ও লাইলাতুল কদর', hi: 'एतिकाफ़ और लैलतुल क़द्र', ur: 'اعتکاف اور لیلۃ القدر', ar: 'الاعتكاف وليلة القدر' },
        body: {
          en: 'Seek Laylat al-Qadr in the odd nights of the last 10 nights of Ramadan (Quran 97:3; Bukhari 2017). I‘tikaf is staying in the mosque for devotion during the final ten days.',
          bn: 'রমজানের শেষ দশকের বিজোড় রাতগুলোতে লাইলাতুল কদর অন্বেষণ করুন (কুরআন ৯৭:৩)। শেষ দশকে মসজিদে ইবাদতের উদ্দেশ্যে অবস্থান করাই ইতিকাফ।',
          hi: 'रमज़ान के आख़िरी दस दिनों की ताक़ रातों में लैलतुल क़द्र तलाश करें।',
          ur: 'رمضان کے آخری عشرے کی طاق راتوں میں لیلۃ القدر تلاش کریں۔',
          ar: 'تُتحرى ليلة القدر في الوتر من العشر الأواخر من رمضان مع مشروعية الاعتكاف في المسجد.',
        },
      },
    ],
    references: ['Quran 2:183–185', 'Quran 97:1–5', 'Sahih al-Bukhari 1923 (Suhoor)', 'Sahih al-Bukhari 2017 (Laylat al-Qadr)'],
    relatedDuaIds: ['dua_iftar_sunnah', 'dua_laylatul_qadr'],
    searchKeywords: ['fasting', 'sawm', 'roza', 'ramadan', 'suhoor', 'iftar', 'kaffarah', 'fidyah', 'itikaf', 'রোজা', 'রমজান', 'সেহরি', 'ইফতার'],
  },

  hijri_12_months_guide: {
    id: 'hijri_12_months_guide',
    title: {
      en: 'All 12 Hijri Months — Calendar Order & Occasions',
      bn: '১২টি হিজরি মাস — ধারাবাহিক তালিকা ও উল্লেখযোগ্য আমল',
      hi: 'सभी 12 हिजरी महीने — क्रम और प्रमुख अवसर',
      ur: 'تمام 12 ہجری مہینے — ترتیب اور اہم مواقع',
      ar: 'الأشهر الهجرية الاثنا عشر — الترتيب والمناسبات',
    },
    subtitle: {
      en: 'Muharram to Dhul Hijjah with navigation-only occasion markers',
      bn: 'মুহাররম থেকে জিলহজ পর্যন্ত প্রামাণিক উপলক্ষ ও নির্দেশিকা',
      hi: 'मुहर्रम से ज़िल-हिज्जा तक प्रमाणित अवसर',
      ur: 'محرم سے ذوالحجہ تک مستند مواقع',
      ar: 'من محرم إلى ذي الحجة مع العلامات الإرشادية الموثقة',
    },
    grading: 'sahih',
    showHijriStarsLegend: true,
    table: {
      heading: {
        en: '12 Lunar Months (★ = Navigation highlight only, not reward rank)',
        bn: '১২টি হিজরি মাস (★ = কেবল পড়ার নির্দেশিকা, সওয়াবের স্তর নয়)',
        hi: '12 हिजरी महीने (★ = केवल नेविगेशन संकेत)',
        ur: '12 ہجری مہینے (★ = صرف رہنمائی علامت)',
        ar: 'الأشهر الاثنا عشر (★ = علامة إرشادية فقط)',
      },
      columns: [
        { en: '#', bn: 'নং', hi: 'क्र.', ur: 'نمبر', ar: 'الرقم' },
        { en: 'Month', bn: 'মাস', hi: 'महीना', ur: 'مہینہ', ar: 'الشهر' },
        { en: 'Documented Status / Occasions', bn: 'প্রামাণিক মর্যাদা ও উপলক্ষ', hi: 'दर्ज महत्व व अवसर', ur: 'مستند حیثیت و مواقع', ar: 'الأحكام والمناسبات الموثقة' },
      ],
      rows: [
        [{ en: '1', bn: '১', hi: '1', ur: '1', ar: '1' }, { en: 'Muharram ★★', bn: 'মুহাররম ★★', hi: 'मुहर्रम ★★', ur: 'محرم ★★', ar: 'محرّم ★★' }, { en: 'Sacred month; voluntary fast of Ashura (10th, paired with 9th/11th).', bn: 'সম্মানিত মাস; আশুরার নফল রোজা (১০ তারিখ, সাথে ৯ বা ১১ তারিখ)।', hi: 'हुरमत वाला महीना; आशूरा का नफ़्ल रोज़ा (10 तारीख़)।', ur: 'حرمت والا مہینہ؛ عاشورہ کا نفلی روزہ (10 تاریخ)۔', ar: 'شهر حرام؛ صيام عاشوراء (10 مع 9 أو 11).' }],
        [{ en: '2', bn: '২', hi: '2', ur: '2', ar: '2' }, { en: 'Safar ★', bn: 'সফর ★', hi: 'सफ़र ★', ur: 'صفر ★', ar: 'صفر ★' }, { en: 'No bad omens in Islam (Bukhari 5707); regular daily worship.', bn: 'কোনো অশুভ লক্ষণ নেই (বুখারী ৫৭০৭); স্বাভাবিক ইবাদত।', hi: 'कोई बदशगुनी नहीं (बुख़ारी 5707)।', ur: 'کوئی نحوست نہیں (بخاری 5707)۔', ar: 'لا طيرة ولا شؤم في صفر (البخاري 5707).' }],
        [{ en: '3', bn: '৩', hi: '3', ur: '3', ar: '3' }, { en: 'Rabi‘ al-Awwal ★', bn: 'রবিউল আউয়াল ★', hi: 'रबी-उल-अव्वल ★', ur: 'ربیع الاول ★', ar: 'ربيع الأول ★' }, { en: 'Historical month of the Prophet’s ﷺ birth & passing; Hijrah arrival in Madinah.', bn: 'রাসূল (সা.)-এর জন্ম ও ওফাতের ঐতিহাসিক মাস; মদিনায় হিজরত।', hi: 'नबी (स.) के जन्म व विसाल का ऐतिहासिक महीना।', ur: 'ولادت و وصالِ نبوی ﷺ اور ہجرتِ مدینہ کا تاریخی مہینہ۔', ar: 'شهر مولد النبي ﷺ ووفاته ووصول الهجرة للمدينة.' }],
        [{ en: '4', bn: '৪', hi: '4', ur: '4', ar: '4' }, { en: 'Rabi‘ ath-Thani ★', bn: 'রবিউস সানি ★', hi: 'रबी-उस-सानी ★', ur: 'ربیع الثانی ★', ar: 'ربيع الآخر ★' }, { en: 'No special fixed rituals; focus on five prayers, Mon/Thu & white-day fasts.', bn: 'বিশেষ নির্ধারিত কোনো ইবাদত নেই; নিয়মিত ইবাদত ও নফল রোজা।', hi: 'कोई विशेष तय इबादत नहीं।', ur: 'کوئی خاص متعین عبادت نہیں۔', ar: 'لا عبادات خاصة مخصصة؛ التزام الطاعات المعتادة.' }],
        [{ en: '5', bn: '৫', hi: '5', ur: '5', ar: '5' }, { en: 'Jumada al-Ula ★', bn: 'জুমাদাল উলা ★', hi: 'जुमादा-अल-ऊला ★', ur: 'جمادی الاولیٰ ★', ar: 'جمادى الأولى ★' }, { en: 'Regular lunar month for consistent Salah, Quran & charity.', bn: 'নিয়মিত নামাজ, কুরআন ও সাদাকার মাস।', hi: 'नियमित इबादत व सदक़े का महीना।', ur: 'باقاعدہ عبادت و صدقہ۔', ar: 'شهر عادي للثبات على الصلاة والقرآن والصدقة.' }],
        [{ en: '6', bn: '৬', hi: '6', ur: '6', ar: '6' }, { en: 'Jumada al-Akhirah ★', bn: 'জুমাদাল উখরা ★', hi: 'जुमादा-अल-उख़रा ★', ur: 'جمادی الآخرہ ★', ar: 'جمادى الآخرة ★' }, { en: 'Regular lunar month; good time to complete missed Qada fasts.', bn: 'নিয়মিত মাস; ছুটে যাওয়া কাজা রোজা আদায়ের উত্তম সময়।', hi: 'बचे क़ज़ा रोज़े पूरे करने का अच्छा समय।', ur: 'رہ جانے والے قضاء روزے پورے کرنے کا مناسب وقت۔', ar: 'فرصة مناسبة لقضاء ما بقي من صيام رمضان.' }],
        [{ en: '7', bn: '৭', hi: '7', ur: '7', ar: '7' }, { en: 'Rajab ★★', bn: 'রজব ★★', hi: 'रजब ★★', ur: 'رجب ★★', ar: 'رجب ★★' }, { en: 'One of the 4 sacred months (Quran 9:36); avoid oppression; no unique fixed Rajab-specific prayer.', bn: 'চারটি সম্মানিত মাসের একটি (কুরআন ৯:৩৬); তবে রজবকেন্দ্রিক বিশেষ নির্ধারিত নামাজ প্রমাণিত নয়।', hi: '4 हुरमत वाले महीनों में से एक (क़ुरआन 9:36)।', ur: 'चार حرمت والے مہینوں میں سے ایک (قرآن 9:36)۔', ar: 'أحد الأشهر الحرم (التوبة: 36) بلا صلاة مخصوصة ثابتة.' }],
        [{ en: '8', bn: '৮', hi: '8', ur: '8', ar: '8' }, { en: 'Sha‘ban ★★', bn: 'শাবান ★★', hi: 'शाबान ★★', ur: 'شعبان ★★', ar: 'شعبان ★★' }, { en: 'Prophet ﷺ increased voluntary fasting in Sha‘ban (Bukhari 1969) preparing for Ramadan.', bn: 'রাসূল (সা.) শাবানে বেশি নফল রোজা রাখতেন (বুখারী ১৯৬৯)।', hi: 'नबी (स.) शाबान में ज़्यादा नफ़्ल रोज़े रखते थे (बुख़ारी 1969)।', ur: 'نبی ﷺ شعبان میں کثرت سے نفلی روزے رکھتے تھے (بخاری 1969)۔', ar: 'كان النبي ﷺ يكثر الصيام في شعبان (البخاري 1969).' }],
        [{ en: '9', bn: '৯', hi: '9', ur: '9', ar: '9' }, { en: 'Ramadan ★★★', bn: 'রমজান ★★★', hi: 'रमज़ान ★★★', ur: 'رمضان ★★★', ar: 'رمضان ★★★' }, { en: 'Obligatory month of fasting, Quran revelation, Tarawih, I‘tikaf & Laylat al-Qadr.', bn: 'ফরজ রোজার মাস, কুরআন নাজিল, তারাবীহ, ইতিকাফ ও লাইলাতুল কদর।', hi: 'फ़र्ज़ रोज़े, क़ुरआन, तरावीह और लैलतुल क़द्र।', ur: 'فرض روزے، نزولِ قرآن، تراویح اور لیلۃ القدر۔', ar: 'شهر الصيام الواجب والقرآن والتراويح وليلة القدر.' }],
        [{ en: '10', bn: '১০', hi: '10', ur: '10', ar: '10' }, { en: 'Shawwal ★★', bn: 'শাওয়াল ★★', hi: 'शव्वाल ★★', ur: 'شوال ★★', ar: 'شوّال ★★' }, { en: 'Eid al-Fitr (1st; fasting forbidden); recommended 6 voluntary fasts (Muslim 1164).', bn: '১ শাওয়াল ঈদুল ফিতর (রোজা নিষিদ্ধ); শাওয়ালের ৬ নফল রোজা (মুসলিম ১১৬৪)।', hi: '1 शव्वाल ईद-उल-फ़ित्र; 6 नफ़्ल रोज़े (मुस्लिम 1164)।', ur: 'یکم شوال عید الفطر؛ شوال کے 6 نفلی روزے (مسلم 1164)۔', ar: 'عيد الفطر (1) وصيام الست من شوال (مسلم 1164).' }],
        [{ en: '11', bn: '১১', hi: '11', ur: '11', ar: '11' }, { en: 'Dhul Qa‘dah ★★', bn: 'জিলকদ ★★', hi: 'ज़ुल-क़ादा ★★', ur: 'ذوالقعدہ ★★', ar: 'ذو القعدة ★★' }, { en: 'Sacred month (Quran 9:36) and one of the Hajj months.', bn: 'সম্মানিত মাস ও হজের মাসসমূহের একটি।', hi: 'हुरमत वाला महीना व हज के महीनों में से एक।', ur: 'حرمت والا مہینہ اور حج کے مہینوں میں سے ایک۔', ar: 'شهر حرام ومن أشهر الحج.' }],
        [{ en: '12', bn: '১২', hi: '12', ur: '12', ar: '12' }, { en: 'Dhul Hijjah ★★★', bn: 'জিলহজ ★★★', hi: 'ज़िल-हिज्जा ★★★', ur: 'ذوالحجہ ★★★', ar: 'ذو الحجة ★★★' }, { en: 'Sacred month; blessed first 10 days, Hajj, Day of Arafah (9th), Eid al-Adha & Qurbani (10th–12th/13th).', bn: 'সম্মানিত মাস; প্রথম ১০ দিন, হজ, আরাফার দিন (৯ম), ঈদুল আযহা ও কোরবানি।', hi: 'पहले 10 दिन, हज, अरफ़ाह (9), ईद-उल-अज़्हा और क़ुर्बानी।', ur: 'عشرہ ذوالحجہ، حج، یومِ عرفہ (9)، عید الاضحیٰ اور قربانی۔', ar: 'العشر المباركة والحج ويوم عرفة وعيد الأضحى والأضحية.' }],
      ],
    },
    sections: [],
    references: ['Quran 9:36 (4 sacred months)', 'Sahih al-Bukhari 969 (first 10 days of Dhul Hijjah)', 'Sahih Muslim 1162 (Muharram & Arafah)', 'Sahih Muslim 1164 (6 of Shawwal)'],
    searchKeywords: ['hijri', 'months', 'muharram', 'safar', 'rabi', 'rajab', 'shaban', 'ramadan', 'shawwal', 'dhul hijjah', 'হিজরি', 'মাস'],
  },

  // ===== 8. QURBANI =====
  qurbani_complete_guide: {
    id: 'qurbani_complete_guide',
    title: {
      en: 'Qurbani (Udhiyah) — Eligibility, Timing, Animal Conditions & Distribution',
      bn: 'কোরবানি — সামর্থ্য, সময়, পশুর শর্ত, নিয়ম ও বণ্টন',
      hi: 'क़ुर्बानी (उज़हिया) — पात्रता, समय, जानवर की शर्तें और तक़सीम',
      ur: 'قربانی (اضحیہ) — اہلیت، وقت، شرائط، طریقہ اور تقسیم',
      ar: 'الأضحية — حكمها ووقتها وشروطها وتوزيعها',
    },
    subtitle: {
      en: 'Complete summary with school differences (Hanafi Wajib vs Majority Sunnah)',
      bn: 'হানাফি (ওয়াজিব) ও অন্যান্য মাযহাবের (সুন্নাতে মুআক্কাদা) পার্থক্যসহ নির্দেশিকা',
      hi: 'हनफ़ी (वाजिब) व अन्य मज़हब (सुन्नत) के अंतर सहित',
      ur: 'حنفی (واجب) اور جمہور (سنتِ مؤکدہ) کے فرق سمیت',
      ar: 'بيان حكم الأضحية وأيام الذبح وشروط الأنعام',
    },
    grading: 'madhhab_ruling',
    sections: [
      {
        title: { en: 'Eligibility & Timing', bn: 'কার ওপর প্রযোজ্য ও সময়', hi: 'पात्रता और समय', ur: 'اہلیت اور وقت', ar: 'الاستطاعة والوقت' },
        body: {
          en: 'Hanafi: Wajib upon every sane, adult Muslim possessing wealth above Nisab during Qurbani days. Majority (Shafi‘i/Maliki/Hanbali): Strongly emphasized Sunnah (Sunnah Mu’akkadah) for those able. Time begins AFTER the Eid al-Adha prayer on 10 Dhul Hijjah and lasts until sunset on 12 Dhul Hijjah (Hanafi) or 13 Dhul Hijjah (Shafi‘i/majority).',
          bn: 'হানাফি: নেসাব পরিমাণ সম্পদের মালিক প্রাপ্তবয়স্ক ও সুস্থ মস্তিষ্কের প্রতিটি মুসলিমের ওপর ওয়াজিব। অন্যান্য মাযহাব: সামর্থ্যবানের ওপর সুন্নাতে মুআক্কাদা। সময় শুরু হয় ১০ জিলহজ ঈদের নামাজের পর; শেষ হয় ১২ জিলহজ সূর্যাস্ত পর্যন্ত (হানাফি) অথবা ১৩ জিলহজ সূর্যাস্ত পর্যন্ত (শাফেয়ী/অধিকাংশ)।',
          hi: 'हनफ़ी में निसाब के मालिक पर वाजिब, अन्य मज़हबों में सुन्नत मुअक्कदा। समय 10 ज़िल-हिज्जा की ईद नमाज़ के बाद शुरू होता है।',
          ur: 'حنفی مسلک میں صاحبِ نصاب پر واجب، جمہور کے ہاں سنتِ مؤکدہ ہے۔ وقت 10 ذوالحجہ نمازِ عید کے بعد شروع ہوتا ہے۔',
          ar: 'واجبة على الموسر عند الحنفية، وسنة مؤكدة عند الجمهور؛ ويبدأ وقتها بعد صلاة عيد الأضحى يوم 10 حتى غروب 12 (الحنفية) أو 13 (الجمهور).',
        },
      },
      {
        title: { en: 'Animals, Procedure & Distribution', bn: 'পশুর শর্ত, জবাই ও বণ্টন', hi: 'जानवर, ज़बह और तक़सीम', ur: 'جانور کی شرائط، ذبح اور تقسیم', ar: 'شروط البهيمة والذبح والتوزيع' },
        body: {
          en: 'Only livestock (sheep, goat, cattle/buffalo, camel) meeting minimum age and free from severe defects (blindness, obvious illness, severe lameness, extreme emaciation). One sheep/goat suffices for 1 share (or household in majority view); one cow/camel may be shared by up to 7 participants. Slaughter humanely with a sharp blade saying "Bismillah, Allahu Akbar." Common recommended division: 1/3 for family, 1/3 for relatives/neighbors, 1/3 for the needy.',
          bn: 'ছাগল/ভেড়া (১ অংশ), গরু/মহিষ/উট (সর্বোচ্চ ৭ অংশ) সুস্থ ও ত্রুটিমুক্ত হতে হবে। ধারালো ছুরি দিয়ে "বিসমিল্লাহি আল্লাহু আকবার" বলে জবাই করুন। প্রসিদ্ধ উত্তম বণ্টন: ১/৩ ভাগ পরিবার, ১/৩ ভাগ আত্মীয়-প্রতিবেশী এবং ১/৩ ভাগ দরিদ্রদের।',
          hi: 'बकरा/भेड़ (1 हिस्सा), गाय/ऊँट (7 हिस्से)। "बिस्मिल्लाह अल्लाहु अकबर" कहकर ज़बह करें। आम तौर पर 3 बराबर हिस्सों में बाँटना बेहतर है।',
          ur: 'بکرا/دنبہ (1 حصہ)، گائے/اونٹ (7 حصے)۔ "بسم اللہ اللہ اکبر" کہہ کر ذبح کریں۔ عموماً تین برابر حصے کرنا مستحب ہے۔',
          ar: 'من بهيمة الأنعام السليمة من العيوب المانعة؛ تُذكى بقول «بسم الله الله أكبر»، ويُستحب تقسيمها أثلاثاً للأهل والأقارب والفقراء.',
        },
      },
    ],
    references: ['Quran 22:34–37', 'Quran 108:2', 'Sahih al-Bukhari 5545', 'Sahih Muslim 1966'],
    searchKeywords: ['qurbani', 'udhiyah', 'sacrifice', 'eid al adha', 'কোরবানি', 'কুরবানি', 'قربانی'],
  },

  // ===== 9. RIGHTS & RESPONSIBILITIES =====
  rights_huquq_overview: {
    id: 'rights_huquq_overview',
    title: {
      en: 'Rights & Responsibilities (Huquq al-‘Ibad)',
      bn: 'হক ও অধিকার — পরিবার, সমাজ ও মানবিক দায়িত্ব',
      hi: 'हक़ और ज़िम्मेदारियाँ (हुक़ूक़ुल इबाद)',
      ur: 'حقوق و فرائض (حقوق العباد)',
      ar: 'الحقوق والواجبات (حقوق العباد)',
    },
    subtitle: {
      en: 'Parents, spouses, children, relatives, neighbors, mosque, Muslims & wider society',
      bn: 'পিতামাতা, স্বামী-স্ত্রী, সন্তান, আত্মীয়, প্রতিবেশী, মসজিদ ও সকল মানুষের হক',
      hi: 'माता-पिता, जीवनसाथी, औलाद, रिश्तेदार, पड़ोसी, मस्जिद और समाज',
      ur: 'والدین، میاں بیوی، اولاد، اقارب، پڑوسی، مسجد اور معاشرہ',
      ar: 'الوالدان والزوجان والأبناء والأقارب والجار والمسجد والمجتمع',
    },
    grading: 'quran',
    sections: [
      {
        title: { en: 'Parents, Spouses & Children', bn: 'পিতামাতা, স্বামী-স্ত্রী ও সন্তান', hi: 'माता-पिता, जीवनसाथी और औलाद', ur: 'والدین، میاں بیوی اور اولاد', ar: 'الوالدان والزوجان والأولاد' },
        body: {
          en: 'Parents: Respect, gentle speech, gratitude, care in old age, and praying for them (Quran 17:23–24). Spouses: Reciprocal mercy, fairness, consultation, trust, and dignified treatment (Quran 4:19, 30:21). Children: Love, lawful maintenance, fair treatment without favoritism, education, and moral guidance.',
          bn: 'পিতামাতা: সম্মান, নরম কথা, বার্ধক্যে সেবা ও দুআ (কুরআন ১৭:২৩–২৪)। স্বামী-স্ত্রী: পারস্পরিক দয়া, ন্যায়, পরামর্শ ও মর্যাদাপূর্ণ আচরণ (কুরআন ৩০:২১)। সন্তান: ভালোবাসা, হালাল ভরণপোষণ, ন্যায্য সমতা ও উত্তম শিক্ষা।',
          hi: 'माता-पिता की सेवा व सम्मान, पति-पत्नी में आपसी रहम व इंसाफ़, और बच्चों की बेहतर परवरिश व बराबरी।',
          ur: 'والدین کا احترام و خدمت، میاں بیوی کے درمیان باہمی رحمت و انصاف، اور اولاد کی عادلانہ تربیت۔',
          ar: 'بر الوالدين والإحسان إليهما، والمعاشرة بالمعروف بين الزوجين، والعدل والتربية الحسنة للأبناء.',
        },
      },
      {
        title: { en: 'Relatives, Neighbors, Mosque & Wider Society', bn: 'আত্মীয়, প্রতিবেশী, মসজিদ ও বৃহত্তর সমাজ', hi: 'रिश्तेदार, पड़ोसी, मस्जिद और समाज', ur: 'رشتہ دار، پڑوسی، مسجد اور معاشرہ', ar: 'الأقارب والجار والمسجد والمجتمع' },
        body: {
          en: 'Relatives: Keep ties of kinship (Silat ar-Rahim). Neighbors & community: Do not harm them, share kindness regardless of faith, and respect public spaces. Mosque: Cleanliness, quiet dignity, punctuality, and respect for fellow worshippers. Fellow Muslims & all humanity: Honesty, returning trusts, avoiding backbiting/envy, greeting peacefully, and showing compassion to every living creature.',
          bn: 'আত্মীয়স্বজন: সম্পর্ক বজায় রাখা। প্রতিবেশী ও সমাজ: কোনো কষ্ট না দেওয়া, ধর্ম-বর্ণ নির্বিশেষে সদাচরণ। মসজিদ: পরিচ্ছন্নতা, নীরবতা ও সম্মান রক্ষা। সকল মানুষ ও প্রাণী: সততা, আমানত রক্ষা, গীবত বর্জন এবং দয়া ও সহমর্মিতা প্রদর্শন।',
          hi: 'रिश्तेदारों से संबंध निभाएँ, पड़ोसियों को तकलीफ़ न दें, मस्जिद की सफ़ाई रखें और हर इंसान के साथ इंसाफ़ व दया करें।',
          ur: 'صلہ رحمی، پڑوسیوں کے حقوق، مسجد کا ادب، اور بلا تفریق تمام انسانوں کے ساتھ دیانت و ہمدردی۔',
          ar: 'صلة الرحم، والإحسان للجار، وتوقير المسجد، والصدق والأمانة والرحمة بجميع الناس والكائنات.',
        },
      },
    ],
    references: ['Quran 4:36', 'Quran 17:23–24', 'Sahih al-Bukhari 6018 (neighbor)', 'Sahih Muslim 45 (faith & brotherhood)'],
    relatedDuaIds: ['dua_for_parents_quran', 'dua_family_spouse_children'],
    searchKeywords: ['rights', 'huquq', 'parents', 'spouse', 'children', 'relatives', 'neighbors', 'society', 'হক', 'অধিকার', 'পিতামাতা', 'প্রতিবেশী'],
  },
};
