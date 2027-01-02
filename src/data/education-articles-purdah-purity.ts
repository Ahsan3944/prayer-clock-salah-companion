import { StructuredEducationLesson } from './education-types-phase2';

/**
 * Expanded individual Purdah & Modesty lessons (shown ABOVE Purity inside
 * purification_modesty) plus Purity principle lesson extensions.
 */
export const PHASE2_PURDAH_AND_PURITY_LESSONS: Record<string, StructuredEducationLesson> = {
  purdah_men_clothing: {
    id: 'purdah_men_clothing',
    title: {
      en: 'Men’s Dress, Awrah & Modesty',
      bn: 'পুরুষের পোশাক, সতর ও শালীনতা',
      hi: 'पुरुषों का लिबास, सतर और शालीनता',
      ur: 'مردوں کا لباس، ستر اور حیا',
      ar: 'لباس الرجل وعورته وحياؤه',
    },
    subtitle: {
      en: 'Covering the awrah, loose non-transparent garments, humility & avoiding arrogance',
      bn: 'সতর ঢাকা, ঢিলেঢালা ও অস্বচ্ছ পোশাক, বিনয় ও অহংকার বর্জন',
      hi: 'सतर ढंकना, ढीला व सादा लिबास और घमंड से बचना',
      ur: 'ستر پوشی، باوقار لباس، سادگی اور تکبر سے بچاؤ',
      ar: 'ستر العورة والملبس المحتشم والتواضع وتجنب الكبر',
    },
    grading: 'quran',
    schoolNote: {
      en: 'All four Sunni schools agree that a man’s core awrah in front of non-mahram people and in prayer is from the navel to the knee (with nuanced differences on whether the navel and knee boundaries themselves are included).',
      bn: 'চারটি মাযহাবই একমত যে পুরুষের মূল সতর নাভি থেকে হাঁটু পর্যন্ত (নাভি ও হাঁটু অন্তর্ভুক্ত কি না সে বিষয়ে সূক্ষ্ম মতপার্থক্য রয়েছে)।',
      hi: 'चारों मज़हबों में पुरुष का बुनियादी सतर नाफ़ से घुटने तक है।',
      ur: 'چاروں مذاہب میں مرد کا بنیادی ستر ناف سے گھٹنے تک ہے (ناف اور گھٹنے کی حد میں جزوی فرق ہے)۔',
      ar: 'يتفق الفقهاء على أن عورة الرجل ما بين السرة والركبة (مع خلاف جزئي في دخول السرة والركبة نفسيهما).',
    },
    sections: [
      {
        title: { en: 'Modest Clothing Principles', bn: 'শালীন পোশাকের মূলনীতি', hi: 'शालीन लिबास के उसूल', ur: 'باوقار لباس کے اصول', ar: 'أصول لباس الرجل' },
        body: {
          en: 'Dress cleanly, modestly, and without arrogance or imitation of extravagance. Loose, non-transparent clothes that cover the awrah properly fulfill prayer and social requirements.',
          bn: 'পরিচ্ছন্ন, শালীন ও অহংকারমুক্ত পোশাক পরিধান করা উচিত। ঢিলেঢালা ও অস্বচ্ছ পোশাক যা সতর সম্পূর্ণ ঢেকে রাখে, নামাজ ও সামাজিক শালীনতা উভয় ক্ষেত্রেই জরুরি।',
          hi: 'साफ़, शालीन और बिना घमंड के ढीला व अपारदर्शी लिबास पहनना चाहिए।',
          ur: 'صاف، سادہ، ڈھیلا اور غیر شفاف لباس پہننا چاہیے جو ستر کو اچھی طرح ڈھانپے۔',
          ar: 'يُطلب النظافة والستر والبعد عن الخيلاء والإسراف، مع ارتداء ثياب فضفاضة غير شفافة.',
        },
      },
      {
        title: { en: 'Silk, Gold & Lowering the Gaze', bn: 'রেশম, স্বর্ণ ও দৃষ্টির হেফাজত', hi: 'रेशम, सोना और निगाह नीची रखना', ur: 'ریشم، سونا اور غضِ بصر', ar: 'الحرير والذهب وغض البصر' },
        body: {
          en: 'Authentic narrations prohibit men from wearing pure silk and gold jewelry (Sahih Muslim 2067, Sunan Abi Dawud 4057), and the Quran commands believing men first to lower their gaze and guard their modesty (Quran 24:30).',
          bn: 'পুরুষদের জন্য খাঁটি রেশম ও স্বর্ণের অলংকার নিষিদ্ধ (সহীহ মুসলিম ২০৬৭)। আর কুরআন প্রথমে পুরুষদেরকেই দৃষ্টি অবনত রাখতে ও লজ্জাস্থান হেফাজত করতে নির্দেশ দিয়েছে (কুরআন ২৪:৩০)।',
          hi: 'पुरुषों के लिए ख़ालिस रेशम व सोना मना है (सहीह मुस्लिम 2067), और क़ुरआन पहले मर्दों को निगाह नीची रखने का हुक्म देता है (24:30)।',
          ur: 'مردوں کے لیے خالص ریشم اور سونا ممنوع ہے (صحیح مسلم 2067)، اور قرآن پہلے مومن مردوں کو نگاہیں نیچی رکھنے کا حکم دیتا ہے (24:30)۔',
          ar: 'يحرم على الرجال الحرير الخالص والذهب (مسلم 2067)، وقد بدأ القرآن بأمر المؤمنين بغض البصر وحفظ الفرج (النور: 30).',
        },
      },
    ],
    references: ['Quran 24:30', 'Quran 7:26', 'Sahih Muslim 2067'],
    relatedDuaIds: ['dua_wearing_clothes', 'dua_wearing_new_garment'],
    searchKeywords: ['men clothing', 'awrah', 'purdah', 'modesty', 'পুরুষের পোশাক', 'সতর', 'পর্দা'],
  },

  purdah_women_clothing: {
    id: 'purdah_women_clothing',
    title: {
      en: 'Women’s Dress, Awrah & Hijab',
      bn: 'নারীর পোশাক, সতর ও পর্দা (হিজাব)',
      hi: 'महिलाओं का लिबास, सतर और हिजाब',
      ur: 'خواتین کا لباس، ستر اور حجاب',
      ar: 'لباس المرأة وعورتها وحجابها',
    },
    subtitle: {
      en: 'Dignity, outer covering, loose opaque fabric & school differences on niqab',
      bn: 'মর্যাদা, ঢিলেঢালা ও অস্বচ্ছ আবরণ এবং নিকাব বিষয়ে মাযহাবগত মতপার্থক্য',
      hi: 'गरिमा, ढीला व अपारदर्शी पहनावा और नक़ाब संबंधी राय',
      ur: 'وقار، کھلا غیر شفاف لباس اور نقاب کے فقہی اقوال',
      ar: 'الحشمة والستر والخلاف الفقهي المعتبر في النقاب',
    },
    grading: 'quran',
    schoolNote: {
      en: 'Majority view (Hanafi, Maliki, Shafi‘i): A woman’s awrah before non-mahram men is the entire body except face and hands. Many Hanbali and some contemporary/traditional scholars consider covering the face (niqab) obligatory or strongly recommended. All agree clothing must be loose, opaque, and dignified.',
      bn: 'অধিকাংশ মাযহাব (হানাফি, মালেকী, শাফেয়ী): গায়রে মাহরামের সামনে নারীর মুখমণ্ডল ও কবজি পর্যন্ত হাত ব্যতীত সম্পূর্ণ শরীর সতর। হাম্বলি ও কিছু আলেম মুখ ঢাকাকেও (নিকাব) ওয়াজিব বা উত্তম মনে করেন। সকলেই ঢিলেঢালা ও অস্বচ্ছ পোশাকের বিষয়ে একমত।',
      hi: 'अधिकांश मज़हब (हनफ़ी, मालिकी, शाफ़ई): चेहरे व हथेलियों के सिवा पूरा शरीर सतर है। हंबली व कई उलेमा नक़ाब को भी ज़रूरी या बेहतर मानते हैं।',
      ur: 'جمہور (حنفی، مالکی، شافعی): چہرہ اور ہتھیلیوں کے سوا پورا بدن ستر ہے۔ حنبلی اور بعض علماء نقاب کو واجب یا مستحب قرار دیتے ہیں۔',
      ar: 'الجمهور (الحنفية والمالكية والشافعية): ستر جميع البدن عدا الوجه والكفين؛ وذهب الحنابلة وطائفة من العلماء إلى وجوب أو استحباب تغطية الوجه.',
    },
    sections: [
      {
        title: { en: 'Quranic Foundations', bn: 'কুরআনের নির্দেশনা', hi: 'क़ुरआनी निर्देश', ur: 'قرآنی بنیادیں', ar: 'الأصل القرآني' },
        body: {
          en: 'Surah An-Nur (24:31) instructs believing women to lower their gaze, guard their modesty, and draw their headcoverings over their chests; Surah Al-Ahzab (33:59) instructs extending outer garments (jilbab) so they are recognized with dignity and protected from harm.',
          bn: 'সূরা আন-নূর (২৪:৩১)-এ দৃষ্টি অবনত রাখা ও মাথার ওড়না বক্ষদেশের ওপর টেনে দেওয়ার নির্দেশ এসেছে। সূরা আল-আহযাব (৩৩:৫৯)-এ শালীন ও নিরাপদ পরিচয়ের জন্য চাদর (জিলবাব) পরিধানের নির্দেশ রয়েছে।',
          hi: 'सूरह अन-नूर (24:31) और अल-अहज़ाब (33:59) में निगाह नीची रखने, दुपट्टा सीने पर डालने और गरिमामय बाहरी चादर का हुक्म है।',
          ur: 'سورۃ النور (24:31) اور الأحزاب (33:59) میں نگاہ کی حفاظت، دوپٹے کو سینے پر ڈالنے اور جلباب اوڑھنے کا حکم وارد ہے۔',
          ar: 'أمرت سورة النور (31) بغض البصر وضرب الخمر على الجيوب، وأمرت الأحزاب (59) بإدناء الجلابيب للستر والحماية.',
        },
      },
      {
        title: { en: 'Qualities of Modest Dress', bn: 'পোশাকের শালীন বৈশিষ্ট্য', hi: 'शालीन पोशाक की खूबियाँ', ur: 'باوقار لباس کی صفات', ar: 'شروط اللباس المحتشم' },
        body: {
          en: 'Garments should cover the required body parts, be thick enough not to show skin beneath, loose enough not to outline the figure, and free from showy arrogance.',
          bn: 'পোশাক প্রয়োজনীয় অংশ ঢেকে রাখবে, পাতলা বা স্বচ্ছ হবে না, আঁটসাঁট হবে না এবং প্রদর্শনী ও অহংকারমুক্ত হবে।',
          hi: 'लिबास मोटा (अपारदर्शी), ढीला और दिखावे से दूर होना चाहिए।',
          ur: 'لباس موٹا، کھلا اور دکھاوے و فخر سے پاک ہونا چاہیے۔',
          ar: 'أن يكون ساتراً غير شفاف ولا ضيق يصف البدن ولا لباس شهرة وتفاخر.',
        },
      },
    ],
    references: ['Quran 24:31', 'Quran 33:59', 'Quran 7:26'],
    relatedDuaIds: ['dua_wearing_clothes', 'dua_wearing_new_garment'],
    searchKeywords: ['women clothing', 'hijab', 'niqab', 'awrah', 'purdah', 'নারীর পোশাক', 'হিজাব', 'পর্দা'],
  },

  purdah_gaze_and_privacy: {
    id: 'purdah_gaze_and_privacy',
    title: {
      en: 'Lowering the Gaze & Seeking Permission (Privacy)',
      bn: 'দৃষ্টি সংযত রাখা ও প্রবেশের আগে অনুমতি নেওয়া (গোপনীয়তা)',
      hi: 'निगाह नीची रखना और प्रवेश से पहले इजाज़त लेना',
      ur: 'نگاہ کی حفاظت اور استئذان (گھر میں پرائیویسی)',
      ar: 'غض البصر والاستئذان وحرمة البيوت',
    },
    subtitle: {
      en: 'Three times of household privacy and respectful permission before entering rooms',
      bn: 'অন্যের ঘরে বা কক্ষে প্রবেশের আদব ও পরিবারের তিন সময় গোপনীয়তা',
      hi: 'दूसरों के घर/कमरे में आने के आदाब व तीन ख़ास वक़्त',
      ur: 'اجازت لے کر داخل ہونا اور گھر کے تین خصوصی اوقات',
      ar: 'آداب الاستئذان والعورات الثلاث في البيت',
    },
    grading: 'quran',
    sections: [
      {
        title: { en: 'Entering Homes & Rooms', bn: 'ঘর ও কক্ষে প্রবেশের অনুমতি', hi: 'घर व कमरे में इजाज़त', ur: 'گھر اور کمرے میں اجازت', ar: 'الاستئذان قبل الدخول' },
        body: {
          en: 'Do not enter another person’s home without greeting with Salam and asking permission (Quran 24:27–28). If asked to turn back, return gracefully without resentment. Knock gently up to three times (Sahih al-Bukhari 6245).',
          bn: 'সালাম ও অনুমতি ছাড়া অন্যের ঘরে প্রবেশ করবেন না (কুরআন ২৪:২৭–২৮)। ফিরে যেতে বললে মন খারাপ না করে ফিরে যান। সর্বোচ্চ তিনবার অনুমতি চাওয়া সুন্নাহ (সহীহ বুখারী ৬২৪৫)।',
          hi: 'सलाम और इजाज़त के बिना किसी के घर में दाख़िल न हों (24:27–28)। तीन बार तक इजाज़त माँगें।',
          ur: 'سلام اور اجازت کے بغیر کسی کے گھر میں داخل نہ ہوں (24:27–28)۔ زیادہ سے زیادہ تین بار اجازت طلب کریں۔',
          ar: 'لا تدخلوا بيوتاً غير بيوتكم حتى تستأنسوا وتسلموا (النور: 27–28)، والاستئذان ثلاثاً (البخاري 6245).',
        },
      },
      {
        title: { en: 'Privacy Inside the Family Home', bn: 'নিজ ঘরের তিনটি গোপনীয় সময়', hi: 'घर के भीतर निजता के तीन समय', ur: 'گھر کے اندر تین اوقاتِ خلوت', ar: 'الأوقات الثلاثة داخل البيت' },
        body: {
          en: 'Quran 24:58 directs children and household members to ask permission before entering parents’ rooms during three times of rest/undress: before Fajr, during midday rest, and after Isha prayer.',
          bn: 'কুরআন ২৪:৫৮ অনুসারে তিনটি সময়ে (ফজরের আগে, দুপুরে বিশ্রামের সময় এবং ইশার পরে) পরিবারের সদস্যরাও মা-বাবার কক্ষে প্রবেশের আগে অনুমতি নেবেন।',
          hi: 'क़ुरआन 24:58 के अनुसार फ़ज्र से पहले, दोपहर आराम में और इशा के बाद कमरे में आने से पहले इजाज़त ज़रूरी है।',
          ur: 'قرآن 24:58 کے مطابق فجر سے پہلے، دوپہر کے آرام میں اور عشاء کے بعد کمرے میں جانے سے قبل اجازت ضروری ہے۔',
          ar: 'أمر الله في سورة النور (58) بالاستئذان في ثلاث عورات: قبل الفجر، وحين الظهيرة، وبعد العشاء.',
        },
      },
    ],
    references: ['Quran 24:27–31', 'Quran 24:58', 'Sahih al-Bukhari 6245'],
    relatedDuaIds: ['dua_entering_home', 'dua_leaving_home'],
    searchKeywords: ['gaze', 'privacy', 'permission', 'isti’dhan', 'গোপনীয়তা', 'অনুমতি', 'দৃষ্টি'],
  },

  purdah_guests_conduct: {
    id: 'purdah_guests_conduct',
    title: {
      en: 'Conduct with Guests & Non-Mahram Etiquette',
      bn: 'মেহমানদারি, পর্দা রক্ষা ও গায়রে মাহরামের সাথে শালীন আচরণ',
      hi: 'मेहमानों के साथ आदाब व मर्यादित व्यवहार',
      ur: 'مہمانوں اور غیر محرم کے ساتھ باوقار آداب',
      ar: 'آداب الضيافة والوقار مع غير المحارم',
    },
    subtitle: {
      en: 'Balancing generous hospitality with family privacy and dignified boundaries',
      bn: 'উদার মেহমানদারির পাশাপাশি পরিবারের পর্দা ও সম্মানজনক সীমারেখা রক্ষা',
      hi: 'अच्छी मेहमाननवाज़ी और घर की निजता का संतुलन',
      ur: 'مہمان نوازی اور گھریلو حیا و حدود کا توازن',
      ar: 'الموازنة بين إكرام الضيف وحفظ حرمة البيت والحياء',
    },
    grading: 'sahih',
    sections: [
      {
        title: { en: 'Hospitality With Dignity', bn: 'সম্মান ও শালীনতার সাথে মেহমানদারি', hi: 'गरिमा के साथ मेहमाननवाज़ी', ur: 'وقار کے ساتھ ضیافت', ar: 'إكرام الضيف بحدود الحياء' },
        body: {
          en: 'Honoring a guest is a sign of faith (Sahih al-Bukhari 6018). At the same time, hosts arrange seating and service thoughtfully so women and men maintain privacy, comfortable modesty, and polite, clear communication (Quran 33:53).',
          bn: 'মেহমানকে সম্মান করা ঈমানের নিদর্শন (সহীহ বুখারী ৬০১৮)। একইসাথে এমনভাবে বসা ও আপ্যায়নের ব্যবস্থা করা উচিত যেন নারী-পুরুষ উভয়ের পর্দা, স্বস্তি ও শালীন ভাষা বজায় থাকে (কুরআন ৩৩:৫৩)।',
          hi: 'मेहमान का सम्मान ईमान की निशानी है (बुख़ारी 6018), और साथ ही पर्दे व निजता की मर्यादा भी रखी जाए।',
          ur: 'مہمان نوازی ایمان کی علامت ہے (بخاری 6018)، تاہم بیٹھنے اور خدمت میں حیا و پردے کا لحاظ رکھا جائے۔',
          ar: 'إكرام الضيف من الإيمان (البخاري 6018)، مع تنظيم المجلس والضيافة بما يحفظ الستر والحياء.',
        },
      },
    ],
    references: ['Sahih al-Bukhari 6018', 'Quran 33:53'],
    searchKeywords: ['guest', 'hospitality', 'purdah', 'মেহমান', 'আতিথেয়তা', 'পর্দা'],
  },

  purdah_humility_anti_ostentation: {
    id: 'purdah_humility_anti_ostentation',
    title: {
      en: 'Humility & Not Showing Off Possessions or Food (Adab, Not Legal Purdah)',
      bn: 'বিনয় ও দরিদ্রের সামনে খাবার/সম্পদ প্রদর্শন না করা (আদব — আইনি পর্দার সংজ্ঞা নয়)',
      hi: 'विनम्रता और ग़रीबों के सामने दिखावे से बचना (आदाब, क़ानूनी पर्दा नहीं)',
      ur: 'تواضع اور غریبوں کے سامنے نعمتوں کی نمائش نہ کرنا (آداب، شرعی پردے کی تعریف نہیں)',
      ar: 'التواضع وعدم التفاخر بالطعام والممتلكات (أدب لا تعريف فقهي للحجاب)',
    },
    subtitle: {
      en: 'Honest distinction: kindness & anti-ostentation are general Islamic adab, distinct from legal awrah/hijab rules',
      bn: 'স্বচ্ছ পার্থক্য: এটি সদাচার ও অহংকার বর্জনের আদব; পর্দার স্বতন্ত্র ফিকহী সংজ্ঞা নয়',
      hi: 'स्पष्ट भेद: यह नैतिक आदाब व दया है, फ़िक़्ही पर्दे की अलग परिभाषा नहीं',
      ur: 'واضح فرق: یہ تواضع اور رحم دلی کے آداب ہیں، حجاب کی مستقل فقہی تعریف نہیں',
      ar: 'تنبيه مهم: هذا من آداب التواضع والرحمة وليس تعريفاً فقهياً مستقلاً للحجاب',
    },
    grading: 'etiquette',
    gradingNote: {
      en: 'Important clarification: Avoiding showing off food, wealth, or new possessions in front of poorer neighbors is praised Islamic humility and compassion (adab / anti-ostentation). It must NOT be presented as a standalone legal definition of Purdah/Hijab.',
      bn: 'গুরুত্বপূর্ণ স্পষ্টীকরণ: দরিদ্র মানুষের সামনে খাবার, সম্পদ বা দামী জিনিস প্রদর্শন না করা ইসলামের উত্তম আদব, দয়া ও অহংকার বর্জন। একে পর্দা/হিজাবের স্বতন্ত্র আইনি বা ফিকহী সংজ্ঞা বলা সঠিক নয়।',
      hi: 'महत्वपूर्ण स्पष्टीकरण: ग़रीबों के सामने खाना या संपत्ति का दिखावा न करना इस्लामी आदाब व हमदर्दी है — इसे पर्दे की अलग फ़िक़्ही परिभाषा नहीं कहा जाना चाहिए।',
      ur: 'اہم وضاحت: غریبوں کے سامنے کھانے یا مال کی نمائش نہ کرنا اسلامی تواضع اور ہمدردی کا ادب ہے، اسے پردے کی الگ شرعی تعریف قرار دینا درست نہیں۔',
      ar: 'توضيح أمين: تجنب التفاخر بالطعام أو الممتلكات أمام الفقراء من آداب التواضع والرحمة، ولا يُعدّ تعريفاً فقهياً مستقلاً للحجاب.',
    },
    sections: [
      {
        title: { en: 'Compassion & Avoiding Showy Display', bn: 'সহমর্মিতা ও প্রদর্শনী বর্জন', hi: 'हमदर्दी और दिखावे से बचाव', ur: 'ہمدردی اور نمائش سے پرہیز', ar: 'الرحمة وتجنب المباهاة' },
        body: {
          en: 'Share food warmly with neighbors when you can (Sahih Muslim 2625: when cooking broth, add extra water and share). Do not boast about clothes, gadgets, homes, or feasts, and avoid harming the feelings of those facing hardship.',
          bn: 'সম্ভব হলে প্রতিবেশীর সাথে খাবার ভাগ করে নিন (সহীহ মুসলিম ২৬২৫)। পোশাক, খাবার বা সম্পদ নিয়ে অহংকার ও প্রদর্শনী করবেন না, এবং অভাবী মানুষের মনে কষ্ট দেবেন না।',
          hi: 'पड़ोसियों के साथ खाना बाँटें (मुस्लिम 2625) और किसी ग़रीब के दिल को दिखावे से न दुखाएँ।',
          ur: 'پڑوسیوں کو کھانے میں شریک کریں (مسلم 2625) اور کسی حاجت مند کا دل نمائش سے نہ دکھائیں۔',
          ar: 'شارك الجار الطعام (مسلم 2625: إذا طبخت مرقة فأكثر ماءها وتعاهد جيرانك)، وتجنب التفاخر وكسر قلوب الفقراء.',
        },
      },
      {
        title: { en: 'Moderation & Gratitude', bn: 'মিতব্যয়িতা ও কৃতজ্ঞতা', hi: 'मितव्ययिता और शुक्र', ur: 'میانہ روی اور شکر', ar: 'الاقتصاد والشكر' },
        body: {
          en: 'Islam prohibits arrogance and wastefulness (Quran 7:31, 17:27, 31:18). Being humble in lifestyle honors Allah’s blessings without hiding gratitude or hurting the poor.',
          bn: 'ইসলাম অপচয় ও অহংকার নিষিদ্ধ করেছে (কুরআন ৭:৩১, ৩১:১৮)। সাধারণ জীবনযাপন ও বিনয় আল্লাহর নিয়ামতের প্রতি কৃতজ্ঞতা প্রকাশের সুন্দর রূপ।',
          hi: 'क़ुरआन (7:31, 31:18) फ़िज़ूलख़र्ची और घमंड से मना करता है।',
          ur: 'قرآن (7:31، 31:18) اسراف اور تکبر سے منع کرتا ہے۔',
          ar: 'نهى القرآن عن الإسراف والخيلاء (الأعراف: 31، لقمان: 18)، والتواضع من تمام شكر النعمة.',
        },
      },
    ],
    references: ['Sahih Muslim 2625 (sharing food)', 'Quran 7:31', 'Quran 31:18', 'Sahih Muslim 91 (arrogance)'],
    searchKeywords: ['humility', 'show off', 'ostentation', 'poor', 'food', 'adab', 'বিনয়', 'অহংকার', 'দরিদ্র', 'খাবার'],
  },

  purity_principles_clothing: {
    id: 'purity_principles_clothing',
    title: {
      en: 'Purity Principles, Clean Clothing & Fitrah Hygiene',
      bn: 'পবিত্রতার মূলনীতি, পরিচ্ছন্ন পোশাক ও ফিতরাতের পরিচ্ছন্নতা',
      hi: 'पाकीज़गी के उसूल, साफ़ लिबास और फ़ितरत की सफ़ाई',
      ur: 'طہارت کے اصول، پاک لباس اور سننِ فطرت',
      ar: 'أصول الطهارة ونظافة الثياب وسنن الفطرة',
    },
    subtitle: {
      en: 'Body, clothes & place cleanliness plus natural acts of Fitrah (Bukhari 5889)',
      bn: 'শরীর, পোশাক ও স্থানের পবিত্রতা এবং ফিতরাতের ৫টি সুন্নাত',
      hi: 'बदन, कपड़े और जगह की पाकी तथा फ़ितरत की पाँच बातें',
      ur: 'بدن، لباس اور جگہ کی صفائی اور سننِ فطرت',
      ar: 'طهارة البدن والثوب والمكان وخصال الفطرة',
    },
    grading: 'sahih',
    sections: [
      {
        title: { en: 'Three Areas of Cleanliness for Prayer', bn: 'নামাজের জন্য তিনটি স্থানের পবিত্রতা', hi: 'नमाज़ के लिए तीन पाक चीज़ें', ur: 'نماز کے لیے تین طہارتیں', ar: 'طهارات الصلاة الثلاث' },
        body: {
          en: 'Ensure cleanliness of: (1) body, (2) clothing (Quran 74:4), and (3) place of prayer. Doubt alone does not make something impure: certainty is not removed by mere suspicion.',
          bn: 'নামাজের আগে (১) শরীর, (২) পোশাক (কুরআন ৭৪:৪) এবং (৩) নামাজের স্থান পবিত্র রাখা আবশ্যক। শুধু সন্দেহে কোনো পাক জিনিস নাপাক হয় না; নিশ্চিত নাপাকি নিশ্চিতভাবে দূর করতে হয়।',
          hi: 'नमाज़ के लिए बदन, कपड़े और जगह का पाक होना ज़रूरी है। सिर्फ़ शक से पाक चीज़ नापाक नहीं होती।',
          ur: 'بدن، لباس اور جائے نماز کی طہارت ضروری ہے۔ محض شک سے پاک چیز ناپاک نہیں ہوتی۔',
          ar: 'طهارة البدن والثوب والمكان، واليقين لا يزول بالشك في أحكام النجاسة.',
        },
      },
      {
        title: { en: 'Acts of Fitrah (Natural Hygiene)', bn: 'ফিতরাতের স্বাভাবিক পরিচ্ছন্নতা', hi: 'फ़ितरत की सफ़ाई', ur: 'سننِ فطرت', ar: 'سنن الفطرة' },
        body: {
          en: 'Five well-known practices (Sahih al-Bukhari 5889): trimming nails, trimming the mustache, removing armpit hair, removing pubic hair, and circumcision (for males). Daily oral care with miswak/toothbrush is also strongly encouraged.',
          bn: 'সহীহ বুখারী ৫৮৮৯ অনুযায়ী ফিতরাতের ৫টি কাজ: নখ কাটা, গোঁফ ছোট করা, বগলের লোম পরিষ্কার, নাভির নিচের লোম পরিষ্কার ও খতনা। পাশাপাশি নিয়মিত দাঁত/মিসওয়াক পরিষ্কার রাখা সুন্নাহ।',
          hi: 'सहीह बुख़ारी 5889 के अनुसार: नाखून काटना, मूँछें तराशना, बग़ल और ज़ेरे-नाफ़ बाल साफ़ करना व ख़तना।',
          ur: 'صحیح بخاری 5889 کے مطابق ناخن تراشنا، مونچھیں پست کرنا، بغل و زیرِ ناف بال صاف کرنا اور ختنہ۔',
          ar: 'خمس من الفطرة (البخاري 5889): الختان، والاستحداد، ونتف الإبط، وتقليم الأظافر، وقص الشارب.',
        },
      },
    ],
    references: ['Quran 74:4', 'Sahih al-Bukhari 5889', 'Sahih Muslim 223'],
    relatedDuaIds: ['dua_entering_bathroom', 'dua_leaving_bathroom'],
    searchKeywords: ['cleanliness', 'fitrah', 'nails', 'clothing purity', 'পরিচ্ছন্নতা', 'পোশাক', 'ফিতরাত'],
  },
};
