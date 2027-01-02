import { VerifiedAudioSource } from './education-types-phase2';
import { SupportedLanguage } from '../types';

const DURAYHIM_BASE =
  'https://d1.islamhouse.com/data/ar/ih_sounds/chain_01/Hisn_Almuslim/Hisn_Almuslim_AlDuraihim';
const FARIS_BASE =
  'https://d1.islamhouse.com/data/ar/ih_sounds/chain_01/Hisn_Almuslim/Hisn_Almuslim_Faris';

const DURAYHIM_SOURCE_PAGE = 'https://islamhouse.com/ar/audios/263352';
const FARIS_SOURCE_PAGE = 'https://islamhouse.com/ar/audios/289563';

function ihDurayhim(
  num: number,
  title: Record<SupportedLanguage, string>,
  sizeLabel?: string
): VerifiedAudioSource {
  const padded = String(num).padStart(3, '0');
  return {
    id: `ih_263352_${padded}`,
    url: `${DURAYHIM_BASE}/ar_${padded}_Hisn_Almuslim_AlDuraihim.mp3`,
    mimeType: 'audio/mpeg',
    scope: 'chapter_recording',
    title,
    author: 'Sheikh Hamad al-Durayhim',
    sourcePageUrl: DURAYHIM_SOURCE_PAGE,
    sourceLabel: sizeLabel ? `IslamHouse #263352 · ${sizeLabel}` : 'IslamHouse #263352',
    isTranscoded: false,
  };
}

function ihFaris(
  num: number,
  title: Record<SupportedLanguage, string>,
  sizeLabel?: string
): VerifiedAudioSource {
  const padded = String(num).padStart(2, '0');
  return {
    id: `ih_289563_${padded}`,
    url: `${FARIS_BASE}/ar_${padded}_Hisn_Almuslim_Faris_Abbad.mp3`,
    mimeType: 'audio/mpeg',
    scope: 'chapter_recording',
    title,
    author: 'Qari Faris Abbad',
    sourcePageUrl: FARIS_SOURCE_PAGE,
    sourceLabel: sizeLabel ? `IslamHouse #289563 · ${sizeLabel}` : 'IslamHouse #289563',
    isTranscoded: false,
  };
}

/**
 * Unchanged official IslamHouse Arabic Hisnul Muslim chapter MP3s resolved directly
 * from the IslamHouse v3 API (items 263352 & 289563).
 *
 * IMPORTANT: Each recording is an entire chapter (may include multiple narrated duas).
 * Always labeled honestly as `chapter_recording` — never trimmed or given fake timestamps.
 *
 * Note on Bengali resource https://islamhouse.com/bn/apps/2798734/ (Dr. Abu Bakr Muhammad Zakaria):
 * The API exposes only a Google Play link and an external MediaFire RAR archive (no direct streamable MP3s),
 * so it is intentionally NOT streamed or scraped here.
 */
export const ISLAMHOUSE_CHAPTER_AUDIO = {
  // Daily life & purification
  waking_up: ihDurayhim(2, { en: 'Waking Up Adhkar (Chapter)', bn: 'ঘুম থেকে ওঠার যিকির (অধ্যায়)', hi: 'जागने के अज़कार (अध्याय)', ur: 'بیداری کے اذکار (باب)', ar: 'أذكار الاستيقاظ من النوم' }, '3 MB'),
  wearing_clothes: ihDurayhim(3, { en: 'Wearing Clothes Dua (Chapter)', bn: 'পোশাক পরার দুআ (অধ্যায়)', hi: 'कपड़े पहनने की दुआ (अध्याय)', ur: 'لباس پہننے کی دعا (باب)', ar: 'دعاء لبس الثوب' }, '160 KB'),
  wearing_new_clothes: ihDurayhim(4, { en: 'Wearing New Garment Dua (Chapter)', bn: 'নতুন পোশাক পরার দুআ (অধ্যায়)', hi: 'नया कपड़ा पहनने की दुआ (अध्याय)', ur: 'نیا لباس پہننے کی دعا (باب)', ar: 'دعاء لبس الثوب الجديد' }, '205 KB'),
  entering_bathroom: ihDurayhim(7, { en: 'Entering Bathroom Dua (Chapter)', bn: 'বাথরুমে প্রবেশের দুআ (অধ্যায়)', hi: 'वॉशरूम में दाख़िल होने की दुआ (अध्याय)', ur: 'بیت الخلا میں داخلے کی دعا (باب)', ar: 'دعاء دخول الخلاء' }, '146 KB'),
  leaving_bathroom: ihDurayhim(8, { en: 'Leaving Bathroom Dua (Chapter)', bn: 'বাথরুম থেকে বের হওয়ার দুআ (অধ্যায়)', hi: 'वॉशरूम से निकलने की दुआ (अध्याय)', ur: 'بیت الخلا سے نکلنے کی دعا (باب)', ar: 'دعاء الخروج من الخلاء' }, '101 KB'),
  before_wudu: ihDurayhim(9, { en: 'Before Wudu Dhikr (Chapter)', bn: 'ওজুর আগে যিকির (অধ্যায়)', hi: 'वुज़ू से पहले का ज़िक्र (अध्याय)', ur: 'وضو سے پہلے کا ذکر (باب)', ar: 'الذكر قبل الوضوء' }, '115 KB'),
  after_wudu: ihDurayhim(10, { en: 'After Wudu Dhikr (Chapter)', bn: 'ওজুর পরের দুআ (অধ্যায়)', hi: 'वुज़ू के बाद की दुआ (अध्याय)', ur: 'وضو کے بعد کی دعا (باب)', ar: 'الذكر بعد الفراغ من الوضوء' }, '382 KB'),
  leaving_home: ihDurayhim(11, { en: 'Leaving Home Dhikr (Chapter)', bn: 'ঘর থেকে বের হওয়ার দুআ (অধ্যায়)', hi: 'घर से निकलने की दुआ (अध्याय)', ur: 'گھر سے نکلنے کی دعا (باب)', ar: 'الذكر عند الخروج من المنزل' }, '321 KB'),
  entering_home: ihDurayhim(12, { en: 'Entering Home Dhikr (Chapter)', bn: 'ঘরে প্রবেশের দুআ (অধ্যায়)', hi: 'घर में दाख़िल होने की दुआ (अध्याय)', ur: 'گھر میں داخلے کی دعا (باب)', ar: 'الذكر عند دخول المنزل' }, '205 KB'),
  entering_mosque: ihDurayhim(14, { en: 'Entering Mosque Dua (Chapter)', bn: 'মসজিদে প্রবেশের দুআ (অধ্যায়)', hi: 'मस्जिद में दाख़िल होने की दुआ (अध्याय)', ur: 'مسجد میں داخلے کی دعا (باب)', ar: 'دعاء دخول المسجد' }, '274 KB'),
  leaving_mosque: ihDurayhim(15, { en: 'Leaving Mosque Dua (Chapter)', bn: 'মসজিদ থেকে বের হওয়ার দুআ (অধ্যায়)', hi: 'मस्जिद से निकलने की दुआ (अध्याय)', ur: 'مسجد سے نکلنے کی دعا (باب)', ar: 'دعاء الخروج من المسجد' }, '203 KB'),

  // Adhan & Salah sequence
  adhan_adhkar: ihDurayhim(16, { en: 'Adhan Response & Post-Adhan Duas (Chapter)', bn: 'আযানের জবাব ও পরের দুআ (অধ্যায়)', hi: 'अज़ान का जवाब व बाद की दुआ (अध्याय)', ur: 'اذان کے جواب اور بعد کی دعائیں (باب)', ar: 'أذكار الآذان' }, '694 KB'),
  salah_istiftah: ihDurayhim(17, { en: 'Opening Supplication / Sana (Chapter)', bn: 'সানা / ইস্তিফতাহ (অধ্যায়)', hi: 'सना / इस्तिफ़्ताह (अध्याय)', ur: 'دعائے استفتاح / ثنا (باب)', ar: 'دعاء الاستفتاح' }, '2.3 MB'),
  salah_ruku: ihDurayhim(18, { en: 'Ruku Supplications (Chapter)', bn: 'রুকুর যিকির ও দুআ (অধ্যায়)', hi: 'रुकू की दुआएँ (अध्याय)', ur: 'دعائے رکوع (باب)', ar: 'دعاء الركوع' }, '478 KB'),
  salah_qawmah: ihDurayhim(19, { en: 'Rising from Ruku (Chapter)', bn: 'রুকু থেকে ওঠার দুআ (অধ্যায়)', hi: 'रुकू से उठने की दुआ (अध्याय)', ur: 'دعائے رفع من الرکوع (باب)', ar: 'دعاء الرفع من الركوع' }, '463 KB'),
  salah_sujud: ihDurayhim(20, { en: 'Sujud Supplications (Chapter)', bn: 'সিজদার যিকির ও দুআ (অধ্যায়)', hi: 'सजदे की दुआएँ (अध्याय)', ur: 'دعائے سجود (باب)', ar: 'دعاء السجود' }, '798 KB'),
  salah_jalsah: ihDurayhim(21, { en: 'Between Two Prostrations (Chapter)', bn: 'দুই সিজদার মাঝে দুআ (অধ্যায়)', hi: 'दो सजदों के बीच की दुआ (अध्याय)', ur: 'جلسہ بین السجدتین کی دعا (باب)', ar: 'دعاء الجلسة بين السجدتين' }, '252 KB'),
  salah_tashahhud: ihDurayhim(23, { en: 'Tashahhud (Chapter)', bn: 'তাশাহ্‌হুদ / আত্তাহিয়্যাতু (অধ্যায়)', hi: 'तशह्हुद (अध्याय)', ur: 'التشہد (باب)', ar: 'التشهد' }, '308 KB'),
  salah_durood: ihDurayhim(24, { en: 'Salawat / Durood After Tashahhud (Chapter)', bn: 'দরূদ শরীফ (অধ্যায়)', hi: 'दरूद शरीफ़ (अध्याय)', ur: 'تشہد کے بعد درود شریف (باب)', ar: 'الصلاة على النبي بعد التشهد' }, '548 KB'),
  salah_before_salam: ihDurayhim(25, { en: 'Dua After Final Tashahhud Before Salam (Chapter)', bn: 'সালামের আগে দুআ (অধ্যায়)', hi: 'सलाम से पहले की दुआ (अध्याय)', ur: 'آخری تشہد کے بعد سلام سے پہلے کی دعا (باب)', ar: 'الدعاء بعد التشهد الأخير قبل السلام' }, '2.2 MB'),
  post_salah_adhkar: ihDurayhim(26, { en: 'Post-Salah Adhkar (Chapter)', bn: 'নামাজ পরবর্তী যিকির (অধ্যায়)', hi: 'नमाज़ के बाद के अज़कार (अध्याय)', ur: 'نماز کے بعد کے اذکار (باب)', ar: 'الأذكار بعد السلام من الصلاة' }, '2.4 MB'),

  // Daily routines & emotional needs
  morning_evening: ihDurayhim(28, { en: 'Morning & Evening Adhkar (Chapter)', bn: 'সকাল ও সন্ধ্যার যিকির (অধ্যায়)', hi: 'सुबह-शाम के अज़कार (अध्याय)', ur: 'صبح و شام کے اذکار (باب)', ar: 'أذكار الصباح والمساء' }, '5 MB'),
  morning_evening_faris: ihFaris(11, { en: 'Morning & Evening Adhkar (Faris Abbad)', bn: 'সকাল-সন্ধ্যার যিকির (ফারিস আব্বাদ)', hi: 'सुबह-शाम के अज़कार (फ़ारिस अब्बाद)', ur: 'صبح و شام کے اذکار (فارس عباد)', ar: 'أذكار الصباح والمساء — فارس عباد' }, '4 MB'),
  sleep_adhkar: ihDurayhim(29, { en: 'Bedtime Adhkar (Chapter)', bn: 'ঘুমের আগে যিকির (অধ্যায়)', hi: 'सोने के अज़कार (अध्याय)', ur: 'سونے کے اذکار (باب)', ar: 'أذكار النوم' }, '3.8 MB'),
  nightmare_refuge: ihDurayhim(31, { en: 'Fear / Disturbance in Sleep (Chapter)', bn: 'দুঃস্বপ্ন ও ঘুমের ভয়ে দুআ (অধ্যায়)', hi: 'नींद में घबराहट की दुआ (अध्याय)', ur: 'نیند میں گھبراہٹ کی دعا (باب)', ar: 'دعاء الفزع في النوم' }, '224 KB'),
  anxiety_grief: ihDurayhim(35, { en: 'Anxiety & Grief Dua (Chapter)', bn: 'দুশ্চিন্তা ও দুঃখের দুআ (অধ্যায়)', hi: 'चिंता व ग़म की दुआ (अध्याय)', ur: 'پریشانی اور غم کی دعا (باب)', ar: 'دعاء الهم والحزن' }, '583 KB'),
  distress_karb: ihDurayhim(36, { en: 'Distress (Karb) Dua (Chapter)', bn: 'কঠিন বিপদের দুআ (অধ্যায়)', hi: 'सख़्त तकलीफ़ की दुआ (अध्याय)', ur: 'دعائے کرب (باب)', ar: 'دعاء الكرب' }, '532 KB'),
  debt_relief: ihDurayhim(42, { en: 'Debt Repayment Dua (Chapter)', bn: 'ঋণমুক্তির দুআ (অধ্যায়)', hi: 'क़र्ज़ अदायगी की दुआ (अध्याय)', ur: 'قرض کی ادائیگی کی دعا (باب)', ar: 'دعاء قضاء الدين' }, '307 KB'),
  debt_relief_faris: ihFaris(22, { en: 'Debt Repayment Dua (Faris Abbad)', bn: 'ঋণমুক্তির দুআ (ফারিস আব্বাদ)', hi: 'क़र्ज़ की दुआ (फ़ारिस अब्बाद)', ur: 'قرض کی دعا (فارس عباد)', ar: 'دعاء قضاء الدين — فارس عباد' }, '318 KB'),
  visiting_sick: ihDurayhim(50, { en: 'Dua When Visiting the Sick (Chapter)', bn: 'অসুস্থকে দেখার দুআ (অধ্যায়)', hi: 'बीमार की अयादत की दुआ (अध्याय)', ur: 'مریض کی عیادت کی دعا (باب)', ar: 'الدعاء للمريض في عيادته' }, '206 KB'),

  // Janaza, Burial & Grave Visitation (real human audio!)
  talqin_dying: ihDurayhim(53, { en: 'Talqin for the Dying (Chapter)', bn: 'মুমূর্ষু ব্যক্তিকে তালকীন (অধ্যায়)', hi: 'मरते वक़्त तलक़ीन (अध्याय)', ur: 'محتضر کو تلقین (باب)', ar: 'تلقين المحتضر' }, '148 KB'),
  closing_eyes_deceased: ihDurayhim(55, { en: 'Dua When Closing Deceased’s Eyes (Chapter)', bn: 'মৃতের চোখ বন্ধ করার দুআ (অধ্যায়)', hi: 'मय्यित की आँखें बंद करने की दुआ (अध्याय)', ur: 'میت کی آنکھیں بند کرنے کی دعا (باب)', ar: 'الدعاء عند إغماض الميت' }, '292 KB'),
  janaza_prayer_adult: ihDurayhim(56, { en: 'Janaza Prayer Dua — Adult (Chapter)', bn: 'জানাজার নামাজের দুআ — প্রাপ্তবয়স্ক (অধ্যায়)', hi: 'जनाज़ा नमाज़ की दुआ — बालिग़ (अध्याय)', ur: 'نمازِ جنازہ کی دعا — بالغ (باب)', ar: 'الدعاء للميت في الصلاة عليه' }, '1.1 MB'),
  janaza_prayer_child: ihDurayhim(57, { en: 'Janaza Prayer Dua — Child / Farat (Chapter)', bn: 'জানাজার নামাজের দুআ — শিশু (অধ্যায়)', hi: 'जनाज़ा दुआ — बच्चा (अध्याय)', ur: 'نمازِ جنازہ کی دعا — بچہ (باب)', ar: 'الدعاء للفرط في الصلاة عليه' }, '547 KB'),
  condolence_dua: ihDurayhim(58, { en: 'Condolence (Ta‘ziyah) Dua (Chapter)', bn: 'শোক ও সান্ত্বনার দুআ — তাযিয়া (অধ্যায়)', hi: 'ताज़ियत / संवेदना की दुआ (अध्याय)', ur: 'تعزیت کی دعا (باب)', ar: 'دعاء التعزية' }, '279 KB'),
  placing_in_grave: ihDurayhim(59, { en: 'Dua Placing Deceased in Grave (Chapter)', bn: 'কবরে রাখার দুআ (অধ্যায়)', hi: 'क़ब्र में रखने की दुआ (अध्याय)', ur: 'قبر میں اتارنے کی دعا (باب)', ar: 'الدعاء عند إدخال الميت القبر' }, '133 KB'),
  after_burial: ihDurayhim(60, { en: 'Dua After Burial (Chapter)', bn: 'দাফনের পর দুআ (অধ্যায়)', hi: 'दफ़्न के बाद की दुआ (अध्याय)', ur: 'تدفین کے بعد کی دعا (باب)', ar: 'الدعاء بعد دفن الميت' }, '129 KB'),
  grave_visitation: ihDurayhim(61, { en: 'Grave Visitation Salam & Dua (Chapter)', bn: 'কবর জিয়ারত ও সালাম (অধ্যায়)', hi: 'क़ब्र ज़ियारत व सलाम (अध्याय)', ur: 'زیارتِ قبور کا سلام و دعا (باب)', ar: 'دعاء زيارة القبور' }, '246 KB'),
  grave_visitation_faris: ihFaris(28, { en: 'Grave Visitation Salam (Faris Abbad)', bn: 'কবর জিয়ারত (ফারিস আব্বাদ)', hi: 'क़ब्र ज़ियारत (फ़ारिस अब्बाद)', ur: 'زیارتِ قبور (فارس عباد)', ar: 'دعاء زيارة القبور — فارس عباد' }, '391 KB'),

  // Weather, Moon, Meals, Travel, Qurbani
  thunder: ihDurayhim(63, { en: 'Thunder Dua (Chapter)', bn: 'বজ্রপাতের দুআ (অধ্যায়)', hi: 'बादल गरजने की दुआ (अध्याय)', ur: 'گرج کی دعا (باب)', ar: 'دعاء الرعد' }, '160 KB'),
  rain: ihDurayhim(65, { en: 'When It Rains Dua (Chapter)', bn: 'বৃষ্টির দুআ (অধ্যায়)', hi: 'बारिश की दुआ (अध्याय)', ur: 'بارش کی دعا (باب)', ar: 'الدعاء إذا نزل المطر' }, '122 KB'),
  crescent_moon: ihDurayhim(68, { en: 'Crescent Moon Sighting Dua (Chapter)', bn: 'নতুন চাঁদ দেখার দুআ (অধ্যায়)', hi: 'नया चाँद देखने की दुआ (अध्याय)', ur: 'نیا چاند دیکھنے کی دعا (باب)', ar: 'دعاء رؤية الهلال' }, '232 KB'),
  before_eating: ihDurayhim(70, { en: 'Before Eating Dua (Chapter)', bn: 'খাওয়ার আগের দুআ (অধ্যায়)', hi: 'खाने से पहले की दुआ (अध्याय)', ur: 'کھانے سے پہلے کی دعا (باب)', ar: 'الدعاء قبل الطعام' }, '332 KB'),
  after_eating: ihDurayhim(71, { en: 'After Eating Dua (Chapter)', bn: 'খাওয়ার পরের দুআ (অধ্যায়)', hi: 'खाने के बाद की दुआ (अध्याय)', ur: 'کھانے کے بعد کی دعا (باب)', ar: 'الدعاء عند الفراغ من الطعام' }, '295 KB'),
  kaffaratul_majlis: ihDurayhim(86, { en: 'Concluding a Gathering Dua (Chapter)', bn: 'মজলিস শেষের দুআ (অধ্যায়)', hi: 'मजलिस के आख़िर की दुआ (अध्याय)', ur: 'کفارہ مجلس (باب)', ar: 'كفارة المجلس' }, '165 KB'),
  travel: ihDurayhim(97, { en: 'Travel Dua (Chapter)', bn: 'সফরের দুআ (অধ্যায়)', hi: 'सफ़र की दुआ (अध्याय)', ur: 'سفر کی دعا (باب)', ar: 'دعاء السفر' }, '603 KB'),
  travel_return: ihDurayhim(106, { en: 'Returning from Travel Dua (Chapter)', bn: 'সফর থেকে ফেরার দুআ (অধ্যায়)', hi: 'सफ़र से वापसी की दुआ (अध्याय)', ur: 'سفر سے واپسی کا ذکر (باب)', ar: 'ذكر الرجوع من السفر' }, '340 KB'),
  slaughter_qurbani: ihDurayhim(128, { en: 'Slaughter / Qurbani Dua (Chapter)', bn: 'জবাই ও কোরবানির দুআ (অধ্যায়)', hi: 'ज़बह व क़ुर्बानी की दुआ (अध्याय)', ur: 'ذبح و قربانی کی دعا (باب)', ar: 'ما يقول عند الذبح أو النحر' }, '155 KB'),
  slaughter_qurbani_faris: ihFaris(45, { en: 'Slaughter / Qurbani Dua (Faris Abbad)', bn: 'জবাই/কোরবানি (ফারিস আব্বাদ)', hi: 'ज़बह दुआ (फ़ारिस अब्बाद)', ur: 'ذبح کی دعا (فارس عباد)', ar: 'عند الذبح — فارس عباد' }, '140 KB'),
};

const DUA_TO_ISLAMHOUSE_AUDIO: Record<string, VerifiedAudioSource[]> = {
  dua_entering_bathroom: [ISLAMHOUSE_CHAPTER_AUDIO.entering_bathroom],
  dua_leaving_bathroom: [ISLAMHOUSE_CHAPTER_AUDIO.leaving_bathroom],
  dua_after_wudu: [ISLAMHOUSE_CHAPTER_AUDIO.after_wudu],
  dua_entering_home: [ISLAMHOUSE_CHAPTER_AUDIO.entering_home],
  dua_leaving_home: [ISLAMHOUSE_CHAPTER_AUDIO.leaving_home],
  dua_entering_mosque: [ISLAMHOUSE_CHAPTER_AUDIO.entering_mosque],
  dua_leaving_mosque: [ISLAMHOUSE_CHAPTER_AUDIO.leaving_mosque],
  dua_after_adhan: [ISLAMHOUSE_CHAPTER_AUDIO.adhan_adhkar],
  dua_before_eating: [ISLAMHOUSE_CHAPTER_AUDIO.before_eating],
  dua_after_eating: [ISLAMHOUSE_CHAPTER_AUDIO.after_eating],
  dua_wearing_clothes: [ISLAMHOUSE_CHAPTER_AUDIO.wearing_clothes],
  dua_wearing_new_garment: [ISLAMHOUSE_CHAPTER_AUDIO.wearing_new_clothes],
  dua_sleep_bismika_amutu: [ISLAMHOUSE_CHAPTER_AUDIO.sleep_adhkar],
  dua_waking_alhamdulillah_ahyanan: [ISLAMHOUSE_CHAPTER_AUDIO.waking_up],
  dua_nightmare_refuge: [ISLAMHOUSE_CHAPTER_AUDIO.nightmare_refuge],
  dua_when_raining: [ISLAMHOUSE_CHAPTER_AUDIO.rain],
  dua_morning_bismillah_la_yadurru: [ISLAMHOUSE_CHAPTER_AUDIO.morning_evening, ISLAMHOUSE_CHAPTER_AUDIO.morning_evening_faris],
  dua_morning_subhanallah_bihamdihi_100: [ISLAMHOUSE_CHAPTER_AUDIO.morning_evening],
  dua_kaffaratul_majlis: [ISLAMHOUSE_CHAPTER_AUDIO.kaffaratul_majlis],
  dua_travel_journey: [ISLAMHOUSE_CHAPTER_AUDIO.travel],
  dua_travel_return: [ISLAMHOUSE_CHAPTER_AUDIO.travel_return],
  dua_anxiety_hamm_hazan: [ISLAMHOUSE_CHAPTER_AUDIO.anxiety_grief, ISLAMHOUSE_CHAPTER_AUDIO.debt_relief],
  dua_anxiety_distress_yunus: [ISLAMHOUSE_CHAPTER_AUDIO.distress_karb],
  dua_visiting_sick_shifa: [ISLAMHOUSE_CHAPTER_AUDIO.visiting_sick],
  dua_visiting_sick_la_basa: [ISLAMHOUSE_CHAPTER_AUDIO.visiting_sick],
  dua_visiting_graveyard: [ISLAMHOUSE_CHAPTER_AUDIO.grave_visitation, ISLAMHOUSE_CHAPTER_AUDIO.grave_visitation_faris],
  dua_post_salah_istighfar_salam: [ISLAMHOUSE_CHAPTER_AUDIO.post_salah_adhkar],
  dua_post_salah_ainni_ala_dhikrika: [ISLAMHOUSE_CHAPTER_AUDIO.post_salah_adhkar],
  dua_post_salah_ayatul_kursi: [ISLAMHOUSE_CHAPTER_AUDIO.post_salah_adhkar],
  dua_tasbih_fatima_subhanallah: [ISLAMHOUSE_CHAPTER_AUDIO.post_salah_adhkar],
  dua_tasbih_fatima_alhamdulillah: [ISLAMHOUSE_CHAPTER_AUDIO.post_salah_adhkar],
  dua_tasbih_fatima_allahuakbar: [ISLAMHOUSE_CHAPTER_AUDIO.post_salah_adhkar],
  dua_post_salah_concluding_597a: [ISLAMHOUSE_CHAPTER_AUDIO.post_salah_adhkar],
};

const STRUCTURED_TO_ISLAMHOUSE_AUDIO: Record<string, VerifiedAudioSource[]> = {
  salah_sana: [ISLAMHOUSE_CHAPTER_AUDIO.salah_istiftah],
  salah_ruku: [ISLAMHOUSE_CHAPTER_AUDIO.salah_ruku],
  salah_qawmah: [ISLAMHOUSE_CHAPTER_AUDIO.salah_qawmah],
  salah_sujud: [ISLAMHOUSE_CHAPTER_AUDIO.salah_sujud],
  salah_jalsah: [ISLAMHOUSE_CHAPTER_AUDIO.salah_jalsah],
  salah_tashahhud: [ISLAMHOUSE_CHAPTER_AUDIO.salah_tashahhud],
  salah_durood: [ISLAMHOUSE_CHAPTER_AUDIO.salah_durood],
  salah_before_salam: [ISLAMHOUSE_CHAPTER_AUDIO.salah_before_salam],
  daily_moon_sighting: [ISLAMHOUSE_CHAPTER_AUDIO.crescent_moon],
  daily_thunder: [ISLAMHOUSE_CHAPTER_AUDIO.thunder],
  qurbani_method_safety: [ISLAMHOUSE_CHAPTER_AUDIO.slaughter_qurbani, ISLAMHOUSE_CHAPTER_AUDIO.slaughter_qurbani_faris],
  qurbani_complete_guide: [ISLAMHOUSE_CHAPTER_AUDIO.slaughter_qurbani],
  purity_wudu_guide: [ISLAMHOUSE_CHAPTER_AUDIO.before_wudu, ISLAMHOUSE_CHAPTER_AUDIO.after_wudu],
};

export function getVerifiedAudioForDua(duaId: string): VerifiedAudioSource[] {
  return DUA_TO_ISLAMHOUSE_AUDIO[duaId] || [];
}

export function getVerifiedAudioForStructuredLesson(structuredId: string): VerifiedAudioSource[] {
  return STRUCTURED_TO_ISLAMHOUSE_AUDIO[structuredId] || [];
}

export function hasAnyVerifiedAudioForDua(duaId: string): boolean {
  return Boolean(DUA_TO_ISLAMHOUSE_AUDIO[duaId]?.length);
}
