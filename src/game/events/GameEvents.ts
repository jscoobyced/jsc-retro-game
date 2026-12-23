// Event names and payload types, defined once (A5, G13).

export type GameStatus = 'MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER' | 'VICTORY';

export const HEALTH_CHANGED = 'health-changed' as const;
export const CURRENCY_CHANGED = 'currency-changed' as const;
export const WAVE_CHANGED = 'wave-changed' as const;
export const STATUS_CHANGED = 'status-changed' as const;
export const WAVE_STATE_CHANGED = 'wave-state-changed' as const;
export const TOWER_TYPE_SELECTED = 'tower-type-selected' as const;
export const TOWER_PLACED = 'tower-placed' as const;
export const TOWER_SELECTED = 'tower-selected' as const;
export const TOWER_UPGRADED = 'tower-upgraded' as const;
export const ENEMY_DAMAGED = 'enemy-damaged' as const;
export const ENEMY_DEFEATED = 'enemy-defeated' as const;
export const ENEMY_ESCAPED = 'enemy-escaped' as const;
export const ENEMY_TYPE_FIRST_SPAWNED = 'enemy-type-first-spawned' as const;
export const WAVE_STARTED = 'wave-started' as const;
export const WAVE_COMPLETED = 'wave-completed' as const;

export interface HealthChangedPayload {
  health: number;
}

export interface CurrencyChangedPayload {
  currency: number;
}

export interface WaveChangedPayload {
  wave: number;
}

export interface StatusChangedPayload {
  status: GameStatus;
  paused: boolean;
}

// The five wave fields (G11) travel together so listeners never see a
// half-updated wave state (G13).
export interface WaveStateChangedPayload {
  waveActive: boolean;
  activeEnemies: number;
  enemiesToSpawn: number;
  escapedEnemies: number;
  defeatedEnemies: number; // G52
}

// G52: combat events, each emitted exactly once per impact / defeat.
export interface EnemyDamagedPayload {
  enemyId: number;
  health: number;
}

export interface EnemyDefeatedPayload {
  enemyId: number;
}

// G61: the id of the enemy that escaped (lives were taken, G63).
export interface EnemyEscapedPayload {
  enemyId: number;
}

// G81: the id of the enemy type that spawned for the first time in this run.
// Exactly one emission per type per run, never for the basic enemy.
export interface EnemyTypeFirstSpawnedPayload {
  type: string;
}

// G13, G33, G58: the wave number that starts, and the wave number that just
// completed.
export interface WaveStartedPayload {
  wave: number;
}

export interface WaveCompletedPayload {
  wave: number;
}

// A placed tower's data in the state (G43). As with the enemies (G29), the
// live Tower object lives in the scene; the state holds this data.
export interface PlacedTower {
  id: number;
  type: string;
  x: number;
  y: number;
  level: number;
}

export interface TowerTypeSelectedPayload {
  type: string | null;
}

export interface TowerPlacedPayload {
  tower: PlacedTower;
}

// The id suffices; listeners read the tower's data from the state (G43).
export interface TowerSelectedPayload {
  id: number | null;
}

// G71: the tower that just upgraded and its new level. CURRENCY_CHANGED
// (the deduction) always goes out before this event.
export interface TowerUpgradedPayload {
  id: number;
  level: number;
}

export type GameEventMap = {
  [HEALTH_CHANGED]: HealthChangedPayload;
  [CURRENCY_CHANGED]: CurrencyChangedPayload;
  [WAVE_CHANGED]: WaveChangedPayload;
  [STATUS_CHANGED]: StatusChangedPayload;
  [WAVE_STATE_CHANGED]: WaveStateChangedPayload;
  [TOWER_TYPE_SELECTED]: TowerTypeSelectedPayload;
  [TOWER_PLACED]: TowerPlacedPayload;
  [TOWER_SELECTED]: TowerSelectedPayload;
  [TOWER_UPGRADED]: TowerUpgradedPayload;
  [ENEMY_DAMAGED]: EnemyDamagedPayload;
  [ENEMY_DEFEATED]: EnemyDefeatedPayload;
  [ENEMY_ESCAPED]: EnemyEscapedPayload;
  [ENEMY_TYPE_FIRST_SPAWNED]: EnemyTypeFirstSpawnedPayload;
  [WAVE_STARTED]: WaveStartedPayload;
  [WAVE_COMPLETED]: WaveCompletedPayload;
};

export type GameListener<K extends keyof GameEventMap> = (payload: GameEventMap[K]) => void;
