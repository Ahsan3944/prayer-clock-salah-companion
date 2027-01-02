import { SupportedLanguage } from '../types';

export interface RabbanaQuranRef {
  id: string;
  surah: number;
  startAyah: number;
  endAyah: number;
  title: Record<SupportedLanguage, string>;
  subtitle: Record<SupportedLanguage, string>;
  searchKeywords: string[];
}

/**
 * Curated canonical Quranic "Rabbana" supplications.
 * Each item opens inside the existing QuranEnc + MP3Quran v4 player with
 * verified Arabic text, localized translation, and real verse timing.
 */
export const RABBANA_QURAN_REFS: RabbanaQuranRef[] = [
  {
    id: 'edu_rabbana_2_127',
    surah: 2, startAyah: 127, endAyah: 127,
    title: { en: 'Rabbana Taqabbal Minna (Acceptance of Deeds)', bn: 'রাব্বানা তাকাব্বাল মিন্না (আমল কবুলের দুআ)', hi: 'रब्बना तक़ब्बल मिन्ना (अमल क़बूल होने की दुआ)', ur: 'ربنا تقبل منا (اعمال کی قبولیت کی دعا)', ar: 'ربنا تقبل منا إنك أنت السميع العليم' },
    subtitle: { en: 'Al-Baqarah 2:127 · Supplication of Ibrahim & Isma‘il (AS)', bn: 'আল-বাকারা ২:১২৭ · ইবরাহীম ও ইসমাঈল (আ.)-এর দুআ', hi: 'अल-बक़रह 2:127 · इब्राहीम व इस्माईल (अ.) की दुआ', ur: 'البقرہ 2:127 · ابراہیم و اسماعیل علیہما السلام کی دعا', ar: 'البقرة 2:127 · دعاء إبراهيم وإسماعيل عليهما السلام' },
    searchKeywords: ['rabbana', 'taqabbal', '2:127', 'acceptance', 'কবুল', 'রাব্বানা'],
  },
  {
    id: 'edu_rabbana_2_128',
    surah: 2, startAyah: 128, endAyah: 128,
    title: { en: 'Rabbana Waj‘alna Muslimayni Laka (Submission & Repentance)', bn: 'রাব্বানা ওয়াজআলনা মুসলিমাইনি লাকা (আত্মসমর্পণ ও তওবা)', hi: 'रब्बना वजअलना मुस्लिमैनि लका (तौबा व फ़रमाँबरदारी)', ur: 'ربنا واجعلنا مسلمین لک (اطاعت اور توبہ کی دعا)', ar: 'ربنا واجعلنا مسلمين لك' },
    subtitle: { en: 'Al-Baqarah 2:128 · Asking for steadfast devotion & repentance', bn: 'আল-বাকারা ২:১২৮ · একনিষ্ঠ আনুগত্য ও তওবার দুআ', hi: 'अल-बक़रह 2:128 · सच्ची तौबा की दुआ', ur: 'البقرہ 2:128 · خالص اطاعت اور توبہ', ar: 'البقرة 2:128 · طلب الإخلاص والتوبة' },
    searchKeywords: ['rabbana', '2:128', 'muslimayni', 'repentance', 'রাব্বানা'],
  },
  {
    id: 'edu_rabbana_2_201',
    surah: 2, startAyah: 201, endAyah: 201,
    title: { en: 'Rabbana Atina fid-Dunya Hasanatan (Good in Both Worlds)', bn: 'রাব্বানা আতিনা ফিদ-দুনিয়া হাসানাতান (দুনিয়া ও আখেরাতের কল্যাণ)', hi: 'रब्बना आतिना फ़िद-दुनिया हसनतन (दोनों जहाँ की भलाई)', ur: 'ربنا آتنا فی الدنیا حسنۃ (دنیا و آخرت کی بھلائی)', ar: 'ربنا آتنا في الدنيا حسنة وفي الآخرة حسنة' },
    subtitle: { en: 'Al-Baqarah 2:201 · Most frequent Quranic prayer of the Prophet ﷺ', bn: 'আল-বাকারা ২:২০১ · নবী (সা.)-এর সর্বাধিক পঠিত দুআ', hi: 'अल-बक़रह 2:201 · नबी (स.) की सर्वाधिक पढ़ी जाने वाली दुआ', ur: 'البقرہ 2:201 · نبی ﷺ کی کثرت سے پڑھی جانے والی دعا', ar: 'البقرة 2:201 · أكثر دعاء النبي ﷺ' },
    searchKeywords: ['rabbana', 'atina', '2:201', 'hasanatan', 'রাব্বানা আতিনা'],
  },
  {
    id: 'edu_rabbana_2_250',
    surah: 2, startAyah: 250, endAyah: 250,
    title: { en: 'Rabbana Afrigh ‘Alayna Sabran (Patience & Firmness)', bn: 'রাব্বানা আফরিগ আলাইনা সাবরান (ধৈর্য ও দৃঢ়তা)', hi: 'रब्बना अफ़रिग़ अलैना सब्रन (सब्र व मज़बूती)', ur: 'ربنا أفرغ علینا صبراً (صبر اور ثابت قدمی)', ar: 'ربنا أفرغ علينا صبراً وثبت أقدامنا' },
    subtitle: { en: 'Al-Baqarah 2:250 · Prayer for steadfast hearts', bn: 'আল-বাকারা ২:২৫০ · বিপদে ধৈর্য ও অবিচলতার দুআ', hi: 'अल-बक़रह 2:250 · सब्र और साबित-क़दमी की दुआ', ur: 'البقرہ 2:250 · مشکل میں صبر اور ثابت قدمی', ar: 'البقرة 2:250 · دعاء الصبر والثبات' },
    searchKeywords: ['rabbana', 'sabran', '2:250', 'patience', 'ধৈর্য', 'রাব্বানা'],
  },
  {
    id: 'edu_rabbana_2_286',
    surah: 2, startAyah: 286, endAyah: 286,
    title: { en: 'Rabbana La Tu’akhidhna (Ease, Pardon & Mercy)', bn: 'রাব্বানা লা তুআখিজনা (সহজতা, ক্ষমা ও রহমত)', hi: 'रब्बना ला तुआख़िज़ना (आसानी व माफ़ी)', ur: 'ربنا لا تؤاخذنا (آسانی، عفو اور رحمت)', ar: 'ربنا لا تؤاخذنا إن نسينا أو أخطأنا' },
    subtitle: { en: 'Al-Baqarah 2:286 · Concluding verse of Surah Al-Baqarah', bn: 'আল-বাকারা ২:২৮৬ · সূরা বাকারার সমাপনী দুআ', hi: 'अल-बक़रह 2:286 · सूरह बक़रह की आख़िरी आयत', ur: 'البقرہ 2:286 · سورۃ البقرہ کی آخری دعا', ar: 'البقرة 2:286 · خاتمة سورة البقرة' },
    searchKeywords: ['rabbana', '2:286', 'tuakhidhna', 'pardon', 'ক্ষমা', 'রাব্বানা'],
  },
  {
    id: 'edu_rabbana_3_8',
    surah: 3, startAyah: 8, endAyah: 8,
    title: { en: 'Rabbana La Tuzigh Qulubana (Steadfast Guidance)', bn: 'রাব্বানা লা তুযিগ কুলূবানা (হিদায়াতের ওপর দৃঢ়তা)', hi: 'रब्बना ला तुज़िग़ क़ुलूबना (हिदायत पर स्थिरता)', ur: 'ربنا لا تزغ قلوبنا (ہدایت پر ثابت قدمی)', ar: 'ربنا لا تزغ قلوبنا بعد إذ هديتنا' },
    subtitle: { en: 'Aal ‘Imran 3:8 · Protection of hearts from deviation', bn: 'আলে ইমরান ৩:৮ · অন্তরকে বক্রতা থেকে রক্ষার দুআ', hi: 'आले इमरान 3:8 · दिल को गुमराही से बचाने की दुआ', ur: 'آل عمران 3:8 · دل کو کجی سے بچانے کی دعا', ar: 'آل عمران 3:8 · سؤال الثبات على الهداية' },
    searchKeywords: ['rabbana', '3:8', 'la tuzigh', 'guidance', 'হিদায়াত', 'রাব্বানা'],
  },
  {
    id: 'edu_rabbana_3_16',
    surah: 3, startAyah: 16, endAyah: 16,
    title: { en: 'Rabbana Innana Amanna (Forgiveness & Protection from Fire)', bn: 'রাব্বানা ইন্নানা আমান্না (ক্ষমা ও জাহান্নাম থেকে মুক্তি)', hi: 'रब्बना इन्नना आमन्ना (माफ़ी और आग से बचाव)', ur: 'ربنا إننا آمنا فاغفر لنا (مغفرت اور نجات)', ar: 'ربنا إننا آمنا فاغفر لنا ذنوبنا' },
    subtitle: { en: 'Aal ‘Imran 3:16 · Sincere plea of believers', bn: 'আলে ইমরান ৩:১৬ · মুমিনদের বিনীত ক্ষমা প্রার্থনা', hi: 'आले इमरान 3:16 · मोमिनों की दुआ', ur: 'آل عمران 3:16 · اہلِ ایمان کی عاجزانہ دعا', ar: 'آل عمران 3:16 · دعاء المغفرة والنجاة' },
    searchKeywords: ['rabbana', '3:16', 'amanna', 'forgiveness', 'ক্ষমা'],
  },
  {
    id: 'edu_rabbana_3_147',
    surah: 3, startAyah: 147, endAyah: 147,
    title: { en: 'Rabbanaghfir Lana Dhunubana (Forgiveness & Victory)', bn: 'রাব্বানাগফির লানা জুনূবানা (গুনাহ ও বাড়াবাড়ি ক্ষমা)', hi: 'रब्बनाग़फ़िर लना ज़ुनूबना (गुनाहों की माफ़ी)', ur: 'ربنا اغفر لنا ذنوبنا وإسرافنا (معافی اور ثابت قدمی)', ar: 'ربنا اغفر لنا ذنوبنا وإسرافنا في أمرنا' },
    subtitle: { en: 'Aal ‘Imran 3:147 · Steadfastness in trials', bn: 'আলে ইমরান ৩:১৪৭ · বিপদে দৃঢ়তা ও ক্ষমা', hi: 'आले इमरान 3:147 · सख़्त हालात में सब्र', ur: 'آل عمران 3:147 · آزمائش میں ثابت قدمی', ar: 'آل عمران 3:147 · الاستغفار والثبات' },
    searchKeywords: ['rabbana', '3:147', 'dhunubana', 'israfana', 'ক্ষমা'],
  },
  {
    id: 'edu_rabbana_3_193_194',
    surah: 3, startAyah: 193, endAyah: 194,
    title: { en: 'Rabbana Innana Sami‘na (Forgiveness & Righteous Ending)', bn: 'রাব্বানা ইন্নানা সামি‘না (ক্ষমা ও উত্তম পরিণতি)', hi: 'रब्बना इन्नना समिना (माफ़ी व बेहतर अंजाम)', ur: 'ربنا إننا سمعنا منادیاً (مغفرت اور حسنِ خاتمہ)', ar: 'ربنا إننا سمعنا منادياً ينادي للإيمان' },
    subtitle: { en: 'Aal ‘Imran 3:193–194 · Keeping promises & dying among the righteous', bn: 'আলে ইমরান ৩:১৯৩–১৯৪ · সৎকর্মশীলদের সাথে সমাপ্তি', hi: 'आले इमरान 3:193–194 · नेक अंजाम की दुआ', ur: 'آل عمران 3:193–194 · صالحین میں انجام', ar: 'آل عمران 3:193–194 · دعاء حسن الختام' },
    searchKeywords: ['rabbana', '3:193', '3:194', 'righteous', 'রাব্বানা'],
  },
  {
    id: 'edu_rabbana_7_23',
    surah: 7, startAyah: 23, endAyah: 23,
    title: { en: 'Rabbana Zalamna Anfusana (Prayer of Adam & Hawwa)', bn: 'রাব্বানা জলামনা আনফুসানা (আদম ও হাওয়া আ.-এর তওবা)', hi: 'रब्बना ज़लमना अनफ़ुसना (तौबा की क़ुरआनी दुआ)', ur: 'ربنا ظلمنا أنفسنا (آدم و حواء کی دعا)', ar: 'ربنا ظلمنا أنفسنا وإن لم تغفر لنا' },
    subtitle: { en: 'Al-A‘raf 7:23 · Humble admission & seeking mercy', bn: 'আল-আ‘রাফ ৭:২৩ · ভুল স্বীকার করে রহমত চাওয়ার দুআ', hi: 'अल-आराफ़ 7:23 · ख़ुद पर ज़ुल्म के बाद तौबा', ur: 'الأعراف 7:23 · اعتراف اور طلبِ رحمت', ar: 'الأعراف 7:23 · دعاء التوبة والرحمة' },
    searchKeywords: ['rabbana', '7:23', 'zalamna', 'adam', 'তওবা', 'রাব্বানা'],
  },
  {
    id: 'edu_rabbana_14_40_41',
    surah: 14, startAyah: 40, endAyah: 41,
    title: { en: 'Rabbij‘alni Muqimas-Salah (Prayer, Offspring & Parents)', bn: 'রাব্বিজআলনী মুকীমাস সালাহ (নামাজ, সন্তান ও পিতামাতা)', hi: 'रब्बिजअलनी मुक़ीमस-सलाह (नमाज़ व माता-पिता)', ur: 'رب اجعلنی مقیم الصلاۃ (نماز، اولاد اور والدین)', ar: 'رب اجعلني مقيم الصلاة ومن ذريتي' },
    subtitle: { en: 'Ibrahim 14:40–41 · Prophet Ibrahim’s (AS) prayer for family & forgiveness', bn: 'ইবরাহীম ১৪:৪০–৪১ · পরিবার ও পিতামাতার ক্ষমার দুআ', hi: 'इब्राहीम 14:40–41 · परिवार व माँ-बाप की दुआ', ur: 'ابراہیم 14:40–41 · خاندان اور والدین کی مغفرت', ar: 'إبراهيم 14:40–41 · دعاء للذرية والوالدين' },
    searchKeywords: ['rabbana', '14:40', '14:41', 'parents', 'salah', 'পিতামাতা', 'নামাজ'],
  },
  {
    id: 'edu_rabbana_18_10',
    surah: 18, startAyah: 10, endAyah: 10,
    title: { en: 'Rabbana Atina min Ladunka Rahmah (Mercy & Right Guidance)', bn: 'রাব্বানা আতিনা মিন লাদুনকা রাহমাহ (রহমত ও সঠিক পথ)', hi: 'रब्बना आतिना मिल-लदुनका रहमह (रहमत और रहनुमाई)', ur: 'ربنا آتنا من لدنک رحمۃ (رحمت اور رہنمائی)', ar: 'ربنا آتنا من لدنك رحمة وهيئ لنا من أمرنا رشداً' },
    subtitle: { en: 'Al-Kahf 18:10 · Supplication of the companions of the cave', bn: 'আল-কাহফ ১৮:১০ · আসহাবে কাহফের দুআ', hi: 'अल-कहफ़ 18:10 · असहाबे कहफ़ की दुआ', ur: 'الکہف 18:10 · اصحابِ کہف کی دعا', ar: 'الكهف 18:10 · دعاء أصحاب الكهف' },
    searchKeywords: ['rabbana', '18:10', 'kahf', 'rahmah', 'রহমত'],
  },
  {
    id: 'edu_rabbana_25_65_66',
    surah: 25, startAyah: 65, endAyah: 66,
    title: { en: 'Rabbanasrif ‘Anna ‘Adhaba Jahannam (Refuge from Hellfire)', bn: 'রাব্বানাসরিফ আন্না আযাবা জাহান্নাম (জাহান্নাম থেকে পানাহ)', hi: 'रब्बनस्रिफ़ अन्ना अज़ाबा जहन्नम (जहन्नम से पनाह)', ur: 'ربنا اصرف عنا عذاب جہنم (جہنم سے پناہ)', ar: 'ربنا اصرف عنا عذاب جهنم' },
    subtitle: { en: 'Al-Furqan 25:65–66 · Prayer of ‘Ibad ar-Rahman', bn: 'আল-ফুরকান ২৫:৬৫–৬৬ · ইবাদুর রহমানের দুআ', hi: 'अल-फ़ुरक़ान 25:65–66 · इबादुर-रहमान की दुआ', ur: 'الفرقان 25:65–66 · عباد الرحمن کی دعا', ar: 'الفرقان 25:65–66 · دعاء عباد الرحمن' },
    searchKeywords: ['rabbana', '25:65', 'jahannam', 'hellfire', 'জাহান্নাম'],
  },
  {
    id: 'edu_rabbana_25_74',
    surah: 25, startAyah: 74, endAyah: 74,
    title: { en: 'Rabbana Hab Lana min Azwajina (Comfort in Family)', bn: 'রাব্বানা হাব লানা মিন আযওয়াজিনা (সঙ্গী ও সন্তানে প্রশান্তি)', hi: 'रब्बना हब लना मिन अज़वाजिना (परिवार में सुकून)', ur: 'ربنا ہب لنا من أزواجنا (اہلِ خانہ کی آنکھوں کی ٹھنڈک)', ar: 'ربنا هب لنا من أزواجنا وذرياتنا قرة أعين' },
    subtitle: { en: 'Al-Furqan 25:74 · Righteous spouses & children', bn: 'আল-ফুরকান ২৫:৭৪ · নেক জীবনসঙ্গী ও সন্তান', hi: 'अल-फ़ुरक़ान 25:74 · नेक परिवार की दुआ', ur: 'الفرقان 25:74 · نیک شریکِ حیات اور اولاد', ar: 'الفرقان 25:74 · دعاء للأهل والذرية' },
    searchKeywords: ['rabbana', '25:74', 'spouse', 'children', 'পরিবার', 'সন্তান'],
  },
  {
    id: 'edu_rabbana_59_10',
    surah: 59, startAyah: 10, endAyah: 10,
    title: { en: 'Rabbanaghfir Lana wa li-Ikhwanina (Mercy for Believers)', bn: 'রাব্বানাগফির লানা ওয়া লি-ইখওয়ানিনা (সমস্ত মুমিনদের জন্য ক্ষমা)', hi: 'रब्बनाग़फ़िर लना व लि-इख़्वानिना (भाइयों के लिए माफ़ी)', ur: 'ربنا اغفر لنا ولإخواننا (مومنین کے لیے دعا)', ar: 'ربنا اغفر لنا ولإخواننا الذين سبقونا بالإيمان' },
    subtitle: { en: 'Al-Hashr 59:10 · Pure hearts free of resentment', bn: 'আল-হাশর ৫৯:১০ · বিদ্বেষমুক্ত অন্তরের দুআ', hi: 'अल-हश्र 59:10 · साफ़ दिल व मुहब्बत की दुआ', ur: 'الحشر 59:10 · بغض سے پاک دل کی دعا', ar: 'الحشر 59:10 · سلامة الصدر للمؤمنين' },
    searchKeywords: ['rabbana', '59:10', 'ikhwanina', 'brotherhood', 'মুমিন'],
  },
  {
    id: 'edu_rabbana_60_4_5',
    surah: 60, startAyah: 4, endAyah: 5,
    title: { en: 'Rabbana ‘Alayka Tawakkalna (Trust in Allah Alone)', bn: 'রাব্বানা আলাইকা তাওয়াক্কালনা (একমাত্র আল্লাহর ওপর ভরসা)', hi: 'रब्बना अलैका तवक्कलना (अल्लाह पर भरोसा)', ur: 'ربنا علیک توکلنا (صرف اللہ پر توکل)', ar: 'ربنا عليك توكلنا وإليك أنبنا' },
    subtitle: { en: 'Al-Mumtahanah 60:4–5 · Reliance & returning to Allah', bn: 'আল-মুমতাহিনা ৬০:৪–৫ · তাওয়াক্কুল ও প্রত্যাবর্তন', hi: 'अल-मुमतहिना 60:4–5 · तवक्कुल की दुआ', ur: 'الممتحنہ 60:4–5 · توکل اور رجوع الی اللہ', ar: 'الممتحنة 60:4–5 · التوكل والإنابة' },
    searchKeywords: ['rabbana', '60:4', 'tawakkalna', 'trust', 'ভরসা'],
  },
  {
    id: 'edu_rabbana_66_8',
    surah: 66, startAyah: 8, endAyah: 8,
    title: { en: 'Rabbana Atmim Lana Nurana (Perfect Light & Forgiveness)', bn: 'রাব্বানা আতমিম লানা নূরানা (পরিপূর্ণ নূর ও ক্ষমা)', hi: 'रब्बना अत्मिम लना नूरना (पूर्ण नूर व माफ़ी)', ur: 'ربنا أتمم لنا نورنا (مکمل نور اور مغفرت)', ar: 'ربنا أتمم لنا نورنا واغفر لنا' },
    subtitle: { en: 'At-Tahrim 66:8 · Light of faith on the Day of Judgment', bn: 'আত-তাহরীম ৬৬:৮ · কিয়ামতের নূর ও ক্ষমা', hi: 'अत-तहरीम 66:8 · क़ियामत के दिन नूर की दुआ', ur: 'التحریم 66:8 · روزِ قیامت کامل نور', ar: 'التحريم 66:8 · سؤال تمام النور والمغفرة' },
    searchKeywords: ['rabbana', '66:8', 'nurana', 'light', 'নূর'],
  },
];
