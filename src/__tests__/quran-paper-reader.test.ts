import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  QURAN_PAPER_STRINGS,
  findPageIndexForAyah,
  findSegmentPageIndexForAyah,
  findSegmentPageIndexForHighlight,
  getResponsiveDefaultPaperFontSize,
  paginateSegmentsByMeasure,
  paginateSurahForPaper,
  projectRangeToSegment,
  splitWordsSafely,
  toArabicIndicDigits,
} from '../services/navigation/paper-marker';
import type { QuranAyah, SupportedLanguage } from '../types';

function readSrc(relPath: string): string {
  return fs.readFileSync(path.resolve(process.cwd(), relPath), 'utf8');
}

function makeAyahs(count: number, arabicLen = 110, transLen = 130): QuranAyah[] {
  return Array.from({ length: count }, (_, idx) => ({
    id: `2:${idx + 1}`,
    sura: 2,
    aya: idx + 1,
    arabicText: 'ب'.repeat(arabicLen),
    translation: 't'.repeat(transLen),
    footnotes: '',
  }));
}

describe('Quran Paper Reading Mode (Zero-Scroll Book Pages)', () => {
  it('paginates ayahs cleanly without dropping or duplicating any ayah', () => {
    const ayahs = makeAyahs(25);
    const pages = paginateSurahForPaper(ayahs, {
      showTranslation: false,
      fontSizePx: 24,
    });

    expect(pages.length).toBeGreaterThan(1);
    const flattened = pages.flat();
    expect(flattened.map((a) => a.aya)).toEqual(ayahs.map((a) => a.aya));

    const largePages = paginateSurahForPaper(ayahs, {
      showTranslation: false,
      fontSizePx: 36,
    });
    expect(largePages.length).toBeGreaterThanOrEqual(pages.length);

    const transPages = paginateSurahForPaper(ayahs, {
      showTranslation: true,
      fontSizePx: 24,
    });
    expect(transPages.length).toBeGreaterThan(pages.length);
  });

  it('splits ultra-long ayahs strictly on word boundaries preserving 100% verbatim Arabic text and single ayah end badge', () => {
    const words = Array.from(
      { length: 128 },
      (_, i) => `كَلِمَة${i + 1}`
    );
    const exactArabic = words.join(' ');
    const exactTranslation = Array.from(
      { length: 90 },
      (_, i) => `word${i + 1}`
    ).join(' ');

    const ayahs: QuranAyah[] = [
      {
        id: '2:281',
        sura: 2,
        aya: 281,
        arabicText: 'وَٱتَّقُوا۟ يَوْمًۭا تُرْجَعُونَ فِيهِ إِلَى ٱللَّهِ',
        translation: 'And fear a Day when you will be returned to Allah.',
        footnotes: '',
      },
      {
        id: '2:282',
        sura: 2,
        aya: 282,
        arabicText: exactArabic,
        translation: exactTranslation,
        footnotes: '',
      },
      {
        id: '2:283',
        sura: 2,
        aya: 283,
        arabicText: 'وَإِن كُنتُمْ عَلَىٰ سَفَرٍۢ',
        translation: 'And if you are on a journey.',
        footnotes: '',
      },
    ];

    // Simulate tight phone viewport (max ~220 chars per page)
    const pages = paginateSegmentsByMeasure(ayahs, (candidate, isFirst) => {
      const budget = isFirst ? 150 : 220;
      const totalChars = candidate.reduce(
        (sum, seg) => sum + seg.arabicText.length,
        0
      );
      return totalChars <= budget;
    });

    expect(pages.length).toBeGreaterThan(4);

    // Reconstruct every ayah strictly from rendered segments and confirm 100% verbatim match
    for (const original of ayahs) {
      const segs = pages.flat().filter((s) => s.ayah.aya === original.aya);
      expect(segs.length).toBeGreaterThanOrEqual(1);

      const joinedArabic = segs
        .map((s) => s.arabicText.trim())
        .filter(Boolean)
        .join(' ');
      const joinedTranslation = segs
        .map((s) => s.translationText.trim())
        .filter(Boolean)
        .join(' ');

      expect(joinedArabic).toBe(original.arabicText);
      expect(joinedTranslation).toBe(original.translation);

      // End-of-ayah ornamental badge (`﴿٢٨٢﴾`) MUST appear strictly once on the last segment!
      const lastBadges = segs.filter((s) => s.isLastOfAyah);
      expect(lastBadges).toHaveLength(1);
      expect(segs[segs.length - 1].isLastOfAyah).toBe(true);
      expect(segs[0].isFirstOfAyah).toBe(true);
    }

    // Marker lookup always lands on the page where ayah begins
    const idx282 = findSegmentPageIndexForAyah(pages, 282);
    expect(pages[idx282].some((s) => s.ayah.aya === 282)).toBe(true);
  });

  it('splitWordsSafely never corrupts words or diacritics', () => {
    const sample = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
    const [a, b] = splitWordsSafely(sample, 2);
    expect(a).toBe('بِسْمِ ٱللَّهِ');
    expect(b).toBe('ٱلرَّحْمَٰنِ ٱلرَّحِيمِ');
    expect(`${a} ${b}`).toBe(sample);
  });

  it('finds the exact page index for a saved reading marker ayah', () => {
    const ayahs = makeAyahs(30);
    const pages = paginateSurahForPaper(ayahs, {
      showTranslation: false,
      fontSizePx: 24,
    });

    for (let p = 0; p < pages.length; p++) {
      for (const ayah of pages[p]) {
        expect(findPageIndexForAyah(pages, ayah.aya)).toBe(p);
      }
    }
    expect(findPageIndexForAyah(pages, 999)).toBe(0);
    expect(paginateSurahForPaper([], { showTranslation: false, fontSizePx: 24 })).toEqual([]);
  });

  it('converts ayah numbers to authentic Arabic-Indic numerals', () => {
    expect(toArabicIndicDigits(1)).toBe('١');
    expect(toArabicIndicDigits(7)).toBe('٧');
    expect(toArabicIndicDigits(286)).toBe('٢٨٦');
  });

  it('provides localized UI strings across all 5 languages including 114 Surah picker', () => {
    const langs: SupportedLanguage[] = ['en', 'bn', 'hi', 'ur', 'ar'];
    for (const lang of langs) {
      const s = QURAN_PAPER_STRINGS[lang];
      expect(s.entryLabel.trim().length).toBeGreaterThan(0);
      expect(s.back.trim().length).toBeGreaterThan(0);
      expect(s.home.trim().length).toBeGreaterThan(0);
      expect(s.nextPage.trim().length).toBeGreaterThan(0);
      expect(s.prevPage.trim().length).toBeGreaterThan(0);
      expect(s.bookmarkSet.trim().length).toBeGreaterThan(0);
      expect(s.jumpToMarker.trim().length).toBeGreaterThan(0);
      expect(s.surahPickerTitle.trim().length).toBeGreaterThan(0);
    }
  });

  it('enforces zero-scroll book layout, in-book 114 Surah/30 Juz picker, portal isolation, and Bismillah rules', () => {
    const reader = readSrc('src/components/quran/QuranPaperReader.tsx');
    expect(reader).toContain('createPortal(');
    expect(reader).toContain('fixed inset-0 z-[70]');
    expect(reader).toContain('h-[100dvh]');
    expect(reader).toContain('paginateSegmentsByMeasure');
    expect(reader).toContain('ResizeObserver');
    expect(reader).toContain('document.fonts');
    expect(reader).toContain('overflow-hidden');
    expect(reader).toContain('SURAHS_META');
    expect(reader).toContain('JUZ_STARTS');
    expect(reader).toContain('pushState');
    expect(reader).toContain('popstate');
    expect(reader).toContain('onTouchStart');
    expect(reader).toContain('onTouchEnd');
    expect(reader).toContain('surah !== 1 &&');
    expect(reader).toContain('surah !== 9 &&');
    expect(reader).toContain('saveQuranPaperMarker');
    expect(reader).toContain('left-1/2 -translate-x-1/2');
    expect(reader).not.toContain('window.alert');

    // Confirm the main inner paper frame no longer scrolls vertically
    expect(reader).not.toContain('overflow-y-auto overscroll-contain rounded-xl border');

    const quranView = readSrc('src/components/quran/QuranView.tsx');
    expect(quranView).toContain('<QuranPaperReader');
    expect(quranView).toContain('openPaperMode');
    expect(quranView).toContain('paperStrings.entryLabel');
    expect(quranView).toContain('paperMarker');
    expect(quranView).toContain('data-reader-toolbar');

    const dropdowns = readSrc('src/components/quran/QuranDropdowns.tsx');
    expect(dropdowns).toContain('backdrop-blur-[3px]');
    expect(dropdowns).toContain('DropdownBlurPortal');
  });

  it('supports edge-tap page turning, integrated verified audio recitation, ayah menu, and compact Dua header', () => {
    const reader = readSrc('src/components/quran/QuranPaperReader.tsx');
    // Edge-tap turning zones + swipe + buttons
    expect(reader).toContain('handlePaperClick');
    expect(reader).toContain('0.24');
    expect(reader).toContain('0.76');
    // Integrated verified audio recitation
    expect(reader).toContain('audioPlayer');
    expect(reader).toContain('buildQuranPlaybackQueue');
    expect(reader).toContain('VERIFIED_ARABIC_RECITERS');
    expect(reader).toContain('resolveSynchronizedSurahTrack');
    expect(reader).toContain('fetchMp3QuranAyahTimingsFull');
    // Tapping an ayah opens Play / Marker quick action menu
    expect(reader).toContain('selectedAyahMenu');
    expect(reader).toContain('playFromAyah');

    const quranView = readSrc('src/components/quran/QuranView.tsx');
    expect(quranView).toContain('onReciterChange');

    const duaView = readSrc('src/components/dua-amal/DuaAmalView.tsx');
    expect(duaView).toContain('sticky top-12 sm:top-14');
    expect(duaView).not.toContain('sticky top-[52px]');
    expect(duaView).toContain('handleStartPostSalah');
    expect(duaView).toContain('grid-cols-4');
  });

  it('maps word ranges accurately across split long ayahs and auto-turns to the exact active word page', () => {
    const words = Array.from({ length: 80 }, (_, i) => `كَلِمَة${i + 1}`);
    const fullArabic = words.join(' ');
    const ayahs: QuranAyah[] = [
      {
        id: '2:282',
        sura: 2,
        aya: 282,
        arabicText: fullArabic,
        translation: '',
        footnotes: '',
      },
    ];

    const pages = paginateSegmentsByMeasure(ayahs, (candidate) => {
      const len = candidate.reduce((sum, seg) => sum + seg.arabicText.length, 0);
      return len <= 160;
    });
    expect(pages.length).toBeGreaterThan(2);

    // Target a word located near the end of the ayah (definitely on a later page)
    const targetWord = words[65];
    const gStart = fullArabic.indexOf(targetWord);
    const gEnd = gStart + targetWord.length;
    expect(gStart).toBeGreaterThan(0);

    const targetPageIdx = findSegmentPageIndexForHighlight(pages, 282, {
      start: gStart,
      end: gEnd,
    });
    expect(targetPageIdx).toBeGreaterThan(0);

    const hitSeg = pages[targetPageIdx].find(
      (seg) => projectRangeToSegment(seg, { start: gStart, end: gEnd }) !== null
    );
    expect(hitSeg).toBeDefined();
    const localRange = projectRangeToSegment(hitSeg!, { start: gStart, end: gEnd })!;
    expect(hitSeg!.arabicText.slice(localRange.start, localRange.end)).toBe(targetWord);

    // Responsive default font size adapts smoothly from compact phones to desktop screens
    expect(getResponsiveDefaultPaperFontSize(360, 640)).toBe(21);
    expect(getResponsiveDefaultPaperFontSize(412, 860)).toBe(23);
    expect(getResponsiveDefaultPaperFontSize(768, 1024)).toBe(26);
    expect(getResponsiveDefaultPaperFontSize(1440, 900)).toBe(28);

    // Confirm Paper Reader wires verified moving word indicator, auto-Surah advance, and AR reciter labels
    const reader = readSrc('src/components/quran/QuranPaperReader.tsx');
    expect(reader).toContain('useRecitationSync');
    expect(reader).toContain('<PaperWordHighlight');
    expect(reader).toContain('findSegmentPageIndexForHighlight');
    expect(reader).toContain('onSurahAutoAdvanced');
    expect(reader).toContain('getResponsiveDefaultPaperFontSize');
    expect(reader).toContain("language === 'ar' ? r.nameAr : r.name");

    const highlightComp = readSrc('src/components/quran/PaperWordHighlight.tsx');
    expect(highlightComp).toContain('projectRangeToSegment');
    expect(highlightComp).toContain('document.createRange()');

    const syncHook = readSrc('src/hooks/useRecitationSync.ts');
    expect(syncHook).toContain('formatSurahName(syncMeta.surah, uiLanguage)');
  });
});
