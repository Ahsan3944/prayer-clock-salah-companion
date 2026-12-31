import { RecitationHighlightLevel } from '../../types';
import {
  ActiveLetterGroup,
  WordTimingEntry,
} from './recitation-timing-service';

export interface Utf16Range {
  start: number;
  end: number;
}

export interface AlignedWordToken {
  wordPosition: number; // 1-based
  text: string;
  start: number; // UTF-16 offset in original Ayah string
  end: number;   // UTF-16 offset in original Ayah string
  /** Grapheme clusters that carry a base Arabic letter (with all combining harakat kept attached) */
  letters: Utf16Range[];
  /**
   * Optional provider-expanded letter map duplicating the host grapheme UTF-16 range
   * for consonant+dagger-alef (ـٰ) and alef+madda (أٓ) so MP3Quran v4 letter indices align
   * accurately WITHOUT ever splitting combining marks or mutating the Arabic source text.
   */
  extendedLetters?: Utf16Range[];
}

export interface ResolvedHighlight {
  effectiveLevel: RecitationHighlightLevel;
  ayah: number;
  wordPosition: number | null;
  wordRange: Utf16Range | null;
  letterRange: Utf16Range | null;
  /** Distinct neighbor halo range (~2–3 visual letters) for soft diffused glow */
  haloRange: Utf16Range | null;
}

/**
 * Matches Arabic base letters (including Alef Wasla ٱ, Hamza forms, Ta Marbuta, Alef Maqsura,
 * etc.) while skipping pure waqf/annotation marks (ۖ-۩) and punctuation.
 */
const ARABIC_BASE_LETTER_RE =
  /[\u0621-\u063A\u0641-\u064A\u066E-\u066F\u0671-\u06D3\u06D5\u06EE-\u06EF\u06FA-\u06FC\u06FF]/u;

/** Standalone Quranic annotation/pause marks that do NOT count as recited word tokens */
const WAQF_ONLY_RE = /^[\s\u06D6-\u06ED\u06DD\u06DE\u06E9\u0600-\u0605\uFD3E\uFD3F\u0660-\u0669.,،؛؟!«»()\[\]{}]+$/u;

type SegmenterLike = {
  segment(input: string): Iterable<{ segment: string; index: number }>;
};

function getGraphemeSegments(input: string): Array<{ segment: string; index: number }> {
  const intlAny = Intl as unknown as {
    Segmenter?: new (locale?: string, opts?: { granularity: 'grapheme' }) => SegmenterLike;
  };
  if (typeof intlAny?.Segmenter === 'function') {
    const seg = new intlAny.Segmenter('ar', { granularity: 'grapheme' });
    return Array.from(seg.segment(input));
  }

  // Fallback grapheme grouping keeping combining marks attached to their preceding base char
  // (never naive split('')!).
  const out: Array<{ segment: string; index: number }> = [];
  const COMBINING_RE = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7-\u06E8\u06EA-\u06ED]/u;
  let i = 0;
  while (i < input.length) {
    const cp = input.codePointAt(i)!;
    const step = cp > 0xffff ? 2 : 1;
    let end = i + step;
    while (end < input.length) {
      const nextCp = input.codePointAt(end)!;
      const nextStep = nextCp > 0xffff ? 2 : 1;
      const ch = input.slice(end, end + nextStep);
      if (COMBINING_RE.test(ch)) {
        end += nextStep;
      } else {
        break;
      }
    }
    out.push({ segment: input.slice(i, end), index: i });
    i = end;
  }
  return out;
}

/**
 * Indexes an untouched Quranic Arabic string into word tokens and Unicode grapheme-aware
 * base-letter UTF-16 ranges. Original string is NEVER mutated or rewritten.
 */
export function indexArabicAyahText(arabicText: string): AlignedWordToken[] {
  if (!arabicText) return [];
  const tokens: AlignedWordToken[] = [];
  const wordRe = /\S+/g;
  let match: RegExpExecArray | null;
  let wordPos = 0;

  while ((match = wordRe.exec(arabicText)) !== null) {
    const raw = match[0];
    if (WAQF_ONLY_RE.test(raw)) continue;

    wordPos += 1;
    const start = match.index;
    const end = start + raw.length;
    const graphemes = getGraphemeSegments(raw);
    const letters: Utf16Range[] = [];
    const extendedLetters: Utf16Range[] = [];
    let hasExpansion = false;

    for (const g of graphemes) {
      // Only include graphemes whose leading or contained char is an Arabic base letter.
      // Combining marks/harakat remain attached inside [g.index, g.index + g.segment.length]!
      if (ARABIC_BASE_LETTER_RE.test(g.segment)) {
        const range: Utf16Range = {
          start: start + g.index,
          end: start + g.index + g.segment.length,
        };
        letters.push(range);
        extendedLetters.push(range);

        // MP3Quran v4 frequently counts superscript dagger alef (\u0670) on consonants
        // (e.g. الرَّحْمَٰنِ, الْكِتَٰبُ) and alef-hamza+madda (أٓ) as an extra elongated alef slot.
        // Duplicate the intact host grapheme range instead of splitting combining marks.
        const firstCh = g.segment[0];
        const isDaggerOnConsonant =
          g.segment.includes('\u0670') && firstCh !== '\u0648' && firstCh !== '\u0649';
        const isAlefHamzaMadda = g.segment.startsWith('\u0623\u0653');
        if (isDaggerOnConsonant || isAlefHamzaMadda) {
          extendedLetters.push(range);
          hasExpansion = true;
        }
      }
    }

    tokens.push({
      wordPosition: wordPos,
      text: raw,
      start,
      end,
      letters,
      ...(hasExpansion ? { extendedLetters } : {}),
    });
  }

  return tokens;
}

/**
 * Resolves the safest accurate highlight target for the current media time.
 * Strictly refuses to highlight an unrelated letter when mapping is ambiguous or missing:
 * Letter Glow -> Word Highlight -> Ayah Highlight -> Off.
 */
export function resolveHighlightTarget(params: {
  requestedLevel: RecitationHighlightLevel;
  ayah: number;
  tokens: AlignedWordToken[];
  activeWord: WordTimingEntry | null;
  activeLetterGroup: ActiveLetterGroup | null;
  maxWordTimingCount?: number;
  maxLetterIndexInWord?: number;
}): ResolvedHighlight {
  const {
    requestedLevel,
    ayah,
    tokens,
    activeWord,
    activeLetterGroup,
    maxWordTimingCount,
    maxLetterIndexInWord,
  } = params;

  if (requestedLevel === 'off') {
    return {
      effectiveLevel: 'off',
      ayah,
      wordPosition: null,
      wordRange: null,
      letterRange: null,
      haloRange: null,
    };
  }

  if (requestedLevel === 'ayah' || tokens.length === 0) {
    return {
      effectiveLevel: 'ayah',
      ayah,
      wordPosition: null,
      wordRange: null,
      letterRange: null,
      haloRange: null,
    };
  }

  // Validate word mapping consistency (don't highlight wrong word if counts diverge)
  const wordCountMatches =
    maxWordTimingCount === undefined ||
    maxWordTimingCount === tokens.length;

  const targetWordPos =
    activeLetterGroup?.wordPosition ?? activeWord?.wordPosition ?? null;

  const wordToken =
    wordCountMatches && targetWordPos !== null
      ? tokens.find((t) => t.wordPosition === targetWordPos) || null
      : null;

  if (!wordToken) {
    return {
      effectiveLevel: 'ayah',
      ayah,
      wordPosition: null,
      wordRange: null,
      letterRange: null,
      haloRange: null,
    };
  }

  const wordRange: Utf16Range = { start: wordToken.start, end: wordToken.end };

  if (requestedLevel === 'word' || !activeLetterGroup) {
    return {
      effectiveLevel: 'word',
      ayah,
      wordPosition: wordToken.wordPosition,
      wordRange,
      letterRange: null,
      haloRange: null,
    };
  }

  // Strictly match provider letter count against base grapheme clusters OR dagger-alef-expanded clusters
  // so no letter is ever shifted onto an unrelated neighbor!
  const indices = activeLetterGroup.letterIndices;
  const maxIdx = Math.max(...indices, maxLetterIndexInWord ?? 0);
  const expectedTotal = maxLetterIndexInWord ?? maxIdx;

  let activeLetters: Utf16Range[] | null = null;
  if (
    wordToken.letters.length > 0 &&
    (maxLetterIndexInWord !== undefined
      ? expectedTotal === wordToken.letters.length
      : maxIdx <= wordToken.letters.length)
  ) {
    activeLetters = wordToken.letters;
  } else if (
    wordToken.extendedLetters &&
    wordToken.extendedLetters.length > 0 &&
    expectedTotal === wordToken.extendedLetters.length &&
    maxIdx <= wordToken.extendedLetters.length
  ) {
    activeLetters = wordToken.extendedLetters;
  }

  if (!activeLetters || maxIdx > activeLetters.length) {
    return {
      effectiveLevel: 'word',
      ayah,
      wordPosition: wordToken.wordPosition,
      wordRange,
      letterRange: null,
      haloRange: null,
    };
  }

  const letterCount = activeLetters.length;

  // If the entire group has ONLY null confidence and covers too much of the word, show word highlight
  const allNullConf = activeLetterGroup.hasNullConfidence && activeLetterGroup.minConfidence === null;
  if (allNullConf && indices.length >= letterCount) {
    return {
      effectiveLevel: 'word',
      ayah,
      wordPosition: wordToken.wordPosition,
      wordRange,
      letterRange: null,
      haloRange: null,
    };
  }

  // Compute exact 0-based active letter span covering the grouped/active letter(s)
  const firstIdx0 = Math.max(0, Math.min(...indices) - 1);
  const lastIdx0 = Math.min(letterCount - 1, Math.max(...indices) - 1);

  const letterRange: Utf16Range = {
    start: activeLetters[firstIdx0].start,
    end: activeLetters[lastIdx0].end,
  };

  // Gentle diffused halo spanning ~2-3 visual letters around the active letter position
  const haloStart0 = Math.max(0, firstIdx0 - 1);
  const haloEnd0 = Math.min(letterCount - 1, lastIdx0 + 1);
  const haloRange: Utf16Range = {
    start: activeLetters[haloStart0].start,
    end: activeLetters[haloEnd0].end,
  };

  return {
    effectiveLevel: 'letter',
    ayah,
    wordPosition: wordToken.wordPosition,
    wordRange,
    letterRange,
    haloRange,
  };
}
