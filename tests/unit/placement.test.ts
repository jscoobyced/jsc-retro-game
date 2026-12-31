import { describe, expect, it } from 'vitest';
import { BLOCKED_AREAS, PATH_POINTS } from '../../src/game/data/path.js';
import { BASIC_TOWER, TOWER_TYPES } from '../../src/game/data/tower.js';
import { PlacementSystem } from '../../src/game/systems/PlacementSystem.js';

// G36, G40: the tower configuration and the placement validity rules, tested
// against the real map's waypoint list (G22).

const TOWER_SIZE = 48;
const HALF_BAND = 24; // the 48px band is ±24 from the centerline (G7)
const BOUNDS = { width: 960, height: 540 }; // the design resolution (A8)

const system = (blockedAreas = BLOCKED_AREAS) =>
  new PlacementSystem({
    pathPoints: PATH_POINTS,
    bandHalfWidth: HALF_BAND,
    bounds: BOUNDS,
    blockedAreas,
  });

describe('tower config (G36)', () => {
  it('is the spec values for the Basic Tower (G36)', () => {
    expect(BASIC_TOWER).toEqual({
      id: 'basic',
      name: 'Basic Tower',
      cost: 50,
      damage: 50,
      range: 150,
      attackSpeed: 1,
      projectileSpeed: 300,
      targetingMode: 'First',
      description: 'Steady single-target damage.',
      upgradePath: [
        { cost: 60, damage: 75, range: 175, attackSpeed: 1.2, projectileSpeed: 300 },
        { cost: 90, damage: 110, range: 200, attackSpeed: 1.5, projectileSpeed: 300 },
      ],
      spriteKeys: ['basic-level-1', 'basic-level-2', 'basic-level-3'],
    });
  });

  it('TOWER_TYPES holds exactly the Basic Tower', () => {
    expect(TOWER_TYPES).toEqual([BASIC_TOWER]);
  });
});

describe('placement validity (G40)', () => {
  it('open terrain is valid', () => {
    expect(system().canPlace(512, 464, TOWER_SIZE, [])).toBe(true);
  });

  it('off-field at each of the four edges is invalid', () => {
    expect(system().canPlace(16, 464, TOWER_SIZE, [])).toBe(false); // left
    expect(system().canPlace(944, 464, TOWER_SIZE, [])).toBe(false); // right
    expect(system().canPlace(512, 16, TOWER_SIZE, [])).toBe(false); // top
    expect(system().canPlace(512, 524, TOWER_SIZE, [])).toBe(false); // bottom
  });

  it('a footprint on the path band is invalid', () => {
    expect(system().canPlace(480, 144, TOWER_SIZE, [])).toBe(false);
  });

  it('a footprint crossing a band edge by 1px is invalid (the full footprint is checked)', () => {
    // top edge of the footprint at y 163, one pixel inside the top band (ends at y 164)
    expect(system().canPlace(416, 187, TOWER_SIZE, [])).toBe(false);
  });

  it('a footprint in the band outer corner at the first turn is invalid', () => {
    // the band fills x 820-844, y 116-140; a per-segment-rectangle union would miss it
    expect(system().canPlace(832, 128, TOWER_SIZE, [])).toBe(false);
  });

  it('a footprint edge-adjacent to the band is valid (gapless, no intrusion)', () => {
    // top edge of the footprint exactly on the top band's bottom edge (y 164)
    expect(system().canPlace(424, 188, TOWER_SIZE, [])).toBe(true);
  });

  it('a footprint overlapping a placed tower is invalid; edge-adjacent is valid', () => {
    const placed = [{ x: 512, y: 464 }];
    expect(system().canPlace(544, 464, TOWER_SIZE, placed)).toBe(false); // 16px overlap
    expect(system().canPlace(560, 464, TOWER_SIZE, placed)).toBe(true); // flush, 0px
  });

  it('a blocked area invalidates an otherwise valid point', () => {
    const blocked = system([{ x: 488, y: 440, w: 48, h: 48 }]);
    expect(blocked.canPlace(512, 464, TOWER_SIZE, [])).toBe(false);
  });

  it('BLOCKED_AREAS is empty for the current map (G40)', () => {
    expect(BLOCKED_AREAS).toEqual([]);
  });
});
