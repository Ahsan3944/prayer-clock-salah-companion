import { SupportedLanguage } from '../types';

export interface EducationUiStrings {
  heading: string;
  subtitle: string;
  allCategories: string;
  backToEducation: string;
  backToCategory: string;
  searchPlaceholder: string;
  clearSearch: string;
  filterLabel: string;
  filterAll: string;
  filterAvailable: string;
  filterPending: string;
  filterWithAudio: string;
  clearFilters: string;
  noResults: string;
  itemsReadyLabel: string;
  itemsPendingLabel: string;
  statusAvailable: string;
  statusPending: string;
  statusRefLinked: string;
  audioVerifiedQuran: string;
  audioVerifiedHuman: string;
  audioUnavailable: string;
  audioTimingUnavailable: string;
  audioLoading: string;
  audioError: string;
  playLabel: string;
  pauseLabel: string;
  stopLabel: string;
  repeatLabel: string;
  repeatOnLabel: string;
  seekLabel: string;
  originalArabicLabel: string;
  transliterationLabel: string;
  meaningLabel: string;
  explanationLabel: string;
  situationLabel: string;
  whatToSayLabel: string;
  howToReplyLabel: string;
  whenToReciteLabel: string;
  howToReciteLabel: string;
  virtueLabel: string;
  sourceLabel: string;
  gradedByLabel: string;
  verifySourceLabel: string;
  openInDuaLibrary: string;
  countInTasbih: string;
  saveLabel: string;
  savedLabel: string;
  expandLabel: string;
  collapseLabel: string;
  pendingCardTitle: string;
  pendingCardBody: string;
  kalimaDisclaimerTitle: string;
  kalimaDisclaimerBody: string;
  badgeTraditionalCompilation: string;
  badgeQuran: string;
  badgeHadith: string;
  badgeNarrated: string;
  badgeEtiquette: string;
  badgePermissible: string;
  badgeMawqufAthar: string;
  badgeWeakNote: string;
  badgeMadhhabRuling: string;
  duaRequestHonestyNote: string;
  fontSizeLabel: string;
  loadingVerses: string;
  versesLoadError: string;
  retryLabel: string;
  ayahRangeLabel: string;
  reciterLabel: string;
  verifiedAudioFootnote: string;
  educationAudioNote: string;
  // Phase 2 additions
  shortSurahsToggle: string;
  allSurahsToggle: string;
  allSurahsCountLabel: string;
  requiredRecitationBadge: string;
  optionalSurahBadge: string;
  livePrayerTimesTitle: string;
  livePrayerTimesOpenHome: string;
  livePrayerTimesSchoolLabel: string;
  livePrayerTimesMethodLabel: string;
  livePrayerTimesPrayerCol: string;
  livePrayerTimesStartCol: string;
  livePrayerTimesEndCol: string;
  livePrayerTimesUnavailable: string;
  hijriStarsLegendTitle: string;
  hijriStarsLegendBody: string;
  gradingNoteLabel: string;
  schoolNoteLabel: string;
  keyPointsLabel: string;
  tableHeadingLabel: string;
  referencesLabel: string;
  relatedDuasLabel: string;
  amalTitle: string;
  amalSubtitle: string;
  amalDisclaimerTitle: string;
  amalDisclaimerBody: string;
  amalOpenLabel: string;
  amalBackLabel: string;
  amalAllThemes: string;
  // Owner Review additions
  purdahParentTitle: string;
  purdahParentSubtitle: string;
  purityParentTitle: string;
  purityParentSubtitle: string;
  linkedEducationLabel: string;
  reviewedWithNoteLabel: string;
}

export const EDUCATION_UI_STRINGS: Record<SupportedLanguage, EducationUiStrings> = {
  en: {
    heading: 'Islamic Education',
    subtitle: 'Structured learning for Kalima, Purity, Salah, Duas, Surahs, Fasting, Qurbani & Rights',
    allCategories: 'All Categories',
    backToEducation: 'Back to Education',
    backToCategory: 'Back to Category',
    searchPlaceholder: 'Search lessons, all 114 surahs, topics, or references...',
    clearSearch: 'Clear Search',
    filterLabel: 'Filter',
    filterAll: 'All',
    filterAvailable: 'Available',
    filterPending: 'Pending',
    filterWithAudio: 'With Audio',
    clearFilters: 'Clear Filters',
    noResults: 'No matching education items found. Try another word or clear filters.',
    itemsReadyLabel: 'available',
    itemsPendingLabel: 'pending',
    statusAvailable: 'Available',
    statusPending: 'Pending',
    statusRefLinked: 'Dua Reference',
    audioVerifiedQuran: 'Verified Quran Recitation',
    audioVerifiedHuman: 'Verified Human Recording',
    audioUnavailable: 'Audio not yet available',
    audioTimingUnavailable: 'Verse timing unavailable for this track',
    audioLoading: 'Loading audio...',
    audioError: 'Could not load audio. Please check your connection and retry.',
    playLabel: 'Play',
    pauseLabel: 'Pause',
    stopLabel: 'Stop',
    repeatLabel: 'Repeat',
    repeatOnLabel: 'Repeating',
    seekLabel: 'Seek audio position',
    originalArabicLabel: 'Original Arabic',
    transliterationLabel: 'Transliteration',
    meaningLabel: 'Meaning',
    explanationLabel: 'Explanation',
    situationLabel: 'Situation',
    whatToSayLabel: 'What to Say',
    howToReplyLabel: 'How to Reply',
    whenToReciteLabel: 'When to Recite',
    howToReciteLabel: 'How to Recite',
    virtueLabel: 'Narrated Virtue',
    sourceLabel: 'Source',
    gradedByLabel: 'Graded By',
    verifySourceLabel: 'Verify Source',
    openInDuaLibrary: 'Open in Dua Library',
    countInTasbih: 'Count in Tasbih',
    saveLabel: 'Save',
    savedLabel: 'Saved',
    expandLabel: 'Expand section',
    collapseLabel: 'Collapse section',
    pendingCardTitle: 'Content Pending Source Review',
    pendingCardBody:
      'This learning slot is reserved for scholarly verification. Verified Arabic text, localized meaning, references, and any licensed audio will be added only after source review.',
    kalimaDisclaimerTitle: 'Classification Note — Traditional Learning Compilation',
    kalimaDisclaimerBody:
      'The commonly taught Six Kalimas come from a South Asian pedagogical tradition compiled to help beginners learn core beliefs and dhikr. They are NOT a single authenticated hadith compilation, and memorizing all six in this sequence is NOT an individual obligation.',
    badgeTraditionalCompilation: 'Traditional Compilation',
    badgeQuran: 'Quran',
    badgeHadith: 'Sahih / Hadith',
    badgeNarrated: 'Narrated Practice',
    badgeEtiquette: 'Etiquette',
    badgePermissible: 'Permissible Expression',
    badgeMawqufAthar: 'Mawquf / Athar',
    badgeWeakNote: 'Weak-Link Note',
    badgeMadhhabRuling: 'Fiqh / Madhhab Note',
    duaRequestHonestyNote:
      'Note: No single fixed wording is mandated when replying to a Dua request; BarakAllahu fik and sincere Dua in absence are narrated good practices.',
    fontSizeLabel: 'Arabic text size',
    loadingVerses: 'Loading verified Quran verses...',
    versesLoadError: 'Could not load verses right now. Check your connection or try again.',
    retryLabel: 'Retry',
    ayahRangeLabel: 'Verses',
    reciterLabel: 'Reciter',
    verifiedAudioFootnote: 'Only verified licensed Quran recitations or allowed human recordings are played here. Device TTS is never labeled as Quran or Arabic recitation.',
    educationAudioNote: 'Verified human Arabic recording for this lesson is not yet available.',
    shortSurahsToggle: 'Short Surahs (103–114)',
    allSurahsToggle: 'All 114 Surahs',
    allSurahsCountLabel: 'Canonical Surahs 1–114',
    requiredRecitationBadge: 'Required in Salah',
    optionalSurahBadge: 'Optional Surah',
    livePrayerTimesTitle: "Today's Local Prayer Windows",
    livePrayerTimesOpenHome: 'Open Full Prayer Clock',
    livePrayerTimesSchoolLabel: 'Asr School',
    livePrayerTimesMethodLabel: 'Calculation',
    livePrayerTimesPrayerCol: 'Prayer',
    livePrayerTimesStartCol: 'Start',
    livePrayerTimesEndCol: 'Window End',
    livePrayerTimesUnavailable: 'Open Home to load today’s local prayer timings.',
    hijriStarsLegendTitle: 'Navigation Guide Note',
    hijriStarsLegendBody:
      'Any 1–3 star markers shown beside Hijri months are strictly reading-navigation highlights for well-known documented occasions — NOT an invented ranking of religious reward.',
    gradingNoteLabel: 'Verification & Grading Note',
    schoolNoteLabel: 'School / Madhhab Differences',
    keyPointsLabel: 'Structured Summary',
    tableHeadingLabel: 'Reference Table',
    referencesLabel: 'Primary References',
    relatedDuasLabel: 'Related Canonical Duas',
    amalTitle: 'Amal (Daily Practices & Supplications)',
    amalSubtitle: 'Sourced duas & remembrance organized by life need',
    amalDisclaimerTitle: 'Honest Guidance — No Guaranteed Outcomes',
    amalDisclaimerBody:
      'These entries cross-reference authentic Duas and general remembrance for sincere prayer alongside lawful effort. No guaranteed wealth, honor, debt payoff, or protection is promised, and no invented counts or rituals are attached.',
    amalOpenLabel: 'Open Amal',
    amalBackLabel: 'Back to Dua Categories',
    amalAllThemes: 'All Themes',
    purdahParentTitle: 'Purdah & Modesty (পর্দা)',
    purdahParentSubtitle: 'Clothing, awrah, lowering the gaze, privacy, guest conduct & humility (shown above Purity)',
    purityParentTitle: 'Purity (পবিত্রতা)',
    purityParentSubtitle: 'Pak/Napak, removing impurity, cleanliness, Ghusl, Wudu, Tayammum & Masah',
    linkedEducationLabel: 'Related Lessons & Guides',
    reviewedWithNoteLabel: 'Attribution Note (See Explanation)',
  },
  bn: {
    heading: 'ইসলামী শিক্ষা',
    subtitle: 'কালিমা, পবিত্রতা, নামাজ, দুআ, সূরা, রোজা, কোরবানি ও হকের সুবিন্যস্ত শিক্ষা',
    allCategories: 'সকল বিভাগ',
    backToEducation: 'শিক্ষা তালিকায় ফিরুন',
    backToCategory: 'বিভাগে ফিরুন',
    searchPlaceholder: 'পাঠ, ১১৪ সূরা, বিষয় বা রেফারেন্স খুঁজুন...',
    clearSearch: 'অনুসন্ধান মুছুন',
    filterLabel: 'ফিল্টার',
    filterAll: 'সব',
    filterAvailable: 'উপলব্ধ',
    filterPending: 'অপেক্ষমাণ',
    filterWithAudio: 'অডিওসহ',
    clearFilters: 'ফিল্টার মুছুন',
    noResults: 'কোনো মিল থাকা পাঠ পাওয়া যায়নি। অন্য শব্দ লিখে বা ফিল্টার মুছে চেষ্টা করুন।',
    itemsReadyLabel: 'টি উপলব্ধ',
    itemsPendingLabel: 'টি অপেক্ষমাণ',
    statusAvailable: 'উপলব্ধ',
    statusPending: 'অপেক্ষমাণ',
    statusRefLinked: 'দুআ রেফারেন্স',
    audioVerifiedQuran: 'যাচাইকৃত কুরআন তিলাওয়াত',
    audioVerifiedHuman: 'যাচাইকৃত মানব রেকর্ডিং',
    audioUnavailable: 'অডিও এখনো উপলব্ধ নয়',
    audioTimingUnavailable: 'এই রেকর্ডিংয়ে আয়াত টাইমিং উপলব্ধ নয়',
    audioLoading: 'অডিও লোড হচ্ছে...',
    audioError: 'অডিও লোড করা যায়নি। ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।',
    playLabel: 'চালান',
    pauseLabel: 'বিরতি',
    stopLabel: 'বন্ধ',
    repeatLabel: 'পুনরাবৃত্তি',
    repeatOnLabel: 'পুনরাবৃত্তি চালু',
    seekLabel: 'অডিও অবস্থান পরিবর্তন',
    originalArabicLabel: 'মূল আরবি',
    transliterationLabel: 'উচ্চারণ',
    meaningLabel: 'অর্থ',
    explanationLabel: 'ব্যাখ্যা',
    situationLabel: 'পরিস্থিতি',
    whatToSayLabel: 'কী বলবেন',
    howToReplyLabel: 'উত্তরে কী বলবেন',
    whenToReciteLabel: 'কখন পড়বেন',
    howToReciteLabel: 'কীভাবে পড়বেন',
    virtueLabel: 'বর্ণিত ফজিলত',
    sourceLabel: 'উৎস',
    gradedByLabel: 'যাচাইকারী',
    verifySourceLabel: 'উৎস যাচাই করুন',
    openInDuaLibrary: 'দুআ বিভাগে খুলুন',
    countInTasbih: 'তাসবীহে গণনা করুন',
    saveLabel: 'সংরক্ষণ',
    savedLabel: 'সংরক্ষিত',
    expandLabel: 'বিভাগ খুলুন',
    collapseLabel: 'বিভাগ বন্ধ করুন',
    pendingCardTitle: 'তথ্যসূত্র যাচাই অপেক্ষমাণ',
    pendingCardBody:
      'এই পাঠটি আলেমদের উৎস যাচাইয়ের জন্য সংরক্ষিত রাখা হয়েছে। নির্ভরযোগ্য উৎস নিশ্চিত হওয়ার পরই যাচাইকৃত আরবি পাঠ, বাংলা অর্থ, রেফারেন্স এবং অনুমোদিত অডিও যুক্ত করা হবে।',
    kalimaDisclaimerTitle: 'শ্রেণিবিন্যাস নোট — প্রচলিত শিক্ষা সংকলন',
    kalimaDisclaimerBody:
      'প্রচলিত ছয় কালিমা দক্ষিণ এশিয়ার ঐতিহ্যগত শিক্ষাক্রমের একটি সংকলন, যা নতুন শিক্ষার্থীদের মৌলিক আকীদা ও যিকির শেখানোর জন্য সাজানো হয়েছে। এগুলো কোনো একক সহীহ হাদীস সংকলন নয় এবং ক্রমানুসারে ছয়টি মুখস্থ করা প্রত্যেকের ওপর আলাদাভাবে ফরজ নয়।',
    badgeTraditionalCompilation: 'ঐতিহ্যগত সংকলন',
    badgeQuran: 'কুরআন',
    badgeHadith: 'সহীহ / হাদীস',
    badgeNarrated: 'বর্ণিত আমল',
    badgeEtiquette: 'আদব',
    badgePermissible: 'অনুমোদিত অভিব্যক্তি',
    badgeMawqufAthar: 'মাওকূফ / আসার',
    badgeWeakNote: 'দুর্বল সূত্র নোট',
    badgeMadhhabRuling: 'ফিকহ / মাযহাব নোট',
    duaRequestHonestyNote:
      'দ্রষ্টব্য: কেউ দুআ চাইলে কোনো একক নির্ধারিত উত্তর বাধ্যতামূলক নয়; বারাকাল্লাহু ফীক বলা এবং অগোচরে আন্তরিক দুআ করা বর্ণিত উত্তম আমল।',
    fontSizeLabel: 'আরবি লেখার আকার',
    loadingVerses: 'যাচাইকৃত কুরআনের আয়াত লোড হচ্ছে...',
    versesLoadError: 'আয়াতগুলো এখন লোড করা যায়নি। সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।',
    retryLabel: 'আবার চেষ্টা করুন',
    ayahRangeLabel: 'আয়াত',
    reciterLabel: 'ক্বারী',
    verifiedAudioFootnote: 'এখানে কেবল যাচাইকৃত কুরআন তিলাওয়াত বা অনুমোদিত মানব রেকর্ডিং চালানো হয়। ডিভাইস TTS-কে কখনোই কুরআন বা আরবি তিলাওয়াত হিসেবে দেখানো হয় না।',
    educationAudioNote: 'এই পাঠের যাচাইকৃত মানব আরবি অডিও রেকর্ডিং এখনো উপলব্ধ নয়।',
    shortSurahsToggle: 'ছোট সূরাসমূহ (১০৩–১১৪)',
    allSurahsToggle: 'সকল ১১৪ সূরা',
    allSurahsCountLabel: 'ক্রমিক সূরা ১–১১৪',
    requiredRecitationBadge: 'নামাজে আবশ্যক',
    optionalSurahBadge: 'ঐচ্ছিক সূরা',
    livePrayerTimesTitle: 'আজকের স্থানীয় নামাজের সময়সীমা',
    livePrayerTimesOpenHome: 'পূর্ণ নামাজ ঘড়ি খুলুন',
    livePrayerTimesSchoolLabel: 'আসর মাযহাব',
    livePrayerTimesMethodLabel: 'হিসাব পদ্ধতি',
    livePrayerTimesPrayerCol: 'নামাজ',
    livePrayerTimesStartCol: 'শুরু',
    livePrayerTimesEndCol: 'শেষ',
    livePrayerTimesUnavailable: 'আজকের স্থানীয় সময় দেখতে হোম পেজ খুলুন।',
    hijriStarsLegendTitle: 'পড়ার সুবিধার্থে নোট',
    hijriStarsLegendBody:
      'হিজরি মাসের পাশে দেখানো ১–৩ তারকা কেবল সুপরিচিত দলিলভিত্তিক উপলক্ষগুলো সহজে খুঁজে পাওয়ার নির্দেশিকা — এটি সওয়াবের কোনো মনগড়া স্তরবিন্যাস নয়।',
    gradingNoteLabel: 'তথ্যসূত্র ও মানদণ্ড নোট',
    schoolNoteLabel: 'মাযহাবগত মতপার্থক্য',
    keyPointsLabel: 'মূল সারসংক্ষেপ',
    tableHeadingLabel: 'রেফারেন্স ছক',
    referencesLabel: 'প্রাথমিক তথ্যসূত্র',
    relatedDuasLabel: 'সংশ্লিষ্ট মূল দুআসমূহ',
    amalTitle: 'আমল (দৈনন্দিন আমল ও দুআ)',
    amalSubtitle: 'জীবনের প্রয়োজন অনুযায়ী প্রামাণিক দুআ ও যিকির',
    amalDisclaimerTitle: 'স্বচ্ছ নির্দেশনা — কোনো নিশ্চিত ফলাফলের দাবি নয়',
    amalDisclaimerBody:
      'এখানে বৈধ চেষ্টার পাশাপাশি আন্তরিক দুআর জন্য প্রামাণিক দুআ ও সাধারণ যিকির সংযুক্ত করা হয়েছে। নিশ্চিত ধন-সম্পদ, সম্মান, ঋণমুক্তি বা সুরক্ষার কোনো মনগড়া প্রতিশ্রুতি বা বানানো সংখ্যা এতে নেই।',
    amalOpenLabel: 'আমল খুলুন',
    amalBackLabel: 'দুআ বিভাগে ফিরুন',
    amalAllThemes: 'সকল বিষয়',
    purdahParentTitle: 'পর্দা ও শালীনতা',
    purdahParentSubtitle: 'নারী-পুরুষের পোশাক, সতর, দৃষ্টি, গোপনীয়তা, মেহমানদারি ও বিনয়',
    purityParentTitle: 'পবিত্রতা',
    purityParentSubtitle: 'পাক-নাপাক, নাপাকি দূর করা, পরিচ্ছন্নতা, গোসল, ওজু, তায়াম্মুম ও মাসেহ',
    linkedEducationLabel: 'সম্পর্কিত পাঠ ও নির্দেশিকা',
    reviewedWithNoteLabel: 'সূত্র ও মানদণ্ড নোট (ব্যাখ্যা দেখুন)',
  },
  hi: {
    heading: 'इस्लामी शिक्षा',
    subtitle: 'कलिमा, पाकीज़गी, नमाज़, दुआएँ, सूरह, रोज़ा, क़ुर्बानी और हक़ की व्यवस्थित शिक्षा',
    allCategories: 'सभी श्रेणियां',
    backToEducation: 'शिक्षा सूची पर लौटें',
    backToCategory: 'श्रेणी पर लौटें',
    searchPlaceholder: 'पाठ, सभी 114 सूरह, विषय या संदर्भ खोजें...',
    clearSearch: 'खोज साफ़ करें',
    filterLabel: 'फ़िल्टर',
    filterAll: 'सभी',
    filterAvailable: 'उपलब्ध',
    filterPending: 'लंबित',
    filterWithAudio: 'ऑडियो सहित',
    clearFilters: 'फ़िल्टर साफ़ करें',
    noResults: 'कोई मिलान वाला पाठ नहीं मिला। दूसरा शब्द आज़माएं या फ़िल्टर हटाएं।',
    itemsReadyLabel: 'उपलब्ध',
    itemsPendingLabel: 'लंबित',
    statusAvailable: 'उपलब्ध',
    statusPending: 'लंबित',
    statusRefLinked: 'दुआ संदर्भ',
    audioVerifiedQuran: 'सत्यापित क़ुरआन तिलावत',
    audioVerifiedHuman: 'सत्यापित मानव रिकॉर्डिंग',
    audioUnavailable: 'ऑडियो अभी उपलब्ध नहीं है',
    audioTimingUnavailable: 'इस रिकॉर्डिंग के लिए आयत टाइमिंग उपलब्ध नहीं है',
    audioLoading: 'ऑडियो लोड हो रहा है...',
    audioError: 'ऑडियो लोड नहीं हो सका। कनेक्शन जांचकर पुनः प्रयास करें।',
    playLabel: 'चलाएं',
    pauseLabel: 'रोकें',
    stopLabel: 'बंद',
    repeatLabel: 'दोहराएं',
    repeatOnLabel: 'दोहराना चालू',
    seekLabel: 'ऑडियो स्थिति बदलें',
    originalArabicLabel: 'मूल अरबी',
    transliterationLabel: 'उच्चारण',
    meaningLabel: 'अर्थ',
    explanationLabel: 'व्याख्या',
    situationLabel: 'परिस्थिति',
    whatToSayLabel: 'क्या कहें',
    howToReplyLabel: 'जवाब में क्या कहें',
    whenToReciteLabel: 'कब पढ़ें',
    howToReciteLabel: 'कैसे पढ़ें',
    virtueLabel: 'वर्णित फ़ज़ीलत',
    sourceLabel: 'स्रोत',
    gradedByLabel: 'सत्यापनकर्ता',
    verifySourceLabel: 'स्रोत सत्यापित करें',
    openInDuaLibrary: 'दुआ विभाग में खोलें',
    countInTasbih: 'तस्बीह में गिनें',
    saveLabel: 'सहेजें',
    savedLabel: 'सहेजा गया',
    expandLabel: 'अनुभाग खोलें',
    collapseLabel: 'अनुभाग बंद करें',
    pendingCardTitle: 'स्रोत समीक्षा लंबित',
    pendingCardBody:
      'यह पाठ विद्वानों की स्रोत समीक्षा के लिए सुरक्षित है। समीक्षा पूरी होने के बाद सत्यापित अरबी पाठ, अर्थ, संदर्भ और अनुमत ऑडियो जोड़ा जाएगा।',
    kalimaDisclaimerTitle: 'वर्गीकरण नोट — पारंपरिक शिक्षा संकलन',
    kalimaDisclaimerBody:
      'प्रचलित छह कलिमे दक्षिण एशिया की पारंपरिक शिक्षण शैली से संकलित हैं। ये किसी एकल प्रमाणित हदीस संकलन का हिस्सा नहीं हैं और न ही इस क्रम में छहों याद करना अलग से फ़र्ज़ है।',
    badgeTraditionalCompilation: 'पारंपरिक संकलन',
    badgeQuran: 'क़ुरआन',
    badgeHadith: 'सहीह / हदीस',
    badgeNarrated: 'वर्णित अमल',
    badgeEtiquette: 'आदाब',
    badgePermissible: 'जायज़ जुमला',
    badgeMawqufAthar: 'मौक़ूफ़ / असर',
    badgeWeakNote: 'कमज़ोर कड़ी नोट',
    badgeMadhhabRuling: 'फ़िक़्ह / मज़हब नोट',
    duaRequestHonestyNote:
      'नोट: दुआ के अनुरोध पर कोई एक तयशुदा जवाब अनिवार्य नहीं है; बारकल्लाहु फ़ीक और ग़ैर-मौजूदगी में दुआ करना अच्छा अमल है।',
    fontSizeLabel: 'अरबी टेक्स्ट आकार',
    loadingVerses: 'सत्यापित क़ुरआन आयतें लोड हो रही हैं...',
    versesLoadError: 'आयतें अभी लोड नहीं हो सकीं। कृपया पुनः प्रयास करें।',
    retryLabel: 'पुनः प्रयास करें',
    ayahRangeLabel: 'आयतें',
    reciterLabel: 'क़ारी',
    verifiedAudioFootnote: 'यहाँ केवल सत्यापित क़ुरआन तिलावत या अनुमत मानव रिकॉर्डिंग चलाई जाती है। डिवाइस TTS को कभी भी क़ुरआन या अरबी तिलावत नहीं कहा जाता।',
    educationAudioNote: 'इस पाठ के लिए सत्यापित मानव अरबी ऑडियो अभी उपलब्ध नहीं है।',
    shortSurahsToggle: 'छोटी सूरतें (103–114)',
    allSurahsToggle: 'सभी 114 सूरह',
    allSurahsCountLabel: 'क्रमिक सूरह 1–114',
    requiredRecitationBadge: 'नमाज़ में ज़रूरी',
    optionalSurahBadge: 'वैकल्पिक सूरह',
    livePrayerTimesTitle: 'आज के स्थानीय नमाज़ के समय',
    livePrayerTimesOpenHome: 'पूर्ण नमाज़ घड़ी खोलें',
    livePrayerTimesSchoolLabel: 'अस्र मज़हब',
    livePrayerTimesMethodLabel: 'गणना विधि',
    livePrayerTimesPrayerCol: 'नमाज़',
    livePrayerTimesStartCol: 'शुरू',
    livePrayerTimesEndCol: 'समाप्त',
    livePrayerTimesUnavailable: 'आज के स्थानीय समय देखने के लिए होम खोलें।',
    hijriStarsLegendTitle: 'पठन मार्गदर्शन नोट',
    hijriStarsLegendBody:
      'हिजरी महीनों के पास दिखाए गए 1–3 तारे केवल प्रचलित दस्तावेज़ी अवसरों को खोजने में मदद के लिए हैं — यह सवाब की कोई रैंकिंग नहीं है।',
    gradingNoteLabel: 'सत्यापन और दर्जा नोट',
    schoolNoteLabel: 'मज़हब संबंधी अंतर',
    keyPointsLabel: 'मुख्य सारांश',
    tableHeadingLabel: 'संदर्भ तालिका',
    referencesLabel: 'प्राथमिक संदर्भ',
    relatedDuasLabel: 'संबंधित मुख्य दुआएँ',
    amalTitle: 'अमल (दैनिक अमल व दुआएँ)',
    amalSubtitle: 'जीवन की ज़रूरत के अनुसार प्रमाणित दुआएँ व ज़िक्र',
    amalDisclaimerTitle: 'ईमानदार मार्गदर्शन — निश्चित फल का दावा नहीं',
    amalDisclaimerBody:
      'ये प्रविष्टियाँ जायज़ कोशिश के साथ सच्ची दुआ के लिए प्रामाणिक दुआओं को जोड़ती हैं। धन, सम्मान, क़र्ज़ मुक्ति या हिफ़ाज़त का कोई निश्चित वादा या गढ़ी हुई गिनती इसमें नहीं है।',
    amalOpenLabel: 'अमल खोलें',
    amalBackLabel: 'दुआ श्रेणियों पर लौटें',
    amalAllThemes: 'सभी विषय',
    purdahParentTitle: 'पर्दा और शालीनता',
    purdahParentSubtitle: 'पोशाक, सतर, निगाह, निजता, मेहमाननवाज़ी व विनम्रता',
    purityParentTitle: 'पाकीज़गी (तहारत)',
    purityParentSubtitle: 'पाक-नापाक, सफ़ाई, ग़ुस्ल, वुज़ू, तयम्मुम और मसह',
    linkedEducationLabel: 'संबंधित पाठ और मार्गदर्शन',
    reviewedWithNoteLabel: 'संदर्भ नोट (व्याख्या देखें)',
  },
  ur: {
    heading: 'اسلامی تعلیم',
    subtitle: 'کلمہ، طہارت، نماز، دعائیں، سورتیں، روزہ، قربانی اور حقوق کی منظم تعلیم',
    allCategories: 'تمام اقسام',
    backToEducation: 'تعلیمی فہرست پر واپس',
    backToCategory: 'زمرے پر واپس',
    searchPlaceholder: 'سبق، تمام 114 سورتیں، موضوع یا حوالہ تلاش کریں...',
    clearSearch: 'تلاش صاف کریں',
    filterLabel: 'فلٹر',
    filterAll: 'سب',
    filterAvailable: 'دستیاب',
    filterPending: 'زیرِ التواء',
    filterWithAudio: 'آڈیو سمیت',
    clearFilters: 'فلٹر صاف کریں',
    noResults: 'کوئی مطابقت رکھنے والا سبق نہیں ملا۔ دوسرا لفظ آزمائیں یا فلٹر صاف کریں۔',
    itemsReadyLabel: 'دستیاب',
    itemsPendingLabel: 'زیرِ التواء',
    statusAvailable: 'دستیاب',
    statusPending: 'زیرِ التواء',
    statusRefLinked: 'دعا حوالہ',
    audioVerifiedQuran: 'تصدیق شدہ تلاوتِ قرآن',
    audioVerifiedHuman: 'تصدیق شدہ انسانی ریکارڈنگ',
    audioUnavailable: 'آڈیو ابھی دستیاب نہیں',
    audioTimingUnavailable: 'اس ریکارڈنگ کے لیے آیت ٹائمنگ دستیاب نہیں',
    audioLoading: 'آڈیو لوڈ ہو رہا ہے...',
    audioError: 'آڈیو لوڈ نہ ہو سکا۔ کنکشن چیک کر کے دوبارہ کوشش کریں۔',
    playLabel: 'چلائیں',
    pauseLabel: 'وقفہ',
    stopLabel: 'بند',
    repeatLabel: 'دہرائیں',
    repeatOnLabel: 'تکرار فعال',
    seekLabel: 'آڈیو مقام تبدیل کریں',
    originalArabicLabel: 'اصل عربی',
    transliterationLabel: 'تلفظ',
    meaningLabel: 'مفہوم',
    explanationLabel: 'وضاحت',
    situationLabel: 'موقع',
    whatToSayLabel: 'کیا کہیں',
    howToReplyLabel: 'جواب میں کیا کہیں',
    whenToReciteLabel: 'کب پڑھیں',
    howToReciteLabel: 'کیسے پڑھیں',
    virtueLabel: 'مروی فضیلت',
    sourceLabel: 'ماخذ',
    gradedByLabel: 'تحقیق',
    verifySourceLabel: 'حوالہ چیک کریں',
    openInDuaLibrary: 'دعا سیکشن میں کھولیں',
    countInTasbih: 'تسبیح میں شمار کریں',
    saveLabel: 'محفوظ کریں',
    savedLabel: 'محفوظ شدہ',
    expandLabel: 'حصہ کھولیں',
    collapseLabel: 'حصہ بند کریں',
    pendingCardTitle: 'ماخذ کی جانچ زیرِ التواء',
    pendingCardBody:
      'یہ سبق مستند ماخذ کی تصدیق کے لیے محفوظ ہے۔ تصدیق کے بعد عربی متن، ترجمہ، حوالہ اور مجاز آڈیو شامل کیا جائے گا۔',
    kalimaDisclaimerTitle: 'درجہ بندی نوٹ — روایتی تعلیمی مجموعہ',
    kalimaDisclaimerBody:
      'معروف چھ کلمے جنوبی ایشیا کے روایتی تعلیمی نصاب کا مجموعہ ہیں۔ یہ کسی ایک واحد حدیث کا مجموعہ نہیں اور نہ اس ترتیب سے چھوں کو یاد کرنا الگ فرض ہے۔',
    badgeTraditionalCompilation: 'روایتی مجموعہ',
    badgeQuran: 'قرآن',
    badgeHadith: 'صحیح / حدیث',
    badgeNarrated: 'مروی عمل',
    badgeEtiquette: 'آداب',
    badgePermissible: 'جائز کلمہ',
    badgeMawqufAthar: 'موقوف / اثر',
    badgeWeakNote: 'ضعیف نسبت نوٹ',
    badgeMadhhabRuling: 'فقہ / مذہب نوٹ',
    duaRequestHonestyNote:
      'نوٹ: دعا کی درخواست کے جواب میں کوئی ایک متعین لفظ لازم نہیں؛ بارک اللہ فیک کہنا اور غائبانہ دعا کرنا مسنون حسنِ عمل ہے۔',
    fontSizeLabel: 'عربی متن کا سائز',
    loadingVerses: 'تصدیق شدہ قرآنی آیات لوڈ ہو رہی ہیں...',
    versesLoadError: 'آیات ابھی لوڈ نہیں ہو سکیں۔ براہِ کرم دوبارہ کوشش کریں۔',
    retryLabel: 'دوبارہ کوشش کریں',
    ayahRangeLabel: 'آیات',
    reciterLabel: 'قاری',
    verifiedAudioFootnote: 'یہاں صرف تصدیق شدہ تلاوتِ قرآن یا مجاز انسانی ریکارڈنگ چلائی جاتی ہے۔ ڈیوائس TTS کو کبھی بھی قرآن یا عربی تلاوت نہیں کہا جاتا۔',
    educationAudioNote: 'اس سبق کے لیے تصدیق شدہ انسانی عربی آڈیو ابھی دستیاب نہیں۔',
    shortSurahsToggle: 'مختصر سورتیں (103–114)',
    allSurahsToggle: 'تمام 114 سورتیں',
    allSurahsCountLabel: 'ترتیبی سورتیں 1–114',
    requiredRecitationBadge: 'نماز میں لازم',
    optionalSurahBadge: 'اختیاری سورت',
    livePrayerTimesTitle: 'آج کے مقامی اوقاتِ نماز',
    livePrayerTimesOpenHome: 'مکمل نماز گھڑی کھولیں',
    livePrayerTimesSchoolLabel: 'عصر مسلک',
    livePrayerTimesMethodLabel: 'طریقۂ حساب',
    livePrayerTimesPrayerCol: 'نماز',
    livePrayerTimesStartCol: 'آغاز',
    livePrayerTimesEndCol: 'اختتام',
    livePrayerTimesUnavailable: 'آج کے مقامی اوقات دیکھنے کے لیے ہوم کھولیں۔',
    hijriStarsLegendTitle: 'مطالعہ رہنمائی نوٹ',
    hijriStarsLegendBody:
      'ہجری مہینوں کے ساتھ دیے گئے 1–3 ستارے محض معلوم مستند مواقع تک آسان رسائی کی نشانی ہیں — ثواب کی کوئی من گھڑت درجہ بندی نہیں۔',
    gradingNoteLabel: 'تحقیق و درجہ نوٹ',
    schoolNoteLabel: 'فقہی مذاہب کا فرق',
    keyPointsLabel: 'بنیادی خلاصہ',
    tableHeadingLabel: 'حوالہ جدول',
    referencesLabel: 'بنیادی حوالے',
    relatedDuasLabel: 'متعلقہ اصل دعائیں',
    amalTitle: 'اعمال (روزمرہ عمل و دعائیں)',
    amalSubtitle: 'زندگی کی ضرورت کے مطابق مستند دعائیں اور اذکار',
    amalDisclaimerTitle: 'دیانتدار رہنمائی — یقینی نتائج کا دعویٰ نہیں',
    amalDisclaimerBody:
      'یہ حصہ جائز کوشش کے ساتھ خالص دعا کے لیے مستند دعاؤں کو یکجا کرتا ہے۔ دولت، عزت، قرض کی ادائیگی یا حفاظت کی کوئی من گھڑت ضمانت یا خود ساختہ تعداد اس میں شامل نہیں۔',
    amalOpenLabel: 'اعمال کھولیں',
    amalBackLabel: 'دعا اقسام پر واپس',
    amalAllThemes: 'تمام موضوعات',
    purdahParentTitle: 'پردہ اور حیا',
    purdahParentSubtitle: 'لباس، ستر، غضِ بصر، پرائیویسی، ضیافت اور تواضع',
    purityParentTitle: 'طہارت (پاکیزگی)',
    purityParentSubtitle: 'پاک و ناپاک، نجاست کی صفائی، غسل، وضو، تیمم اور مسح',
    linkedEducationLabel: 'متعلقہ اسباق اور رہنمائی',
    reviewedWithNoteLabel: 'نسبت و تحقیق نوٹ (وضاحت دیکھیں)',
  },
  ar: {
    heading: 'التعليم الإسلامي',
    subtitle: 'تعليم منظّم للكلمات والطهارة والصلاة والأدعية والسور والصيام والأضحية والحقوق',
    allCategories: 'جميع الأقسام',
    backToEducation: 'العودة إلى التعليم',
    backToCategory: 'العودة إلى القسم',
    searchPlaceholder: 'ابحث في الدروس أو جميع السور 114 أو المراجع...',
    clearSearch: 'مسح البحث',
    filterLabel: 'تصفية',
    filterAll: 'الكل',
    filterAvailable: 'متاح',
    filterPending: 'قيد المراجعة',
    filterWithAudio: 'مع صوت',
    clearFilters: 'مسح التصفية',
    noResults: 'لا توجد دروس مطابقة. جرّب كلمة أخرى أو امسح التصفية.',
    itemsReadyLabel: 'متاح',
    itemsPendingLabel: 'قيد المراجعة',
    statusAvailable: 'متاح',
    statusPending: 'قيد المراجعة',
    statusRefLinked: 'مرجع دعاء',
    audioVerifiedQuran: 'تلاوة قرآنية موثقة',
    audioVerifiedHuman: 'تسجيل بشري موثق',
    audioUnavailable: 'الصوت غير متاح بعد',
    audioTimingUnavailable: 'توقيت الآيات غير متاح لهذا التسجيل',
    audioLoading: 'جارٍ تحميل الصوت...',
    audioError: 'تعذر تحميل الصوت. تحقق من الاتصال وأعد المحاولة.',
    playLabel: 'تشغيل',
    pauseLabel: 'إيقاف مؤقت',
    stopLabel: 'إيقاف',
    repeatLabel: 'تكرار',
    repeatOnLabel: 'التكرار مفعل',
    seekLabel: 'تحريك موضع الصوت',
    originalArabicLabel: 'النص العربي الأصلي',
    transliterationLabel: 'النطق',
    meaningLabel: 'المعنى',
    explanationLabel: 'الشرح',
    situationLabel: 'الموقف',
    whatToSayLabel: 'ماذا تقول',
    howToReplyLabel: 'كيفية الرد',
    whenToReciteLabel: 'متى يُقال',
    howToReciteLabel: 'كيفية القراءة',
    virtueLabel: 'الفضل المروي',
    sourceLabel: 'المصدر',
    gradedByLabel: 'المُحقق',
    verifySourceLabel: 'التحقق من المصدر',
    openInDuaLibrary: 'فتح في قسم الأدعية',
    countInTasbih: 'العدّ في التسبيح',
    saveLabel: 'حفظ',
    savedLabel: 'محفوظ',
    expandLabel: 'توسيع القسم',
    collapseLabel: 'طي القسم',
    pendingCardTitle: 'المحتوى قيد مراجعة المصادر',
    pendingCardBody:
      'تم حجز هذا الدرس لمراجعة المصادر المعتمدة. سيتم إضافة النص الموثق والمعنى والمراجع وأي صوت مرخص بعد المراجعة.',
    kalimaDisclaimerTitle: 'ملاحظة تصنيفية — تجميع تعليمي تقليدي',
    kalimaDisclaimerBody:
      'الكلمات الست المعروفة جاءت من تقليد تعليمي في جنوب آسيا لتعليم المبتدئين أصول الاعتقاد والذكر، وليست حديثاً نبوياً واحداً ولا يُعد حفظها بهذا الترتيب فرضاً مستقلاً.',
    badgeTraditionalCompilation: 'تجميع تقليدي',
    badgeQuran: 'قرآن',
    badgeHadith: 'صحيح / حديث',
    badgeNarrated: 'عمل مأثور',
    badgeEtiquette: 'آداب',
    badgePermissible: 'عبارة جائزة',
    badgeMawqufAthar: 'موقوف / أثر',
    badgeWeakNote: 'ملاحظة سند ضعيف',
    badgeMadhhabRuling: 'ملاحظة فقهية / مذهب',
    duaRequestHonestyNote:
      'ملاحظة: لا توجد صيغة واجبة واحدة للرد على طلب الدعاء؛ قول «بارك الله فيك» والدعاء بظهر الغيب من المأثور الحسن.',
    fontSizeLabel: 'حجم الخط العربي',
    loadingVerses: 'جارٍ تحميل الآيات القرآنية الموثقة...',
    versesLoadError: 'تعذر تحميل الآيات حالياً. تحقق من الاتصال أو أعد المحاولة.',
    retryLabel: 'إعادة المحاولة',
    ayahRangeLabel: 'الآيات',
    reciterLabel: 'القارئ',
    verifiedAudioFootnote: 'يُشغَّل هنا فقط التلاوة القرآنية المرخصة أو التسجيلات البشرية المسموح بها، ولا يُوصَف نطق الجهاز بأنه قرآن أو تلاوة عربية.',
    educationAudioNote: 'لا يتوفر تسجيل صوتي عربي بشري موثق لهذا الدرس بعد.',
    shortSurahsToggle: 'قصار السور (103–114)',
    allSurahsToggle: 'جميع السور (114)',
    allSurahsCountLabel: 'السور بترتيب المصحف 1–114',
    requiredRecitationBadge: 'ركن في الصلاة',
    optionalSurahBadge: 'سورة مستحبة',
    livePrayerTimesTitle: 'مواقيت الصلاة المحلية اليوم',
    livePrayerTimesOpenHome: 'فتح ساعة الصلاة الكاملة',
    livePrayerTimesSchoolLabel: 'مذهب العصر',
    livePrayerTimesMethodLabel: 'طريقة الحساب',
    livePrayerTimesPrayerCol: 'الصلاة',
    livePrayerTimesStartCol: 'البداية',
    livePrayerTimesEndCol: 'نهاية الوقت',
    livePrayerTimesUnavailable: 'افتح الصفحة الرئيسية لعرض مواقيت اليوم المحلية.',
    hijriStarsLegendTitle: 'ملاحظة دليل القراءة',
    hijriStarsLegendBody:
      'النجوم (1–3) بجانب الأشهر الهجرية هي فقط علامات إرشادية للوصول إلى المناسبات الموثقة، وليست ترتيباً مخترعاً للأجر والثواب.',
    gradingNoteLabel: 'ملاحظة التحقيق والدرجة',
    schoolNoteLabel: 'الفروق بين المذاهب',
    keyPointsLabel: 'ملخص منظّم',
    tableHeadingLabel: 'جدول مرجعي',
    referencesLabel: 'المراجع الأساسية',
    relatedDuasLabel: 'الأدعية المرتبطة',
    amalTitle: 'أعمال اليوم (الأدعية والأذكار)',
    amalSubtitle: 'أدعية مأثورة وأذكار مرتبة حسب الحاجة',
    amalDisclaimerTitle: 'إرشاد أمين — لا وعود مضمونة',
    amalDisclaimerBody:
      'تُحيل هذه القائمة إلى أدعية مأثورة للدعاء الصادق مع الأخذ بالأسباب المشروعة، دون ضمان مال أو جاه أو سداد دين ودون أعداد مخترعة.',
    amalOpenLabel: 'فتح الأعمال',
    amalBackLabel: 'العودة إلى أقسام الأدعية',
    amalAllThemes: 'جميع المواضيع',
    purdahParentTitle: 'الحجاب والحياء',
    purdahParentSubtitle: 'اللباس والعورة وغض البصر والخصوصية والضيافة والتواضع',
    purityParentTitle: 'الطهارة',
    purityParentSubtitle: 'إزالة النجاسة والنظافة والغسل والوضوء والتيمم والمسح',
    linkedEducationLabel: 'دروس وإرشادات مرتبطة',
    reviewedWithNoteLabel: 'ملاحظة التوثيق (راجع الشرح)',
  },
};
