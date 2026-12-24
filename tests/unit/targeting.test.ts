import { describe, expect, it } from 'vitest';
import type { Enemy } from '../../src/game/entities/Enemy.js';
import { BASIC_TOWER, type TowerConfig } from '../../src/game/data/tower.js';
import {
  TargetingSystem,
  type TargetingMode,
  type TowerView,
} from '../../src/game/systems/TargetingSystem.js';

// T1, T5: targeting over fake enemies, no Phaser, no timers.
// G50: each mode's selection, the range filter, the dead/finished filter,
// and the deterministic tie-break.

const fake = (
  id: number,
  progress: number,
  health: number,
  x: number,
  y: number,
  alive = true,
): Enemy =>
  ({
    getId: () => id,
    getProgress: () => progress,
    getHealth: () => health,
    getPosition: () => ({ x, y }),
    isAlive: () => alive,
  }) as unknown as Enemy;

const tower = (mode: TargetingMode, x = 0, y = 0, range = 150): TowerView => {
  const config: TowerConfig = {
    id: 'basic',
    name: 'Basic Tower',
    cost: 50,
    damage: 20,
    range,
    attackSpeed: 1,
    projectileSpeed: 300,
    targetingMode: mode,
    description: 'test',
    upgradePath: BASIC_TOWER.upgradePath,
    spriteKeys: BASIC_TOWER.spriteKeys,
  };
  return { id: 1, x, y, config };
};

describe('TargetingSystem (G50)', () => {
  it('First targets the enemy furthest along the path', () => {
    const a = fake(1, 100, 100, 10, 0);
    const b = fake(2, 300, 100, 30, 0);
    const c = fake(3, 200, 100, 20, 0);

    expect(new TargetingSystem().select(tower('First'), [a, b, c])).toBe(b);
  });

  it('Last targets the enemy closest to the entrance', () => {
    const a = fake(1, 100, 100, 10, 0);
    const b = fake(2, 300, 100, 30, 0);
    const c = fake(3, 200, 100, 20, 0);

    expect(new TargetingSystem().select(tower('Last'), [a, b, c])).toBe(a);
  });

  it('Strongest targets the highest current health', () => {
    const a = fake(1, 100, 30, 10, 0);
    const b = fake(2, 100, 90, 20, 0);
    const c = fake(3, 100, 60, 30, 0);

    expect(new TargetingSystem().select(tower('Strongest'), [a, b, c])).toBe(b);
  });

  it('Weakest targets the lowest current health', () => {
    const a = fake(1, 100, 30, 10, 0);
    const b = fake(2, 100, 90, 20, 0);
    const c = fake(3, 100, 60, 30, 0);

    expect(new TargetingSystem().select(tower('Weakest'), [a, b, c])).toBe(a);
  });

  it('Nearest targets the closest to the tower', () => {
    const a = fake(1, 100, 100, 40, 0); // 40 px
    const b = fake(2, 200, 100, 120, 0); // 120 px
    const c = fake(3, 300, 100, 90, 60); // sqrt(90^2 + 60^2) ≈ 108 px

    expect(new TargetingSystem().select(tower('Nearest', 0, 0), [a, b, c])).toBe(a);
  });

  it('an enemy outside the range is never targeted, and the range edge itself is in range', () => {
    const inside = fake(1, 10, 100, 149, 0); // 149 px: within 150
    const onEdge = fake(2, 20, 100, 150, 0); // exactly 150 px: the range edge
    const outside = fake(3, 500, 100, 200, 0); // 200 px: outside, despite furthest progress

    const system = new TargetingSystem();
    expect(system.select(tower('First'), [inside, onEdge, outside])).toBe(onEdge);
    expect(system.select(tower('First'), [inside, outside])).toBe(inside);
    expect(system.select(tower('First'), [outside])).toBeNull();
  });

  it('a defeated or finished enemy (not alive) is never targeted, even if it is the best', () => {
    const dead = fake(1, 900, 100, 10, 0, false);
    const alive = fake(2, 10, 100, 20, 0);

    for (const mode of ['First', 'Last', 'Strongest', 'Weakest', 'Nearest'] as const) {
      expect(new TargetingSystem().select(tower(mode), [dead, alive])).toBe(alive);
      expect(new TargetingSystem().select(tower(mode), [dead])).toBeNull();
    }
  });

  it('with no candidates or no in-range candidates it returns null', () => {
    const system = new TargetingSystem();
    expect(system.select(tower('First'), [])).toBeNull();
    expect(system.select(tower('First'), [fake(1, 10, 100, 500, 0)])).toBeNull();
  });

  it('equal values resolve deterministically to the lower id (spawn order)', () => {
    // Same progress, health and distance for every mode; the lower id wins.
    const a = fake(2, 100, 50, 30, 40); // 50 px
    const b = fake(1, 100, 50, 30, 40); // 50 px
    for (const mode of ['First', 'Last', 'Strongest', 'Weakest', 'Nearest'] as const) {
      expect(new TargetingSystem().select(tower(mode), [a, b])).toBe(b);
      expect(new TargetingSystem().select(tower(mode), [b, a])).toBe(b); // order-independent
    }
  });

  it('the tie-break holds when only the mode value is equal', () => {
    // Same progress (First's value) but different health: id still breaks it.
    const a = fake(3, 200, 10, 10, 0);
    const b = fake(2, 200, 90, 20, 0);

    expect(new TargetingSystem().select(tower('First'), [a, b])).toBe(b);
    // Same health (Weakest's value) but different progress: id still breaks it.
    const c = fake(5, 10, 40, 10, 0);
    const d = fake(4, 90, 40, 20, 0);
    expect(new TargetingSystem().select(tower('Weakest'), [c, d])).toBe(d);
  });
});
