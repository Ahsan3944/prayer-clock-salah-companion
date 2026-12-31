import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  formatAudioTrackSubtitle,
  formatAudioTrackTitle,
  formatContentPackTitle,
  formatJuzLabel,
  formatLastListeningLabel,
  formatPrayerName,
  formatQuranContinueRef,
  formatReadingHistoryDisplay,
  formatSurahName,
  formatTranslationEditionLabel,
  migrateLegacyReadingHistory,
} from '../services/content/display-labels';
import { SURAHS_META } from '../data/surahs-meta';
import type { PrayerName, ReadingHistoryItem, SupportedLanguage } from '../types';

const ALL_LANGS: SupportedLanguage[] = ['en', 'bn', 'hi', 'ur', 'ar'];
const BENGALI_SCRIPT_RE = /[\u0980-\u09FF]/;
const ARABIC_SCRIPT_RE = /[\u0600-\u06FF]/;
const RAW_EDITION_RE =
  /\b(bengali_rwwad|bengali_zakaria|english_rwwad|english_saheeh|english_hilali_khan|hindi_omari|urdu_junagarhi|french_rashid)\b/i;

function readSrc(relPath: string): string {
  return fs.readFileSync(path.resolve(process.cwd(), relPath), 'utf8');
}

describe('Multilingual Consistency & Legacy Migration', () => {
  it('fixes the reported Bengali-to-English Continue Reading bug (Al-Baqarah — 2:4)', () => {
    const staleSavedState = {
      sura: 2,
      aya: 4,
      title: 'আল-বাকারা — 2:4',
    };

    expect(formatLastListeningLabel(staleSavedState, 'en', false)).toBe('Al-Baqarah — 2:4');
    expect(formatLastListeningLabel(staleSavedState, 'bn', false)).toBe('আল-বাকারা — 2:4');
    expect(formatLastListeningLabel(staleSavedState, 'bn', true)).toBe('আল-বাকারা — ২:৪');
    expect(formatLastListeningLabel(staleSavedState, 'ar', false)).toBe('البقرة — 2:4');
    expect(formatLastListeningLabel(staleSavedState, 'hi', false)).toBe('Al-Baqarah — 2:4');
    expect(formatLastListeningLabel(staleSavedState, 'ur', false)).toBe('Al-Baqarah — 2:4');
  });

  it('passes all 20 directed language transitions between en, bn, hi, ur, and ar', () => {
    let transitionsChecked = 0;

    for (const fromLang of ALL_LANGS) {
      // Simulate state persisted while the user was previously in `fromLang`
      const persistedListening = {
        sura: 2,
        aya: 4,
        title: formatQuranContinueRef(2, 4, fromLang, false),
      };
      const persistedHistory: ReadingHistoryItem = {
        id: 'quran:2:4',
        kind: 'quran',
        route: 'quran',
        surah: 2,
        ayah: 4,
        translationKey: 'bengali_rwwad',
        title: `2. ${formatSurahName(2, fromLang)}`,
        subtitle: `${formatSurahName(2, 'ar')} · bengali_rwwad · Ayah 4`,
        updatedAt: Date.now(),
      };
      const persistedTrack = {
        sura: 18,
        aya: 10,
        kind: 'quran_recitation' as const,
        reciterId: 'husary_128',
        title: formatQuranContinueRef(18, 10, fromLang, false),
        subtitle: 'Mahmoud Khalil Al-Hussary',
      };
      const persistedPack = {
        packId: 'quran_bengali_rwwad_2',
        type: 'quran_surah' as const,
        title: `2. ${formatSurahName(2, fromLang)} (bengali_rwwad)`,
      };

      for (const toLang of ALL_LANGS) {
        if (fromLang === toLang) continue;
        transitionsChecked += 1;

        const listeningOut = formatLastListeningLabel(persistedListening, toLang, false);
        expect(listeningOut).toBe(formatQuranContinueRef(2, 4, toLang, false));
        if (toLang !== 'bn') expect(listeningOut).not.toMatch(BENGALI_SCRIPT_RE);
        if (toLang !== 'ar') expect(listeningOut).not.toMatch(ARABIC_SCRIPT_RE);

        const histOut = formatReadingHistoryDisplay(persistedHistory, toLang, false);
        expect(histOut.title).toBe(`2. ${formatSurahName(2, toLang)}`);
        expect(histOut.subtitle).not.toMatch(RAW_EDITION_RE);
        if (toLang !== 'bn') expect(histOut.title).not.toMatch(BENGALI_SCRIPT_RE);
        if (toLang !== 'ar') expect(histOut.title).not.toMatch(ARABIC_SCRIPT_RE);

        const trackTitle = formatAudioTrackTitle(persistedTrack, toLang, false);
        expect(trackTitle).toBe(formatQuranContinueRef(18, 10, toLang, false));
        if (toLang !== 'bn') expect(trackTitle).not.toMatch(BENGALI_SCRIPT_RE);

        const packTitle = formatContentPackTitle(persistedPack, toLang, false);
        expect(packTitle).toBe(
          `2. ${formatSurahName(2, toLang)} · ${formatTranslationEditionLabel('bengali_rwwad', toLang, 'short')}`
        );
        expect(packTitle).not.toMatch(RAW_EDITION_RE);

        const juzOut = formatJuzLabel(30, toLang, false);
        expect(juzOut.length).toBeGreaterThan(2);
        if (toLang !== 'bn') expect(juzOut).not.toMatch(BENGALI_SCRIPT_RE);

        const prayers: PrayerName[] = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
        for (const p of prayers) {
          const pName = formatPrayerName(p, toLang);
          expect(pName.trim().length).toBeGreaterThan(0);
          if (toLang !== 'bn') expect(pName).not.toMatch(BENGALI_SCRIPT_RE);
        }
      }
    }

    expect(transitionsChecked).toBe(20);
  });

  it('resolves all 114 Surahs cleanly across all 5 languages without missing or raw values', () => {
    expect(SURAHS_META).toHaveLength(114);

    for (const meta of SURAHS_META) {
      for (const lang of ALL_LANGS) {
        const name = formatSurahName(meta.number, lang);
        expect(name.trim().length).toBeGreaterThan(0);
        expect(name).not.toContain('undefined');
        expect(name).not.toMatch(RAW_EDITION_RE);

        if (lang === 'bn') {
          expect(name).toMatch(BENGALI_SCRIPT_RE);
        } else if (lang === 'ar') {
          expect(name).toMatch(ARABIC_SCRIPT_RE);
        } else {
          expect(name).toBe(meta.nameEn);
          expect(name).not.toMatch(BENGALI_SCRIPT_RE);
          expect(name).not.toMatch(ARABIC_SCRIPT_RE);
        }
      }
    }
  });

  it('resolves all 30 Juz labels cleanly across all 5 languages', () => {
    for (let juz = 1; juz <= 30; juz++) {
      expect(formatJuzLabel(juz, 'en', false)).toBe(`Juz ${juz}`);
      expect(formatJuzLabel(juz, 'bn', false)).toBe(`পারা ${juz}`);
      expect(formatJuzLabel(juz, 'hi', false)).toBe(`पारा ${juz}`);
      expect(formatJuzLabel(juz, 'ur', false)).toBe(`پارہ ${juz}`);
      expect(formatJuzLabel(juz, 'ar', false)).toBe(`الجزء ${juz}`);
      expect(formatJuzLabel(juz, 'bn', true)).toMatch(/^পারা [\u09E6-\u09EF]+$/);
    }
  });

  it('safely migrates legacy ReadingHistoryItem records with Bengali names and preserves unmigratable items', () => {
    const legacyQuranRecord: ReadingHistoryItem = {
      id: 'quran:2:4',
      kind: 'quran',
      route: 'quran',
      title: '2. আল-বাকারা',
      subtitle: 'bengali_rwwad · Ayah 4',
      updatedAt: 1766232000000,
    };

    const migrated = migrateLegacyReadingHistory(legacyQuranRecord);
    expect(migrated.surah).toBe(2);
    expect(migrated.ayah).toBe(4);
    expect(migrated.translationKey).toBe('bengali_rwwad');

    // UI language = English, explicit translation override = bengali_rwwad stays intact
    const displayedEn = formatReadingHistoryDisplay(legacyQuranRecord, 'en', false);
    expect(displayedEn.title).toBe('2. Al-Baqarah');
    expect(displayedEn.subtitle).toContain('Bengali · Rowwad');
    expect(displayedEn.subtitle).toContain('Ayah 4');
    expect(displayedEn.subtitle).toContain('البقرة'); // original Arabic Surah name preserved
    expect(displayedEn.subtitle).not.toMatch(BENGALI_SCRIPT_RE);
    expect(displayedEn.subtitle).not.toMatch(RAW_EDITION_RE);

    // Unmigratable legacy record must not be dropped or corrupted
    const unmigratable: ReadingHistoryItem = {
      id: 'custom-note-42',
      kind: 'hadeethenc',
      route: 'hadith',
      title: 'Saved Reflection Note',
      subtitle: 'Personal bookmark',
      updatedAt: 1766138400000,
    };
    const migratedCustom = migrateLegacyReadingHistory(unmigratable);
    expect(migratedCustom.id).toBe('custom-note-42');
    expect(migratedCustom.title).toBe('Saved Reflection Note');
    expect(formatReadingHistoryDisplay(unmigratable, 'en', false).title).toBe(
      'Saved Reflection Note'
    );
  });

  it('updates active playback audio track titles & subtitles dynamically on language switch', () => {
    const recitationTrack = {
      kind: 'quran_recitation' as const,
      sura: 36,
      aya: 1,
      reciterId: 'husary_128',
      title: 'ইয়াসীন — 36:1',
      subtitle: 'Old subtitle',
    };

    expect(formatAudioTrackTitle(recitationTrack, 'en', false)).toBe('Ya-Sin — 36:1');
    expect(formatAudioTrackTitle(recitationTrack, 'bn', false)).toContain('36:1');
    expect(formatAudioTrackTitle(recitationTrack, 'ar', false)).toMatch(ARABIC_SCRIPT_RE);
    expect(formatAudioTrackSubtitle(recitationTrack, 'en')).toContain('Al-Hussary');

    const translationTrack = {
      kind: 'quran_translation' as const,
      sura: 2,
      aya: 4,
      translationKey: 'bengali_rwwad',
      title: 'আল-বাকারা — 2:4',
      subtitle: 'bengali_rwwad',
    };

    expect(formatAudioTrackTitle(translationTrack, 'en', false)).toBe('Al-Baqarah — 2:4');
    expect(formatAudioTrackSubtitle(translationTrack, 'en')).toBe('Bengali · Rowwad');
    expect(formatAudioTrackSubtitle(translationTrack, 'bn')).toBe('বাংলা · রাওয়াদ');
    expect(formatAudioTrackSubtitle(translationTrack, 'ar')).toBe('البنغالية · رواد');
  });

  it('formats offline downloaded content packs dynamically without stale language or raw keys', () => {
    const legacyPack = {
      packId: 'quran_bengali_rwwad_2',
      type: 'quran_surah' as const,
      title: '2. Al-Baqarah (bengali_rwwad)',
    };

    expect(formatContentPackTitle(legacyPack, 'en', false)).toBe(
      '2. Al-Baqarah · Bengali · Rowwad'
    );
    expect(formatContentPackTitle(legacyPack, 'bn', false)).toBe(
      '2. আল-বাকারা · বাংলা · রাওয়াদ'
    );
    expect(formatContentPackTitle(legacyPack, 'ar', false)).toBe(
      '2. البقرة · البنغالية · رواد'
    );
    expect(formatContentPackTitle(legacyPack, 'hi', false)).not.toMatch(RAW_EDITION_RE);
    expect(formatContentPackTitle(legacyPack, 'ur', false)).not.toMatch(RAW_EDITION_RE);
  });

  it('removes raw baked-in titles from QuranView, QuranDropdowns, MiniAudioPlayer, and DownloadsView', () => {
    const quranView = readSrc('src/components/quran/QuranView.tsx');
    expect(quranView).toContain('formatLastListeningLabel(');
    expect(quranView).toContain('formatSurahName(');
    expect(quranView).toContain('formatJuzLabel(');
    expect(quranView).not.toContain('{lastListening.title}');

    const dropdowns = readSrc('src/components/quran/QuranDropdowns.tsx');
    expect(dropdowns).toContain('formatSurahName(');
    expect(dropdowns).toContain('formatJuzLabel(');

    const miniPlayer = readSrc('src/components/audio/MiniAudioPlayer.tsx');
    expect(miniPlayer).toContain('formatAudioTrackTitle(');
    expect(miniPlayer).toContain('formatAudioTrackSubtitle(');
    expect(miniPlayer).not.toContain('{snap.track.title}');
    expect(miniPlayer).not.toContain('{snap.track.subtitle}');

    const downloads = readSrc('src/components/downloads/DownloadsView.tsx');
    expect(downloads).toContain('formatContentPackTitle(');
    expect(downloads).not.toContain('{pack.title}');

    const audioAdapter = readSrc('src/services/providers/quran-audio-adapter.ts');
    expect(audioAdapter).toContain("uiLanguage === 'ar'");
    expect(audioAdapter).toContain('sMeta.nameAr');
  });

  it('preserves Arabic religious text markers and compact mobile Home dashboard structure', () => {
    const todayAmal = readSrc('src/components/home/TodayAmalCard.tsx');
    const hadithCard = readSrc('src/components/home/HadithOfDayCard.tsx');
    expect(todayAmal).toContain('dir="rtl"');
    expect(todayAmal).toContain('lang="ar"');
    expect(hadithCard).toContain('dir="rtl"');
    expect(hadithCard).toContain('lang="ar"');

    const topHeader = readSrc('src/components/navigation/TopHeader.tsx');
    expect(topHeader).toContain('h-12 sm:h-14');
    expect(topHeader).toContain('SEO_LANGUAGES');
    expect(topHeader).toContain('<select');
    expect(topHeader).toContain('max-w-[116px]');

    const clock = readSrc('src/components/home/DigitalClock.tsx');
    expect(clock).toContain('tabular-nums');
    expect(clock).toContain('clamp(');
    expect(clock).toContain('dir="ltr"');

    const banner = readSrc('src/components/home/CurrentPrayerBanner.tsx');
    expect(banner).toContain('nextPrayerTimeRemainingMs');
    expect(banner).toContain('currentPrayerTimeRemainingMs');
    expect(banner).toContain('windowEnded');
    expect(banner).toContain('dir="ltr"');

    const strip = readSrc('src/components/home/PrayerStrip.tsx');
    expect(strip).toContain('md:hidden');
    expect(strip).toContain('min-h-[44px]');
    expect(strip).toContain('hidden md:grid grid-cols-5');
    expect(strip).toContain('CheckCircle2');
    expect(strip).toContain('Clock');

    const home = readSrc('src/components/home/HomeView.tsx');
    expect(home).toContain('grid-cols-2');
    expect(home).toContain('lg:grid-cols-12');
    expect(home).not.toContain("paddingBottom: 'calc(4.75rem");
  });
});
