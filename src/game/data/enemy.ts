// G25, G59: the basic enemy, pure data (A4) — separate from the Enemy's
// behavior and the wave definitions' timing (G54).

export interface EnemyConfig {
  id: string; // named by the wave definitions' groups (G54)
  health: number;
  speed: number; // design pixels per second (G27)
  size: number; // sprite size in design pixels (G26)
  reward: number; // currency a defeat of this type pays (G60)
  escapeDamage: number; // lives an escape of this type costs (G61)
}

export const BASIC_ENEMY: EnemyConfig = {
  id: 'basic',
  health: 100,
  speed: 80,
  size: 32,
  reward: 10,
  escapeDamage: 10,
};

// Every enemy type (G25). This phase: the basic enemy only (G55).
export const ENEMY_TYPES: EnemyConfig[] = [BASIC_ENEMY];
