// The single source of truth for game state (G11–G15).
// Pure TypeScript on purpose: no Phaser import, so unit tests run in Node (T1, A9).
import {
  STATUS_CHANGED,
  type GameEventMap,
  type GameListener,
  type GameStatus,
} from '../events/GameEvents.js';

export interface GameState {
  playerHealth: number;
  currency: number;
  wave: number;
  status: GameStatus;
  paused: boolean;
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
}
