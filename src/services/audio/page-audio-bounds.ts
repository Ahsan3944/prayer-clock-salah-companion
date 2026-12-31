import { PaperSegment } from '../navigation/paper-marker';
import { indexArabicAyahText } from './quran-alignment-service';
import { AyahTimingEntry, WordTimingEntry } from './recitation-timing-service';

export interface PageAudioBounds {
  startSec: number;
  endSec: number;
  durationSec: number;
  source: 'continuous_ayah' | 'continuous_segment';
  firstAyah: number;
  lastAyah: number;
  startWordPos: number | null;
  endWordPos: number | null;
}

/**
 * Finds the exact 1-based [firstWordPos, lastWordPos] covered by a PaperSegment
 * inside its full parent Ayah Arabic string. Uses untouched UTF-16 ranges only.
 */
export function getSegmentWordRange(seg: PaperSegment): { first: number; last: number } | null {
  const fullText = seg.ayah.arabicText || '';
  if (!fullText) return null;
  const tokens = indexArabicAyahText(fullText);
  if (tokens.length === 0) return null;

  if (seg.isFirstOfAyah && seg.isLastOfAyah) {
    return { first: tokens[0].wordPosition, last: tokens[tokens.length - 1].wordPosition };
  }

  let segStart = seg.arabicStartOffset;
  if (segStart === undefined) {
    if (seg.isFirstOfAyah) {
      segStart = 0;
    } else {
      const idx = fullText.indexOf(seg.arabicText);
      segStart = idx >= 0 ? idx : 0;
    }
  }
  const segEnd = segStart + (seg.arabicText?.length || 0);
  if (segEnd <= segStart) return null;

  const hits = tokens.filter((t) => t.end > segStart && t.start < segEnd);
  if (hits.length === 0) return null;
  return { first: hits[0].wordPosition, last: hits[hits.length - 1].wordPosition };
}

/**
 * Derives exact page-local [startSec, endSec] strictly from verified matching
 * MP3Quran v4 timestamps for the currently visible screen-fitted page segments.
 *
 * Returns null whenever required timing metadata is missing or still loading
 * (e.g., split-ayah word timings not fetched yet) — NEVER guesses or fabricates durations.
 */
export function computePageAudioBounds(params: {
  segments: PaperSegment[];
  ayahTimings: AyahTimingEntry[] | null;
  wordTimingsMap: ReadonlyMap<number, WordTimingEntry[]>;
}): PageAudioBounds | null {
  const { segments, ayahTimings, wordTimingsMap } = params;
  if (!segments.length || !ayahTimings?.length) return null;

  const firstSeg = segments[0];
  const lastSeg = segments[segments.length - 1];
  const firstAyah = firstSeg.ayah.aya;
  const lastAyah = lastSeg.ayah.aya;

  let startMs: number | null = null;
  let endMs: number | null = null;
  let startWordPos: number | null = null;
  let endWordPos: number | null = null;
  let usedSegment = false;

  // Resolve exact start boundary
  if (firstSeg.isFirstOfAyah) {
    const entry = ayahTimings.find((a) => a.ayah === firstAyah);
    if (entry && Number.isFinite(entry.startMs)) {
      startMs = entry.startMs;
    }
  } else {
    const range = getSegmentWordRange(firstSeg);
    const words = wordTimingsMap.get(firstAyah);
    if (range && words?.length) {
      const hit = words.find((w) => w.wordPosition === range.first);
      if (hit && Number.isFinite(hit.startMs)) {
        startMs = hit.startMs;
        startWordPos = hit.wordPosition;
        usedSegment = true;
      }
    }
  }

  // Resolve exact end boundary
  if (lastSeg.isLastOfAyah) {
    const entry = ayahTimings.find((a) => a.ayah === lastAyah);
    if (entry && Number.isFinite(entry.endMs)) {
      endMs = entry.endMs;
    }
  } else {
    const range = getSegmentWordRange(lastSeg);
    const words = wordTimingsMap.get(lastAyah);
    if (range && words?.length) {
      const hit = words.find((w) => w.wordPosition === range.last);
      if (hit && Number.isFinite(hit.endMs)) {
        endMs = hit.endMs;
        endWordPos = hit.wordPosition;
        usedSegment = true;
      }
    }
  }

  if (startMs === null || endMs === null || endMs <= startMs) {
    return null;
  }

  const startSec = startMs / 1000;
  const endSec = endMs / 1000;
  return {
    startSec,
    endSec,
    durationSec: Math.max(0, endSec - startSec),
    source: usedSegment ? 'continuous_segment' : 'continuous_ayah',
    firstAyah,
    lastAyah,
    startWordPos,
    endWordPos,
  };
}

/**
 * Clamps global continuous audio currentTime into the current page's [0, durationSec] range.
 */
export function clampLocalPageElapsed(currentTimeSec: number, bounds: PageAudioBounds): number {
  if (!Number.isFinite(currentTimeSec)) return 0;
  return Math.max(0, Math.min(bounds.durationSec, currentTimeSec - bounds.startSec));
}

/**
 * Converts a local page slider value back into the authoritative global media seek time.
 */
export function localElapsedToGlobalSeek(localSec: number, bounds: PageAudioBounds): number {
  const clamped = Math.max(0, Math.min(bounds.durationSec, Number.isFinite(localSec) ? localSec : 0));
  return Math.min(bounds.endSec, bounds.startSec + clamped);
}
