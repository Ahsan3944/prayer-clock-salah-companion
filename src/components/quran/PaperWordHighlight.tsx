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

function measureLocalRects(
  textEl: HTMLElement,
  localRange: Utf16Range | null,
  containerRect: DOMRect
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

const TONE_HIGHLIGHT_COLORS: Record<
  PaperTone,
  { wordBg: string; barBg: string; letterGlow: string; haloGlow: string }
> = {
  paper: {
    wordBg: 'rgba(12, 107, 83, 0.16)',
    barBg: 'rgba(12, 107, 83, 0.85)',
    letterGlow: 'rgba(217, 155, 22, 0.42)',
    haloGlow: 'rgba(245, 190, 56, 0.22)',
  },
  sepia: {
    wordBg: 'rgba(14, 96, 75, 0.18)',
    barBg: 'rgba(14, 96, 75, 0.9)',
    letterGlow: 'rgba(202, 138, 4, 0.44)',
    haloGlow: 'rgba(234, 179, 8, 0.22)',
  },
  night: {
    wordBg: 'rgba(52, 211, 153, 0.20)',
    barBg: 'rgba(110, 231, 183, 0.95)',
    letterGlow: 'rgba(245, 215, 122, 0.48)',
    haloGlow: 'rgba(251, 191, 36, 0.22)',
  },
};

/**
 * Renders untouched Quranic Arabic text in a single text node (preserving ligatures,
 * harakat, copy/selection, and screen reader clarity) with a smooth, zero-shift
 * moving word sign driven strictly by real verified MP3Quran timestamps.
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
  const textRef = useRef<HTMLSpanElement | null>(null);

  const [wordRects, setWordRects] = useState<OverlayRect[]>([]);
  const [haloRects, setHaloRects] = useState<OverlayRect[]>([]);
  const [letterRects, setLetterRects] = useState<OverlayRect[]>([]);

  const isTargetAyah =
    Boolean(highlight) &&
    highlight!.ayah === seg.ayah.aya &&
    (highlight!.effectiveLevel === 'word' || highlight!.effectiveLevel === 'letter');

  const recompute = useCallback(() => {
    const wrap = wrapRef.current;
    const textEl = textRef.current;
    if (!wrap || !textEl || !isTargetAyah || !highlight) {
      setWordRects([]);
      setHaloRects([]);
      setLetterRects([]);
      return;
    }

    const containerRect = wrap.getBoundingClientRect();
    const localWord = projectRangeToSegment(seg, highlight.wordRange);
    setWordRects(measureLocalRects(textEl, localWord, containerRect));

    if (highlight.effectiveLevel === 'letter') {
      const localHalo = projectRangeToSegment(seg, highlight.haloRange);
      const localLetter = projectRangeToSegment(seg, highlight.letterRange);
      setHaloRects(measureLocalRects(textEl, localHalo, containerRect));
      setLetterRects(measureLocalRects(textEl, localLetter, containerRect));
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
    if (!wrap) return;
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(recompute) : null;
    ro?.observe(wrap);
    window.addEventListener('resize', recompute, { passive: true });
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', recompute);
    };
  }, [isTargetAyah, recompute]);

  const colors = TONE_HIGHLIGHT_COLORS[tone] || TONE_HIGHLIGHT_COLORS.paper;
  const hasAnyRect = wordRects.length > 0 || haloRects.length > 0 || letterRects.length > 0;

  return (
    <span
      ref={wrapRef}
      className={`relative ${mode === 'block' ? 'inline-block' : 'inline'} ${className}`}
    >
      {hasAnyRect && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-visible select-none"
        >
          {/* Soft moving word pill + crisp subtle reading underline */}
          {wordRects.map((r, i) => (
            <React.Fragment key={`w-${i}`}>
              <span
                className="absolute rounded-md transition-all duration-150 ease-out"
                style={{
                  left: `${r.left - 3}px`,
                  top: `${r.top + r.height * 0.08}px`,
                  width: `${r.width + 6}px`,
                  height: `${r.height * 0.84}px`,
                  backgroundColor: colors.wordBg,
                }}
              />
              <span
                className="absolute rounded-full transition-all duration-150 ease-out"
                style={{
                  left: `${r.left - 1}px`,
                  top: `${r.top + r.height * 0.88}px`,
                  width: `${Math.max(8, r.width + 2)}px`,
                  height: '2.5px',
                  backgroundColor: colors.barBg,
                }}
              />
            </React.Fragment>
          ))}

          {/* Diffused warm halo when verified letter timing is available */}
          {haloRects.map((r, i) => (
            <span
              key={`h-${i}`}
              className="absolute rounded-full transition-all duration-150 ease-out"
              style={{
                left: `${r.left - 7}px`,
                top: `${r.top}px`,
                width: `${r.width + 14}px`,
                height: `${r.height}px`,
                background: `radial-gradient(ellipse at center, ${colors.haloGlow} 0%, transparent 72%)`,
              }}
            />
          ))}

          {/* Precise subtle moving glow spot at active letter */}
          {letterRects.map((r, i) => (
            <span
              key={`l-${i}`}
              className="absolute rounded-full transition-all duration-100 ease-out"
              style={{
                left: `${r.left - 5}px`,
                top: `${r.top + r.height * 0.08}px`,
                width: `${Math.max(16, r.width + 10)}px`,
                height: `${r.height * 0.84}px`,
                background: `radial-gradient(ellipse at center, ${colors.letterGlow} 0%, transparent 76%)`,
              }}
            />
          ))}
        </span>
      )}

      {/* Untouched original Quranic Arabic text in a single node */}
      <span ref={textRef} className="relative">
        {seg.arabicText}
      </span>
    </span>
  );
};
