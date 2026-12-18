import { describe, expect, it } from 'vitest';
import {
  CURRENCY_CHANGED,
  STATUS_CHANGED,
  type GameEventMap,
} from '../../src/game/events/GameEvents.js';
import { GameStateManager } from '../../src/game/managers/GameStateManager.js';

const INITIAL = {
  playerHealth: 100,
  currency: 100,
  wave: 1,
  status: 'MENU' as const,
  paused: false,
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
