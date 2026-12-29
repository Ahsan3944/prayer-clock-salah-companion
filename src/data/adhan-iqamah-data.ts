import { SupportedLanguage } from '../types';

export interface CallPhraseItem {
  id: string;
  arabic: string;
  repeatLabel: Record<SupportedLanguage, string>;
  pronunciation: Record<SupportedLanguage, string>;
  meaning: Record<SupportedLanguage, string>;
  fajrOnly?: boolean;
  iqamahNote?: Record<SupportedLanguage, string>;
}

export interface AdhanAudioTrack {
  id: string;
  type: 'adhan' | 'fajr_adhan' | 'iqamah';
  url: string;
  durationLabel: string;
  label: Record<SupportedLanguage, string>;
  reciter: Record<SupportedLanguage, string>;
  sourceAttribution: string;
}

/**
 * Verified public HTTPS audio recordings (checked 200 OK audio/mpeg on archive.org)
 */
export const ADHAN_IQAMAH_AUDIO_TRACKS: AdhanAudioTrack[] = [
  {
    id: 'adhan_nasser',
    type: 'adhan',
    url: 'https://archive.org/download/adhan.notifications/Nasser_al_Qatami_Adhan.mp3',
    durationLabel: '2:24',
    label: {
      en: 'Standard Adhan (Short)',
      bn: 'সাধারণ আযান (নাসের আল-কাতামী)',
      hi: 'आम अज़ान (नासिर अल-क़तामी)',
      ur: 'عام اذان (ناصر القطامی)',
      ar: 'الأذان العادي (ناصر القطامي)',
    },
    reciter: {
      en: 'Nasser al-Qatami',
      bn: 'নাসের আল-কাতামী',
      hi: 'नासिर अल-क़तामी',
      ur: 'ناصر القطامی',
      ar: 'ناصر القطامي',
    },
    sourceAttribution: 'Internet Archive (adhan.notifications)',
  },
  {
    id: 'adhan_ahmed',
    type: 'adhan',
    url: 'https://archive.org/download/adhan.notifications/Ahmed_al_Imadi_Adhan.mp3',
    durationLabel: '2:59',
    label: {
      en: 'Standard Adhan (Melodic)',
      bn: 'সাধারণ আযান (আহমদ আল-ইমাদী)',
      hi: 'आम अज़ान (अहमद अल-इमादी)',
      ur: 'عام اذان (احمد العمادی)',
      ar: 'الأذان العادي (أحمد العمادي)',
    },
    reciter: {
      en: 'Ahmed al-Imadi',
      bn: 'আহমদ আল-ইমাদী',
      hi: 'अहमद अल-इमादी',
      ur: 'احمد العمادی',
      ar: 'أحمد العمادي',
    },
    sourceAttribution: 'Internet Archive (adhan.notifications)',
  },
  {
    id: 'fajr_alafasy',
    type: 'fajr_adhan',
    url: 'https://archive.org/download/adhan.notifications/Mishary_Rashid_al_Afasy_Fajr_Adhan.mp3',
    durationLabel: '3:08',
    label: {
      en: 'Fajr Adhan (Alafasy)',
      bn: 'ফজরের আযান (মিশারী আল-আফাসী)',
      hi: 'फ़ज्र की अज़ान (मिशारी अल-अफ़ासी)',
      ur: 'فجر کی اذان (مشاری العفاسی)',
      ar: 'أذان الفجر (مشاري العفاسي)',
    },
    reciter: {
      en: 'Mishary Rashid al-Afasy',
      bn: 'মিশারী রাশিদ আল-আফাসী',
      hi: 'मिशारी राशिद अल-अफ़ासी',
      ur: 'مشاری راشد العفاسی',
      ar: 'مشاري راشد العفاسي',
    },
    sourceAttribution: 'Internet Archive (adhan.notifications)',
  },
  {
    id: 'iqamah_makkah',
    type: 'iqamah',
    url: 'https://archive.org/download/IqamaMakkahFajr3111434SheikhAhmadBasnawi/Iqama%20-%20Makkah%20Fajr%20%5B3-11-1434%5D%20Sheikh%20Ahmad%20Basnawi.mp3',
    durationLabel: '0:43',
    label: {
      en: 'Iqamah / Takbir (Makkah)',
      bn: 'মক্কার ইকামাত / তাকবীর',
      hi: 'मक्का इक़ामत / तकबीर',
      ur: 'مکہ اقامت / تکبیر',
      ar: 'الإقامة (المسجد الحرام)',
    },
    reciter: {
      en: 'Sheikh Ahmad Basnawi (Masjid al-Haram)',
      bn: 'শাইখ আহমদ বাসনাভী (মসজিদুল হারাম)',
      hi: 'शैख़ अहमद बसनावी (मस्जिदुल हराम)',
      ur: 'شیخ احمد بسناوی (مسجد الحرام)',
      ar: 'الشيخ أحمد بصنوي (المسجد الحرام)',
    },
    sourceAttribution: 'Internet Archive (Makkah Iqamah)',
  },
];

export const ADHAN_PHRASES: CallPhraseItem[] = [
  {
    id: 'adhan_1',
    arabic: 'اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ',
    repeatLabel: { en: '2× (total 4)', bn: '২ বার (মোট ৪)', hi: '2× (कुल 4)', ur: '2× (کل 4)', ar: 'مرتان (أربعاً)' },
    pronunciation: {
      en: 'Allahu Akbar, Allahu Akbar',
      bn: 'আল্লাহু আকবার, আল্লাহু আকবার',
      hi: 'अल्लाहू अकबर, अल्लाहू अकबर',
      ur: 'اللہ اکبر، اللہ اکبر',
      ar: 'الله أكبر، الله أكبر',
    },
    meaning: {
      en: 'Allah is the Greatest, Allah is the Greatest.',
      bn: 'আল্লাহ সর্বশ্রেষ্ঠ, আল্লাহ সর্বশ্রেষ্ঠ।',
      hi: 'अल्लाह सबसे बड़ा है, अल्लाह सबसे बड़ा है।',
      ur: 'اللہ سب سے بڑا ہے، اللہ سب سے بڑا ہے۔',
      ar: 'الله أكبر من كل شيء.',
    },
  },
  {
    id: 'adhan_2',
    arabic: 'أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ',
    repeatLabel: { en: '2×', bn: '২ বার', hi: '2×', ur: '2×', ar: 'مرتان' },
    pronunciation: {
      en: 'Ash-hadu an la ilaha illallah',
      bn: 'আশহাদু আল্লা ইলাহা ইল্লাল্লাহ',
      hi: 'अशहदु अल्ला इलाहा इल्लल्लाह',
      ur: 'اشھد ان لا الہ الا اللہ',
      ar: 'أشهد أن لا إله إلا الله',
    },
    meaning: {
      en: 'I bear witness that there is no deity worthy of worship except Allah.',
      bn: 'আমি সাক্ষ্য দিচ্ছি যে আল্লাহ ছাড়া কোনো সত্য উপাস্য নেই।',
      hi: 'मैं गवाही देता हूँ कि अल्लाह के सिवा कोई माबूद नहीं।',
      ur: 'میں گواہی دیتا ہوں کہ اللہ کے سوا کوئی معبود نہیں۔',
      ar: 'أقرّ بأن لا معبود بحق إلا الله.',
    },
  },
  {
    id: 'adhan_3',
    arabic: 'أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ',
    repeatLabel: { en: '2×', bn: '২ বার', hi: '2×', ur: '2×', ar: 'مرتان' },
    pronunciation: {
      en: 'Ash-hadu anna Muhammadar-Rasulullah',
      bn: 'আশহাদু আন্না মুহাম্মাদার রাসূলুল্লাহ',
      hi: 'अशहदु अन्ना मुहम्मदुर-रसूलुल्लाह',
      ur: 'اشھد ان محمداً رسول اللہ',
      ar: 'أشهد أن محمداً رسول الله',
    },
    meaning: {
      en: 'I bear witness that Muhammad (ﷺ) is the Messenger of Allah.',
      bn: 'আমি সাক্ষ্য দিচ্ছি যে মুহাম্মদ (সা.) আল্লাহর রাসূল।',
      hi: 'मैं गवाही देता हूँ कि मुहम्मद (स.) अल्लाह के रसूल हैं।',
      ur: 'میں گواہی دیتا ہوں کہ محمد ﷺ اللہ کے رسول ہیں۔',
      ar: 'أقرّ بأن محمداً ﷺ رسول الله.',
    },
  },
  {
    id: 'adhan_4',
    arabic: 'حَيَّ عَلَى الصَّلَاةِ',
    repeatLabel: { en: '2× (turn right)', bn: '২ বার (ডানে মুখ)', hi: '2× (दाएँ मुख)', ur: '2× (دائیں رخ)', ar: 'مرتان (يميناً)' },
    pronunciation: {
      en: 'Hayya ‘alas-salah',
      bn: 'হাইয়া আলাস সালাহ',
      hi: 'हय्या अलस-सलाह',
      ur: 'حی علی الصلاۃ',
      ar: 'حي على الصلاة',
    },
    meaning: {
      en: 'Come to prayer. (Reply: La hawla wa la quwwata illa billah.)',
      bn: 'নামাজের দিকে এসো। (উত্তরে: লা হাওলা ওয়া লা কুওয়াতা ইল্লা বিল্লাহ।)',
      hi: 'नमाज़ की तरफ़ आओ। (जवाब: ला हौला व ला क़ुव्वता इल्ला बिल्लाह।)',
      ur: 'نماز کی طرف آؤ۔ (جواب: لا حول ولا قوۃ الا باللہ۔)',
      ar: 'أقبلوا إلى الصلاة (والإجابة بالحوقلة).',
    },
  },
  {
    id: 'adhan_5',
    arabic: 'حَيَّ عَلَى الْفَلَاحِ',
    repeatLabel: { en: '2× (turn left)', bn: '২ বার (বামে মুখ)', hi: '2× (बाएँ मुख)', ur: '2× (بائیں رخ)', ar: 'مرتان (يساراً)' },
    pronunciation: {
      en: 'Hayya ‘alal-falah',
      bn: 'হাইয়া আলাল ফালাহ',
      hi: 'हय्या अलल-फ़लाह',
      ur: 'حی علی الفلاح',
      ar: 'حي على الفلاح',
    },
    meaning: {
      en: 'Come to success. (Reply: La hawla wa la quwwata illa billah.)',
      bn: 'কল্যাণ ও সফলতার দিকে এসো। (উত্তরে: লা হাওলা ওয়া লা কুওয়াতা ইল্লা বিল্লাহ।)',
      hi: 'कामयाबी की तरफ़ आओ। (जवाब: ला हौला व ला क़ुव्वता इल्ला बिल्लाह।)',
      ur: 'کامیابی کی طرف آؤ۔ (جواب: لا حول ولا قوۃ الا باللہ۔)',
      ar: 'أقبلوا إلى الفلاح (والإجابة بالحوقلة).',
    },
  },
  {
    id: 'adhan_fajr',
    arabic: 'الصَّلَاةُ خَيْرٌ مِنَ النَّوْمِ',
    fajrOnly: true,
    repeatLabel: { en: '2× (Fajr only)', bn: '২ বার (শুধু ফজরে)', hi: '2× (सिर्फ़ फ़ज्र)', ur: '2× (صرف فجر)', ar: 'مرتان (الفجر فقط)' },
    pronunciation: {
      en: 'As-salatu khayrum minan-nawm',
      bn: 'আস-সালাতু খাইরুম মিনান নাওম',
      hi: 'अस-सलातु ख़ैरुम मिनन-नौम',
      ur: 'الصلاۃ خیر من النوم',
      ar: 'الصلاة خير من النوم',
    },
    meaning: {
      en: 'Prayer is better than sleep.',
      bn: 'ঘুমের চেয়ে নামাজ উত্তম।',
      hi: 'नमाज़ नींद से बेहतर है।',
      ur: 'نماز نیند سے بہتر ہے۔',
      ar: 'الصلاة أفضل من النوم (في أذان الفجر).',
    },
  },
  {
    id: 'adhan_6',
    arabic: 'اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ',
    repeatLabel: { en: '1× (total 2)', bn: '১ বার (মোট ২)', hi: '1× (कुल 2)', ur: '1× (کل 2)', ar: 'مرتان' },
    pronunciation: {
      en: 'Allahu Akbar, Allahu Akbar',
      bn: 'আল্লাহু আকবার, আল্লাহু আকবার',
      hi: 'अल्लाहू अकबर, अल्लाहू अकबर',
      ur: 'اللہ اکبر، اللہ اکبر',
      ar: 'الله أكبر، الله أكبر',
    },
    meaning: {
      en: 'Allah is the Greatest, Allah is the Greatest.',
      bn: 'আল্লাহ সর্বশ্রেষ্ঠ, আল্লাহ সর্বশ্রেষ্ঠ।',
      hi: 'अल्लाह सबसे बड़ा है, अल्लाह सबसे बड़ा है।',
      ur: 'اللہ سب سے بڑا ہے، اللہ سب سے بڑا ہے۔',
      ar: 'الله أكبر.',
    },
  },
  {
    id: 'adhan_7',
    arabic: 'لَا إِلَهَ إِلَّا اللَّهُ',
    repeatLabel: { en: '1×', bn: '১ বার', hi: '1×', ur: '1×', ar: 'مرة واحدة' },
    pronunciation: {
      en: 'La ilaha illallah',
      bn: 'লা ইলাহা ইল্লাল্লাহ',
      hi: 'ला इलाहा इल्लल्लाह',
      ur: 'لا الہ الا اللہ',
      ar: 'لا إله إلا الله',
    },
    meaning: {
      en: 'There is no deity worthy of worship except Allah.',
      bn: 'আল্লাহ ছাড়া কোনো সত্য উপাস্য নেই।',
      hi: 'अल्लाह के सिवा कोई माबूद नहीं।',
      ur: 'اللہ کے سوا کوئی معبود نہیں।',
      ar: 'لا معبود بحق إلا الله.',
    },
  },
];

export const IQAMAH_PHRASES: CallPhraseItem[] = [
  {
    id: 'iq_1',
    arabic: 'اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ',
    repeatLabel: { en: '2× (Hanafi 4×)', bn: '২ বার (হানাফী ৪)', hi: '2× (हनफ़ी 4)', ur: '2× (حنفی 4)', ar: 'مرتان (حنفي ٤)' },
    pronunciation: {
      en: 'Allahu Akbar, Allahu Akbar',
      bn: 'আল্লাহু আকবার, আল্লাহু আকবার',
      hi: 'अल्लाहू अकबर, अल्लाहू अकबर',
      ur: 'اللہ اکبر، اللہ اکبر',
      ar: 'الله أكبر، الله أكبر',
    },
    meaning: {
      en: 'Allah is the Greatest.',
      bn: 'আল্লাহ সর্বশ্রেষ্ঠ।',
      hi: 'अल्लाह सबसे बड़ा है।',
      ur: 'اللہ سب سے بڑا ہے۔',
      ar: 'الله أكبر.',
    },
  },
  {
    id: 'iq_2',
    arabic: 'أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ',
    repeatLabel: { en: '1× (Hanafi 2×)', bn: '১ বার (হানাফী ২)', hi: '1× (हनफ़ी 2)', ur: '1× (حنفی 2)', ar: 'مرة (حنفي ٢)' },
    pronunciation: {
      en: 'Ash-hadu an la ilaha illallah',
      bn: 'আশহাদু আল্লা ইলাহা ইল্লাল্লাহ',
      hi: 'अशहदु अल्ला इलाहा इल्लल्लाह',
      ur: 'اشھد ان لا الہ الا اللہ',
      ar: 'أشهد أن لا إله إلا الله',
    },
    meaning: {
      en: 'I bear witness that there is no deity except Allah.',
      bn: 'আমি সাক্ষ্য দিচ্ছি যে আল্লাহ ছাড়া কোনো সত্য উপাস্য নেই।',
      hi: 'मैं गवाही देता हूँ कि अल्लाह के सिवा कोई माबूद नहीं।',
      ur: 'میں گواہی دیتا ہوں کہ اللہ کے سوا کوئی معبود نہیں۔',
      ar: 'أشهد أن لا إله إلا الله.',
    },
  },
  {
    id: 'iq_3',
    arabic: 'أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ',
    repeatLabel: { en: '1× (Hanafi 2×)', bn: '১ বার (হানাফী ২)', hi: '1× (हनफ़ी 2)', ur: '1× (حنفی 2)', ar: 'مرة (حنفي ٢)' },
    pronunciation: {
      en: 'Ash-hadu anna Muhammadar-Rasulullah',
      bn: 'আশহাদু আন্না মুহাম্মাদার রাসূলুল্লাহ',
      hi: 'अशहदु अन्ना मुहम्मदुर-रसूलुल्लाह',
      ur: 'اشھد ان محمداً رسول اللہ',
      ar: 'أشهد أن محمداً رسول الله',
    },
    meaning: {
      en: 'I bear witness that Muhammad (ﷺ) is the Messenger of Allah.',
      bn: 'আমি সাক্ষ্য দিচ্ছি যে মুহাম্মদ (সা.) আল্লাহর রাসূল।',
      hi: 'मैं गवाही देता हूँ कि मुहम्मद (स.) अल्लाह के रसूल हैं।',
      ur: 'میں گواہی دیتا ہوں کہ محمد ﷺ اللہ کے رسول ہیں۔',
      ar: 'أشهد أن محمداً رسول الله.',
    },
  },
  {
    id: 'iq_4',
    arabic: 'حَيَّ عَلَى الصَّلَاةِ',
    repeatLabel: { en: '1× (Hanafi 2×)', bn: '১ বার (হানাফী ২)', hi: '1× (हनफ़ी 2)', ur: '1× (حنفی 2)', ar: 'مرة (حنفي ٢)' },
    pronunciation: {
      en: 'Hayya ‘alas-salah',
      bn: 'হাইয়া আলাস সালাহ',
      hi: 'हय्या अलस-सलाह',
      ur: 'حی علی الصلاۃ',
      ar: 'حي على الصلاة',
    },
    meaning: {
      en: 'Come to prayer.',
      bn: 'নামাজের দিকে এসো।',
      hi: 'नमाज़ की तरफ़ आओ।',
      ur: 'نماز کی طرف آؤ۔',
      ar: 'أقبلوا إلى الصلاة.',
    },
  },
  {
    id: 'iq_5',
    arabic: 'حَيَّ عَلَى الْفَلَاحِ',
    repeatLabel: { en: '1× (Hanafi 2×)', bn: '১ বার (হানাফী ২)', hi: '1× (हनफ़ी 2)', ur: '1× (حنفی 2)', ar: 'مرة (حنفي ٢)' },
    pronunciation: {
      en: 'Hayya ‘alal-falah',
      bn: 'হাইয়া আলাল ফালাহ',
      hi: 'हय्या अलल-फ़लाह',
      ur: 'حی علی الفلاح',
      ar: 'حي على الفلاح',
    },
    meaning: {
      en: 'Come to success.',
      bn: 'কল্যাণের দিকে এসো।',
      hi: 'कामयाबी की तरफ़ आओ।',
      ur: 'کامیابی کی طرف آؤ۔',
      ar: 'أقبلوا إلى الفلاح.',
    },
  },
  {
    id: 'iq_6',
    arabic: 'قَدْ قَامَتِ الصَّلَاةُ',
    repeatLabel: { en: '2× (all schools)', bn: '২ বার (সব মাযহাব)', hi: '2× (सभी मज़हब)', ur: '2× (تمام مسالک)', ar: 'مرتان (بالاتفاق)' },
    pronunciation: {
      en: 'Qad qamatis-salah',
      bn: 'কাদ কামাতিস সালাহ',
      hi: 'क़द क़ामतिस-सलाह',
      ur: 'قد قامت الصلاۃ',
      ar: 'قد قامت الصلاة',
    },
    meaning: {
      en: 'The prayer has indeed begun / is established.',
      bn: 'নিশ্চয়ই নামাজ দাঁড়িয়ে গেছে (শুরু হতে যাচ্ছে)।',
      hi: 'बेशक नमाज़ खड़ी हो गई।',
      ur: 'بے شک نماز کھڑی ہو گئی۔',
      ar: 'قد حان وقت القيام إلى الصلاة.',
    },
  },
  {
    id: 'iq_7',
    arabic: 'اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ',
    repeatLabel: { en: '2×', bn: '২ বার', hi: '2×', ur: '2×', ar: 'مرتان' },
    pronunciation: {
      en: 'Allahu Akbar, Allahu Akbar',
      bn: 'আল্লাহু আকবার, আল্লাহু আকবার',
      hi: 'अल्लाहू अकबर, अल्लाहू अकबर',
      ur: 'اللہ اکبر، اللہ اکبر',
      ar: 'الله أكبر، الله أكبر',
    },
    meaning: {
      en: 'Allah is the Greatest.',
      bn: 'আল্লাহ সর্বশ্রেষ্ঠ।',
      hi: 'अल्लाह सबसे बड़ा है।',
      ur: 'اللہ سب سے بڑا ہے۔',
      ar: 'الله أكبر.',
    },
  },
  {
    id: 'iq_8',
    arabic: 'لَا إِلَهَ إِلَّا اللَّهُ',
    repeatLabel: { en: '1×', bn: '১ বার', hi: '1×', ur: '1×', ar: 'مرة واحدة' },
    pronunciation: {
      en: 'La ilaha illallah',
      bn: 'লা ইলাহা ইল্লাল্লাহ',
      hi: 'ला इलाहा इल्लल्लाह',
      ur: 'لا الہ الا اللہ',
      ar: 'لا إله إلا الله',
    },
    meaning: {
      en: 'There is no deity except Allah.',
      bn: 'আল্লাহ ছাড়া কোনো সত্য উপাস্য নেই।',
      hi: 'अल्लाह के सिवा कोई माबूद नहीं।',
      ur: 'اللہ کے سوا کوئی معبود نہیں।',
      ar: 'لا معبود بحق إلا الله.',
    },
  },
];

export const ADHAN_UI_STRINGS: Record<
  SupportedLanguage,
  {
    heading: string;
    subtitle: string;
    tabAdhan: string;
    tabIqamah: string;
    playBtn: string;
    pauseBtn: string;
    stopBtn: string;
    showLines: string;
    hideLines: string;
    audioError: string;
    iqamahNote: string;
    adhanTip: string;
    sourceLabel: string;
  }
> = {
  en: {
    heading: 'Learn Adhan & Iqamah (Takbir)',
    subtitle: 'Listen to authentic recordings & practice line-by-line pronunciation',
    tabAdhan: 'Adhan',
    tabIqamah: 'Iqamah (Takbir)',
    playBtn: 'Listen',
    pauseBtn: 'Pause',
    stopBtn: 'Stop',
    showLines: 'Show line-by-line guide',
    hideLines: 'Hide line-by-line guide',
    audioError: 'Could not stream audio right now. Please check your internet connection.',
    iqamahNote: 'Note: The Hanafi school recites most Iqamah phrases twice (mirroring Adhan), while Shafi‘i, Maliki, and Hanbali schools recite them once (with Qad qamatis-salah twice). Both are authentically rooted (Bukhari 606; Abu Dawud 499).',
    adhanTip: 'Pause calmly between lines (Tarsil) in Adhan, and recite Iqamah slightly faster (Hadr).',
    sourceLabel: 'Sahih al-Bukhari 606; Sunan Abi Dawud 499',
  },
  bn: {
    heading: 'আযান ও ইকামাত (তাকবীর) শিক্ষা',
    subtitle: 'আসল আযানের সাউন্ড শুনুন এবং লাইন বাই লাইন বাংলা উচ্চারণসহ শিখুন',
    tabAdhan: 'আযান',
    tabIqamah: 'ইকামাত (তাকবীর)',
    playBtn: 'শুনুন',
    pauseBtn: 'বিরতি',
    stopBtn: 'বন্ধ',
    showLines: 'লাইন বাই লাইন উচ্চারণ দেখুন',
    hideLines: 'উচ্চারণ বন্ধ করুন',
    audioError: 'এই মুহূর্তে অডিও চালু করা যায়নি। ইন্টারনেট সংযোগ পরীক্ষা করুন।',
    iqamahNote: 'জ্ঞাতব্য: হানাফী মাযহাবে ইকামাতের বেশিরভাগ বাক্য ২ বার করে বলা হয় (আযানের মতো); আর শাফেয়ী/মালেকী/হাম্বলী মাযহাবে ১ বার করে (তবে “কাদ কামাতিস সালাহ” ২ বার)। উভয় পদ্ধতিই সহীহ হাদীস ভিত্তিক (বুখারী ৬০৬; আবু দাউদ ৪৯৯)।',
    adhanTip: 'আযানে প্রতিটি বাক্যের পর ধীরস্থিরভাবে টান দিয়ে থামুন (তারসীল), আর ইকামাত তুলনামূলক দ্রুত ও স্পষ্টভাবে পড়ুন (হাদর)।',
    sourceLabel: 'সহীহ বুখারী ৬০৬; সুনানে আবু দাউদ ৪৯৯',
  },
  hi: {
    heading: 'अज़ान और इक़ामत (तकबीर) सीखें',
    subtitle: 'असली अज़ान सुनें और हिंदी उच्चारण के साथ लाइन-दर-लाइन अभ्यास करें',
    tabAdhan: 'अज़ान',
    tabIqamah: 'इक़ामत (तकबीर)',
    playBtn: 'सुनें',
    pauseBtn: 'रोकें',
    stopBtn: 'बंद',
    showLines: 'लाइन-दर-लाइन उच्चारण देखें',
    hideLines: 'गाइड छिपाएँ',
    audioError: 'अभी ऑडियो नहीं चल सका। कृपया इंटरनेट कनेक्शन जाँचें।',
    iqamahNote: 'नोट: हनफ़ी मज़हब में इक़ामत के अधिकतर जुमले दो बार कहे जाते हैं, जबकि शाफ़ई/मालिकी/हंबली मज़हब में एक बार (“क़द क़ामतिस-सलाह” दो बार)। दोनों सुन्नत से साबित हैं (बुख़ारी 606; अबू दाऊद 499)।',
    adhanTip: 'अज़ान ठहर-ठहर कर सुकून से दें, और इक़ामत थोड़ा जल्दी और स्पष्ट पढ़ें।',
    sourceLabel: 'सहीह बुख़ारी 606; सुनन अबू दाऊद 499',
  },
  ur: {
    heading: 'اذان اور اقامت (تکبیر) سیکھیں',
    subtitle: 'اصل اذان سنیں اور سطر بہ سطر تلفظ کے ساتھ مشق کریں',
    tabAdhan: 'اذان',
    tabIqamah: 'اقامت (تکبیر)',
    playBtn: 'سنیں',
    pauseBtn: 'روکیں',
    stopBtn: 'بند',
    showLines: 'سطر بہ سطر تلفظ دیکھیں',
    hideLines: 'گائیڈ چھپائیں',
    audioError: 'اس وقت آڈیو نہیں چل سکا۔ انٹرنیٹ کنکشن چیک کریں۔',
    iqamahNote: 'نوٹ: حنفی مسلک میں اقامت کے اکثر کلمات دو بار کہے جاتے ہیں، جبکہ شافعی/مالکی/حنبلی مسالک میں ایک بار (“قد قامت الصلاۃ” دو بار)۔ دونوں طریقے احادیث سے ثابت ہیں (بخاری 606؛ ابوداؤد 499)۔',
    adhanTip: 'اذان ٹھہر کر اور واضح لہجے میں دیں، جبکہ اقامت نسبتاً تیز اور صاف پڑھیں۔',
    sourceLabel: 'صحیح بخاری 606؛ سنن ابی داؤد 499',
  },
  ar: {
    heading: 'تعلّم الأذان والإقامة',
    subtitle: 'استمع إلى تسجيلات حقيقية وتدرّب على النطق سطراً بسطر',
    tabAdhan: 'الأذان',
    tabIqamah: 'الإقامة (التكبير)',
    playBtn: 'استماع',
    pauseBtn: 'إيقاف مؤقت',
    stopBtn: 'إيقاف',
    showLines: 'عرض الدليل سطراً بسطر',
    hideLines: 'إخفاء الدليل',
    audioError: 'تعذّر تشغيل الصوت حالياً. يرجى التحقق من الاتصال.',
    iqamahNote: 'ملاحظة: يثنّي الحنفية أكثر ألفاظ الإقامة، بينما يفردها الشافعية والمالكية والحنابلة (مع تثنية "قد قامت الصلاة")، وكلٌّ ثابت في السنة (البخاري 606؛ أبو داود 499).',
    adhanTip: 'يُسنّ الترسّل والتمهّل في الأذان، والإسراع الخفيف الواضح (الحَدر) في الإقامة.',
    sourceLabel: 'صحيح البخاري 606؛ سنن أبي داود 499',
  },
};
