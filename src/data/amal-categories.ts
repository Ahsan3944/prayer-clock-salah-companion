import { SupportedLanguage } from '../types';
import { VerifiedAudioSource } from './education-types-phase2';
import { ISLAMHOUSE_CHAPTER_AUDIO } from './islamhouse-audio';

export type AmalThemeId =
  | 'debt_relief'
  | 'halal_livelihood'
  | 'protection_hardship'
  | 'dignity_steadfastness'
  | 'seeking_forgiveness'
  | 'gratitude'
  | 'family'
  | 'daily_dhikr';

export interface AmalExtraPracticeDef {
  id: string;
  themeId: AmalThemeId;
  title: Record<SupportedLanguage, string>;
  arabicText: string;
  transliteration: Record<SupportedLanguage, string>;
  translation: Record<SupportedLanguage, string>;
  virtue: Record<SupportedLanguage, string>;
  whenToRecite: Record<SupportedLanguage, string>;
  actionNote: Record<SupportedLanguage, string>;
  grade: 'Muttafaq Alayh' | 'Sahih';
  reference: string;
  sourceUrl: string;
  recommendedCount?: number;
  optionalNotice: Record<SupportedLanguage, string>;
  verifiedAudio?: VerifiedAudioSource[];
}

export interface AmalThemeDef {
  id: AmalThemeId;
  title: Record<SupportedLanguage, string>;
  description: Record<SupportedLanguage, string>;
  guidanceNote: Record<SupportedLanguage, string>;
  /** Strictly references canonical DUA_LIBRARY IDs — zero duplication, zero invented formulas. */
  duaIds: string[];
  /** Optional standalone authenticated Amal practices that do not alter the canonical 55-dua table. */
  extraPracticeIds?: string[];
}

export const AMAL_EXTRA_PRACTICES: AmalExtraPracticeDef[] = [
  {
    id: 'amal:tawhid_100_daily',
    themeId: 'daily_dhikr',
    title: {
      en: 'Daily 100× Tawhid Declaration (Optional)',
      bn: 'দৈনিক ১০০ বার তাওহীদের যিকির (নফল / ঐচ্ছিক)',
      hi: 'रोज़ाना 100 बार तौहीद का ज़िक्र (ऐच्छिक)',
      ur: 'روزانہ 100 مرتبہ توحید کا ذکر (نفلی / اختیاری)',
      ar: 'ذكر التوحيد 100 مرة يومياً (مستحب)',
    },
    arabicText:
      'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
    transliteration: {
      en: 'La ilaha illallahu wahdahu la sharika lahu, lahul-mulku wa lahul-hamdu, wa Huwa ‘ala kulli shay’in Qadir.',
      bn: 'লা ইলাহা ইল্লাল্লাহু ওয়াহদাহু লা শারীকা লাহু, লাহুল মুলকু ওয়া লাহুল হামদু ওয়া হুওয়া আলা কুল্লি শাইয়িন কাদীর।',
      hi: 'ला इलाहा इल्लल्लाहु वहदहू ला शरीका लहू, लहुल-मुल्कु व लहुल-हम्दु व हुवा अला कुल्लि शैइन क़दीर।',
      ur: 'لا إلہ إلا اللہ وحدہ لا شریک لہ، لہ الملک ولہ الحمد، وہو علی کل شیء قدیر۔',
      ar: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
    },
    translation: {
      en: 'There is no deity worthy of worship except Allah alone, with no partner. To Him belongs all sovereignty and all praise, and He is over all things competent.',
      bn: 'আল্লাহ ছাড়া কোনো সত্য উপাস্য নেই, তিনি এক, তাঁর কোনো শরীক নেই। সকল রাজত্ব ও প্রশংসা তাঁরই, এবং তিনি সকল কিছুর ওপর সর্বশক্তিমান।',
      hi: 'अल्लाह के सिवा कोई माबूद नहीं, वह अकेला है, उसका कोई साझी नहीं। उसी का राज्य और तारीफ़ है, और वह हर चीज़ पर क़ादिर है।',
      ur: 'اللہ کے سوا کوئی معبود نہیں، وہ اکیلا ہے، اس کا کوئی شریک نہیں، اسی کی بادشاہی اور تعریف ہے اور وہ ہر چیز پر قادر ہے۔',
      ar: 'لا معبود بحق إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير.',
    },
    virtue: {
      en: 'Reported in Sahih al-Bukhari 3293 and Sahih Muslim 2691: whoever says this 100 times in a day receives reward equivalent to freeing ten slaves, 100 good deeds written, 100 bad deeds erased, and protection from Shaytan that day until evening.',
      bn: 'সহীহ বুখারী ৩২৯৩ ও সহীহ মুসলিম ২৬৯১ অনুযায়ী: যে ব্যক্তি দিনে ১০০ বার এটি পড়বে, তার জন্য ১০টি দাস মুক্ত করার সমান সওয়াব, ১০০টি নেকি লেখা হবে, ১০০টি গুনাহ মুছে দেওয়া হবে এবং সন্ধ্যা পর্যন্ত শয়তানের অনিষ্ট থেকে সে সুরক্ষিত থাকবে।',
      hi: 'सहीह बुख़ारी 3293 व सहीह मुस्लिम 2691: दिन में 100 बार पढ़ने वाले को 10 ग़ुलाम आज़ाद करने का सवाब, 100 नेकियाँ, 100 गुनाहों की माफ़ी और शाम तक शैतान से हिफ़ाज़त मिलती है।',
      ur: 'صحیح بخاری 3293 اور صحیح مسلم 2691 کے مطابق: جو دن میں 100 مرتبہ پڑھے، اس کے لیے دس غلام آزاد کرنے کا ثواب، 100 نیکیاں، 100 گناہوں کی معافی اور شام تک شیطان سے حفاظت ہے۔',
      ar: 'البخاري 3293 ومسلم 2691: من قالها في يوم مائة مرة كانت له عدل عشر رقاب، وكتبت له مائة حسنة، ومحيت عنه مائة سيئة، وكانت له حرزاً من الشيطان يومه ذلك حتى يمسي.',
    },
    whenToRecite: {
      en: 'Anytime during the day (commonly split or read together in the morning).',
      bn: 'দিনের যেকোনো সময় (সকালে একত্রে বা দিনে ভাগ করে পড়া যায়)।',
      hi: 'दिन में किसी भी वक़्त (सुबह या पूरे दिन में बाँटकर)।',
      ur: 'دن میں کسی بھی وقت (صبح اکٹھے یا وقفوں میں پڑھ سکتے ہیں)۔',
      ar: 'في أي وقت من اليوم (ويُستحب في الصباح أو متفرقاً).',
    },
    actionNote: {
      en: 'Combine sincere remembrance with fulfilling obligatory prayers, avoiding major sins, and keeping good character.',
      bn: 'আন্তরিক যিকিরের পাশাপাশি ফরজ নামাজ আদায়, গুনাহ বর্জন ও উত্তম চরিত্র বজায় রাখুন।',
      hi: 'ज़िक्र के साथ फ़र्ज़ नमाज़ें पूरी करें, गुनाहों से बचें और अच्छा अख़लाक़ रखें।',
      ur: 'ذکر کے ساتھ فرائض کی پابندی، گناہوں سے پرہیز اور حسنِ اخلاق اختیار کریں۔',
      ar: 'اجمع بين الذكر والمحافظة على الفرائض واجتناب المعاصي وحسن الخلق.',
    },
    grade: 'Muttafaq Alayh',
    reference: 'Sahih al-Bukhari 3293 · Sahih Muslim 2691',
    sourceUrl: 'https://sunnah.com/bukhari:3293',
    recommendedCount: 100,
    optionalNotice: {
      en: 'Optional Sunnah remembrance — NOT obligatory (not fard/wajib). Do not treat as a magical guarantee replacing lawful effort or medical/financial care.',
      bn: 'ঐচ্ছিক/নফল সুন্নাত যিকির — এটি ফরজ বা ওয়াজিব নয়। এটিকে বৈধ চেষ্টা, চিকিৎসা বা দায়িত্বের বিকল্প নিশ্চিত যাদুকরী ফল হিসেবে গণ্য করবেন না।',
      hi: 'यह ऐच्छिक/सुन्नत ज़िक्र है — फ़र्ज़ या वाजिब नहीं। इसे जायज़ कोशिश का विकल्प न समझें।',
      ur: 'یہ اختیاری مسنون ذکر ہے — فرض یا واجب نہیں۔ اسے جائز کوشش کا متبادل نہ سمجھیں۔',
      ar: 'ذكر مستحب غير واجب؛ لا يُعامل كضمان سحري بديل عن الأخذ بالأسباب المشروعة.',
    },
    verifiedAudio: [ISLAMHOUSE_CHAPTER_AUDIO.morning_evening],
  },
];

export function getAmalExtraPracticeById(id: string): AmalExtraPracticeDef | undefined {
  return AMAL_EXTRA_PRACTICES.find((p) => p.id === id);
}

/**
 * Separate Main-Dua-tab Amal (Daily Practices & Supplications) directory.
 * Organized by life need with honest non-guarantee framing and canonical Dua links.
 */
export const AMAL_THEMES: AmalThemeDef[] = [
  {
    id: 'debt_relief',
    title: {
      en: 'Debt Relief & Repayment',
      bn: 'ঋণমুক্তি ও পরিশোধ',
      hi: 'क़र्ज़ से राहत व अदायगी',
      ur: 'قرض سے نجات اور ادائیگی',
      ar: 'قضاء الدين والفرج',
    },
    description: {
      en: 'Authentic prophetic supplications seeking relief from the burden of debt and anxiety.',
      bn: 'ঋণের বোঝা ও দুশ্চিন্তা থেকে আশ্রয় চাওয়ার প্রামাণিক নববী দুআসমূহ।',
      hi: 'क़र्ज़ के बोझ और परेशानी से पनाह की प्रामाणिक नबवी दुआएँ।',
      ur: 'قرض کے بوجھ اور پریشانی سے پناہ کی مستند نبوی دعائیں۔',
      ar: 'أدعية نبوية مأثورة للاستعاذة من غلبة الدين والهمّ.',
    },
    guidanceNote: {
      en: 'Supplicate sincerely while budgeting, seeking lawful income, and repaying creditors responsibly. No outcome is guaranteed automatically.',
      bn: 'আন্তরিক দুআর পাশাপাশি বৈধ উপার্জন, ব্যয় নিয়ন্ত্রণ ও দায়িত্বশীলভাবে ঋণ পরিশোধের চেষ্টা করুন। স্বয়ংক্রিয় ফলাফলের কোনো প্রতিশ্রুতি নেই।',
      hi: 'सच्ची दुआ के साथ हलाल कमाई, बचत और ज़िम्मेदारी से क़र्ज़ चुकाने की कोशिश करें। किसी निश्चित फल की गारंटी नहीं है।',
      ur: 'خالص دعا کے ساتھ حلال آمدنی، منصوبہ بندی اور دیانت داری سے قرض ادا کرنے کی کوشش کریں۔ کسی خودکار نتیجے کی ضمانت نہیں۔',
      ar: 'ادعُ بصدق مع السعي الحلال وحسن التدبير وأداء الحقوق لأصحابها؛ لا يُوعد بنتيجة تلقائية مضمونة.',
    },
    duaIds: ['dua_anxiety_hamm_hazan', 'dua_rabbana_atina'],
  },
  {
    id: 'halal_livelihood',
    title: {
      en: 'Halal Livelihood & Business',
      bn: 'হালাল রিজিক ও ব্যবসা-বাণিজ্য',
      hi: 'हलाल रोज़ी और तिजारत',
      ur: 'حلال رزق اور کاروبار',
      ar: 'الرزق الحلال والبيع والشراء',
    },
    description: {
      en: 'Duas for beneficial knowledge, lawful provision, honesty in trade, and ease in work.',
      bn: 'উপকারী জ্ঞান, হালাল রিজিক, ব্যবসায় সততা ও কাজে সহজতার দুআ।',
      hi: 'फ़ायदेमंद इल्म, हलाल रोज़ी, तिजारत में ईमानदारी और काम में आसानी की दुआएँ।',
      ur: 'نافع علم، حلال رزق، کاروبار میں دیانت اور کام میں آسانی کی دعائیں۔',
      ar: 'أدعية للعلم النافع والرزق الطيب والصدق في المعاملة وتيسير الأمر.',
    },
    guidanceNote: {
      en: 'Blessing in business relies on honesty, fair weights, fulfilling agreements, and avoiding deception — alongside asking Allah for lawful provision.',
      bn: 'ব্যবসায় বরকত আসে সততা, সঠিক মাপ, প্রতিশ্রুতি রক্ষা ও প্রতারণা বর্জনের মাধ্যমে — হালাল রিজিকের দুআর পাশাপাশি।',
      hi: 'तिजारत में बरकत ईमानदारी, सही नाप-तौल और वादे पूरे करने से आती है — हलाल रोज़ी की दुआ के साथ।',
      ur: 'کاروبار میں برکت سچائی، درست ناپ تول اور وعدہ وفائی سے ہوتی ہے — حلال رزق کی دعا کے ساتھ۔',
      ar: 'البركة في البيع تقوم على الصدق والأمانة والوفاء بالعقود مع سؤال الله الرزق الحلال.',
    },
    duaIds: ['dua_beneficial_knowledge_provision', 'dua_prophet_musa_sadr', 'dua_rabbana_atina'],
  },
  {
    id: 'protection_hardship',
    title: {
      en: 'Protection & Hardship',
      bn: 'সুরক্ষা ও বিপদ-মসিবত',
      hi: 'हिफ़ाज़त और मुश्किलें',
      ur: 'حفاظت اور مشکلات',
      ar: 'الحفظ والشدائد',
    },
    description: {
      en: 'Narrated adhkar and prophetic prayers during distress, illness, fear, or loss.',
      bn: 'দুশ্চিন্তা, অসুস্থতা, ভয় বা ক্ষতির সময় পঠিত প্রামাণিক যিকির ও দুআ।',
      hi: 'बेचैनी, बीमारी, डर या नुक़सान के वक़्त पढ़ी जाने वाली प्रामाणिक दुआएँ।',
      ur: 'پریشانی، بیماری، خوف یا نقصان کے وقت پڑھے جانے والے مستند اذکار و دعائیں۔',
      ar: 'أذكار وأدعية مأثورة عند الكرب والمرض والخوف والمصيبة.',
    },
    guidanceNote: {
      en: 'These are acts of seeking Allah’s refuge and patience alongside sensible practical precautions and medical or legal help when needed.',
      bn: 'এগুলো আল্লাহর আশ্রয় ও ধৈর্য চাওয়ার আমল; পাশাপাশি প্রয়োজনে বাস্তব সতর্কতা ও চিকিৎসা বা পরামর্শ নেওয়া আবশ্যক।',
      hi: 'ये अल्लाह की पनाह व सब्र मांगने के अमल हैं; साथ में व्यावहारिक सावधानी व ज़रूरत पड़ने पर इलाज लें।',
      ur: 'یہ اللہ کی پناہ اور صبر مانگنے کے اعمال ہیں؛ ساتھ میں عملی احتیاط اور بوقتِ ضرورت علاج اختیار کریں۔',
      ar: 'هي من باب اللجوء إلى الله وطلب الصبر مع الأخذ بالأسباب العملية والوقائية والعلاجية.',
    },
    duaIds: [
      'dua_morning_bismillah_la_yadurru',
      'dua_anxiety_distress_yunus',
      'dua_calamity_inna_lillahi',
      'dua_loss_or_setback_qadar',
      'dua_nightmare_refuge',
    ],
  },
  {
    id: 'dignity_steadfastness',
    title: {
      en: 'Dignity, Honor & Steadfastness',
      bn: 'মর্যাদা, সম্মান ও অবিচলতা',
      hi: 'इज़्ज़त, वक़ार और साबितक़दमी',
      ur: 'عزت، وقار اور استقامت',
      ar: 'العزة والثبات وحسن الخلق',
    },
    description: {
      en: 'Supplications for steadfast hearts, self-restraint in anger, and consistency in worship.',
      bn: 'অন্তরের স্থিরতা, রাগ নিয়ন্ত্রণ ও ইবাদতে অবিচল থাকার প্রামাণিক দুআ।',
      hi: 'दिल की साबितक़दमी, ग़ुस्से पर क़ाबू और इबादत में निरंतरता की दुआएँ।',
      ur: 'دل کی استقامت، غصے پر قابو اور عبادت میں پابندی کی دعائیں۔',
      ar: 'أدعية للثبات على الحق وضبط الغضب والعون على الطاعة.',
    },
    guidanceNote: {
      en: 'True honor in Islam comes from faith, humility, fairness, and upright character — not guaranteed worldly rank.',
      bn: 'ইসলামে প্রকৃত সম্মান আসে ঈমান, বিনয়, ন্যায়পরায়ণতা ও সুন্দর চরিত্রের মাধ্যমে — নিশ্চিত পার্থিব পদমর্যাদার কোনো দাবি নয়।',
      hi: 'इस्लाम में सच्ची इज़्ज़त ईमान, विनय, इंसाफ़ और अच्छे अख़लाक़ से है — किसी निश्चित दुनियावी दर्जे की गारंटी नहीं।',
      ur: 'اسلام میں حقیقی عزت ایمان، عاجزی، انصاف اور اچھے اخلاق سے ہے — دنیاوی منصب کی کوئی ضمانت نہیں۔',
      ar: 'الكرامة الحقيقية في الإسلام بالإيمان والتواضع والعدل وحسن الخلق لا بضمان جاه دنيوي.',
    },
    duaIds: [
      'dua_rabbana_la_tuzigh',
      'dua_anger_seeking_refuge',
      'dua_post_salah_ainni_ala_dhikrika',
    ],
  },
  {
    id: 'seeking_forgiveness',
    title: {
      en: 'Seeking Forgiveness (Istighfar)',
      bn: 'ক্ষমা প্রার্থনা (ইস্তিগফার)',
      hi: 'माफ़ी मांगना (इस्तिग़फ़ार)',
      ur: 'مغفرت طلبی (استغفار)',
      ar: 'الاستغفار والتوبة',
    },
    description: {
      en: 'Authentic formulas of repentance, Sayyid al-Istighfar, and post-prayer forgiveness.',
      bn: 'সাইয়্যিদুল ইস্তিগফার, সংক্ষিপ্ত তওবা ও নামাজ শেষের ক্ষমা প্রার্থনার প্রামাণিক দুআ।',
      hi: 'सय्यिदुल इस्तिग़फ़ार, तौबा और नमाज़ के बाद माफ़ी मांगने की प्रामाणिक दुआएँ।',
      ur: 'سید الاستغفار، توبہ اور نماز کے بعد مغفرت کی مستند دعائیں۔',
      ar: 'سيد الاستغفار وأذكار التوبة والاستغفار دبر الصلاة والمجلس.',
    },
    guidanceNote: {
      en: 'Sincere repentance means feeling regret, stopping the wrong, resolving not to return, and restoring rights owed to people.',
      bn: 'খালেস তওবার অর্থ হলো অনুতাপ করা, পাপ ছেড়ে দেওয়া, ফিরে না আসার সংকল্প করা এবং মানুষের হক থাকলে তা আদায় করা।',
      hi: 'सच्ची तौबा का मतलब है पछतावा करना, गुनाह छोड़ना, दोबारा न करने का इरादा और लोगों के हक़ लौटाना।',
      ur: 'سچی توبہ کا مطلب ندامت، گناہ ترک کرنا، آئندہ نہ کرنے کا عزم اور بندوں کے حقوق ادا کرنا ہے۔',
      ar: 'التوبة الصادقة تقتضي الندم والإقلاع والعزم على عدم العودة وردّ حقوق العباد.',
    },
    duaIds: [
      'dua_sayyidul_istighfar',
      'dua_repentance_short',
      'dua_post_salah_istighfar_salam',
      'dua_laylatul_qadr',
      'dua_kaffaratul_majlis',
    ],
  },
  {
    id: 'gratitude',
    title: {
      en: 'Gratitude (Shukr)',
      bn: 'কৃতজ্ঞতা ও শোকর',
      hi: 'शुक्र और कृतज्ञता',
      ur: 'شکر اور قدردانی',
      ar: 'الشكر والحمد',
    },
    description: {
      en: 'Everyday praises of gratitude upon waking, after meals, and in daily remembrance.',
      bn: 'ঘুম থেকে ওঠার পর, খাবার শেষে ও দৈনন্দিন যিকিরে আল্লাহর শোকর আদায়ের দুআ।',
      hi: 'जागने पर, खाने के बाद और दैनिक ज़िक्र में अल्लाह का शुक्र अदा करने की दुआएँ।',
      ur: 'بیداری، کھانے کے بعد اور روزمرہ ذکر میں شکر ادا کرنے کی دعائیں۔',
      ar: 'أذكار الحمد والشكر عند الاستيقاظ وبعد الطعام وفي الذكر اليومي.',
    },
    guidanceNote: {
      en: 'Gratitude is lived through the heart, humble speech, and using blessings responsibly to help others.',
      bn: 'শোকর আদায় হয় অন্তরে, ভাষায় বিনয়ের সাথে এবং আল্লাহর নেয়ামত সৎকাজে ও অন্যের উপকারে ব্যবহার করে।',
      hi: 'शुक्र दिल में, ज़बान से विनम्रता के साथ और नेमतों को नेक कामों में लगाकर अदा होता है।',
      ur: 'شکر دل کے احساس، زبان کی عاجزی اور نعمتوں کے نیک استعمال سے ادا ہوتا ہے۔',
      ar: 'الشكر يكون بالقلب واللسان وصرف النعم في طاعة الله ونفع الناس.',
    },
    duaIds: [
      'dua_gratitude_subhanallah_azeem',
      'dua_waking_alhamdulillah_ahyanan',
      'dua_after_eating',
      'dua_tasbih_fatima_alhamdulillah',
    ],
  },
  {
    id: 'family',
    title: {
      en: 'Family, Parents & Children',
      bn: 'পরিবার, পিতামাতা ও সন্তান',
      hi: 'परिवार, माता-पिता व औलाद',
      ur: 'خاندان، والدین اور اولاد',
      ar: 'الأسرة والوالدان والذرية',
    },
    description: {
      en: 'Quranic supplications for mercy on parents, righteous spouses, children, and prayer steadfastness.',
      bn: 'পিতামাতার ওপর রহমত, নেক জীবনসঙ্গী ও সন্তান এবং নামাজে অবিচলতার কুরআনী দুআসমূহ।',
      hi: 'माता-पिता पर रहमत, नेक जीवनसाथी व औलाद और नमाज़ पर क़ायम रहने की क़ुरआनी दुआएँ।',
      ur: 'والدین پر رحمت، نیک شریکِ حیات و اولاد اور نماز کی پابندی کی قرآنی دعائیں۔',
      ar: 'أدعية قرآنية للرحمة بالوالدين وصلاح الزوج والذرية وإقامة الصلاة.',
    },
    guidanceNote: {
      en: 'Pair these Quranic prayers with kindness, patience, respect, and fulfilling family duties daily.',
      bn: 'এই কুরআনী দুআগুলোর সাথে দৈনন্দিন জীবনে সদাচরণ, ধৈর্য, সম্মান ও পারিবারিক দায়িত্ব পালন করুন।',
      hi: 'इन क़ुरआनी दुआओं के साथ रोज़ाना अच्छा व्यवहार, सब्र, सम्मान और पारिवारिक ज़िम्मेदारी निभाएँ।',
      ur: 'ان قرآنی دعاؤں کے ساتھ روزمرہ زندگی میں حسنِ سلوک، صبر، احترام اور ذمہ داریاں ادا کریں۔',
      ar: 'اجمع بين هذه الأدعية القرآنية والبر والصبر والاحترام وأداء الواجبات الأسرية.',
    },
    duaIds: [
      'dua_for_parents_quran',
      'dua_family_spouse_children',
      'dua_family_prayer_steadfastness',
    ],
  },
  {
    id: 'daily_dhikr',
    title: {
      en: 'Daily Dhikr & Post-Salah',
      bn: 'দৈনন্দিন যিকির ও নামাজের পর',
      hi: 'दैनिक ज़िक्र और नमाज़ के बाद',
      ur: 'روزمرہ ذکر اور بعدِ نماز',
      ar: 'الأذكار اليومية ودبر الصلاة',
    },
    description: {
      en: 'Verified Tasbih of Fatimah (33/33/34), Ayatul Kursi after Salah, and daily SubhanAllah remembrance.',
      bn: 'প্রামাণিক তাসবীহে ফাতেমা (৩৩/৩৩/৩৪), নামাজের পর আয়াতুল কুরসী ও সকালের যিকির।',
      hi: 'प्रमाणित तस्बीह-ए-फ़ातिमा (33/33/34), नमाज़ के बाद आयतुल कुर्सी और दैनिक ज़िक्र।',
      ur: 'مستند تسبیحِ فاطمہ (33/33/34)، نماز کے بعد آیۃ الکرسی اور روزمرہ ذکر۔',
      ar: 'تسبيح فاطمة الموثق (33/33/34) وآية الكرسي دبر الصلاة وذكر الصباح.',
    },
    guidanceNote: {
      en: 'Only counts explicitly narrated in primary hadith sources are displayed inside the linked Dua records.',
      bn: 'কেবল প্রাথমিক হাদীস উৎসে স্পষ্টভাবে বর্ণিত সংখ্যাগুলোই সংশ্লিষ্ট দুআগুলোতে দেখানো হয়েছে।',
      hi: 'लिंक की गई दुआओं में केवल प्राथमिक हदीस स्रोतों में स्पष्ट वर्णित गिनती दिखाई जाती है।',
      ur: 'منسلک دعاؤں میں صرف وہی تعداد دکھائی جاتی ہے جو بنیادی حدیث کے ماخذ میں صراحتاً وارد ہے۔',
      ar: 'تُعرض فقط الأعداد الثابتة صراحةً في مصادر الحديث المعتمدة ضمن سجلات الأدعية.',
    },
    duaIds: [
      'dua_tasbih_fatima_subhanallah',
      'dua_tasbih_fatima_alhamdulillah',
      'dua_tasbih_fatima_allahuakbar',
      'dua_post_salah_ayatul_kursi',
      'dua_post_salah_concluding_597a',
      'dua_morning_subhanallah_bihamdihi_100',
    ],
    extraPracticeIds: ['amal:tawhid_100_daily'],
  },
];
