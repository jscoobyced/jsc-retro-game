// Event names and payload types, defined once (A5, G13).

export type GameStatus = 'MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

export const HEALTH_CHANGED = 'health-changed' as const;
export const CURRENCY_CHANGED = 'currency-changed' as const;
export const WAVE_CHANGED = 'wave-changed' as const;
export const STATUS_CHANGED = 'status-changed' as const;
export const WAVE_STATE_CHANGED = 'wave-state-changed' as const;
export const TOWER_TYPE_SELECTED = 'tower-type-selected' as const;
export const TOWER_PLACED = 'tower-placed' as const;
export const TOWER_SELECTED = 'tower-selected' as const;
export const ENEMY_DAMAGED = 'enemy-damaged' as const;
export const ENEMY_DEFEATED = 'enemy-defeated' as const;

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

export type GameEventMap = {
  [HEALTH_CHANGED]: HealthChangedPayload;
  [CURRENCY_CHANGED]: CurrencyChangedPayload;
  [WAVE_CHANGED]: WaveChangedPayload;
  [STATUS_CHANGED]: StatusChangedPayload;
  [WAVE_STATE_CHANGED]: WaveStateChangedPayload;
  [TOWER_TYPE_SELECTED]: TowerTypeSelectedPayload;
  [TOWER_PLACED]: TowerPlacedPayload;
  [TOWER_SELECTED]: TowerSelectedPayload;
  [ENEMY_DAMAGED]: EnemyDamagedPayload;
  [ENEMY_DEFEATED]: EnemyDefeatedPayload;
};

export type GameListener<K extends keyof GameEventMap> = (payload: GameEventMap[K]) => void;
