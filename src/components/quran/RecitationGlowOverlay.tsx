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

function measureUtf16RangeRects(
  textEl: HTMLElement,
  rangeSpan: Utf16Range | null,
  containerRect: DOMRect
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
    const rects = Array.from(range.getClientRects());
    return rects
      .filter((r) => r.width > 0.5 && r.height > 0.5)
      .map((r) => ({
        left: r.left - containerRect.left,
        top: r.top - containerRect.top,
        width: r.width,
        height: r.height,
      }));
  } catch {
    return [];
  }
}

const INTENSITY_OPACITY: Record<GlowIntensity, { core: number; halo: number; word: number }> = {
  subtle: { core: 0.34, halo: 0.16, word: 0.11 },
  medium: { core: 0.48, halo: 0.24, word: 0.16 },
  vivid: { core: 0.62, halo: 0.32, word: 0.21 },
};

const COLOR_RGB: Record<HighlightColorPreset, { core: string; halo: string; word: string }> = {
  gold: {
    core: '245, 215, 122', // #F5D77A
    halo: '251, 191, 36',  // #FBBF24
    word: '16, 185, 129',  // emerald tint
  },
  emerald: {
    core: '52, 211, 153',
    halo: '16, 185, 129',
    word: '16, 185, 129',
  },
  amber: {
    core: '251, 191, 36',
    halo: '245, 158, 11',
    word: '245, 158, 11',
  },
};

/**
 * Renders untouched Quranic Arabic text in a single text node (preserving ligatures,
 * harakat, shadda, madd, selection, copying, and screen reader output — zero text duplication!)
 * and draws soft non-interactive radial-gradient glow overlays behind the active position.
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
  const textRef = useRef<HTMLParagraphElement>(null);

  const [wordRects, setWordRects] = useState<OverlayRect[]>([]);
  const [haloRects, setHaloRects] = useState<OverlayRect[]>([]);
  const [letterRects, setLetterRects] = useState<OverlayRect[]>([]);

  const recompute = useCallback(() => {
    const wrap = wrapRef.current;
    const textEl = textRef.current;
    if (!wrap || !textEl || !highlight || highlight.effectiveLevel === 'off' || highlight.effectiveLevel === 'ayah') {
      setWordRects([]);
      setHaloRects([]);
      setLetterRects([]);
      return;
    }

    const containerRect = wrap.getBoundingClientRect();
    setWordRects(measureUtf16RangeRects(textEl, highlight.wordRange, containerRect));

    if (highlight.effectiveLevel === 'letter') {
      setHaloRects(measureUtf16RangeRects(textEl, highlight.haloRange, containerRect));
      setLetterRects(measureUtf16RangeRects(textEl, highlight.letterRange, containerRect));
    } else {
      setHaloRects([]);
      setLetterRects([]);
    }
  }, [highlight]);

  useLayoutEffect(() => {
    recompute();
  }, [recompute, fontSizePx, lineHeight, arabicText]);

  // Recalculate geometry after resize, zoom, or font loading
  useEffect(() => {
    if (!highlight || highlight.effectiveLevel === 'off' || highlight.effectiveLevel === 'ayah') {
      return;
    }
    const wrap = wrapRef.current;
    if (!wrap) return;

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(recompute) : null;
    ro?.observe(wrap);

    const fonts = (document as unknown as { fonts?: FontFaceSet }).fonts;
    const onFontsReady = () => recompute();
    fonts?.ready?.then(onFontsReady).catch(() => {});

    window.addEventListener('resize', recompute, { passive: true });
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', recompute);
    };
  }, [highlight, recompute]);

  const alpha = INTENSITY_OPACITY[glowIntensity] || INTENSITY_OPACITY.subtle;
  const rgb = COLOR_RGB[highlightColor] || COLOR_RGB.gold;

  return (
    <div ref={wrapRef} className="relative">
      {/* Non-interactive soft background glow overlays (zero layout shift, zero duplicate text) */}
      {(wordRects.length > 0 || haloRects.length > 0 || letterRects.length > 0) && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-visible select-none"
        >
          {/* Current word translucent emerald tint */}
          {wordRects.map((r, i) => (
            <span
              key={`w-${i}`}
              className="absolute rounded-lg transition-all duration-150 ease-out"
              style={{
                left: `${r.left - 3}px`,
                top: `${r.top + r.height * 0.1}px`,
                width: `${r.width + 6}px`,
                height: `${r.height * 0.8}px`,
                backgroundColor: `rgba(${rgb.word}, ${alpha.word})`,
              }}
            />
          ))}

          {/* Secondary diffused halo covering ~2–3 visual letters */}
          {haloRects.map((r, i) => (
            <span
              key={`h-${i}`}
              className="absolute rounded-full transition-all duration-150 ease-out"
              style={{
                left: `${r.left - 8}px`,
                top: `${r.top - 2}px`,
                width: `${r.width + 16}px`,
                height: `${r.height + 4}px`,
                background: `radial-gradient(ellipse at center, rgba(${rgb.halo}, ${alpha.halo}) 0%, rgba(${rgb.halo}, 0) 72%)`,
              }}
            />
          ))}

          {/* Active letter warm golden soft glow */}
          {letterRects.map((r, i) => (
            <span
              key={`l-${i}`}
              className="absolute rounded-full transition-all duration-100 ease-out"
              style={{
                left: `${r.left - 6}px`,
                top: `${r.top + r.height * 0.05}px`,
                width: `${Math.max(18, r.width + 12)}px`,
                height: `${r.height * 0.9}px`,
                background: `radial-gradient(ellipse at center, rgba(${rgb.core}, ${alpha.core}) 0%, rgba(${rgb.halo}, ${alpha.core * 0.4}) 48%, rgba(${rgb.core}, 0) 78%)`,
              }}
            />
          ))}
        </div>
      )}

      {/* Untouched original Quranic Arabic source text in a single text node */}
      <p
        ref={textRef}
        dir="rtl"
        className="relative font-quran text-right text-slate-900 dark:text-slate-50 select-text"
        style={{ fontSize: `${fontSizePx}px`, lineHeight }}
      >
        {arabicText}
      </p>
    </div>
  );
};
