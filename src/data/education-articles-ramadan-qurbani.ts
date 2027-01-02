import { StructuredEducationLesson } from './education-types-phase2';

/**
 * Expanded Ramadan (3x10 segments with honest weak-hadith labeling on Ibn Khuzaymah 1887),
 * 12 individual Hijri month topical lessons, and expanded Qurbani lessons.
 */
export const PHASE2_RAMADAN_AND_QURBANI_LESSONS: Record<string, StructuredEducationLesson> = {
  // ===== RAMADAN SUB-LESSONS =====
  ramadan_first_10: {
    id: 'ramadan_first_10',
    title: { en: 'Ramadan: First 10 Days (Beginning)', bn: 'রমজান: প্রথম দশক (শুরু)', hi: 'रमज़ान: पहला अशरा (शुरुआत)', ur: 'رمضان: پہلا عشرہ (آغاز)', ar: 'رمضان: العشر الأولى (البداية)' },
    subtitle: { en: 'Building consistent fasting, Quran, prayer & honest note on the 3×10 narration', bn: 'রোজার শুরু, কুরআন ও নিয়মিত ইবাদত এবং ৩×১০ হাদীসের মানদণ্ড নোট', hi: 'शुरुआती दिन, नियमित इबादत और 3×10 रिवायत पर नोट', ur: 'ابتدائی دن، معمولات اور تین عشروں والی روایت کی وضاحت', ar: 'اغتنام بداية رمضان مع تنبيه حول حديث تقسيمه أثلاثاً' },
    grading: 'weak_note',
    gradingNote: {
      en: 'Honest hadith check: The popular narration dividing Ramadan strictly into "First 10 days = Mercy, Middle 10 = Forgiveness, Last 10 = Freedom from Fire" (Ibn Khuzaymah 1887 / Bayhaqi) is graded WEAK (Da‘if) by major hadith critics due to narrator ‘Ali ibn Zayd ibn Jad‘an (Al-Albani, Silsilah Da‘ifah 871). Authentic hadiths teach that Allah offers mercy, forgiveness, and liberation from the Fire EVERY night of Ramadan (Tirmidhi 682).',
      bn: 'হাদীস যাচাই নোট: "রমজানের প্রথম ১০ দিন রহমত, মাঝের ১০ দিন মাগফিরাত, শেষ ১০ দিন নাজাত" — এই প্রসিদ্ধ বর্ণনাটিকে (ইবনে খুযাইমা ১৮৮৭ / বায়হাকী) অধিকাংশ মুহাদ্দিস দুর্বল (যঈফ) বলেছেন (রাবী আলী ইবনে যায়েদ ইবনে জাদআনের কারণে; সিলসিলা যঈফা ৮৭১)। সহীহ হাদীস অনুযায়ী রমজানের প্রতিটি রাতেই আল্লাহ রহমত, ক্ষমা ও জাহান্নাম থেকে মুক্তি দান করেন (তিরমিযী ৬৮২)।',
      hi: 'हदीस जाँच नोट: "पहला अशरा रहमत, दूसरा मग़फ़िरत, तीसरा नजात" की प्रसिद्ध रिवायत (इब्ने ख़ुज़ैमा 1887) अधिकांश मुहद्दिसों के अनुसार ज़ईफ़ (कमज़ोर) है। सहीह हदीस के मुताबिक़ रमज़ान की हर रात में अल्लाह रहमत व नजात देता है (तिर्मिज़ी 682)।',
      ur: 'تحقیقی نوٹ: "پہلا عشرہ رحمت، دوسرا مغفرت، تیسرا نجات" والی روایت (ابن خزیمہ 1887) جمہور محدثین کے نزدیک ضعیف ہے۔ صحیح حدیث کے مطابق رمضان کی ہر رات مغفرت اور جہنم سے آزادی کی رات ہے (ترمذی 682)۔',
      ar: 'تنبيه حديثي: حديث «أوله رحمة وأوسطه مغفرة وآخره عتق من النار» (ابن خزيمة 1887) ضعيف عند جمهور المحدثين لعلة علي بن زيد بن جدعان (الضعيفة 871). والثابت الصحيح أن لله عتقاء في كل ليلة من رمضان (الترمذي 682).',
    },
    sections: [
      {
        title: { en: 'Focus for Days 1–10', bn: '১–১০ তারিখের করণীয়', hi: 'दिन 1–10 पर ध्यान', ur: 'پہلے دس دن کی توجہ', ar: 'أعمال العشر الأولى' },
        body: {
          en: 'Renew sincere intention, adjust sleep around Suhoor and Fajr, start a realistic daily Quran reading plan, protect the tongue from anger/gossip, and seek mercy and forgiveness from the very first night.',
          bn: 'আন্তরিক নিয়ত নবায়ন করুন, সেহরি ও ফজরের সাথে ঘুমের সময় মিলিয়ে নিন, প্রতিদিন কুরআন তিলাওয়াতের রুটিন করুন, রাগ ও গীবত থেকে জিহ্বাকে রক্ষা করুন এবং প্রথম রাত থেকেই ক্ষমা ও রহমত প্রার্থনা করুন।',
          hi: 'सच्ची नीयत करें, सहरी व फ़ज्र के अनुसार दिनचर्या बनाएं, रोज़ क़ुरआन पढ़ें और पहली ही रात से तौबा व रहमत माँगें।',
          ur: 'خالص نیت کریں، سحری اور فجر کے مطابق معمول بنائیں، روزانہ تلاوتِ قرآن شروع کریں اور پہلی ہی رات سے مغفرت طلب کریں۔',
          ar: 'تجديد النية وتنظيم الوقت مع السحور والفجر ووضع ورد يومي للقرآن وحفظ اللسان.',
        },
      },
    ],
    references: ['Sahih al-Bukhari 1901', 'Jami‘ at-Tirmidhi 682', 'Ibn Khuzaymah 1887 (weak chain)'],
    searchKeywords: ['ramadan', 'first 10', 'mercy', 'weak hadith', 'রমজান', 'প্রথম দশক', 'রহমত'],
  },

  ramadan_middle_10: {
    id: 'ramadan_middle_10',
    title: { en: 'Ramadan: Middle 10 Days (Days 11–20)', bn: 'রমজান: মধ্যবর্তী দশক (১১–২০)', hi: 'रमज़ान: दूसरा अशरा (11–20)', ur: 'رمضان: درمیانی عشرہ (11–20)', ar: 'رمضان: العشر الوسطى (11–20)' },
    subtitle: { en: 'Maintaining momentum, charity, guarding the fast & avoiding fatigue', bn: 'আমলের ধারাবাহিকতা, দান-সাদাকা, রোজার হেফাজত ও ক্লান্তি কাটিয়ে ওঠা', hi: 'इबादत की निरंतरता, सदक़ा और थकान से बचाव', ur: 'استقامت، صدقہ اور روزے کی حفاظت', ar: 'الثبات على الطاعة والصدقة وحفظ الصيام' },
    grading: 'sahih',
    gradingNote: {
      en: 'Remember: All of Ramadan carries mercy and forgiveness; do not restrict repentance only to days 11–20 (see weak-narration note in First 10 Days).',
      bn: 'স্মরণীয়: পুরো রমজানই রহমত ও ক্ষমার মাস; তওবা ও ক্ষমা কেবল ১১–২০ তারিখে সীমাবদ্ধ নয়।',
      hi: 'पूरा रमज़ान रहमत और मग़फ़िरत का है; तौबा हर रात की जाए।',
      ur: 'پورا رمضان رحمت و مغفرت کا مہینہ ہے؛ توبہ صرف دوسرے عشرے تک محدود نہیں۔',
      ar: 'رمضان كله شهر رحمة ومغفرة وعتق من النار.',
    },
    sections: [
      {
        title: { en: 'Renewing Effort in the Middle', bn: 'মধ্যভাগে উদ্যম ধরে রাখা', hi: 'बीच के दिनों में मेहनत बनाए रखना', ur: 'درمیان میں ہمت برقرار رکھنا', ar: 'تجديد النشاط في الوسط' },
        body: {
          en: 'Many people feel tired mid-month. Sustain congregational prayers, feed fasting people (Tirmidhi 807), increase Istighfar, keep charity consistent, and prepare mentally and practically for the final 10 nights.',
          bn: 'অনেকেই মাসের মাঝখানে কিছুটা ক্লান্ত হয়ে পড়েন। জামাতে নামাজ, রোজাদারকে ইফতার করানো (তিরমিযী ৮০৭), ইস্তিগফার ও দান-সাদাকা চালু রাখুন এবং শেষ দশকের জন্য মানসিক ও পারিবারিক প্রস্তুতি নিন।',
          hi: 'थकान के बावजूद जमाअत, रोज़ेदार को इफ़्तार कराना, इस्तिग़फ़ार और सदक़ा जारी रखें।',
          ur: 'تھکاوٹ کے باوجود جماعت، افطار کرانا، استغفار اور صدقہ جاری رکھیں اور آخری عشرے کی تیاری کریں۔',
          ar: 'المحافظة على الجماعة وتفطير الصائمين والصدقة والاستغفار والاستعداد للعشر الأواخر.',
        },
      },
    ],
    references: ['Jami‘ at-Tirmidhi 807 (feeding fasting person)', 'Sahih al-Bukhari 1902 (charity in Ramadan)'],
    searchKeywords: ['ramadan', 'middle 10', 'second 10', 'রমজান', 'মাঝের দশক', 'মধ্যবর্তী'],
  },

  ramadan_last_10_odd_nights: {
    id: 'ramadan_last_10_odd_nights',
    title: { en: 'Ramadan: Final 10 Days & Odd Nights', bn: 'রমজান: শেষ দশক ও বিজোড় রাতসমূহ', hi: 'रमज़ान: आख़िरी दस दिन व ताक़ रातें', ur: 'رمضان: آخری عشرہ اور طاق راتیں', ar: 'رمضان: العشر الأواخر والليالي الوترية' },
    subtitle: { en: 'Verified prophetic striving in nights 21, 23, 25, 27 & 29', bn: '২১, ২৩, ২৫, ২৭ ও ২৯ তারিখের রাতে রাসূল (সা.)-এর প্রমাণিত ইবাদত', hi: '21, 23, 25, 27 व 29 की रातों में विशेष इबादत', ur: '21، 23، 25، 27 اور 29 کی راتوں میں اجتہاد', ar: 'إحياء ليالي الوتر في العشر الأواخر' },
    grading: 'sahih',
    sections: [
      {
        title: { en: 'Prophetic Practice in the Last 10', bn: 'শেষ দশকে রাসূল (সা.)-এর আমল', hi: 'आख़िरी दस दिनों में सुन्नत तरीका', ur: 'آخری عشرے کا مسنون عمل', ar: 'هدي النبي ﷺ في العشر الأواخر' },
        body: {
          en: '‘Aishah (RA) reported that when the last ten nights began, the Prophet ﷺ tightened his waist belt (stayed devoted), stayed awake at night in prayer, and woke his family (Sahih al-Bukhari 2024). Seek Laylat al-Qadr across all odd nights (21, 23, 25, 27, 29 — Bukhari 2017), not just the 27th.',
          bn: 'আয়েশা (রা.) বর্ণনা করেন, শেষ দশক শুরু হলে রাসূল (সা.) নিজে ইবাদতে কোমর বেঁধে নামতেন, রাত জাগতেন এবং পরিবারকে জাগাতেন (সহীহ বুখারী ২০২৪)। কেবল ২৭ তারিখ নয়, সব বিজোড় রাতে (২১, ২৩, ২৫, ২৭, ২৯) লাইলাতুল কদর অন্বেষণ করুন।',
          hi: 'आख़िरी दस रातों में नबी (स.) खुद जागते और घरवालों को भी जगाते थे (बुख़ारी 2024)। सभी ताक़ रातों में क़द्र तलाशें।',
          ur: 'آخری عشرے میں نبی ﷺ خود بیدار رہتے اور گھر والوں کو بھی جگاتے تھے (بخاری 2024)۔ تمام طاق راتوں میں لیلۃ القدر تلاش کریں۔',
          ar: 'كان النبي ﷺ إذا دخل العشر شد مئزره وأحيا ليله وأيقظ أهله (البخاري 2024)، وتحري ليلة القدر في الوتر من العشر.',
        },
      },
    ],
    references: ['Sahih al-Bukhari 2024', 'Sahih al-Bukhari 2017', 'Quran 97:1–5'],
    relatedDuaIds: ['dua_laylatul_qadr'],
    searchKeywords: ['last 10', 'odd nights', 'laylatul qadr', 'শেষ দশক', 'বিজোড় রাত'],
  },

  ramadan_itikaf_qadr: {
    id: 'ramadan_itikaf_qadr',
    title: { en: 'I‘tikaf & Laylat al-Qadr', bn: 'ইতিকাফ ও লাইলাতুল কদর', hi: 'एतिकाफ़ और लैलतुल क़द्र', ur: 'اعتکاف اور لیلۃ القدر', ar: 'الاعتكاف وليلة القدر' },
    subtitle: { en: 'Rules of mosque seclusion & authentic supplication for the Night of Decree', bn: 'মসজিদে ইতিকাফের নিয়ম ও লাইলাতুল কদরের সহীহ দুআ', hi: 'एतिकाफ़ के नियम व लैलतुल क़द्र की सहीह दुआ', ur: 'اعتکاف کے احکام اور لیلۃ القدر کی صحیح دعا', ar: 'أحكام الاعتكاف ودعاء ليلة القدر الصحيح' },
    grading: 'sahih',
    sections: [
      {
        title: { en: 'I‘tikaf Essentials', bn: 'ইতিকাফের মূল নিয়ম', hi: 'एतिकाफ़ की मुख्य बातें', ur: 'اعتکاف کے بنیادی اصول', ar: 'أساسيات الاعتكاف' },
        body: {
          en: 'Enter the mosque before sunset on the 20th of Ramadan (common Sunnah Mu’akkadah ‘ala al-Kifayah in Hanafi fiqh; recommended Sunnah in majority view) and stay until Eid moon sighting. Leave only for genuine physical or required needs (e.g., bathroom, wudu, food if none can bring it).',
          bn: '২০ রমজান সূর্যাস্তের আগে মসজিদে প্রবেশ করে ঈদের চাঁদ দেখা পর্যন্ত ইবাদতে অবস্থান করা (হানাফি মতে সুন্নাতে মুআক্কাদা আলাল কিফায়া; অন্যদের মতে সুন্নাত)। কেবল জরুরি প্রয়োজনে (বাথরুম, ওজু ইত্যাদি) বাইরে যাওয়া বৈধ।',
          hi: '20 रमज़ान की मग़रिब से पहले मस्जिद में दाख़िल होकर ईद का चाँद दिखने तक इबादत करना।',
          ur: '20 رمضان کے غروب سے قبل مسجد میں داخل ہو کر چاند نظر آنے تک عبادت کرنا۔',
          ar: 'اللبث في المسجد بنية العبادة من غروب ليلة الحادي والعشرين حتى ثبوت هلال العيد.',
        },
      },
      {
        title: { en: 'Authentic Dua for Laylat al-Qadr', bn: 'লাইলাতুল কদরের প্রমাণিত দুআ', hi: 'लैलतुल क़द्र की प्रमाणित दुआ', ur: 'لیلۃ القدر کی مسنون دعا', ar: 'دعاء ليلة القدر' },
        body: {
          en: 'Allahumma innaka ‘afuwwun tuhibbul-‘afwa fa‘fu ‘anni — "O Allah, You are Pardoning and love to pardon, so pardon me." (Jami‘ at-Tirmidhi 3513). Linked below.',
          bn: 'আল্লাহুম্মা ইন্নাকা আফুওউন তুহিব্বুল আফওয়া ফা‘ফু আন্নী — নিচে মূল দুআ কার্ডে সংযুক্ত।',
          hi: 'अल्लाहुम्मा इन्नका अफ़ुव्वुन तुहिब्बुल अफ़्वा फ़अफ़ु अन्नी (तिर्मिज़ी 3513)।',
          ur: 'اللھم إنک عفو تحب العفو فاعف عنی (ترمذی 3513)۔',
          ar: 'اللهم إنك عفو تحب العفو فاعف عني (الترمذي 3513).',
        },
      },
    ],
    references: ['Sahih al-Bukhari 2026 (I‘tikaf)', 'Jami‘ at-Tirmidhi 3513', 'Quran 97:1–5'],
    relatedDuaIds: ['dua_laylatul_qadr'],
    searchKeywords: ['itikaf', 'qadr', 'ইতিকাফ', 'কদর', 'লাইলাতুল কদর'],
  },

  ramadan_suhoor_iftar: {
    id: 'ramadan_suhoor_iftar',
    title: { en: 'Suhoor & Iftar — Blessed Timing & Sunnah Etiquette', bn: 'সেহরি ও ইফতার — বরকতময় সময় ও সুন্নাত আদব', hi: 'सहरी और इफ़्तार — वक़्त और सुन्नत आदाब', ur: 'سحری اور افطار — وقت اور مسنون آداب', ar: 'السحور والإفطار — الوقت والآداب المسنونة' },
    subtitle: { en: 'Pre-dawn blessing, hastening sunset Iftar & verified Iftar supplication', bn: 'ফজরের আগে সেহরি, সূর্যাস্তে দ্রুত ইফতার ও প্রমাণিত ইফতারের দুআ', hi: 'सहरी की बरकत, वक़्त पर इफ़्तार व दुआ', ur: 'سحری کی برکت، افطار میں جلدی اور مسنون دعا', ar: 'بركة السحور وتعجيل الفطر والدعاء الثابت' },
    grading: 'sahih',
    sections: [
      {
        title: { en: 'Suhoor & Hastening Iftar', bn: 'সেহরি ও ইফতারের সময়', hi: 'सहरी और इफ़्तार का वक़्त', ur: 'سحری اور افطار کے اوقات', ar: 'السحور وتعجيل الإفطار' },
        body: {
          en: '"Take Suhoor, for in Suhoor there is blessing" (Sahih al-Bukhari 1923) — delay it until shortly before Fajr. Hasten to break the fast as soon as Maghrib (sunset) enters (Bukhari 1957), ideally with fresh or dry dates, or water.',
          bn: '"তোমরা সেহরি খাও, নিশ্চয়ই সেহরিতে বরকত রয়েছে" (সহীহ বুখারী ১৯২৩)। ফজরের কিছু আগে সেহরি খাওয়া উত্তম। আর সূর্যাস্ত নিশ্চিত হলেই খেজুর বা পানি দিয়ে দ্রুত ইফতার করুন (বুখারী ১৯৫৭)।',
          hi: '"सहरी खाओ, इसमें बरकत है" (बुख़ारी 1923)। सूरज डूबते ही खजूर या पानी से इफ़्तार करें (बुख़ारी 1957)।',
          ur: '"سحری کھاؤ اس میں برکت ہے" (بخاری 1923)۔ غروبِ آفتاب کے فوراً بعد کھجور یا پانی سے افطار کریں (بخاری 1957)۔',
          ar: '«تسحروا فإن في السحور بركة» (البخاري 1923)، وتعجيل الفطر بالتمر أو الماء عند التحقق من الغروب (البخاري 1957).',
        },
      },
    ],
    references: ['Sahih al-Bukhari 1923', 'Sahih al-Bukhari 1957', 'Sunan Abi Dawud 2357 (Iftar dua)'],
    relatedDuaIds: ['dua_iftar_sunnah'],
    searchKeywords: ['suhoor', 'sehri', 'iftar', 'dates', 'সেহরি', 'ইফতার'],
  },

  ramadan_charity_fitr: {
    id: 'ramadan_charity_fitr',
    title: {
      en: 'Ramadan Charity (Sadaqah) & Zakat al-Fitr (Fitrana)',
      bn: 'রমজানের দান-সাদাকা ও যাকাতুল ফিতর (ফিতরা)',
      hi: 'रमज़ान का सदक़ा और ज़कात-उल-फ़ित्र (फ़ितरा)',
      ur: 'رمضان کا صدقہ اور زکوٰۃ الفطر (فطرانہ)',
      ar: 'صدقة رمضان وزكاة الفطر',
    },
    subtitle: {
      en: 'Voluntary charity, obligatory Fitr charity before Eid prayer & school differences',
      bn: 'নফল দান-সাদাকা, ঈদের নামাজের আগে ফিতরা আদায়ের বিধান ও মাযহাবগত নোট',
      hi: 'सदक़ा, ईद की नमाज़ से पहले फ़ितरा और मज़हबी अंतर',
      ur: 'نفلی صدقہ، نمازِ عید سے قبل فطرانہ اور فقہی فرق',
      ar: 'الصدقة المستحبة وزكاة الفطر الواجبة قبل صلاة العيد والفروق الفقهية',
    },
    grading: 'madhhab_ruling',
    schoolNote: {
      en: 'Amount & form: Hanafi allows one Sa‘ of dates/barley/raisins or half Sa‘ of wheat (or cash value in modern practice for ease of the poor). Majority (Shafi‘i/Maliki/Hanbali) specify one Sa‘ of local staple food (~2.2–2.5 kg depending on grain) and generally prefer food over cash, while Hanafi permits cash value.',
      bn: 'পরিমাণ ও পদ্ধতি: হানাফি মতে গম/আটা অর্ধ সা‘ (প্রায় ১.৬৫ কেজি) বা খেজুর/যব/কিশমিশ এক সা‘ (অথবা দরিদ্রের সুবিধার্থে সমপরিমাণ নগদ অর্থ)। শাফেয়ী/মালেকী/হাম্বলি মতে স্থানীয় প্রধান খাদ্য এক সা‘ (~২.২–২.৫ কেজি) এবং প্রধানত খাদ্যদ্রব্য দেওয়াই উত্তম।',
      hi: 'हनफ़ी: आधा सा‘ गेहूँ या एक सा‘ खजूर/जौ या नक़द मूल्य। शाफ़ई/मालिकी/हंबली: स्थानीय मुख्य अनाज एक सा‘।',
      ur: 'حنفی: نصف صاع گندم یا ایک صاع کھجور/جو یا اس کی قیمت۔ جمہور: مقامی غالب غذا کا ایک صاع۔',
      ar: 'الجمهور: صاع من غالب قوت البلد؛ والحنفية يجيزون إخراج القيمة نقداً لمصلحة الفقير.',
    },
    sections: [
      {
        title: {
          en: 'Generosity in Ramadan',
          bn: 'রমজানে দান-সাদাকার গুরুত্ব',
          hi: 'रमज़ान में दान और सदक़ा',
          ur: 'رمضان میں صدقہ و سخاوت',
          ar: 'الجود والصدقة في رمضان',
        },
        body: {
          en: 'Ibn ‘Abbas (RA) narrated that the Prophet ﷺ was the most generous of people, and he was even more generous in Ramadan (Sahih al-Bukhari 1902). Support poor families, feed fasting persons, clear urgent debts, and calculate annual Zakat accurately using local reliable guidance.',
          bn: 'ইবনে আব্বাস (রা.) বর্ণনা করেন, রাসূল (সা.) মানুষের মধ্যে সর্বাধিক দানশীল ছিলেন এবং রমজানে তাঁর দানশীলতা আরও বৃদ্ধি পেত (সহীহ বুখারী ১৯০২)। দরিদ্র পরিবারকে সহায়তা করুন, রোজাদারকে ইফতার করান এবং নির্ভরযোগ্য হিসাব অনুযায়ী বার্ষিক যাকাত আদায় করুন।',
          hi: 'नबी (स.) सबसे अधिक सख़ी थे और रमज़ान में उनकी सख़ावत और बढ़ जाती थी (बुख़ारी 1902)। ज़रूरतमंदों की मदद और ज़कात समय पर अदा करें।',
          ur: 'نبی ﷺ سب سے زیادہ سخی تھے اور رمضان میں آپ کی سخاوت اور بڑھ جاتی تھی (بخاری 1902)۔ غریبوں کی مدد اور زکوٰۃ کی ادائیگی کریں۔',
          ar: 'كان النبي ﷺ أجود الناس وكان أجود ما يكون في رمضان (البخاري 1902). احرص على الصدقة وتفطير الصائمين وإخراج الزكاة.',
        },
      },
      {
        title: {
          en: 'Zakat al-Fitr (Fitrana) — Timing & Purpose',
          bn: 'যাকাতুল ফিতর (ফিতরা) — উদ্দেশ্য ও সময়',
          hi: 'ज़कात-उल-फ़ित्र — मक़सद और वक़्त',
          ur: 'زکوٰۃ الفطر — مقصد اور وقت',
          ar: 'زكاة الفطر — حكمتها ووقتها',
        },
        body: {
          en: 'Obligatory upon every Muslim who possesses surplus food/wealth beyond daily need (paid on behalf of oneself and dependents). It purifies the fast from idle talk and feeds the poor on Eid day (Sunan Abi Dawud 1609). Pay it BEFORE the Eid al-Fitr prayer; if delayed past the prayer without excuse, it counts as ordinary charity (Bukhari 1503).',
          bn: 'দৈনন্দিন প্রয়োজনের অতিরিক্ত খাদ্য/সম্পদ থাকলে প্রত্যেক সামর্থ্যবান মুসলিমের ওপর নিজের ও অধীনস্থদের পক্ষ থেকে ফিতরা আদায় করা ওয়াজিব। এটি রোজার ত্রুটি মোচন করে ও ঈদের দিন দরিদ্রদের খাবারের ব্যবস্থা করে (আবু দাউদ ১৬০৯)। অবশ্যই ঈদুল ফিতরের নামাজের আগে আদায় করতে হবে (বুখারী ১৫০৩)।',
          hi: 'यह रोज़े की पाकीज़गी और ईद पर ग़रीबों के खाने के लिए फ़र्ज़ है (अबू दाऊद 1609)। इसे ईद की नमाज़ से पहले अदा करें।',
          ur: 'یہ روزے کی طہارت اور عید کے دن مساکین کی کفالت کے لیے لازم ہے (ابوداؤد 1609)۔ اسے نمازِ عید سے قبل ادا کریں۔',
          ar: 'طُهرة للصائم وطُعمة للمساكين (أبو داود 1609)، وتُؤدى قبل صلاة عيد الفطر (البخاري 1503).',
        },
      },
    ],
    references: [
      'Sahih al-Bukhari 1902 (Generosity in Ramadan)',
      'Sahih al-Bukhari 1503 (Zakat al-Fitr)',
      'Sunan Abi Dawud 1609 (Purification & feeding the poor)',
    ],
    searchKeywords: ['ramadan charity', 'sadaqah', 'zakat al fitr', 'fitrana', 'ফিতরা', 'যাকাতুল ফিতর', 'দান'],
  },

  // ===== 12 INDIVIDUAL HIJRI MONTH LESSONS =====
  ...Object.fromEntries(
    ([
      [1, 'muharram', 'Muharram', 'মুহাররম', 'मुहर्रम', 'محرم', 'محرّم', 2, 'Sacred month; Ashura voluntary fast (10th paired with 9th or 11th).', 'সম্মানিত মাস; আশুরার নফল রোজা (১০ তারিখ, সাথে ৯ বা ১১ তারিখ)।', 'Quran 9:36 · Sahih Muslim 1162–1163'],
      [2, 'safar', 'Safar', 'সফর', 'सफ़र', 'صفر', 'صفر', 1, 'No bad omens or misfortune in Safar (Bukhari 5707); regular worship.', 'সফর মাসে কোনো অশুভ লক্ষণ নেই (বুখারী ৫৭০৭); স্বাভাবিক ইবাদত।', 'Sahih al-Bukhari 5707'],
      [3, 'rabi_ul_awwal', 'Rabi‘ al-Awwal', 'রবিউল আউয়াল', 'रबी-उल-अव्वल', 'ربیع الاول', 'ربيع الأول', 1, 'Historical month of the Prophet’s ﷺ birth, Hijrah arrival in Madinah & passing.', 'রাসূল (সা.)-এর জন্ম, মদিনায় হিজরত ও ওফাতের ঐতিহাসিক মাস।', 'Seerah / Sahih al-Bukhari 3906'],
      [4, 'rabi_uth_thani', 'Rabi‘ ath-Thani', 'রবিউস সানি', 'रबी-उस-सानी', 'ربیع الثانی', 'ربيع الآخر', 1, 'No unique fixed ritual; maintain daily Salah, Mon/Thu & white-day fasts.', 'বিশেষ নির্ধারিত ইবাদত নেই; নিয়মিত নামাজ ও নফল রোজা রাখুন।', 'General Sunnah (Mon/Thu & 13–15 fasts)'],
      [5, 'jumada_al_ula', 'Jumada al-Ula', 'জুমাদাল উলা', 'जुमादा-अल-ऊला', 'جمادی الاولیٰ', 'جمادى الأولى', 1, 'Regular lunar month for consistent worship, charity & Quran.', 'নিয়মিত নামাজ, কুরআন ও সাদাকার মাস।', 'General Sunnah'],
      [6, 'jumada_al_akhirah', 'Jumada al-Akhirah', 'জুমাদাল উখরা', 'जुमादा-अल-उख़रा', 'جمادی الآخرہ', 'جمادى الآخرة', 1, 'Good time to complete missed Qada fasts before Rajab/Sha‘ban.', 'রজব ও শাবানের আগেই ছুটে যাওয়া কাজা রোজা আদায়ের উত্তম সময়।', 'General jurisprudence'],
      [7, 'rajab', 'Rajab', 'রজব', 'रजब', 'رجب', 'رجب', 2, 'One of the four sacred months (Quran 9:36); no unique fixed Rajab-only prayer is authenticated.', 'চারটি সম্মানিত মাসের একটি (কুরআন ৯:৩৬); তবে রজবকেন্দ্রিক কোনো বিশেষ নামাজ প্রমাণিত নয়।', 'Quran 9:36'],
      [8, 'shaban', 'Sha‘ban', 'শাবান', 'शाबान', 'شعبان', 'شعبان', 2, 'Prophet ﷺ increased voluntary fasting in Sha‘ban (Bukhari 1969) preparing for Ramadan.', 'রাসূল (সা.) শাবানে বেশি নফল রোজা রাখতেন (বুখারী ১৯৬৯)।', 'Sahih al-Bukhari 1969'],
      [9, 'ramadan', 'Ramadan', 'রমজান', 'रमज़ान', 'رمضان', 'رمضان', 3, 'Month of obligatory fasting, Quran revelation, Tarawih, I‘tikaf & Laylat al-Qadr.', 'ফরজ রোজা, কুরআন নাজিল, তারাবীহ, ইতিকাফ ও লাইলাতুল কদরের মাস।', 'Quran 2:183–185 · Quran 97:1–5'],
      [10, 'shawwal', 'Shawwal', 'শাওয়াল', 'शव्वाल', 'شوال', 'شوّال', 2, 'Eid al-Fitr on the 1st (fasting prohibited); 6 recommended voluntary fasts (Muslim 1164).', '১ শাওয়াল ঈদুল ফিতর (রোজা নিষিদ্ধ); শাওয়ালের ৬ নফল রোজা (মুসলিম ১১৬৪)।', 'Sahih Muslim 1164'],
      [11, 'dhul_qadah', 'Dhul Qa‘dah', 'জিলকদ', 'ज़ुल-क़ादा', 'ذوالقعدہ', 'ذو القعدة', 2, 'Sacred month (Quran 9:36) and one of the Hajj months.', 'সম্মানিত মাস এবং হজের মাসসমূহের একটি।', 'Quran 9:36 · Quran 2:197'],
      [12, 'dhul_hijjah', 'Dhul Hijjah', 'জিলহজ', 'ज़िल-हिज्जा', 'ذوالحجہ', 'ذو الحجة', 3, 'Sacred month; blessed first 10 days (Bukhari 969), Hajj, Arafah (9th), Eid al-Adha & Qurbani.', 'সম্মানিত মাস; প্রথম ১০ দিন, হজ, আরাফা (৯ম), ঈদুল আযহা ও কোরবানি।', 'Sahih al-Bukhari 969 · Sahih Muslim 1162'],
    ] as const).map(([num, slug, en, bn, hi, ur, ar, stars, noteEn, noteBn, ref]) => [
      `hijri_month_${num}_${slug}`,
      {
        id: `hijri_month_${num}_${slug}`,
        title: {
          en: `${num}. ${en} ${'★'.repeat(stars)}`,
          bn: `${num}. ${bn} ${'★'.repeat(stars)}`,
          hi: `${num}. ${hi} ${'★'.repeat(stars)}`,
          ur: `${num}. ${ur} ${'★'.repeat(stars)}`,
          ar: `${num}. ${ar} ${'★'.repeat(stars)}`,
        },
        subtitle: {
          en: `Month ${num} of 12 · ${noteEn}`,
          bn: `১২ মাসের ${num}তম · ${noteBn}`,
          hi: `12 महीनों में ${num}वाँ · ${noteEn}`,
          ur: `12 مہینوں میں ${num}واں · ${noteEn}`,
          ar: `الشهر ${num} من 12 · ${noteEn}`,
        },
        grading: 'sahih',
        showHijriStarsLegend: true,
        navigationStars: stars as 1 | 2 | 3,
        sections: [
          {
            title: {
              en: 'Verified Status & Key Occasions',
              bn: 'প্রামাণিক মর্যাদা ও উল্লেখযোগ্য আমল',
              hi: 'प्रमाणित महत्व व अवसर',
              ur: 'مستند حیثیت اور اہم مواقع',
              ar: 'الأحكام والمناسبات الموثقة',
            },
            body: { en: noteEn, bn: noteBn, hi: noteEn, ur: noteEn, ar: noteEn },
          },
        ],
        references: [ref],
        searchKeywords: ['hijri', slug, en.toLowerCase(), bn, `month ${num}`],
      } satisfies StructuredEducationLesson,
    ])
  ),

  // ===== EXPANDED QURBANI SUB-LESSONS =====
  qurbani_preparations: {
    id: 'qurbani_preparations',
    title: { en: 'Preparations Before Sacrifice (1–10 Dhul Hijjah)', bn: 'কোরবানির পূর্বপ্রস্তুতি (১–১০ জিলহজ)', hi: 'क़ुर्बानी से पहले की तैयारी', ur: 'قربانی سے پہلے کی تیاریاں', ar: 'الاستعداد قبل الأضحية' },
    subtitle: { en: 'Intention, planning, hair/nail ruling (school views) & budgeting lawfully', bn: 'নিয়ত, চুল-নখ না কাটার মাসআলা (মাযহাবগত মত) ও হালাল অর্থায়ন', hi: 'नीयत, बाल/नाखून का मसअला और हलाल तैयारी', ur: 'نیت، بال اور ناخن کا حکم اور حلال انتظام', ar: 'النية وحكم الأخذ من الشعر والأظافر والاستعداد الحلال' },
    grading: 'madhhab_ruling',
    schoolNote: {
      en: 'Sahih Muslim 1977 advises those intending to sacrifice to refrain from cutting hair and nails from 1 Dhul Hijjah until the sacrifice: Hanbali considers it prohibited/strict, Shafi‘i & Maliki consider it discouraged (makruh), Hanafi considers refraining recommended (mustahabb) for those offering Qurbani.',
      bn: 'সহীহ মুসলিম ১৯৭৭-এ কোরবানিদাতাকে ১ জিলহজ থেকে জবাই পর্যন্ত চুল ও নখ না কাটার নির্দেশ এসেছে: হাম্বলি মতে নিষিদ্ধ, শাফেয়ী/মালেকী মতে মাকরুহ এবং হানাফি মতে না কাটা মুস্তাহাব।',
      hi: 'सहीह मुस्लिम 1977 के अनुसार 1 ज़िल-हिज्जा से क़ुर्बानी तक बाल व नाखून न काटना (हंबली: मना, हनफ़ी: मुस्तहब)।',
      ur: 'صحیح مسلم 1977 کے مطابق یکم ذوالحجہ سے قربانی تک بال و ناخن نہ کاٹنا (حنبلی: ناجائز، حنفی: مستحب)۔',
      ar: 'صحيح مسلم 1977: الإمساك عن الشعر والأظافر لمن أراد الأضحية (واجب عند الحنابلة، مكروه تنزيهاً عند الشافعية والمالكية، ومستحب عند الحنفية).',
    },
    sections: [
      {
        title: { en: 'Practical & Spiritual Preparation', bn: 'আত্মিক ও ব্যবহারিক প্রস্তুতি', hi: 'रूहानी व व्यावहारिक तैयारी', ur: 'روحانی اور عملی تیاری', ar: 'الاستعداد الإيماني والعملي' },
        body: {
          en: 'Ensure earnings for Qurbani are strictly halal, verify the animal’s health and age in advance, arrange a clean hygienic slaughter space, a trained slaughterer, sharp knife, and bags for fair distribution.',
          bn: 'কোরবানির অর্থ সম্পূর্ণ হালাল হওয়া নিশ্চিত করুন, আগে থেকেই পশুর বয়স ও সুস্থতা দেখুন, পরিষ্কার স্থান, দক্ষ জবাইকারী, ধারালো ছুরি ও বণ্টনের ব্যবস্থা করে রাখুন।',
          hi: 'क़ुर्बानी की कमाई हलाल हो, जानवर की सेहत व उम्र देखें और सफ़ाई व बंटवारे की तैयारी रखें।',
          ur: 'حلال مال، صحت مند جانور، صاف جگہ، ماہر ذبح کرنے والے اور تقسیم کا قبل از وقت انتظام کریں۔',
          ar: 'التأكد من المال الحلال وسلامة الأضحية وتجهيز مكان نظيف وسكين حادة وتنظيم التوزيع.',
        },
      },
    ],
    references: ['Sahih Muslim 1977', 'Quran 22:37 (taqwa reaches Allah)'],
    searchKeywords: ['qurbani preparation', 'hair nails', 'dhul hijjah', 'কোরবানি প্রস্তুতি'],
  },

  qurbani_dhul_hijjah_first10: {
    id: 'qurbani_dhul_hijjah_first10',
    title: { en: 'Virtues of First 10 Days of Dhul Hijjah & Arafah', bn: 'জিলহজের প্রথম ১০ দিনের ফজিলত ও আরাফার রোজা', hi: 'ज़िल-हिज्जा के पहले 10 दिन और अरफ़ाह', ur: 'عشرہ ذوالحجہ کی فضیلت اور روزۂ عرفہ', ar: 'فضل العشر الأول من ذي الحجة ويوم عرفة' },
    subtitle: { en: 'Greatest days of good deeds, Takbir & recommended fast on 9th for non-pilgrims', bn: 'সর্বশ্রেষ্ঠ নেক আমলের দিন, তাকবীর ও হাজী ব্যতীত আরাফার রোজা', hi: 'नेक अमल के सबसे अफ़ज़ल दिन व 9 तारीख़ का रोज़ा', ur: 'بہترین دن اور غیر حاجیوں کے لیے عرفہ کا روزہ', ar: 'أعظم أيام العمل الصالح وصيام عرفة لغير الحاج' },
    grading: 'sahih',
    sections: [
      {
        title: { en: 'Authentic Virtues', bn: 'সহীহ হাদীসে বর্ণিত ফজিলত', hi: 'प्रमाणित फ़ज़ीलत', ur: 'صحیح احادیث میں فضیلت', ar: 'الفضائل الثابتة' },
        body: {
          en: 'The Prophet ﷺ said there are no days in which righteous deeds are more beloved to Allah than these ten days (Sahih al-Bukhari 969). Fasting on the Day of Arafah (9 Dhul Hijjah) for non-pilgrims expiates sins of the previous and coming year (Sahih Muslim 1162).',
          bn: 'রাসূল (সা.) বলেন, এই দশ দিনের নেক আমলের চেয়ে অধিক প্রিয় আমল আর কোনো দিনে নেই (সহীহ বুখারী ৯৬৯)। হাজী ব্যতীত আরাফার দিনে (৯ জিলহজ) রোজা রাখলে বিগত ও আগামী এক বছরের সগীরা গুনাহ মাফ হয় (সহীহ মুসলিম ১১৬২)।',
          hi: 'इन दस दिनों से बढ़कर कोई नेक अमल अल्लाह को प्यारा नहीं (बुख़ारी 969)। 9 ज़िल-हिज्जा का रोज़ा दो साल के गुनाहों का कफ़्फ़ारा है (मुस्लिम 1162)।',
          ur: 'ان دس دنوں کا نیک عمل اللہ کو سب سے زیادہ محبوب ہے (بخاری 969) اور یومِ عرفہ کا روزہ دو سال کے گناہوں کا کفارہ ہے (مسلم 1162)۔',
          ar: '«ما من أيام العمل الصالح فيهن أحب إلى الله من هذه الأيام» (البخاري 969)، وصيام عرفة يكفر السنة الماضية والباقية (مسلم 1162).',
        },
      },
      {
        title: {
          en: 'Crescent Sighting & No Established "15-Day" Observance',
          bn: 'চাঁদ দেখা ও ১৫ দিনের বিশেষ কোনো আমল প্রমাণিত নয়',
          hi: 'चाँद देखना और 15 दिन की कोई ख़ास इबादत नहीं',
          ur: 'چاند کی رویت اور 15 دن کے کسی خاص عمل کی نفی',
          ar: 'ثبوت الهلال وعدم ثبوت تخصيص خمسة عشر يوماً',
        },
        body: {
          en: 'Confirm the start of Dhul Hijjah by verified local crescent sighting / official announcement. Important clarification: The verified Sunnah honors the FIRST 10 days (1–10 Dhul Hijjah) plus the three Days of Tashriq (11–13 Dhul Hijjah — making 13 days total with Eid). There is NO established special 15-day observance or ritual for Dhul Hijjah in Quran or authentic Hadith.',
          bn: 'নির্ভরযোগ্য স্থানীয় চাঁদ দেখা বা সরকারি ঘোষণার মাধ্যমে জিলহজ মাসের শুরু নিশ্চিত করুন। গুরুত্বপূর্ণ স্পষ্টীকরণ: কুরআন ও সহীহ হাদীসে জিলহজের প্রথম ১০ দিন (১–১০ জিলহজ) এবং তাশরীকের ৩ দিন (১১–১৩ জিলহজ) প্রমাণিত। জিলহজ উপলক্ষে ১৫ দিনব্যাপী কোনো বিশেষ নির্ধারিত আমল বা উৎসব ইসলামী শরীয়তে প্রমাণিত নয়।',
          hi: 'ज़िल-हिज्जा की शुरुआत स्थानीय चाँद दिखने से तय करें। प्रमाणित सुन्नत पहले 10 दिन और तशरीक़ के 3 दिन (11–13) तक है; 15 दिनों की कोई ख़ास इबादत या रिवाज साबित नहीं है।',
          ur: 'ذوالحجہ کا آغاز مقامی رویتِ ہلال سے متعین کریں۔ مستند سنت صرف پہلے 10 دن اور ایامِ تشریق (11–13) تک ہے؛ 15 روزہ کسی خصوصی عبادت یا رسم کا کوئی ثبوت نہیں۔',
          ar: 'يُثبت دخول ذي الحجة بالرؤية المعتبرة. تنبيه: الثابت في السنة العشر الأول (1–10) وأيام التشريق (11–13) فقط، ولا يثبت في الشرع تخصيص خمسة عشر يوماً بعبادة خاصة.',
        },
      },
    ],
    references: ['Sahih al-Bukhari 969', 'Sahih Muslim 1162', 'Sahih al-Bukhari 1909 (crescent sighting principle)'],
    searchKeywords: ['dhul hijjah', 'first 10 days', 'arafah', 'crescent', '15 days', 'জিলহজ', 'আরাফা', 'চাঁদ'],
  },

  qurbani_eid_adha_prayer: {
    id: 'qurbani_eid_adha_prayer',
    title: { en: 'Eid al-Adha Prayer Method & School Variations', bn: 'ঈদুল আযহার নামাজের নিয়ম ও মাযহাবগত পার্থক্য', hi: 'ईद-उल-अज़्हा की नमाज़ का तरीका व मज़हबी अंतर', ur: 'نمازِ عید الاضحیٰ کا طریقہ اور فقہی اختلافات', ar: 'صفة صلاة عيد الأضحى وفروق المذاهب' },
    subtitle: { en: '2 rakats, extra takbirs across Hanafi vs Shafi‘i/Hanbali/Maliki, plus Salah link', bn: '২ রাকাত নামাজ, অতিরিক্ত তাকবীরের মাযহাবগত নিয়ম ও নামাজ শিক্ষা লিংক', hi: '2 रकात, ज़ायद तकबीरें और मज़हबी अंतर', ur: '2 رکعتیں، زائد تکبیریں اور فقہی مذاہب کا فرق', ar: 'ركعتان مع بيان عدد التكبيرات في المذاهب' },
    grading: 'madhhab_ruling',
    schoolNote: {
      en: 'Hanafi: Wajib; 3 extra takbirs in 1st rakat (after Sana, before Fatihah) and 3 in 2nd rakat (after Surah, before Ruku). Shafi‘i/Hanbali/Maliki: Sunnah Mu’akkadah (Hanbali: Fard Kifayah); 7 takbirs in 1st rakat (after opening takbir, before Fatihah) and 5 in 2nd rakat (after standing, before Fatihah). No Adhan or Iqamah.',
      bn: 'হানাফি: ওয়াজিব; ১ম রাকাতে সানার পর ৩ অতিরিক্ত তাকবীর ও ২য় রাকাতে কিরাতের পর রুকুর আগে ৩ অতিরিক্ত তাকবীর। শাফেয়ী/হাম্বলি/মালেকী: ১ম রাকাতে ৭ ও ২য় রাকাতে ৫ অতিরিক্ত তাকবীর (কিরাতের আগে)। আযান ও ইকামাত নেই।',
      hi: 'हनफ़ी: वाजिब; 1ली में 3 (क़िरात से पहले) व 2री में 3 (रुकू से पहले)। शाफ़ई/हंबली/मालिकी: 1ली में 7 व 2री में 5। अज़ान व इक़ामत नहीं।',
      ur: 'حنفی: واجب؛ پہلی میں 3 اور دوسری میں 3 زائد تکبیریں۔ شافعی/حنبلی/مالکی: پہلی میں 7 اور دوسری میں 5۔ اذان و اقامت نہیں۔',
      ar: 'الحنفية: 3 تكبيرات في الأولى و3 في الثانية؛ الجمهور: 7 في الأولى و5 في الثانية قبل القراءة. بلا أذان ولا إقامة.',
    },
    sections: [
      {
        title: { en: 'Timing & Key Etiquette', bn: 'সময় ও সুন্নাত আদব', hi: 'वक़्त और सुन्नत आदाब', ur: 'وقت اور مسنون آداب', ar: 'الوقت والآداب' },
        body: {
          en: 'Perform Ghusl, wear clean dignified clothes, walk reciting Takbir aloud, and delay eating until after the Eid al-Adha prayer (if sacrificing). Two rakats are followed by two khutbahs. Remember: Qurbani slaughter begins ONLY after the Eid prayer finishes.',
          bn: 'গোসল করুন, পরিচ্ছন্ন পোশাক পরুন, তাকবীর বলতে বলতে ঈদগাহে যান এবং ঈদের নামাজের পর খাবার খাওয়া (যারা কোরবানি দেবেন) সুন্নাহ। দুই রাকাত নামাজের পর খুতবা হবে; কোরবানির জবাই অবশ্যই ঈদের নামাজের পর শুরু হবে।',
          hi: 'ग़ुस्ल करें, तकबीर कहते जाएं और ईद-उल-अज़्हा की नमाज़ के बाद ही क़ुर्बानी शुरू करें।',
          ur: 'غسل کریں، تکبیر کہتے جائیں، اور قربانی نمازِ عید کے بعد ہی ذبح کریں۔',
          ar: 'الاغتسال والتطيب والتكبير، والإمساك عن الأكل حتى يُضحّى لمن أراد الأضحية، ولا يُذبح قبل الصلاة.',
        },
      },
    ],
    references: ['Sahih al-Bukhari 951', 'Sahih al-Bukhari 960', 'Sunan Abi Dawud 1149'],
    searchKeywords: ['eid al adha', 'eid prayer', 'takbir', 'ঈদুল আযহা', 'ঈদের নামাজ'],
  },

  qurbani_takbir_tashriq: {
    id: 'qurbani_takbir_tashriq',
    title: { en: 'Takbir al-Tashriq — Text, Timing & Schools', bn: 'তাকবীরে তাশরীক — বাক্য, সময়সীমা ও মাযহাবগত নিয়ম', hi: 'तकबीर-ए-तशरीक़ — शब्द, समय और मज़हबी अंतर', ur: 'تکبیرِ تشریق — الفاظ، اوقات اور فقہی فرق', ar: 'تكبير التشريق — الصيغة والوقت والمذاهب' },
    subtitle: { en: 'Recited after obligatory prayers during Arafah & Tashriq days', bn: 'আরাফা ও তাশরীকের দিনগুলোতে ফরজ নামাজের পর পঠিত তাকবীর', hi: 'अरफ़ाह व तशरीक़ के दिनों में फ़र्ज़ नमाज़ के बाद की तकबीर', ur: 'یومِ عرفہ اور ایامِ تشریق کی تکبیریں', ar: 'التكبير المقيد أدبار الصلوات في أيام التشريق' },
    grading: 'madhhab_ruling',
    arabicText: 'اللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ لَا إِلَهَ إِلَّا اللَّهُ وَاللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ وَلِلَّهِ الْحَمْدُ',
    transliteration: {
      en: 'Allahu Akbar, Allahu Akbar, La ilaha illallah, wallahu Akbar, Allahu Akbar, wa lillahil-hamd.',
      bn: 'আল্লাহু আকবার, আল্লাহু আকবার, লা ইলাহা ইল্লাল্লাহু ওয়াল্লাহু আকবার, আল্লাহু আকবার ওয়ালিল্লাহিল হামদ।',
      hi: 'अल्लाहु अकबर, अल्लाहु अकबर, ला इलाहा इल्लल्लाहु वल्लाहु अकबर, अल्लाहु अकबर व लिल्लाहिल-हम्द।',
      ur: 'اللہ اکبر، اللہ اکبر، لا إلہ إلا اللہ واللہ اکبر، اللہ اکبر وللہ الحمد۔',
      ar: 'اللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ لَا إِلَهَ إِلَّا اللَّهُ وَاللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ وَلِلَّهِ الْحَمْدُ',
    },
    translation: {
      en: 'Allah is the Greatest, Allah is the Greatest. There is no deity worthy of worship except Allah. Allah is the Greatest, Allah is the Greatest, and to Allah belongs all praise.',
      bn: 'আল্লাহ সর্বশ্রেষ্ঠ, আল্লাহ সর্বশ্রেষ্ঠ। আল্লাহ ছাড়া কোনো সত্য উপাস্য নেই। আল্লাহ সর্বশ্রেষ্ঠ, আল্লাহ সর্বশ্রেষ্ঠ, এবং সকল প্রশংসা আল্লাহর জন্য।',
      hi: 'अल्लाह सबसे बड़ा है, अल्लाह सबसे बड़ा है। अल्लाह के सिवा कोई माबूद नहीं। अल्लाह सबसे बड़ा है और सारी तारीफ़ अल्लाह ही के लिए है।',
      ur: 'اللہ سب سے بڑا ہے، اللہ سب سے بڑا ہے، اللہ کے سوا کوئی معبود نہیں، اللہ سب سے بڑا ہے اور تمام تعریفیں اللہ ہی کے لیے ہیں۔',
      ar: 'الله أكبر الله أكبر لا إله إلا الله والله أكبر الله أكبر ولله الحمد.',
    },
    table: {
      heading: { en: 'Start & End by School', bn: 'মাযহাবভেদে শুরু ও শেষ', hi: 'मज़हब अनुसार शुरू व अंत', ur: 'مذہب کے مطابق آغاز و اختتام', ar: 'البداية والنهاية حسب المذهب' },
      columns: [
        { en: 'School', bn: 'মাযহাব', hi: 'मज़हब', ur: 'مسلک', ar: 'المذهب' },
        { en: 'Ruling', bn: 'হুকুম', hi: 'हुक्म', ur: 'حکم', ar: 'الحكم' },
        { en: 'Window', bn: 'সময়সীমা', hi: 'समय', ur: 'مدت', ar: 'الوقت' },
      ],
      rows: [
        [{ en: 'Hanafi', bn: 'হানাফি', hi: 'हनफ़ी', ur: 'حنفی', ar: 'الحنفية' }, { en: 'Wajib (once)', bn: 'ওয়াজিব (১ বার)', hi: 'वाजिब (1 बार)', ur: 'واجب (1 بار)', ar: 'واجب (مرة)' }, { en: 'Fajr 9th → Asr 13th Dhul Hijjah (23 prayers)', bn: '৯ জিলহজ ফজর → ১৩ জিলহজ আসর (২৩ ওয়াক্ত)', hi: '9 फ़ज्र → 13 अस्र', ur: '9 فجر → 13 عصر', ar: 'فجر 9 ← عصر 13 ذي الحجة' }],
        [{ en: 'Hanbali', bn: 'হাম্বলি', hi: 'हंबली', ur: 'حنبلی', ar: 'الحنابلة' }, { en: 'Sunnah', bn: 'সুন্নাত', hi: 'सुन्नत', ur: 'سنت', ar: 'سنة' }, { en: 'Fajr 9th → Asr 13th Dhul Hijjah', bn: '৯ জিলহজ ফজর → ১৩ জিলহজ আসর', hi: '9 फ़ज्र → 13 अस्र', ur: '9 فجر → 13 عصر', ar: 'فجر 9 ← عصر 13' }],
        [{ en: 'Shafi‘i', bn: 'শাফেয়ী', hi: 'शाफ़ई', ur: 'شافعی', ar: 'الشافعية' }, { en: 'Sunnah', bn: 'সুন্নাত', hi: 'सुन्नत', ur: 'سنت', ar: 'سنة' }, { en: 'Maghrib eve of 10th → Asr 13th', bn: '১০ তারিখের রাত (মাগরিব) → ১৩ আসর', hi: '10 की रात → 13 अस्र', ur: '10 کی رات → 13 عصر', ar: 'مغرب ليلة 10 ← عصر 13' }],
        [{ en: 'Maliki', bn: 'মালেকী', hi: 'मालिकी', ur: 'مالکی', ar: 'المالكية' }, { en: 'Sunnah', bn: 'সুন্নাত', hi: 'सुन्नत', ur: 'سنت', ar: 'سنة' }, { en: 'Dhuhr 10th → Fajr 13th (15 prayers)', bn: '১০ জিলহজ যোহর → ১৩ ফজর (১৫ ওয়াক্ত)', hi: '10 ज़ुहर → 13 फ़ज्र', ur: '10 ظہر → 13 فجر', ar: 'ظهر 10 ← فجر 13' }],
      ],
    },
    sections: [],
    references: ['Quran 2:203', 'Sahih al-Bukhari (Chapter of Takbir on Days of Mina)'],
    searchKeywords: ['takbir', 'tashriq', 'tashreeq', 'তাকবীরে তাশরীক', 'তাকবীর'],
  },

  qurbani_method_safety: {
    id: 'qurbani_method_safety',
    title: { en: 'Slaughter Method, Animal Welfare & Safety', bn: 'জবাইয়ের পদ্ধতি, পশুর প্রতি দয়া ও নিরাপত্তা', hi: 'ज़बह का तरीका, दया और सुरक्षा', ur: 'ذبح کا طریقہ، نرمی اور صفائی', ar: 'آداب الذبح والرفق بالحيوان والسلامة' },
    subtitle: { en: 'Humane handling, sharp blade, Bismillah Allahu Akbar & proper hygiene', bn: 'সদয় আচরণ, ধারালো ছুরি, বিসমিল্লাহ আল্লাহু আকবার ও পরিচ্ছন্নতা', hi: 'दयालु व्यवहार, तेज़ छुरी और सफ़ाई', ur: 'نرمی، تیز چھری، بسم اللہ اور صفائی', ar: 'الإحسان للذبيحة والتسمية والنظافة' },
    grading: 'sahih',
    sections: [
      {
        title: { en: 'Humane Slaughter & Hygiene', bn: 'দয়া ও পরিচ্ছন্নতার নির্দেশনা', hi: 'दया और सफ़ाई', ur: 'رحم دلی اور صفائی', ar: 'الإحسان والنظافة' },
        body: {
          en: '"Indeed Allah has prescribed excellence (ihsan) in all things... sharpen your blade and ease the animal" (Sahih Muslim 1955). Do not sharpen the knife in front of the animal or slaughter one animal in sight of another. Lay it gently facing Qiblah, say "Bismillah, Allahu Akbar", and safely dispose of waste without polluting streets or water.',
          bn: '"নিশ্চয়ই আল্লাহ প্রতিটি কাজে ইহসান (উত্তম আচরণ) আবশ্যক করেছেন... ছুরি ধারালো করো ও পশুকে কষ্ট কম দাও" (সহীহ মুসলিম ১৯৫৫)। পশুর সামনে ছুরি ধার দেবেন না। কিবলামুখী করে "বিসমিল্লাহি আল্লাহু আকবার" বলে জবাই করুন এবং বর্জ্য নিরাপদে অপসারণ করুন।',
          hi: 'सहीह मुस्लिम 1955 के अनुसार जानवर को आराम दें, उसके सामने छुरी तेज़ न करें और गंदगी सुरक्षित तरीके से हटाएँ।',
          ur: 'مسلم 1955 کے مطابق جانور کے ساتھ نرمی کریں، سامنے چھری تیز نہ کریں اور آلائشیں صاف جگہ ٹھکانے لگائیں۔',
          ar: '«إن الله كتب الإحسان على كل شيء... فليحد أحدكم شفرته وليرح ذبيحته» (مسلم 1955)، مع تنظيف المكان.',
        },
      },
    ],
    references: ['Sahih Muslim 1955', 'Sahih al-Bukhari 5565'],
    searchKeywords: ['slaughter', 'safety', 'hygiene', 'qurbani method', 'জবাই', 'কোরবানি নিরাপত্তা'],
  },

  qurbani_distribution_faq: {
    id: 'qurbani_distribution_faq',
    title: { en: 'Meat Distribution, Hide & Common Questions', bn: 'গোশত বণ্টন, চামড়া ও সাধারণ প্রশ্নোত্তর', hi: 'गोश्त तक़सीम, खाल और आम सवाल', ur: 'گوشت کی تقسیم، کھال اور عام سوالات', ar: 'توزيع اللحم والجلد وأسئلة شائعة' },
    subtitle: { en: 'Recommended thirds, paying workers separately, donating hide & debt rules', bn: 'তিন ভাগ বণ্টন, মজুরি আলাদা দেওয়া, চামড়ার সদকা ও সাধারণ মাসআলা', hi: 'तीन हिस्से, मज़दूरी, खाल और आम मसअले', ur: 'تین حصے، اجرت، کھال اور اہم مسائل', ar: 'تقسيم الأثلاث وأجرة الجزار والجلد' },
    grading: 'madhhab_ruling',
    sections: [
      {
        title: { en: 'Key Practical Rules', bn: 'গুরুত্বপূর্ণ মাসআলা', hi: 'ज़रूरी नियम', ur: 'اہم احکام', ar: 'أحكام عملية' },
        body: {
          en: '1) Common recommended division: 1/3 family, 1/3 relatives & neighbors (including non-Muslim neighbors per majority view), and at least 1/3 to the poor & needy — charity to the needy who rarely afford meat fulfills the Quranic command to "feed the distressed poor" (Quran 22:28). 2) Do NOT pay the butcher’s wage using meat or the hide (Sahih al-Bukhari 1717); pay wages separately and you may give meat as a gift. 3) Hide: keep for household use or donate its sale proceeds directly to the poor.',
          bn: '১) উত্তম বণ্টন: ১/৩ পরিবার, ১/৩ আত্মীয়-প্রতিবেশী (অমুসলিম প্রতিবেশীসহ অধিকাংশ মতে বৈধ), এবং কমপক্ষে ১/৩ দরিদ্র ও অভাবীদের — কুরআন ২২:২৮-এ অভাবগ্রস্তকে খাওয়ানোর নির্দেশ দেওয়া হয়েছে। ২) কসাইকে পারিশ্রমিক হিসেবে গোশত বা চামড়া দেওয়া যাবে না (বুখারী ১৭১৭); আলাদা নগদ মজুরি দিন। ৩) চামড়া নিজে ব্যবহার করুন অথবা বিক্রিত অর্থ সরাসরি দরিদ্রদের দান করুন।',
          hi: '1) आम तौर पर 3 हिस्से (घर, रिश्तेदार/पड़ोसी, और कम से कम एक-तिहाई ग़रीब व ज़रूरतमंद — क़ुरआन 22:28)। 2) क़साई की मज़दूरी गोश्त या खाल से न दें (बुख़ारी 1717)। 3) खाल का पैसा सीधे ग़रीबों में दान करें।',
          ur: '1) عموماً تین حصے (گھر، اقارب/پڑوسی، اور کم از کم ایک تہائی غریب و محتاج — قرآن 22:28)۔ 2) قصائی کی اجرت گوشت یا کھال سے نہ دیں (بخاری 1717)۔ 3) کھال خود استعمال کریں یا رقم غریبوں کو صدقہ کر دیں۔',
          ar: 'يُستحب التقسيم أثلاثاً مع العناية بحق الفقير والمحتاج (الآية 22:28)، ولا يُعطى الجزار من اللحم أو الجلد أجرة (البخاري 1717)، ويُتصدق بثمن الجلد على الفقراء أو يُنتفع به.',
        },
      },
    ],
    references: ['Quran 22:28 & 22:36', 'Sahih al-Bukhari 1717'],
    searchKeywords: ['qurbani distribution', 'hide', 'butcher', 'charity', 'poor', 'faq', 'গোশত বণ্টন', 'চামড়া'],
  },
};
