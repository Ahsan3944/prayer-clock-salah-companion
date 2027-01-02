import { StructuredEducationLesson } from './education-types-phase2';

/**
 * Expanded Munajat subgroups (clarifying congregational & women's guidance)
 * and 16 individual Rights & Responsibilities (Huquq al-'Ibad) lessons.
 */
export const PHASE2_RIGHTS_AND_MUNAJAT_LESSONS: Record<string, StructuredEducationLesson> = {
  // ===== MUNAJAT SUB-LESSONS =====
  munajat_solo: {
    id: 'munajat_solo',
    title: { en: 'Solo Personal Supplication (Etiquette & Order)', bn: 'একাকী মোনাজাত ও ব্যক্তিগত দুআর আদব', hi: 'अकेले मुनाजात और निजी दुआ के आदाब', ur: 'انفرادی مناجات اور ذاتی دعا کے آداب', ar: 'المناجاة الفردية وآداب الدعاء' },
    subtitle: { en: 'Praise Allah, send Salawat, ask with humility & sincerity in any language', bn: 'হামদ, দরূদ ও বিনীত হৃদয়ে যেকোনো ভাষায় চাওয়ার সুন্নাত ধারা', hi: 'हम्द, दरूद व आजिज़ी के साथ किसी भी भाषा में दुआ', ur: 'حمد و درود اور عاجزی کے ساتھ کسی بھی زبان میں دعا', ar: 'الحمد والصلاة على النبي ﷺ والدعاء بخشوع' },
    grading: 'sahih',
    sections: [
      {
        title: { en: 'Prophetic Order of Personal Dua', bn: 'ব্যক্তিগত দুআর সুন্নাত ক্রম', hi: 'निजी दुआ का सुन्नत क्रम', ur: 'ذاتی دعا کی مسنون ترتیب', ar: 'ترتيب الدعاء المسنون' },
        body: {
          en: 'Begin by praising Allah (Alhamdulillah) and sending Salawat on the Prophet ﷺ (Sunan Abi Dawud 1481). Raise your hands gently with humility, ask sincerely for guidance, forgiveness, and lawful needs (in Arabic or your own language), and conclude with Salawat and Ameen.',
          bn: 'প্রথমে আল্লাহর প্রশংসা (আলহামদুলিল্লাহ) ও নবী (সা.)-এর ওপর দরূদ পাঠ করুন (আবু দাউদ ১৪৮১)। বিনয়ের সাথে হাত তুলে আরবি বা নিজের ভাষায় ক্ষমা, হিদায়াত ও হালাল প্রয়োজন চান এবং দরূদ ও আমীন বলে শেষ করুন।',
          hi: 'अल्लाह की हम्द और नबी (स.) पर दरूद से शुरू करें (अबू दाऊद 1481), दिल से दुआ माँगें और दरूद पर ख़त्म करें।',
          ur: 'حمدِ الٰہی اور درودِ پاک سے شروع کریں (ابو داؤد 1481)، اپنی زبان میں مانگیں اور درود پر ختم کریں۔',
          ar: 'البدء بالحمد والثناء والصلاة على النبي ﷺ (أبو داود 1481) ثم سؤال الله بإخلاص والختم بالصلاة عليه.',
        },
      },
    ],
    references: ['Quran 40:60', 'Sunan Abi Dawud 1481'],
    relatedDuaIds: ['dua_rabbana_atina', 'dua_sayyidul_istighfar'],
    searchKeywords: ['solo munajat', 'personal dua', 'একাকী মোনাজাত', 'ব্যক্তিগত দুআ'],
  },

  munajat_congregational_madhhab: {
    id: 'munajat_congregational_madhhab',
    title: { en: 'After Congregational Prayer / Mosque (Madhhab Variants)', bn: 'জামাত শেষে মোনাজাত ও মসজিদের পরের দুআ (মাযহাবগত মতপার্থক্য)', hi: 'जमाअत के बाद सामूहिक दुआ (मज़हब अनुसार)', ur: 'باجماعت نماز کے بعد اجتماعی دعا (فقہی مذاہب)', ar: 'الدعاء الجماعي بعد الفريضة (اختلاف المذاهب)' },
    subtitle: { en: 'Individual post-salah dhikr is universal; collective format differs across schools — never mandatory', bn: 'একাকী যিকির সর্বসম্মত; সমবেত মোনাজাত মাযহাবভেদে ভিন্ন — বাধ্যতামূলক নয়', hi: 'अकेला ज़िक्र सर्वसम्मत; सामूहिक रूप मज़हब अनुसार अलग', ur: 'انفرادی اذکار متفق علیہ؛ اجتماعی شکل میں فقہی اختلاف', ar: 'الأذكار الفردية ثابتة، والصيغة الجماعية محل خلاف فقهي' },
    grading: 'madhhab_ruling',
    table: {
      heading: { en: 'Post-Fard Collective Dua by School', bn: 'মাযহাবভেদে সমবেত মোনাজাতের হুকুম', hi: 'मज़हब अनुसार सामूहिक दुआ', ur: 'مذاہب کے مطابق اجتماعی دعا', ar: 'حكم الدعاء الجماعي بعد المكتوبة' },
      columns: [
        { en: 'School', bn: 'মাযহাব', hi: 'मज़हब', ur: 'مسلک', ar: 'المذهب' },
        { en: 'Position', bn: 'অবস্থান', hi: 'स्थिति', ur: 'موقف', ar: 'القول' },
      ],
      rows: [
        [{ en: 'Hanafi', bn: 'হানাফি', hi: 'हनफ़ी', ur: 'حنفی', ar: 'الحنفية' }, { en: 'Permissible / recommended (mustahab), NOT obligatory; do not rebuke those who make quiet individual dua or leave.', bn: 'বৈধ ও মুস্তাহাব, ওয়াজিব নয়; কেউ একাকী দুআ করলে বা চলে গেলে তিরস্কার করা যাবে না।', hi: 'जायज़/मुस्तहब, वाजिब नहीं।', ur: 'جائز/مستحب، واجب نہیں۔', ar: 'جائز/مستحب بشرط عدم اعتقاد الوجوب.' }],
        [{ en: 'Shafi‘i', bn: 'শাফেয়ী', hi: 'शाफ़ई', ur: 'شافعی', ar: 'الشافعية' }, { en: 'Individual post-salah dhikr is primary; occasional Imam-led dua permitted in teaching/local practice.', bn: 'ব্যক্তিগত যিকির মূল; প্রয়োজনভেদে কখনো ইমামের সাথে দুআ অনুমোদিত।', hi: 'अकेला ज़िक्र मुख्य; कभी-कभी सामूहिक जायज़।', ur: 'انفرادی ذکر اصل ہے؛ کبھی کبھار اجتماعی جائز۔', ar: 'الأصل الذكر الفردي ويجوز أحياناً.' }],
        [{ en: 'Maliki', bn: 'মালেকী', hi: 'मालिकी', ur: 'مالکی', ar: 'المالكية' }, { en: 'Generally discouraged (makruh) as a fixed routine after every obligatory prayer.', bn: 'প্রতিটি ফরজ নামাজের পর স্থায়ী রীতি হিসেবে সাধারণত মাকরুহ।', hi: 'स्थायी रस्म के तौर पर आम तौर पर मकरूह।', ur: 'مستقل معمول کے طور پر عموماً مکروہ۔', ar: 'مكروه كعادة راتبة عقب كل مكتوبة.' }],
        [{ en: 'Hanbali', bn: 'হাম্বলি', hi: 'हंबली', ur: 'حنبلی', ar: 'الحنابلة' }, { en: 'Considered an operational innovation (bid‘ah idafiyyah) when institutionalized after every fard prayer.', bn: 'প্রতিটি ফরজ নামাজের পর নির্ধারিত প্রথা হিসেবে পালন করাকে বিদআতে ইযাফী বলা হয়।', hi: 'हर फ़र्ज़ के बाद तयशुदा रस्म बिदअत मानी जाती है।', ur: 'ہر فرض کے بعد مستقل رسم کو بدعتِ اضافیہ کہا جاتا ہے۔', ar: 'يُعدّ بدعة إضافية عند المواظبة عليه.' }],
      ],
    },
    sections: [],
    references: ['Sahih Muslim 591–597 (post-salah dhikr)', 'Nur al-Idah (Hanafi)', 'Al-Madkhal (Maliki)'],
    relatedDuaIds: ['dua_post_salah_istighfar_salam', 'dua_post_salah_ainni_ala_dhikrika', 'dua_post_salah_concluding_597a'],
    searchKeywords: ['congregational dua', 'collective munajat', 'mosque', 'madhhab', 'জামাত মোনাজাত', 'সমবেত'],
  },

  munajat_women: {
    id: 'munajat_women',
    title: { en: 'Women Making Dua & Munajat', bn: 'নারীদের দুআ ও মোনাজাত', hi: 'महिलाओं की दुआ और मुनाजात', ur: 'خواتین کی دعا اور مناجات', ar: 'دعاء المرأة ومناجاتها' },
    subtitle: { en: 'No compulsory gender-specific formula — Allah hears every sincere believer equally', bn: 'নারীদের জন্য আলাদা কোনো বাধ্যতামূলক বাক্য নেই — আল্লাহ সবার দুআ শোনেন', hi: 'महिलाओं के लिए अलग तय दुआ अनिवार्य नहीं है', ur: 'خواتین کے لیے کوئی الگ لازمی صیغہ نہیں', ar: 'لا توجد صيغة خاصة ملزمة للنساء' },
    grading: 'quran',
    sections: [
      {
        title: { en: 'Equal Access to Supplication', bn: 'সবার জন্য সমান দুআর অধিকার', hi: 'दुआ का समान अधिकार', ur: 'دعا کا مساوی حق', ar: 'المساواة في قبول الدعاء' },
        body: {
          en: 'In Islam there is NO mandatory gender-specific Munajat wording for women. Women may recite the exact same Quranic Rabbana duas and authentic Prophetic supplications, or speak freely in their own language at any time — including during menstruation/postpartum (excluding obligatory prayer and restricted Mushaf-touch rules per school).',
          bn: 'ইসলামে নারীদের জন্য আলাদা কোনো বাধ্যতামূলক মোনাজাতের বাক্য নেই। নারীরা পুরুষদের মতোই কুরআনের রাব্বানা দুআ ও সহীহ হাদীসের দুআ পড়তে পারেন, অথবা যেকোনো ভাষায় নিজের মনের কথা বলতে পারেন — এমনকি হায়েজ/নিফাসের সময়েও (যিকির ও দুআ বৈধ)।',
          hi: 'महिलाओं के लिए कोई अलग ज़रूरी दुआ फ़ॉर्मूला नहीं है। वे हैज़/निफ़ास के दिनों में भी ज़िक्र और दुआ कर सकती हैं।',
          ur: 'خواتین کے لیے الگ کوئی لازمی دعا نہیں؛ وہ حیض و نفاس کے دوران بھی ذکر اور دعا کر سکتی ہیں۔',
          ar: 'تُشرع للمرأة جميع الأدعية القرآنية والنبوية وبأي لغة، ويجوز لها الذكر والدعاء حتی في الحيض والنفاس.',
        },
      },
    ],
    references: ['Quran 3:195', 'Quran 40:60', 'Sahih al-Bukhari 305 (adhkar during menstruation)'],
    relatedDuaIds: ['dua_family_spouse_children', 'dua_for_parents_quran'],
    searchKeywords: ['women dua', 'female munajat', 'নারীদের দুআ', 'মহিলা মোনাজাত'],
  },

  munajat_personal_family_needs: {
    id: 'munajat_personal_family_needs',
    title: { en: 'Personal, Family & General Needs', bn: 'ব্যক্তিগত, পারিবারিক ও দৈনন্দিন প্রয়োজনের মোনাজাত', hi: 'व्यक्तिगत, पारिवारिक और आम ज़रूरतों की दुआ', ur: 'ذاتی، خاندانی اور عام حاجات کی دعا', ar: 'أدعية الحاجات الشخصية والأسرية' },
    subtitle: { en: 'Sourced prayers for guidance, health, parents, children, lawful provision & peace', bn: 'হিদায়াত, সুস্থতা, পিতামাতা, সন্তান, হালাল রিজিক ও মানসিক প্রশান্তির প্রামাণিক দুআ', hi: 'हिदायत, सेहत, परिवार और हलाल रोज़ी की दुआएँ', ur: 'ہدایت، صحت، خاندان اور حلال رزق کی دعائیں', ar: 'أدعية مأثورة للهداية والعافية والأسرة والرزق الحلال' },
    grading: 'sahih',
    sections: [
      {
        title: { en: 'Asking Along With Lawful Effort', bn: 'বৈধ চেষ্টার পাশাপাশি আন্তরিক দুআ', hi: 'सही कोशिश के साथ सच्ची दुआ', ur: 'جائز کوشش کے ساتھ خالص دعا', ar: 'الدعاء الصادق مع الأخذ بالأسباب' },
        body: {
          en: 'Pair every prayer with lawful effort and patience. Use the linked canonical Quranic and Prophetic supplications for beneficial knowledge, family harmony, anxiety relief, debt relief, and forgiveness.',
          bn: 'প্রতিটি দুআর সাথে হালাল চেষ্টা ও ধৈর্য রাখুন। নিচে সংযুক্ত কুরআনী ও নববী দুআসমূহ থেকে উপকারী জ্ঞান, পরিবারে প্রশান্তি, দুশ্চিন্তা মুক্তি ও ক্ষমার জন্য দুআ করুন।',
          hi: 'जायज़ कोशिश के साथ नीचे जुड़ी सहीह दुआओं को पढ़ें।',
          ur: 'حلال کوشش کے ساتھ نیچے منسلک مستند دعاؤں سے استفادہ کریں۔',
          ar: 'اجمع بين الأخذ بالأسباب المشروعة والدعاء بالأدعية المأثورة أدناه.',
        },
      },
    ],
    references: ['Quran 17:24', 'Quran 25:74', 'Sahih Muslim 2699'],
    relatedDuaIds: ['dua_beneficial_knowledge_provision', 'dua_family_spouse_children', 'dua_for_parents_quran', 'dua_anxiety_hamm_hazan', 'dua_sayyidul_istighfar'],
    searchKeywords: ['family dua', 'needs', 'health', 'provision', 'পরিবার', 'প্রয়োজন', 'রিজিক'],
  },

  // ===== 16 INDIVIDUAL RIGHTS & RESPONSIBILITIES (HUQUQ AL-'IBAD) =====
  ...Object.fromEntries(
    ([
      ['parents', 'Parents (Birr al-Walidayn)', 'পিতামাতার হক ও সেবা', 'माता-पिता का हक़', 'والدین کے حقوق', 'حقوق الوالدين', 'quran', 'Serve parents with gentle speech, gratitude, patience in old age, and ongoing dua even after their passing (Quran 17:23–24). Obey them in everything good while never disobeying Allah.', 'নরম কথা, কৃতজ্ঞতা, বার্ধক্যে সেবা এবং মৃত্যুর পরও তাঁদের জন্য দুআ করুন (কুরআন ১৭:২৩–২৪)।', 'Quran 17:23–24 · Sahih al-Bukhari 5971', ['dua_for_parents_quran']],
      ['spouse', 'Spouse — Reciprocal Rights', 'স্বামী-স্ত্রীর পারস্পরিক হক', 'पति-पत्नी के आपसी हक़', 'میاں بیوی کے باہمی حقوق', 'الحقوق المتبادلة بين الزوجين', 'quran', 'Treat each other with mercy, fairness, consultation, dignity, trust, and financial/emotional care (Quran 4:19, 30:21). Mutual kindness builds a peaceful home.', 'পারস্পরিক দয়া, ন্যায়, পরামর্শ, সম্মান ও বিশ্বাসের মাধ্যমে সুন্দর পরিবার গড়ে তুলুন (কুরআন ৪:১৯, ৩০:২১)।', 'Quran 4:19 · Quran 30:21 · Jami‘ at-Tirmidhi 1162', ['dua_family_spouse_children']],
      ['children', 'Children’s Rights', 'সন্তানের হক ও প্রতিপালন', 'औलाद के हक़', 'اولاد کے حقوق', 'حقوق الأبناء', 'sahih', 'Provide lawful sustenance, affection, fair equal treatment without favoritism (Bukhari 2587), good education, and moral/prayer guidance with gentleness.', 'হালাল ভরণপোষণ, ভালোবাসা, সন্তানদের মধ্যে ন্যায়সঙ্গত সমতা (বুখারী ২৫৮৭), শিক্ষা ও নৈতিক চরিত্র গঠন।', 'Sahih al-Bukhari 2587 · Sahih Muslim 2318', ['dua_family_prayer_steadfastness']],
      ['relatives', 'Relatives (Silat ar-Rahim)', 'আত্মীয়স্বজনের হক', 'रिश्तेदारों के हक़', 'رشتہ داروں کے حقوق', 'صلة الرحم', 'sahih', 'Maintain kinship ties through visits, kind words, and practical help — even if a relative is distant. Breaking ties without valid cause is strongly warned against (Bukhari 5984).', 'সাক্ষাৎ, খোঁজখবর ও সহায়তার মাধ্যমে আত্মীয়তার সম্পর্ক বজায় রাখুন; সম্পর্ক ছিন্ন করা কঠোরভাবে নিষিদ্ধ।', 'Sahih al-Bukhari 5984 · Quran 4:36', []],
      ['neighbors', 'Neighbors & Villagers', 'প্রতিবেশী ও এলাকাবাসীর হক', 'पड़ोसी और मोहल्ले के हक़', 'پڑوسیوں اور اہلِ محلہ کے حقوق', 'حقوق الجار وأهل الحي', 'sahih', 'Do not harm neighbors by noise, waste, gossip, or obstruction; check on their well-being and share food and safety (Bukhari 6018, 6016).', 'শব্দ, ময়লা বা কথায় প্রতিবেশীকে কষ্ট দেবেন না; তাদের খোঁজখবর নিন ও বিপদে পাশে দাঁড়ান।', 'Sahih al-Bukhari 6016, 6018 · Quran 4:36', []],
      ['guests', 'Guests & Visitors', 'মেহমানের হক', 'मेहमान के हक़', 'مہمان کے حقوق', 'حق الضيف', 'sahih', 'Welcome guests warmly, offer hospitality within your means without arrogance or wasteful burden (Bukhari 6018), and honor privacy.', 'সামর্থ্য অনুযায়ী আন্তরিকভাবে মেহমানদারি করুন এবং অহংকার বা অপচয় এড়িয়ে চলুন (বুখারী ৬০১৮)।', 'Sahih al-Bukhari 6018 · Sahih Muslim 48', []],
      ['mosque', 'Mosque & Fellow Worshippers', 'মসজিদ ও মুসল্লিদের হক', 'मस्जिद के हक़', 'مسجد کے حقوق', 'حقوق المسجد والمصلين', 'sahih', 'Keep mosques clean and peaceful, avoid disturbing worshippers with strong odors or loud phones, arrive early, and respect shared space.', 'মসজিদ পরিচ্ছন্ন ও শান্ত রাখুন, ফোন সাইলেন্ট রাখুন এবং অন্য মুসল্লিদের কষ্ট দেবেন না।', 'Sahih Muslim 564 · Sahih al-Bukhari 416', ['dua_entering_mosque', 'dua_leaving_mosque']],
      ['fellow_muslims', 'Fellow Muslims (Brotherhood)', 'মুসলিম ভাই-বোনের হক', 'साथी मुसलमानों के हक़', 'مسلمانوں کے باہمی حقوق', 'حقوق المسلمين', 'sahih', 'Six core courtesies (Muslim 2162): return Salam, accept invitations, give sincere advice, reply to sneezing, visit the sick, and attend funerals. Avoid envy, spying, and backbiting (Quran 49:12).', 'সালামের জবাব, দাওয়াত গ্রহণ, কল্যাণকামিতা, হাঁচির জবাব, অসুস্থের সেবা ও জানাজায় অংশগ্রহণ (মুসলিম ২১৬২)। গীবত ও হিংসা বর্জন।', 'Sahih Muslim 2162 · Quran 49:12', []],
      ['non_muslim_neighbors', 'Non-Muslim Neighbors & Citizens', 'অমুসলিম প্রতিবেশী ও মানুষের হক', 'ग़ैर-मुस्लिम पड़ोसी के हक़', 'غیر مسلم پڑوسیوں کے حقوق', 'حقوق الجار غير المسلم', 'quran', 'Quran 60:8 explicitly commands kindness (birr) and justice (qist) toward non-Muslims who do not fight against you. Classical scholars affirm non-Muslim neighbors’ rights to safety, non-harm, fair dealing, and sharing kindness (also narrated in Abu Dawud 5152 regarding Ibn ‘Amr sharing meat with his Jewish neighbor).', 'কুরআন ৬০:৮ শান্তিপূর্ণ অমুসলিমদের সাথে সদাচরণ ও ন্যায়বিচারের স্পষ্ট নির্দেশ দেয়। অমুসলিম প্রতিবেশীর নিরাপত্তা, ন্যায্য আচরণ ও সৌজন্যতা রক্ষা করা ইসলামের শিক্ষা (আবু দাউদ ৫১৫২)।', 'Quran 60:8 · Sunan Abi Dawud 5152', []],
      ['poor_needy', 'The Poor & Needy', 'দরিদ্র ও অভাবগ্রস্তের হক', 'ग़रीब और ज़रूरतमंद के हक़', 'فقراء اور مساکین کے حقوق', 'حقوق الفقراء والمساكين', 'quran', 'Pay obligatory Zakat accurately and give voluntary charity (Sadaqah) with dignity — never reminding or humiliating the recipient (Quran 2:264).', 'যথাযথ যাকাত ও সাদাকা প্রদান করুন এবং খোঁটা দিয়ে কাউকে অসম্মান করবেন না (কুরআন ২:২৬৪)।', 'Quran 2:264 · Quran 51:19 · Sahih al-Bukhari 1419', []],
      ['sick', 'The Sick & Visiting (Iyadah)', 'অসুস্থ ব্যক্তির হক ও সেবা', 'बीमार की अयादत व हक़', 'مریض کے حقوق اور عیادت', 'حق المريض وعيادته', 'sahih', 'Visit briefly with gentle encouragement, pray for healing (linked below), offer practical help, and avoid tiring the patient.', 'সংক্ষিপ্ত ও আন্তরিকভাবে অসুস্থকে দেখে আসুন, আরোগ্যের দুআ করুন এবং প্রয়োজনে সহায়তা করুন।', 'Sahih al-Bukhari 5656 · Sahih Muslim 2162', ['dua_visiting_sick_shifa', 'dua_visiting_sick_la_basa']],
      ['orphans', 'Orphans (Yatim)', 'এতীম ও অনাথের হক', 'यतीमों के हक़', 'یتیموں کے حقوق', 'حقوق اليتيم', 'quran', 'Protect orphans’ wealth strictly without exploitation (Quran 4:2, 4:10), speak gently (Quran 93:9), and provide care and education (Bukhari 5304).', 'এতীমের সম্পদ রক্ষা করুন, ধমক দেবেন না (কুরআন ৯৩:৯) এবং স্নেহ ও শিক্ষার ব্যবস্থা করুন (বুখারী ৫৩০৪)।', 'Quran 4:10 · Quran 93:9 · Sahih al-Bukhari 5304', []],
      ['workers_employers', 'Workers & Employers (Fairness)', 'শ্রমিক ও নিয়োগকর্তার পারস্পরিক হক', 'मज़दूर व मालिक के हक़', 'مزدور اور آجر کے حقوق', 'حقوق العمال وأصحاب العمل', 'sahih', 'Employers: pay full agreed wages promptly ("before his sweat dries" — Ibn Majah 2443) with safe humane conditions. Workers: fulfill agreed duties honestly and carefully.', 'নিয়োগকর্তা: সময়মতো ন্যায্য মজুরি ও নিরাপদ পরিবেশ নিশ্চিত করুন। শ্রমিক: সততা ও নিষ্ঠার সাথে দায়িত্ব পালন করুন।', 'Sunan Ibn Majah 2443 · Quran 28:26', []],
      ['debts_promises', 'Debts, Trusts & Promises', 'ঋণ, আমানত ও ওয়াদা রক্ষা', 'क़र्ज़, अमानत और वादा', 'قرض، امانت اور وعدہ', 'الديون والأمانات والعهود', 'quran', 'Record debts clearly (Quran 2:282), repay on time without procrastination, return every trust (Quran 4:58), and honor spoken promises faithfully.', 'ঋণ স্পষ্টভাবে লিখুন (কুরআন ২:২৮২), সময়মতো পরিশোধ করুন এবং আমানত ও ওয়াদা রক্ষা করুন (কুরআন ৪:৫৮)।', 'Quran 2:282 · Quran 4:58 · Sahih al-Bukhari 2287', []],
      ['social_responsibility', 'Social & Environmental Responsibility', 'সামাজিক, পরিবেশগত ও জনকল্যাণমূলক দায়িত্ব', 'सामाजिक व पर्यावरण ज़िम्मेदारी', 'معاشرتی اور ماحولیاتی ذمہ داری', 'المسؤولية الاجتماعية والبيئية', 'sahih', 'Removing harm from the road is a branch of faith (Muslim 35). Protect public water, avoid littering or wasting resources, plant trees, and speak truth against injustice.', 'রাস্তা থেকে কষ্টদায়ক বস্তু সরানো ঈমানের অংশ (মুসলিম ৩৫)। পানি ও পরিবেশ রক্ষা করুন এবং ন্যায়বিচারে সহায়তা করুন।', 'Sahih Muslim 35 · Sahih al-Bukhari 2320 (planting)', []],
      ['allah_and_people', 'Obligations to Allah & People Combined', 'আল্লাহর হক (হক্কুল্লাহ) ও বান্দার হক (হক্কুল ইবাদ)', 'अल्लाह का हक़ और बंदों का हक़', 'حقوق اللہ اور حقوق العباد کا توازن', 'حق الله وحقوق العباد', 'quran', 'True righteousness unites sincere worship of Allah (Tawheed, Salah, Fasting, Zakat) with fairness and mercy to people. Unresolved harm against people requires seeking their forgiveness or restoring their right.', 'প্রকৃত ধার্মিকতা আল্লাহর ইবাদত এবং মানুষের প্রতি ন্যায় ও দয়ার সমন্বয়। বান্দার কোনো হক নষ্ট হলে তার কাছে ক্ষমা চাওয়া বা প্রাপ্য ফিরিয়ে দেওয়া আবশ্যক।', 'Quran 4:36 · Sahih al-Bukhari 2449 (redressing wrongs)', []],
    ] as const).map(([slug, en, bn, hi, ur, ar, grading, bodyEn, bodyBn, ref, duas]) => [
      `rights_${slug}`,
      {
        id: `rights_${slug}`,
        title: { en, bn, hi, ur, ar },
        subtitle: {
          en: ref,
          bn: ref,
          hi: ref,
          ur: ref,
          ar: ref,
        },
        grading: grading as 'quran' | 'sahih',
        sections: [
          {
            title: { en: 'Core Islamic Guidance', bn: 'মূল ইসলামী নির্দেশনা', hi: 'मुख्य इस्लामी मार्गदर्शन', ur: 'بنیادی اسلامی رہنمائی', ar: 'التوجيه الإسلامي الأساسي' },
            body: { en: bodyEn, bn: bodyBn, hi: bodyEn, ur: bodyEn, ar: bodyEn },
          },
        ],
        references: [ref],
        relatedDuaIds: [...duas],
        searchKeywords: ['rights', 'huquq', slug.replace('_', ' '), en.toLowerCase(), bn],
      } satisfies StructuredEducationLesson,
    ])
  ),
};
