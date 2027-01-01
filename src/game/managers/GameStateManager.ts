// The single source of truth for game state (G11–G15, G43).
// Pure TypeScript on purpose: no Phaser import, so unit tests run in Node (T1, A9).
import {
  CURRENCY_CHANGED,
  ENEMY_DAMAGED,
  ENEMY_DEFEATED,
  ENEMY_ESCAPED,
  HEALTH_CHANGED,
  STATUS_CHANGED,
  TOWER_PLACED,
  TOWER_SELECTED,
  TOWER_TYPE_SELECTED,
  TOWER_UPGRADED,
  WAVE_CHANGED,
  WAVE_COMPLETED,
  WAVE_STARTED,
  WAVE_STATE_CHANGED,
  type GameEventMap,
  type GameListener,
  type GameStatus,
  type PlacedTower,
  type WaveStateChangedPayload,
} from '../events/GameEvents.js';
import { STARTING_CURRENCY, STARTING_LIVES } from '../data/balance.js';
import { TOWER_TYPES, type TowerConfig } from '../data/tower.js';
import { WAVES } from '../data/waves.js';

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

// G12, G66: the exact initial state, one per game. A finished game restores
// exactly these values through reset().
const createInitialState = (): GameState => ({
  playerHealth: STARTING_LIVES,
  currency: STARTING_CURRENCY,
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
});

// G14, G63–G64: the terminal statuses — nothing gameplay-related happens.
// Exported so the scene's update() halt and the WaveManager's tick share it.
export const isTerminal = (status: GameStatus): boolean =>
  status === 'GAME_OVER' || status === 'VICTORY';

export class GameStateManager {
  private currentState: GameState = createInitialState();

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

  emit<K extends keyof GameEventMap>(event: K, payload: GameEventMap[K]): void {
    this.events.emit(event, payload);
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

  // G66: end the run — restore the exact initial state (G12) and announce it.
  // The scene returns the player to the main menu from there.
  reset(): void {
    this.currentState = createInitialState();
    this.events.emit(STATUS_CHANGED, {
      status: this.currentState.status,
      paused: this.currentState.paused,
    });
    // The restored values are changes too: announce each so listeners that
    // track a field (the T3 seam projections in main.ts update on every
    // change) leave the finished run's wave, wave-state, currency and lives
    // behind instead of projecting them after a reset (G66, G12).
    this.events.emit(WAVE_CHANGED, { wave: this.currentState.wave });
    this.events.emit(WAVE_STATE_CHANGED, this.waveState());
    this.events.emit(CURRENCY_CHANGED, { currency: this.currentState.currency });
    this.events.emit(HEALTH_CHANGED, { health: this.currentState.playerHealth });
  }

  // Starts the current wave (G33): a no-op while one is active or the game is
  // not PLAYING — never from a terminal status (G58), never as a duplicate.
  // The to-spawn count comes from the wave's definition (G54).
  startWave(): void {
    const s = this.currentState;
    if (s.waveActive || s.status !== 'PLAYING') return;
    const definition = WAVES[s.wave - 1];
    if (!definition) return;
    s.waveActive = true;
    s.enemiesToSpawn = definition.groups.reduce((sum, group) => sum + group.count, 0);
    this.events.emit(WAVE_STARTED, { wave: s.wave });
    this.events.emit(WAVE_STATE_CHANGED, this.waveState());
  }

  // Called by the spawner when an enemy leaves the entrance (G29, G13).
  enemySpawned(): void {
    this.currentState.enemiesToSpawn -= 1;
    this.currentState.activeEnemies += 1;
    this.events.emit(WAVE_STATE_CHANGED, this.waveState());
  }

  // Called when an enemy reaches the exit (G28, G13): the active count drops,
  // the escaped count rises, and the type's escape damage is taken from the
  // lives, clamped at zero (G61, G63). When the lives reach zero the status
  // becomes GAME_OVER — the terminal state wins over a wave this escape would
  // otherwise complete (G63).
  enemyEscaped(enemyId: number, escapeDamage: number): void {
    const s = this.currentState;
    s.activeEnemies -= 1;
    s.escapedEnemies += 1;
    s.playerHealth = Math.max(0, s.playerHealth - escapeDamage);
    this.events.emit(ENEMY_ESCAPED, { enemyId });
    this.events.emit(HEALTH_CHANGED, { health: s.playerHealth });
    if (s.playerHealth === 0 && !isTerminal(s.status)) {
      s.status = 'GAME_OVER';
      this.events.emit(STATUS_CHANGED, { status: s.status, paused: s.paused });
    }
    this.completeWaveIfResolved();
    this.events.emit(WAVE_STATE_CHANGED, this.waveState());
  }

  // G52, G13: a projectile's impact. Health lives on the entity (G11); the
  // state holds only counts, so this touches no state field.
  enemyDamaged(enemyId: number, health: number): void {
    this.events.emit(ENEMY_DAMAGED, { enemyId, health });
  }

  // G52, G28: the mirror of enemyEscaped for a defeated enemy — active −1,
  // defeated +1 — and the type's reward paid to the currency exactly once
  // (G60). A defeated enemy is never counted as escaped.
  enemyDefeated(enemyId: number, reward: number): void {
    const s = this.currentState;
    s.activeEnemies -= 1;
    s.defeatedEnemies += 1;
    this.addCurrency(reward); // G60: announced with CURRENCY_CHANGED
    this.completeWaveIfResolved();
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
    if (isTerminal(s.status)) return; // G63: placement input is ignored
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
    if (isTerminal(s.status)) return null; // G63: placement input is ignored
    if (!s.placementActive || s.selectedTowerType !== type) return null;
    const cost = this.costOf(type);
    if (!this.spend(cost)) return null; // G47: a purchase that would go below zero is refused
    const tower: PlacedTower = {
      id: s.placedTowers.length + 1,
      type,
      x,
      y,
      level: 1,
    };
    s.placedTowers = [...s.placedTowers, tower];
    s.selectedTowerType = null;
    s.placementActive = false;
    this.events.emit(TOWER_PLACED, { tower });
    this.events.emit(TOWER_TYPE_SELECTED, { type: null });
    return tower;
  }

  // G70–G73: the same transaction as placeTower (G44, G62) — the affordability
  // check, the deduction and the level advance are one atomic operation, so a
  // level never advances without its deduction and vice versa. Legal only
  // from PLAYING; an unknown tower, the max level (G70) or an unaffordable
  // cost (G73) is a silent no-op — nothing deducted, nothing emitted.
  // CURRENCY_CHANGED goes out before TOWER_UPGRADED, as with a purchase.
  upgradeTower(towerId: number): void {
    const s = this.currentState;
    if (s.status !== 'PLAYING') return;
    const tower = s.placedTowers.find((t) => t.id === towerId);
    if (!tower) return;
    const next = this.configOf(tower.type)?.upgradePath[tower.level - 1];
    if (!next) return; // G70: max level
    if (!this.spend(next.cost)) return; // G73: unaffordable
    const upgraded = { ...tower, level: tower.level + 1 };
    s.placedTowers = s.placedTowers.map((t) => (t.id === towerId ? upgraded : t));
    this.events.emit(TOWER_UPGRADED, { id: towerId, level: upgraded.level });
  }

  // G42, G43: select a placed tower, or null to dismiss. A duplicate
  // selection emits nothing.
  selectTower(id: number | null): void {
    const s = this.currentState;
    if (id === s.selectedTowerId) return;
    s.selectedTowerId = id;
    this.events.emit(TOWER_SELECTED, { id });
  }

  // G62: the economy is the manager itself — no module outside it mutates
  // the currency. Non-positive or invalid amounts are rejected.
  addCurrency(amount: number): void {
    if (!Number.isFinite(amount) || amount <= 0) return;
    this.currentState.currency += amount;
    this.events.emit(CURRENCY_CHANGED, { currency: this.currentState.currency });
  }

  canAfford(amount: number): boolean {
    return this.currentState.currency >= amount;
  }

  // Atomic: the affordability check and the deduction are one operation, so
  // a purchase that would take the currency below zero is refused (G44, G47).
  spend(amount: number): boolean {
    if (!Number.isFinite(amount) || amount <= 0) return false;
    if (this.currentState.currency < amount) return false;
    this.currentState.currency -= amount;
    this.events.emit(CURRENCY_CHANGED, { currency: this.currentState.currency });
    return true;
  }

  // G31, G57: a wave is resolved only while it is active and its to-spawn and
  // active counts are both zero. The terminal state wins: a wave abandoned by
  // GAME_OVER is not completed (G63). On a normal completion the wave number
  // advances with WAVE_COMPLETED, or the last definition flips to VICTORY
  // (G58, G64).
  private completeWaveIfResolved(): void {
    const s = this.currentState;
    if (!s.waveActive || s.enemiesToSpawn !== 0 || s.activeEnemies !== 0) return;
    if (isTerminal(s.status)) return;
    s.waveActive = false;
    if (s.wave === WAVES.length) {
      s.status = 'VICTORY';
      this.events.emit(STATUS_CHANGED, { status: s.status, paused: s.paused });
      return;
    }
    s.wave += 1;
    this.events.emit(WAVE_COMPLETED, { wave: s.wave - 1 });
    this.events.emit(WAVE_CHANGED, { wave: s.wave });
  }

  // G36: the cost always comes from the tower's data configuration. No type
  // outside the configuration exists this phase, so a missing one costs 0 —
  // its failure, if any, is the placement rules' job, not the funds guard's.
  private costOf(type: string): number {
    return this.configOf(type)?.cost ?? 0;
  }

  private configOf(type: string): TowerConfig | undefined {
    return TOWER_TYPES.find((c) => c.id === type);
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
