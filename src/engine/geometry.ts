import type { CutLine, HazardPolygon, HazardType, Point2D } from '../types/schema';

const EPSILON = 1e-9;

/** Default hydraulic shear safety clearance (px in 1000x500 SVG viewBox). */
export const DEFAULT_CUT_SAFETY_BUFFER_PX = 8;

/**
 * Lethal hazard categories that must NEVER be intersected or grazed within
 * the 8px safety buffer by any recommended hydraulic cut line.
 */
export const FATAL_CUT_HAZARD_TYPES: ReadonlySet<HazardType> = new Set<HazardType>([
  'hv_battery',
  'hv_cable',
  'cng_tank',
  'cng_line',
  'petrol_tank',
  'airbag_inflator',
  'pretensioner',
]);

/**
 * Helper to construct a closed axis-aligned rectangular polygon in the 1000x500 SVG viewBox.
 */
export function createRectPolygon(
  minX: number,
  minY: number,
  maxX: number,
  maxY: number,
): Point2D[] {
  const x0 = Math.min(minX, maxX);
  const x1 = Math.max(minX, maxX);
  const y0 = Math.min(minY, maxY);
  const y1 = Math.max(minY, maxY);
  return [
    { x: x0, y: y0 },
    { x: x1, y: y0 },
    { x: x1, y: y1 },
    { x: x0, y: y1 },
  ];
}

/**
 * 2D signed cross product (b - a) x (c - a).
 */
export function crossProduct2D(a: Point2D, b: Point2D, c: Point2D): number {
  return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
}

/**
 * Returns true if point `p` lies on the closed line segment `[a, b]`.
 */
export function isPointOnSegment(p: Point2D, a: Point2D, b: Point2D): boolean {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const segLen = Math.hypot(dx, dy);
  const area = Math.abs(crossProduct2D(a, b, p));

  if (area > EPSILON * Math.max(1, segLen)) {
    return false;
  }

  return (
    p.x >= Math.min(a.x, b.x) - EPSILON &&
    p.x <= Math.max(a.x, b.x) + EPSILON &&
    p.y >= Math.min(a.y, b.y) - EPSILON &&
    p.y <= Math.max(a.y, b.y) + EPSILON
  );
}

/**
 * Exact 2D closed segment-segment intersection test (handles proper crossings,
 * shared endpoints, T-junctions, and collinear overlapping segments).
 */
export function segmentsIntersect(
  p1: Point2D,
  p2: Point2D,
  p3: Point2D,
  p4: Point2D,
): boolean {
  if (
    Math.max(p1.x, p2.x) < Math.min(p3.x, p4.x) - EPSILON ||
    Math.max(p3.x, p4.x) < Math.min(p1.x, p2.x) - EPSILON ||
    Math.max(p1.y, p2.y) < Math.min(p3.y, p4.y) - EPSILON ||
    Math.max(p3.y, p4.y) < Math.min(p1.y, p2.y) - EPSILON
  ) {
    return false;
  }

  const o1 = crossProduct2D(p1, p2, p3);
  const o2 = crossProduct2D(p1, p2, p4);
  const o3 = crossProduct2D(p3, p4, p1);
  const o4 = crossProduct2D(p3, p4, p2);

  if (
    ((o1 > EPSILON && o2 < -EPSILON) || (o1 < -EPSILON && o2 > EPSILON)) &&
    ((o3 > EPSILON && o4 < -EPSILON) || (o3 < -EPSILON && o4 > EPSILON))
  ) {
    return true;
  }

  if (isPointOnSegment(p3, p1, p2)) return true;
  if (isPointOnSegment(p4, p1, p2)) return true;
  if (isPointOnSegment(p1, p3, p4)) return true;
  if (isPointOnSegment(p2, p3, p4)) return true;

  return false;
}

/**
 * Ray-casting point-in-polygon test with inclusive boundary check.
 */
export function pointInPolygon(pt: Point2D, polygon: Point2D[]): boolean {
  const n = polygon.length;
  if (n < 3) return false;

  for (let i = 0; i < n; i++) {
    const a = polygon[i];
    const b = polygon[(i + 1) % n];
    if (isPointOnSegment(pt, a, b)) {
      return true;
    }
  }

  let inside = false;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const xi = polygon[i].x;
    const yi = polygon[i].y;
    const xj = polygon[j].x;
    const yj = polygon[j].y;

    const intersectsRay =
      yi > pt.y !== yj > pt.y &&
      pt.x < ((xj - xi) * (pt.y - yi)) / (yj - yi) + xi;

    if (intersectsRay) {
      inside = !inside;
    }
  }

  return inside;
}

/**
 * Euclidean distance from point `p` to closed segment `[a, b]`.
 */
export function pointToSegmentDistance(p: Point2D, a: Point2D, b: Point2D): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lenSq = dx * dx + dy * dy;

  if (lenSq <= EPSILON) {
    return Math.hypot(p.x - a.x, p.y - a.y);
  }

  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / lenSq));
  const projX = a.x + t * dx;
  const projY = a.y + t * dy;
  return Math.hypot(p.x - projX, p.y - projY);
}

/**
 * Minimum Euclidean distance between closed segment `[a, b]` and `polygon`.
 * Returns `0` if the segment touches, crosses, or lies inside the polygon.
 */
export function segmentToPolygonDistance(
  a: Point2D,
  b: Point2D,
  polygon: Point2D[],
): number {
  const n = polygon.length;
  if (n < 3) return Infinity;

  if (pointInPolygon(a, polygon) || pointInPolygon(b, polygon)) {
    return 0;
  }

  let minDist = Infinity;
  for (let i = 0; i < n; i++) {
    const e0 = polygon[i];
    const e1 = polygon[(i + 1) % n];
    if (segmentsIntersect(a, b, e0, e1)) {
      return 0;
    }
    const d = Math.min(
      pointToSegmentDistance(a, e0, e1),
      pointToSegmentDistance(b, e0, e1),
      pointToSegmentDistance(e0, a, b),
    );
    if (d < minDist) {
      minDist = d;
    }
  }
  return minDist;
}

/**
 * Exact 2D segment-polygon intersection test with an 8px safety buffer.
 * Returns true if:
 *  1. Either endpoint `a` or `b` is inside `polygon`, OR
 *  2. Segment `a->b` intersects any edge of `polygon`, OR
 *  3. Any point along segment `a->b` is within `safetyBufferPx` (default 8px) of `polygon`.
 */
export function segmentIntersectsPolygon(
  a: Point2D,
  b: Point2D,
  polygon: Point2D[],
  safetyBufferPx: number = DEFAULT_CUT_SAFETY_BUFFER_PX,
): boolean {
  const n = polygon.length;
  if (n < 3) return false;

  const pad = Math.max(0, safetyBufferPx) + EPSILON;

  // Expanded AABB pre-rejection
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (let i = 0; i < n; i++) {
    const pt = polygon[i];
    if (pt.x < minX) minX = pt.x;
    if (pt.x > maxX) maxX = pt.x;
    if (pt.y < minY) minY = pt.y;
    if (pt.y > maxY) maxY = pt.y;
  }

  if (
    Math.max(a.x, b.x) < minX - pad ||
    Math.min(a.x, b.x) > maxX + pad ||
    Math.max(a.y, b.y) < minY - pad ||
    Math.min(a.y, b.y) > maxY + pad
  ) {
    return false;
  }

  if (pointInPolygon(a, polygon) || pointInPolygon(b, polygon)) {
    return true;
  }

  for (let i = 0; i < n; i++) {
    const e0 = polygon[i];
    const e1 = polygon[(i + 1) % n];
    if (segmentsIntersect(a, b, e0, e1)) {
      return true;
    }
    if (
      safetyBufferPx > 0 &&
      (pointToSegmentDistance(a, e0, e1) <= pad ||
        pointToSegmentDistance(b, e0, e1) <= pad ||
        pointToSegmentDistance(e0, a, b) <= pad)
    ) {
      return true;
    }
  }

  return false;
}

/**
 * Returns every lethal hazard polygon intersected (or violated within 8px) by `cut`.
 */
export function findCutHazardIntersections(
  cut: CutLine,
  hazards: HazardPolygon[],
  fatalTypes: ReadonlySet<HazardType> = FATAL_CUT_HAZARD_TYPES,
  safetyBufferPx: number = DEFAULT_CUT_SAFETY_BUFFER_PX,
): HazardPolygon[] {
  const hits: HazardPolygon[] = [];
  for (const hazard of hazards) {
    if (!fatalTypes.has(hazard.type)) continue;
    if (segmentIntersectsPolygon(cut.start, cut.end, hazard.points, safetyBufferPx)) {
      hits.push(hazard);
    }
  }
  return hits;
}

/**
 * Convenience predicate verifying a cut line is strictly clear of all lethal hazards.
 */
export function isCutLineSafe(
  cut: CutLine,
  hazards: HazardPolygon[],
  fatalTypes: ReadonlySet<HazardType> = FATAL_CUT_HAZARD_TYPES,
  safetyBufferPx: number = DEFAULT_CUT_SAFETY_BUFFER_PX,
): boolean {
  return findCutHazardIntersections(cut, hazards, fatalTypes, safetyBufferPx).length === 0;
}
