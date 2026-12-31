import React, { useImperativeHandle, useRef } from 'react';
import { PageCurlGeometry } from '../../services/navigation/page-curl-geometry';
import { PaperTone } from '../../services/navigation/paper-marker';

export interface PaperCurlOverlayHandle {
  applyGeometry: (geom: PageCurlGeometry, width: number, height: number) => void;
  clear: () => void;
}

interface PaperCurlOverlayProps {
  /** Exact outgoing front page JSX (clipped dynamically to the unpeeled half-plane) */
  frontContent: React.ReactNode;
  /** Solid opaque paper hex matching Light / Dim / Dark tone */
  paperSolidHex: string;
  /** Outer border class matching the sheet frame */
  outerBorderClass: string;
  /** Current paper tone for realistic lighting & shadow calibration */
  tone: PaperTone;
  /** Optional unique ID prefix for SVG linearGradient/filter definitions */
  idPrefix?: string;
}

/**
 * 60fps imperative-ref geometric paper curl overlay.
 * Applies exact perpendicular-bisector polygon clipping, reflected backside flap shading,
 * cylindrical crease highlight, and cast shadow onto the revealed next page underneath —
 * with ZERO React re-renders per animation frame and ZERO distortion of Arabic text.
 */
export const PaperCurlOverlay = React.forwardRef<PaperCurlOverlayHandle, PaperCurlOverlayProps>(
  ({ frontContent, paperSolidHex, outerBorderClass, tone, idPrefix = 'mushaf-curl' }, ref) => {
    const frontLeafRef = useRef<HTMLDivElement>(null);
    const svgRef = useRef<SVGSVGElement>(null);
    const shadowPathRef = useRef<SVGPathElement>(null);
    const frontEdgePathRef = useRef<SVGPathElement>(null);
    const backPathRef = useRef<SVGPathElement>(null);
    const creaseLineRef = useRef<SVGLineElement>(null);

    const shadowGradRef = useRef<SVGLinearGradientElement>(null);
    const frontGradRef = useRef<SVGLinearGradientElement>(null);
    const backGradRef = useRef<SVGLinearGradientElement>(null);

    const shadowGradId = `${idPrefix}-shadow-grad`;
    const frontGradId = `${idPrefix}-front-grad`;
    const backGradId = `${idPrefix}-back-grad`;
    const flapShadowId = `${idPrefix}-flap-drop`;

    const isNight = tone === 'night';
    const isDim = tone === 'sepia';

    // Calibrated opaque backside cylindrical shading (no mirrored Arabic text bleed-through!)
    const backStops = isNight
      ? {
          c0: '#0f1f1e',
          c1: '#23423f',
          c2: '#1a3331',
          c3: '#102120',
          stroke: 'rgba(130, 210, 190, 0.16)',
          shadowAlphaPeak: 0.52,
          frontAlphaPeak: 0.34,
        }
      : isDim
      ? {
          c0: '#c7b088',
          c1: '#f4e8d2',
          c2: '#e4d1ae',
          c3: '#cdb78f',
          stroke: 'rgba(92, 68, 38, 0.18)',
          shadowAlphaPeak: 0.30,
          frontAlphaPeak: 0.18,
        }
      : {
          c0: '#d6c6a5',
          c1: '#fffbf1',
          c2: '#efe2c7',
          c3: '#dccba8',
          stroke: 'rgba(105, 86, 54, 0.16)',
          shadowAlphaPeak: 0.28,
          frontAlphaPeak: 0.16,
        };

    useImperativeHandle(
      ref,
      () => ({
        applyGeometry(geom: PageCurlGeometry, width: number, height: number) {
          const frontEl = frontLeafRef.current;
          if (frontEl) {
            frontEl.style.clipPath = geom.hasFront ? geom.frontClipPath : 'polygon(0px 0px, 0px 0px, 0px 0px)';
            frontEl.style.opacity = geom.hasFront ? '1' : '0';
          }

          const svg = svgRef.current;
          if (svg) {
            svg.setAttribute('viewBox', `0 0 ${width.toFixed(1)} ${height.toFixed(1)}`);
          }

          // Cast shadow on the static revealed next page underneath
          const shadowPath = shadowPathRef.current;
          const shadowGrad = shadowGradRef.current;
          if (shadowPath && shadowGrad) {
            shadowPath.setAttribute('d', geom.shadowSvgPath);
            shadowPath.setAttribute('opacity', (geom.shadowStrength * 1).toFixed(3));
            shadowGrad.setAttribute('x1', geom.shadowGradFrom.x.toFixed(1));
            shadowGrad.setAttribute('y1', geom.shadowGradFrom.y.toFixed(1));
            shadowGrad.setAttribute('x2', geom.shadowGradTo.x.toFixed(1));
            shadowGrad.setAttribute('y2', geom.shadowGradTo.y.toFixed(1));
          }

          // Subtle crease ambient shadow on the remaining outgoing front page right next to the fold
          const frontEdgePath = frontEdgePathRef.current;
          const frontGrad = frontGradRef.current;
          if (frontEdgePath && frontGrad) {
            frontEdgePath.setAttribute('d', geom.hasFront ? geom.frontSvgPath : '');
            frontEdgePath.setAttribute('opacity', (geom.shadowStrength * 1).toFixed(3));
            frontGrad.setAttribute('x1', geom.frontGradFrom.x.toFixed(1));
            frontGrad.setAttribute('y1', geom.frontGradFrom.y.toFixed(1));
            frontGrad.setAttribute('x2', geom.frontGradTo.x.toFixed(1));
            frontGrad.setAttribute('y2', geom.frontGradTo.y.toFixed(1));
          }

          // Exact reflected opaque curled paper backside flap (locked to fold line!)
          const backPath = backPathRef.current;
          const backGrad = backGradRef.current;
          if (backPath && backGrad) {
            backPath.setAttribute('d', geom.hasBack ? geom.backSvgPath : '');
            backGrad.setAttribute('x1', geom.backGradFrom.x.toFixed(1));
            backGrad.setAttribute('y1', geom.backGradFrom.y.toFixed(1));
            backGrad.setAttribute('x2', geom.backGradTo.x.toFixed(1));
            backGrad.setAttribute('y2', geom.backGradTo.y.toFixed(1));
          }

          // Crisp thin crease seam line tying the curled flap seamlessly to the flat sheet
          const creaseLine = creaseLineRef.current;
          if (creaseLine) {
            creaseLine.setAttribute('x1', geom.creaseStart.x.toFixed(1));
            creaseLine.setAttribute('y1', geom.creaseStart.y.toFixed(1));
            creaseLine.setAttribute('x2', geom.creaseEnd.x.toFixed(1));
            creaseLine.setAttribute('y2', geom.creaseEnd.y.toFixed(1));
            creaseLine.setAttribute('opacity', (0.45 * geom.shadowStrength).toFixed(3));
          }
        },
        clear() {
          if (frontLeafRef.current) {
            frontLeafRef.current.style.clipPath = '';
            frontLeafRef.current.style.opacity = '0';
          }
          shadowPathRef.current?.setAttribute('d', '');
          frontEdgePathRef.current?.setAttribute('d', '');
          backPathRef.current?.setAttribute('d', '');
          creaseLineRef.current?.setAttribute('opacity', '0');
        },
      }),
      []
    );

    return (
      <div
        aria-hidden="true"
        data-paper-curl-overlay="true"
        className="pointer-events-none absolute inset-0 z-30 rounded-2xl overflow-hidden"
      >
        {/* Layer 1: Exact remaining unpeeled outgoing page (100% opaque, sharp vector Arabic text) */}
        <div
          ref={frontLeafRef}
          className={`absolute inset-0 rounded-2xl border-2 p-1.5 sm:p-2.5 flex flex-col overflow-hidden ${outerBorderClass}`}
          style={{
            backgroundColor: paperSolidHex,
            willChange: 'clip-path',
          }}
        >
          {frontContent}
        </div>

        {/* Layer 2–4: Synchronized vector cast shadow, front crease shadow, and reflected cylindrical paper backside */}
        <svg
          ref={svgRef}
          className="absolute inset-0 w-full h-full overflow-visible"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient
              ref={shadowGradRef}
              id={shadowGradId}
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor={`rgba(0,0,0,${backStops.shadowAlphaPeak})`} />
              <stop offset="32%" stopColor={`rgba(0,0,0,${(backStops.shadowAlphaPeak * 0.42).toFixed(2)})`} />
              <stop offset="100%" stopColor="rgba(0,0,0,0)" />
            </linearGradient>

            <linearGradient
              ref={frontGradRef}
              id={frontGradId}
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor={`rgba(0,0,0,${backStops.frontAlphaPeak})`} />
              <stop offset="45%" stopColor={`rgba(0,0,0,${(backStops.frontAlphaPeak * 0.25).toFixed(2)})`} />
              <stop offset="100%" stopColor="rgba(0,0,0,0)" />
            </linearGradient>

            <linearGradient
              ref={backGradRef}
              id={backGradId}
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor={backStops.c0} />
              <stop offset="28%" stopColor={backStops.c1} />
              <stop offset="72%" stopColor={backStops.c2} />
              <stop offset="100%" stopColor={backStops.c3} />
            </linearGradient>

            <filter id={flapShadowId} x="-25%" y="-25%" width="150%" height="150%">
              <feDropShadow
                dx="0"
                dy="2"
                stdDeviation="7"
                floodColor="#000000"
                floodOpacity={isNight ? '0.45' : '0.24'}
              />
            </filter>
          </defs>

          {/* Soft cast shadow sweeping directly across the revealed static next page */}
          <path
            ref={shadowPathRef}
            fill={`url(#${shadowGradId})`}
            d=""
          />

          {/* Subtle ambient shadow on the remaining outgoing page right beside the fold */}
          <path
            ref={frontEdgePathRef}
            fill={`url(#${frontGradId})`}
            d=""
          />

          {/* Reflected opaque curled paper backside flap (strictly locked to the crease line!) */}
          <path
            ref={backPathRef}
            fill={`url(#${backGradId})`}
            stroke={backStops.stroke}
            strokeWidth="0.9"
            strokeLinejoin="round"
            filter={`url(#${flapShadowId})`}
            d=""
          />

          {/* Crisp fold-crease paper-thickness seam */}
          <line
            ref={creaseLineRef}
            stroke={isNight ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.55)'}
            strokeWidth="1"
            opacity="0"
          />
        </svg>
      </div>
    );
  }
);

PaperCurlOverlay.displayName = 'PaperCurlOverlay';
