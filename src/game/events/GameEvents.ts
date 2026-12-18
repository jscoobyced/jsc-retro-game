// Event names and payload types, defined once (A5, G13).

export type GameStatus = 'MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

export const HEALTH_CHANGED = 'health-changed' as const;
export const CURRENCY_CHANGED = 'currency-changed' as const;
export const WAVE_CHANGED = 'wave-changed' as const;
export const STATUS_CHANGED = 'status-changed' as const;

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

export type GameEventMap = {
  [HEALTH_CHANGED]: HealthChangedPayload;
  [CURRENCY_CHANGED]: CurrencyChangedPayload;
  [WAVE_CHANGED]: WaveChangedPayload;
  [STATUS_CHANGED]: StatusChangedPayload;
};

export type GameListener<K extends keyof GameEventMap> = (payload: GameEventMap[K]) => void;
