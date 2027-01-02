import { StructuredEducationLesson } from './education-types-phase2';
import { ISLAMHOUSE_CHAPTER_AUDIO } from './islamhouse-audio';

/**
 * Independent top-level Adhan & Iqamah Learning structured teaching lessons.
 * Supplements the existing 4 verified archive.org audio tracks in AdhanIqamahCard
 * with preparation, pause/elongation guidance, phrase-by-phrase response, Salawat,
 * post-Adhan dua, explicit no-pre-Adhan-fixed-formula note, and Iqamah variants.
 */
export const PHASE2_ADHAN_TEACHING_LESSONS: Record<string, StructuredEducationLesson> = {
  adhan_delivery_preparation: {
    id: 'adhan_delivery_preparation',
    title: {
      en: 'Adhan Preparation, Delivery Styles & Pause/Elongation (Tarsil)',
      bn: 'আযানের প্রস্তুতি, সুরের ধরন ও বিরতি-টান (তারসীল)',
      hi: 'अज़ान की तैयारी, अंदाज़ और ठहराव (तरसील)',
      ur: 'اذان کی تیاری، اسلوب اور وقف و مد (ترسیل)',
      ar: 'آداب الأذان وطريقة الأداء والترسّل والوقف',
    },
    subtitle: {
      en: 'Wudu, standing facing Qiblah, calm elongation guided by real human recordings & no fixed pre-Adhan prayer',
      bn: 'ওজু, কিবলামুখী হওয়া, আসল রেকর্ডিং দেখে ধীরস্থির টান ও আযানের আগে নির্দিষ্ট দুআ না থাকার স্পষ্ট নোট',
      hi: 'वुज़ू, क़िब्ला रुख़, असली रिकॉर्डिंग से अभ्यास व अज़ान से पहले तय दुआ का न होना',
      ur: 'وضو، قبلہ رخ، حقیقی ریکارڈنگ سے مشق اور اذان سے پہلے کسی مقرر دعا کا نہ ہونا',
      ar: 'الوضوء واستقبال القبلة والترسل في الأداء وتنبيه عدم ثبوت دعاء خاص قبل الأذان',
    },
    grading: 'sahih',
    gradingNote: {
      en: 'Important honesty check: There is NO authentically established fixed supplication to recite BEFORE giving the Adhan. Simply ensure the prayer time has entered, face the Qiblah (ideally with wudu), and begin directly with "Allahu Akbar".',
      bn: 'গুরুত্বপূর্ণ যাচাই নোট: আযান দেওয়ার আগে পড়ার জন্য কোনো নির্ধারিত সহীহ দুআ প্রমাণিত নেই। ওয়াক্ত হয়েছে নিশ্চিত করে কিবলামুখী হয়ে (ওজু অবস্থায় থাকা উত্তম) সরাসরি "আল্লাহু আকবার" দিয়ে শুরু করুন।',
      hi: 'महत्वपूर्ण नोट: अज़ान से पहले पढ़ने की कोई तय सहीह दुआ साबित नहीं है। सीधे "अल्लाहु अकबर" से शुरू करें।',
      ur: 'اہم وضاحت: اذان سے پہلے پڑھنے کی کوئی مخصوص مسنون دعا ثابت نہیں؛ براہِ راست "اللہ اکبر" سے شروع کریں۔',
      ar: 'تنبيه أمين: لم يثبت دعاء خاص مقيد قبل الأذان؛ بل يبدأ المؤذن مباشرة بالتكبير بعد دخول الوقت.',
    },
    sections: [
      {
        title: { en: 'Preparation Before Calling Adhan', bn: 'আযানের আগে প্রস্তুতি', hi: 'अज़ान से पहले तैयारी', ur: 'اذان سے پہلے تیاری', ar: 'الاستعداد قبل الأذان' },
        body: {
          en: 'Confirm the obligatory prayer time has entered, stand facing the Qiblah, place index fingers lightly in the ears (Abi Dawud 503), and turn the head (keeping chest toward Qiblah) right for "Hayya ‘alas-salah" and left for "Hayya ‘alal-falah". Wudu is strongly recommended though not a validity condition in all schools.',
          bn: 'ওয়াক্ত নিশ্চিত করুন, কিবলামুখী হয়ে দাঁড়ান, কানে আঙুল দিন (আবু দাউদ ৫০৩), এবং "হাইয়া আলাস সালাহ" বলার সময় ডানে ও "হাইয়া আলাল ফালাহ" বলার সময় বামে মুখ ঘোরান (বুক কিবলার দিকেই থাকবে)।',
          hi: 'वक़्त की पुष्टि करें, क़िब्ला रुख़ खड़े हों, कानों में उँगलियाँ रखें और हय्या अलस-सलाह पर दाएँ व हय्या अलल-फ़लाह पर बाएँ मुख करें।',
          ur: 'وقت کا یقین کریں، قبلہ رخ کھڑے ہوں، کانوں میں انگلیاں رکھیں اور حی علی الصلاۃ پر دائیں و حی علی الفلاح پر بائیں منہ پھیریں۔',
          ar: 'التأكد من دخول الوقت، استقبال القبلة، وضع الأصبعين في الأذنين، والالتفات يميناً ويساراً في الحيعلة.',
        },
      },
      {
        title: { en: 'Pauses, Elongation & Fajr Addition', bn: 'বিরতি, টান ও ফজরের বিশেষ বাক্য', hi: 'ठहराव, खिंचाव व फ़ज्र का अंतर', ur: 'وقف، مد اور فجر کا اضافہ', ar: 'الوقف والمد وزيادة الفجر' },
        body: {
          en: 'Listen to the real recordings above (short crisp style by Nasser al-Qatami vs melodic Tarsil style by Ahmed al-Imadi vs Fajr recording by Mishary al-Afasy). Keep natural pauses between sentences so listeners can repeat each phrase. Never over-stretch letters incorrectly (avoid changing meaning). In Fajr Adhan add "As-salatu khayrum minan-nawm" twice after "Hayya ‘alal-falah" (Abu Dawud 501).',
          bn: 'উপরের আসল রেকর্ডিংগুলো শুনে অনুশীলন করুন (সংক্ষিপ্ত স্পষ্ট ধারা: নাসের আল-কাতামী; সুরেলা তারসীল ধারা: আহমদ আল-ইমাদী; ফজর: মিশারী আল-আফাসী)। প্রতিটি বাক্যের পর থামুন যেন শ্রোতা জবাব দিতে পারেন। ফজরে "হাইয়া আলাল ফালাহ"-এর পর ২ বার "আস-সালাতু খাইরুম মিনান নাওম" যোগ করুন।',
          hi: 'ऊपर दी गई असली रिकॉर्डिंग सुनकर ठहराव सीखें। फ़ज्र में "अस-सलातु ख़ैरुम मिनन-नौम" दो बार जोड़ें।',
          ur: 'اوپر موجود حقیقی ریکارڈنگ سن کر وقف اور انداز سیکھیں۔ فجر میں "الصلاۃ خیر من النوم" دو بار شامل کریں۔',
          ar: 'استمع للتسجيلات الحقيقية أعلاه لملاحظة الترسل والوقف، وزِد "الصلاة خير من النوم" مرتين في الفجر.',
        },
      },
    ],
    references: ['Sahih al-Bukhari 606', 'Sunan Abi Dawud 501', 'Sunan Abi Dawud 503'],
    searchKeywords: ['adhan', 'tarsil', 'fajr adhan', 'style', 'আযান শিক্ষা', 'তারসীল', 'অ্যাযান'],
  },

  adhan_response_and_post_dua: {
    id: 'adhan_response_and_post_dua',
    title: {
      en: 'Responding Phrase-by-Phrase, Salawat & Post-Adhan Dua',
      bn: 'আযানের জবাব, দরূদ ও আযানের পরের সহীহ দুআ',
      hi: 'अज़ान का जवाब, दरूद और बाद की दुआ',
      ur: 'اذان کا جواب، درود اور بعد کی مسنون دعا',
      ar: 'إجابة المؤذن والصلاة على النبي والدعاء بعد الأذان',
    },
    subtitle: {
      en: 'Exact Muslim 384/385 response, Salawat & Bukhari 614 Wasilah supplication with verified chapter audio',
      bn: 'মুসলিম ৩৮৪/৩৮৫ অনুযায়ী জবাব, দরূদ ও বুখারী ৬১৪-এর দুআ (যাচাইকৃত অধ্যায় অডিওসহ)',
      hi: 'मुस्लिम 384/385 जवाब, दरूद व बुख़ारी 614 दुआ (अध्याय ऑडियो सहित)',
      ur: 'مسلم 384/385 کے مطابق جواب، درود اور بخاری 614 کی دعا',
      ar: 'متابعة المؤذن والصلاة على النبي ودعاء الوسيلة (البخاري 614)',
    },
    grading: 'sahih',
    arabicText:
      'اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ، وَالصَّلَاةِ الْقَائِمَةِ، آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ، وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ',
    transliteration: {
      en: 'Allahumma Rabba hadhihid-da‘watit-tammah, was-salatil-qa’imah, ati Muhammadanil-wasilata wal-fadilah, wab‘ath-hu maqamam-mahmudanilladhi wa‘adtah.',
      bn: 'আল্লাহুম্মা রাব্বা হাযিহিদ দা‘ওয়াতিত তাম্মাহ, ওয়াস-সালাতিল কায়িমাহ, আতি মুহাম্মাদানিল ওয়াসীলাতা ওয়াল ফাদীলাহ, ওয়াব‘আসহু মাকামাম মাহমুদানিল্লাযী ওয়া‘আদতাহ।',
      hi: 'अल्लाहुम्मा रब्बा हाज़िहिद-दअवतित-ताम्मह, वस-सलातिल-क़ाइमह, आति मुहम्मदनिल-वसीलता वल-फ़ज़ीलह, वबअसहू मक़ामम-महमूदनिल्लज़ी वअदतह।',
      ur: 'اللھم رب ھذہ الدعوۃ التامۃ والصلاۃ القائمۃ آت محمداً الوسیلۃ والفضیلۃ وابعثہ مقاماً محموداً الذی وعدتہ۔',
      ar: 'اللهم رب هذه الدعوة التامة والصلاة القائمة، آت محمداً الوسيلة والفضيلة، وابعثه مقاماً محموداً الذي وعدته.',
    },
    translation: {
      en: 'O Allah, Lord of this perfect call and established prayer, grant Muhammad al-Wasilah and excellence, and raise him to the praised station that You have promised him.',
      bn: 'হে আল্লাহ! এই পরিপূর্ণ আহ্বান ও প্রতিষ্ঠিত নামাজের প্রতিপালক! মুহাম্মদ (সা.)-কে ওয়াসীলা ও মর্যাদা দান করুন এবং তাঁকে সেই প্রশংসিত স্থানে অধিষ্ঠিত করুন যার প্রতিশ্রুতি আপনি তাঁকে দিয়েছেন।',
      hi: 'ऐ अल्लाह! इस मुकम्मल पुकार व क़ायम नमाज़ के रब, मुहम्मद (स.) को वसीला व फ़ज़ीलत अता फ़रमा और उन्हें मक़ाम-ए-महमूद पर पहुँचा।',
      ur: 'اے اللہ! اس کامل پکار اور قائم ہونے والی نماز کے رب، محمد ﷺ کو وسیلہ اور فضیلت عطا فرما اور انہیں مقامِ محمود پر فائز فرما۔',
      ar: 'اللهم رب هذه الدعوة التامة والصلاة القائمة آت محمداً الوسيلة والفضيلة وابعثه مقاماً محموداً الذي وعدته.',
    },
    sections: [
      {
        title: { en: 'Phrase-by-Phrase Response & Iqamah Distinctions', bn: 'বাক্যভিত্তিক জবাব ও ইকামাতের পার্থক্য', hi: 'जुमला-दर-जुमला जवाब व इक़ामत', ur: 'جواب کی ترتیب اور اقامت کا فرق', ar: 'كيفية الإجابة وفروق الإقامة' },
        body: {
          en: 'Repeat every Adhan phrase after the Mu’adhdhin, except at "Hayya ‘alas-salah" and "Hayya ‘alal-falah", where you say "La hawla wa la quwwata illa billah" (Muslim 385). At Fajr "As-salatu khayrum minan-nawm", repeat the same line — note that the popular reply "Sadaqta wa barirta" is NOT established in authentic hadith. After finishing Adhan, send Salawat on the Prophet ﷺ, then recite the Wasilah dua (Bukhari 614). Note on Iqamah: "Qad qamatis-salah" has a weak-chain narration for replying "Aqamahallahu wa adamaha" (Abu Dawud 528), while many scholars recommend repeating it like the rest.',
          bn: 'মুয়াযযিন যা বলেন তা-ই বলুন, তবে "হাইয়া আলাস সালাহ" ও "হাইয়া আলাল ফালাহ"-এর জবাবে বলুন "লা হাওলা ওয়া লা কুওয়াতা ইল্লা বিল্লাহ" (মুসলিম ৩৮৫)। ফজরের "আস-সালাতু খাইরুম মিনান নাওম"-এর জবাবেও একই বাক্য বলুন — প্রচলিত "সাদাকতা ওয়া বারিরতা" সহীহ হাদীসে প্রমাণিত নয়। আযান শেষে দরূদ পড়ে উপরের দুআ (বুখারী ৬১৪) পড়ুন। ইকামাতে "আকামাহাল্লাহু ওয়া আদামাহা" বর্ণনাটি দুর্বল সনদের (আবু দাউদ ৫২৮)।',
          hi: 'हय्या अलस-सलाह/फ़लाह पर "ला हौला व ला क़ुव्वता इल्ला बिल्लाह" कहें। "सदक़्ता व बरिरता" सहीह हदीस से साबित नहीं। अंत में दरूद और बुख़ारी 614 की दुआ पढ़ें।',
          ur: 'حی علی الصلاۃ اور الفلاح پر حوقلہ کہیں۔ "صدقت وبررت" صحیح حدیث سے ثابت نہیں۔ آخر میں درود اور بخاری 614 کی دعا پڑھیں۔',
          ar: 'يُقال مثل قول المؤذن إلا في الحيعلة فيُقال الحوقلة (مسلم 385). وعبارة «صدقت وبررت» لا تثبت بسند صحيح. ثم يُصلى على النبي ﷺ ويُدعى بدعاء البخاري (614).',
        },
      },
    ],
    references: ['Sahih Muslim 384–385', 'Sahih al-Bukhari 614', 'Sunan Abi Dawud 528 (weak note on Iqamah reply)'],
    verifiedAudio: [ISLAMHOUSE_CHAPTER_AUDIO.adhan_adhkar],
    relatedDuaIds: ['dua_after_adhan'],
    searchKeywords: ['adhan response', 'post adhan dua', 'sadaqta', 'iqamah reply', 'আযানের জবাব', 'দরূদ', 'ইকামাত'],
  },
};
