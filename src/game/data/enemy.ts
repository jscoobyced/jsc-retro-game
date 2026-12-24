// G25, G59, G76: the enemy roster, pure data (A4) — separate from the Enemy's
// behavior and the wave definitions' timing (G54). The concrete values are
// initial placeholders for testing, not final balance decisions (G76).

export interface EnemyConfig {
  id: string; // named by the wave definitions' groups (G54)
  name: string; // the display name (the new-enemy banner, G81)
  health: number;
  speed: number; // design pixels per second (G27)
  size: number; // sprite size in design pixels (G26)
  reward: number; // currency a defeat of this type pays (G60)
  escapeDamage: number; // lives an escape of this type costs (G61)
  armor: number; // flat per-hit damage reduction (G77)
  // G78, G82: the walk animation's key in the asset catalog (A11) — what the
  // Enemy plays while it advances, flipping the texture on leftward travel.
  sprite: string;
}

export const BASIC_ENEMY: EnemyConfig = {
  id: 'basic',
  name: 'Basic Enemy',
  health: 100,
  speed: 80,
  size: 32,
  reward: 10,
  escapeDamage: 10,
  armor: 0,
  sprite: 'basic-walk',
};

export const RUNNER_ENEMY: EnemyConfig = {
  id: 'runner',
  name: 'Runner',
  health: 40,
  speed: 160,
  size: 32,
  reward: 8,
  escapeDamage: 8,
  armor: 0,
  sprite: 'runner-walk',
};

export const BRUTE_ENEMY: EnemyConfig = {
  id: 'brute',
  name: 'Brute',
  health: 400,
  speed: 40,
  size: 32,
  reward: 30,
  escapeDamage: 25,
  armor: 50,
  sprite: 'brute-walk',
};

export const SWARM_ENEMY: EnemyConfig = {
  id: 'swarm',
  name: 'Swarm',
  health: 20,
  speed: 100,
  size: 32,
  reward: 4,
  escapeDamage: 4,
  armor: 0,
  sprite: 'swarm-walk',
};

// Every enemy type (G25, G76), in introduction order: the basic enemy the
// player starts with, then runner, brute, swarm — the order waves 2–4
// introduce them (G80).
export const ENEMY_TYPES: EnemyConfig[] = [BASIC_ENEMY, RUNNER_ENEMY, BRUTE_ENEMY, SWARM_ENEMY];

// G77: the damage a hit deals — the raw damage minus the armor, floored at
// zero, so no hit ever deals negative damage and a hit at or below the armor
// blocks. One pure function; every damage path runs through it.
export const damageDealt = (raw: number, armor: number): number => Math.max(raw - armor, 0);
