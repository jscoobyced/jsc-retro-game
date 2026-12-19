// G36: tower configuration, data-driven and separate from the Tower entity
// (A4). The values are display data only this phase — nothing computes
// combat from them. Adding a tower type is a data change, not a
// placement-system change.

export interface TowerConfig {
  id: string;
  name: string;
  cost: number;
  damage: number;
  range: number; // design pixels
  attackSpeed: number; // attacks per second
  description: string;
}

export const BASIC_TOWER: TowerConfig = {
  id: 'basic',
  name: 'Basic Tower',
  cost: 50,
  damage: 10,
  range: 120,
  attackSpeed: 1,
  description: 'Steady single-target damage.',
};

// Every available tower type (G38). This phase: the Basic Tower only.
export const TOWER_TYPES: TowerConfig[] = [BASIC_TOWER];
