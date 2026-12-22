// G36: tower configuration, data-driven and separate from the Tower entity
// (A4). The combat values are initial placeholders for testing, not final
// balance decisions. Adding a tower type is a data change, not a
// placement-system change.
import type { TargetingMode } from '../systems/TargetingSystem.js';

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
};

// Every available tower type (G38). This phase: the Basic Tower only.
export const TOWER_TYPES: TowerConfig[] = [BASIC_TOWER];
