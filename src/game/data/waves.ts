// G54, G55, G80: the eight-wave campaign, pure data (A4). One entry per
// wave: its number, a starting delay, and an ordered list of enemy groups.
// A group names an enemy type (data/enemy.ts), the number of enemies, the
// spawn interval between them, an optional delay before its first enemy
// (after the previous enemy's spawn), and optional health/speed multipliers
// (default 1) applied to the type's base configuration. Adding, removing,
// reordering or re-balancing waves is a data change — never a WaveManager or
// scene change. The values are initial placeholders for testing, like the
// tower's combat values (G36). Wave 1 is the former test wave, unchanged
// (G30); wave 2 keeps the old wave 2's shape (start delay 2000, 8 enemies at
// 800 ms). Totals grow (5, 8, 10, 14, 20, 27, 32, 36), the fastest interval
// never lengthens (1000, 800, 700, 400, 400, 300, 300, 300), every wave from
// 3 on uses several groups with delays between them and a multiplier on a
// later group (G55), and waves 5–8 mix all four types (G80).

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
  { wave: 2, startDelayMs: 2000, groups: [{ type: 'runner', count: 8, intervalMs: 800 }] },
  {
    wave: 3,
    startDelayMs: 2000,
    groups: [
      { type: 'basic', count: 6, intervalMs: 700 },
      { type: 'brute', count: 4, intervalMs: 900, delayMs: 2000, healthMultiplier: 1.5 },
    ],
  },
  {
    wave: 4,
    startDelayMs: 2000,
    groups: [
      { type: 'basic', count: 6, intervalMs: 600 },
      { type: 'swarm', count: 8, intervalMs: 400, delayMs: 1500, speedMultiplier: 1.2 },
    ],
  },
  {
    wave: 5,
    startDelayMs: 2000,
    groups: [
      { type: 'basic', count: 4, intervalMs: 600 },
      { type: 'runner', count: 6, intervalMs: 500, delayMs: 1500 },
      { type: 'brute', count: 4, intervalMs: 800, delayMs: 2000, healthMultiplier: 1.5 },
      { type: 'swarm', count: 6, intervalMs: 400, delayMs: 1500, speedMultiplier: 1.2 },
    ],
  },
  {
    wave: 6,
    startDelayMs: 2000,
    groups: [
      { type: 'basic', count: 6, intervalMs: 500 },
      { type: 'runner', count: 8, intervalMs: 400, delayMs: 1500, speedMultiplier: 1.2 },
      { type: 'swarm', count: 8, intervalMs: 300, delayMs: 1500 },
      { type: 'brute', count: 5, intervalMs: 700, delayMs: 2000, healthMultiplier: 2 },
    ],
  },
  {
    wave: 7,
    startDelayMs: 1500,
    groups: [
      { type: 'basic', count: 8, intervalMs: 500, healthMultiplier: 1.5 },
      { type: 'swarm', count: 10, intervalMs: 300, delayMs: 1500 },
      { type: 'runner', count: 8, intervalMs: 400, delayMs: 1500, speedMultiplier: 1.5 },
      { type: 'brute', count: 6, intervalMs: 600, delayMs: 2000, healthMultiplier: 2 },
    ],
  },
  {
    wave: 8,
    startDelayMs: 1500,
    groups: [
      { type: 'basic', count: 8, intervalMs: 400, healthMultiplier: 2 },
      { type: 'runner', count: 8, intervalMs: 300, delayMs: 1500, speedMultiplier: 1.5 },
      { type: 'swarm', count: 12, intervalMs: 300, delayMs: 1500 },
      { type: 'brute', count: 8, intervalMs: 500, delayMs: 2000, healthMultiplier: 2.5 },
    ],
  },
];
