import { LessonClassification, SupportedLanguage } from '../types';

export interface DuaUiStrings {
  tabAmal: string;
  tabDuas: string;
  tabLearn: string;
  tabTasbih: string;
  tabSaved: string;
  browseAllDuasInEducation: string;
  optionalPracticeBadge: string;
  savedFilterAll: string;
  savedFilterAmal: string;
  savedFilterEducation: string;
  savedFilterTasbih: string;
  moveUpLabel: string;
  moveDownLabel: string;
  dragReorderHint: string;
  removeSavedLabel: string;
  sourceAmal: string;
  sourceEducation: string;
  sourceTasbih: string;
  sourceDua: string;
  searchPlaceholder: string;
  categoriesHeading: string;
  gridView: string;
  listView: string;
  itemsCount: string;
  postSalahQuickLabel: string;
  postSalahQuickSub: string;
  startBtn: string;
  routinesHeading: string;
  routineMorning: string;
  routineEvening: string;
  routineBedtime: string;
  routinePostSalah: string;
  recentlyRead: string;
  continueReading: string;
  favoritesHeading: string;
  noFavorites: string;
  noRecent: string;
  noSearchResults: string;
  clearSearch: string;
  allCategories: string;
  backToCategories: string;
  whenToRecite: string;
  howToRecite: string;
  explanationLabel: string;
  virtueLabel: string;
  sourceLabel: string;
  referenceLabel: string;
  gradeLabel: string;
  gradedByLabel: string;
  openSourceLink: string;
  countInTasbih: string;
  copyFullWithSource: string;
  showTransliteration: string;
  showMeaning: string;
  showExplanation: string;
  focusReading: string;
  exitFocus: string;
  listenTranslation: string;
  stopAudio: string;
  deviceVoiceBadge: string;
  arabicAudioNote: string;
  repeatByCountLabel: string;
  noAudioRecordingYet: string;
  relatedDuas: string;
  methodVariantA: string;
  methodVariantB: string;
  // Learn tab
  learnSubtitle: string;
  situationLabel: string;
  whatToSayLabel: string;
  howToReplyLabel: string;
  guidanceLabel: string;
  allTopics: string;
  topicGreetings: string;
  topicDailyManners: string;
  topicTravel: string;
  topicHygieneHome: string;
  topicWorshipQuran: string;
  topicRelationships: string;
  topicHardshipMercy: string;
  classQuranic: string;
  classProphetic: string;
  classNarrated: string;
  classEtiquette: string;
  classPermissible: string;
  // Tasbih tab
  tasbihTitle: string;
  tasbihSubtitle: string;
  selectPresetLabel: string;
  customCountLabel: string;
  openFreeTasbih: string;
  vibrateToggle: string;
  recentSessionsHeading: string;
  noTasbihHistory: string;
  sunnahBadge: string;
  hadithLabel: string;
  gradedByShort: string;
  standardAsrShort: string;
  aladhanSourceLabel: string;
  displaySettings: string;
  filtersLabel: string;
  resetDoneLabel: string;
  gradeAll: string;
  verifiedBadge: string;
  allClasses: string;
  clearFilters: string;
}

export const DUA_UI_STRINGS: Record<SupportedLanguage, DuaUiStrings> = {
  en: {
    tabAmal: 'Amal',
    tabDuas: 'Duas',
    tabLearn: 'Education',
    tabTasbih: 'Tasbih',
    tabSaved: 'Saved',
    browseAllDuasInEducation: 'Browse All 55 Duas in Education',
    optionalPracticeBadge: 'Optional · Not Obligatory',
    savedFilterAll: 'All',
    savedFilterAmal: 'Amal',
    savedFilterEducation: 'Education',
    savedFilterTasbih: 'Tasbih',
    moveUpLabel: 'Move up',
    moveDownLabel: 'Move down',
    dragReorderHint: 'Drag handle, press arrow keys, or use Up/Down buttons to reorder.',
    removeSavedLabel: 'Remove from Saved',
    sourceAmal: 'Amal',
    sourceEducation: 'Education',
    sourceTasbih: 'Tasbih',
    sourceDua: 'Dua',
    searchPlaceholder: 'Search Duas, Arabic, meaning, or reference...',
    categoriesHeading: 'Categories',
    gridView: 'Grid',
    listView: 'List',
    itemsCount: 'items',
    postSalahQuickLabel: 'Post-Salah Dhikr',
    postSalahQuickSub: '33 · 33 · 34 (Muslim 596a)',
    startBtn: 'Start',
    routinesHeading: 'Daily Routines',
    routineMorning: 'Morning',
    routineEvening: 'Evening',
    routineBedtime: 'Bedtime',
    routinePostSalah: 'After Salah',
    recentlyRead: 'Recently Read',
    continueReading: 'Continue Reading',
    favoritesHeading: 'Favorite Duas',
    noFavorites: 'No saved Duas yet. Tap the bookmark icon on any Dua to save it here.',
    noRecent: 'Your recently opened Duas will appear here.',
    noSearchResults: 'No matching Duas found. Try a different word or Arabic phrase.',
    clearSearch: 'Clear Search',
    allCategories: 'All Categories',
    backToCategories: 'Back to Duas',
    whenToRecite: 'When to Recite',
    howToRecite: 'How to Recite',
    explanationLabel: 'Explanation',
    virtueLabel: 'Narrated Virtue',
    sourceLabel: 'Source',
    referenceLabel: 'Reference',
    gradeLabel: 'Grade',
    gradedByLabel: 'Graded By',
    openSourceLink: 'Verify Source',
    countInTasbih: 'Count in Tasbih',
    copyFullWithSource: 'Copy Full + Source',
    showTransliteration: 'Transliteration',
    showMeaning: 'Meaning',
    showExplanation: 'Explanation',
    focusReading: 'Focus Mode',
    exitFocus: 'Exit Focus',
    listenTranslation: 'Listen (Device Voice)',
    stopAudio: 'Stop',
    deviceVoiceBadge: 'Device Voice (Translation TTS)',
    arabicAudioNote: 'Verified human Arabic Dua audio recordings are not bundled yet; Device Voice reads the translation only.',
    repeatByCountLabel: 'Repeat',
    noAudioRecordingYet: 'No verified recording yet',
    relatedDuas: 'More in this category',
    methodVariantA: 'Method 1: 33 + 33 + 34 (Muslim 596a)',
    methodVariantB: 'Method 2: 33 + 33 + 33 + 1 (Muslim 597a)',
    learnSubtitle: 'Short practical Islamic phrases & etiquettes for everyday life',
    situationLabel: 'Situation',
    whatToSayLabel: 'What to Say',
    howToReplyLabel: 'How to Reply',
    guidanceLabel: 'Practical Guidance',
    allTopics: 'All',
    topicGreetings: 'Greetings',
    topicDailyManners: 'Daily Manners',
    topicTravel: 'Travel',
    topicHygieneHome: 'Home & Hygiene',
    topicWorshipQuran: 'Prayer & Quran',
    topicRelationships: 'Family & Others',
    topicHardshipMercy: 'Hardship & Mercy',
    classQuranic: 'A · Quranic Supplication',
    classProphetic: 'B · Prophetic Supplication',
    classNarrated: 'C · Narrated Practice',
    classEtiquette: 'D · Islamic Etiquette',
    classPermissible: 'E · Permissible Expression',
    tasbihTitle: 'Tasbih & Dhikr',
    tasbihSubtitle: 'Verified Sunnah counts & simple custom counter',
    selectPresetLabel: 'Verified Presets',
    customCountLabel: 'Custom Target',
    openFreeTasbih: 'Open Counter',
    vibrateToggle: 'Vibration',
    recentSessionsHeading: 'Recent Sessions',
    noTasbihHistory: 'No saved Tasbih sessions yet.',
    sunnahBadge: 'Sunnah',
    hadithLabel: 'Hadith',
    gradedByShort: 'Graded by',
    standardAsrShort: 'Standard Asr',
    aladhanSourceLabel: 'AlAdhan API',
    displaySettings: 'Reading Options',
    filtersLabel: 'Filter',
    resetDoneLabel: 'Counter reset',
    gradeAll: 'All Grades',
    verifiedBadge: 'Verified',
    allClasses: 'All Types',
    clearFilters: 'Clear Filters',
  },
  bn: {
    tabAmal: 'আমল',
    tabDuas: 'দুআ',
    tabLearn: 'শিক্ষা',
    tabTasbih: 'তাসবীহ',
    tabSaved: 'সংরক্ষিত',
    browseAllDuasInEducation: 'শিক্ষা বিভাগে সকল ৫৫টি দুআ দেখুন',
    optionalPracticeBadge: 'ঐচ্ছিক · বাধ্যতামূলক নয়',
    savedFilterAll: 'সব',
    savedFilterAmal: 'আমল',
    savedFilterEducation: 'শিক্ষা',
    savedFilterTasbih: 'তাসবীহ',
    moveUpLabel: 'উপরে নিন',
    moveDownLabel: 'নিচে নিন',
    dragReorderHint: 'ক্রম বদলাতে হ্যান্ডেল টেনে ধরুন, অ্যারো কী চাপুন বা উপরে/নিচে বাটন ব্যবহার করুন।',
    removeSavedLabel: 'সংরক্ষিত থেকে সরান',
    sourceAmal: 'আমল',
    sourceEducation: 'শিক্ষা',
    sourceTasbih: 'তাসবীহ',
    sourceDua: 'দুআ',
    searchPlaceholder: 'দুআ, আরবি, অর্থ বা রেফারেন্স খুঁজুন...',
    categoriesHeading: 'বিভাগসমূহ',
    gridView: 'গ্রিড',
    listView: 'তালিকা',
    itemsCount: 'টি',
    postSalahQuickLabel: 'নামাজ পরবর্তী তাসবীহ',
    postSalahQuickSub: '৩৩ · ৩৩ · ৩৪ (মুসলিম ৫৯৬ক)',
    startBtn: 'শুরু',
    routinesHeading: 'দৈনিক আমল',
    routineMorning: 'সকাল',
    routineEvening: 'সন্ধ্যা',
    routineBedtime: 'ঘুমানোর আগে',
    routinePostSalah: 'নামাজের পর',
    recentlyRead: 'সম্প্রতি পঠিত',
    continueReading: 'পড়া চালিয়ে যান',
    favoritesHeading: 'পছন্দের দুআসমূহ',
    noFavorites: 'এখনও কোনো দুআ সংরক্ষণ করা হয়নি। যেকোনো দুআর বুকমার্ক আইকনে ট্যাপ করে সংরক্ষণ করুন।',
    noRecent: 'সম্প্রতি দেখা দুআগুলো এখানে দেখা যাবে।',
    noSearchResults: 'কোনো মিল থাকা দুআ পাওয়া যায়নি। অন্য শব্দ বা আরবি দিয়ে চেষ্টা করুন।',
    clearSearch: 'অনুসন্ধান মুছুন',
    allCategories: 'সকল বিভাগ',
    backToCategories: 'দুআ তালিকায় ফিরুন',
    whenToRecite: 'কখন পড়বেন',
    howToRecite: 'কীভাবে পড়বেন',
    explanationLabel: 'সংক্ষিপ্ত ব্যাখ্যা',
    virtueLabel: 'বর্ণিত ফজিলত',
    sourceLabel: 'উৎস',
    referenceLabel: 'রেফারেন্স',
    gradeLabel: 'মান',
    gradedByLabel: 'যাচাইকারী',
    openSourceLink: 'উৎস যাচাই করুন',
    countInTasbih: 'তাসবীহে গণনা করুন',
    copyFullWithSource: 'সম্পূর্ণ + উৎস কপি',
    showTransliteration: 'উচ্চারণ',
    showMeaning: 'অর্থ ও ব্যাখ্যা',
    showExplanation: 'টীকা',
    focusReading: 'ফোকাস মোড',
    exitFocus: 'স্বাভাবিক ভিউ',
    listenTranslation: 'শুনুন (ডিভাইস কণ্ঠ)',
    stopAudio: 'বন্ধ করুন',
    deviceVoiceBadge: 'ডিভাইসের কৃত্রিম কণ্ঠ (অনুবাদ)',
    arabicAudioNote: 'যাচাইকৃত আরবি দুআ রেকর্ডিং এখনও যুক্ত হয়নি; ডিভাইস ভয়েস কেবল অনুবাদ পড়ে।',
    repeatByCountLabel: 'পুনরাবৃত্তি',
    noAudioRecordingYet: 'যাচাইকৃত রেকর্ডিং এখনও নেই',
    relatedDuas: 'এই বিভাগের আরও দুআ',
    methodVariantA: 'পদ্ধতি ১: ৩৩ + ৩৩ + ৩৪ (মুসলিম ৫৯৬ক)',
    methodVariantB: 'পদ্ধতি ২: ৩৩ + ৩৩ + ৩৩ + ১ (মুসলিম ৫৯৭ক)',
    learnSubtitle: 'দৈনন্দিন জীবনের প্রচলিত ইসলামী আদব ও সংক্ষিপ্ত শিক্ষা',
    situationLabel: 'পরিস্থিতি',
    whatToSayLabel: 'কী বলবেন',
    howToReplyLabel: 'উত্তরে কী বলবেন',
    guidanceLabel: 'ব্যবহারিক নির্দেশনা',
    allTopics: 'সব',
    topicGreetings: 'সালাম ও অভিবাদন',
    topicDailyManners: 'দৈনিক আদব',
    topicTravel: 'সফর',
    topicHygieneHome: 'ঘর ও পবিত্রতা',
    topicWorshipQuran: 'নামাজ ও কুরআন',
    topicRelationships: 'পরিবার ও সমাজ',
    topicHardshipMercy: 'কষ্ট ও দয়া',
    classQuranic: 'A · কুরআনের দুআ',
    classProphetic: 'B · নববী দুআ',
    classNarrated: 'C · সহীহ বর্ণিত আমল',
    classEtiquette: 'D · ইসলামী আদব',
    classPermissible: 'E · অনুমোদিত অভিব্যক্তি',
    tasbihTitle: 'তাসবীহ ও যিকির',
    tasbihSubtitle: 'সহীহ সুন্নাত সংখ্যা ও কাস্টম কাউন্টার',
    selectPresetLabel: 'যাচাইকৃত তাসবীহ',
    customCountLabel: 'নিজস্ব লক্ষ্য',
    openFreeTasbih: 'কাউন্টার খুলুন',
    vibrateToggle: 'কম্পন',
    recentSessionsHeading: 'সাম্প্রতিক সেশন',
    noTasbihHistory: 'এখনও কোনো তাসবীহ সেশন সংরক্ষিত নেই।',
    sunnahBadge: 'সুন্নাত',
    hadithLabel: 'হাদীস',
    gradedByShort: 'মান নির্ণয়কারী',
    standardAsrShort: 'আদর্শ আসর',
    aladhanSourceLabel: 'AlAdhan API',
    displaySettings: 'পড়ার সেটিংস',
    filtersLabel: 'ফিল্টার',
    resetDoneLabel: 'গণনা রিসেট হয়েছে',
    gradeAll: 'সব মান',
    verifiedBadge: 'যাচাইকৃত',
    allClasses: 'সব ধরন',
    clearFilters: 'ফিল্টার মুছুন',
  },
  hi: {
    tabAmal: 'अमल',
    tabDuas: 'दुआएं',
    tabLearn: 'शिक्षा',
    tabTasbih: 'तस्बीह',
    tabSaved: 'सहेजे गए',
    browseAllDuasInEducation: 'शिक्षा विभाग में सभी 55 दुआएं देखें',
    optionalPracticeBadge: 'ऐच्छिक · अनिवार्य नहीं',
    savedFilterAll: 'सभी',
    savedFilterAmal: 'अमल',
    savedFilterEducation: 'शिक्षा',
    savedFilterTasbih: 'तस्बीह',
    moveUpLabel: 'ऊपर ले जाएँ',
    moveDownLabel: 'नीचे ले जाएँ',
    dragReorderHint: 'क्रम बदलने के लिए हैंडल खींचें, ऐरो कुंजी दबाएँ या ऊपर/नीचे बटन उपयोग करें।',
    removeSavedLabel: 'सहेजे गए से हटाएँ',
    sourceAmal: 'अमल',
    sourceEducation: 'शिक्षा',
    sourceTasbih: 'तस्बीह',
    sourceDua: 'दुआ',
    searchPlaceholder: 'दुआ, अरबी, अर्थ या हवाला खोजें...',
    categoriesHeading: 'श्रेणियां',
    gridView: 'ग्रिड',
    listView: 'सूची',
    itemsCount: 'प्रविष्टियां',
    postSalahQuickLabel: 'नमाज़ के बाद की तस्बीह',
    postSalahQuickSub: '३३ · ३३ · ३४ (मुस्लिम ५९६a)',
    startBtn: 'शुरू',
    routinesHeading: 'दैनिक मामूल',
    routineMorning: 'सुबह',
    routineEvening: 'शाम',
    routineBedtime: 'सोते वक़्त',
    routinePostSalah: 'नमाज़ के बाद',
    recentlyRead: 'हाल में पढ़े गए',
    continueReading: 'पढ़ना जारी रखें',
    favoritesHeading: 'पसंदीदा दुआएं',
    noFavorites: 'अभी कोई दुआ सहेजी नहीं गई है। बुकमार्क आइकन दबाकर यहाँ सहेजें।',
    noRecent: 'हाल में खोली गई दुआएं यहाँ दिखेंगी।',
    noSearchResults: 'कोई मिलती दुआ नहीं मिली। दूसरा शब्द आज़माएं।',
    clearSearch: 'खोज साफ़ करें',
    allCategories: 'सभी श्रेणियां',
    backToCategories: 'दुआओं पर वापस',
    whenToRecite: 'कब पढ़ें',
    howToRecite: 'कैसे पढ़ें',
    explanationLabel: 'व्याख्या',
    virtueLabel: 'वर्णित फ़ज़ीलत',
    sourceLabel: 'स्रोत',
    referenceLabel: 'हवाला',
    gradeLabel: 'दर्जा',
    gradedByLabel: 'तहक़ीक़',
    openSourceLink: 'स्रोत जांचें',
    countInTasbih: 'तस्बीह में गिनें',
    copyFullWithSource: 'पूरा + हवाला कॉपी',
    showTransliteration: 'उच्चारण',
    showMeaning: 'अर्थ',
    showExplanation: 'टिप्पणी',
    focusReading: 'फ़ोकस मोड',
    exitFocus: 'सामान्य दृश्य',
    listenTranslation: 'सुनें (डिवाइस आवाज़)',
    stopAudio: 'रोकें',
    deviceVoiceBadge: 'डिवाइस की आवाज़ (अनुवाद TTS)',
    arabicAudioNote: 'सत्यापित अरबी दुआ रिकॉर्डिंग अभी उपलब्ध नहीं है; डिवाइस आवाज़ केवल अनुवाद पढ़ती है।',
    repeatByCountLabel: 'दोहराएं',
    noAudioRecordingYet: 'सत्यापित रिकॉर्डिंग उपलब्ध नहीं',
    relatedDuas: 'इस श्रेणी में और दुआएं',
    methodVariantA: 'तरीक़ा १: ३३ + ३३ + ३४ (मुस्लिम ५९६a)',
    methodVariantB: 'तरीक़ा २: ३३ + ३३ + ३३ + १ (मुस्लिम ५९७a)',
    learnSubtitle: 'रोज़मर्रा की ज़िंदगी के इस्लामी आदाब और संक्षिप्त सबक़',
    situationLabel: 'परिस्थिति',
    whatToSayLabel: 'क्या कहें',
    howToReplyLabel: 'जवाब में क्या कहें',
    guidanceLabel: 'अमली रहनुमाई',
    allTopics: 'सभी',
    topicGreetings: 'सलाम',
    topicDailyManners: 'रोज़मर्रा के आदाब',
    topicTravel: 'सफ़र',
    topicHygieneHome: 'घर व पाकीज़गी',
    topicWorshipQuran: 'नमाज़ व क़ुरआन',
    topicRelationships: 'परिवार व समाज',
    topicHardshipMercy: 'मुश्किल व रहमत',
    classQuranic: 'A · क़ुरआनी दुआ',
    classProphetic: 'B · नबवी दुआ',
    classNarrated: 'C · प्रमाणित अमल',
    classEtiquette: 'D · इस्लामी अदब',
    classPermissible: 'E · जायज़ जुमला',
    tasbihTitle: 'तस्बीह व ज़िक्र',
    tasbihSubtitle: 'सुन्नत तादाद और कस्टम काउंटर',
    selectPresetLabel: 'सत्यापित तस्बीह',
    customCountLabel: 'कस्टम लक्ष्य',
    openFreeTasbih: 'काउंटर खोलें',
    vibrateToggle: 'वाइब्रेशन',
    recentSessionsHeading: 'हाल के सत्र',
    noTasbihHistory: 'अभी कोई सत्र सहेजा नहीं गया।',
    sunnahBadge: 'सुन्नत',
    hadithLabel: 'हदीस',
    gradedByShort: 'तहक़ीक़',
    standardAsrShort: 'मानक अस्र',
    aladhanSourceLabel: 'AlAdhan API',
    displaySettings: 'पठन विकल्प',
    filtersLabel: 'फ़िल्टर',
    resetDoneLabel: 'गिनती रीसेट हुई',
    gradeAll: 'सभी दर्जे',
    verifiedBadge: 'सत्यापित',
    allClasses: 'सभी प्रकार',
    clearFilters: 'फ़िल्टर हटाएँ',
  },
  ur: {
    tabAmal: 'عمل',
    tabDuas: 'دعائیں',
    tabLearn: 'تعلیم',
    tabTasbih: 'تسبیح',
    tabSaved: 'محفوظ',
    browseAllDuasInEducation: 'تعلیم سیکشن میں تمام 55 دعائیں دیکھیں',
    optionalPracticeBadge: 'اختیاری · لازم نہیں',
    savedFilterAll: 'سب',
    savedFilterAmal: 'عمل',
    savedFilterEducation: 'تعلیم',
    savedFilterTasbih: 'تسبیح',
    moveUpLabel: 'اوپر کریں',
    moveDownLabel: 'نیچے کریں',
    dragReorderHint: 'ترتیب بدلنے کے لیے ہینڈل کھینچیں، ایرو کی دبائیں یا اوپر/نیچے بٹن استعمال کریں۔',
    removeSavedLabel: 'محفوظ سے ہٹائیں',
    sourceAmal: 'عمل',
    sourceEducation: 'تعلیم',
    sourceTasbih: 'تسبیح',
    sourceDua: 'دعا',
    searchPlaceholder: 'دعا، عربی، ترجمہ یا حوالہ تلاش کریں...',
    categoriesHeading: 'زمرہ جات',
    gridView: 'گرڈ',
    listView: 'فہرست',
    itemsCount: 'اندراجات',
    postSalahQuickLabel: 'نماز کے بعد کی تسبیح',
    postSalahQuickSub: '۳۳ · ۳۳ · ۳۴ (مسلم 596a)',
    startBtn: 'شروع',
    routinesHeading: 'روزمرہ معمولات',
    routineMorning: 'صبح',
    routineEvening: 'شام',
    routineBedtime: 'سونے سے پہلے',
    routinePostSalah: 'نماز کے بعد',
    recentlyRead: 'حال ہی میں پڑھی گئیں',
    continueReading: 'مطالعہ جاری رکھیں',
    favoritesHeading: 'پسندیدہ دعائیں',
    noFavorites: 'ابھی کوئی دعا محفوظ نہیں۔ بُک مارک بٹن سے یہاں محفوظ کریں۔',
    noRecent: 'حال ہی میں کھولی گئی دعائیں یہاں ظاہر ہوں گی۔',
    noSearchResults: 'کوئی دعا نہیں ملی۔ دوسرا لفظ آزمائیں۔',
    clearSearch: 'تلاش صاف کریں',
    allCategories: 'تمام زمرے',
    backToCategories: 'دعاؤں پر واپس',
    whenToRecite: 'کب پڑھیں',
    howToRecite: 'کیسے پڑھیں',
    explanationLabel: 'وضاحت',
    virtueLabel: 'مروی فضیلت',
    sourceLabel: 'ماخذ',
    referenceLabel: 'حوالہ',
    gradeLabel: 'درجہ',
    gradedByLabel: 'محدث',
    openSourceLink: 'حوالہ دیکھیں',
    countInTasbih: 'تسبیح میں گنیں',
    copyFullWithSource: 'مکمل + حوالہ کاپی',
    showTransliteration: 'تلفظ',
    showMeaning: 'مفہوم',
    showExplanation: 'تشریح',
    focusReading: 'فوکس موڈ',
    exitFocus: 'عام منظر',
    listenTranslation: 'سنیں (ڈیوائس آواز)',
    stopAudio: 'روکیں',
    deviceVoiceBadge: 'ڈیوائس آواز (ترجمہ TTS)',
    arabicAudioNote: 'عربی دعا کی تصدیق شدہ ریکارڈنگ ابھی شامل نہیں؛ ڈیوائس آواز صرف ترجمہ پڑھتی ہے۔',
    repeatByCountLabel: 'تکرار',
    noAudioRecordingYet: 'تصدیق شدہ ریکارڈنگ دستیاب نہیں',
    relatedDuas: 'اس زمرے کی مزید دعائیں',
    methodVariantA: 'طریقہ ۱: ۳۳ + ۳۳ + ۳۴ (مسلم 596a)',
    methodVariantB: 'طریقہ ۲: ۳۳ + ۳۳ + ۳۳ + ۱ (مسلم 597a)',
    learnSubtitle: 'روزمرہ زندگی کے اسلامی آداب اور مختصر عملی اسباق',
    situationLabel: 'موقع',
    whatToSayLabel: 'کیا کہیں',
    howToReplyLabel: 'جواب میں کیا کہیں',
    guidanceLabel: 'عملی رہنمائی',
    allTopics: 'تمام',
    topicGreetings: 'سلام و دعا',
    topicDailyManners: 'روزمرہ آداب',
    topicTravel: 'سفر',
    topicHygieneHome: 'گھر و طہارت',
    topicWorshipQuran: 'نماز و قرآن',
    topicRelationships: 'خاندان و معاشرہ',
    topicHardshipMercy: 'مشکل و رحمت',
    classQuranic: 'A · قرآنی دعا',
    classProphetic: 'B · نبوی دعا',
    classNarrated: 'C · مسنون عمل',
    classEtiquette: 'D · اسلامی ادب',
    classPermissible: 'E · مباح کلمہ',
    tasbihTitle: 'تسبیح و اذکار',
    tasbihSubtitle: 'مسنون تعداد اور کسٹم کاؤنٹر',
    selectPresetLabel: 'مستند اذکار',
    customCountLabel: 'ذاتی ہدف',
    openFreeTasbih: 'کاؤنٹر کھولیں',
    vibrateToggle: 'وائبریشن',
    recentSessionsHeading: 'حالیہ سیشن',
    noTasbihHistory: 'ابھی کوئی سیشن محفوظ نہیں۔',
    sunnahBadge: 'سنت',
    hadithLabel: 'حدیث',
    gradedByShort: 'تحقیق',
    standardAsrShort: 'جمہور عصر',
    aladhanSourceLabel: 'AlAdhan API',
    displaySettings: 'مطالعہ اختیارات',
    filtersLabel: 'فلٹر',
    resetDoneLabel: 'کاؤنٹر ری سیٹ ہو گیا',
    gradeAll: 'تمام درجات',
    verifiedBadge: 'تصدیق شدہ',
    allClasses: 'تمام اقسام',
    clearFilters: 'فلٹر ہٹائیں',
  },
  ar: {
    tabAmal: 'الأعمال',
    tabDuas: 'الأدعية',
    tabLearn: 'التعليم',
    tabTasbih: 'المسبحة',
    tabSaved: 'المحفوظات',
    browseAllDuasInEducation: 'تصفح جميع الأدعية الـ55 في التعليم',
    optionalPracticeBadge: 'مستحب · غير واجب',
    savedFilterAll: 'الكل',
    savedFilterAmal: 'الأعمال',
    savedFilterEducation: 'التعليم',
    savedFilterTasbih: 'المسبحة',
    moveUpLabel: 'تحريك لأعلى',
    moveDownLabel: 'تحريك لأسفل',
    dragReorderHint: 'اسحب المقبض أو استخدم مفاتيح الأسهم أو أزرار أعلى/أسفل لإعادة الترتيب.',
    removeSavedLabel: 'إزالة من المحفوظات',
    sourceAmal: 'عمل',
    sourceEducation: 'تعليم',
    sourceTasbih: 'تسبيح',
    sourceDua: 'دعاء',
    searchPlaceholder: 'ابحث في الأدعية أو العربية أو المعنى أو المرجع...',
    categoriesHeading: 'الأقسام',
    gridView: 'شبكة',
    listView: 'قائمة',
    itemsCount: 'عناصر',
    postSalahQuickLabel: 'أذكار ما بعد الصلاة',
    postSalahQuickSub: '٣٣ · ٣٣ · ٣٤ (مسلم 596a)',
    startBtn: 'ابدأ',
    routinesHeading: 'الأوراد اليومية',
    routineMorning: 'الصباح',
    routineEvening: 'المساء',
    routineBedtime: 'النوم',
    routinePostSalah: 'بعد الصلاة',
    recentlyRead: 'مقروءة مؤخراً',
    continueReading: 'متابعة القراءة',
    favoritesHeading: 'الأدعية المفضلة',
    noFavorites: 'لا توجد أدعية محفوظة بعد. اضغط على أيقونة الحفظ لإضافة أي دعاء.',
    noRecent: 'ستظهر الأدعية التي فتحتها مؤخراً هنا.',
    noSearchResults: 'لم يتم العثور على نتائج مطابقة. جرّب كلمة أخرى.',
    clearSearch: 'مسح البحث',
    allCategories: 'كل الأقسام',
    backToCategories: 'العودة للأدعية',
    whenToRecite: 'متى يُقال',
    howToRecite: 'كيفية القراءة',
    explanationLabel: 'شرح مختصر',
    virtueLabel: 'الفضل المروي',
    sourceLabel: 'المصدر',
    referenceLabel: 'المرجع',
    gradeLabel: 'الدرجة',
    gradedByLabel: 'المُخرِّج / الحكم',
    openSourceLink: 'تحقق من المصدر',
    countInTasbih: 'عد في المسبحة',
    copyFullWithSource: 'نسخ الكامل مع المصدر',
    showTransliteration: 'النطق اللاتيني',
    showMeaning: 'المعنى',
    showExplanation: 'الشرح',
    focusReading: 'وضع التركيز',
    exitFocus: 'إنهاء التركيز',
    listenTranslation: 'استماع (صوت الجهاز)',
    stopAudio: 'إيقاف',
    deviceVoiceBadge: 'صوت الجهاز (قراءة آلية للترجمة)',
    arabicAudioNote: 'لا تتوفر تسجيلات بشرية موثقة للأدعية العربية بعد؛ صوت الجهاز يقرأ الترجمة فقط.',
    repeatByCountLabel: 'التكرار',
    noAudioRecordingYet: 'لا يوجد تسجيل موثق بعد',
    relatedDuas: 'المزيد في هذا القسم',
    methodVariantA: 'الطريقة ١: ٣٣ + ٣٣ + ٣٤ (مسلم 596a)',
    methodVariantB: 'الطريقة ٢: ٣٣ + ٣٣ + ٣٣ + ١ (مسلم 597a)',
    learnSubtitle: 'آداب إسلامية وعبارات عملية قصيرة للحياة اليومية',
    situationLabel: 'الموقف',
    whatToSayLabel: 'ماذا يُقال',
    howToReplyLabel: 'كيفية الرد',
    guidanceLabel: 'إرشاد عملي',
    allTopics: 'الكل',
    topicGreetings: 'السلام والتحية',
    topicDailyManners: 'آداب يومية',
    topicTravel: 'السفر',
    topicHygieneHome: 'المنزل والطهارة',
    topicWorshipQuran: 'الصلاة والقرآن',
    topicRelationships: 'الأهل والمجتمع',
    topicHardshipMercy: 'الشدة والرحمة',
    classQuranic: 'A · دعاء قرآني',
    classProphetic: 'B · دعاء نبوي',
    classNarrated: 'C · عمل مأثور',
    classEtiquette: 'D · أدب إسلامي',
    classPermissible: 'E · عبارة جائزة',
    tasbihTitle: 'المسبحة والذكر',
    tasbihSubtitle: 'أعداد مسنونة موثقة وعدّاد مخصص',
    selectPresetLabel: 'أذكار موثقة',
    customCountLabel: 'هدف مخصص',
    openFreeTasbih: 'فتح العداد',
    vibrateToggle: 'الاهتزاز',
    recentSessionsHeading: 'الجلسات الأخيرة',
    noTasbihHistory: 'لا توجد جلسات محفوظة بعد.',
    sunnahBadge: 'سنة',
    hadithLabel: 'حديث',
    gradedByShort: 'الحكم',
    standardAsrShort: 'عصر الجمهور',
    aladhanSourceLabel: 'AlAdhan API',
    displaySettings: 'خيارات القراءة',
    filtersLabel: 'تصفية',
    resetDoneLabel: 'تم تصفير العداد',
    gradeAll: 'كل الدرجات',
    verifiedBadge: 'موثّق',
    allClasses: 'كل الأنواع',
    clearFilters: 'مسح الفلاتر',
  },
};

export function getLessonClassificationLabel(
  cls: LessonClassification,
  language: SupportedLanguage
): string {
  const s = DUA_UI_STRINGS[language] || DUA_UI_STRINGS.en;
  switch (cls) {
    case 'quranic_supplication':
      return s.classQuranic;
    case 'prophetic_supplication':
      return s.classProphetic;
    case 'narrated_practice':
      return s.classNarrated;
    case 'islamic_etiquette':
      return s.classEtiquette;
    case 'permissible_expression':
      return s.classPermissible;
  }
}
