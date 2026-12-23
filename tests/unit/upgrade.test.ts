import { describe, expect, it } from 'vitest';
import { BASIC_TOWER, effectiveStats } from '../../src/game/data/tower.js';
import { GameStateManager } from '../../src/game/managers/GameStateManager.js';

// G69, G72: the upgrade path's values and shape, and the effective stats at
// each level. T1: pure data, no Phaser.

describe('upgrade path (G69)', () => {
  it('BASIC_TOWER has two entries, each with a cost and the full stat values', () => {
    expect(BASIC_TOWER.upgradePath).toEqual([
      { cost: 60, damage: 75, range: 175, attackSpeed: 1.2, projectileSpeed: 300 },
      { cost: 90, damage: 110, range: 200, attackSpeed: 1.5, projectileSpeed: 300 },
    ]);
  });

  it('the max level is the base plus the path length: 3', () => {
    expect(BASIC_TOWER.upgradePath.length + 1).toBe(3);
  });
});

describe('effectiveStats (G72)', () => {
  it('level 1 is the base configuration, unchanged', () => {
    expect(effectiveStats(BASIC_TOWER, 1)).toEqual(BASIC_TOWER);
  });

  it('level 2 takes the first path entry, level 3 the second', () => {
    const level2 = effectiveStats(BASIC_TOWER, 2);
    expect(level2).toEqual({
      ...BASIC_TOWER,
      damage: 75,
      range: 175,
      attackSpeed: 1.2,
      projectileSpeed: 300,
    });

    const level3 = effectiveStats(BASIC_TOWER, 3);
    expect(level3).toEqual({
      ...BASIC_TOWER,
      damage: 110,
      range: 200,
      attackSpeed: 1.5,
      projectileSpeed: 300,
    });
  });

  it('the identity fields survive an upgrade: the cost stays the placement cost', () => {
    const level3 = effectiveStats(BASIC_TOWER, 3);
    expect(level3.cost).toBe(50);
    expect(level3.targetingMode).toBe('First');
    expect(level3.id).toBe('basic');
  });

  it('a level beyond the path is the max level, and the base config is never mutated', () => {
    expect(effectiveStats(BASIC_TOWER, 99)).toEqual(effectiveStats(BASIC_TOWER, 3));
    expect(BASIC_TOWER.damage).toBe(50);
    expect(BASIC_TOWER.range).toBe(150);
  });
});

describe('invalid upgrade definitions', () => {
  it.each([0, -60, Number.NaN])('a cost of %s is refused: no charge, no level', (cost) => {
    const entry = BASIC_TOWER.upgradePath[0]!;
    const original = entry.cost;
    entry.cost = cost;
    try {
      const manager = new GameStateManager();
      manager.start();
      manager.selectTowerType('basic');
      manager.placeTower('basic', 0, 0);

      manager.upgradeTower(1);

      expect(manager.state.currency).toBe(50);
      expect(manager.state.placedTowers[0]?.level).toBe(1);
    } finally {
      entry.cost = original;
    }
  });

  it('an empty path keeps the base stats at any level', () => {
    const config = { ...BASIC_TOWER, upgradePath: [] };
    expect(effectiveStats(config, 3)).toBe(config);
  });
});
