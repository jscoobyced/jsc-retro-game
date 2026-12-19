// G40: placement validity, independent of the UI (A2) and of the enemies'
// current positions — the path rule is measured against the static path
// definition (G22). Pure TypeScript: no Phaser import, unit-testable in Node
// (T1). The system owns the rules only; the state and the flow live in the
// GameStateManager and the scene (G13, G43).
import type { BlockedArea } from '../data/path.js';
import { bandIntersectsRect, type PathPoint, type Rect } from '../utils/path.js';

export interface PlacementSystemConfig {
  pathPoints: readonly PathPoint[];
  bandHalfWidth: number;
  bounds: { width: number; height: number };
  blockedAreas: readonly BlockedArea[];
}

// The footprint is the full `size`×`size` square centered at (x, y) (G40).
const footprint = (x: number, y: number, size: number): Rect => ({
  x: x - size / 2,
  y: y - size / 2,
  w: size,
  h: size,
});

// Positive-area overlap of two axis-aligned rects: edge-adjacent, gapless
// rects do not overlap, so a tower may sit flush against another.
const rectsOverlap = (a: Rect, b: Rect): boolean =>
  a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

export class PlacementSystem {
  private readonly config: PlacementSystemConfig;

  constructor(config: PlacementSystemConfig) {
    this.config = config;
  }

  // G40: invalid when the footprint is outside the playable battlefield,
  // overlaps the path band, overlaps a placed tower's footprint, or overlaps
  // a blocked area.
  canPlace(
    x: number,
    y: number,
    size: number,
    placed: readonly { x: number; y: number }[],
  ): boolean {
    const { pathPoints, bandHalfWidth, bounds, blockedAreas } = this.config;
    const rect = footprint(x, y, size);
    if (
      rect.x < 0 ||
      rect.y < 0 ||
      rect.x + rect.w > bounds.width ||
      rect.y + rect.h > bounds.height
    ) {
      return false;
    }
    if (bandIntersectsRect(pathPoints, bandHalfWidth, rect)) return false;
    for (const tower of placed) {
      if (rectsOverlap(rect, footprint(tower.x, tower.y, size))) return false;
    }
    for (const area of blockedAreas) {
      if (rectsOverlap(rect, area)) return false;
    }
    return true;
  }
}
