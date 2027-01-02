import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_HADITH_FONT_SIZE,
  HADITH_READER_STRINGS,
  MAX_HADITH_FONT_SIZE,
  MIN_HADITH_FONT_SIZE,
  buildHadithRouteParam,
  clampHadithFontSize,
  getAdjacentBukhariBook,
  parseHadithRouteParam,
  resolveSwipeNavigation,
} from '../services/navigation/hadith-reader-state';
import { formatReadingHistoryDisplay } from '../services/content/display-labels';
import type { SupportedLanguage } from '../types';

const LANGS: SupportedLanguage[] = ['en', 'bn', 'hi', 'ur', 'ar'];

function readProjectFile(rel: string): string {
  return fs.readFileSync(path.resolve(process.cwd(), rel), 'utf8');
}

describe('Hadith book-style reader', () => {
  it('parses and builds stable deep-link route parameters', () => {
    expect(parseHadithRouteParam('bukhari:1:3')).toEqual({
      kind: 'bukhari',
      bookNumber: 1,
      hadithNumber: 3,
    });
    expect(parseHadithRouteParam('1:7')).toEqual({
      kind: 'bukhari',
      bookNumber: 1,
      hadithNumber: 7,
    });
    expect(parseHadithRouteParam('bukhari:97')).toEqual({
      kind: 'bukhari',
      bookNumber: 97,
      hadithNumber: undefined,
    });
    expect(parseHadithRouteParam('bukhari:1:9999')).toEqual({
      kind: 'bukhari',
      bookNumber: 1,
    });
    expect(parseHadithRouteParam('curated:hadith_niyyah')).toEqual({
      kind: 'curated',
      id: 'hadith_niyyah',
    });
    expect(parseHadithRouteParam('hadeethenc:2750')).toEqual({
      kind: 'hadeethenc',
      id: '2750',
    });
    expect(parseHadithRouteParam('bukhari:99')).toBeNull();
    expect(parseHadithRouteParam('hadeethenc:abc')).toBeNull();
    expect(parseHadithRouteParam('')).toBeNull();
    expect(parseHadithRouteParam(null)).toBeNull();

    expect(buildHadithRouteParam({ kind: 'bukhari', bookNumber: 1, hadithNumber: 3 })).toBe('bukhari:1:3');
    expect(buildHadithRouteParam({ kind: 'bukhari', bookNumber: 1 })).toBe('bukhari:1');
    expect(buildHadithRouteParam({ kind: 'curated', id: 'h1' })).toBe('curated:h1');
    expect(buildHadithRouteParam({ kind: 'hadeethenc', id: '2750' })).toBe('hadeethenc:2750');
  });

  it('resolves horizontal swipe navigation for LTR and RTL while ignoring vertical scrolls', () => {
    // LTR: swipe left -> next, swipe right -> prev
    expect(resolveSwipeNavigation(-80, 5, false)).toBe('next');
    expect(resolveSwipeNavigation(80, -4, false)).toBe('prev');

    // RTL: swipe right -> next, swipe left -> prev
    expect(resolveSwipeNavigation(80, 0, true)).toBe('next');
    expect(resolveSwipeNavigation(-80, 0, true)).toBe('prev');

    // Below threshold or vertical-dominant drag ignored
    expect(resolveSwipeNavigation(-30, 0, false)).toBeNull();
    expect(resolveSwipeNavigation(-70, 90, false)).toBeNull();
  });

  it('enforces Bukhari book boundary navigation and font size clamping', () => {
    expect(getAdjacentBukhariBook(1, 'prev')).toBeNull();
    expect(getAdjacentBukhariBook(1, 'next')?.bookNumber).toBe(2);
    expect(getAdjacentBukhariBook(2, 'prev')?.bookNumber).toBe(1);
    expect(getAdjacentBukhariBook(97, 'next')).toBeNull();
    expect(getAdjacentBukhariBook(999, 'next')).toBeNull();

    expect(clampHadithFontSize(10)).toBe(MIN_HADITH_FONT_SIZE);
    expect(clampHadithFontSize(50)).toBe(MAX_HADITH_FONT_SIZE);
    expect(clampHadithFontSize(NaN)).toBe(DEFAULT_HADITH_FONT_SIZE);
    expect(clampHadithFontSize(26.4)).toBe(26);
  });

  it('localizes all Hadith book reader UI strings across 5 languages', () => {
    for (const lang of LANGS) {
      const s = HADITH_READER_STRINGS[lang];
      expect(s.back.trim().length).toBeGreaterThan(0);
      expect(s.previous.trim().length).toBeGreaterThan(0);
      expect(s.next.trim().length).toBeGreaterThan(0);
      expect(s.previousBook.trim().length).toBeGreaterThan(0);
      expect(s.nextBook.trim().length).toBeGreaterThan(0);
      expect(s.retry.trim().length).toBeGreaterThan(0);
      expect(s.loadErrorTitle.trim().length).toBeGreaterThan(0);
      expect(s.loadErrorDesc.trim().length).toBeGreaterThan(0);
    }
  });

  it('formats Bukhari Continue Reading entry with localized book title and exact hadith number', () => {
    const formattedBn = formatReadingHistoryDisplay(
      {
        id: 'bukhari:1',
        kind: 'bukhari',
        title: 'Revelation',
        subtitle: 'Book 1 · #3',
        route: 'hadith',
        bookNumber: 1,
        hadithNumber: 3,
        updatedAt: Date.now(),
      },
      'bn',
      true
    );
    expect(formattedBn.title).toBe('ওহীর সূচনা');
    expect(formattedBn.subtitle).toContain('অধ্যায় ১');
    expect(formattedBn.subtitle).toContain('৩');
  });

  it('routes Bukhari, Curated, and HadeethEnc through HadithBookReader with history/resume wiring', () => {
    const reader = readProjectFile('src/components/hadith/HadithBookReader.tsx');
    expect(reader).toContain('createPortal');
    expect(reader).toContain('prefers-reduced-motion');
    expect(reader).toContain('ArrowLeft');
    expect(reader).toContain('ArrowRight');
    expect(reader).toContain('Escape');
    expect(reader).toContain('select-text');
    expect(reader).not.toContain('animate-spin');

    const bukhari = readProjectFile('src/components/hadith/BukhariBookReaderModal.tsx');
    expect(bukhari).toContain('HadithBookReader');
    expect(bukhari).toContain('BukhariReaderSkeleton');
    expect(bukhari).toContain('hadithNumber: activeHadith.hadithNumber');
    expect(bukhari).not.toContain('animate-spin');

    const curated = readProjectFile('src/components/hadith/HadithDetailModal.tsx');
    expect(curated).toContain('HadithBookReader');

    const enc = readProjectFile('src/components/hadith/HadeethEncPanel.tsx');
    expect(enc).toContain('HadithBookReader');
    expect(enc).toContain('HadeethEncCategoriesSkeleton');
    expect(enc).toContain('HadeethEncListSkeleton');

    const hadithView = readProjectFile('src/components/hadith/HadithView.tsx');
    expect(hadithView).toContain('parseHadithRouteParam');
    expect(hadithView).toContain("window.addEventListener('popstate'");
    expect(hadithView).toContain('initialRecordId={deepLinkHadeethEncId}');

    const homeView = readProjectFile('src/components/home/HomeView.tsx');
    expect(homeView).toContain('bukhari:${latestRead.bookNumber}:${latestRead.hadithNumber}');
    expect(homeView).toContain('hadeethenc:${latestRead.providerRecordId}');

    const amalPanel = readProjectFile('src/components/dua-amal/AmalPanel.tsx');
    expect(amalPanel).not.toContain('es.amalDisclaimerTitle');
    expect(amalPanel).not.toContain('es.amalDisclaimerBody');
  });
});
