export interface Point2D {
  x: number;
  y: number;
}

export type CurlDirection = 'next' | 'prev';

export interface PageCurlGeometry {
  /** Normalized progress t in (0, 1] */
  progress: number;
  /** Direction of turn: RTL forward ('next') pulls bottom-left -> right; 'prev' pulls bottom-right -> left */
  direction: CurlDirection;
  /** Fold line midpoint M in pixel space */
  mid: Point2D;
  /** Unit vector perpendicular to the fold line pointing toward the flat/spine side */
  normal: Point2D;
  /** Fold line normal angle in CSS linear-gradient degrees (pointing from crease into flat side) */
  flatGradientDeg: number;
  /** Fold line normal angle in CSS linear-gradient degrees (pointing from crease into curled back side) */
  backGradientDeg: number;
  /** Tip point P where the pulled corner physically lands */
  tip: Point2D;
  /** CSS clip-path polygon for the remaining flat outgoing front page */
  frontClipPath: string;
  /** CSS clip-path polygon for the already-revealed next page area (cast shadow mask) */
  shadowClipPath: string;
  /** CSS clip-path polygon for the reflected opaque curled backside flap */
  backClipPath: string;
  /** Exact fold line endpoints clamped inside the sheet rect (for subtle crease edge highlight) */
  creaseStart: Point2D;
  creaseEnd: Point2D;
  /** Distance from crease midpoint to corner tip in px (used for dynamic shadow width) */
  curlSpanPx: number;
  /** Shadow intensity (0..1) peaking mid-turn and softening flat at start/end */
  shadowStrength: number;
  /** Whether the outgoing page is still visibly covering part of the sheet */
  hasFront: boolean;
  /** Whether the reflected curled flap is visible */
  hasBack: boolean;
  /** Exact SVG path string for the reflected backside flap (optional crisp vector layer) */
  backSvgPath: string;
  /** Gradient line coordinates in pixel space for SVG shading of the backside */
  backGradFrom: Point2D;
  backGradTo: Point2D;
  /** Gradient line coordinates in pixel space for SVG cast shadow on the revealed next page */
  shadowGradFrom: Point2D;
  shadowGradTo: Point2D;
  /** Gradient line coordinates in pixel space for subtle curl shading on the front outgoing edge */
  frontGradFrom: Point2D;
  frontGradTo: Point2D;
  /** Exact SVG path string for the revealed region (next page cast shadow mask) */
  shadowSvgPath: string;
  /** Exact SVG path string for the remaining outgoing front page edge highlight */
  frontSvgPath: string;
}

const EPS = 1e-4;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function dot(a: Point2D, b: Point2D): number {
  return a.x * b.x + a.y * b.y;
}

function dist(a: Point2D, b: Point2D): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

/**
 * Sutherland–Hodgman half-plane clip of a convex polygon.
 * Keeps points Q satisfying (Q - origin) · normal >= 0 when keepPositive is true,
 * or <= 0 when keepPositive is false.
 */
export function clipPolygonByLine(
  poly: Point2D[],
  origin: Point2D,
  normal: Point2D,
  keepPositive: boolean
): Point2D[] {
  if (poly.length === 0) return [];
  const sign = keepPositive ? 1 : -1;
  const out: Point2D[] = [];

  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const da = sign * ((a.x - origin.x) * normal.x + (a.y - origin.y) * normal.y);
    const db = sign * ((b.x - origin.x) * normal.x + (b.y - origin.y) * normal.y);
    const aIn = da >= -EPS;
    const bIn = db >= -EPS;

    if (aIn && bIn) {
      out.push(b);
    } else if (aIn && !bIn) {
      const denom = da - db;
      if (Math.abs(denom) > EPS) {
        const t = da / denom;
        out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
      }
    } else if (!aIn && bIn) {
      const denom = da - db;
      if (Math.abs(denom) > EPS) {
        const t = da / denom;
        out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
      }
      out.push(b);
    }
  }
  return out;
}

/**
 * Reflects a point Q across the line passing through `origin` with unit normal `unitNormal`.
 * Guarantees points on the fold line stay 100% locked (zero gap / zero detachment!).
 */
export function reflectPointAcrossLine(
  q: Point2D,
  origin: Point2D,
  unitNormal: Point2D
): Point2D {
  const signedDist = (q.x - origin.x) * unitNormal.x + (q.y - origin.y) * unitNormal.y;
  return {
    x: q.x - 2 * signedDist * unitNormal.x,
    y: q.y - 2 * signedDist * unitNormal.y,
  };
}

/**
 * Computes the exact two intersection points of the fold line with the sheet boundary [0..W, 0..H].
 */
function computeCreaseSegment(
  w: number,
  h: number,
  origin: Point2D,
  unitNormal: Point2D
): [Point2D, Point2D] {
  // Direction parallel to crease line
  const dir: Point2D = { x: -unitNormal.y, y: unitNormal.x };
  const hits: Point2D[] = [];

  const pushUnique = (pt: Point2D) => {
    if (pt.x < -1 || pt.x > w + 1 || pt.y < -1 || pt.y > h + 1) return;
    const clamped = { x: clamp(pt.x, 0, w), y: clamp(pt.y, 0, h) };
    if (!hits.some((existing) => dist(existing, clamped) < 0.75)) {
      hits.push(clamped);
    }
  };

  if (Math.abs(dir.x) > EPS) {
    const tLeft = (0 - origin.x) / dir.x;
    pushUnique({ x: 0, y: origin.y + tLeft * dir.y });
    const tRight = (w - origin.x) / dir.x;
    pushUnique({ x: w, y: origin.y + tRight * dir.y });
  }
  if (Math.abs(dir.y) > EPS) {
    const tTop = (0 - origin.y) / dir.y;
    pushUnique({ x: origin.x + tTop * dir.x, y: 0 });
    const tBot = (h - origin.y) / dir.y;
    pushUnique({ x: origin.x + tBot * dir.x, y: h });
  }

  if (hits.length >= 2) return [hits[0], hits[1]];
  if (hits.length === 1) return [hits[0], hits[0]];
  return [origin, origin];
}

function toCssPolygon(poly: Point2D[]): string {
  if (poly.length < 3) return 'polygon(0px 0px, 0px 0px, 0px 0px)';
  return `polygon(${poly.map((p) => `${p.x.toFixed(2)}px ${p.y.toFixed(2)}px`).join(', ')})`;
}

function toSvgPath(poly: Point2D[]): string {
  if (poly.length < 3) return '';
  return (
    poly
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`)
      .join(' ') + ' Z'
  );
}

/**
 * Converts a 2D direction vector (screen space, +y down) into a CSS linear-gradient angle in degrees.
 */
function vectorToCssAngleDeg(dx: number, dy: number): number {
  const rad = Math.atan2(dx, -dy);
  return (rad * 180) / Math.PI;
}

/**
 * Natural book-page corner arc trajectory for progress t in [0, 1].
 * For RTL forward ('next'): bottom-left corner (0, H) lifts softly upward and sweeps cleanly
 * past the spine to (~2.02W, H), producing a diagonal crease that straightens near the spine.
 * For RTL backward ('prev'): exact horizontal mirror.
 */
export function getCurlTipForProgress(
  w: number,
  h: number,
  progress: number,
  direction: CurlDirection
): Point2D {
  const t = clamp(progress, 0, 1);
  // Subtle natural arc: lifts highest around mid-turn and settles level at start & end
  const sweepX = t * w * 2.04;
  // Smooth arch lifting up to ~17% of sheet height (classic gentle book thumb peel)
  const liftY = Math.sin(Math.PI * Math.pow(t, 0.78)) * h * 0.17;
  const xForward = sweepX;
  const y = h - liftY;
  return direction === 'next' ? { x: xForward, y } : { x: w - xForward, y };
}

/**
 * Computes exact physical page-curl geometry from any corner tip point P (works for BOTH
 * live interactive finger drags AND smooth button/tap/keyboard/auto-turn animations!).
 */
export function computePageCurlFromTip(params: {
  width: number;
  height: number;
  tip: Point2D;
  direction: CurlDirection;
}): PageCurlGeometry | null {
  const { width: w, height: h, direction } = params;
  if (w < 20 || h < 20) return null;

  const corner: Point2D = direction === 'next' ? { x: 0, y: h } : { x: w, y: h };
  // Ensure tip always moves strictly into the page away from the corner origin
  const rawDx = params.tip.x - corner.x;
  const dx = direction === 'next' ? Math.max(0.5, rawDx) : Math.min(-0.5, rawDx);
  const clampedTipY = clamp(params.tip.y, h * 0.45, h - 0.5);
  const tip: Point2D = {
    x: corner.x + dx,
    y: clampedTipY,
  };

  // Perpendicular bisector between corner C and peeled tip P
  const u: Point2D = { x: tip.x - corner.x, y: tip.y - corner.y };
  const uLen = Math.hypot(u.x, u.y);
  if (uLen < 1) return null;

  const unitNormal: Point2D = { x: u.x / uLen, y: u.y / uLen };
  const mid: Point2D = {
    x: (corner.x + tip.x) * 0.5,
    y: (corner.y + tip.y) * 0.5,
  };

  const rect: Point2D[] = [
    { x: 0, y: 0 },
    { x: w, y: 0 },
    { x: w, y: h },
    { x: 0, y: h },
  ];

  // Unpeeled remaining outgoing page (spine side: positive dot product)
  const frontPoly = clipPolygonByLine(rect, mid, unitNormal, true);
  // Peeled portion removed from outgoing page (reveals static next page underneath!)
  const peeledPoly = clipPolygonByLine(rect, mid, unitNormal, false);
  // Reflected folded paper flap: ALWAYS 100% locked to the exact crease line!
  const backPoly = peeledPoly.map((q) => reflectPointAcrossLine(q, mid, unitNormal));

  const [creaseStart, creaseEnd] = computeCreaseSegment(w, h, mid, unitNormal);
  const progress = clamp(Math.abs(dx) / (w * 2.04), 0, 1);

  // Measure maximum perpendicular distance of peeled region from the crease (for dynamic curl lighting)
  let maxBackDist = 0;
  for (const pt of backPoly) {
    const d = Math.abs(dot({ x: pt.x - mid.x, y: pt.y - mid.y }, unitNormal));
    if (d > maxBackDist) maxBackDist = d;
  }
  const curlSpanPx = Math.max(18, Math.min(w * 0.42, maxBackDist || uLen * 0.45));

  // Shadow peaks smoothly in mid-turn and eases gracefully to 0 flat at start/finish
  const shadowStrength = Math.sin(Math.PI * clamp(progress, 0, 1));

  // Normal pointing INTO the already-revealed next page side (-unitNormal)
  const revealNormal: Point2D = { x: -unitNormal.x, y: -unitNormal.y };
  // Distance from crease along normal across the folded back flap (cylindrical sheen)
  const backDepth = Math.max(24, Math.min(w * 0.55, maxBackDist || 48));
  const shadowDepth = Math.max(24, Math.min(96, 22 + w * 0.16 * (0.4 + 0.6 * shadowStrength)));
  const frontEdgeDepth = Math.max(16, Math.min(44, 14 + w * 0.06 * shadowStrength));

  const backGradFrom = creaseStart;
  const backGradTo: Point2D = {
    x: creaseStart.x + unitNormal.x * backDepth,
    y: creaseStart.y + unitNormal.y * backDepth,
  };
  const shadowGradFrom = creaseStart;
  const shadowGradTo: Point2D = {
    x: creaseStart.x + revealNormal.x * shadowDepth,
    y: creaseStart.y + revealNormal.y * shadowDepth,
  };
  const frontGradFrom = creaseStart;
  const frontGradTo: Point2D = {
    x: creaseStart.x + unitNormal.x * frontEdgeDepth,
    y: creaseStart.y + unitNormal.y * frontEdgeDepth,
  };

  return {
    progress,
    direction,
    mid,
    normal: unitNormal,
    flatGradientDeg: vectorToCssAngleDeg(revealNormal.x, revealNormal.y),
    backGradientDeg: vectorToCssAngleDeg(unitNormal.x, unitNormal.y),
    tip,
    frontClipPath: toCssPolygon(frontPoly),
    shadowClipPath: toCssPolygon(peeledPoly),
    backClipPath: toCssPolygon(backPoly),
    creaseStart,
    creaseEnd,
    curlSpanPx,
    shadowStrength,
    hasFront: frontPoly.length >= 3,
    hasBack: backPoly.length >= 3,
    backSvgPath: toSvgPath(backPoly),
    shadowSvgPath: toSvgPath(peeledPoly),
    frontSvgPath: toSvgPath(frontPoly),
    backGradFrom,
    backGradTo,
    shadowGradFrom,
    shadowGradTo,
    frontGradFrom,
    frontGradTo,
  };
}

/**
 * Convenience wrapper to compute exact paper-curl geometry for an animation progress t in [0, 1].
 */
export function computePageCurlForProgress(params: {
  width: number;
  height: number;
  progress: number;
  direction: CurlDirection;
}): PageCurlGeometry | null {
  const tip = getCurlTipForProgress(params.width, params.height, params.progress, params.direction);
  return computePageCurlFromTip({
    width: params.width,
    height: params.height,
    tip,
    direction: params.direction,
  });
}

/**
 * Natural physical page-turn easing: gentle thumb lift, brisk smooth flip, soft cushioned settle.
 */
export function easePageTurn(t: number): number {
  const x = clamp(t, 0, 1);
  // Strictly C1-continuous cubic ease-in-out: gentle thumb lift, brisk fold, cushioned settle
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}
