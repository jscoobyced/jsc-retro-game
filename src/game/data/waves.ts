// G54, G55: the wave definitions, pure data (A4). One entry per wave: its
// number, a starting delay, and an ordered list of enemy groups. A group
// names an enemy type (data/enemy.ts), the number of enemies, the spawn
// interval between them, an optional delay before its first enemy (after the
// previous enemy's spawn), and optional health/speed multipliers (default 1)
// applied to the type's base configuration. Adding, removing, reordering or
// re-balancing waves is a data change — never a WaveManager or scene change.
// The values are initial placeholders for testing, like the tower's combat
// values (G36).

export interface WaveGroup {
  type: string; // an id in ENEMY_TYPES (G54)
  count: number;
  intervalMs: number; // the spawn interval between the group's enemies
  delayMs?: number; // before the group's first enemy, after the previous enemy
  healthMultiplier?: number; // default 1 (G54)
  speedMultiplier?: number; // default 1 (G54)
}

export interface WaveDefinition {
  wave: number; // 1-based, the wave's number (G11)
  startDelayMs: number; // before the first enemy spawns (G54)
  groups: WaveGroup[];
}

export const WAVES: WaveDefinition[] = [
  // The former test wave (G30): 5 basic enemies at 1000 ms, no delay.
  { wave: 1, startDelayMs: 0, groups: [{ type: 'basic', count: 5, intervalMs: 1000 }] },
  { wave: 2, startDelayMs: 2000, groups: [{ type: 'basic', count: 8, intervalMs: 800 }] },
  {
    wave: 3,
    startDelayMs: 2000,
    groups: [
      { type: 'basic', count: 6, intervalMs: 700 },
      { type: 'basic', count: 6, intervalMs: 700, delayMs: 2000, healthMultiplier: 1.5 },
    ],
  },
  {
    wave: 4,
    startDelayMs: 2500,
    groups: [
      { type: 'basic', count: 8, intervalMs: 600 },
      { type: 'basic', count: 8, intervalMs: 600, delayMs: 1500, speedMultiplier: 1.25 },
    ],
  },
  {
    wave: 5,
    startDelayMs: 3000,
    groups: [
      { type: 'basic', count: 10, intervalMs: 500 },
      { type: 'basic', count: 10, intervalMs: 500, delayMs: 1500, healthMultiplier: 2 },
      {
        type: 'basic',
        count: 5,
        intervalMs: 400,
        delayMs: 2000,
        healthMultiplier: 2,
        speedMultiplier: 1.5,
      },
    ],
  },
];
