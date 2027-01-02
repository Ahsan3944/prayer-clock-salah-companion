import { DuaEntry, LessonEntry, SupportedLanguage } from '../types';
import { DUA_LIBRARY, getDuaById } from './dua-library';
import { LEARN_LESSONS } from './learn-lessons';
import { SURAHS_META, SurahMeta } from './surahs-meta';
import {
  PHASE2_STRUCTURED_LESSONS,
  StructuredEducationLesson,
  StructuredGradingKind,
} from './education-content-phase2';
import { RABBANA_QURAN_REFS } from './education-rabbana-duas';
import { hasAnyVerifiedAudioForDua } from './islamhouse-audio';

/**
 * Owner-approved exact 11 top-level Education category order.
 */
export type EducationTopCategoryId =
  | 'kalima'
  | 'purification_modesty'
  | 'worship'
  | 'adhan_iqamah'
  | 'salah_recitations'
  | 'munajat'
  | 'everyday_etiquette'
  | 'fasting_hijri'
  | 'qurbani'
  | 'rights_responsibilities'
  | 'janaza_burial';

export type EducationAudioStatus = 'verified_quran' | 'verified_recording' | 'unavailable';

export type EducationBadgeKind =
  | 'traditional_compilation'
  | 'quran'
  | 'hadith_prophetic'
  | 'narrated_practice'
  | 'etiquette'
  | 'permissible'
  | 'mawquf_athar'
  | 'weak_note'
  | 'madhhab_ruling';

export type EducationItemSourceRef =
  | { kind: 'lesson'; lessonId: string }
  | { kind: 'dua'; duaId: string }
  | { kind: 'adhan_iqamah'; tab: 'adhan' | 'iqamah' }
  | { kind: 'quran_ref'; surah: number; startAyah: number; endAyah: number }
  | { kind: 'structured_lesson'; structuredId: string }
  | { kind: 'pending' };

export interface EducationItemDef {
  id: string;
  categoryId: EducationTopCategoryId;
  subcategoryId: string;
  status: 'available' | 'pending';
  source: EducationItemSourceRef;
  /** Used for Quran refs, Adhan/Iqamah guides, and pending skeleton slots. */
  title?: Record<SupportedLanguage, string>;
  subtitle?: Record<SupportedLanguage, string>;
  classificationBadge?: EducationBadgeKind;
  audioStatus: EducationAudioStatus;
  searchKeywords?: string[];
  /** Distinguishes fixed required Salah recitation (Al-Fatihah) vs optional surahs. */
  recitationRole?: 'required' | 'sunnah_wajib' | 'optional';
  /** True for canonical short surahs (103–114) shown under the Short Surahs toggle. */
  isShortSurah?: boolean;
  /** Optional canonical cross-links to other Education item IDs (no duplicate source entries). */
  linkedEducationIds?: string[];
}

export interface EducationSubcategoryDef {
  id: string;
  categoryId: EducationTopCategoryId;
  /** Optional parent group header inside purification_modesty: purdah ABOVE purity. */
  parentGroup?: 'purdah' | 'purity';
  title: Record<SupportedLanguage, string>;
  description: Record<SupportedLanguage, string>;
}

export interface EducationTopCategoryDef {
  id: EducationTopCategoryId;
  title: Record<SupportedLanguage, string>;
  description: Record<SupportedLanguage, string>;
  disclaimerKey?: 'kalima' | 'hijri_stars';
  subcategories: EducationSubcategoryDef[];
}

const LESSON_MAP = new Map<string, LessonEntry>(LEARN_LESSONS.map((l) => [l.id, l]));

function lessonBadge(cls: LessonEntry['classification']): EducationBadgeKind {
  switch (cls) {
    case 'quranic_supplication':
      return 'quran';
    case 'prophetic_supplication':
      return 'hadith_prophetic';
    case 'narrated_practice':
      return 'narrated_practice';
    case 'islamic_etiquette':
      return 'etiquette';
    case 'permissible_expression':
      return 'permissible';
  }
}

function duaBadge(grade: DuaEntry['grade']): EducationBadgeKind {
  return grade === 'Quran' ? 'quran' : 'hadith_prophetic';
}

function structuredBadge(grading: StructuredGradingKind): EducationBadgeKind {
  switch (grading) {
    case 'quran':
      return 'quran';
    case 'sahih':
    case 'hasan':
      return 'hadith_prophetic';
    case 'mawquf_athar':
      return 'mawquf_athar';
    case 'weak_note':
      return 'weak_note';
    case 'traditional_compilation':
      return 'traditional_compilation';
    case 'madhhab_ruling':
      return 'madhhab_ruling';
    case 'etiquette':
      return 'etiquette';
  }
}

function fromLesson(
  categoryId: EducationTopCategoryId,
  subcategoryId: string,
  lessonId: string
): EducationItemDef {
  const lesson = LESSON_MAP.get(lessonId);
  return {
    id: `edu_lesson_${lessonId}`,
    categoryId,
    subcategoryId,
    status: 'available',
    source: { kind: 'lesson', lessonId },
    classificationBadge: lesson ? lessonBadge(lesson.classification) : undefined,
    audioStatus: 'unavailable',
  };
}

function fromDua(
  categoryId: EducationTopCategoryId,
  subcategoryId: string,
  duaId: string
): EducationItemDef {
  const dua = getDuaById(duaId);
  const badge: EducationBadgeKind | undefined = dua
    ? dua.verificationStatus === 'reviewed_with_note'
      ? 'weak_note'
      : duaBadge(dua.grade)
    : undefined;
  return {
    id: `edu_dua_${duaId}`,
    categoryId,
    subcategoryId,
    status: 'available',
    source: { kind: 'dua', duaId },
    classificationBadge: badge,
    audioStatus: hasAnyVerifiedAudioForDua(duaId) ? 'verified_recording' : 'unavailable',
  };
}

function fromStructured(
  categoryId: EducationTopCategoryId,
  subcategoryId: string,
  structuredId: string,
  overrideId?: string,
  linkedEducationIds?: string[]
): EducationItemDef {
  const entry = PHASE2_STRUCTURED_LESSONS[structuredId];
  const hasVerifiedAudio = Boolean(entry?.verifiedAudio && entry.verifiedAudio.length > 0);
  return {
    id: overrideId || `edu_p2_${structuredId}`,
    categoryId,
    subcategoryId,
    status: 'available',
    source: { kind: 'structured_lesson', structuredId },
    classificationBadge: entry ? structuredBadge(entry.grading) : undefined,
    audioStatus: hasVerifiedAudio ? 'verified_recording' : 'unavailable',
    recitationRole: entry?.recitationRole,
    searchKeywords: entry?.searchKeywords || [],
    linkedEducationIds,
  };
}

function fromQuran(
  id: string,
  categoryId: EducationTopCategoryId,
  subcategoryId: string,
  surah: number,
  startAyah: number,
  endAyah: number,
  title: Record<SupportedLanguage, string>,
  subtitle: Record<SupportedLanguage, string>,
  searchKeywords: string[],
  options?: { recitationRole?: 'required' | 'optional'; isShortSurah?: boolean }
): EducationItemDef {
  return {
    id,
    categoryId,
    subcategoryId,
    status: 'available',
    source: { kind: 'quran_ref', surah, startAyah, endAyah },
    title,
    subtitle,
    classificationBadge: 'quran',
    audioStatus: 'verified_quran',
    searchKeywords,
    recitationRole: options?.recitationRole,
    isShortSurah: options?.isShortSurah,
  };
}

function pendingSlot(
  id: string,
  categoryId: EducationTopCategoryId,
  subcategoryId: string,
  title: Record<SupportedLanguage, string>,
  subtitle: Record<SupportedLanguage, string>,
  options?: { badge?: EducationBadgeKind; keywords?: string[] }
): EducationItemDef {
  return {
    id,
    categoryId,
    subcategoryId,
    status: 'pending',
    source: { kind: 'pending' },
    title,
    subtitle,
    classificationBadge: options?.badge,
    audioStatus: 'unavailable',
    searchKeywords: options?.keywords || [],
  };
}

// Preserve existing Phase 1 Surah IDs seamlessly while generating all 114 canonical surahs from SURAHS_META
const LEGACY_SURAH_ID_MAP: Record<number, string> = {
  1: 'edu_quran_fatihah',
  103: 'edu_quran_asr',
  108: 'edu_quran_kawthar',
  109: 'edu_quran_kafirun',
  110: 'edu_quran_nasr',
  112: 'edu_quran_ikhlas',
  113: 'edu_quran_falaq',
  114: 'edu_quran_nas',
};

function buildAll114SurahItems(): EducationItemDef[] {
  return SURAHS_META.map((s: SurahMeta) => {
    const isFatihah = s.number === 1;
    const isShort = s.number >= 103 && s.number <= 114;
    const revLabel = {
      en: s.revelation,
      bn: s.revelation === 'Meccan' ? 'মক্কী' : 'মাদানী',
      hi: s.revelation === 'Meccan' ? 'मक्की' : 'मदनी',
      ur: s.revelation === 'Meccan' ? 'مکی' : 'مدنی',
      ar: s.revelation === 'Meccan' ? 'مكية' : 'مدنية',
    };
    return fromQuran(
      LEGACY_SURAH_ID_MAP[s.number] || `edu_quran_surah_${s.number}`,
      'salah_recitations',
      'all_114_surahs',
      s.number,
      1,
      s.ayahs,
      {
        en: `${s.number}. Surah ${s.nameEn}`,
        bn: `${s.number}. সূরা ${s.nameBn}`,
        hi: `${s.number}. सूरह ${s.nameEn}`,
        ur: `${s.number}. سورۃ ${s.nameAr}`,
        ar: `${s.number}. سورة ${s.nameAr}`,
      },
      {
        en: `${s.number}:1–${s.ayahs} · ${s.ayahs} verses · ${revLabel.en}`,
        bn: `${s.number}:১–${s.ayahs} · ${s.ayahs} আয়াত · ${revLabel.bn}`,
        hi: `${s.number}:1–${s.ayahs} · ${s.ayahs} आयतें · ${revLabel.hi}`,
        ur: `${s.number}:1–${s.ayahs} · ${s.ayahs} آیات · ${revLabel.ur}`,
        ar: `${s.number}:1–${s.ayahs} · ${s.ayahs} آيات · ${revLabel.ar}`,
      },
      [
        `surah ${s.number}`,
        s.nameEn,
        s.nameBn,
        s.nameAr,
        s.number === 111 ? 'lahab' : '',
        s.number === 111 ? 'al-masad' : '',
        isShort ? 'short surah' : '',
        isFatihah ? 'fatihah required' : '',
      ].filter(Boolean),
      {
        recitationRole: isFatihah ? 'required' : 'optional',
        isShortSurah: isShort,
      }
    );
  });
}

export const EDUCATION_CATEGORIES: EducationTopCategoryDef[] = [
  // 1. কালিমা শিক্ষা / Kalima Learning
  {
    id: 'kalima',
    title: {
      en: 'Kalima Learning',
      bn: 'কালিমা শিক্ষা',
      hi: 'कलिमा शिक्षा',
      ur: 'کلمہ تعلیم',
      ar: 'تعلّم الكلمات',
    },
    description: {
      en: 'Six traditionally taught Kalimas with transparent compilation status.',
      bn: 'প্রচলিত ছয় কালিমার সুস্পষ্ট সংকলন পরিচিতিসহ শিক্ষা।',
      hi: 'पारंपरिक छह कलिमों का प्रामाणिकता नोट सहित अध्ययन।',
      ur: 'معروف چھ کلموں کی تعلیمی حیثیت کی وضاحت کے ساتھ تعلیم۔',
      ar: 'الكلمات الست التعليمية مع توضيح حالة تجميعها وتوثيقها.',
    },
    disclaimerKey: 'kalima',
    subcategories: [
      {
        id: 'six_kalimas',
        categoryId: 'kalima',
        title: {
          en: 'Six Kalimas (Traditional Compilation)',
          bn: 'ছয় কালিমা (ঐতিহ্যগত সংকলন)',
          hi: 'छह कलिमे (पारंपरिक संकलन)',
          ur: 'چھ کلمے (روایتی مجموعہ)',
          ar: 'الكلمات الست (تجميع تقليدي)',
        },
        description: {
          en: 'All six traditionally taught Kalimas with Arabic text, localized pronunciation & meanings, compilation notes, and community human recordings.',
          bn: 'প্রচলিত ছয়টি কালিমার আরবি পাঠ, উচ্চারণ, অর্থ, সংকলন পরিচিতি এবং উন্মুক্ত লাইসেন্সের মানব রেকর্ডিং।',
          hi: 'छह पारंपरिक कलिमों का अरबी पाठ, उच्चारण, अर्थ, संकलन नोट और मानव रिकॉर्डिंग।',
          ur: 'چھ روایتی کلموں کا عربی متن، تلفظ، ترجمہ، وضاحت اور انسانی ریکارڈنگ۔',
          ar: 'الكلمات الست التقليدية مع النص العربي والمعاني وملاحظة التجميع والتسجيل البشري.',
        },
      },
    ],
  },

  // 2. পবিত্রতা ও পর্দা / Purity & Modesty (TWO ordered parent sections: ABOVE পর্দা, BELOW পবিত্রতা)
  {
    id: 'purification_modesty',
    title: {
      en: 'Purity & Modesty',
      bn: 'পবিত্রতা ও পর্দা',
      hi: 'पाकीज़गी और पर्दा',
      ur: 'طہارت اور پردہ',
      ar: 'الطهارة والحياء',
    },
    description: {
      en: 'Above: Purdah & Modesty (dress, gaze, privacy, guests & humility). Below: Purity (pak/napak, ghusl, wudu, tayammum & masah).',
      bn: 'উপরে পর্দা (পোশাক, দৃষ্টি, গোপনীয়তা, মেহমান ও বিনয়)। নিচে পবিত্রতা (পাক-নাপাক, গোসল, ওজু, তায়াম্মুম ও মাসেহ)।',
      hi: 'ऊपर पर्दा और शालीनता; नीचे पाकीज़गी, ग़ुस्ल, वुज़ू, तयम्मुम और मसह।',
      ur: 'اوپر پردہ و حیا اور نیچے طہارت، پاک و ناپاک، غسل، وضو، تیمم اور مسح۔',
      ar: 'أعلى: الحجاب والحياء. أدنى: الطهارة والغسل والوضوء والتيمم والمسح.',
    },
    subcategories: [
      {
        id: 'modesty_purdah',
        categoryId: 'purification_modesty',
        parentGroup: 'purdah',
        title: {
          en: 'Purdah, Modesty & Clothing',
          bn: 'পর্দা, শালীনতা ও পোশাক',
          hi: 'पर्दा, शालीनता और लिबास',
          ur: 'پردہ، حیا اور لباس',
          ar: 'الحجاب والحياء واللباس',
        },
        description: {
          en: 'Men & women’s awrah/dress, lowering the gaze, privacy, conduct with guests & humility/anti-ostentation adab.',
          bn: 'নারী-পুরুষের সতর ও পোশাক, দৃষ্টি, গোপনীয়তা, মেহমানদারি ও বিনয় (প্রদর্শনী বর্জনের আদব)।',
          hi: 'पुरुष व महिला सतर/लिबास, निगाह, निजता, मेहमान व विनम्रता।',
          ur: 'مرد و خواتین کا ستر، نگاہ، پرائیویسی، ضیافت اور تواضع۔',
          ar: 'لباس الرجل والمرأة وغض البصر والخصوصية والضيافة والتواضع.',
        },
      },
      {
        id: 'impurity_cleanliness',
        categoryId: 'purification_modesty',
        parentGroup: 'purity',
        title: {
          en: 'Pak / Napak, Removing Impurity & Clean Clothing',
          bn: 'পাক-নাপাক, নাপাকি দূর করা ও পরিচ্ছন্ন পোশাক',
          hi: 'पाक-नापाक, सफ़ाई और साफ़ लिबास',
          ur: 'پاک و ناپاک، نجاست کی صفائی اور پاک لباس',
          ar: 'الطهارة وإزالة النجاسة ونظافة الثياب',
        },
        description: {
          en: 'Legal purity principles, removing impurity & fitrah hygiene (bathroom duas linked under Daily Life).',
          bn: 'পাক-নাপাকের নিয়ম, পরিচ্ছন্নতা ও ফিতরাত (বাথরুমের দুআ দৈনন্দিন জীবনে সংযুক্ত)।',
          hi: 'पाक-नापाक नियम और फ़ितरत की सफ़ाई (वॉशरूम दुआ दैनिक जीवन में)।',
          ur: 'طہارت کے اصول اور فطرت کی صفائی (بیت الخلا کی دعائیں روزمرہ آداب میں)۔',
          ar: 'أحكام إزالة النجاسة والنظافة وسنن الفطرة.',
        },
      },
      {
        id: 'ghusl',
        categoryId: 'purification_modesty',
        parentGroup: 'purity',
        title: { en: 'Ghusl (Ritual Bath)', bn: 'গোসল', hi: 'ग़ुस्ल', ur: 'غسل', ar: 'الغسل' },
        description: {
          en: 'Types of Ghusl, when obligatory, obligatory (Fard) steps & purification etiquette.',
          bn: 'গোসলের প্রকারভেদ, কখন ফরজ, ফরজ গোসলের ধাপ ও পবিত্রতার আদব।',
          hi: 'ग़ुस्ल के प्रकार, फ़र्ज़ तरीका और आदाब।',
          ur: 'غسل کی اقسام، فرض طریقہ اور آداب۔',
          ar: 'أنواع الغسل والغسل الواجب وآدابه.',
        },
      },
      {
        id: 'wudu',
        categoryId: 'purification_modesty',
        parentGroup: 'purity',
        title: { en: 'Wudu (Ablution)', bn: 'ওজু', hi: 'वुज़ू', ur: 'وضو', ar: 'الوضوء' },
        description: {
          en: 'Steps, Fard/Sunnah, invalidators, Miswak, and dua after Wudu.',
          bn: 'ওজুর নিয়ম, ফরজ-সুন্নাত, ভঙ্গের কারণ, মিসওয়াক ও ওজুর পরের দুআ।',
          hi: 'वुज़ू के कदम, फ़र्ज़, टूटने के कारण और बाद की दुआ।',
          ur: 'وضو کے مراحل، فرائض، نواقض اور بعد کی دعا۔',
          ar: 'صفة الوضوء ونواقضه والسواك والذكر بعده.',
        },
      },
      {
        id: 'tayammum',
        categoryId: 'purification_modesty',
        parentGroup: 'purity',
        title: { en: 'Tayammum (Dry Purification)', bn: 'তায়াম্মুম', hi: 'तयम्मुम', ur: 'تیمم', ar: 'التيمم' },
        description: {
          en: 'Conditions, heart intention, and step-by-step method.',
          bn: 'তায়াম্মুমের শর্ত, নিয়ত ও নিয়ম।',
          hi: 'तयम्मुम की शर्तें, नीयत और तरीका।',
          ur: 'تیمم کی شرائط، نیت اور طریقہ۔',
          ar: 'شروط التيمم ونيته وصفته.',
        },
      },
      {
        id: 'masah',
        categoryId: 'purification_modesty',
        parentGroup: 'purity',
        title: { en: 'Masah (Wiping)', bn: 'মাসেহ', hi: 'मसह', ur: 'مسح', ar: 'المسح' },
        description: {
          en: 'Wiping over head and leather/valid footwear (residents & travellers).',
          bn: 'মাথা ও মোজা/খুফফাইনের ওপর মাসেহের নিয়ম ও সময়সীমা।',
          hi: 'सिर और मोज़ों पर मसह की शर्तें व समय।',
          ur: 'سر اور موزوں پر مسح کے احکام اور مدت۔',
          ar: 'المسح على الرأس والخفين ومدته.',
        },
      },
    ],
  },

  // 3. নামাজের নিয়মসমূহ / Salah Methods & Rules (separate from Salah Duas & Surahs!)
  {
    id: 'worship',
    title: {
      en: 'Salah Methods & Rules',
      bn: 'নামাজের নিয়মসমূহ',
      hi: 'नमाज़ के नियम और तरीके',
      ur: 'نماز کے طریقے اور احکام',
      ar: 'أحكام الصلاة وصفتها',
    },
    description: {
      en: 'Prerequisites, live prayer times, rakats, sequence, Adhan/Iqamah, mosque & special prayers.',
      bn: 'নামাজের শর্ত, লাইভ ওয়াক্ত, রাকাত, ধাপসমূহ, আযান-ইকামাত, মসজিদ ও বিশেষ নামাজসমূহ।',
      hi: 'शर्तें, लाइव समय, रकातें, क्रम, अज़ान-इक़ामत और विशेष नमाज़ें।',
      ur: 'شرائط، لائیو اوقات، رکعات، ترتیب، اذان و اقامت اور خصوصی نمازیں۔',
      ar: 'شروط الصلاة ومواقيتها الحية وعدد الركعات والأذان والإقامة والصلوات الخاصة.',
    },
    subcategories: [
      {
        id: 'salah_learning',
        categoryId: 'worship',
        title: {
          en: 'Salah Learning & Special Prayers',
          bn: 'নামাজ শিক্ষা ও বিশেষ নামাজ',
          hi: 'नमाज़ शिक्षा व विशेष नमाज़ें',
          ur: 'نماز کی تعلیم اور خصوصی نمازیں',
          ar: 'تعلّم الصلاة والصلوات الخاصة',
        },
        description: {
          en: 'Conditions, live prayer windows, rakat table, sequence, congregation, Jumuah, Eid, Qada, Janaza, Tarawih, Tahajjud & Qasr.',
          bn: 'শর্তাবলী, লাইভ ওয়াক্ত, রাকাত ছক, ধাপ, জামাত, জুমা, ঈদ, কাজা, জানাজা, তারাবীহ, তাহাজ্জুদ ও কসর।',
          hi: 'शर्तें, लाइव समय, रकात तालिका, क्रम, जमाअत, जुमा, ईद, क़ज़ा, जनाज़ा व क़स्र।',
          ur: 'شرائط، لائیو اوقات، رکعات، جماعت، جمعہ، عیدین، قضاء، جنازہ اور قصر۔',
          ar: 'الشروط والمواقيت والركعات والجماعة والجمعة والعيدين والقضاء والجنازة والقصر.',
        },
      },
      {
        id: 'adhan_mosque_post_salah',
        categoryId: 'worship',
        title: {
          en: 'Mosque Etiquette & Post-Salah Dhikr',
          bn: 'মসজিদের আদব ও নামাজ পরবর্তী যিকির',
          hi: 'मस्जिद के आदाब व बाद के अज़कार',
          ur: 'مسجد کے آداب اور بعدِ نماز اذکار',
          ar: 'آداب المسجد وأذكار بعد الصلاة',
        },
        description: {
          en: 'Mosque entry/exit etiquette and canonical post-prayer adhkar (Adhan & Iqamah have their own dedicated category below).',
          bn: 'মসজিদে প্রবেশ-বাহিরের আদব ও নামাজ পরবর্তী প্রামাণিক যিকির (আযান ও ইকামাত নিচের আলাদা বিভাগে)।',
          hi: 'मस्जिद के आदाब और नमाज़ के बाद के अज़कार (अज़ान व इक़ामत अलग अनुभाग में)।',
          ur: 'مسجد کے آداب اور نماز کے بعد کے اذکار (اذان و اقامت الگ زمرے میں)۔',
          ar: 'آداب المسجد وأذكار دبر الصلاة (والأذان والإقامة في قسمهما المستقل أدناه).',
        },
      },
    ],
  },

  // 4. আযান ও ইকামাত শিক্ষা / Adhan & Iqamah Learning (NEW dedicated top-level category)
  {
    id: 'adhan_iqamah',
    title: {
      en: 'Adhan & Iqamah Learning',
      bn: 'আযান ও ইকামাত শিক্ষা',
      hi: 'अज़ान और इक़ामत शिक्षा',
      ur: 'اذان اور اقامت کی تعلیم',
      ar: 'تعلّم الأذان والإقامة',
    },
    description: {
      en: 'Delivery preparation, pauses/elongation, Fajr & school variants, phrase-by-phrase reply, post-Adhan dua & real audio.',
      bn: 'আযান দেওয়ার প্রস্তুতি, বিরতি ও মাদ্দ, ফজর ও মাযহাবগত পার্থক্য, প্রতিটি বাক্যের জবাব, আযানের পরের দুআ ও যাচাইকৃত অডিও।',
      hi: 'अज़ान की तैयारी, ठहराव व मद्द, फ़ज्र व मज़हबी अंतर, हर वाक्य का जवाब और अज़ान के बाद की दुआ।',
      ur: 'اذان کی تیاری، وقف و مد، فجر و فقہی فرق، جملہ وار جواب اور بعد کی دعا مع مستند آڈیو۔',
      ar: 'آداب أداء الأذان ومواضع الوقف والمد وأذان الفجر وإجابة المؤذن والدعاء بعده مع التسجيلات.',
    },
    subcategories: [
      {
        id: 'adhan_iqamah_learning',
        categoryId: 'adhan_iqamah',
        title: {
          en: 'Adhan, Iqamah, Response & Post-Adhan Dua',
          bn: 'আযান, ইকামাত, জবাব ও আযানের পরের দুআ',
          hi: 'अज़ान, इक़ामत, जवाब और बाद की दुआ',
          ur: 'اذان، اقامت، جواب اور بعد کی دعا',
          ar: 'الأذان والإقامة والإجابة والدعاء بعدهما',
        },
        description: {
          en: 'Real recordings, honest note that no fixed pre-Adhan prayer is established, and canonical post-Adhan supplication.',
          bn: 'প্রকৃত মানব রেকর্ডিং, আযানের আগে নির্ধারিত দুআ না থাকার স্বচ্ছ নোট ও প্রমাণিত আযান পরবর্তী দুআ।',
          hi: 'वास्तविक रिकॉर्डिंग, अज़ान से पहले तयशुदा दुआ न होने का नोट और बाद की प्रमाणित दुआ।',
          ur: 'حقیقی انسانی ریکارڈنگ، قبلِ اذان متعین دعا نہ ہونے کی وضاحت اور مسنون دعا۔',
          ar: 'تسجيلات بشرية وبيان عدم ثبوت دعاء خاص قبل الأذان مع الدعاء الصحيح بعده.',
        },
      },
    ],
  },

  // 5. নামাজের দোয়া ও সূরা / Salah Duas & Surahs (Separate category!)
  {
    id: 'salah_recitations',
    title: {
      en: 'Salah Duas & Surahs',
      bn: 'নামাজের দোয়া ও সূরা',
      hi: 'नमाज़ की दुआएँ व सूरतें',
      ur: 'نماز کی دعائیں اور سورتیں',
      ar: 'أدعية الصلاة والسور',
    },
    description: {
      en: 'Ordered Salah-sequence recitations (Sana to Qunut) plus all 114 canonical Quran Surahs.',
      bn: 'ধারাবাহিক নামাজের দুআ (সানা থেকে কুনূত) এবং কুরআনের সম্পূর্ণ ১১৪টি সূরা।',
      hi: 'क्रमबद्ध नमाज़ की दुआएँ (सना से क़ुनूत) और क़ुरआन की सभी 114 सूरतें।',
      ur: 'ترتیب وار نماز کی دعائیں (ثنا سے قنوت) اور قرآن کی تمام 114 سورتیں۔',
      ar: 'أذكار الصلاة المرتبة (من الاستفتاح إلى القنوت) وجميع سور القرآن الـ114.',
    },
    subcategories: [
      {
        id: 'salah_sequence_recitations',
        categoryId: 'salah_recitations',
        title: {
          en: 'Ordered Salah Recitations (Sana → Qunut)',
          bn: 'ধারাবাহিক নামাজের দুআ (সানা → কুনূত)',
          hi: 'क्रमबद्ध नमाज़ दुआएँ (सना → क़ुनूत)',
          ur: 'ترتیب وار نماز کے اذکار (ثنا → قنوت)',
          ar: 'أذكار الصلاة بالترتيب (الاستفتاح ← القنوت)',
        },
        description: {
          en: 'Verified Arabic, transliteration, meaning, and primary citations for every prayer posture.',
          bn: 'প্রতিটি অবস্থানের যাচাইকৃত আরবি, উচ্চারণ, অর্থ ও প্রাথমিক হাদীস রেফারেন্স।',
          hi: 'हर पद की सत्यापित अरबी, उच्चारण, अर्थ और प्राथमिक संदर्भ।',
          ur: 'ہر رکن کے تصدیق شدہ عربی الفاظ، ترجمہ اور حوالہ جات۔',
          ar: 'النصوص العربية الموثقة ومعانيها ومراجعها لكل ركن من أركان الصلاة.',
        },
      },
      {
        id: 'key_prayer_verses',
        categoryId: 'salah_recitations',
        title: {
          en: 'Selected Verses (Ayatul Kursi & Last of Al-Baqarah)',
          bn: 'নির্বাচিত আয়াত (আয়াতুল কুরসী ও বাকারার শেষ ২ আয়াত)',
          hi: 'चुनिंदा आयतें (आयतुल कुर्सी व बक़रह की आख़िरी 2 आयतें)',
          ur: 'منتخب آیات (آیۃ الکرسی اور خواتیمِ بقرہ)',
          ar: 'آيات مختارة (آية الكرسي وخواتيم البقرة)',
        },
        description: {
          en: 'Verified QuranEnc text & MP3Quran v4 recitation synced verse by verse.',
          bn: 'যাচাইকৃত QuranEnc পাঠ ও MP3Quran v4 তিলাওয়াত।',
          hi: 'सत्यापित QuranEnc पाठ व MP3Quran v4 तिलावत।',
          ur: 'تصدیق شدہ QuranEnc متن اور MP3Quran v4 تلاوت۔',
          ar: 'نص QuranEnc الموثق وتلاوة MP3Quran v4.',
        },
      },
      {
        id: 'rabbana_duas',
        categoryId: 'salah_recitations',
        title: {
          en: 'Quranic Rabbana Duas (Verified Audio)',
          bn: 'কুরআনের রাব্বানা দুআসমূহ (যাচাইকৃত অডিও)',
          hi: 'क़ुरआन की रब्बना दुआएँ (सत्यापित ऑडियो)',
          ur: 'قرآن کی ربنا دعائیں (تصدیق شدہ آڈیو)',
          ar: 'أدعية «ربنا» القرآنية (تلاوة موثقة)',
        },
        description: {
          en: 'Canonical Quran verses loaded via QuranEnc with MP3Quran v4 verse-synced audio.',
          bn: 'QuranEnc পাঠ ও MP3Quran v4 আয়াত-সিঙ্ক তিলাওয়াতসহ কুরআনের রাব্বানা দুআ।',
          hi: 'QuranEnc व MP3Quran v4 ऑडियो सहित प्रामाणिक रब्बना दुआएँ।',
          ur: 'تصدیق شدہ قرآنِ کریم کی ربنا دعائیں اور آڈیو تلاوت۔',
          ar: 'آيات ربنا القرآنية مع نص QuranEnc وتلاوة MP3Quran v4.',
        },
      },
      {
        id: 'all_114_surahs',
        categoryId: 'salah_recitations',
        title: {
          en: 'All 114 Quran Surahs (1–114)',
          bn: 'কুরআনের সকল ১১৪টি সূরা (১–১১৪)',
          hi: 'क़ुरआन की सभी 114 सूरतें (1–114)',
          ur: 'قرآن کی تمام 114 سورتیں (1–114)',
          ar: 'جميع سور القرآن الكريم (1–114)',
        },
        description: {
          en: 'Canonical order from Al-Fatihah (required) to An-Nas, with a Short Surahs filter (103–114).',
          bn: 'সূরা আল-ফাতিহা (আবশ্যক) থেকে আন-নাস পর্যন্ত, ছোট সূরা (১০৩–১১৪) ফিল্টারসহ।',
          hi: 'सूरह अल-फ़ातिहा (ज़रूरी) से अन-नास तक, छोटी सूरतों (103–114) के फ़िल्टर सहित।',
          ur: 'سورۃ الفاتحہ (لازم) سے الناس تک، مختصر سورتوں (103–114) کے فلٹر سمیت۔',
          ar: 'بالترتيب المصحفي من الفاتحة (ركن) إلى الناس مع خيار قصار السور (103–114).',
        },
      },
    ],
  },

  // 5. মোনাজাত / Munajat
  {
    id: 'munajat',
    title: {
      en: 'Munajat',
      bn: 'মোনাজাত',
      hi: 'मुनाजात',
      ur: 'مناجات',
      ar: 'المناجاة',
    },
    description: {
      en: 'Solo prayer, congregational variants, women making dua, family needs, Rabbana duas & post-prayer dhikr.',
      bn: 'একাকী মোনাজাত, জামাত শেষে মাযহাবগত মতপার্থক্য, নারীদের দুআ, রাব্বানা দুআ ও নামাজ পরবর্তী যিকির।',
      hi: 'अकेले दुआ, जमाअत के बाद मज़हब अनुसार, महिलाओं की दुआ और रब्बना दुआएँ।',
      ur: 'انفرادی دعا، باجماعت نماز کے بعد فقہی اختلاف، خواتین کی دعا اور ربنا دعائیں۔',
      ar: 'المناجاة الفردية والجمعية (اختلاف المذاهب) ودعاء المرأة وأدعية ربنا.',
    },
    subcategories: [
      {
        id: 'munajat_guide',
        categoryId: 'munajat',
        title: {
          en: 'Solo, Congregational, Women & Personal Needs',
          bn: 'একাকী, জামাত শেষে, নারীদের দুআ ও ব্যক্তিগত প্রয়োজন',
          hi: 'व्यक्तिगत, जमाअत के बाद, महिलाओं व पारिवारिक दुआ',
          ur: 'انفرادی، اجتماعی، خواتین اور ذاتی حاجات کی دعائیں',
          ar: 'الفردية والجماعية ودعاء المرأة والحاجات الشخصية',
        },
        description: {
          en: 'Etiquette, madhhab nuances, Rabbana cross-links & verified post-salah adhkar.',
          bn: 'দুআর আদব, মাযহাবগত মতপার্থক্য, রাব্বানা দুআ ও নামাজ পরবর্তী যিকির লিংক।',
          hi: 'आदाब, मज़हबी अंतर, रब्बना व बाद के अज़कार लिंक।',
          ur: 'آداب، فقہی وضاحت، ربنا اور بعدِ نماز اذکار کے روابط۔',
          ar: 'آداب الدعاء وبيان المذاهب والروابط إلى أدعية ربنا وأذكار بعد الصلاة.',
        },
      },
    ],
  },

  // 6. দৈনন্দিন জীবন ও আদব-কায়দা / Daily Life & Etiquette
  {
    id: 'everyday_etiquette',
    title: {
      en: 'Daily Life & Etiquette',
      bn: 'দৈনন্দিন জীবন ও আদব-কায়দা',
      hi: 'दैनिक जीवन और आदाब',
      ur: 'روزمرہ زندگی اور آداب',
      ar: 'الحياة اليومية والآداب',
    },
    description: {
      en: 'Sleep & waking, meals & drink, home & mirror, bathroom, clothing, daily dhikr, greetings, travel & conduct.',
      bn: 'ঘুম ও জাগরণ, খাবার ও পানীয়, ঘর ও আয়না, বাথরুম, পোশাক, দৈনন্দিন যিকির, সালাম, সফর ও আদব।',
      hi: 'नींद और जागना, भोजन व पेय, घर व आईना, वॉशरूम, पोशाक, दैनिक अज़कार, सलाम, सफ़र व आदाब।',
      ur: 'نیند اور بیداری، کھانا پینا، گھر اور آئینہ، بیت الخلا، لباس، روزمرہ اذکار، سلام، سفر اور آداب۔',
      ar: 'النوم والاستيقاظ والطعام والشراب والمنزل والخلاء واللباس والأذكار اليومية والتحيات والسفر.',
    },
    subcategories: [
      {
        id: 'sleep_waking',
        categoryId: 'everyday_etiquette',
        title: { en: 'Sleep & Waking', bn: 'ঘুম ও জাগরণ', hi: 'नींद और जागना', ur: 'نیند اور بیداری', ar: 'النوم والاستيقاظ' },
        description: {
          en: 'Before-sleep dua first, upon-waking dua second, bedtime Quran, and restlessness.',
          bn: 'ঘুমের আগে দুআ প্রথমে, জাগরণের পর দুআ দ্বিতীয়, ঘুমের আগে কুরআন ও দুঃস্বপ্নের পানাহ।',
          hi: 'सोने से पहले की दुआ पहले, जागने की दुआ दूसरी, सोने से पहले क़ुरआन और घबराहट।',
          ur: 'سونے سے پہلے کی دعا اول، جاگنے کی دعا دوم، سونے سے پہلے قرآن اور گھبراہٹ۔',
          ar: 'دعاء قبل النوم أولاً، ثم دعاء الاستيقاظ ثانياً، وقراءة القرآن والقلق في النوم.',
        },
      },
      {
        id: 'meals_drink',
        categoryId: 'everyday_etiquette',
        title: {
          en: 'Meals, Milk & Drinks',
          bn: 'খাবার, দুধ ও পানীয়',
          hi: 'भोजन, दूध और पेय',
          ur: 'کھانا، دودھ اور مشروبات',
          ar: 'الطعام واللبن والمشروبات',
        },
        description: {
          en: 'Before/after meals first, then milk, first fruit of the season, water & Zamzam.',
          bn: 'খাওয়ার আগে ও পরের দুআ প্রথমে, এরপর দুধ, নতুন ফল, পানি ও জমজম।',
          hi: 'खाने से पहले/बाद पहले, फिर दूध, मौसम का पहला फल, पानी व ज़मज़म।',
          ur: 'کھانے سے پہلے اور بعد کی دعا اول، پھر دودھ، نیا پھل، پانی اور زمزم۔',
          ar: 'قبل الطعام وبعده أولاً، ثم اللبن وأول الثمر والماء وزمزم.',
        },
      },
      {
        id: 'home_mirror',
        categoryId: 'everyday_etiquette',
        title: {
          en: 'Home, Entry, Exit & Mirror',
          bn: 'ঘর, প্রবেশ-বাহির ও আয়না',
          hi: 'घर, आना-जाना और आईना',
          ur: 'گھر، آمد و رفت اور آئینہ',
          ar: 'المنزل والدخول والخروج والمرآة',
        },
        description: {
          en: 'Entering/leaving home plus honest authenticity note for mirror, car, boat & bridge.',
          bn: 'ঘরে প্রবেশ ও বের হওয়া এবং আয়না/যানবাহন/সেতু বিষয়ে সূত্র যাচাই নোট।',
          hi: 'घर में दाख़िल/निकलना और आईना/सवारी/पुल का प्रामाणिकता नोट।',
          ur: 'گھر کی آمد و رفت اور آئینہ/سواری/پل کا تحقیقی نوٹ۔',
          ar: 'أذكار المنزل وملاحظة توثيق المرآة والسفينة والجسر.',
        },
      },
      {
        id: 'bathroom_etiquette',
        categoryId: 'everyday_etiquette',
        title: {
          en: 'Bathroom Entry & Exit Etiquette',
          bn: 'বাথরুমে প্রবেশ ও বের হওয়ার দুআ',
          hi: 'वॉशरूम में आने-जाने की दुआएँ',
          ur: 'بیت الخلا میں داخلے اور نکلنے کی دعائیں',
          ar: 'أذكار دخول الخلاء والخروج منه',
        },
        description: {
          en: 'Canonical daily bathroom prayers (legal purity rulings remain under Purity & Modesty).',
          bn: 'বাথরুমের দৈনন্দিন দুআ (পাক-নাপাকের ফিকহী নিয়ম পবিত্রতা বিভাগে)।',
          hi: 'रोज़मर्रा की वॉशरूम दुआएँ (तहारत के नियम पाकीज़गी अनुभाग में)।',
          ur: 'بیت الخلا کی روزمرہ دعائیں (طہارت کے احکام طہارت سیکشن میں)۔',
          ar: 'أدعية الخلاء اليومية (وأحكام الطهارة الفقهية في قسم الطهارة).',
        },
      },
      {
        id: 'clothing',
        categoryId: 'everyday_etiquette',
        title: { en: 'Clothing & Dressing', bn: 'পোশাক ও পরিধান', hi: 'पोशाक और पहनावा', ur: 'لباس اور پوشاک', ar: 'اللباس' },
        description: {
          en: 'Everyday garments and new clothes supplications.',
          bn: 'সাধারণ ও নতুন পোশাক পরিধানের দুআ।',
          hi: 'आम और नए कपड़े पहनने की दुआएँ।',
          ur: 'عام اور نیا لباس پہننے کی دعائیں۔',
          ar: 'أذكار لبس الثوب العادي والثوب الجديد.',
        },
      },
      {
        id: 'daily_worship',
        categoryId: 'everyday_etiquette',
        title: {
          en: 'Morning/Evening Dhikr, Nature, Moon & Thunder',
          bn: 'সকাল-সন্ধ্যা যিকির, প্রকৃতি, চাঁদ ও বজ্র',
          hi: 'सुबह-शाम अज़कार, प्रकृति, चाँद और गर्जन',
          ur: 'صبح و شام کے اذکار، فطرت، چاند اور گرج',
          ar: 'أذكار الصباح والمساء والهلال والرعد والمطر',
        },
        description: {
          en: 'Morning/evening adhkar, repentance, rain, crescent moon, thunder (mawquf athar), Hajj & Quranic Duas.',
          bn: 'সকাল-সন্ধ্যা, তওবা, বৃষ্টি, নতুন চাঁদ, বজ্র (মাওকূফ আসার), হজ ও কুরআনের দুআ।',
          hi: 'सुबह-शाम, तौबा, बारिश, नया चाँद, गर्जन (मौक़ूफ़ असर) और क़ुरआनी दुआएँ।',
          ur: 'صبح و شام، توبہ، بارش، نیا چاند، گرج (موقوف اثر) اور قرآنی دعائیں۔',
          ar: 'أذكار الصباح والمساء والمطر والهلال والرعد (أثر موقوف) والأدعية القرآنية.',
        },
      },
      {
        id: 'greetings_replies',
        categoryId: 'everyday_etiquette',
        title: {
          en: 'Greetings, Replies & Gatherings',
          bn: 'সালাম, জবাব ও মজলিস',
          hi: 'सलाम, जवाब और मजलिस',
          ur: 'سلام، جواب اور مجلس',
          ar: 'التحيات والردود والمجلس',
        },
        description: {
          en: 'Salam, sneezing, thanks, Dua request replies, farewell & gathering closing.',
          bn: 'সালাম, হাঁচি, কৃতজ্ঞতা, দুআ চাওয়ার উত্তর, বিদায় ও মজলিসের কাফফারা।',
          hi: 'सलाम, छींक, शुक्रिया, दुआ अनुरोध का जवाब और मजलिस।',
          ur: 'سلام، چھینک، شکریہ، دعا کی درخواست اور کفارۂ مجلس۔',
          ar: 'السلام والعطاس والشكر وطلب الدعاء وكفارة المجلس.',
        },
      },
      {
        id: 'travel',
        categoryId: 'everyday_etiquette',
        title: { en: 'Travel & Movement', bn: 'সফর ও চলাচল', hi: 'सफ़र और आवाजाही', ur: 'سفر اور آمد و رفت', ar: 'السفر والتنقل' },
        description: {
          en: 'Departure, return, bidding farewell, ascending & descending.',
          bn: 'সফর ও ফেরার দুআ, বিদায় এবং ওঠা-নামার যিকির।',
          hi: 'सफ़र, वापसी, विदाई और चढ़ाई-उतराई का ज़िक्र।',
          ur: 'سفر، واپسی، رخصتی اور چڑھائی اترنے کا ذکر۔',
          ar: 'أذكار السفر والعودة والتوديع والصعود والنزول.',
        },
      },
      {
        id: 'family_relatives',
        categoryId: 'everyday_etiquette',
        title: {
          en: 'Family Duas',
          bn: 'পরিবার বিষয়ক দুআসমূহ',
          hi: 'परिवार की दुआएँ',
          ur: 'خاندانی دعائیں',
          ar: 'أدعية الأسرة',
        },
        description: {
          en: 'Quranic prayers for parents, spouse, children, and prayer steadfastness.',
          bn: 'পিতামাতা, জীবনসঙ্গী, সন্তান ও নামাজে অবিচলতার কুরআনী দুআ।',
          hi: 'माता-पिता, जीवनसाथी और औलाद के लिए क़ुरआनी दुआएँ।',
          ur: 'والدین، شریکِ حیات اور اولاد کے لیے قرآنی دعائیں۔',
          ar: 'أدعية قرآنية للوالدين والزوج والذرية وإقامة الصلاة.',
        },
      },
      {
        id: 'kindness_conduct',
        categoryId: 'everyday_etiquette',
        title: {
          en: 'Illness, Calamity, Patience & Conduct',
          bn: 'অসুস্থতা, বিপদ, ধৈর্য ও আচরণ',
          hi: 'बीमारी, मुसीबत, सब्र और अख़लाक़',
          ur: 'بیماری، مصیبت، صبر اور اخلاق',
          ar: 'المرض والمصيبة والصبر والأخلاق',
        },
        description: {
          en: 'Visiting the sick, death news, calamity, anxiety, pain, and controlling anger.',
          bn: 'অসুস্থকে দেখা, মৃত্যু সংবাদ, বিপদ, দুশ্চিন্তা, ব্যথা ও রাগ নিয়ন্ত্রণ।',
          hi: 'बीमार की अयादत, मुसीबत, चिंता, दर्द और ग़ुस्से पर क़ाबू।',
          ur: 'عیادت، تعزیت، پریشانی، درد اور غصے پر قابو۔',
          ar: 'عيادة المريض والتعزية والهمّ والألم وضبط الغضب.',
        },
      },
    ],
  },

  // 7. রোজা ও হিজরি মাস / Fasting & Hijri Months
  {
    id: 'fasting_hijri',
    title: {
      en: 'Fasting & Hijri Months',
      bn: 'রোজা ও হিজরি মাস',
      hi: 'रोज़ा और हिजरी महीने',
      ur: 'روزہ اور ہجری مہینے',
      ar: 'الصيام والأشهر الهجرية',
    },
    description: {
      en: 'Complete fasting guidance plus all 12 Hijri months in calendar order.',
      bn: 'রোজার পূর্ণাঙ্গ বিধান এবং ধারাবাহিক ১২টি হিজরি মাসের পরিচিতি।',
      hi: 'रोज़े के पूरे नियम और क्रम से सभी 12 हिजरी महीने।',
      ur: 'روزے کے جامع احکام اور تمام 12 ہجری مہینوں کی ترتیب۔',
      ar: 'أحكام الصيام الشاملة والأشهر الهجرية الاثنا عشر بالترتيب.',
    },
    disclaimerKey: 'hijri_stars',
    subcategories: [
      {
        id: 'fasting_and_months',
        categoryId: 'fasting_hijri',
        title: {
          en: 'Sawm, Ramadan & 12 Lunar Months',
          bn: 'সিয়াম, রমজান ও ১২টি চান্দ্র মাস',
          hi: 'सौम, रमज़ान और 12 हिजरी महीने',
          ur: 'صوم، رمضان اور 12 قمری مہینے',
          ar: 'الصيام ورمضان والأشهر الـ12',
        },
        description: {
          en: 'Rules of fasting, Iftar & Laylat al-Qadr duas, and Muharram → Dhul Hijjah table.',
          bn: 'রোজার বিধান, ইফতার ও কদরের দুআ এবং মুহাররম → জিলহজ তালিকা।',
          hi: 'रोज़े के नियम, इफ़्तार व क़द्र दुआएँ और 12 महीनों की तालिका।',
          ur: 'روزے کے احکام، افطار و قدر کی دعائیں اور 12 مہینوں کا جدول۔',
          ar: 'أحكام الصيام وأدعية الإفطار وليلة القدر وجدول الأشهر الهجرية.',
        },
      },
    ],
  },

  // 8. কোরবানি / Qurbani
  {
    id: 'qurbani',
    title: {
      en: 'Qurbani',
      bn: 'কোরবানি',
      hi: 'क़ुर्बानी',
      ur: 'قربانی',
      ar: 'الأضحية',
    },
    description: {
      en: 'Eligibility, timing, animal conditions, slaughter etiquette, and distribution.',
      bn: 'সামর্থ্য, সময়, পশুর শর্ত, জবাইয়ের নিয়ম ও গোশত বণ্টন।',
      hi: 'पात्रता, समय, जानवर की शर्तें, ज़बह और तक़सीम।',
      ur: 'اہلیت، وقت، جانور کی شرائط، ذبح اور تقسیم۔',
      ar: 'شروط الأضحية ووقتها وأحكام الذبح والتوزيع.',
    },
    subcategories: [
      {
        id: 'qurbani_rulings',
        categoryId: 'qurbani',
        title: {
          en: 'Qurbani (Udhiyah) Rules & Schools',
          bn: 'কোরবানির বিধান ও মাযহাবগত নোট',
          hi: 'क़ुर्बानी के नियम और मज़हबी अंतर',
          ur: 'قربانی کے احکام اور فقہی فرق',
          ar: 'أحكام الأضحية وآراء المذاهب',
        },
        description: {
          en: 'Comprehensive summary covering Hanafi Wajib vs majority Sunnah Mu’akkadah.',
          bn: 'হানাফি (ওয়াজিব) ও অন্যান্য মাযহাব (সুন্নাতে মুআক্কাদা) পার্থক্যসহ বিবরণ।',
          hi: 'हनफ़ी (वाजिब) व अन्य मज़हब (सुन्नत) सहित विवरण।',
          ur: 'حنفی (واجب) اور جمہور (سنتِ مؤکدہ) کے فرق کے ساتھ رہنمائی۔',
          ar: 'ملخص شامل لأحكام الأضحية بين المذاهب.',
        },
      },
    ],
  },

  // 9. হক ও অধিকার / Rights & Responsibilities
  {
    id: 'rights_responsibilities',
    title: {
      en: 'Rights & Responsibilities',
      bn: 'হক ও অধিকার',
      hi: 'हक़ और ज़िम्मेदारियाँ',
      ur: 'حقوق و فرائض',
      ar: 'الحقوق والواجبات',
    },
    description: {
      en: 'Parents, spouses, children, relatives, neighbors, mosque, Muslims & wider society.',
      bn: 'পিতামাতা, স্বামী-স্ত্রী, সন্তান, আত্মীয়, প্রতিবেশী, মসজিদ ও সমগ্র সমাজের হক।',
      hi: 'माता-पिता, जीवनसाथी, औलाद, रिश्तेदार, पड़ोसी, मस्जिद और समाज।',
      ur: 'والدین، میاں بیوی، اولاد، اقارب، پڑوسی، مسجد اور معاشرہ۔',
      ar: 'حقوق الوالدين والزوجين والأبناء والأقارب والجار والمسجد والمجتمع.',
    },
    subcategories: [
      {
        id: 'huquq_al_ibad',
        categoryId: 'rights_responsibilities',
        title: {
          en: 'Family, Neighbor & Community Duties',
          bn: 'পরিবার, প্রতিবেশী ও সামাজিক দায়িত্ব',
          hi: 'परिवार, पड़ोसी व सामाजिक ज़िम्मेदारियाँ',
          ur: 'خاندانی، ہمسایہ اور معاشرتی فرائض',
          ar: 'واجبات الأسرة والجار والمجتمع',
        },
        description: {
          en: 'Core Huquq al-‘Ibad overview plus canonical parents & neighbors lessons.',
          bn: 'হক্কুল ইবাদের সারসংক্ষেপ এবং পিতামাতা ও প্রতিবেশী বিষয়ক মূল পাঠ।',
          hi: 'हुक़ूक़ुल इबाद का सारांश और माता-पिता व पड़ोसी के मूल पाठ।',
          ur: 'حقوق العباد کا خلاصہ اور والدین و پڑوسیوں کے بنیادی اسباق۔',
          ar: 'ملخص حقوق العباد مع دروس بر الوالدين وحق الجار.',
        },
      },
    ],
  },

  // 11. জানাজা, দাফন ও কবর জিয়ারত / Janaza, Burial & Grave Visitation (NEW top-level category)
  {
    id: 'janaza_burial',
    title: {
      en: 'Janaza, Burial & Grave Visitation',
      bn: 'জানাজা, দাফন ও কবর জিয়ারত',
      hi: 'जनाज़ा, दफ़न और क़ब्र ज़ियारत',
      ur: 'جنازہ، تدفین اور زیارتِ قبور',
      ar: 'الجنازة والدفن وزيارة القبور',
    },
    description: {
      en: 'Condolence, ghusl & kafan (male/female/child), 4-takbir Janaza prayer, burial rules, grave visitation & honest notes.',
      bn: 'মৃত্যু সংবাদ ও শোক, গোসল ও কাফন, ৪ তাকবীরের জানাজা (প্রাপ্তবয়স্ক ও শিশু), দাফন, কবর জিয়ারত ও সালাম।',
      hi: 'تعज़ियत, ग़ुस्ल व कफ़न, 4 तकबीर की जनाज़ा नमाज़ (बड़ों/बच्चों), दफ़न व क़ब्र ज़ियारत।',
      ur: 'تعزیت، غسل و کفن، 4 تکبیروں کی نمازِ جنازہ، تدفین، زیارتِ قبور اور سلام۔',
      ar: 'التعزية والغسل والكفن وصلاة الجنازة والدفن وزيارة القبور والسلام عليها.',
    },
    subcategories: [
      {
        id: 'janaza_guide',
        categoryId: 'janaza_burial',
        title: {
          en: 'Death, Ghusl, Kafan, Prayer, Burial & Grave Salam',
          bn: 'মৃত্যু, গোসল, কাফন, জানাজা, দাফন ও কবর জিয়ারত',
          hi: 'मौत, ग़ुस्ल, कफ़न, जनाज़ा, दफ़न और ज़ियारत',
          ur: 'موت، غسل، کفن، جنازہ، تدفین اور زیارتِ قبور',
          ar: 'الموت والغسل والكفن والصلاة والدفن والزيارة',
        },
        description: {
          en: 'Step-by-step authentic rites with adult/child prayer variants, honest notes on unestablished customs & real IslamHouse chapter audio.',
          bn: 'প্রাপ্তবয়স্ক/শিশুর জানাজা, দাফন, অপ্রমাণিত প্রথার স্বচ্ছ নোট এবং যাচাইকৃত IslamHouse অধ্যায় অডিও।',
          hi: 'सहीह तरीके, बड़े/बच्चे की दुआ, ग़ैर-साबित रस्मों पर नोट और सत्यापित IslamHouse अध्याय ऑडियो।',
          ur: 'مستند طریقے، بالغ/بچے کی دعا، غیر ثابت رسوم کی وضاحت اور مستند IslamHouse باب آڈیو۔',
          ar: 'الخطوات المأثورة مع تنبيهات صريحة حول ما لا يثبت وتسجيلات فصول IslamHouse الموثقة.',
        },
      },
    ],
  },
];

export const EDUCATION_ITEMS: EducationItemDef[] = [
  // ===== 1. KALIMA LEARNING =====
  fromStructured('kalima', 'six_kalimas', 'kalima_overview', 'edu_kalima_overview'),
  fromStructured('kalima', 'six_kalimas', 'kalima_1_tayyibah', 'edu_kalima_1_tayyibah'),
  fromStructured('kalima', 'six_kalimas', 'kalima_2_shahadah', 'edu_kalima_2_shahadah'),
  fromStructured('kalima', 'six_kalimas', 'kalima_3_tamjid', 'edu_pending_kalima_3'),
  fromStructured('kalima', 'six_kalimas', 'kalima_4_tawhid', 'edu_pending_kalima_4'),
  fromStructured('kalima', 'six_kalimas', 'kalima_5_istighfar', 'edu_pending_kalima_5'),
  fromStructured('kalima', 'six_kalimas', 'kalima_6_radd_kufr', 'edu_pending_kalima_6'),

  // ===== 2. PURITY & MODESTY (ABOVE: PURDAH, BELOW: PURITY) =====
  // --- Purdah & Modesty ---
  fromStructured('purification_modesty', 'modesty_purdah', 'purdah_men_clothing'),
  fromStructured('purification_modesty', 'modesty_purdah', 'purdah_women_clothing'),
  fromStructured('purification_modesty', 'modesty_purdah', 'purdah_gaze_and_privacy'),
  fromStructured('purification_modesty', 'modesty_purdah', 'purdah_guests_conduct'),
  fromStructured('purification_modesty', 'modesty_purdah', 'purdah_humility_anti_ostentation'),
  fromStructured('purification_modesty', 'modesty_purdah', 'purity_modesty_clothing', 'edu_pending_modesty_principles'),

  // --- Purity ---
  fromStructured(
    'purification_modesty',
    'impurity_cleanliness',
    'purity_pak_napak',
    'edu_pending_impurity_rules',
    ['edu_dua_dua_entering_bathroom', 'edu_dua_dua_leaving_bathroom']
  ),
  fromStructured('purification_modesty', 'impurity_cleanliness', 'purity_principles_clothing'),

  fromStructured('purification_modesty', 'ghusl', 'purity_ghusl_guide', 'edu_pending_ghusl_fard'),
  fromLesson('purification_modesty', 'ghusl', 'lesson_bathroom_wudu_ghusl'),

  fromStructured('purification_modesty', 'wudu', 'purity_wudu_guide', 'edu_pending_wudu_steps'),
  fromLesson('purification_modesty', 'wudu', 'lesson_miswak_hygiene'),
  fromDua('purification_modesty', 'wudu', 'dua_after_wudu'),

  fromStructured('purification_modesty', 'tayammum', 'purity_tayammum_guide', 'edu_pending_tayammum_guide'),

  fromStructured('purification_modesty', 'masah', 'purity_masah_guide', 'edu_p2_masah_guide'),

  // ===== 3. SALAH & WORSHIP =====
  fromStructured('worship', 'salah_learning', 'salah_prerequisites_terms', 'edu_pending_salah_prerequisites'),
  fromStructured('worship', 'salah_learning', 'prayer_times_guide', 'edu_p2_prayer_times_live'),
  fromStructured('worship', 'salah_learning', 'salah_rakat_table', 'edu_pending_salah_rakat_guides'),
  fromStructured('worship', 'salah_learning', 'salah_sequence_invalidators', 'edu_pending_salah_sequence'),
  fromStructured('worship', 'salah_learning', 'salah_special_prayers', 'edu_p2_special_prayers'),

  fromLesson('worship', 'adhan_mosque_post_salah', 'lesson_mosque_etiquette'),
  fromDua('worship', 'adhan_mosque_post_salah', 'dua_entering_mosque'),
  fromDua('worship', 'adhan_mosque_post_salah', 'dua_leaving_mosque'),
  fromDua('worship', 'adhan_mosque_post_salah', 'dua_post_salah_istighfar_salam'),
  fromDua('worship', 'adhan_mosque_post_salah', 'dua_post_salah_ainni_ala_dhikrika'),
  fromDua('worship', 'adhan_mosque_post_salah', 'dua_post_salah_ayatul_kursi'),
  fromDua('worship', 'adhan_mosque_post_salah', 'dua_tasbih_fatima_subhanallah'),
  fromDua('worship', 'adhan_mosque_post_salah', 'dua_tasbih_fatima_alhamdulillah'),
  fromDua('worship', 'adhan_mosque_post_salah', 'dua_tasbih_fatima_allahuakbar'),
  fromDua('worship', 'adhan_mosque_post_salah', 'dua_post_salah_concluding_597a'),

  // ===== 4. ADHAN & IQAMAH LEARNING (NEW dedicated top-level category) =====
  {
    id: 'edu_adhan_guide',
    categoryId: 'adhan_iqamah',
    subcategoryId: 'adhan_iqamah_learning',
    status: 'available',
    source: { kind: 'adhan_iqamah', tab: 'adhan' },
    title: {
      en: 'Adhan (Call to Prayer) — Phrases & Audio',
      bn: 'আযান — বাক্যসমূহ ও যাচাইকৃত অডিও',
      hi: 'अज़ान — शब्द और सत्यापित ऑडियो',
      ur: 'اذان — کلمات اور تصدیق شدہ آڈیو',
      ar: 'الأذان — الكلمات والتسجيل الموثق',
    },
    subtitle: {
      en: 'Standard & Fajr Adhan with existing verified human recordings.',
      bn: 'সাধারণ ও ফজরের আযান এবং যাচাইকৃত মানব রেকর্ডিং।',
      hi: 'आम और फ़ज्र की अज़ान व सत्यापित मानव रिकॉर्डिंग।',
      ur: 'عام اور فجر کی اذان اور تصدیق شدہ انسانی ریکارڈنگ۔',
      ar: 'الأذان العادي وأذان الفجر مع التسجيلات البشرية الموثقة.',
    },
    classificationBadge: 'hadith_prophetic',
    audioStatus: 'verified_recording',
    searchKeywords: ['adhan', 'azan', 'fajr', 'call to prayer', 'আযান', 'আজান', 'أذان'],
  },
  {
    id: 'edu_iqamah_guide',
    categoryId: 'adhan_iqamah',
    subcategoryId: 'adhan_iqamah_learning',
    status: 'available',
    source: { kind: 'adhan_iqamah', tab: 'iqamah' },
    title: {
      en: 'Iqamah (Takbir) — Phrases & Audio',
      bn: 'ইকামাত (তাকবীর) — বাক্যসমূহ ও যাচাইকৃত অডিও',
      hi: 'इक़ामत (तकबीर) — शब्द और सत्यापित ऑडियो',
      ur: 'اقامت (تکبیر) — کلمات اور تصدیق شدہ آڈیو',
      ar: 'الإقامة — الكلمات والتسجيل الموثق',
    },
    subtitle: {
      en: 'Iqamah lines with verified Masjid al-Haram recording.',
      bn: 'মসজিদুল হারামের যাচাইকৃত ইকামাত রেকর্ডিংসহ নির্দেশিকা।',
      hi: 'मस्जिदुल हराम की सत्यापित इक़ामत रिकॉर्डिंग सहित।',
      ur: 'مسجد الحرام کی تصدیق شدہ اقامت ریکارڈنگ سمیت۔',
      ar: 'كلمات الإقامة مع تسجيل المسجد الحرام الموثق.',
    },
    classificationBadge: 'hadith_prophetic',
    audioStatus: 'verified_recording',
    searchKeywords: ['iqamah', 'iqama', 'takbir', 'ইকামাত', 'তাকবীর', 'إقامة'],
  },
  fromStructured(
    'adhan_iqamah',
    'adhan_iqamah_learning',
    'adhan_delivery_preparation',
    undefined,
    ['edu_adhan_guide', 'edu_iqamah_guide']
  ),
  fromStructured(
    'adhan_iqamah',
    'adhan_iqamah_learning',
    'adhan_response_and_post_dua',
    undefined,
    ['edu_dua_dua_after_adhan', 'edu_adhan_guide']
  ),
  fromDua('adhan_iqamah', 'adhan_iqamah_learning', 'dua_after_adhan'),

  // ===== 4. SALAH DUAS & SURAHS (Separate top-level category) =====
  fromStructured('salah_recitations', 'salah_sequence_recitations', 'salah_sana', 'edu_pending_salah_sana'),
  fromStructured('salah_recitations', 'salah_sequence_recitations', 'salah_ruku', 'edu_pending_salah_ruku'),
  fromStructured('salah_recitations', 'salah_sequence_recitations', 'salah_qawmah', 'edu_pending_salah_qawmah'),
  fromStructured('salah_recitations', 'salah_sequence_recitations', 'salah_sujud', 'edu_pending_salah_sujud'),
  fromStructured('salah_recitations', 'salah_sequence_recitations', 'salah_jalsah', 'edu_pending_salah_jalsah'),
  fromStructured('salah_recitations', 'salah_sequence_recitations', 'salah_tashahhud', 'edu_pending_salah_tashahhud'),
  fromStructured('salah_recitations', 'salah_sequence_recitations', 'salah_durood', 'edu_pending_salah_durood'),
  fromStructured('salah_recitations', 'salah_sequence_recitations', 'salah_before_salam', 'edu_pending_salah_before_salam'),
  fromStructured('salah_recitations', 'salah_sequence_recitations', 'salah_qunut', 'edu_pending_salah_qunut'),

  fromQuran(
    'edu_quran_ayatul_kursi',
    'salah_recitations',
    'key_prayer_verses',
    2,
    255,
    255,
    { en: 'Ayatul Kursi', bn: 'আয়াতুল কুরসী', hi: 'आयतुल कुर्सी', ur: 'آیۃ الکرسی', ar: 'آية الكرسي' },
    { en: '2:255 · After obligatory prayers & before sleep', bn: '২:২৫৫ · ফরজ নামাজের পর ও ঘুমানোর আগে', hi: '2:255 · फ़र्ज़ नमाज़ के बाद व सोने से पहले', ur: '2:255 · فرض نماز کے بعد اور سونے سے پہلے', ar: '2:255 · بعد الفريضة وعند النوم' },
    ['ayatul kursi', 'kursi', '2:255', 'কুরসী']
  ),
  fromQuran(
    'edu_quran_baqarah_last2',
    'salah_recitations',
    'key_prayer_verses',
    2,
    285,
    286,
    { en: 'Last Two Verses of Al-Baqarah', bn: 'সূরা বাকারার শেষ দুই আয়াত', hi: 'सूरह बक़रह की आख़िरी दो आयतें', ur: 'سورۃ البقرہ کی آخری دو آیات', ar: 'خواتيم سورة البقرة' },
    { en: '2:285–286 · Narrated bedtime recitation', bn: '২:২৮৫–২৮৬ · রাতে পঠিত বর্ণিত আয়াতসমূহ', hi: '2:285–286 · रात में पढ़ी जाने वाली आयतें', ur: '2:285–286 · رات کو پڑھی جانے والی آیات', ar: '2:285–286 · الآيتان الأخيرتان عند النوم' },
    ['baqarah', '2:285', '2:286', 'amanar rasul', 'বাকারা']
  ),

  // ALL 114 Canonical Quran Surahs (1–114) derived directly from SURAHS_META
  ...buildAll114SurahItems(),

  // Curated Quranic Rabbana Duas (verified QuranEnc + MP3Quran v4 audio)
  ...RABBANA_QURAN_REFS.map((r) =>
    fromQuran(
      r.id,
      'salah_recitations',
      'rabbana_duas',
      r.surah,
      r.startAyah,
      r.endAyah,
      r.title,
      r.subtitle,
      r.searchKeywords
    )
  ),

  // ===== 5. MUNAJAT =====
  fromStructured('munajat', 'munajat_guide', 'munajat_guidance', 'edu_p2_munajat_guidance', [
    'edu_rabbana_2_201',
    'edu_rabbana_3_8',
    'edu_rabbana_25_74',
    'edu_dua_dua_post_salah_istighfar_salam',
    'edu_dua_dua_post_salah_concluding_597a',
  ]),
  fromStructured('munajat', 'munajat_guide', 'munajat_solo', undefined, ['edu_rabbana_2_201', 'edu_rabbana_7_23']),
  fromStructured('munajat', 'munajat_guide', 'munajat_congregational_madhhab', undefined, [
    'edu_dua_dua_post_salah_istighfar_salam',
    'edu_dua_dua_post_salah_ainni_ala_dhikrika',
    'edu_dua_dua_tasbih_fatima_subhanallah',
    'edu_dua_dua_post_salah_concluding_597a',
  ]),
  fromStructured('munajat', 'munajat_guide', 'munajat_women', undefined, ['edu_rabbana_25_74', 'edu_rabbana_14_40_41']),
  fromStructured('munajat', 'munajat_guide', 'munajat_personal_family_needs', undefined, [
    'edu_rabbana_2_201',
    'edu_rabbana_18_10',
    'edu_rabbana_59_10',
    'edu_rabbana_66_8',
  ]),

  // ===== 6. DAILY LIFE & ETIQUETTE =====
  // 1. Sleep & Waking (sleep-before FIRST, wake-after SECOND)
  fromDua('everyday_etiquette', 'sleep_waking', 'dua_sleep_bismika_amutu'),
  fromDua('everyday_etiquette', 'sleep_waking', 'dua_waking_alhamdulillah_ahyanan'),
  fromLesson('everyday_etiquette', 'sleep_waking', 'lesson_quran_before_sleep'),
  fromDua('everyday_etiquette', 'sleep_waking', 'dua_nightmare_refuge'),

  // 2. Meals, Milk & Drinks (before/after meal FIRST)
  fromDua('everyday_etiquette', 'meals_drink', 'dua_before_eating'),
  fromDua('everyday_etiquette', 'meals_drink', 'dua_after_eating'),
  fromStructured('everyday_etiquette', 'meals_drink', 'daily_milk', 'edu_p2_daily_milk'),
  fromStructured('everyday_etiquette', 'meals_drink', 'daily_new_fruit', 'edu_p2_daily_new_fruit'),
  fromDua('everyday_etiquette', 'meals_drink', 'dua_drinking_water_etiquette'),
  fromLesson('everyday_etiquette', 'meals_drink', 'lesson_zamzam_water_etiquette'),

  // 3. Home, Entry, Exit & Mirror
  fromDua('everyday_etiquette', 'home_mirror', 'dua_entering_home'),
  fromDua('everyday_etiquette', 'home_mirror', 'dua_leaving_home'),
  fromDua('everyday_etiquette', 'home_mirror', 'dua_looking_in_mirror'),
  fromStructured('everyday_etiquette', 'home_mirror', 'daily_mirror_boat_bridge_note', 'edu_p2_mirror_boat_note'),

  // 4. Bathroom Entry & Exit Etiquette
  fromDua('everyday_etiquette', 'bathroom_etiquette', 'dua_entering_bathroom'),
  fromDua('everyday_etiquette', 'bathroom_etiquette', 'dua_leaving_bathroom'),

  // 5. Clothing & Dressing
  fromDua('everyday_etiquette', 'clothing', 'dua_wearing_clothes'),
  fromDua('everyday_etiquette', 'clothing', 'dua_wearing_new_garment'),

  // 6. Morning/Evening Dhikr, Nature, Moon & Thunder
  fromDua('everyday_etiquette', 'daily_worship', 'dua_morning_subhanallah_bihamdihi_100'),
  fromDua('everyday_etiquette', 'daily_worship', 'dua_morning_bismillah_la_yadurru'),
  fromDua('everyday_etiquette', 'daily_worship', 'dua_sayyidul_istighfar'),
  fromDua('everyday_etiquette', 'daily_worship', 'dua_repentance_short'),
  fromDua('everyday_etiquette', 'daily_worship', 'dua_gratitude_subhanallah_azeem'),
  fromStructured('everyday_etiquette', 'daily_worship', 'daily_moon_sighting', 'edu_p2_daily_moon_sighting'),
  fromStructured('everyday_etiquette', 'daily_worship', 'daily_thunder', 'edu_p2_daily_thunder'),
  fromDua('everyday_etiquette', 'daily_worship', 'dua_when_raining'),
  fromDua('everyday_etiquette', 'daily_worship', 'dua_knowledge_rabbi_zidni_ilma'),
  fromDua('everyday_etiquette', 'daily_worship', 'dua_beneficial_knowledge_provision'),
  fromDua('everyday_etiquette', 'daily_worship', 'dua_talbiyah_hajj'),
  fromDua('everyday_etiquette', 'daily_worship', 'dua_rabbana_atina'),
  fromDua('everyday_etiquette', 'daily_worship', 'dua_rabbana_la_tuzigh'),
  fromDua('everyday_etiquette', 'daily_worship', 'dua_prophet_musa_sadr'),

  fromLesson('everyday_etiquette', 'greetings_replies', 'lesson_salam_greeting'),
  fromLesson('everyday_etiquette', 'greetings_replies', 'lesson_sneezing_etiquette'),
  fromLesson('everyday_etiquette', 'greetings_replies', 'lesson_gratitude_jazakallah'),
  fromLesson('everyday_etiquette', 'greetings_replies', 'lesson_dua_request_absence'),
  fromLesson('everyday_etiquette', 'greetings_replies', 'lesson_fi_amanillah'),
  fromDua('everyday_etiquette', 'greetings_replies', 'dua_kaffaratul_majlis'),

  fromDua('everyday_etiquette', 'travel', 'dua_travel_journey'),
  fromDua('everyday_etiquette', 'travel', 'dua_travel_return'),
  fromLesson('everyday_etiquette', 'travel', 'lesson_farewell_traveller'),
  fromLesson('everyday_etiquette', 'travel', 'lesson_travel_ascending_descending'),
  fromDua('everyday_etiquette', 'travel', 'dua_ascending_high_place'),
  fromDua('everyday_etiquette', 'travel', 'dua_descending_low_place'),

  fromDua('everyday_etiquette', 'family_relatives', 'dua_for_parents_quran'),
  fromDua('everyday_etiquette', 'family_relatives', 'dua_family_spouse_children'),
  fromDua('everyday_etiquette', 'family_relatives', 'dua_family_prayer_steadfastness'),

  fromLesson('everyday_etiquette', 'kindness_conduct', 'lesson_anger_control'),
  fromDua('everyday_etiquette', 'kindness_conduct', 'dua_anger_seeking_refuge'),
  fromLesson('everyday_etiquette', 'kindness_conduct', 'lesson_hardship_forgiveness'),
  fromDua('everyday_etiquette', 'kindness_conduct', 'dua_loss_or_setback_qadar'),
  fromDua('everyday_etiquette', 'kindness_conduct', 'dua_anxiety_distress_yunus'),
  fromDua('everyday_etiquette', 'kindness_conduct', 'dua_anxiety_hamm_hazan'),
  fromDua('everyday_etiquette', 'kindness_conduct', 'dua_visiting_sick_shifa'),
  fromDua('everyday_etiquette', 'kindness_conduct', 'dua_visiting_sick_la_basa'),
  fromDua('everyday_etiquette', 'kindness_conduct', 'dua_body_pain_hand_placement'),
  fromDua('everyday_etiquette', 'kindness_conduct', 'dua_visiting_graveyard'),
  fromDua('everyday_etiquette', 'kindness_conduct', 'dua_calamity_inna_lillahi'),

  // ===== 7. FASTING & HIJRI MONTHS =====
  fromStructured('fasting_hijri', 'fasting_and_months', 'fasting_complete_guide', 'edu_p2_fasting_guide'),
  fromStructured('fasting_hijri', 'fasting_and_months', 'ramadan_first_10'),
  fromStructured('fasting_hijri', 'fasting_and_months', 'ramadan_middle_10'),
  fromStructured('fasting_hijri', 'fasting_and_months', 'ramadan_last_10_odd_nights'),
  fromStructured('fasting_hijri', 'fasting_and_months', 'ramadan_itikaf_qadr'),
  fromStructured('fasting_hijri', 'fasting_and_months', 'ramadan_suhoor_iftar'),
  fromStructured('fasting_hijri', 'fasting_and_months', 'ramadan_charity_fitr'),
  fromDua('fasting_hijri', 'fasting_and_months', 'dua_iftar_sunnah'),
  fromDua('fasting_hijri', 'fasting_and_months', 'dua_laylatul_qadr'),
  fromStructured('fasting_hijri', 'fasting_and_months', 'hijri_12_months_guide', 'edu_p2_hijri_12_months'),
  fromStructured('fasting_hijri', 'fasting_and_months', 'hijri_month_1_muharram'),
  fromStructured('fasting_hijri', 'fasting_and_months', 'hijri_month_2_safar'),
  fromStructured('fasting_hijri', 'fasting_and_months', 'hijri_month_3_rabi_ul_awwal'),
  fromStructured('fasting_hijri', 'fasting_and_months', 'hijri_month_4_rabi_uth_thani'),
  fromStructured('fasting_hijri', 'fasting_and_months', 'hijri_month_5_jumada_al_ula'),
  fromStructured('fasting_hijri', 'fasting_and_months', 'hijri_month_6_jumada_al_akhirah'),
  fromStructured('fasting_hijri', 'fasting_and_months', 'hijri_month_7_rajab'),
  fromStructured('fasting_hijri', 'fasting_and_months', 'hijri_month_8_shaban'),
  fromStructured('fasting_hijri', 'fasting_and_months', 'hijri_month_9_ramadan'),
  fromStructured('fasting_hijri', 'fasting_and_months', 'hijri_month_10_shawwal'),
  fromStructured('fasting_hijri', 'fasting_and_months', 'hijri_month_11_dhul_qadah'),
  fromStructured('fasting_hijri', 'fasting_and_months', 'hijri_month_12_dhul_hijjah'),

  // ===== 8. QURBANI =====
  fromStructured('qurbani', 'qurbani_rulings', 'qurbani_preparations'),
  fromStructured('qurbani', 'qurbani_rulings', 'qurbani_dhul_hijjah_first10'),
  fromStructured('qurbani', 'qurbani_rulings', 'qurbani_complete_guide', 'edu_p2_qurbani_guide'),
  fromStructured('qurbani', 'qurbani_rulings', 'qurbani_method_safety'),
  fromStructured('qurbani', 'qurbani_rulings', 'qurbani_distribution_faq'),
  fromStructured('qurbani', 'qurbani_rulings', 'qurbani_eid_adha_prayer', undefined, [
    'edu_p2_special_prayers',
    'edu_pending_salah_rakat_guides',
  ]),
  fromStructured('qurbani', 'qurbani_rulings', 'qurbani_takbir_tashriq'),

  // ===== 9. RIGHTS & RESPONSIBILITIES =====
  fromStructured('rights_responsibilities', 'huquq_al_ibad', 'rights_huquq_overview', 'edu_p2_rights_overview'),
  fromLesson('rights_responsibilities', 'huquq_al_ibad', 'lesson_parents_kindness'),
  fromLesson('rights_responsibilities', 'huquq_al_ibad', 'lesson_neighbours_kindness'),
  fromStructured('rights_responsibilities', 'huquq_al_ibad', 'rights_parents'),
  fromStructured('rights_responsibilities', 'huquq_al_ibad', 'rights_spouse'),
  fromStructured('rights_responsibilities', 'huquq_al_ibad', 'rights_children'),
  fromStructured('rights_responsibilities', 'huquq_al_ibad', 'rights_relatives'),
  fromStructured('rights_responsibilities', 'huquq_al_ibad', 'rights_neighbors'),
  fromStructured('rights_responsibilities', 'huquq_al_ibad', 'rights_guests'),
  fromStructured('rights_responsibilities', 'huquq_al_ibad', 'rights_mosque'),
  fromStructured('rights_responsibilities', 'huquq_al_ibad', 'rights_fellow_muslims'),
  fromStructured('rights_responsibilities', 'huquq_al_ibad', 'rights_non_muslim_neighbors'),
  fromStructured('rights_responsibilities', 'huquq_al_ibad', 'rights_poor_needy'),
  fromStructured('rights_responsibilities', 'huquq_al_ibad', 'rights_sick'),
  fromStructured('rights_responsibilities', 'huquq_al_ibad', 'rights_orphans'),
  fromStructured('rights_responsibilities', 'huquq_al_ibad', 'rights_workers_employers'),
  fromStructured('rights_responsibilities', 'huquq_al_ibad', 'rights_debts_promises'),
  fromStructured('rights_responsibilities', 'huquq_al_ibad', 'rights_social_responsibility'),
  fromStructured('rights_responsibilities', 'huquq_al_ibad', 'rights_allah_and_people'),

  // ===== 11. JANAZA, BURIAL & GRAVE VISITATION (NEW top-level category) =====
  fromStructured('janaza_burial', 'janaza_guide', 'janaza_death_news_condolence', undefined, [
    'edu_dua_dua_calamity_inna_lillahi',
  ]),
  fromStructured('janaza_burial', 'janaza_guide', 'janaza_ghusl_kafan'),
  fromStructured('janaza_burial', 'janaza_guide', 'janaza_prayer_steps_duas', undefined, [
    'edu_p2_special_prayers',
  ]),
  fromStructured('janaza_burial', 'janaza_guide', 'janaza_burial_etiquette'),
  fromStructured('janaza_burial', 'janaza_guide', 'janaza_grave_visitation_salam', undefined, [
    'edu_dua_dua_visiting_graveyard',
  ]),
];

export function getEducationLesson(lessonId: string): LessonEntry | undefined {
  return LESSON_MAP.get(lessonId);
}

export function getEducationStructuredLesson(structuredId: string): StructuredEducationLesson | undefined {
  return PHASE2_STRUCTURED_LESSONS[structuredId];
}

export function getEducationItemById(id: string): EducationItemDef | undefined {
  return EDUCATION_ITEMS.find((item) => item.id === id);
}

export function getEducationCategoryById(id: EducationTopCategoryId): EducationTopCategoryDef | undefined {
  return EDUCATION_CATEGORIES.find((cat) => cat.id === id);
}

export function resolveEducationItemTitle(item: EducationItemDef, lang: SupportedLanguage): string {
  if (item.source.kind === 'lesson') {
    const l = LESSON_MAP.get(item.source.lessonId);
    return l ? l.title[lang] || l.title.en : item.id;
  }
  if (item.source.kind === 'dua') {
    const d = getDuaById(item.source.duaId);
    return d ? d.title[lang] || d.title.en : item.id;
  }
  if (item.source.kind === 'structured_lesson') {
    const s = PHASE2_STRUCTURED_LESSONS[item.source.structuredId];
    return s ? s.title[lang] || s.title.en : item.id;
  }
  return item.title?.[lang] || item.title?.en || item.id;
}

export function resolveEducationItemSubtitle(item: EducationItemDef, lang: SupportedLanguage): string {
  if (item.source.kind === 'lesson') {
    const l = LESSON_MAP.get(item.source.lessonId);
    return l ? l.situation[lang] || l.situation.en : '';
  }
  if (item.source.kind === 'dua') {
    const d = getDuaById(item.source.duaId);
    return d ? d.reference : '';
  }
  if (item.source.kind === 'structured_lesson') {
    const s = PHASE2_STRUCTURED_LESSONS[item.source.structuredId];
    return s ? s.subtitle[lang] || s.subtitle.en : '';
  }
  return item.subtitle?.[lang] || item.subtitle?.en || '';
}

export function getEducationItemSearchHaystack(item: EducationItemDef): string[] {
  const base: string[] = [
    ...(item.title ? Object.values(item.title) : []),
    ...(item.subtitle ? Object.values(item.subtitle) : []),
    ...(item.searchKeywords || []),
  ];
  if (item.source.kind === 'lesson') {
    const l = LESSON_MAP.get(item.source.lessonId);
    if (l) {
      base.push(
        ...Object.values(l.title),
        ...Object.values(l.situation),
        ...Object.values(l.guidance),
        l.whatToSayArabic || '',
        l.whatToSayTransliteration || '',
        l.sourceReference,
        ...l.searchKeywords
      );
    }
  } else if (item.source.kind === 'dua') {
    const d = getDuaById(item.source.duaId);
    if (d) {
      base.push(
        ...Object.values(d.title),
        d.arabicText,
        d.transliteration,
        ...Object.values(d.translations),
        d.reference,
        d.sourceReference,
        ...d.searchKeywords
      );
    }
  } else if (item.source.kind === 'structured_lesson') {
    const s = PHASE2_STRUCTURED_LESSONS[item.source.structuredId];
    if (s) {
      base.push(
        ...Object.values(s.title),
        ...Object.values(s.subtitle),
        s.arabicText || '',
        ...(s.transliteration ? Object.values(s.transliteration) : []),
        ...s.references,
        ...s.searchKeywords
      );
    }
  }
  return base.filter(Boolean);
}

export interface EducationCountSummary {
  total: number;
  available: number;
  pending: number;
  withAudio: number;
}

export function summarizeEducationItems(items: EducationItemDef[]): EducationCountSummary {
  let available = 0;
  let pending = 0;
  let withAudio = 0;
  for (const item of items) {
    if (item.status === 'available') available += 1;
    else pending += 1;
    if (item.audioStatus !== 'unavailable') withAudio += 1;
  }
  return { total: items.length, available, pending, withAudio };
}

export function getEducationCategoryCounts(categoryId: EducationTopCategoryId): EducationCountSummary {
  return summarizeEducationItems(EDUCATION_ITEMS.filter((i) => i.categoryId === categoryId));
}

export function getEducationSubcategoryCounts(
  categoryId: EducationTopCategoryId,
  subcategoryId: string
): EducationCountSummary {
  return summarizeEducationItems(
    EDUCATION_ITEMS.filter((i) => i.categoryId === categoryId && i.subcategoryId === subcategoryId)
  );
}

export function getEducationInventorySummary() {
  const referencedLessonIds = new Set(
    EDUCATION_ITEMS.filter((i) => i.source.kind === 'lesson').map((i) =>
      i.source.kind === 'lesson' ? i.source.lessonId : ''
    )
  );
  const referencedDuaIds = new Set(
    EDUCATION_ITEMS.filter((i) => i.source.kind === 'dua').map((i) =>
      i.source.kind === 'dua' ? i.source.duaId : ''
    )
  );
  return {
    totalItems: EDUCATION_ITEMS.length,
    ...summarizeEducationItems(EDUCATION_ITEMS),
    lessonsCovered: referencedLessonIds.size,
    lessonsTotal: LEARN_LESSONS.length,
    duasCrossReferenced: referencedDuaIds.size,
    duasTotal: DUA_LIBRARY.length,
    quranRefs: EDUCATION_ITEMS.filter((i) => i.source.kind === 'quran_ref').length,
    allSurahsCount: EDUCATION_ITEMS.filter(
      (i) => i.subcategoryId === 'all_114_surahs' && i.source.kind === 'quran_ref'
    ).length,
    structuredLessons: EDUCATION_ITEMS.filter((i) => i.source.kind === 'structured_lesson').length,
    adhanIqamahGuides: EDUCATION_ITEMS.filter((i) => i.source.kind === 'adhan_iqamah').length,
  };
}
