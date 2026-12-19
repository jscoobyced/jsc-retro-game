// The single source of truth for game state (G11–G15).
// Pure TypeScript on purpose: no Phaser import, so unit tests run in Node (T1, A9).
import {
  STATUS_CHANGED,
  WAVE_CHANGED,
  WAVE_STATE_CHANGED,
  type GameEventMap,
  type GameListener,
  type GameStatus,
  type WaveStateChangedPayload,
} from '../events/GameEvents.js';
import { WAVE_SIZE } from '../data/enemy.js';

export interface GameState {
  playerHealth: number;
  currency: number;
  wave: number;
  status: GameStatus;
  paused: boolean;
  waveActive: boolean;
  activeEnemies: number;
  enemiesToSpawn: number;
  escapedEnemies: number;
}

// GameListener<never> accepts any event's listener (never is the bottom of the
// payload types); the one `as never` in emit is the only unsound point.
class Emitter {
  private readonly listeners = new Map<keyof GameEventMap, GameListener<never>[]>();

  on<K extends keyof GameEventMap>(event: K, listener: GameListener<K>): void {
    const list = this.listeners.get(event) ?? [];
    this.listeners.set(event, [...list, listener]);
  }

  off<K extends keyof GameEventMap>(event: K, listener: GameListener<K>): void {
    const list = this.listeners.get(event);
    if (list) {
      this.listeners.set(
        event,
        list.filter((l) => l !== listener),
      );
    }
  }

  emit<K extends keyof GameEventMap>(event: K, payload: GameEventMap[K]): void {
    this.listeners
      .get(event)
      ?.slice()
      .forEach((listener) => listener(payload as never));
  }
}

export class GameStateManager {
  private currentState: GameState = {
    playerHealth: 100,
    currency: 100,
    wave: 1,
    status: 'MENU',
    paused: false,
    waveActive: false,
    activeEnemies: 0,
    enemiesToSpawn: 0,
    escapedEnemies: 0,
  };

  private readonly events = new Emitter();

  get state(): Readonly<GameState> {
    return this.currentState;
  }

  on<K extends keyof GameEventMap>(event: K, listener: GameListener<K>): void {
    this.events.on(event, listener);
  }

  off<K extends keyof GameEventMap>(event: K, listener: GameListener<K>): void {
    this.events.off(event, listener);
  }

  // Legal only from MENU (G14).
  start(): void {
    if (this.currentState.status !== 'MENU') return;
    this.currentState.status = 'PLAYING';
    this.currentState.paused = false;
    this.events.emit(STATUS_CHANGED, {
      status: this.currentState.status,
      paused: this.currentState.paused,
    });
  }

  // Legal only from PLAYING (G14).
  pause(): void {
    if (this.currentState.status !== 'PLAYING') return;
    this.currentState.status = 'PAUSED';
    this.currentState.paused = true;
    this.events.emit(STATUS_CHANGED, {
      status: this.currentState.status,
      paused: this.currentState.paused,
    });
  }

  // Legal only from PAUSED (G14).
  resume(): void {
    if (this.currentState.status !== 'PAUSED') return;
    this.currentState.status = 'PLAYING';
    this.currentState.paused = false;
    this.events.emit(STATUS_CHANGED, {
      status: this.currentState.status,
      paused: this.currentState.paused,
    });
  }

  // Starts the test wave (G33): a no-op while one is active.
  startWave(): void {
    if (this.currentState.waveActive) return;
    this.currentState.waveActive = true;
    this.currentState.enemiesToSpawn = WAVE_SIZE;
    this.events.emit(WAVE_STATE_CHANGED, this.waveState());
  }

  // Called by the spawner when an enemy leaves the entrance (G29, G13).
  enemySpawned(): void {
    this.currentState.enemiesToSpawn -= 1;
    this.currentState.activeEnemies += 1;
    this.events.emit(WAVE_STATE_CHANGED, this.waveState());
  }

  // Called when an enemy reaches the exit (G28, G13). When the to-spawn
  // count and the active count both reach zero the wave completes (G31).
  enemyEscaped(): void {
    this.currentState.activeEnemies -= 1;
    this.currentState.escapedEnemies += 1;
    if (this.currentState.enemiesToSpawn === 0 && this.currentState.activeEnemies === 0) {
      this.currentState.waveActive = false;
      this.currentState.wave += 1;
      this.events.emit(WAVE_CHANGED, { wave: this.currentState.wave });
    }
    this.events.emit(WAVE_STATE_CHANGED, this.waveState());
  }

  private waveState(): WaveStateChangedPayload {
    const s = this.currentState;
    return {
      waveActive: s.waveActive,
      activeEnemies: s.activeEnemies,
      enemiesToSpawn: s.enemiesToSpawn,
      escapedEnemies: s.escapedEnemies,
    };
  }
}
