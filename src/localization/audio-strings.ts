import { SupportedLanguage } from '../types';

export interface AudioReaderStrings {
  // Audio modes (clear, localized labels)
  modeRecitation: string;
  modeRecitationDesc: string;
  modeRecitationMeaning: string;
  modeRecitationMeaningDesc: string;
  modeMeaningOnly: string;
  modeMeaningOnlyDesc: string;
  // Badges & sources
  deviceVoiceBadge: string;
  recordedTranslationBadge: string;
  recitationBadge: string;
  tapToResume: string;
  autoplayBlockedMsg: string;
  voiceUnavailableMsg: string;
  ttsUnsupportedMsg: string;
  voiceTestLabel: string;
  voiceTestSample: string;
  voiceSelectLabel: string;
  voiceAutoOption: string;
  noMatchingVoicesMsg: string;
  // Playback controls
  reciterLabel: string;
  audioModeLabel: string;
  translationAudioLangLabel: string;
  autoNextAyah: string;
  autoNextSurah: string;
  autoScroll: string;
  followRecitation: string;
  repeatLabel: string;
  repeatOff: string;
  repeatAyah: string;
  repeatAll: string;
  sleepOff: string;
  nowPlaying: string;
  returnToPlaying: string;
  playingInAnotherSurah: string;
  surahEndStopped: string;
  loadingAudio: string;
  // Highlight settings
  highlightSection: string;
  highlightLetter: string;
  highlightWord: string;
  highlightAyah: string;
  highlightOff: string;
  glowIntensity: string;
  intensitySubtle: string;
  intensityMedium: string;
  intensityVivid: string;
  highlightColor: string;
  colorGold: string;
  colorEmerald: string;
  colorAmber: string;
  highlightFallbackNote: string;
  // Translator clarification
  translatorSelectTitle: string;
  translatorSelectHint: string;
  translatorRowwadName: string;
  translatorZakariaName: string;
  // Reader settings sheet groups
  readerSettingsTitle: string;
  groupReadingView: string;
  groupText: string;
  groupTranslation: string;
  groupAudio: string;
  groupNavigation: string;
  arabicSizeLabel: string;
  translationSizeLabel: string;
  lineSpacingLabel: string;
  resetReadingPrefs: string;
  goToLastRead: string;
  moreActions: string;
  close: string;
  // Compact mobile toolbar labels
  viewBothShort: string;
  viewArabicShort: string;
  viewTranslationShort: string;
  viewCompareShort: string;
  listenBtn: string;
  pauseBtn: string;
  resumeBtn: string;
  textOptionsBtn: string;
}

export const AUDIO_READER_STRINGS: Record<SupportedLanguage, AudioReaderStrings> = {
  en: {
    modeRecitation: 'Recitation',
    modeRecitationDesc: 'Listen to the original Arabic Quran recitation.',
    modeRecitationMeaning: 'Recitation + Meaning',
    modeRecitationMeaningDesc: 'Listen to Arabic first, followed by the selected translation.',
    modeMeaningOnly: 'Listen to Meaning',
    modeMeaningOnlyDesc: 'Listen only to the selected translation.',
    deviceVoiceBadge: 'Device Voice',
    recordedTranslationBadge: 'Recorded Translation',
    recitationBadge: 'Arabic Recitation',
    tapToResume: 'Tap to Resume Audio',
    autoplayBlockedMsg: 'Browser paused autoplay. Tap below to start playback.',
    voiceUnavailableMsg: 'No voice installed for this language on your device. You can continue with Arabic recitation.',
    ttsUnsupportedMsg: 'Device Read Aloud is not supported in this browser.',
    voiceTestLabel: 'Test Voice',
    voiceTestSample: 'In the name of Allah, the Most Gracious, the Most Merciful.',
    voiceSelectLabel: 'Device Voice',
    voiceAutoOption: 'Automatic (best matching)',
    noMatchingVoicesMsg: 'No matching device voice found.',
    reciterLabel: 'Reciter',
    audioModeLabel: 'Audio Mode',
    translationAudioLangLabel: 'Translation Language',
    autoNextAyah: 'Auto Next Ayah',
    autoNextSurah: 'Auto Next Surah',
    autoScroll: 'Auto Scroll',
    followRecitation: 'Follow Recitation',
    repeatLabel: 'Repeat',
    repeatOff: 'Off',
    repeatAyah: 'Ayah',
    repeatAll: 'All Surahs',
    sleepOff: 'Off',
    nowPlaying: 'Now Playing',
    returnToPlaying: 'Return to Playing',
    playingInAnotherSurah: 'Playing',
    surahEndStopped: 'Completed Surah An-Nas (114).',
    loadingAudio: 'Loading audio...',
    highlightSection: 'Highlight',
    highlightLetter: 'Letter Glow',
    highlightWord: 'Word Highlight',
    highlightAyah: 'Ayah Highlight',
    highlightOff: 'Off',
    glowIntensity: 'Glow Intensity',
    intensitySubtle: 'Subtle',
    intensityMedium: 'Medium',
    intensityVivid: 'Clear',
    highlightColor: 'Highlight Color',
    colorGold: 'Warm Gold',
    colorEmerald: 'Soft Emerald',
    colorAmber: 'Amber',
    highlightFallbackNote: 'Automatically falls back to Word or Ayah highlight when letter timing is unavailable for a reciter.',
    translatorSelectTitle: 'Select Translator',
    translatorSelectHint: 'These are different published translations of the meanings of the Quran.',
    translatorRowwadName: 'Rowwad Translation Center',
    translatorZakariaName: 'Dr. Abu Bakr Muhammad Zakaria',
    readerSettingsTitle: 'Reading Settings',
    groupReadingView: 'Reading View',
    groupText: 'Text',
    groupTranslation: 'Translation',
    groupAudio: 'Audio',
    groupNavigation: 'Navigation',
    arabicSizeLabel: 'Arabic Font Size',
    translationSizeLabel: 'Translation Font Size',
    lineSpacingLabel: 'Line Spacing',
    resetReadingPrefs: 'Reset Reading Preferences',
    goToLastRead: 'Go to Last Read',
    moreActions: 'More',
    close: 'Close',
    viewBothShort: 'Both',
    viewArabicShort: 'Arabic',
    viewTranslationShort: 'Meaning',
    viewCompareShort: 'Compare',
    listenBtn: 'Listen',
    pauseBtn: 'Pause',
    resumeBtn: 'Resume',
    textOptionsBtn: 'Text',
  },
  bn: {
    modeRecitation: 'শুধু তিলাওয়াত',
    modeRecitationDesc: 'মূল আরবি কুরআন তিলাওয়াত শুনুন।',
    modeRecitationMeaning: 'তিলাওয়াত ও অর্থ',
    modeRecitationMeaningDesc: 'প্রথমে আরবি তিলাওয়াত এবং পরে নির্বাচিত অনুবাদ শুনুন।',
    modeMeaningOnly: 'শুধু অর্থ শুনুন',
    modeMeaningOnlyDesc: 'শুধুমাত্র নির্বাচিত ভাষার অনুবাদ শুনুন।',
    deviceVoiceBadge: 'ডিভাইস ভয়েস',
    recordedTranslationBadge: 'রেকর্ডেড অনুবাদ',
    recitationBadge: 'আরবি তিলাওয়াত',
    tapToResume: 'অডিও চালু করতে ট্যাপ করুন',
    autoplayBlockedMsg: 'ব্রাউজার অটোপ্লে থামিয়ে দিয়েছে। চালু করতে নিচে ট্যাপ করুন।',
    voiceUnavailableMsg: 'আপনার ডিভাইসে এই ভাষার ভয়েস ইনস্টল করা নেই। আপনি আরবি তিলাওয়াত শুনতে পারেন।',
    ttsUnsupportedMsg: 'এই ব্রাউজারে ডিভাইস ভয়েস সমর্থিত নয়।',
    voiceTestLabel: 'ভয়েস পরীক্ষা করুন',
    voiceTestSample: 'পরম করুণাময় অতি দয়ালু আল্লাহর নামে।',
    voiceSelectLabel: 'ডিভাইস ভয়েস নির্বাচন',
    voiceAutoOption: 'স্বয়ংক্রিয় (উপযুক্ত ভয়েস)',
    noMatchingVoicesMsg: 'এই ভাষার কোনো ডিভাইস ভয়েস পাওয়া যায়নি।',
    reciterLabel: 'কারী নির্বাচন',
    audioModeLabel: 'অডিও মোড',
    translationAudioLangLabel: 'অনুবাদের ভাষা',
    autoNextAyah: 'পরবর্তী আয়াত (অটো)',
    autoNextSurah: 'পরবর্তী সূরা (অটো)',
    autoScroll: 'অটো স্ক্রল',
    followRecitation: 'তিলাওয়াত অনুসরণ',
    repeatLabel: 'রিপিট',
    repeatOff: 'বন্ধ',
    repeatAyah: 'আয়াত',
    repeatAll: 'সব সূরা',
    sleepOff: 'বন্ধ',
    nowPlaying: 'চলছে',
    returnToPlaying: 'চলমান আয়াতে ফিরুন',
    playingInAnotherSurah: 'চলছে',
    surahEndStopped: 'সূরা আন-নাস (১১৪) সমাপ্ত হয়েছে।',
    loadingAudio: 'অডিও লোড হচ্ছে...',
    highlightSection: 'হাইলাইট',
    highlightLetter: 'হরফ গ্লো',
    highlightWord: 'শব্দ হাইলাইট',
    highlightAyah: 'আয়াত হাইলাইট',
    highlightOff: 'বন্ধ',
    glowIntensity: 'আলোর তীব্রতা',
    intensitySubtle: 'হালকা',
    intensityMedium: 'মাঝারি',
    intensityVivid: 'স্পষ্ট',
    highlightColor: 'হাইলাইটের রঙ',
    colorGold: 'সোনালি',
    colorEmerald: 'পান্না সবুজ',
    colorAmber: 'অ্যাম্বার',
    highlightFallbackNote: 'নির্দিষ্ট কারীর হরফ-ভিত্তিক টাইমিং না থাকলে স্বয়ংক্রিয়ভাবে শব্দ বা আয়াত হাইলাইট দেখানো হবে।',
    translatorSelectTitle: 'অনুবাদক নির্বাচন',
    translatorSelectHint: 'এগুলো কুরআনের অর্থের ভিন্ন ভিন্ন প্রকাশিত অনুবাদ সংস্করণ।',
    translatorRowwadName: 'রওয়াদ অনুবাদ কেন্দ্র',
    translatorZakariaName: 'ড. আবু বকর মুহাম্মদ জাকারিয়া',
    readerSettingsTitle: 'রিডিং সেটিংস',
    groupReadingView: 'পড়ার ধরন',
    groupText: 'লেখা',
    groupTranslation: 'অনুবাদ',
    groupAudio: 'অডিও',
    groupNavigation: 'নেভিগেশন',
    arabicSizeLabel: 'আরবি ফন্ট সাইজ',
    translationSizeLabel: 'অনুবাদ ফন্ট সাইজ',
    lineSpacingLabel: 'লাইনের দূরত্ব',
    resetReadingPrefs: 'রিডিং সেটিংস রিসেট',
    goToLastRead: 'শেষ পড়া স্থানে যান',
    moreActions: 'আরও',
    close: 'বন্ধ',
    viewBothShort: 'উভয়',
    viewArabicShort: 'আরবি',
    viewTranslationShort: 'অনুবাদ',
    viewCompareShort: 'তুলনা',
    listenBtn: 'শুনুন',
    pauseBtn: 'বিরতি',
    resumeBtn: 'চালু',
    textOptionsBtn: 'লেখা',
  },
  hi: {
    modeRecitation: 'तिलावत',
    modeRecitationDesc: 'मूल अरबी क़ुरআন तिलावत सुनें।',
    modeRecitationMeaning: 'तिलावत और अर्थ',
    modeRecitationMeaningDesc: 'पहले अरबी तिलावत, फिर चुना हुआ अनुवाद सुनें।',
    modeMeaningOnly: 'अर्थ सुनें',
    modeMeaningOnlyDesc: 'केवल चुनी हुई भाषा का अनुवाद सुनें।',
    deviceVoiceBadge: 'डिवाइस आवाज़',
    recordedTranslationBadge: 'रिकॉर्डेड अनुवाद',
    recitationBadge: 'अरबी तिलावत',
    tapToResume: 'ऑडियो शुरू करने के लिए टैप करें',
    autoplayBlockedMsg: 'ब्राउज़र ने ऑटोप्ले रोक दिया। शुरू करने के लिए टैप करें।',
    voiceUnavailableMsg: 'आपके डिवाइस पर इस भाषा की आवाज़ उपलब्ध नहीं है। आप अरबी तिलावत सुन सकते हैं।',
    ttsUnsupportedMsg: 'यह ब्राउज़र डिवाइस रीड अलाउड का समर्थन नहीं करता।',
    voiceTestLabel: 'आवाज़ जाँचें',
    voiceTestSample: 'अल्लाह के नाम से जो अत्यन्त दयालु, बड़ा कृपालु है।',
    voiceSelectLabel: 'डिवाइस आवाज़',
    voiceAutoOption: 'स्वचालित (सर्वोत्तम)',
    noMatchingVoicesMsg: 'इस भाषा के लिए कोई डिवाइस आवाज़ नहीं मिली।',
    reciterLabel: 'क़ारी',
    audioModeLabel: 'ऑडियो मोड',
    translationAudioLangLabel: 'अनुवाद भाषा',
    autoNextAyah: 'अगली आयत (ऑटो)',
    autoNextSurah: 'अगली सूरह (ऑटो)',
    autoScroll: 'ऑटो स्क्रॉल',
    followRecitation: 'तिलावत का अनुसरण',
    repeatLabel: 'दोहराएँ',
    repeatOff: 'बंद',
    repeatAyah: 'आयत',
    repeatAll: 'सभी सूरह',
    sleepOff: 'बंद',
    nowPlaying: 'चल रहा है',
    returnToPlaying: 'चलती आयत पर जाएँ',
    playingInAnotherSurah: 'चल रहा है',
    surahEndStopped: 'सूरह अन-नास (114) समाप्त हुई।',
    loadingAudio: 'ऑडियो लोड हो रहा है...',
    highlightSection: 'हाइलाइट',
    highlightLetter: 'अक्षर ग्लो',
    highlightWord: 'शब्द हाइलाइट',
    highlightAyah: 'आयत हाइलाइट',
    highlightOff: 'बंद',
    glowIntensity: 'चमक की तीव्रता',
    intensitySubtle: 'हल्का',
    intensityMedium: 'मध्यम',
    intensityVivid: 'स्पष्ट',
    highlightColor: 'हाइलाइट रंग',
    colorGold: 'हल्का सुनहरा',
    colorEmerald: 'हरा पन्ना',
    colorAmber: 'एम्बर',
    highlightFallbackNote: 'अक्षर टाइमिंग उपलब्ध न होने पर स्वतः शब्द या आयत हाइलाइट दिखता है।',
    translatorSelectTitle: 'अनुवादक चुनें',
    translatorSelectHint: 'ये क़ुरआन के अर्थों के अलग-अलग प्रकाशित अनुवाद हैं।',
    translatorRowwadName: 'रव्वाद अनुवाद केंद्र',
    translatorZakariaName: 'डॉ. अबू बक्र मुहम्मद ज़करिया',
    readerSettingsTitle: 'पठन सेटिंग्स',
    groupReadingView: 'पढ़ने का दृश्य',
    groupText: 'टेक्स्ट',
    groupTranslation: 'अनुवाद',
    groupAudio: 'ऑडियो',
    groupNavigation: 'नेविगेशन',
    arabicSizeLabel: 'अरबी फ़ॉन्ट आकार',
    translationSizeLabel: 'अनुवाद फ़ॉन्ट आकार',
    lineSpacingLabel: 'पंक्ति दूरी',
    resetReadingPrefs: 'सेटिंग्स रीसेट करें',
    goToLastRead: 'अंतिम पढ़ी जगह पर जाएँ',
    moreActions: 'और',
    close: 'बंद करें',
    viewBothShort: 'दोनों',
    viewArabicShort: 'अरबी',
    viewTranslationShort: 'अर्थ',
    viewCompareShort: 'तुलना',
    listenBtn: 'सुनें',
    pauseBtn: 'रोकें',
    resumeBtn: 'जारी',
    textOptionsBtn: 'टेक्स्ट',
  },
  ur: {
    modeRecitation: 'تلاوت',
    modeRecitationDesc: 'اصل عربی قرآن کی تلاوت سنیں۔',
    modeRecitationMeaning: 'تلاوت اور ترجمہ',
    modeRecitationMeaningDesc: 'پہلے عربی تلاوت اور پھر منتخب ترجمہ سنیں۔',
    modeMeaningOnly: 'صرف ترجمہ سنیں',
    modeMeaningOnlyDesc: 'صرف منتخب زبان کا ترجمہ سنیں۔',
    deviceVoiceBadge: 'ڈیوائس آواز',
    recordedTranslationBadge: 'ریکارڈ شدہ ترجمہ',
    recitationBadge: 'عربی تلاوت',
    tapToResume: 'آڈیو شروع کرنے کے لیے ٹیپ کریں',
    autoplayBlockedMsg: 'براؤزر نے آٹو پلے روک دیا۔ شروع کرنے کے لیے ٹیپ کریں۔',
    voiceUnavailableMsg: 'آپ کے ڈیوائس پر اس زبان کی آواز دستیاب نہیں ہے۔ آپ عربی تلاوت سن سکتے ہیں۔',
    ttsUnsupportedMsg: 'اس براؤزر میں ڈیوائس ریڈ الاؤڈ دستیاب نہیں ہے۔',
    voiceTestLabel: 'آواز ٹیسٹ کریں',
    voiceTestSample: 'اللہ کے نام سے جو نہایت مہربان، بے حد رحم والا ہے۔',
    voiceSelectLabel: 'ڈیوائس آواز',
    voiceAutoOption: 'خودکار (بہترین)',
    noMatchingVoicesMsg: 'اس زبان کی کوئی آواز نہیں ملی۔',
    reciterLabel: 'قاری',
    audioModeLabel: 'آڈیو موڈ',
    translationAudioLangLabel: 'ترجمے کی زبان',
    autoNextAyah: 'اگلی آیت (آٹو)',
    autoNextSurah: 'اگلی سورت (آٹو)',
    autoScroll: 'آٹو اسکرول',
    followRecitation: 'تلاوت کے ساتھ چلیں',
    repeatLabel: 'دہرائیں',
    repeatOff: 'بند',
    repeatAyah: 'آیت',
    repeatAll: 'تمام سورتیں',
    sleepOff: 'بند',
    nowPlaying: 'چل رہا ہے',
    returnToPlaying: 'چلتی آیت پر جائیں',
    playingInAnotherSurah: 'چل رہا ہے',
    surahEndStopped: 'سورۃ الناس (114) مکمل ہوئی۔',
    loadingAudio: 'آڈیو لوڈ ہو رہا ہے...',
    highlightSection: 'ہائی لائٹ',
    highlightLetter: 'حرف کی روشنی',
    highlightWord: 'لفظ ہائی لائٹ',
    highlightAyah: 'آیت ہائی لائٹ',
    highlightOff: 'بند',
    glowIntensity: 'روشنی کی شدت',
    intensitySubtle: 'ہلکی',
    intensityMedium: 'درمیانی',
    intensityVivid: 'واضح',
    highlightColor: 'ہائی لائٹ رنگ',
    colorGold: 'سنہرا',
    colorEmerald: 'زمرد سبز',
    colorAmber: 'امبر',
    highlightFallbackNote: 'حرف ٹائمنگ دستیاب نہ ہونے پر خودکار طور پر لفظ یا آیت ہائی لائٹ دکھائی جاتی ہے۔',
    translatorSelectTitle: 'مترجم منتخب کریں',
    translatorSelectHint: 'یہ قرآن کے معانی کے مختلف شائع شدہ تراجم ہیں۔',
    translatorRowwadName: 'رواد ترجمہ سینٹر',
    translatorZakariaName: 'ڈاکٹر ابو بکر محمد زکریا',
    readerSettingsTitle: 'پڑھنے کی سیٹنگز',
    groupReadingView: 'پڑھنے کا منظر',
    groupText: 'متن',
    groupTranslation: 'ترجمہ',
    groupAudio: 'آڈیو',
    groupNavigation: 'نیویگیشن',
    arabicSizeLabel: 'عربی فونٹ سائز',
    translationSizeLabel: 'ترجمہ فونٹ سائز',
    lineSpacingLabel: 'سطروں کا فاصلہ',
    resetReadingPrefs: 'سیٹنگز ری سیٹ کریں',
    goToLastRead: 'آخری پڑھے گئے مقام پر جائیں',
    moreActions: 'مزید',
    close: 'بند کریں',
    viewBothShort: 'دونوں',
    viewArabicShort: 'عربی',
    viewTranslationShort: 'ترجمہ',
    viewCompareShort: 'موازنہ',
    listenBtn: 'سنیں',
    pauseBtn: 'وقفہ',
    resumeBtn: 'چلائیں',
    textOptionsBtn: 'متن',
  },
  ar: {
    modeRecitation: 'تلاوة',
    modeRecitationDesc: 'استمع إلى تلاوة القرآن الكريم باللغة العربية.',
    modeRecitationMeaning: 'تلاوة وترجمة',
    modeRecitationMeaningDesc: 'استمع إلى العربية أولاً ثم الترجمة المختارة.',
    modeMeaningOnly: 'الترجمة فقط',
    modeMeaningOnlyDesc: 'استمع إلى الترجمة المختارة فقط.',
    deviceVoiceBadge: 'صوت الجهاز',
    recordedTranslationBadge: 'ترجمة مسجلة',
    recitationBadge: 'تلاوة عربية',
    tapToResume: 'اضغط لبدء الصوت',
    autoplayBlockedMsg: 'أوقف المتصفح التشغيل التلقائي. اضغط للبدء.',
    voiceUnavailableMsg: 'لا يوجد صوت مثبت لهذه اللغة على جهازك. يمكنك الاستماع إلى التلاوة العربية.',
    ttsUnsupportedMsg: 'القراءة بصوت الجهاز غير مدعومة في هذا المتصفح.',
    voiceTestLabel: 'تجربة الصوت',
    voiceTestSample: 'بسم الله الرحمن الرحيم.',
    voiceSelectLabel: 'صوت الجهاز',
    voiceAutoOption: 'تلقائي (الأفضل)',
    noMatchingVoicesMsg: 'لم يتم العثور على صوت مطابق.',
    reciterLabel: 'القارئ',
    audioModeLabel: 'وضع الصوت',
    translationAudioLangLabel: 'لغة الترجمة',
    autoNextAyah: 'الآية التالية تلقائياً',
    autoNextSurah: 'السورة التالية تلقائياً',
    autoScroll: 'تمرير تلقائي',
    followRecitation: 'متابعة التلاوة',
    repeatLabel: 'تكرار',
    repeatOff: 'إيقاف',
    repeatAyah: 'الآية',
    repeatAll: 'كل السور',
    sleepOff: 'إيقاف',
    nowPlaying: 'يعمل الآن',
    returnToPlaying: 'العودة إلى الآية الحالية',
    playingInAnotherSurah: 'يعمل',
    surahEndStopped: 'اكتملت سورة الناس (114).',
    loadingAudio: 'جاري تحميل الصوت...',
    highlightSection: 'التظليل',
    highlightLetter: 'توهج الحروف',
    highlightWord: 'تظليل الكلمة',
    highlightAyah: 'تظليل الآية',
    highlightOff: 'إيقاف',
    glowIntensity: 'شدة الإضاءة',
    intensitySubtle: 'خفيفة',
    intensityMedium: 'متوسطة',
    intensityVivid: 'واضحة',
    highlightColor: 'لون التظليل',
    colorGold: 'ذهبي دافئ',
    colorEmerald: 'زمردي هادئ',
    colorAmber: 'كهرماني',
    highlightFallbackNote: 'يتم الانتقال تلقائياً إلى تظليل الكلمة أو الآية عند عدم توفر توقيت الحروف.',
    translatorSelectTitle: 'اختر المترجم',
    translatorSelectHint: 'هذه ترجمات منشورة مختلفة لمعاني القرآن الكريم.',
    translatorRowwadName: 'مركز رواد للترجمة',
    translatorZakariaName: 'د. أبو بكر محمد زكريا',
    readerSettingsTitle: 'إعدادات القراءة',
    groupReadingView: 'طريقة العرض',
    groupText: 'النص',
    groupTranslation: 'الترجمة',
    groupAudio: 'الصوت',
    groupNavigation: 'التنقل',
    arabicSizeLabel: 'حجم الخط العربي',
    translationSizeLabel: 'حجم خط الترجمة',
    lineSpacingLabel: 'تباعد الأسطر',
    resetReadingPrefs: 'إعادة ضبط الإعدادات',
    goToLastRead: 'الذهاب إلى آخر قراءة',
    moreActions: 'المزيد',
    close: 'إغلاق',
    viewBothShort: 'معاً',
    viewArabicShort: 'عربي',
    viewTranslationShort: 'ترجمة',
    viewCompareShort: 'مقارنة',
    listenBtn: 'استماع',
    pauseBtn: 'إيقاف مؤقت',
    resumeBtn: 'تشغيل',
    textOptionsBtn: 'النص',
  },
};

export function getAudioStrings(lang: SupportedLanguage): AudioReaderStrings {
  return AUDIO_READER_STRINGS[lang] || AUDIO_READER_STRINGS.en;
}
