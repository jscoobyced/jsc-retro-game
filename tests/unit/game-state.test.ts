import { describe, expect, it } from 'vitest';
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
  type WaveStateChangedPayload,
} from '../../src/game/events/GameEvents.js';
import { GameStateManager } from '../../src/game/managers/GameStateManager.js';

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
  it('has the initial values (G12)', () => {
    const manager = new GameStateManager();
    expect(manager.state).toEqual(INITIAL);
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

describe('wave state (G11–G13, G31, G33)', () => {
  it('startWave() activates the wave and sets the to-spawn count to the wave size', () => {
    const manager = new GameStateManager();
    const waveEvents: WaveStateChangedPayload[] = [];
    manager.on(WAVE_STATE_CHANGED, (payload) => waveEvents.push(payload));

    manager.startWave();

    expect(manager.state.waveActive).toBe(true);
    expect(manager.state.enemiesToSpawn).toBe(5); // WAVE_SIZE, G30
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

  it('a second startWave() while a wave is active does nothing (G33)', () => {
    const manager = new GameStateManager();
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
    manager.startWave();
    manager.enemySpawned();
    expect(manager.state).toMatchObject({ activeEnemies: 1, enemiesToSpawn: 4 });

    manager.enemyEscaped();
    expect(manager.state).toMatchObject({ activeEnemies: 0, enemiesToSpawn: 4, escapedEnemies: 1 });
  });

  it('completion: to-spawn 0 and no active enemies marks the wave inactive and increments the wave (G31)', () => {
    const manager = new GameStateManager();
    const waveEvents: WaveStateChangedPayload[] = [];
    const waveNumberEvents: GameEventMap[typeof WAVE_CHANGED][] = [];
    manager.on(WAVE_STATE_CHANGED, (payload) => waveEvents.push(payload));
    manager.on(WAVE_CHANGED, (payload) => waveNumberEvents.push(payload));

    manager.startWave();
    manager.enemySpawned();
    manager.enemySpawned();
    manager.enemyEscaped(); // not done: to-spawn 3, active 1
    manager.enemyEscaped(); // not done: to-spawn 3, active 0
    manager.enemySpawned();
    manager.enemySpawned();
    manager.enemySpawned(); // to-spawn 0, active 3
    manager.enemyEscaped();
    manager.enemyEscaped();
    manager.enemyEscaped(); // to-spawn 0, active 0 → completion

    expect(manager.state.waveActive).toBe(false);
    expect(manager.state.wave).toBe(2);
    expect(manager.state.escapedEnemies).toBe(5);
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

    manager.enemyEscaped(); // no wave active: to-spawn 0, active 0 → looks complete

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

  it('enemyDefeated() decrements active, increments defeated, and emits ENEMY_DEFEATED once (G52, G13)', () => {
    const manager = new GameStateManager();
    const defeatedEvents: GameEventMap[typeof ENEMY_DEFEATED][] = [];
    const waveEvents: WaveStateChangedPayload[] = [];
    manager.on(ENEMY_DEFEATED, (payload) => defeatedEvents.push(payload));
    manager.on(WAVE_STATE_CHANGED, (payload) => waveEvents.push(payload));

    manager.startWave();
    manager.enemySpawned();
    manager.enemySpawned(); // active 2, to-spawn 3
    manager.enemyDefeated(1);

    expect(manager.state.activeEnemies).toBe(1);
    expect(manager.state.defeatedEnemies).toBe(1);
    expect(manager.state.escapedEnemies).toBe(0);
    expect(defeatedEvents).toEqual([{ enemyId: 1 }]);
    // the five-field payload travels with the defeat
    expect(waveEvents.at(-1)).toEqual({
      waveActive: true,
      activeEnemies: 1,
      enemiesToSpawn: 3,
      escapedEnemies: 0,
      defeatedEnemies: 1,
    });
  });

  it('the wave completes on defeats alone: inactive, wave +1, WAVE_CHANGED (G31, G52)', () => {
    const manager = new GameStateManager();
    const waveEvents: WaveStateChangedPayload[] = [];
    const waveNumberEvents: GameEventMap[typeof WAVE_CHANGED][] = [];
    const defeatedEvents: GameEventMap[typeof ENEMY_DEFEATED][] = [];
    manager.on(WAVE_STATE_CHANGED, (payload) => waveEvents.push(payload));
    manager.on(WAVE_CHANGED, (payload) => waveNumberEvents.push(payload));
    manager.on(ENEMY_DEFEATED, (payload) => defeatedEvents.push(payload));

    manager.startWave();
    for (let i = 0; i < 5; i += 1) manager.enemySpawned(); // to-spawn 0, active 5
    for (let i = 1; i <= 5; i += 1) manager.enemyDefeated(i);

    expect(manager.state.waveActive).toBe(false);
    expect(manager.state.wave).toBe(2);
    expect(manager.state.defeatedEnemies).toBe(5);
    expect(manager.state.escapedEnemies).toBe(0);
    expect(defeatedEvents).toHaveLength(5);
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
