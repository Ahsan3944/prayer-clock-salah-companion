import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  QURAN_LANGUAGE_OPTIONS,
  RECORDED_QURANENC_AUDIO_KEYS,
  VERIFIED_ARABIC_RECITERS,
  buildEveryAyahUrl,
  buildQuranEncRecordedAudioUrl,
  buildQuranPlaybackQueue,
  getShortTranslatorName,
  getTranslationAudioAvailability,
  isQuranEncCombinedAudio,
} from '../services/providers/quran-audio-adapter';
import { DEFAULT_QURAN_TRANSLATIONS } from '../services/providers/quranenc-adapter';
import { JUZ_STARTS, SURAHS_META } from '../data/surahs-meta';
import {
  clearAllScrollSnapshots,
  getJuzForAyah,
  getScrollSnapshot,
  saveScrollSnapshot,
} from '../services/navigation/scroll-restoration';
import { computeCalendarToggleTarget } from '../hooks/useHashRoute';
import { filterQuarantinedItems } from '../services/content/quarantine-registry';
import { audioPlayer } from '../services/audio/audio-player';
import { QuranAyah } from '../types';

const SAMPLE_AYAHS: QuranAyah[] = [
  {
    id: '1',
    sura: 1,
    aya: 1,
    arabicText: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
    translation: 'In the name of Allah, the Entirely Merciful, the Especially Merciful.',
    footnotes: '',
  },
  {
    id: '2',
    sura: 1,
    aya: 2,
    arabicText: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ',
    translation: 'All praise is due to Allah, Lord of the worlds.',
    footnotes: '',
  },
];

describe('Quran Reader Languages & Editions', () => {
  it('uses short native display labels without language codes, versions, or publishers', () => {
    const labels = QURAN_LANGUAGE_OPTIONS.map((opt) => opt.nativeName);
    expect(labels).toEqual(['বাংলা', 'English', 'हिन्दी', 'اردو', 'العربية']);
    for (const opt of QURAN_LANGUAGE_OPTIONS) {
      expect(opt.nativeName).not.toMatch(/\b(v\d|1\.\d|rwwad|zakaria|omari|junagarhi|quranenc)\b/i);
      expect(opt.nativeName).not.toMatch(/\([a-z]{2}\)/i);
    }
  });

  it('shortens translator names cleanly for the edition dropdown', () => {
    expect(getShortTranslatorName('Bengali — Rowwad Translation Center', 'bengali_rwwad')).toBe('Rowwad');
    expect(getShortTranslatorName('Bengali — Dr. Abu Bakr Muhammad Zakaria', 'bengali_zakaria')).toBe('Zakaria');
    expect(getShortTranslatorName('English — Noor International Center', 'english_saheeh')).toBe('Saheeh / Noor');
    expect(getShortTranslatorName('Hindi — Azizul Haq Al-Omari', 'hindi_omari')).toBe('Omari');
    expect(getShortTranslatorName('Urdu — Muhammad Junagarhi', 'urdu_junagarhi')).toBe('Junagarhi');
  });

  it('maps multiple editions for Bengali and English without collapsing them', () => {
    const bnKeys = DEFAULT_QURAN_TRANSLATIONS.filter((t) => t.languageCode === 'bn').map((t) => t.key);
    const enKeys = DEFAULT_QURAN_TRANSLATIONS.filter((t) => t.languageCode === 'en').map((t) => t.key);
    expect(bnKeys).toContain('bengali_rwwad');
    expect(bnKeys).toContain('bengali_zakaria');
    expect(enKeys).toContain('english_rwwad');
    expect(enKeys).toContain('english_saheeh');
  });
});

describe('Surah & Juz Canonical Navigation', () => {
  it('contains all 114 Surahs and 30 Juz entries', () => {
    expect(SURAHS_META).toHaveLength(114);
    expect(JUZ_STARTS).toHaveLength(30);
    expect(SURAHS_META[0].number).toBe(1);
    expect(SURAHS_META[113].number).toBe(114);
  });

  it('matches canonical Juz starting coordinates', () => {
    expect(JUZ_STARTS[0]).toEqual({ juz: 1, surah: 1, ayah: 1 });
    expect(JUZ_STARTS[1]).toEqual({ juz: 2, surah: 2, ayah: 142 });
    expect(JUZ_STARTS[2]).toEqual({ juz: 3, surah: 2, ayah: 253 });
    expect(JUZ_STARTS[29]).toEqual({ juz: 30, surah: 78, ayah: 1 });
  });

  it('resolves Juz boundaries accurately for arbitrary Surah:Ayah coordinates', () => {
    expect(getJuzForAyah(1, 1)).toBe(1);
    expect(getJuzForAyah(2, 141)).toBe(1);
    expect(getJuzForAyah(2, 142)).toBe(2);
    expect(getJuzForAyah(2, 252)).toBe(2);
    expect(getJuzForAyah(2, 253)).toBe(3);
    expect(getJuzForAyah(2, 255)).toBe(3);
    expect(getJuzForAyah(77, 50)).toBe(29);
    expect(getJuzForAyah(78, 1)).toBe(30);
    expect(getJuzForAyah(114, 6)).toBe(30);
  });
});

describe('Independent Quran Audio Sources & Queues', () => {
  const originalWindow = globalThis.window;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    if (originalWindow === undefined) {
      // @ts-expect-error restore test env
      delete globalThis.window;
    } else {
      globalThis.window = originalWindow;
    }
    audioPlayer.close();
  });

  it('exposes 5 verified EveryAyah Arabic reciters and builds valid HTTPS MP3 URLs', () => {
    expect(VERIFIED_ARABIC_RECITERS.length).toBeGreaterThanOrEqual(5);
    const url = buildEveryAyahUrl('husary_128', 1, 1);
    expect(url).toBe('https://everyayah.com/data/Husary_128kbps/001001.mp3');
    expect(buildEveryAyahUrl('husary_128', 0, 1)).toBeNull();
    expect(buildEveryAyahUrl('husary_128', 115, 1)).toBeNull();
  });

  it('builds QuranEnc recorded audio URLs only for verified keys', () => {
    expect(RECORDED_QURANENC_AUDIO_KEYS.has('english_rwwad')).toBe(true);
    expect(RECORDED_QURANENC_AUDIO_KEYS.has('bengali_rwwad')).toBe(false);
    expect(isQuranEncCombinedAudio('english_rwwad')).toBe(true);
    expect(buildQuranEncRecordedAudioUrl('english_rwwad', 1, 1)).toBe(
      'https://d.quranenc.com/data/audio/english_rwwad/001001.mp3'
    );
    expect(buildQuranEncRecordedAudioUrl('bengali_rwwad', 1, 1)).toBeNull();
    expect(buildQuranEncRecordedAudioUrl('hindi_omari', 1, 1)).toBeNull();
    expect(buildQuranEncRecordedAudioUrl('urdu_junagarhi', 1, 1)).toBeNull();
  });

  it('keeps Arabic recitation playable regardless of selected Bengali/Hindi/Urdu/English/Arabic text', () => {
    const cases: Array<{ key: string; lang: string }> = [
      { key: 'bengali_rwwad', lang: 'bn' },
      { key: 'hindi_omari', lang: 'hi' },
      { key: 'urdu_junagarhi', lang: 'ur' },
      { key: 'english_rwwad', lang: 'en' },
      { key: 'english_rwwad', lang: 'ar' },
    ];

    for (const c of cases) {
      const { tracks } = buildQuranPlaybackQueue({
        sura: 1,
        ayahs: SAMPLE_AYAHS,
        startAyah: 1,
        playbackMode: 'arabic',
        reciterId: 'husary_128',
        translationKey: c.key,
        translationLanguage: c.lang,
        uiLanguage: 'en',
      });
      expect(tracks).toHaveLength(2);
      expect(tracks[0].provider).toBe('everyayah');
      expect(tracks[0].language).toBe('ar');
      expect(tracks[0].url).toBe('https://everyayah.com/data/Husary_128kbps/001001.mp3');
    }
  });

  it('falls back honestly to Arabic recitation when recorded translation audio is unavailable', () => {
    const avail = getTranslationAudioAvailability('bengali_rwwad', 'bn');
    expect(avail.recordedAvailable).toBe(false);

    const { tracks, notice } = buildQuranPlaybackQueue({
      sura: 1,
      ayahs: SAMPLE_AYAHS,
      startAyah: 1,
      playbackMode: 'translation',
      reciterId: 'alafasy_128',
      translationKey: 'bengali_rwwad',
      translationLanguage: 'bn',
      uiLanguage: 'bn',
    });
    expect(notice).toBeTruthy();
    expect(tracks).toHaveLength(2);
    expect(tracks[0].provider).toBe('everyayah');
    expect(tracks[0].language).toBe('ar');
  });

  it('avoids duplicating Arabic recitation for combined QuranEnc audio in arabic_then_translation mode', () => {
    const { tracks, notice } = buildQuranPlaybackQueue({
      sura: 1,
      ayahs: SAMPLE_AYAHS,
      startAyah: 1,
      playbackMode: 'arabic_then_translation',
      reciterId: 'husary_128',
      translationKey: 'english_rwwad',
      translationLanguage: 'en',
      uiLanguage: 'en',
    });
    expect(notice).toMatch(/already includes Arabic/i);
    expect(tracks).toHaveLength(2);
    expect(tracks.every((t) => t.provider === 'quranenc')).toBe(true);
  });

  it('alternates EveryAyah Arabic then Device Read Aloud TTS when TTS is supported and no recorded translation exists', () => {
    // Minimal window.speechSynthesis mock for queue-builder verification only (not real playback)
    globalThis.window = { speechSynthesis: {} } as unknown as Window & typeof globalThis;

    const { tracks } = buildQuranPlaybackQueue({
      sura: 1,
      ayahs: SAMPLE_AYAHS,
      startAyah: 1,
      playbackMode: 'arabic_then_translation',
      reciterId: 'husary_128',
      translationKey: 'bengali_rwwad',
      translationLanguage: 'bn',
      uiLanguage: 'bn',
    });
    expect(tracks).toHaveLength(4);
    expect(tracks.map((t) => t.provider)).toEqual(['everyayah', 'tts', 'everyayah', 'tts']);
    expect(tracks.map((t) => t.aya)).toEqual([1, 1, 2, 2]);
  });

  it('handles audioPlayer close/repeat/settings state cleanly without throwing in Node', () => {
    audioPlayer.setRepeatMode('ayah');
    audioPlayer.setAutoScroll(false);
    audioPlayer.setAutoNext(false);
    audioPlayer.setPlaybackRate(2.5); // clamped to 1.5
    let captured = null as ReturnType<typeof audioPlayer.subscribe> extends () => void ? any : never;
    const unsub = audioPlayer.subscribe((snap) => {
      captured = snap;
    });
    expect(captured.repeatMode).toBe('ayah');
    expect(captured.repeat).toBe(true);
    expect(captured.autoScroll).toBe(false);
    expect(captured.autoNext).toBe(false);
    expect(captured.playbackRate).toBe(1.5);
    unsub();
  });
});

describe('Calendar Toggle & Scroll Restoration', () => {
  afterEach(() => {
    clearAllScrollSnapshots();
  });

  it('toggles Calendar open and back to previous route including parameterized Quran route', () => {
    const openFromHome = computeCalendarToggleTarget({ route: 'home' }, null);
    expect(openFromHome).toEqual({ action: 'open_calendar', target: { route: 'calendar' } });

    const closeToHome = computeCalendarToggleTarget({ route: 'calendar' }, { route: 'home' });
    expect(closeToHome).toEqual({ action: 'close_calendar', target: { route: 'home' } });

    const closeToQuran = computeCalendarToggleTarget(
      { route: 'calendar' },
      { route: 'quran', param: '2:255' }
    );
    expect(closeToQuran).toEqual({
      action: 'close_calendar',
      target: { route: 'quran', param: '2:255' },
    });

    // Direct Calendar URL with no prior route falls back safely to Home
    const directFallback = computeCalendarToggleTarget({ route: 'calendar' }, null);
    expect(directFallback).toEqual({ action: 'close_calendar', target: { route: 'home' } });
  });

  it('persists and clears scroll snapshots keyed by route', () => {
    saveScrollSnapshot('quran:2', { scrollY: 840, anchorId: 'ayah-2-255', anchorOffset: 112 });
    const snap = getScrollSnapshot('quran:2');
    expect(snap?.scrollY).toBe(840);
    expect(snap?.anchorId).toBe('ayah-2-255');
    expect(snap?.anchorOffset).toBe(112);

    clearAllScrollSnapshots();
    expect(getScrollSnapshot('quran:2')).toBeNull();
  });
});

describe('Hadith Audio Queue Safety Filter', () => {
  it('excludes quarantined IslamHouse IDs 65065 and 10877 from automatic listening queues', () => {
    const sample = [{ id: '1' }, { id: '65065' }, { id: '10877' }, { id: '2999' }];
    const eligible = filterQuarantinedItems('hadeethenc', sample, (h) => h.id);
    expect(eligible.map((h) => h.id)).toEqual(['1', '2999']);
  });
});
