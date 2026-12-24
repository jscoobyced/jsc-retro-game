// G36: tower configuration, data-driven and separate from the Tower entity
// (A4). The combat values are initial placeholders for testing, not final
// balance decisions. Adding a tower type is a data change, not a
// placement-system change.
import type { TargetingMode } from '../systems/TargetingSystem.js';

// G69: one entry per level above the base. The cost buys that level; the stat
// fields are the tower's full values at that level, not deltas.
export interface UpgradePathEntry {
  cost: number;
  damage: number;
  range: number;
  attackSpeed: number;
  projectileSpeed: number;
}

export interface TowerConfig {
  id: string;
  name: string;
  cost: number;
  damage: number;
  range: number; // design pixels
  attackSpeed: number; // attacks per second
  projectileSpeed: number; // design pixels per second (G51)
  targetingMode: TargetingMode; // G50
  description: string;
  upgradePath: UpgradePathEntry[]; // G69: empty means the tower never upgrades
  // G84: the sprite's frame key per level (level 1 at index 0) — one catalog
  // key (A11) per level of the upgrade path.
  spriteKeys: string[];
}

export const BASIC_TOWER: TowerConfig = {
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
    // level 2
    { cost: 60, damage: 75, range: 175, attackSpeed: 1.2, projectileSpeed: 300 },
    // level 3
    { cost: 90, damage: 110, range: 200, attackSpeed: 1.5, projectileSpeed: 300 },
  ],
  spriteKeys: ['basic-level-1', 'basic-level-2', 'basic-level-3'],
};

// G72: the tower's stats at a level — the base values at level 1, the path
// entry's full stats at levels 2 and up (a level past the end clamps to the
// max). Pure: the base configuration is returned unchanged, so callers never
// see a mutated config.
export const effectiveStats = (config: TowerConfig, level: number): TowerConfig => {
  const entry = config.upgradePath[Math.min(level - 2, config.upgradePath.length - 1)];
  if (!entry) return config;
  return {
    ...config,
    damage: entry.damage,
    range: entry.range,
    attackSpeed: entry.attackSpeed,
    projectileSpeed: entry.projectileSpeed,
  };
};

// Every available tower type (G38). This phase: the Basic Tower only.
export const TOWER_TYPES: TowerConfig[] = [BASIC_TOWER];
