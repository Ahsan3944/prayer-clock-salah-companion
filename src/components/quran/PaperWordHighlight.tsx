import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { PaperSegment, PaperTone, projectRangeToSegment } from '../../services/navigation/paper-marker';
import { ResolvedHighlight, Utf16Range } from '../../services/audio/quran-alignment-service';

interface OverlayRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface PaperWordHighlightProps {
  seg: PaperSegment;
  tone: PaperTone;
  highlight: ResolvedHighlight | null;
  mode: 'inline' | 'block';
  fontSizePx: number;
  lineHeight: number;
  className?: string;
}

/**
 * Merges adjacent or overlapping Range rects on the same visual text line
 * so Arabic ligatures/harakat never produce double-bright vertical seams.
 */
function mergeLineRects(rects: OverlayRect[]): OverlayRect[] {
  if (rects.length <= 1) return rects;
  const sorted = [...rects].sort((a, b) => a.top - b.top || a.left - b.left);
  const merged: OverlayRect[] = [];

  for (const r of sorted) {
    const prev = merged[merged.length - 1];
    if (
      prev &&
      Math.abs(prev.top - r.top) < Math.max(6, Math.min(prev.height, r.height) * 0.45) &&
      r.left <= prev.left + prev.width + 4
    ) {
      const right = Math.max(prev.left + prev.width, r.left + r.width);
      const bottom = Math.max(prev.top + prev.height, r.top + r.height);
      prev.left = Math.min(prev.left, r.left);
      prev.top = Math.min(prev.top, r.top);
      prev.width = right - prev.left;
      prev.height = bottom - prev.top;
    } else {
      merged.push({ ...r });
    }
  }
  return merged;
}

/**
 * Measures UTF-16 range client rects relative to the ACTUAL CSS containing-block origin
 * (`anchorEl`, positioned at `left: 0; top: 0; width: 0; height: 0;`).
 *
 * CRITICAL FIX for both phone & PC:
 * On multi-line `display: inline` Arabic spans inside `dir="rtl" text-justify`,
 * `wrap.getBoundingClientRect()` returns the UNION box of all wrapped lines, whereas
 * CSS `position: absolute` resolves against the FIRST inline fragment — shifting the
 * highlight horizontally off the recited word! Anchoring to `anchorEl`'s own exact
 * client origin makes coordinates pixel-accurate on single-line AND multi-line text.
 */
function measureLocalRects(
  textEl: HTMLElement,
  localRange: Utf16Range | null,
  anchorRect: DOMRect
): OverlayRect[] {
  if (!localRange || localRange.end <= localRange.start) return [];
  const textNode = textEl.firstChild;
  if (!textNode || textNode.nodeType !== Node.TEXT_NODE) return [];
  const len = textNode.textContent?.length || 0;
  const start = Math.max(0, Math.min(localRange.start, len));
  const end = Math.max(start, Math.min(localRange.end, len));
  if (end <= start) return [];

  try {
    const range = document.createRange();
    range.setStart(textNode, start);
    range.setEnd(textNode, end);
    const raw = Array.from(range.getClientRects())
      .filter((r) => r.width > 0.5 && r.height > 0.5)
      .map((r) => ({
        left: r.left - anchorRect.left,
        top: r.top - anchorRect.top,
        width: r.width,
        height: r.height,
      }));
    return mergeLineRects(raw);
  } catch {
    return [];
  }
}

const TONE_HIGHLIGHT_COLORS: Record<
  PaperTone,
  {
    wordEdge: string;
    wordPeak: string;
    barColor: string;
    letterPeak: string;
    letterMid: string;
    haloPeak: string;
  }
> = {
  paper: {
    wordEdge: 'rgba(217, 165, 42, 0.10)',
    wordPeak: 'rgba(217, 165, 42, 0.24)',
    barColor: 'rgba(176, 120, 14, 0.72)',
    letterPeak: 'rgba(232, 168, 22, 0.42)',
    letterMid: 'rgba(232, 178, 52, 0.20)',
    haloPeak: 'rgba(245, 194, 66, 0.20)',
  },
  sepia: {
    wordEdge: 'rgba(202, 142, 24, 0.12)',
    wordPeak: 'rgba(202, 142, 24, 0.28)',
    barColor: 'rgba(154, 102, 10, 0.78)',
    letterPeak: 'rgba(214, 148, 12, 0.44)',
    letterMid: 'rgba(214, 160, 36, 0.22)',
    haloPeak: 'rgba(234, 179, 8, 0.22)',
  },
  night: {
    wordEdge: 'rgba(248, 222, 144, 0.10)',
    wordPeak: 'rgba(248, 222, 144, 0.25)',
    barColor: 'rgba(242, 208, 118, 0.70)',
    letterPeak: 'rgba(252, 232, 168, 0.44)',
    letterMid: 'rgba(248, 220, 140, 0.20)',
    haloPeak: 'rgba(248, 220, 140, 0.18)',
  },
};

/**
 * Renders untouched Quranic Arabic text in a single text node (preserving ligatures,
 * harakat, copy/selection, and screen reader clarity) with a soft warm ivory-gold
 * Noor highlight that feathers out smoothly on BOTH left and right edges as the
 * recitation glides across each exact word or letter.
 */
export const PaperWordHighlight: React.FC<PaperWordHighlightProps> = ({
  seg,
  tone,
  highlight,
  mode,
  fontSizePx,
  lineHeight,
  className = '',
}) => {
  const wrapRef = useRef<HTMLSpanElement | null>(null);
  const anchorRef = useRef<HTMLSpanElement | null>(null);
  const textRef = useRef<HTMLSpanElement | null>(null);
  const prevTopRef = useRef<number | null>(null);

  const [wordRects, setWordRects] = useState<OverlayRect[]>([]);
  const [haloRects, setHaloRects] = useState<OverlayRect[]>([]);
  const [letterRects, setLetterRects] = useState<OverlayRect[]>([]);
  const [sameLineGlide, setSameLineGlide] = useState<boolean>(true);

  const isTargetAyah =
    Boolean(highlight) &&
    highlight!.ayah === seg.ayah.aya &&
    (highlight!.effectiveLevel === 'word' || highlight!.effectiveLevel === 'letter');

  const recompute = useCallback(() => {
    const anchorEl = anchorRef.current;
    const textEl = textRef.current;
    if (!anchorEl || !textEl || !isTargetAyah || !highlight) {
      prevTopRef.current = null;
      setWordRects([]);
      setHaloRects([]);
      setLetterRects([]);
      return;
    }

    const anchorRect = anchorEl.getBoundingClientRect();
    const localWord = projectRangeToSegment(seg, highlight.wordRange);
    const nextWords = measureLocalRects(textEl, localWord, anchorRect);

    // Track whether we moved horizontally along the same line or wrapped to a new line:
    // Glide smoothly on the same line, snap cleanly (no diagonal streak!) across wrapped lines.
    if (nextWords.length === 1) {
      const nextTop = nextWords[0].top;
      const lineTol = Math.max(8, nextWords[0].height * 0.55);
      const isSameLine =
        prevTopRef.current === null || Math.abs(prevTopRef.current - nextTop) <= lineTol;
      setSameLineGlide(isSameLine);
      prevTopRef.current = nextTop;
    } else {
      prevTopRef.current = nextWords[0]?.top ?? null;
      setSameLineGlide(false);
    }

    setWordRects(nextWords);

    if (highlight.effectiveLevel === 'letter') {
      const localHalo = projectRangeToSegment(seg, highlight.haloRange);
      const localLetter = projectRangeToSegment(seg, highlight.letterRange);
      setHaloRects(measureLocalRects(textEl, localHalo, anchorRect));
      setLetterRects(measureLocalRects(textEl, localLetter, anchorRect));
    } else {
      setHaloRects([]);
      setLetterRects([]);
    }
  }, [highlight, isTargetAyah, seg]);

  useLayoutEffect(() => {
    recompute();
  }, [recompute, fontSizePx, lineHeight, seg.arabicText]);

  useEffect(() => {
    if (!isTargetAyah) return;
    const wrap = wrapRef.current;
    const parent = wrap?.parentElement;
    if (!wrap) return;

    // Re-measure after page reveal animation settles & after custom Arabic fonts finish loading
    const rafId = window.requestAnimationFrame(recompute);
    const settleTimer = window.setTimeout(recompute, 260);
    const fonts = (document as unknown as { fonts?: FontFaceSet }).fonts;
    let alive = true;
    fonts?.ready?.then(() => {
      if (alive) recompute();
    }).catch(() => {});

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(recompute) : null;
    ro?.observe(wrap);
    if (parent) ro?.observe(parent);

    window.addEventListener('resize', recompute, { passive: true });
    window.visualViewport?.addEventListener('resize', recompute, { passive: true });
    return () => {
      alive = false;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(settleTimer);
      ro?.disconnect();
      window.removeEventListener('resize', recompute);
      window.visualViewport?.removeEventListener('resize', recompute);
    };
  }, [isTargetAyah, recompute]);

  const colors = TONE_HIGHLIGHT_COLORS[tone] || TONE_HIGHLIGHT_COLORS.paper;
  const hasAnyRect = wordRects.length > 0 || haloRects.length > 0 || letterRects.length > 0;
  const motionClass = sameLineGlide
    ? 'transition-[left,top,width,height,opacity] duration-150 ease-out motion-reduce:transition-none'
    : 'transition-opacity duration-150 ease-out motion-reduce:transition-none';

  return (
    <span
      ref={wrapRef}
      className={`relative ${mode === 'block' ? 'inline-block' : 'inline'} ${className}`}
    >
      {/* Physical (0,0) origin anchor matching CSS containing block across wrapped RTL lines */}
      <span
        ref={anchorRef}
        aria-hidden="true"
        className="pointer-events-none select-none"
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: 0,
          height: 0,
          overflow: 'visible',
          zIndex: 0,
        }}
      >
        {hasAnyRect && (
          <>
            {/* Dual-side feathered warm ivory-gold Noor wash over the exact recited word */}
            {wordRects.map((r, i) => {
              const bleedX = Math.max(10, Math.min(18, r.width * 0.28));
              return (
                <React.Fragment key={`w-${i}`}>
                  <span
                    className={`absolute rounded-full ${motionClass}`}
                    style={{
                      left: `${r.left - bleedX}px`,
                      top: `${r.top + r.height * 0.08}px`,
                      width: `${r.width + bleedX * 2}px`,
                      height: `${r.height * 0.84}px`,
                      background: `linear-gradient(90deg, transparent 0%, ${colors.wordEdge} 15%, ${colors.wordPeak} 32%, ${colors.wordPeak} 68%, ${colors.wordEdge} 85%, transparent 100%)`,
                    }}
                  />
                  {/* Delicate feathered underline fading cleanly on both left & right sides */}
                  <span
                    className={`absolute rounded-full ${motionClass}`}
                    style={{
                      left: `${r.left - bleedX * 0.45}px`,
                      top: `${r.top + r.height * 0.88}px`,
                      width: `${Math.max(12, r.width + bleedX * 0.9)}px`,
                      height: '2px',
                      background: `linear-gradient(90deg, transparent 0%, ${colors.barColor} 24%, ${colors.barColor} 76%, transparent 100%)`,
                    }}
                  />
                </React.Fragment>
              );
            })}

            {/* Diffused warm outer halo spanning neighboring letters (fades smoothly outward on both sides) */}
            {haloRects.map((r, i) => (
              <span
                key={`h-${i}`}
                className={`absolute rounded-full ${motionClass}`}
                style={{
                  left: `${r.left - 12}px`,
                  top: `${r.top}px`,
                  width: `${r.width + 24}px`,
                  height: `${r.height}px`,
                  background: `radial-gradient(ellipse at center, ${colors.haloPeak} 0%, transparent 74%)`,
                }}
              />
            ))}

            {/* Soft moving spotlight focused on the exact recited Arabic letter */}
            {letterRects.map((r, i) => (
              <span
                key={`l-${i}`}
                className={`absolute rounded-full ${motionClass}`}
                style={{
                  left: `${r.left - 9}px`,
                  top: `${r.top + r.height * 0.06}px`,
                  width: `${Math.max(20, r.width + 18)}px`,
                  height: `${r.height * 0.88}px`,
                  background: `radial-gradient(ellipse at center, ${colors.letterPeak} 0%, ${colors.letterMid} 44%, transparent 78%)`,
                }}
              />
            ))}
          </>
        )}
      </span>

      {/* Untouched original Quranic Arabic text kept razor-sharp above the glow */}
      <span ref={textRef} className="relative z-[1]">
        {seg.arabicText}
      </span>
    </span>
  );
};
