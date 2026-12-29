import { describe, expect, it } from 'vitest';
import { readFileSync } from 'fs';
import path from 'path';
import {
  formatReadingHistoryDisplay,
  formatTranslationEditionLabel,
  localizeHadithGrade,
  sanitizeRawEditionKeysInText,
  UI_LABELS,
} from '../services/content/display-labels';
import { INFO_PAGES_COPY } from '../localization/info-pages-strings';
import { DUA_LIBRARY } from '../data/dua-library';
import { LEARN_LESSONS } from '../data/learn-lessons';
import { PENDING_REVIEW_MANIFEST } from '../data/pending-review-manifest';
import { SupportedLanguage } from '../types';

const LANGS: SupportedLanguage[] = ['en', 'bn', 'hi', 'ur', 'ar'];

describe('Release Stabilization — Human-Readable Labels & Localization', () => {
  it('formats QuranEnc edition keys into human-readable localized labels (never raw snake_case)', () => {
    const keys = [
      'bengali_rwwad',
      'bengali_zakaria',
      'english_rwwad',
      'english_saheeh',
      'english_hilali_khan',
      'hindi_omari',
      'urdu_junagarhi',
      'french_rashid',
    ];

    for (const lang of LANGS) {
      for (const key of keys) {
        const shortLabel = formatTranslationEditionLabel(key, lang, 'short');
        const fullLabel = formatTranslationEditionLabel(key, lang, 'full');
        expect(shortLabel.length).toBeGreaterThan(2);
        expect(fullLabel.length).toBeGreaterThan(4);
        expect(shortLabel).not.toContain('_');
        expect(fullLabel).not.toContain('_');
        expect(shortLabel).not.toBe(key);
      }
    }

    expect(formatTranslationEditionLabel('bengali_rwwad', 'bn', 'short')).toBe('বাংলা · রাওয়াদ');
    expect(formatTranslationEditionLabel('bengali_zakaria', 'bn', 'short')).toBe('বাংলা · ড. জাকারিয়া');
    // Unknown fallback strips underscores cleanly
    expect(formatTranslationEditionLabel('custom_new_edition', 'en')).toBe('Custom New Edition');
  });

  it('sanitizes legacy cached reading_history records containing bengali_rwwad without inventing Ayah progress', () => {
    const legacyNoAyah = formatReadingHistoryDisplay(
      {
        id: 'quran:1',
        kind: 'quran',
        title: '1. আল-ফাতিহা',
        subtitle: 'الفاتحة · bengali_rwwad',
        route: 'quran',
        surah: 1,
        updatedAt: Date.now(),
      },
      'bn',
      true
    );

    expect(legacyNoAyah.subtitle).not.toContain('bengali_rwwad');
    expect(legacyNoAyah.subtitle).toContain('বাংলা · রাওয়াদ');
    expect(legacyNoAyah.ayahBadge).toBeUndefined();

    const withSavedAyah = formatReadingHistoryDisplay(
      {
        id: 'quran:2',
        kind: 'quran',
        title: '2. আল-বাকারা',
        subtitle: 'البقرة · বাংলা · রাওয়াদ',
        route: 'quran',
        surah: 2,
        ayah: 255,
        translationKey: 'bengali_rwwad',
        updatedAt: Date.now(),
      },
      'bn',
      true
    );

    expect(withSavedAyah.ayahBadge).toBe('আয়াত ২৫৫');
    expect(withSavedAyah.subtitle).toContain('আয়াত ২৫৫');
    expect(withSavedAyah.subtitle).not.toContain('bengali_rwwad');
  });

  it('localizes legacy Bukhari Book and HadeethEnc ID labels cleanly', () => {
    const bukhari = formatReadingHistoryDisplay(
      {
        id: 'bukhari:1',
        kind: 'bukhari',
        title: 'Sahih al-Bukhari',
        subtitle: 'Book 1 · #1–7',
        route: 'hadith',
        bookNumber: 1,
        updatedAt: Date.now(),
      },
      'bn',
      true
    );
    expect(bukhari.subtitle).toContain('অধ্যায় ১');
    expect(bukhari.subtitle).not.toMatch(/^Book\s+1/);

    const he = formatReadingHistoryDisplay(
      {
        id: 'hadeethenc:2750',
        kind: 'hadeethenc',
        title: 'Sample',
        subtitle: 'HadeethEnc · ID 2750',
        route: 'hadith',
        providerRecordId: '2750',
        updatedAt: Date.now(),
      },
      'bn',
      true
    );
    expect(he.subtitle).toContain('নম্বর ২৭৫০');
    expect(he.subtitle).not.toContain('ID 2750');
    expect(sanitizeRawEditionKeysInText('Test bengali_rwwad text', 'bn')).toBe(
      'Test বাংলা · রাওয়াদ text'
    );
  });

  it('localizes Hadith and Dua grades across all 5 languages', () => {
    for (const lang of LANGS) {
      expect(localizeHadithGrade('Sahih', lang).length).toBeGreaterThan(0);
      expect(localizeHadithGrade('Hasan', lang).length).toBeGreaterThan(0);
      expect(localizeHadithGrade('Weak', lang).length).toBeGreaterThan(0);
      expect(localizeHadithGrade('Muttafaq Alayh', lang).length).toBeGreaterThan(0);
      expect(localizeHadithGrade('Quran', lang).length).toBeGreaterThan(0);
    }

    expect(localizeHadithGrade('Sahih', 'bn')).toBe('সহীহ');
    expect(localizeHadithGrade('Weak', 'ar')).toBe('ضعيف');
    expect(localizeHadithGrade('Hasan', 'hi')).toBe('हसन');
    expect(localizeHadithGrade('Muttafaq Alayh', 'ur')).toBe('متفق علیہ');
  });

  it('provides complete 5-language InfoPages copy and legal draft review disclosures', () => {
    for (const lang of LANGS) {
      const c = INFO_PAGES_COPY[lang];
      expect(c.versionLabel.trim().length).toBeGreaterThan(0);
      expect(c.legalPendingNote.trim().length).toBeGreaterThan(15);
      expect(c.privacy.networkItems.length).toBeGreaterThanOrEqual(7);
      expect(c.terms.paragraphs.length).toBeGreaterThanOrEqual(2);
      expect(c.contentPolicy.items.length).toBeGreaterThanOrEqual(4);
      expect(c.sources.items.length).toBeGreaterThanOrEqual(8);
      expect(c.accessibility.items.length).toBeGreaterThanOrEqual(4);
      expect(c.faq.items.length).toBeGreaterThanOrEqual(3);
      expect(c.whatsNew.items.length).toBeGreaterThanOrEqual(5);

      // UI_LABELS must have no empty fields
      for (const value of Object.values(UI_LABELS[lang])) {
        expect(value.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('removes duplicate Continue Reading from HomeView and raw translationKey from DownloadsView', () => {
    const homeSource = readFileSync(
      path.resolve('src/components/home/HomeView.tsx'),
      'utf-8'
    );
    const continueMatches = homeSource.match(/ex\.continueReading/g) || [];
    expect(continueMatches.length).toBe(1);
    expect(homeSource).toContain('formatReadingHistoryDisplay');
    expect(homeSource).toContain("navigate('dua', 'saved')");

    const downloadsSource = readFileSync(
      path.resolve('src/components/downloads/DownloadsView.tsx'),
      'utf-8'
    );
    expect(downloadsSource).toContain('formatTranslationEditionLabel(item.translationKey');
    expect(downloadsSource).not.toContain('{item.translationKey} ·');
  });

  it('preserves exact Dua, Learn, and pending review counts', () => {
    expect(DUA_LIBRARY.length).toBe(55);
    expect(LEARN_LESSONS.length).toBe(16);
    expect(PENDING_REVIEW_MANIFEST.length).toBe(8);
  });

  it('keeps HadithView compact with collapsible offline/jump controls, featured Hadiths, and Essential/97 switch', () => {
    const hadithSource = readFileSync(
      path.resolve('src/components/hadith/HadithView.tsx'),
      'utf-8'
    );
    expect(hadithSource).toContain('sticky top-12 sm:top-14');
    expect(hadithSource).toContain('grid-cols-4');
    expect(hadithSource).toContain('offlineOpen');
    expect(hadithSource).toContain('jumpOpen');
    expect(hadithSource).toContain('featuredHadiths');
    expect(hadithSource).toContain('ESSENTIAL_WORSHIP_BOOKS.length');
    expect(hadithSource).not.toContain('{ex.download} (17)');
    expect(hadithSource).not.toContain('<span>{ex.downloaded}</span>');
  });
});
