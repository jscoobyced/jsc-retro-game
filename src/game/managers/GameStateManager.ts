// The single source of truth for game state (G11–G15, G43).
// Pure TypeScript on purpose: no Phaser import, so unit tests run in Node (T1, A9).
import {
  CURRENCY_CHANGED,
  ENEMY_DAMAGED,
  ENEMY_DEFEATED,
  STATUS_CHANGED,
  TOWER_PLACED,
  TOWER_SELECTED,
  TOWER_TYPE_SELECTED,
  WAVE_CHANGED,
  WAVE_STATE_CHANGED,
  type GameEventMap,
  type GameListener,
  type GameStatus,
  type PlacedTower,
  type WaveStateChangedPayload,
} from '../events/GameEvents.js';
import { WAVE_SIZE } from '../data/enemy.js';
import { TOWER_TYPES } from '../data/tower.js';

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
  defeatedEnemies: number; // G52
  placedTowers: PlacedTower[];
  selectedTowerType: string | null;
  selectedTowerId: number | null;
  placementActive: boolean;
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
    defeatedEnemies: 0,
    placedTowers: [],
    selectedTowerType: null,
    selectedTowerId: null,
    placementActive: false,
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

  // G52, G13: a projectile's impact. Health lives on the entity (G11); the
  // state holds only counts, so this touches no state field.
  enemyDamaged(enemyId: number, health: number): void {
    this.events.emit(ENEMY_DAMAGED, { enemyId, health });
  }

  // G52, G28: the mirror of enemyEscaped for a defeated enemy — active −1,
  // defeated +1 — then the same completion check (G31). A defeated enemy is
  // never counted as escaped.
  enemyDefeated(enemyId: number): void {
    this.currentState.activeEnemies -= 1;
    this.currentState.defeatedEnemies += 1;
    if (this.currentState.enemiesToSpawn === 0 && this.currentState.activeEnemies === 0) {
      this.currentState.waveActive = false;
      this.currentState.wave += 1;
      this.events.emit(WAVE_CHANGED, { wave: this.currentState.wave });
    }
    this.events.emit(ENEMY_DEFEATED, { enemyId });
    this.events.emit(WAVE_STATE_CHANGED, this.waveState());
  }

  // G39, G43: enter or leave placement mode. A re-select of the active type
  // toggles it off; null cancels. A null while nothing is selected is a
  // silent no-op. The scene keeps placement mode and placed-tower selection
  // exclusive; the manager does not enforce that invariant.
  // G45: an unaffordable type is rejected before anything else — a silent
  // no-op, no event, no state change. This check is the single enforcement
  // point every caller goes through; null still cancels.
  selectTowerType(type: string | null): void {
    const s = this.currentState;
    if (type !== null && s.currency < this.costOf(type)) return;
    const next = type !== null && type === s.selectedTowerType ? null : type;
    if (next === s.selectedTowerType) return;
    s.selectedTowerType = next;
    s.placementActive = next !== null;
    this.events.emit(TOWER_TYPE_SELECTED, { type: next });
  }

  // G41, G43: record a placed tower. A no-op returning null unless placement
  // is active for that type. Emits TOWER_PLACED and then TOWER_TYPE_SELECTED
  // (none) so a single panel listener handles every placement exit.
  // G44, G46: placing is a purchase — funds are re-validated at the moment of
  // purchase, and the deduction and the tower's creation happen in this one
  // operation. CURRENCY_CHANGED goes out before TOWER_PLACED so the HUD and
  // the currency seam update before the tower appears.
  placeTower(type: string, x: number, y: number): PlacedTower | null {
    const s = this.currentState;
    if (!s.placementActive || s.selectedTowerType !== type) return null;
    const cost = this.costOf(type);
    if (s.currency < cost) return null; // G47: a purchase that would go below zero is refused
    const tower: PlacedTower = {
      id: s.placedTowers.length + 1,
      type,
      x,
      y,
      level: 1,
    };
    s.currency -= cost;
    s.placedTowers = [...s.placedTowers, tower];
    s.selectedTowerType = null;
    s.placementActive = false;
    this.events.emit(CURRENCY_CHANGED, { currency: s.currency });
    this.events.emit(TOWER_PLACED, { tower });
    this.events.emit(TOWER_TYPE_SELECTED, { type: null });
    return tower;
  }

  // G42, G43: select a placed tower, or null to dismiss. A duplicate
  // selection emits nothing.
  selectTower(id: number | null): void {
    const s = this.currentState;
    if (id === s.selectedTowerId) return;
    s.selectedTowerId = id;
    this.events.emit(TOWER_SELECTED, { id });
  }

  // G36: the cost always comes from the tower's data configuration. No type
  // outside the configuration exists this phase, so a missing one costs 0 —
  // its failure, if any, is the placement rules' job, not the funds guard's.
  private costOf(type: string): number {
    return TOWER_TYPES.find((c) => c.id === type)?.cost ?? 0;
  }

  private waveState(): WaveStateChangedPayload {
    const s = this.currentState;
    return {
      waveActive: s.waveActive,
      activeEnemies: s.activeEnemies,
      enemiesToSpawn: s.enemiesToSpawn,
      escapedEnemies: s.escapedEnemies,
      defeatedEnemies: s.defeatedEnemies,
    };
  }
}
