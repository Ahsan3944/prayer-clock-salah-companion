import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { GlowIntensity, HighlightColorPreset } from '../../types';
import { ResolvedHighlight, Utf16Range } from '../../services/audio/quran-alignment-service';

interface OverlayRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface RecitationGlowOverlayProps {
  arabicText: string;
  fontSizePx: number;
  lineHeight: number;
  highlight: ResolvedHighlight | null;
  glowIntensity: GlowIntensity;
  highlightColor: HighlightColorPreset;
}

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

function measureUtf16RangeRects(
  textEl: HTMLElement,
  rangeSpan: Utf16Range | null,
  anchorRect: DOMRect
): OverlayRect[] {
  if (!rangeSpan || rangeSpan.end <= rangeSpan.start) return [];
  const textNode = textEl.firstChild;
  if (!textNode || textNode.nodeType !== Node.TEXT_NODE) return [];
  const len = textNode.textContent?.length || 0;
  const start = Math.max(0, Math.min(rangeSpan.start, len));
  const end = Math.max(start, Math.min(rangeSpan.end, len));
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

const INTENSITY_OPACITY: Record<GlowIntensity, { core: number; halo: number; word: number; bar: number }> = {
  subtle: { core: 0.38, halo: 0.18, word: 0.16, bar: 0.58 },
  medium: { core: 0.50, halo: 0.25, word: 0.22, bar: 0.72 },
  vivid: { core: 0.62, halo: 0.32, word: 0.28, bar: 0.84 },
};

const COLOR_RGB: Record<HighlightColorPreset, { core: string; halo: string; word: string; bar: string }> = {
  gold: {
    core: '238, 188, 68',
    halo: '245, 196, 82',
    word: '217, 165, 42',
    bar: '188, 134, 24',
  },
  emerald: {
    core: '52, 211, 153',
    halo: '16, 185, 129',
    word: '16, 185, 129',
    bar: '5, 150, 105',
  },
  amber: {
    core: '251, 191, 36',
    halo: '245, 158, 11',
    word: '245, 158, 11',
    bar: '217, 119, 6',
  },
};

/**
 * Renders untouched Quranic Arabic text in a single text node (preserving ligatures,
 * harakat, shadda, madd, selection, copying, and screen reader output — zero text duplication!)
 * and draws a soft dual-side feathered glow gliding behind the exact active word or letter.
 */
export const RecitationGlowOverlay: React.FC<RecitationGlowOverlayProps> = ({
  arabicText,
  fontSizePx,
  lineHeight,
  highlight,
  glowIntensity,
  highlightColor,
}) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);
  const prevTopRef = useRef<number | null>(null);

  const [wordRects, setWordRects] = useState<OverlayRect[]>([]);
  const [haloRects, setHaloRects] = useState<OverlayRect[]>([]);
  const [letterRects, setLetterRects] = useState<OverlayRect[]>([]);
  const [sameLineGlide, setSameLineGlide] = useState<boolean>(true);

  const recompute = useCallback(() => {
    const anchorEl = anchorRef.current;
    const textEl = textRef.current;
    if (!anchorEl || !textEl || !highlight || highlight.effectiveLevel === 'off' || highlight.effectiveLevel === 'ayah') {
      prevTopRef.current = null;
      setWordRects([]);
      setHaloRects([]);
      setLetterRects([]);
      return;
    }

    const anchorRect = anchorEl.getBoundingClientRect();
    const nextWords = measureUtf16RangeRects(textEl, highlight.wordRange, anchorRect);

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
      setHaloRects(measureUtf16RangeRects(textEl, highlight.haloRange, anchorRect));
      setLetterRects(measureUtf16RangeRects(textEl, highlight.letterRange, anchorRect));
    } else {
      setHaloRects([]);
      setLetterRects([]);
    }
  }, [highlight]);

  useLayoutEffect(() => {
    recompute();
  }, [recompute, fontSizePx, lineHeight, arabicText]);

  useEffect(() => {
    if (!highlight || highlight.effectiveLevel === 'off' || highlight.effectiveLevel === 'ayah') {
      return;
    }
    const wrap = wrapRef.current;
    if (!wrap) return;

    const rafId = window.requestAnimationFrame(recompute);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(recompute) : null;
    ro?.observe(wrap);

    const fonts = (document as unknown as { fonts?: FontFaceSet }).fonts;
    let alive = true;
    fonts?.ready?.then(() => {
      if (alive) recompute();
    }).catch(() => {});

    window.addEventListener('resize', recompute, { passive: true });
    window.visualViewport?.addEventListener('resize', recompute, { passive: true });
    return () => {
      alive = false;
      window.cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener('resize', recompute);
      window.visualViewport?.removeEventListener('resize', recompute);
    };
  }, [highlight, recompute]);

  const alpha = INTENSITY_OPACITY[glowIntensity] || INTENSITY_OPACITY.subtle;
  const rgb = COLOR_RGB[highlightColor] || COLOR_RGB.gold;
  const hasAnyRect = wordRects.length > 0 || haloRects.length > 0 || letterRects.length > 0;
  const motionClass = sameLineGlide
    ? 'transition-[left,top,width,height,opacity] duration-150 ease-out motion-reduce:transition-none'
    : 'transition-opacity duration-150 ease-out motion-reduce:transition-none';

  return (
    <div ref={wrapRef} className="relative">
      <div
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
            {/* Soft dual-side feathered word wash fading cleanly to transparent on both sides */}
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
                      background: `linear-gradient(90deg, transparent 0%, rgba(${rgb.word}, ${alpha.word * 0.4}) 15%, rgba(${rgb.word}, ${alpha.word}) 32%, rgba(${rgb.word}, ${alpha.word}) 68%, rgba(${rgb.word}, ${alpha.word * 0.4}) 85%, transparent 100%)`,
                    }}
                  />
                  <span
                    className={`absolute rounded-full ${motionClass}`}
                    style={{
                      left: `${r.left - bleedX * 0.45}px`,
                      top: `${r.top + r.height * 0.88}px`,
                      width: `${Math.max(12, r.width + bleedX * 0.9)}px`,
                      height: '2px',
                      background: `linear-gradient(90deg, transparent 0%, rgba(${rgb.bar}, ${alpha.bar}) 24%, rgba(${rgb.bar}, ${alpha.bar}) 76%, transparent 100%)`,
                    }}
                  />
                </React.Fragment>
              );
            })}

            {/* Diffused warm halo covering ~2–3 visual letters */}
            {haloRects.map((r, i) => (
              <span
                key={`h-${i}`}
                className={`absolute rounded-full ${motionClass}`}
                style={{
                  left: `${r.left - 12}px`,
                  top: `${r.top}px`,
                  width: `${r.width + 24}px`,
                  height: `${r.height}px`,
                  background: `radial-gradient(ellipse at center, rgba(${rgb.halo}, ${alpha.halo}) 0%, transparent 74%)`,
                }}
              />
            ))}

            {/* Soft moving spotlight on the exact active letter */}
            {letterRects.map((r, i) => (
              <span
                key={`l-${i}`}
                className={`absolute rounded-full ${motionClass}`}
                style={{
                  left: `${r.left - 9}px`,
                  top: `${r.top + r.height * 0.06}px`,
                  width: `${Math.max(20, r.width + 18)}px`,
                  height: `${r.height * 0.88}px`,
                  background: `radial-gradient(ellipse at center, rgba(${rgb.core}, ${alpha.core}) 0%, rgba(${rgb.halo}, ${alpha.core * 0.44}) 44%, transparent 78%)`,
                }}
              />
            ))}
          </>
        )}
      </div>

      {/* Untouched original Quranic Arabic source text in a single text node */}
      <p
        ref={textRef}
        dir="rtl"
        className="relative z-[1] font-quran text-right text-slate-900 dark:text-slate-50 select-text"
        style={{ fontSize: `${fontSizePx}px`, lineHeight }}
      >
        {arabicText}
      </p>
    </div>
  );
};
