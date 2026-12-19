import { describe, expect, it } from 'vitest';
import {
  CURRENCY_CHANGED,
  STATUS_CHANGED,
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
      { waveActive: true, activeEnemies: 0, enemiesToSpawn: 5, escapedEnemies: 0 },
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

  it('enemySpawned() and enemyEscaped() keep the four fields in step (G13)', () => {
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
    });
  });

  it('an escaped enemy before a wave does not complete one (G31, unhappy path)', () => {
    const manager = new GameStateManager();
    const waveNumberEvents: GameEventMap[typeof WAVE_CHANGED][] = [];
    manager.on(WAVE_CHANGED, (payload) => waveNumberEvents.push(payload));

    manager.enemyEscaped(); // no wave active: to-spawn 0, active 0 → looks complete

    // The wave number must not increment for an escape outside a wave.
    expect(waveNumberEvents).toEqual([]);
    expect(manager.state.wave).toBe(1);
  });
});
