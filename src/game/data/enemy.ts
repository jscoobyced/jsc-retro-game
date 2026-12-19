// G25, G29–G30: the basic enemy and the test wave's config, pure data (A4) —
// separate from the Enemy's behavior and the spawner's timing.

export interface EnemyConfig {
  health: number;
  speed: number; // design pixels per second (G27)
  size: number; // sprite size in design pixels (G26)
}

export const BASIC_ENEMY: EnemyConfig = {
  health: 100,
  speed: 80,
  size: 32,
};

// The test wave: one enemy type (the basic enemy), a fixed size and interval.
// No variety or scaling (G30).
export const WAVE_SIZE = 5;
export const SPAWN_INTERVAL_MS = 1000;
