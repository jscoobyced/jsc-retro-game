// G23: pure path math over the waypoint list — no Phaser (unit-testable, T1).
// A path is an ordered list of world-space points (G22); distance 0 is the
// entrance, the total length is the exit.

export interface PathPoint {
  x: number;
  y: number;
}

interface Segment {
  from: PathPoint;
  to: PathPoint;
  dx: number; // unit direction
  dy: number;
  length: number;
}

const segments = (points: readonly PathPoint[]): Segment[] => {
  const list: Segment[] = [];
  for (let i = 0; i + 1 < points.length; i += 1) {
    const from = points[i];
    const to = points[i + 1];
    const length = Math.hypot(to.x - from.x, to.y - from.y);
    list.push({ from, to, dx: (to.x - from.x) / length, dy: (to.y - from.y) / length, length });
  }
  return list;
};

// Total path length in design pixels (G23).
export const totalLength = (points: readonly PathPoint[]): number =>
  segments(points).reduce((sum, s) => sum + s.length, 0);

export interface PathPosition {
  x: number;
  y: number;
  facing: PathPoint;
}

// Position and facing at a distance along the path (G23, G27). Clamped:
// below 0 → the entrance, beyond the total length → the exit with the last
// segment's facing. At a waypoint the facing is the next segment's (G27).
export const pointAt = (points: readonly PathPoint[], distance: number): PathPosition => {
  const segs = segments(points);
  let remaining = distance;
  for (let i = 0; i < segs.length; i += 1) {
    const seg = segs[i];
    if (remaining < seg.length || i + 1 === segs.length) {
      const t = Math.min(Math.max(remaining, 0), seg.length) / seg.length;
      return {
        x: seg.from.x + (seg.to.x - seg.from.x) * t,
        y: seg.from.y + (seg.to.y - seg.from.y) * t,
        facing: { x: seg.dx, y: seg.dy },
      };
    }
    remaining -= seg.length;
  }
  throw new Error('pointAt: the path needs at least two waypoints');
};

// The closed outer polygon of the path band (G7): the centerline offset by
// halfWidth on each side. At a turn the two offset lines intersect once on
// each side — the outer corner sits on the diagonal, the inner at the
// waypoint; the real map's outline is the mockup's 12-point polygon, pinned
// by tests/unit/path.test.ts.
export const bandOutline = (points: readonly PathPoint[], halfWidth: number): PathPoint[] => {
  const segs = segments(points);
  const n = segs.length;
  // Unit normals of each segment, screen coordinates (y down): left = (-dy, dx).
  const left = segs.map((s) => ({ x: -s.dy, y: s.dx }));
  const right = segs.map((s) => ({ x: s.dy, y: -s.dx }));
  const offset = (p: PathPoint, nrm: PathPoint): PathPoint => ({
    x: p.x + halfWidth * nrm.x,
    y: p.y + halfWidth * nrm.y,
  });
  // Intersection of the two offset lines meeting at waypoint p, on side nrm;
  // for perpendicular normals that is the waypoint plus both offsets.
  const corner = (p: PathPoint, a: PathPoint, b: PathPoint): PathPoint => {
    const dot = a.x * b.x + a.y * b.y;
    const k = halfWidth / (1 + dot);
    return { x: p.x + k * (a.x + b.x), y: p.y + k * (a.y + b.y) };
  };
  const outline: PathPoint[] = [offset(points[0], right[0])];
  for (let i = 1; i < n; i += 1) outline.push(corner(points[i], right[i - 1], right[i]));
  outline.push(offset(points[points.length - 1], right[n - 1]));
  outline.push(offset(points[points.length - 1], left[n - 1]));
  for (let i = n - 1; i >= 1; i -= 1) outline.push(corner(points[i], left[i - 1], left[i]));
  outline.push(offset(points[0], left[0]));
  return outline;
};

// An axis-aligned rectangle in world coordinates (left, top, width, height).
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

// Strictly-inside tests: a point on a boundary is not inside, so
// edge-adjacent, gapless shapes do not overlap.
const strictlyInsideRect = (p: PathPoint, r: Rect): boolean =>
  p.x > r.x && p.x < r.x + r.w && p.y > r.y && p.y < r.y + r.h;

const strictlyInsidePolygon = (polygon: readonly PathPoint[], p: PathPoint): boolean => {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i, i += 1) {
    const a = polygon[i];
    const b = polygon[j];
    // Horizontal edges never straddle the horizontal ray, which also keeps
    // the division below safe.
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) {
      inside = !inside;
    }
  }
  return inside;
};

// Proper crossing of two axis-aligned segments: they cross at a point in the
// interior of both. Touching at endpoints is not a crossing.
const crosses = (h: PathPoint, hEnd: PathPoint, v: PathPoint, vEnd: PathPoint): boolean => {
  if (h.y !== hEnd.y || v.x !== vEnd.x) return false;
  const hy = h.y;
  const vx = v.x;
  return (
    Math.min(h.x, hEnd.x) < vx &&
    vx < Math.max(h.x, hEnd.x) &&
    Math.min(v.y, vEnd.y) < hy &&
    hy < Math.max(v.y, vEnd.y)
  );
};

// G7, G40: true when the axis-aligned rect (the tower footprint) overlaps the
// path band — positive-area intersection, tested against the exact band
// polygon (bandOutline), which fills the outer corner squares at turns.
export const bandIntersectsRect = (
  points: readonly PathPoint[],
  halfWidth: number,
  rect: Rect,
): boolean => {
  const polygon = bandOutline(points, halfWidth);
  const center: PathPoint = { x: rect.x + rect.w / 2, y: rect.y + rect.h / 2 };
  if (strictlyInsidePolygon(polygon, center)) return true;
  for (const p of polygon) if (strictlyInsideRect(p, rect)) return true;
  const corners = [
    { x: rect.x, y: rect.y },
    { x: rect.x + rect.w, y: rect.y },
    { x: rect.x + rect.w, y: rect.y + rect.h },
    { x: rect.x, y: rect.y + rect.h },
  ];
  for (const c of corners) if (strictlyInsidePolygon(polygon, c)) return true;
  const rectEdges = [
    [corners[0], corners[1]],
    [corners[1], corners[2]],
    [corners[2], corners[3]],
    [corners[3], corners[0]],
  ] as const;
  for (let i = 0; i < polygon.length; i += 1) {
    const a = polygon[i];
    const b = polygon[(i + 1) % polygon.length];
    for (const [c, d] of rectEdges) {
      if (crosses(a, b, c, d) || crosses(c, d, a, b)) return true;
    }
  }
  return false;
};
