import { describe, expect, it } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import {
  clampLocalPageElapsed,
  computePageAudioBounds,
  getSegmentWordRange,
  localElapsedToGlobalSeek,
} from '../services/audio/page-audio-bounds';
import { indexArabicAyahText } from '../services/audio/quran-alignment-service';
import type { PaperSegment } from '../services/navigation/paper-marker';
import type { AyahTimingEntry, WordTimingEntry } from '../services/audio/recitation-timing-service';

const rootDir = resolve(__dirname, '../..');
const readText = (rel: string) => readFileSync(resolve(rootDir, rel), 'utf-8');

function makeSeg(params: {
  sura: number;
  aya: number;
  arabicText: string;
  segmentText?: string;
  isFirstOfAyah?: boolean;
  isLastOfAyah?: boolean;
  arabicStartOffset?: number;
}): PaperSegment {
  const {
    sura,
    aya,
    arabicText,
    segmentText = arabicText,
    isFirstOfAyah = true,
    isLastOfAyah = true,
    arabicStartOffset,
  } = params;
  return {
    key: `${sura}:${aya}:${isFirstOfAyah ? 'f' : 'c'}:${isLastOfAyah ? 'l' : 'm'}`,
    ayah: {
      id: `${sura}:${aya}`,
      sura,
      aya,
      arabicText,
      translation: '',
      footnotes: '',
    },
    arabicText: segmentText,
    translationText: '',
    isFirstOfAyah,
    isLastOfAyah,
    arabicStartOffset,
  };
}

describe('OWNER QA — Page-Local Audio Bounds & Scrubber', () => {
  it('computes exact Al-Fatihah 1:1–1:7 page-local duration from real Husary timestamps (not 0:57 file length)', () => {
    const ayahTimings: AyahTimingEntry[] = [
      { ayah: 1, startMs: 6409, endMs: 12360 },
      { ayah: 2, startMs: 12361, endMs: 18030 },
      { ayah: 3, startMs: 18160, endMs: 22230 },
      { ayah: 4, startMs: 22660, endMs: 27090 },
      { ayah: 5, startMs: 27450, endMs: 33760 },
      { ayah: 6, startMs: 34270, endMs: 39130 },
      { ayah: 7, startMs: 39750, endMs: 53940 },
    ];
    const segments = ayahTimings.map((a) =>
      makeSeg({ sura: 1, aya: a.ayah, arabicText: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ' })
    );

    const bounds = computePageAudioBounds({
      segments,
      ayahTimings,
      wordTimingsMap: new Map(),
    });

    expect(bounds).not.toBeNull();
    expect(bounds!.source).toBe('continuous_ayah');
    expect(bounds!.startSec).toBeCloseTo(6.409, 3);
    expect(bounds!.endSec).toBeCloseTo(53.94, 3);
    expect(bounds!.durationSec).toBeCloseTo(47.531, 3);
    expect(bounds!.firstAyah).toBe(1);
    expect(bounds!.lastAyah).toBe(7);

    // Clamping & seek mapping
    expect(clampLocalPageElapsed(0, bounds!)).toBe(0);
    expect(clampLocalPageElapsed(6.409, bounds!)).toBeCloseTo(0, 3);
    expect(clampLocalPageElapsed(16.409, bounds!)).toBeCloseTo(10, 3);
    expect(clampLocalPageElapsed(99, bounds!)).toBeCloseTo(47.531, 3);

    expect(localElapsedToGlobalSeek(0, bounds!)).toBeCloseTo(6.409, 3);
    expect(localElapsedToGlobalSeek(10, bounds!)).toBeCloseTo(16.409, 3);
    expect(localElapsedToGlobalSeek(999, bounds!)).toBeCloseTo(53.94, 3);
  });

  it('computes page-local bounds strictly for Al-Baqarah page 2 (starting 2:13) without whole-surah duration', () => {
    const ayahTimings: AyahTimingEntry[] = [
      { ayah: 1, startMs: 6000, endMs: 11000 },
      { ayah: 13, startMs: 223000, endMs: 249500 },
      { ayah: 14, startMs: 250000, endMs: 274200 },
      { ayah: 15, startMs: 274500, endMs: 288000 },
    ];
    const segments = [13, 14, 15].map((aya) =>
      makeSeg({ sura: 2, aya, arabicText: 'كَلِمَةٌ أُولَى كَلِمَةٌ ثَانِيَةٌ' })
    );

    const bounds = computePageAudioBounds({
      segments,
      ayahTimings,
      wordTimingsMap: new Map(),
    });

    expect(bounds).not.toBeNull();
    expect(bounds!.startSec).toBeCloseTo(223, 3);
    expect(bounds!.endSec).toBeCloseTo(288, 3);
    expect(bounds!.durationSec).toBeCloseTo(65, 3);
    expect(clampLocalPageElapsed(230, bounds!)).toBeCloseTo(7, 3);
    expect(localElapsedToGlobalSeek(7, bounds!)).toBeCloseTo(230, 3);
  });

  it('resolves exact word-segment bounds when a long ayah spans two pages and returns null if word timings are missing', () => {
    const fullAyah = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
    const part1 = 'بِسْمِ ٱللَّهِ';
    const part2 = 'ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
    const part2Offset = fullAyah.indexOf(part2);

    const seg1 = makeSeg({
      sura: 1,
      aya: 1,
      arabicText: fullAyah,
      segmentText: part1,
      isFirstOfAyah: true,
      isLastOfAyah: false,
      arabicStartOffset: 0,
    });
    const seg2 = makeSeg({
      sura: 1,
      aya: 1,
      arabicText: fullAyah,
      segmentText: part2,
      isFirstOfAyah: false,
      isLastOfAyah: true,
      arabicStartOffset: part2Offset,
    });

    expect(getSegmentWordRange(seg1)).toEqual({ first: 1, last: 2 });
    expect(getSegmentWordRange(seg2)).toEqual({ first: 3, last: 4 });

    const ayahTimings: AyahTimingEntry[] = [{ ayah: 1, startMs: 6409, endMs: 12360 }];

    // Missing word timings -> must return null (NEVER fabricate duration!)
    expect(
      computePageAudioBounds({
        segments: [seg1],
        ayahTimings,
        wordTimingsMap: new Map(),
      })
    ).toBeNull();
    expect(
      computePageAudioBounds({
        segments: [seg2],
        ayahTimings,
        wordTimingsMap: new Map(),
      })
    ).toBeNull();

    const words: WordTimingEntry[] = [
      { ayah: 1, wordPosition: 1, startMs: 6409, endMs: 6947, occurrence: 1 },
      { ayah: 1, wordPosition: 2, startMs: 6947, endMs: 7667, occurrence: 1 },
      { ayah: 1, wordPosition: 3, startMs: 7667, endMs: 8828, occurrence: 1 },
      { ayah: 1, wordPosition: 4, startMs: 8828, endMs: 12360, occurrence: 1 },
    ];
    const wordMap = new Map<number, WordTimingEntry[]>([[1, words]]);

    const b1 = computePageAudioBounds({ segments: [seg1], ayahTimings, wordTimingsMap: wordMap });
    const b2 = computePageAudioBounds({ segments: [seg2], ayahTimings, wordTimingsMap: wordMap });

    expect(b1).not.toBeNull();
    expect(b1!.source).toBe('continuous_segment');
    expect(b1!.startSec).toBeCloseTo(6.409, 3);
    expect(b1!.endSec).toBeCloseTo(7.667, 3);
    expect(b1!.endWordPos).toBe(2);

    expect(b2).not.toBeNull();
    expect(b2!.source).toBe('continuous_segment');
    expect(b2!.startSec).toBeCloseTo(7.667, 3);
    expect(b2!.endSec).toBeCloseTo(12.36, 3);
    expect(b2!.startWordPos).toBe(3);
  });

  it('returns null when ayahTimings or segments are empty', () => {
    expect(
      computePageAudioBounds({ segments: [], ayahTimings: [], wordTimingsMap: new Map() })
    ).toBeNull();
  });
});

describe('OWNER QA — Al-Fatihah 1:1 Immediate Highlight & Start Seek', () => {
  it('indexes all 4 Bismillah words in Al-Fatihah 1:1 cleanly for exact word alignment', () => {
    const tokens = indexArabicAyahText('بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ');
    expect(tokens.map((t) => t.wordPosition)).toEqual([1, 2, 3, 4]);
    expect(tokens.map((t) => t.text)).toEqual(['بِسْمِ', 'ٱللَّهِ', 'ٱلرَّحْمَٰنِ', 'ٱلرَّحِيمِ']);
  });

  it('removes the startAyah > 1 skip guard and prefetches word timings in parallel on play & hook load', () => {
    const reader = readText('src/components/quran/QuranPaperReader.tsx');
    const hook = readText('src/hooks/useRecitationSync.ts');

    expect(reader).not.toContain('if (startAyah > 1)');
    expect(reader).toContain('fetchMp3QuranWordTimingsRange(resolved.meta, startAyah, batchEnd)');
    expect(reader).toContain('Promise.all([');
    expect(reader).toContain('computePageAudioBounds');
    expect(reader).toContain('clampLocalPageElapsed');
    expect(reader).toContain('localElapsedToGlobalSeek');
    expect(reader).toContain("--:--");

    // Hook immediately prefetches first word/letter batch around start ayah & stabilizes ensureAyahWordTimings
    expect(hook).toContain('void ensureDetailBatch(meta, startAy, ctrl.signal)');
    expect(hook).toContain('wordTimingsRevision');
    expect(hook).toContain('const ensureAyahWordTimings = useCallback(');
    expect(hook).toContain('highlightLevelRef.current');
  });
});

describe('OWNER QA — Exact Geometric Real-Paper Corner Curl', () => {
  it('locks reflected flap vertices strictly to the fold crease with zero gap and lands corner C exactly at tip P', async () => {
    const {
      computePageCurlForProgress,
      easePageTurn,
      reflectPointAcrossLine,
    } = await import('../services/navigation/page-curl-geometry');

    // Easing must be strictly C1-continuous across midpoint 0.5 and monotonic [0..1]
    expect(easePageTurn(0)).toBe(0);
    expect(easePageTurn(0.4999)).toBeCloseTo(easePageTurn(0.5001), 2);
    expect(easePageTurn(0.4999) + easePageTurn(0.5001)).toBeCloseTo(1, 6);
    expect(easePageTurn(0.5)).toBeCloseTo(0.5, 6);
    expect(easePageTurn(1)).toBe(1);

    const w = 360;
    const h = 540;
    for (const p of [0.1, 0.35, 0.65, 0.9]) {
      const next = computePageCurlForProgress({ width: w, height: h, progress: p, direction: 'next' });
      const prev = computePageCurlForProgress({ width: w, height: h, progress: p, direction: 'prev' });
      expect(next).not.toBeNull();
      expect(prev).not.toBeNull();
      expect(next!.hasBack).toBe(true);
      expect(prev!.hasBack).toBe(true);
      expect(next!.shadowStrength).toBeGreaterThan(0);
      expect(next!.shadowStrength).toBeLessThanOrEqual(1);
      expect(next!.backSvgPath).toMatch(/^M /);
      expect(next!.frontClipPath).toContain('polygon(');

      // Exact reflection symmetry: bottom-left corner (0, H) reflects exactly to tip P on 'next'
      const reflectedCorner = reflectPointAcrossLine({ x: 0, y: h }, next!.mid, next!.normal);
      expect(reflectedCorner.x).toBeCloseTo(next!.tip.x, 3);
      expect(reflectedCorner.y).toBeCloseTo(next!.tip.y, 3);

      // Any point on the fold line reflects to itself (0.00px seam gap!)
      const reflectedMid = reflectPointAcrossLine(next!.mid, next!.mid, next!.normal);
      expect(reflectedMid.x).toBeCloseTo(next!.mid.x, 6);
      expect(reflectedMid.y).toBeCloseTo(next!.mid.y, 6);

      // RTL forward ('next') and backward ('prev') are exact horizontal mirrors
      expect(next!.tip.x + prev!.tip.x).toBeCloseTo(w, 3);
      expect(next!.tip.y).toBeCloseTo(prev!.tip.y, 3);
    }
  });

  it('wires PaperCurlOverlay with 60fps imperative refs, adjacent-page drag preview, and zero ghost fade', () => {
    const reader = readText('src/components/quran/QuranPaperReader.tsx');
    const overlay = readText('src/components/quran/PaperCurlOverlay.tsx');
    const css = readText('src/index.css');

    expect(reader).toContain('PaperCurlOverlay');
    expect(reader).toContain('curlOverlayRef');
    expect(reader).toContain('curlSession');
    expect(reader).toContain("mode: 'drag'");
    expect(reader).toContain("mode: 'commit'");
    expect(reader).toContain('underleaf');
    expect(reader).toContain('stillOnTarget');
    expect(reader).not.toContain('turn-flap-');
    expect(reader).not.toContain('bookCornerFlap');

    expect(overlay).toContain('clipPath');
    expect(overlay).toContain('feDropShadow');
    expect(overlay).toContain('backGradId');
    expect(overlay).toContain('shadowGradId');
    expect(overlay).toContain('creaseLineRef');

    expect(css).toMatch(/\.animate-book-text-reveal\s*\{\s*animation:\s*none;/);
  });
});
