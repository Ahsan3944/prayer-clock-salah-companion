import { afterEach, describe, expect, it } from 'vitest';
import {
  buildTimingCacheKey,
  clearRecitationTimingCache,
  doesRecordingMatchTimingMeta,
  findActiveAyahTiming,
  findActiveLetterGroup,
  findActiveWordTiming,
  parseAyahTimingRows,
  parseLetterTimingRows,
  parseWordTimingRows,
  Mp3QuranSurahMeta,
} from '../services/audio/recitation-timing-service';
import {
  indexArabicAyahText,
  resolveHighlightTarget,
} from '../services/audio/quran-alignment-service';
import {
  VERIFIED_ARABIC_RECITERS,
  buildQuranPlaybackQueue,
  findBestTtsVoice,
  listTtsVoicesForLanguage,
} from '../services/providers/quran-audio-adapter';
import { audioPlayer, chunkSpeechText } from '../services/audio/audio-player';
import { AUDIO_READER_STRINGS } from '../localization/audio-strings';
import { QuranAyah } from '../types';

const HUSARY_S1_META: Mp3QuranSurahMeta = {
  provider: 'mp3quran',
  recitationCode: 'mahmoud-husary/r1',
  surah: 1,
  durationMs: 57000,
  timings: ['ayah', 'word', 'letter', 'phoneme'],
  originalUrl: 'https://server13.mp3quran.net/husr/001.mp3',
  catalogueVersion: 111,
  fetchedAt: Date.now(),
};

const AL_FATIHAH_AYAH_1 = 'بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ';
const AL_BAQARAH_AYAH_1 = 'الٓمٓ';

const SAMPLE_FATIHAH: QuranAyah[] = [
  { id: '1', sura: 1, aya: 1, arabicText: AL_FATIHAH_AYAH_1, translation: 'In the name of Allah.', footnotes: '' },
  { id: '2', sura: 1, aya: 2, arabicText: 'ٱلۡحَمۡدُ لِلَّهِ رَبِّ ٱلۡعَٰلَمِينَ', translation: 'All praise is due to Allah.', footnotes: '' },
];

describe('RecitationTimingService (MP3Quran v4 Real Schema)', () => {
  afterEach(() => {
    clearRecitationTimingCache();
  });

  it('builds strictly isolated cache keys by provider, reciter edition, surah, level, and version', () => {
    const k1 = buildTimingCacheKey({
      provider: 'mp3quran',
      recitationCode: 'mahmoud-husary/r1',
      surah: 1,
      level: 'letter',
      catalogueVersion: 111,
      scope: '1-7',
    });
    const k2 = buildTimingCacheKey({
      provider: 'mp3quran',
      recitationCode: 'mishary-alafasy/r1',
      surah: 1,
      level: 'letter',
      catalogueVersion: 111,
      scope: '1-7',
    });
    const k3 = buildTimingCacheKey({
      provider: 'mp3quran',
      recitationCode: 'mahmoud-husary/r1',
      surah: 1,
      level: 'letter',
      catalogueVersion: 112,
      scope: '1-7',
    });
    expect(k1).not.toBe(k2);
    expect(k1).not.toBe(k3);
  });

  it('rejects mismatched reciter or per-Ayah recording URLs when matching timing metadata', () => {
    expect(doesRecordingMatchTimingMeta('https://server13.mp3quran.net/husr/001.mp3', HUSARY_S1_META)).toBe(true);
    expect(doesRecordingMatchTimingMeta('https://server8.mp3quran.net/afs/001.mp3', HUSARY_S1_META)).toBe(false);
    expect(doesRecordingMatchTimingMeta('https://everyayah.com/data/Husary_128kbps/001001.mp3', HUSARY_S1_META)).toBe(false);
  });

  it('parses ayah timings and handles silence/pauses via binary search accurately', () => {
    const rows = [
      [1, 6409, 12360],
      [2, 12361, 18030],
      [3, 18160, 22230],
    ];
    const parsed = parseAyahTimingRows(rows);
    expect(parsed).toHaveLength(3);
    expect(findActiveAyahTiming(parsed, 1500)).toBeNull(); // opening silence / isti'adhah
    expect(findActiveAyahTiming(parsed, 6409)?.ayah).toBe(1);
    expect(findActiveAyahTiming(parsed, 10000)?.ayah).toBe(1);
    expect(findActiveAyahTiming(parsed, 18100)).toBeNull(); // inter-ayah pause
    expect(findActiveAyahTiming(parsed, 19000)?.ayah).toBe(3);
  });

  it('parses official Surah 2:1 letter-timings schema and detects confidence accurately', () => {
    const rows = [
      [1, 1, 1, 7177, 7945, 1, 1],
      [1, 1, 2, 7945, 11065, 1, 1],
      [1, 1, 3, 11065, 15680, 1, 0.683],
    ];
    const parsed = parseLetterTimingRows(rows);
    expect(parsed).toHaveLength(3);
    const g1 = findActiveLetterGroup(parsed, 7500, 1, 1);
    expect(g1?.letterIndices).toEqual([1]);
    expect(g1?.minConfidence).toBe(1);
    const g3 = findActiveLetterGroup(parsed, 12000, 1, 1);
    expect(g3?.letterIndices).toEqual([3]);
    expect(g3?.minConfidence).toBe(0.683);
  });

  it('groups simultaneous/shared-timestamp letter entries with null confidence without fake splits', () => {
    const rows = [
      [1, 2, 1, 6947, 7507, 1, null],
      [1, 2, 2, 6947, 7507, 1, null],
      [1, 2, 3, 6947, 7507, 1, 1],
      [1, 2, 4, 7507, 7667, 1, 1],
    ];
    const parsed = parseLetterTimingRows(rows);
    const group = findActiveLetterGroup(parsed, 7100, 1, 2);
    expect(group?.letterIndices).toEqual([1, 2, 3]);
    expect(group?.hasNullConfidence).toBe(true);
    expect(group?.minConfidence).toBe(1);
    const next = findActiveLetterGroup(parsed, 7600, 1, 2);
    expect(next?.letterIndices).toEqual([4]);
  });

  it('finds active word timings accurately', () => {
    const words = parseWordTimingRows([
      [1, 1, 6409, 6947, 1],
      [1, 2, 6947, 7667, 1],
      [1, 3, 7667, 8828, 1],
      [1, 4, 8828, 12360, 1],
    ]);
    expect(findActiveWordTiming(words, 7000, 1)?.wordPosition).toBe(2);
    expect(findActiveWordTiming(words, 9000, 1)?.wordPosition).toBe(4);
    expect(findActiveWordTiming(words, 500, 1)).toBeNull();
  });
});

describe('QuranAlignmentService (Arabic Script Integrity & Fallbacks)', () => {
  it('segments Arabic words using Unicode graphemes while keeping combining harakat attached', () => {
    const tokens = indexArabicAyahText(AL_FATIHAH_AYAH_1);
    expect(tokens).toHaveLength(4);
    expect(tokens.map((t) => t.text)).toEqual(AL_FATIHAH_AYAH_1.split(' '));
    // Re-slicing original text with UTF-16 ranges must match verbatim
    for (const t of tokens) {
      expect(AL_FATIHAH_AYAH_1.slice(t.start, t.end)).toBe(t.text);
      for (const l of t.letters) {
        const sliced = AL_FATIHAH_AYAH_1.slice(l.start, l.end);
        expect(sliced.length).toBeGreaterThanOrEqual(1);
      }
    }
  });

  it('resolves exact Letter Glow + 2-3 letter halo on Surah 2:1 (الٓمٓ)', () => {
    const tokens = indexArabicAyahText(AL_BAQARAH_AYAH_1);
    expect(tokens).toHaveLength(1);
    expect(tokens[0].letters.length).toBe(3);

    const letters = parseLetterTimingRows([
      [1, 1, 1, 7177, 7945, 1, 1],
      [1, 1, 2, 7945, 11065, 1, 1],
      [1, 1, 3, 11065, 15680, 1, 0.683],
    ]);
    const activeGroup = findActiveLetterGroup(letters, 8500, 1, 1);
    const resolved = resolveHighlightTarget({
      requestedLevel: 'letter',
      ayah: 1,
      tokens,
      activeWord: { ayah: 1, wordPosition: 1, startMs: 7177, endMs: 15680, occurrence: 1 },
      activeLetterGroup: activeGroup,
      maxWordTimingCount: 1,
      maxLetterIndexInWord: 3,
    });
    expect(resolved.effectiveLevel).toBe('letter');
    expect(resolved.letterRange).toEqual(tokens[0].letters[1]);
    expect(resolved.haloRange).toEqual({
      start: tokens[0].letters[0].start,
      end: tokens[0].letters[2].end,
    });
  });

  it('falls back safely to Word Highlight when provider letter count exceeds visual base letters', () => {
    const tokens = indexArabicAyahText(AL_BAQARAH_AYAH_1);
    const resolved = resolveHighlightTarget({
      requestedLevel: 'letter',
      ayah: 1,
      tokens,
      activeWord: { ayah: 1, wordPosition: 1, startMs: 7177, endMs: 15680, occurrence: 1 },
      activeLetterGroup: {
        ayah: 1,
        wordPosition: 1,
        letterIndices: [4],
        startMs: 12000,
        endMs: 13000,
        minConfidence: 0.9,
        hasNullConfidence: false,
      },
      maxWordTimingCount: 1,
      maxLetterIndexInWord: 5,
    });
    expect(resolved.effectiveLevel).toBe('word');
    expect(resolved.letterRange).toBeNull();
  });

  it('falls back safely to Ayah Highlight when word count diverges from token count', () => {
    const tokens = indexArabicAyahText(AL_FATIHAH_AYAH_1);
    const resolved = resolveHighlightTarget({
      requestedLevel: 'word',
      ayah: 1,
      tokens,
      activeWord: { ayah: 1, wordPosition: 2, startMs: 6947, endMs: 7667, occurrence: 1 },
      activeLetterGroup: null,
      maxWordTimingCount: 99, // mismatched edition
    });
    expect(resolved.effectiveLevel).toBe('ayah');
    expect(resolved.wordRange).toBeNull();
  });

  it('clears all ranges when highlightLevel is off', () => {
    const tokens = indexArabicAyahText(AL_FATIHAH_AYAH_1);
    const resolved = resolveHighlightTarget({
      requestedLevel: 'off',
      ayah: 1,
      tokens,
      activeWord: null,
      activeLetterGroup: null,
    });
    expect(resolved.effectiveLevel).toBe('off');
    expect(resolved.wordRange).toBeNull();
    expect(resolved.letterRange).toBeNull();
  });
});

describe('Continuous Surah Playback, Reciter Sync Flags & TTS Safety', () => {
  const originalWindow = globalThis.window;

  afterEach(() => {
    if (originalWindow === undefined) {
      // @ts-expect-error restore test env
      delete globalThis.window;
    } else {
      globalThis.window = originalWindow;
    }
    audioPlayer.close();
  });

  it('marks only verified matching Murattal MP3Quran reciters as syncSupported', () => {
    const byId = Object.fromEntries(VERIFIED_ARABIC_RECITERS.map((r) => [r.id, r]));
    expect(byId.husary_128.syncSupported).toBe(true);
    expect(byId.alafasy_128.syncSupported).toBe(true);
    expect(byId.minshawi_128.syncSupported).toBe(true);
    // Mojawwad vs Murattal mismatch & 404 reciters stay unsynced
    expect(byId.abdulbasit_64.syncSupported).toBe(false);
    expect(byId.sudais_192.syncSupported).toBe(false);
  });

  it('prefers continuous MP3Quran Surah track when matching metadata is supplied', () => {
    const { tracks } = buildQuranPlaybackQueue({
      sura: 1,
      ayahs: SAMPLE_FATIHAH,
      startAyah: 1,
      playbackMode: 'arabic',
      reciterId: 'husary_128',
      translationKey: 'bengali_rwwad',
      translationLanguage: 'bn',
      uiLanguage: 'en',
      continuousMeta: HUSARY_S1_META,
      continuousStartSeekSec: 6.409,
    });
    expect(tracks).toHaveLength(1);
    expect(tracks[0].isContinuousSurah).toBe(true);
    expect(tracks[0].provider).toBe('mp3quran');
    expect(tracks[0].url).toBe('https://server13.mp3quran.net/husr/001.mp3');
    expect(tracks[0].startSeekSec).toBeCloseTo(6.409, 3);
  });

  it('never silently uses an English voice for Bengali or Hindi text', () => {
    const englishOnlyVoices = [
      { lang: 'en-US', name: 'English US', voiceURI: 'en-us-1' },
      { lang: 'en-GB', name: 'English UK', voiceURI: 'en-gb-1' },
    ] as unknown as SpeechSynthesisVoice[];

    globalThis.window = {
      speechSynthesis: { getVoices: () => englishOnlyVoices },
    } as unknown as Window & typeof globalThis;

    expect(listTtsVoicesForLanguage('bn')).toHaveLength(0);
    expect(findBestTtsVoice('bn')).toBeNull();
    expect(listTtsVoicesForLanguage('hi')).toHaveLength(0);
    expect(findBestTtsVoice('hi')).toBeNull();
    expect(findBestTtsVoice('en')?.lang).toBe('en-GB');
  });

  it('chunks long speech text cleanly on sentence boundaries', () => {
    const longText =
      'এটি প্রথম দীর্ঘ বাক্য যা অনেক তথ্য ধারণ করে। এটি দ্বিতীয় বাক্য যা অনেক সুন্দরভাবে লেখা হয়েছে। ' +
      'এটি তৃতীয় বাক্য যা আরও কিছু অতিরিক্ত শব্দ দিয়ে দীর্ঘ করা হয়েছে। এটি চতুর্থ বাক্য। ' +
      'এটি পঞ্চম বাক্য যা সম্পূর্ণ অনুবাদের সীমা পরীক্ষা করতে সাহায্য করে।';
    const chunks = chunkSpeechText(longText, 110);
    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks.join(' ')).toBe(longText);
  });

  it('provides localized audio mode labels across all 5 languages', () => {
    expect(AUDIO_READER_STRINGS.en.modeRecitation).toBe('Recitation');
    expect(AUDIO_READER_STRINGS.en.modeRecitationMeaning).toBe('Recitation + Meaning');
    expect(AUDIO_READER_STRINGS.en.modeMeaningOnly).toBe('Listen to Meaning');

    expect(AUDIO_READER_STRINGS.bn.modeRecitation).toBe('শুধু তিলাওয়াত');
    expect(AUDIO_READER_STRINGS.bn.modeRecitationMeaning).toBe('তিলাওয়াত ও অর্থ');
    expect(AUDIO_READER_STRINGS.bn.modeMeaningOnly).toBe('শুধু অর্থ শুনুন');

    expect(AUDIO_READER_STRINGS.hi.modeRecitation).toBe('तिलावत');
    expect(AUDIO_READER_STRINGS.hi.modeRecitationMeaning).toBe('तिलावत और अर्थ');
    expect(AUDIO_READER_STRINGS.hi.modeMeaningOnly).toBe('अर्थ सुनें');

    expect(AUDIO_READER_STRINGS.ur.modeRecitation).toBeTruthy();
    expect(AUDIO_READER_STRINGS.ar.modeRecitation).toBeTruthy();
  });
});
