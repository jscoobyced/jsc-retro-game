import { describe, expect, it } from 'vitest';
import { PATH_POINTS } from '../../src/game/data/path.js';
import { BASIC_ENEMY } from '../../src/game/data/enemy.js';
import {
  bandIntersectsRect,
  bandOutline,
  pointAt,
  totalLength,
} from '../../src/game/utils/path.js';

// G22, G23: the pure path math, tested against the real map's waypoint list
// and pinned to the chosen mockup's geometry (G7).

describe('totalLength (G23)', () => {
  it('is 2560 for the real map', () => {
    expect(totalLength(PATH_POINTS)).toBe(2560);
  });
});

describe('pointAt (G23, G27, G28)', () => {
  it('at distance 0: the entrance, facing the first segment', () => {
    expect(pointAt(PATH_POINTS, 0)).toEqual({ x: 0, y: 140, facing: { x: 1, y: 0 } });
  });

  it('mid-segment: position on the segment, its unit facing', () => {
    expect(pointAt(PATH_POINTS, 410)).toEqual({ x: 410, y: 140, facing: { x: 1, y: 0 } });
    expect(pointAt(PATH_POINTS, 900)).toEqual({ x: 820, y: 220, facing: { x: 0, y: 1 } });
  });

  it("at every interior waypoint: the next segment's facing (G27)", () => {
    expect(pointAt(PATH_POINTS, 820)).toEqual({ x: 820, y: 140, facing: { x: 0, y: 1 } });
    expect(pointAt(PATH_POINTS, 940)).toEqual({ x: 820, y: 260, facing: { x: -1, y: 0 } });
    expect(pointAt(PATH_POINTS, 1620)).toEqual({ x: 140, y: 260, facing: { x: 0, y: 1 } });
    expect(pointAt(PATH_POINTS, 1740)).toEqual({ x: 140, y: 380, facing: { x: 1, y: 0 } });
  });

  it("at the total length: the exit with the last segment's facing (G28)", () => {
    expect(pointAt(PATH_POINTS, 2560)).toEqual({ x: 960, y: 380, facing: { x: 1, y: 0 } });
  });

  it('clamps below 0 to the entrance and beyond the exit to the exit', () => {
    expect(pointAt(PATH_POINTS, -50)).toEqual({ x: 0, y: 140, facing: { x: 1, y: 0 } });
    expect(pointAt(PATH_POINTS, 9999)).toEqual({ x: 960, y: 380, facing: { x: 1, y: 0 } });
  });
});

describe('bandOutline (G7)', () => {
  it("equals the mockup's 12-point polygon for the real map (halfWidth 24)", () => {
    expect(bandOutline(PATH_POINTS, 24)).toEqual([
      { x: 0, y: 116 },
      { x: 844, y: 116 },
      { x: 844, y: 284 },
      { x: 164, y: 284 },
      { x: 164, y: 356 },
      { x: 960, y: 356 },
      { x: 960, y: 404 },
      { x: 116, y: 404 },
      { x: 116, y: 236 },
      { x: 796, y: 236 },
      { x: 796, y: 164 },
      { x: 0, y: 164 },
    ]);
  });
});

describe('bandIntersectsRect (G7, G40)', () => {
  // A 48x48 tower footprint centered at (x, y).
  const footprint = (x: number, y: number) => ({ x: x - 24, y: y - 24, w: 48, h: 48 });

  it('true when the footprint overlaps the band', () => {
    expect(bandIntersectsRect(PATH_POINTS, 24, footprint(480, 144))).toBe(true);
  });

  it('false when fully clear of the band', () => {
    expect(bandIntersectsRect(PATH_POINTS, 24, footprint(512, 464))).toBe(false);
  });

  it('false when edge-adjacent to the band (gapless, no intrusion)', () => {
    // top edge of the footprint exactly on the top band's bottom edge (y 164)
    expect(bandIntersectsRect(PATH_POINTS, 24, footprint(424, 188))).toBe(false);
  });

  it('true when crossing a band edge by 1px', () => {
    expect(bandIntersectsRect(PATH_POINTS, 24, { x: 392, y: 163, w: 48, h: 48 })).toBe(true);
  });

  it('true when the footprint covers the band outer corner at the first turn', () => {
    // the band fills x 820-844, y 116-140; a per-segment-rectangle union would miss it
    expect(bandIntersectsRect(PATH_POINTS, 24, footprint(832, 128))).toBe(true);
  });
});

describe('battlefield config (G25, G59)', () => {
  it("is the spec's values", () => {
    expect(BASIC_ENEMY).toEqual({
      id: 'basic',
      name: 'Basic Enemy',
      health: 100,
      speed: 80,
      size: 32,
      reward: 10,
      escapeDamage: 10,
      armor: 0,
      silhouette: 'circle',
    });
  });
});
