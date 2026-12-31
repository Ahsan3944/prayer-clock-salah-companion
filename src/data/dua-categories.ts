import { DuaCategoryId, DuaCategoryMeta, SupportedLanguage } from '../types';

export const DUA_CATEGORIES: DuaCategoryMeta[] = [
  {
    id: 'morning_evening',
    order: 1,
    icon: 'sun',
    title: {
      en: 'Morning & Evening',
      bn: 'সকাল ও সন্ধ্যা',
      hi: 'सुबह व शाम',
      ur: 'صبح و شام',
      ar: 'الصباح والمساء',
    },
    description: {
      en: 'Authentic daily morning and evening Adhkar',
      bn: 'প্রতিদিনের সকাল ও সন্ধ্যার সহীহ আজকার',
      hi: 'सुबह और शाम के मसनून अज़कार',
      ur: 'روزمرہ صبح و شام کے مسنون اذکار',
      ar: 'أذكار الصباح والمساء المأثورة',
    },
    subcategories: ['Morning Adhkar', 'Evening Adhkar'],
  },
  {
    id: 'post_salah',
    order: 2,
    icon: 'sparkles',
    title: {
      en: 'After Salah',
      bn: 'নামাজের পর',
      hi: 'नमाज़ के बाद',
      ur: 'نماز کے بعد',
      ar: 'ما بعد الصلاة',
    },
    description: {
      en: 'Post-prayer Tasbih and authentic concluding Adhkar',
      bn: 'ফরজ নামাজ পরবর্তী তাসবীহ ও আজকার',
      hi: 'फ़र्ज़ नमाज़ के बाद की तस्बीह व अज़कार',
      ur: 'فرض نماز کے بعد کی تسبیح اور اذکار',
      ar: 'أذكار وتسابيح ما بعد الصلاة المفروضة',
    },
    subcategories: ['Post-Salah', 'Tasbih Variants', 'Istighfar after Salam'],
  },
  {
    id: 'sleep_waking',
    order: 3,
    icon: 'moon',
    title: {
      en: 'Sleep & Waking',
      bn: 'ঘুম ও জাগ্রত হওয়া',
      hi: 'सोना और जागना',
      ur: 'سونا اور جاگنا',
      ar: 'النوم والاستيقاظ',
    },
    description: {
      en: 'Bedtime, waking up, and restless sleep supplications',
      bn: 'ঘুমানোর, ঘুম থেকে ওঠার ও দুঃস্বপ্নের দুআ',
      hi: 'सोने, जागने और बुरे ख़्वाब की दुआएं',
      ur: 'سونے، جاگنے اور برے خواب کی دعائیں',
      ar: 'أدعية النوم والاستيقاظ والفزع',
    },
    subcategories: ['Sleeping', 'Waking Up', 'Nightmares & Restlessness'],
  },
  {
    id: 'home_daily',
    order: 4,
    icon: 'home',
    title: {
      en: 'Home & Entry',
      bn: 'বাড়ি ও প্রবেশ',
      hi: 'घर में आना-जाना',
      ur: 'گھر میں داخل ہونا',
      ar: 'المنزل والدخول',
    },
    description: {
      en: 'Entering and leaving home, and daily mirror etiquette',
      bn: 'বাড়ি থেকে বের হওয়া, প্রবেশ ও আয়না দেখার দুআ',
      hi: 'घर से निकलने, दाख़िल होने और आईने की दुआएं',
      ur: 'گھر سے نکلنے، داخل ہونے اور آئینے کی دعائیں',
      ar: 'أدعية الخروج والدخول إلى المنزل والمرآة',
    },
    subcategories: ['Home Entry', 'Leaving Home', 'Daily Manners'],
  },
  {
    id: 'purification',
    order: 5,
    icon: 'droplets',
    title: {
      en: 'Wudu & Bathroom',
      bn: 'ওজু ও পবিত্রতা',
      hi: 'वुज़ू व पाकीज़गी',
      ur: 'وضو اور طہارت',
      ar: 'الوضوء والطهارة',
    },
    description: {
      en: 'Restroom, Wudu, Ghusl, and Miswak etiquettes',
      bn: 'বাথরুম, ওজু, গোসল ও মিসওয়াক সম্পর্কিত দুআ ও আদব',
      hi: 'वॉशरूम, वुज़ू, ग़ुस्ल और मिस्वाक',
      ur: 'بیت الخلا، وضو، غسل اور مسواک',
      ar: 'دخول الخلاء والوضوء والطهارة والسواك',
    },
    subcategories: ['Bathroom', 'Wudu', 'Ghusl', 'Miswak'],
  },
  {
    id: 'food_clothing',
    order: 6,
    icon: 'utensils',
    title: {
      en: 'Food & Dressing',
      bn: 'খাবার ও পোশাক',
      hi: 'खाना और लिबास',
      ur: 'کھانا اور لباس',
      ar: 'الطعام واللباس',
    },
    description: {
      en: 'Before and after meals, and wearing clothes',
      bn: 'খাওয়ার আগে-পরে ও পোশাক পরিধানের দুআ',
      hi: 'खाने से पहले व बाद और कपड़े पहनने की दुआएं',
      ur: 'کھانے سے پہلے و بعد اور لباس کی دعائیں',
      ar: 'أدعية الطعام والشراب ولبس الثوب',
    },
    subcategories: ['Eating & Drinking', 'Dressing'],
  },
  {
    id: 'travel',
    order: 7,
    icon: 'compass',
    title: {
      en: 'Travel & Journey',
      bn: 'সফর ও ভ্রমণ',
      hi: 'सफ़र और वापसी',
      ur: 'سفر اور واپسی',
      ar: 'السفر والرجوع',
    },
    description: {
      en: 'Riding, journeying, ascending, and returning safely',
      bn: 'যানবাহনে আরোহণ, সফর ও ফিরে আসার দুআ',
      hi: 'सवारी, सफ़र और वापसी की दुआएं',
      ur: 'سواری، سفر اور واپسی کی دعائیں',
      ar: 'أدعية الركوب والسفر والرجوع',
    },
    subcategories: ['Travel', 'Return', 'Ascending & Descending'],
  },
  {
    id: 'mosque_adhan',
    order: 8,
    icon: 'landmark',
    title: {
      en: 'Mosque & Adhan',
      bn: 'মসজিদ ও আযান',
      hi: 'मस्जिद व अज़ान',
      ur: 'مسجد اور اذان',
      ar: 'المسجد والأذان',
    },
    description: {
      en: 'Entering/leaving the mosque, Adhan, and Prayer',
      bn: 'মসজিদে প্রবেশ-প্রস্থান, আযান ও নামাজের দুআ',
      hi: 'मस्जिद, अज़ान और नमाज़ से जुड़ी दुआएं',
      ur: 'مسجد، اذان اور نماز کی دعائیں',
      ar: 'أدعية المسجد والأذان والصلاة',
    },
    subcategories: ['Mosque', 'Adhan', 'Prayer Opening'],
  },
  {
    id: 'health_sick',
    order: 9,
    icon: 'heartPulse',
    title: {
      en: 'Health & Shifa',
      bn: 'সুস্থতা ও শিফা',
      hi: 'सेहत व शिफ़ा',
      ur: 'صحت اور شفاء',
      ar: 'المرض والشفاء',
    },
    description: {
      en: 'Body pain, seeking healing, and visiting the sick',
      bn: 'শরীরের ব্যথা, রোগমুক্তির দুআ ও অসুস্থ ব্যক্তিকে দেখতে যাওয়া',
      hi: 'दर्द, शिफ़ा और मरीज़ की अयादत की दुआएं',
      ur: 'درد، شفاء اور عیادتِ مریض کی دعائیں',
      ar: 'أدعية الوجع والمرض وعيادة المريض والشفاء',
    },
    subcategories: ['Health & Shifa', 'Visiting the Sick'],
  },
  {
    id: 'anxiety_protection',
    order: 10,
    icon: 'shield',
    title: {
      en: 'Anxiety & Protection',
      bn: 'দুশ্চিন্তা ও সুরক্ষা',
      hi: 'परेशानी व हिफ़ाज़त',
      ur: 'پریشانی اور حفاظت',
      ar: 'الهم والحفظ',
    },
    description: {
      en: 'Relief from distress, setbacks, fear, and seeking refuge',
      bn: 'উদ্বেগ, ক্ষতি, ভয় ও বিপদ থেকে মুক্তির এবং আশ্রয়ের দুআ',
      hi: 'ग़म, नुक़सान, डर और हिफ़ाज़त की दुआएं',
      ur: 'غم، نقصان، خوف اور پناہ کی دعائیں',
      ar: 'أدعية الكرب والابتلاء والخوف والاستعاذة',
    },
    subcategories: ['Anxiety & Distress', 'Fear & Protection'],
  },
  {
    id: 'repentance_gratitude',
    order: 11,
    icon: 'rotateCcw',
    title: {
      en: 'Istighfar & Gratitude',
      bn: 'তওবা ও কৃতজ্ঞতা',
      hi: 'तौबा व शुक्र',
      ur: 'توبہ اور شکر',
      ar: 'الاستغفار والشكر',
    },
    description: {
      en: 'Seeking forgiveness, repentance, and praising Allah',
      bn: 'ক্ষমা প্রার্থনা, তওবা ও আল্লাহর প্রশংসা',
      hi: 'माफ़ी, तौबा और अल्लाह के ज़िक्र की दुआएं',
      ur: 'مغفرت، توبہ اور حمد و ثنا',
      ar: 'الاستغفار والتوبة والحمد والذكر',
    },
    subcategories: ['Repentance', 'Gratitude & Remembrance'],
  },
  {
    id: 'family_marriage',
    order: 12,
    icon: 'users',
    title: {
      en: 'Parents & Family',
      bn: 'পিতামাতা ও পরিবার',
      hi: 'माता-पिता व परिवार',
      ur: 'والدین اور خاندان',
      ar: 'الوالدين والأسرة',
    },
    description: {
      en: 'Duas for parents, spouse, children, and social gatherings',
      bn: 'মা-বাবা, সন্তান, বিবাহ ও সামাজিক আচরণের দুআ',
      hi: 'वालिदैन, औलाद, निकाह और मजलिस की दुआएं',
      ur: 'والدین، اولاد، نکاح اور مجلس کی دعائیں',
      ar: 'أدعية الوالدين والأهل والذرية والمجلس',
    },
    subcategories: ['Parents & Family', 'Children & Marriage', 'Social Etiquette'],
  },
  {
    id: 'knowledge_provision',
    order: 13,
    icon: 'bookOpen',
    title: {
      en: 'Knowledge & Provision',
      bn: 'জ্ঞান ও রিজিক',
      hi: 'इल्म व रिज़्क़',
      ur: 'علم اور رزق',
      ar: 'العلم والرزق',
    },
    description: {
      en: 'Beneficial knowledge, halal sustenance, and debt relief',
      bn: 'উপকারী জ্ঞান, হালাল রিজিক ও ঋণমুক্তির দুআ',
      hi: 'नाफ़े इल्म, हलाल रिज़्क़ और क़र्ज़ की दुआएं',
      ur: 'علمِ نافع، رزقِ حلال اور قرض کی دعائیں',
      ar: 'أدعية العلم النافع والرزق وقضاء الدين',
    },
    subcategories: ['Knowledge', 'Provision & Debt'],
  },
  {
    id: 'weather_seasons',
    order: 14,
    icon: 'cloudRain',
    title: {
      en: 'Weather & Nature',
      bn: 'আবহাওয়া ও বৃষ্টি',
      hi: 'मौसम व बारिश',
      ur: 'موسم اور بارش',
      ar: 'الطقس والمطر',
    },
    description: {
      en: 'Rain, thunder, wind, and sighting the crescent',
      bn: 'বৃষ্টি, বজ্রপাত ও নতুন চাঁদ দেখার দুআ',
      hi: 'बारिश और नया चाँद देखने की दुआएं',
      ur: 'بارش اور نیا چاند دیکھنے کی دعائیں',
      ar: 'أدعية المطر والريح ورؤية الهلال',
    },
    subcategories: ['Weather', 'New Moon'],
  },
  {
    id: 'ramadan_hajj',
    order: 15,
    icon: 'star',
    title: {
      en: 'Ramadan & Hajj',
      bn: 'রমজান ও হজ',
      hi: 'रमज़ान व हज',
      ur: 'رمضان اور حج',
      ar: 'رمضان والحج',
    },
    description: {
      en: 'Iftar, Laylatul Qadr, Talbiyah, and sacred rites',
      bn: 'ইফতার, লাইলাতুল কদর, তালবিয়া ও হজ-উমরার দুআ',
      hi: 'इफ़्तार, शब-ए-क़द्र और हज व उमरा',
      ur: 'افطار، شبِ قدر اور حج و عمرہ',
      ar: 'الإفطار وليلة القدر والتلبية والحج',
    },
    subcategories: ['Ramadan', 'Laylatul Qadr', 'Hajj & Umrah'],
  },
  {
    id: 'quranic_prophets',
    order: 16,
    icon: 'scroll',
    title: {
      en: 'Quranic & Prophets',
      bn: 'কুরআনের ও নবীদের দুআ',
      hi: 'क़ुरआनी व अंबिया की दुआएं',
      ur: 'قرآنی اور انبیاء کی دعائیں',
      ar: 'الأدعية القرآنية والأنبياء',
    },
    description: {
      en: 'Rabbana supplications and prayers of the Prophets in the Quran',
      bn: 'কুরআনুল কারীমের রাব্বানা ও নবীদের দুআসমূহ',
      hi: 'क़ुरआन मजीद की रब्बना और अंबिया की दुआएं',
      ur: 'قرآن مجید کی ربنا اور انبیاء کی دعائیں',
      ar: 'أدعية ربنا ودعوات الأنبياء في القرآن الكريم',
    },
    subcategories: ['Quranic Rabbana', "Prophets' Duas"],
  },
  {
    id: 'funeral_graveyard',
    order: 17,
    icon: 'feather',
    title: {
      en: 'Funeral & Graveyard',
      bn: 'জানাযা ও কবরস্থান',
      hi: 'जनाज़ा व क़ब्रिस्तान',
      ur: 'جنازہ اور قبرستان',
      ar: 'الجنائز والمقابر',
    },
    description: {
      en: 'Greeting the inhabitants of graves and condolence',
      bn: 'কবর জিয়ারতের সালাম ও সান্ত্বনার দুআ',
      hi: 'क़ब्रिस्तान में सलाम और ताज़ियत',
      ur: 'قبرستان کا سلام اور تعزیت',
      ar: 'دعاء زيارة القبور والتعزية',
    },
    subcategories: ['Graveyards', 'Funerals & Condolence'],
  },
];

export function getDuaCategoryMeta(id: DuaCategoryMeta['id']): DuaCategoryMeta | undefined {
  return DUA_CATEGORIES.find((c) => c.id === id);
}

export interface DuaCategorySection {
  id:
    | 'daily_routine'
    | 'prayer_worship'
    | 'travel_family'
    | 'quran_protection'
    | 'health_occasions';
  title: Record<SupportedLanguage, string>;
  subtitle: Record<SupportedLanguage, string>;
  categoryIds: DuaCategoryId[];
}

/**
 * Intuitive 5-section hierarchy grouping all 17 verified Dua categories without omission or duplication.
 */
export const DUA_CATEGORY_SECTIONS: DuaCategorySection[] = [
  {
    id: 'daily_routine',
    title: {
      en: 'Daily Routine',
      bn: 'দৈনন্দিন আমল ও রুটিন',
      hi: 'दैनिक दिनचर्या',
      ur: 'روزمرہ معمولات',
      ar: 'الروتين اليومي',
    },
    subtitle: {
      en: 'Morning & evening, sleep, home entry, food & clothing',
      bn: 'সকাল-সন্ধ্যা, ঘুম, বাড়ি, খাবার ও পোশাক',
      hi: 'सुबह-शाम, नींद, घर, खाना व लिबास',
      ur: 'صبح و شام، نیند، گھر، کھانا اور لباس',
      ar: 'الصباح والمساء والنوم والمنزل والطعام واللباس',
    },
    categoryIds: ['morning_evening', 'sleep_waking', 'home_daily', 'food_clothing'],
  },
  {
    id: 'prayer_worship',
    title: {
      en: 'Prayer & Worship',
      bn: 'নামাজ ও ইবাদত',
      hi: 'नमाज़ व इबादत',
      ur: 'نماز اور عبادت',
      ar: 'الصلاة والعبادة',
    },
    subtitle: {
      en: 'Post-Salah adhkar, mosque & Adhan, wudu & purification',
      bn: 'নামাজের পর, মসজিদ ও আযান, ওজু ও পবিত্রতা',
      hi: 'नमाज़ के बाद, मस्जिद व अज़ान, वुज़ू व पाकीज़गी',
      ur: 'نماز کے بعد، مسجد و اذان، وضو اور طہارت',
      ar: 'ما بعد الصلاة والمسجد والأذان والوضوء والطهارة',
    },
    categoryIds: ['post_salah', 'mosque_adhan', 'purification'],
  },
  {
    id: 'travel_family',
    title: {
      en: 'Travel, Family & Manners',
      bn: 'সফর, পরিবার ও শিষ্টাচার',
      hi: 'सफ़र, परिवार व आदाब',
      ur: 'سفر، خاندان اور آداب',
      ar: 'السفر والأسرة والآداب',
    },
    subtitle: {
      en: 'Safe journeys, parents, marriage & social etiquette',
      bn: 'সফর ও ভ্রমণ, পিতামাতা, পরিবার ও সামাজিক আদব',
      hi: 'सफ़र, माता-पिता, परिवार व सामाजिक आदाब',
      ur: 'سفر، والدین، خاندان اور معاشرتی آداب',
      ar: 'السفر والوالدين والأسرة وآداب المجلس',
    },
    categoryIds: ['travel', 'family_marriage'],
  },
  {
    id: 'quran_protection',
    title: {
      en: 'Quran, Heart & Protection',
      bn: 'কুরআন, তওবা ও সুরক্ষা',
      hi: 'क़ुरआन, तौबा व हिफ़ाज़त',
      ur: 'قرآن، توبہ اور حفاظت',
      ar: 'القرآن والتوبة والحفظ',
    },
    subtitle: {
      en: 'Prophetic & Quranic duas, istighfar, gratitude & refuge',
      bn: 'কুরআনের ও নবীদের দুআ, তওবা, কৃতজ্ঞতা ও সুরক্ষা',
      hi: 'क़ुरआनी व अंबिया की दुआएं, तौबा व हिफ़ाज़त',
      ur: 'قرآنی و انبیاء کی دعائیں، توبہ اور حفاظت',
      ar: 'الأدعية القرآنية والاستغفار والشكر والاستعاذة',
    },
    categoryIds: ['quranic_prophets', 'repentance_gratitude', 'anxiety_protection'],
  },
  {
    id: 'health_occasions',
    title: {
      en: 'Health, Provision & Occasions',
      bn: 'সুস্থতা, রিজিক ও বিশেষ আমল',
      hi: 'सेहत, रिज़्क़ व ख़ास मौके',
      ur: 'صحت، رزق اور خاص مواقع',
      ar: 'الصحة والرزق والمناسبات',
    },
    subtitle: {
      en: 'Shifa, knowledge & provision, weather, Ramadan, Hajj & funeral',
      bn: 'শিফা, জ্ঞান ও রিজিক, আবহাওয়া, রমজান-হজ ও জানাযা',
      hi: 'शिफ़ा, इल्म व रिज़्क़, मौसम, रमज़ान-हज व जनाज़ा',
      ur: 'شفاء، علم و رزق، موسم، رمضان و حج اور جنازہ',
      ar: 'الشفاء والعلم والرزق والطقس ورمضان والحج والجنائز',
    },
    categoryIds: [
      'health_sick',
      'knowledge_provision',
      'weather_seasons',
      'ramadan_hajj',
      'funeral_graveyard',
    ],
  },
];
