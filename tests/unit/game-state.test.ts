import { describe, expect, it } from 'vitest';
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
  type WaveStateChangedPayload,
} from '../../src/game/events/GameEvents.js';
import { GameStateManager } from '../../src/game/managers/GameStateManager.js';
import { STARTING_CURRENCY, STARTING_LIVES } from '../../src/game/data/balance.js';
import { WAVES } from '../../src/game/data/waves.js';

const INITIAL = {
  playerHealth: 100,
  currency: 100,
  wave: 1,
  status: 'MENU' as const,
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

type StatusEvents = GameEventMap[typeof STATUS_CHANGED][];

describe('GameStateManager', () => {
  it('has the initial values, from the data modules (G12)', () => {
    const manager = new GameStateManager();
    expect(manager.state).toEqual(INITIAL);
    expect(STARTING_LIVES).toBe(INITIAL.playerHealth);
    expect(STARTING_CURRENCY).toBe(INITIAL.currency);
  });

  it('start() moves MENU to PLAYING and emits STATUS_CHANGED (G13, G14)', () => {
    const manager = new GameStateManager();
    const events: StatusEvents = [];
    manager.on(STATUS_CHANGED, (payload) => events.push(payload));

    manager.start();

    expect(manager.state.status).toBe('PLAYING');
    expect(manager.state.paused).toBe(false);
    expect(events).toEqual([{ status: 'PLAYING', paused: false }]);
  });

  it('pause() is legal only from PLAYING (G14)', () => {
    const manager = new GameStateManager();
    const events: StatusEvents = [];
    manager.on(STATUS_CHANGED, (payload) => events.push(payload));
    manager.start();

    manager.pause();

    expect(manager.state.status).toBe('PAUSED');
    expect(manager.state.paused).toBe(true);
    expect(events).toEqual([
      { status: 'PLAYING', paused: false },
      { status: 'PAUSED', paused: true },
    ]);
  });

  it('resume() is legal only from PAUSED (G14)', () => {
    const manager = new GameStateManager();
    manager.start();
    manager.pause();

    manager.resume();

    expect(manager.state.status).toBe('PLAYING');
    expect(manager.state.paused).toBe(false);
  });

  it('illegal transitions leave the state unchanged and emit nothing (G14)', () => {
    const manager = new GameStateManager();
    const events: StatusEvents = [];
    manager.on(STATUS_CHANGED, (payload) => events.push(payload));

    manager.pause(); // from MENU
    manager.resume(); // from MENU
    manager.start(); // from MENU: legal
    manager.start(); // from PLAYING: double start
    manager.pause(); // from PLAYING: legal
    manager.pause(); // from PAUSED
    manager.resume(); // from PAUSED: legal
    manager.resume(); // from PLAYING
    manager.start(); // from PLAYING

    expect(manager.state).toEqual({ ...INITIAL, status: 'PLAYING' });
    expect(events).toEqual([
      { status: 'PLAYING', paused: false },
      { status: 'PAUSED', paused: true },
      { status: 'PLAYING', paused: false },
    ]);
  });

  it('transitions never touch health, currency or wave (G10)', () => {
    const manager = new GameStateManager();
    manager.start();
    manager.pause();
    manager.resume();

    expect(manager.state.playerHealth).toBe(100);
    expect(manager.state.currency).toBe(100);
    expect(manager.state.wave).toBe(1);
  });

  it('off() removes a listener so restarts never register duplicates (A5)', () => {
    const manager = new GameStateManager();
    let calls = 0;
    const listener = () => {
      calls += 1;
    };
    manager.on(STATUS_CHANGED, listener);
    manager.off(STATUS_CHANGED, listener);
    manager.off(CURRENCY_CHANGED, listener); // never registered: must be a no-op

    manager.start();

    expect(calls).toBe(0);
  });
});

describe('wave state (G11–G13, G31, G33, G54, G58)', () => {
  it('startWave() activates the wave, sets the to-spawn count from the wave 1 definition, and fires WAVE_STARTED (G33, G54)', () => {
    const manager = new GameStateManager();
    const waveEvents: WaveStateChangedPayload[] = [];
    const startedEvents: GameEventMap[typeof WAVE_STARTED][] = [];
    manager.on(WAVE_STATE_CHANGED, (payload) => waveEvents.push(payload));
    manager.on(WAVE_STARTED, (payload) => startedEvents.push(payload));
    manager.start();

    manager.startWave();

    expect(manager.state.waveActive).toBe(true);
    expect(manager.state.enemiesToSpawn).toBe(5); // the wave 1 definition (G30)
    expect(startedEvents).toEqual([{ wave: 1 }]);
    expect(waveEvents).toEqual([
      {
        waveActive: true,
        activeEnemies: 0,
        enemiesToSpawn: 5,
        escapedEnemies: 0,
        defeatedEnemies: 0,
      },
    ]);
  });

  it('startWave() is a no-op from a non-PLAYING status (G58)', () => {
    const manager = new GameStateManager();
    const waveEvents: WaveStateChangedPayload[] = [];
    manager.on(WAVE_STATE_CHANGED, (payload) => waveEvents.push(payload));

    manager.startWave(); // from MENU: the game is not PLAYING

    expect(manager.state.waveActive).toBe(false);
    expect(manager.state.enemiesToSpawn).toBe(0);
    expect(waveEvents).toEqual([]);
  });

  it('a second startWave() while a wave is active does nothing (G33)', () => {
    const manager = new GameStateManager();
    manager.start();
    const waveEvents: WaveStateChangedPayload[] = [];
    manager.on(WAVE_STATE_CHANGED, (payload) => waveEvents.push(payload));

    manager.startWave();
    manager.enemySpawned(); // to-spawn 4, active 1
    manager.startWave(); // duplicate: must be a no-op

    expect(manager.state.enemiesToSpawn).toBe(4);
    expect(manager.state.activeEnemies).toBe(1);
    expect(waveEvents).toHaveLength(2); // only the first start emitted
  });

  it('enemySpawned() and enemyEscaped() keep the five fields in step (G13)', () => {
    const manager = new GameStateManager();
    manager.start();
    manager.startWave();
    manager.enemySpawned();
    expect(manager.state).toMatchObject({ activeEnemies: 1, enemiesToSpawn: 4 });

    manager.enemyEscaped(1, 10);
    expect(manager.state).toMatchObject({
      activeEnemies: 0,
      enemiesToSpawn: 4,
      escapedEnemies: 1,
      playerHealth: 90, // G61: the escape took the damage
    });
  });

  it('completion: to-spawn 0 and no active enemies marks the wave inactive and increments the wave (G31)', () => {
    const manager = new GameStateManager();
    const waveEvents: WaveStateChangedPayload[] = [];
    const waveNumberEvents: GameEventMap[typeof WAVE_CHANGED][] = [];
    const completedEvents: GameEventMap[typeof WAVE_COMPLETED][] = [];
    manager.on(WAVE_STATE_CHANGED, (payload) => waveEvents.push(payload));
    manager.on(WAVE_CHANGED, (payload) => waveNumberEvents.push(payload));
    manager.on(WAVE_COMPLETED, (payload) => completedEvents.push(payload));
    manager.start();

    manager.startWave();
    manager.enemySpawned();
    manager.enemySpawned();
    manager.enemyEscaped(1, 10); // not done: to-spawn 3, active 1
    manager.enemyEscaped(2, 10); // not done: to-spawn 3, active 0
    manager.enemySpawned();
    manager.enemySpawned();
    manager.enemySpawned(); // to-spawn 0, active 3
    manager.enemyEscaped(3, 10);
    manager.enemyEscaped(4, 10);
    manager.enemyEscaped(5, 10); // to-spawn 0, active 0 → completion

    expect(manager.state.waveActive).toBe(false);
    expect(manager.state.wave).toBe(2);
    expect(manager.state.escapedEnemies).toBe(5);
    expect(manager.state.playerHealth).toBe(50); // 5 escapes × 10 (G61)
    expect(completedEvents).toEqual([{ wave: 1 }]);
    expect(waveNumberEvents).toEqual([{ wave: 2 }]);
    // the final WAVE_STATE_CHANGED reports the completed wave
    expect(waveEvents.at(-1)).toEqual({
      waveActive: false,
      activeEnemies: 0,
      enemiesToSpawn: 0,
      escapedEnemies: 5,
      defeatedEnemies: 0,
    });
  });

  it('an escaped enemy before a wave does not complete one (G31, unhappy path)', () => {
    const manager = new GameStateManager();
    const waveNumberEvents: GameEventMap[typeof WAVE_CHANGED][] = [];
    manager.on(WAVE_CHANGED, (payload) => waveNumberEvents.push(payload));

    manager.enemyEscaped(1, 10); // no wave active: to-spawn 0, active 0 → looks complete

    // The wave number must not increment for an escape outside a wave.
    expect(waveNumberEvents).toEqual([]);
    expect(manager.state).toMatchObject({ waveActive: false, wave: 1 });
  });

  it('enemyDamaged() emits ENEMY_DAMAGED once per impact with the id and health, and touches no state field (G52, G13)', () => {
    const manager = new GameStateManager();
    const damagedEvents: GameEventMap[typeof ENEMY_DAMAGED][] = [];
    const waveEvents: WaveStateChangedPayload[] = [];
    manager.on(ENEMY_DAMAGED, (payload) => damagedEvents.push(payload));
    manager.on(WAVE_STATE_CHANGED, (payload) => waveEvents.push(payload));

    const before = { ...manager.state, placedTowers: [...manager.state.placedTowers] };
    manager.enemyDamaged(3, 80);
    manager.enemyDamaged(3, 60);

    expect(damagedEvents).toEqual([
      { enemyId: 3, health: 80 },
      { enemyId: 3, health: 60 },
    ]);
    expect(waveEvents).toEqual([]); // damage is not a wave-state change
    expect(manager.state).toEqual(before); // health lives on the entity, not the state
  });

  it('enemyDefeated() decrements active, increments defeated, pays the reward, and emits ENEMY_DEFEATED once (G52, G60, G13)', () => {
    const manager = new GameStateManager();
    const defeatedEvents: GameEventMap[typeof ENEMY_DEFEATED][] = [];
    const currencyEvents: GameEventMap[typeof CURRENCY_CHANGED][] = [];
    const waveEvents: WaveStateChangedPayload[] = [];
    manager.on(ENEMY_DEFEATED, (payload) => defeatedEvents.push(payload));
    manager.on(CURRENCY_CHANGED, (payload) => currencyEvents.push(payload));
    manager.on(WAVE_STATE_CHANGED, (payload) => waveEvents.push(payload));
    manager.start();

    manager.startWave();
    manager.enemySpawned();
    manager.enemySpawned(); // active 2, to-spawn 3
    manager.enemyDefeated(1, 10);

    expect(manager.state.activeEnemies).toBe(1);
    expect(manager.state.defeatedEnemies).toBe(1);
    expect(manager.state.escapedEnemies).toBe(0);
    expect(manager.state.currency).toBe(110); // G60: the reward was paid
    expect(defeatedEvents).toEqual([{ enemyId: 1 }]);
    expect(currencyEvents).toEqual([{ currency: 110 }]);
    // the five-field payload travels with the defeat
    expect(waveEvents.at(-1)).toEqual({
      waveActive: true,
      activeEnemies: 1,
      enemiesToSpawn: 3,
      escapedEnemies: 0,
      defeatedEnemies: 1,
    });
  });

  it('the wave completes on defeats alone: inactive, wave +1, WAVE_COMPLETED and WAVE_CHANGED (G31, G52)', () => {
    const manager = new GameStateManager();
    const waveEvents: WaveStateChangedPayload[] = [];
    const waveNumberEvents: GameEventMap[typeof WAVE_CHANGED][] = [];
    const completedEvents: GameEventMap[typeof WAVE_COMPLETED][] = [];
    const defeatedEvents: GameEventMap[typeof ENEMY_DEFEATED][] = [];
    manager.on(WAVE_STATE_CHANGED, (payload) => waveEvents.push(payload));
    manager.on(WAVE_CHANGED, (payload) => waveNumberEvents.push(payload));
    manager.on(WAVE_COMPLETED, (payload) => completedEvents.push(payload));
    manager.on(ENEMY_DEFEATED, (payload) => defeatedEvents.push(payload));
    manager.start();

    manager.startWave();
    for (let i = 0; i < 5; i += 1) manager.enemySpawned(); // to-spawn 0, active 5
    for (let i = 1; i <= 5; i += 1) manager.enemyDefeated(i, 10);

    expect(manager.state.waveActive).toBe(false);
    expect(manager.state.wave).toBe(2);
    expect(manager.state.defeatedEnemies).toBe(5);
    expect(manager.state.escapedEnemies).toBe(0);
    expect(manager.state.currency).toBe(150); // 5 bounties of 10 (G60)
    expect(defeatedEvents).toHaveLength(5);
    expect(completedEvents).toEqual([{ wave: 1 }]);
    expect(waveNumberEvents).toEqual([{ wave: 2 }]);
    expect(waveEvents.at(-1)).toEqual({
      waveActive: false,
      activeEnemies: 0,
      enemiesToSpawn: 0,
      escapedEnemies: 0,
      defeatedEnemies: 5,
    });
  });
});

describe('economy (G62)', () => {
  it('addCurrency() raises the balance and announces CURRENCY_CHANGED', () => {
    const manager = new GameStateManager();
    const events: GameEventMap[typeof CURRENCY_CHANGED][] = [];
    manager.on(CURRENCY_CHANGED, (payload) => events.push(payload));

    manager.addCurrency(10);

    expect(manager.state.currency).toBe(110);
    expect(events).toEqual([{ currency: 110 }]);
  });

  it('spend() deducts once and announces CURRENCY_CHANGED', () => {
    const manager = new GameStateManager();
    const events: GameEventMap[typeof CURRENCY_CHANGED][] = [];
    manager.on(CURRENCY_CHANGED, (payload) => events.push(payload));

    expect(manager.spend(50)).toBe(true);

    expect(manager.state.currency).toBe(50);
    expect(events).toEqual([{ currency: 50 }]);
  });

  it('spend() refuses an amount above the balance: no deduction, no event (G44, G47)', () => {
    const manager = new GameStateManager();
    const events: GameEventMap[typeof CURRENCY_CHANGED][] = [];
    manager.on(CURRENCY_CHANGED, (payload) => events.push(payload));

    expect(manager.spend(101)).toBe(false);
    expect(manager.spend(50)).toBe(true);
    expect(manager.spend(51)).toBe(false); // 50 left: still refused

    expect(manager.state.currency).toBe(50);
    expect(events).toEqual([{ currency: 50 }]);
  });

  it('spend() and addCurrency() reject non-positive and invalid amounts (G62)', () => {
    const manager = new GameStateManager();
    const events: GameEventMap[typeof CURRENCY_CHANGED][] = [];
    manager.on(CURRENCY_CHANGED, (payload) => events.push(payload));

    expect(manager.spend(0)).toBe(false);
    expect(manager.spend(-5)).toBe(false);
    expect(manager.spend(Number.NaN)).toBe(false);
    manager.addCurrency(0);
    manager.addCurrency(-5);
    manager.addCurrency(Number.NaN);

    expect(manager.state.currency).toBe(100);
    expect(events).toEqual([]);
  });

  it('canAfford() compares against the balance', () => {
    const manager = new GameStateManager();
    expect(manager.canAfford(100)).toBe(true);
    expect(manager.canAfford(101)).toBe(false);
    manager.spend(50);
    expect(manager.canAfford(50)).toBe(true);
    expect(manager.canAfford(51)).toBe(false);
  });
});

describe('outcomes (G59–G61)', () => {
  it('a defeat pays the reward exactly once, announced once (G60)', () => {
    const manager = new GameStateManager();
    const currencyEvents: GameEventMap[typeof CURRENCY_CHANGED][] = [];
    manager.on(CURRENCY_CHANGED, (payload) => currencyEvents.push(payload));
    manager.start();
    manager.startWave();
    manager.enemySpawned();

    manager.enemyDefeated(1, 10);

    // one reward of exactly the type's value, announced with one CURRENCY_CHANGED
    expect(manager.state.defeatedEnemies).toBe(1);
    expect(currencyEvents).toEqual([{ currency: 110 }]);
  });

  it('an escape pays no currency, takes the damage exactly once, and fires ENEMY_ESCAPED (G61)', () => {
    const manager = new GameStateManager();
    const escapedEvents: GameEventMap[typeof ENEMY_ESCAPED][] = [];
    const healthEvents: GameEventMap[typeof HEALTH_CHANGED][] = [];
    const currencyEvents: GameEventMap[typeof CURRENCY_CHANGED][] = [];
    manager.on(ENEMY_ESCAPED, (payload) => escapedEvents.push(payload));
    manager.on(HEALTH_CHANGED, (payload) => healthEvents.push(payload));
    manager.on(CURRENCY_CHANGED, (payload) => currencyEvents.push(payload));
    manager.start();
    manager.startWave();
    manager.enemySpawned();

    manager.enemyEscaped(2, 10);

    expect(manager.state.playerHealth).toBe(90);
    expect(manager.state.currency).toBe(100); // G61: an escape pays no currency
    expect(escapedEvents).toEqual([{ enemyId: 2 }]);
    expect(healthEvents).toEqual([{ health: 90 }]);
    expect(currencyEvents).toEqual([]);
  });

  it('the lives are clamped at zero (G63)', () => {
    const manager = new GameStateManager();
    manager.start();
    manager.startWave();
    manager.enemySpawned();

    manager.enemyEscaped(1, 100); // 100 lives, 100 damage

    expect(manager.state.playerHealth).toBe(0);
  });
});

describe('end states (G63, G64)', () => {
  it('the lives reaching zero flips the status to GAME_OVER (G63)', () => {
    const manager = new GameStateManager();
    const statusEvents: GameEventMap[typeof STATUS_CHANGED][] = [];
    manager.on(STATUS_CHANGED, (payload) => statusEvents.push(payload));
    manager.start();
    manager.startWave();
    manager.enemySpawned();

    manager.enemyEscaped(1, 100);

    expect(manager.state.status).toBe('GAME_OVER');
    expect(statusEvents.at(-1)).toEqual({ status: 'GAME_OVER', paused: false });
  });

  it('a completion on the same escape that empties the lives is GAME_OVER, not VICTORY (G63, edge)', () => {
    const manager = new GameStateManager();
    const completedEvents: GameEventMap[typeof WAVE_COMPLETED][] = [];
    const statusEvents: GameEventMap[typeof STATUS_CHANGED][] = [];
    manager.on(WAVE_COMPLETED, (payload) => completedEvents.push(payload));
    manager.on(STATUS_CHANGED, (payload) => statusEvents.push(payload));
    manager.start();

    // clear waves 1–4, then on the last definition one final heavy escape
    // resolves the wave and empties the lives at the same time
    for (let i = 1; i < WAVES.length; i += 1) {
      manager.startWave();
      const count = WAVES[i - 1].groups.reduce((sum, group) => sum + group.count, 0);
      for (let n = 0; n < count; n += 1) manager.enemySpawned();
      for (let n = 1; n <= count; n += 1) manager.enemyDefeated(n, 10);
    }
    manager.startWave(); // wave 8, the last definition (36 enemies)
    for (let n = 0; n < 35; n += 1) manager.enemySpawned();
    for (let n = 1; n <= 35; n += 1) manager.enemyDefeated(n, 10); // lives still 100
    manager.enemySpawned(); // to-spawn 0, active 1
    manager.enemyEscaped(36, 100); // resolves the wave and empties the lives

    expect(manager.state.status).toBe('GAME_OVER');
    expect(manager.state.wave).toBe(8); // the wave is abandoned, not completed
    expect(manager.state.waveActive).toBe(true); // frozen behind the end screen
    expect(completedEvents.map((e) => e.wave)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(statusEvents.at(-1)).toEqual({ status: 'GAME_OVER', paused: false });
  });

  it('completing the last wave flips the status to VICTORY (G64)', () => {
    const manager = new GameStateManager();
    const statusEvents: GameEventMap[typeof STATUS_CHANGED][] = [];
    const completedEvents: GameEventMap[typeof WAVE_COMPLETED][] = [];
    manager.on(STATUS_CHANGED, (payload) => statusEvents.push(payload));
    manager.on(WAVE_COMPLETED, (payload) => completedEvents.push(payload));
    manager.start();

    for (let i = 1; i <= WAVES.length; i += 1) {
      manager.startWave();
      const count = WAVES[i - 1].groups.reduce((sum, group) => sum + group.count, 0);
      for (let n = 0; n < count; n += 1) manager.enemySpawned();
      for (let n = 1; n <= count; n += 1) manager.enemyDefeated(n, 10);
    }

    expect(manager.state.status).toBe('VICTORY');
    expect(manager.state.wave).toBe(WAVES.length); // the last definition, not one past it
    expect(manager.state.waveActive).toBe(false);
    expect(completedEvents.map((e) => e.wave)).toEqual([1, 2, 3, 4, 5, 6, 7]); // no WAVE_COMPLETED for the last
    expect(statusEvents.at(-1)).toEqual({ status: 'VICTORY', paused: false });
  });

  it('no wave can start and no placement is accepted from a terminal status (G58, G63)', () => {
    const manager = new GameStateManager();
    const startedEvents: GameEventMap[typeof WAVE_STARTED][] = [];
    const typeEvents: GameEventMap[typeof TOWER_TYPE_SELECTED][] = [];
    manager.on(WAVE_STARTED, (payload) => startedEvents.push(payload));
    manager.on(TOWER_TYPE_SELECTED, (payload) => typeEvents.push(payload));
    manager.start();
    manager.startWave();
    manager.enemySpawned();
    manager.enemyEscaped(1, 100); // → GAME_OVER, the wave abandoned

    manager.startWave();
    manager.selectTowerType('basic');
    const tower = manager.placeTower('basic', 512, 464);

    expect(startedEvents).toEqual([{ wave: 1 }]); // only the first start
    expect(typeEvents).toEqual([]);
    expect(tower).toBeNull();
  });

  it('a wave may complete with lives remaining (G63)', () => {
    const manager = new GameStateManager();
    manager.start();
    manager.startWave();
    for (let i = 0; i < 5; i += 1) manager.enemySpawned();
    for (let i = 1; i <= 5; i += 1) manager.enemyDefeated(i, 10);

    expect(manager.state.status).toBe('PLAYING');
    expect(manager.state.waveActive).toBe(false);
    expect(manager.state.playerHealth).toBe(100);
  });
});

describe('reset (G66)', () => {
  it('restores the exact initial state and fires STATUS_CHANGED', () => {
    const manager = new GameStateManager();
    manager.start();
    manager.startWave();
    manager.enemySpawned();
    manager.enemyEscaped(1, 10);
    manager.selectTowerType('basic');
    manager.placeTower('basic', 512, 464);
    const statusEvents: GameEventMap[typeof STATUS_CHANGED][] = [];
    const waveEvents: GameEventMap[typeof WAVE_CHANGED][] = [];
    const waveStateEvents: GameEventMap[typeof WAVE_STATE_CHANGED][] = [];
    const currencyEvents: GameEventMap[typeof CURRENCY_CHANGED][] = [];
    const healthEvents: GameEventMap[typeof HEALTH_CHANGED][] = [];
    manager.on(STATUS_CHANGED, (payload) => statusEvents.push(payload));
    manager.on(WAVE_CHANGED, (payload) => waveEvents.push(payload));
    manager.on(WAVE_STATE_CHANGED, (payload) => waveStateEvents.push(payload));
    manager.on(CURRENCY_CHANGED, (payload) => currencyEvents.push(payload));
    manager.on(HEALTH_CHANGED, (payload) => healthEvents.push(payload));

    manager.reset();

    expect(manager.state).toEqual(INITIAL);
    expect(statusEvents).toEqual([{ status: 'MENU', paused: false }]);
    // The restored fields are announced too, so listeners that track a
    // field (the T3 seams) leave the finished run's values behind (G66).
    expect(waveEvents).toEqual([{ wave: 1 }]);
    expect(waveStateEvents).toEqual([
      {
        waveActive: false,
        activeEnemies: 0,
        enemiesToSpawn: 0,
        escapedEnemies: 0,
        defeatedEnemies: 0,
      },
    ]);
    expect(currencyEvents).toEqual([{ currency: 100 }]);
    expect(healthEvents).toEqual([{ health: 100 }]);
  });

  it('a fresh game after a reset starts cleanly (G66)', () => {
    const manager = new GameStateManager();
    manager.start();
    manager.startWave();
    manager.enemySpawned();
    manager.enemyEscaped(1, 100); // → GAME_OVER
    manager.reset();

    manager.start();
    manager.startWave();

    expect(manager.state.status).toBe('PLAYING');
    expect(manager.state.waveActive).toBe(true);
    expect(manager.state.enemiesToSpawn).toBe(5);
    expect(manager.state.playerHealth).toBe(100);
    expect(manager.state.currency).toBe(100);
    expect(manager.state.placedTowers).toEqual([]);
  });
});

describe('placement state (G12, G13, G43)', () => {
  it('has the initial placement fields (G12)', () => {
    const manager = new GameStateManager();

    expect(manager.state).toMatchObject({
      placedTowers: [],
      selectedTowerType: null,
      selectedTowerId: null,
      placementActive: false,
    });
  });

  it('selectTowerType() enters placement mode and emits the type (G43)', () => {
    const manager = new GameStateManager();
    const events: GameEventMap[typeof TOWER_TYPE_SELECTED][] = [];
    manager.on(TOWER_TYPE_SELECTED, (payload) => events.push(payload));

    manager.selectTowerType('basic');

    expect(manager.state.selectedTowerType).toBe('basic');
    expect(manager.state.placementActive).toBe(true);
    expect(events).toEqual([{ type: 'basic' }]);
  });

  it('a re-select of the active type toggles placement off (G39)', () => {
    const manager = new GameStateManager();
    const events: GameEventMap[typeof TOWER_TYPE_SELECTED][] = [];
    manager.on(TOWER_TYPE_SELECTED, (payload) => events.push(payload));

    manager.selectTowerType('basic');
    manager.selectTowerType('basic');

    expect(manager.state.selectedTowerType).toBe(null);
    expect(manager.state.placementActive).toBe(false);
    expect(events).toEqual([{ type: 'basic' }, { type: null }]);
  });

  it('null cancels placement; a null when nothing is selected emits nothing (G43, unhappy path)', () => {
    const manager = new GameStateManager();
    const events: GameEventMap[typeof TOWER_TYPE_SELECTED][] = [];
    manager.on(TOWER_TYPE_SELECTED, (payload) => events.push(payload));

    manager.selectTowerType(null); // no-op: nothing selected
    expect(events).toEqual([]);

    manager.selectTowerType('basic');
    manager.selectTowerType(null);

    expect(manager.state.placementActive).toBe(false);
    expect(events).toEqual([{ type: 'basic' }, { type: null }]);
  });

  it('placeTower() records the tower, clears placement, and emits TOWER_PLACED then TOWER_TYPE_SELECTED (none) (G41, G43)', () => {
    const manager = new GameStateManager();
    const placedEvents: GameEventMap[typeof TOWER_PLACED][] = [];
    const typeEvents: GameEventMap[typeof TOWER_TYPE_SELECTED][] = [];
    manager.on(TOWER_PLACED, (payload) => placedEvents.push(payload));
    manager.on(TOWER_TYPE_SELECTED, (payload) => typeEvents.push(payload));
    manager.selectTowerType('basic');

    const tower = manager.placeTower('basic', 512, 464);

    expect(tower).toEqual({ id: 1, type: 'basic', x: 512, y: 464, level: 1 });
    expect(manager.state.placedTowers).toEqual([tower]);
    expect(manager.state.selectedTowerType).toBe(null);
    expect(manager.state.placementActive).toBe(false);
    expect(placedEvents).toEqual([{ tower }]);
    expect(typeEvents).toEqual([{ type: 'basic' }, { type: null }]);
  });

  it('a second placement gets the next id (G43)', () => {
    const manager = new GameStateManager();
    manager.selectTowerType('basic');
    manager.placeTower('basic', 512, 464);
    manager.selectTowerType('basic');

    const tower = manager.placeTower('basic', 560, 464);

    expect(tower).toEqual({ id: 2, type: 'basic', x: 560, y: 464, level: 1 });
    expect(manager.state.placedTowers).toHaveLength(2);
  });

  it('selecting an unaffordable type is a silent no-op: no event, no state change (G45)', () => {
    const manager = new GameStateManager();
    const typeEvents: GameEventMap[typeof TOWER_TYPE_SELECTED][] = [];
    manager.on(TOWER_TYPE_SELECTED, (payload) => typeEvents.push(payload));
    manager.selectTowerType('basic');
    manager.placeTower('basic', 512, 464); // 100 → 50
    manager.selectTowerType('basic');
    manager.placeTower('basic', 560, 464); // 50 → 0

    manager.selectTowerType('basic'); // currency 0 < cost 50

    // the rejected selection added no fifth event
    expect(typeEvents).toEqual([
      { type: 'basic' },
      { type: null },
      { type: 'basic' },
      { type: null },
    ]);
    expect(manager.state.selectedTowerType).toBe(null);
    expect(manager.state.placementActive).toBe(false);
    expect(manager.state.currency).toBe(0);
  });

  it('placeTower() deducts the cost exactly once and emits CURRENCY_CHANGED before TOWER_PLACED (G44, G46)', () => {
    const manager = new GameStateManager();
    const sequence: string[] = [];
    manager.on(CURRENCY_CHANGED, () => sequence.push('currency'));
    manager.on(TOWER_PLACED, () => sequence.push('placed'));
    manager.on(TOWER_TYPE_SELECTED, () => sequence.push('type'));

    manager.selectTowerType('basic');
    const tower = manager.placeTower('basic', 512, 464);

    expect(sequence).toEqual(['type', 'currency', 'placed', 'type']);
    expect(manager.state.currency).toBe(50);
    expect(manager.state.placedTowers).toEqual([tower]);
  });

  it('a purchase that would take currency below zero is refused: no tower, no deduction, no event (G47)', () => {
    const manager = new GameStateManager();
    const currencyEvents: GameEventMap[typeof CURRENCY_CHANGED][] = [];
    const placedEvents: GameEventMap[typeof TOWER_PLACED][] = [];
    manager.on(CURRENCY_CHANGED, (payload) => currencyEvents.push(payload));
    manager.on(TOWER_PLACED, (payload) => placedEvents.push(payload));
    manager.selectTowerType('basic');
    manager.placeTower('basic', 512, 464); // 100 → 50
    manager.selectTowerType('basic');
    manager.placeTower('basic', 560, 464); // 50 → 0
    manager.selectTowerType('basic'); // rejected: currency 0 < cost 50

    const tower = manager.placeTower('basic', 608, 464);

    expect(tower).toBeNull();
    expect(currencyEvents).toEqual([{ currency: 50 }, { currency: 0 }]);
    expect(placedEvents).toHaveLength(2);
    expect(manager.state.placedTowers).toHaveLength(2);
    expect(manager.state.currency).toBe(0);
    expect(manager.state.placementActive).toBe(false);
  });

  it('cancelling and a rejected selection never deduct currency (G47)', () => {
    const manager = new GameStateManager();
    const currencyEvents: GameEventMap[typeof CURRENCY_CHANGED][] = [];
    manager.on(CURRENCY_CHANGED, (payload) => currencyEvents.push(payload));

    manager.selectTowerType('basic');
    manager.selectTowerType(null); // cancel: no deduction
    manager.selectTowerType('basic');
    manager.selectTowerType('basic'); // re-select toggles placement off: no deduction
    expect(currencyEvents).toEqual([]);

    manager.selectTowerType('basic');
    manager.placeTower('basic', 512, 464); // 100 → 50
    manager.selectTowerType('basic');
    manager.placeTower('basic', 560, 464); // 50 → 0
    manager.selectTowerType('basic'); // rejected: no deduction

    expect(currencyEvents).toEqual([{ currency: 50 }, { currency: 0 }]);
    expect(manager.state.currency).toBe(0);
  });

  it('the full budget: two purchases take 100 → 50 → 0, and the third selection is rejected (G47, G48)', () => {
    const manager = new GameStateManager();
    const typeEvents: GameEventMap[typeof TOWER_TYPE_SELECTED][] = [];
    manager.on(TOWER_TYPE_SELECTED, (payload) => typeEvents.push(payload));
    manager.selectTowerType('basic');
    manager.placeTower('basic', 512, 464); // 100 → 50
    manager.selectTowerType('basic');
    manager.placeTower('basic', 560, 464); // 50 → 0
    manager.selectTowerType('basic'); // rejected: currency 0 < cost 50

    expect(manager.state.currency).toBe(0);
    expect(manager.state.placedTowers).toHaveLength(2);
    expect(manager.state.placementActive).toBe(false);
    expect(typeEvents).toEqual([
      { type: 'basic' },
      { type: null },
      { type: 'basic' },
      { type: null },
    ]);
  });

  it('placeTower() with no active placement is a no-op returning null (G43, unhappy path)', () => {
    const manager = new GameStateManager();
    const placedEvents: GameEventMap[typeof TOWER_PLACED][] = [];
    manager.on(TOWER_PLACED, (payload) => placedEvents.push(payload));

    const tower = manager.placeTower('basic', 512, 464);

    expect(tower).toBeNull();
    expect(manager.state.placedTowers).toEqual([]);
    expect(placedEvents).toEqual([]);
  });

  it('placeTower() for a type that is not the selected one is a no-op (G43, unhappy path)', () => {
    const manager = new GameStateManager();
    const placedEvents: GameEventMap[typeof TOWER_PLACED][] = [];
    manager.on(TOWER_PLACED, (payload) => placedEvents.push(payload));
    manager.selectTowerType('basic');

    const tower = manager.placeTower('other', 512, 464);

    expect(tower).toBeNull();
    expect(placedEvents).toEqual([]);
    expect(manager.state.placementActive).toBe(true); // unchanged
  });

  it('selectTower() selects, switches, dismisses; a duplicate selection emits nothing (G42, G43)', () => {
    const manager = new GameStateManager();
    const events: GameEventMap[typeof TOWER_SELECTED][] = [];
    manager.on(TOWER_SELECTED, (payload) => events.push(payload));
    manager.selectTowerType('basic');
    manager.placeTower('basic', 512, 464);

    manager.selectTower(1);
    manager.selectTower(1); // duplicate: silent
    manager.selectTower(null);

    expect(manager.state.selectedTowerId).toBe(null);
    expect(events).toEqual([{ id: 1 }, { id: null }]);
  });

  it('placement is a purchase: two purchases deduct the full 100, leaving health and wave untouched (G44, G47)', () => {
    const manager = new GameStateManager();
    manager.selectTowerType('basic');
    manager.placeTower('basic', 512, 464);
    manager.selectTowerType('basic');
    manager.placeTower('basic', 560, 464);

    expect(manager.state.playerHealth).toBe(100);
    expect(manager.state.currency).toBe(0);
    expect(manager.state.wave).toBe(1);
  });
});

describe('upgrades (G69–G73)', () => {
  // The level-2 cost is 60 (G69), so a fresh run (100, 50 after the
  // purchase) is exactly the unaffordable case until the tests top up.
  const withTower = (manager: GameStateManager): void => {
    manager.selectTowerType('basic');
    manager.placeTower('basic', 512, 464);
  };

  it('a placed tower starts at level 1 (G70)', () => {
    const manager = new GameStateManager();
    withTower(manager);

    expect(manager.state.placedTowers).toEqual([
      { id: 1, type: 'basic', x: 512, y: 464, level: 1 },
    ]);
  });

  it('a successful upgrade deducts the cost of the next level atomically with the level advance (G71)', () => {
    const manager = new GameStateManager();
    manager.start();
    withTower(manager); // 100 → 50
    const sequence: string[] = [];
    const upgraded: GameEventMap[typeof TOWER_UPGRADED][] = [];
    manager.on(CURRENCY_CHANGED, () => sequence.push('currency'));
    manager.on(TOWER_UPGRADED, (payload) => {
      sequence.push('upgraded');
      upgraded.push(payload);
    });
    manager.addCurrency(60); // 50 → 110: the level-2 cost is 60

    manager.upgradeTower(1);

    // The first 'currency' is the top-up; the purchase's deduction goes out
    // before TOWER_UPGRADED.
    expect(sequence).toEqual(['currency', 'currency', 'upgraded']);
    expect(upgraded).toEqual([{ id: 1, level: 2 }]);
    expect(manager.state.placedTowers).toEqual([
      { id: 1, type: 'basic', x: 512, y: 464, level: 2 },
    ]);
    expect(manager.state.currency).toBe(50);
  });

  it('an unaffordable upgrade changes nothing: no deduction, no level, no event (G73)', () => {
    const manager = new GameStateManager();
    manager.start();
    withTower(manager); // 50 left, below the 60 cost
    const currencyEvents: GameEventMap[typeof CURRENCY_CHANGED][] = [];
    const upgraded: GameEventMap[typeof TOWER_UPGRADED][] = [];
    manager.on(CURRENCY_CHANGED, (payload) => currencyEvents.push(payload));
    manager.on(TOWER_UPGRADED, (payload) => upgraded.push(payload));

    manager.upgradeTower(1);

    expect(currencyEvents).toEqual([]);
    expect(upgraded).toEqual([]);
    expect(manager.state.currency).toBe(50);
    expect(manager.state.placedTowers[0]?.level).toBe(1);
  });

  it('the max level refuses: no deduction, no level, no event (G70)', () => {
    const manager = new GameStateManager();
    manager.start();
    withTower(manager);
    manager.addCurrency(1000);
    manager.upgradeTower(1); // → 2
    manager.upgradeTower(1); // → 3, the max
    const before = manager.state.currency;
    const currencyEvents: GameEventMap[typeof CURRENCY_CHANGED][] = [];
    const upgraded: GameEventMap[typeof TOWER_UPGRADED][] = [];
    manager.on(CURRENCY_CHANGED, (payload) => currencyEvents.push(payload));
    manager.on(TOWER_UPGRADED, (payload) => upgraded.push(payload));

    manager.upgradeTower(1);

    expect(currencyEvents).toEqual([]);
    expect(upgraded).toEqual([]);
    expect(manager.state.currency).toBe(before);
    expect(manager.state.placedTowers[0]?.level).toBe(3);
  });

  it('no double advance: one affordable tap is one level, a second tap at insufficient funds is a no-op (G71, G73)', () => {
    const manager = new GameStateManager();
    manager.start();
    withTower(manager); // 50 left
    manager.addCurrency(60); // 110
    manager.upgradeTower(1); // → 2, 50 left; the level-3 cost is 90

    manager.upgradeTower(1); // unaffordable: no-op

    expect(manager.state.placedTowers[0]?.level).toBe(2);
    expect(manager.state.currency).toBe(50);
  });

  it('an upgrade is legal only from PLAYING (G70–G73)', () => {
    const manager = new GameStateManager(); // MENU
    withTower(manager);
    manager.addCurrency(60);
    const upgraded: GameEventMap[typeof TOWER_UPGRADED][] = [];
    manager.on(TOWER_UPGRADED, (payload) => upgraded.push(payload));

    manager.upgradeTower(1); // MENU: refused

    expect(upgraded).toEqual([]);
    expect(manager.state.placedTowers[0]?.level).toBe(1);

    manager.start();
    manager.upgradeTower(1); // PLAYING: the same transaction succeeds

    expect(upgraded).toEqual([{ id: 1, level: 2 }]);
    expect(manager.state.placedTowers[0]?.level).toBe(2);
  });
});
