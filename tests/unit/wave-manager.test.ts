import { describe, expect, it } from 'vitest';
import { ENEMY_TYPES } from '../../src/game/data/enemy.js';
import { WAVES, type WaveDefinition, type WaveGroup } from '../../src/game/data/waves.js';
import type { Enemy } from '../../src/game/entities/Enemy.js';
import {
  ENEMY_TYPE_FIRST_SPAWNED,
  WAVE_COMPLETED,
  WAVE_STARTED,
  type GameEventMap,
} from '../../src/game/events/GameEvents.js';
import { GameStateManager } from '../../src/game/managers/GameStateManager.js';
import { WaveManager } from '../../src/game/systems/WaveManager.js';

// G54, G55, G80: the eight-wave campaign, pure data (A4) — the only place a
// wave's shape can come from, with placeholder values like the tower's combat
// values (G36).

const total = (wave: WaveDefinition): number =>
  wave.groups.reduce((sum, group) => sum + group.count, 0);

describe('wave definitions (G54, G55, G80)', () => {
  it('defines exactly eight waves, numbered in order', () => {
    expect(WAVES).toHaveLength(8);
    expect(WAVES.map((wave) => wave.wave)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });

  it('wave 1 is the former test wave: 5 basic at 1000 ms, no delay (G30)', () => {
    expect(WAVES[0]).toEqual({
      wave: 1,
      startDelayMs: 0,
      groups: [{ type: 'basic', count: 5, intervalMs: 1000 }],
    });
  });

  it('wave 2 keeps the old wave 2 shape: start delay 2000, 8 at 800 ms — the runner introduction (G80)', () => {
    expect(WAVES[1]).toEqual({
      wave: 2,
      startDelayMs: 2000,
      groups: [{ type: 'runner', count: 8, intervalMs: 800 }],
    });
  });

  it('wave 3 introduces the brute: 6 basic, then 4 armored after a delay with a health multiplier (G80)', () => {
    expect(WAVES[2]).toEqual({
      wave: 3,
      startDelayMs: 2000,
      groups: [
        { type: 'basic', count: 6, intervalMs: 700 },
        { type: 'brute', count: 4, intervalMs: 900, delayMs: 2000, healthMultiplier: 1.5 },
      ],
    });
  });

  it('grows in total enemy count and shortens its fastest interval', () => {
    for (let i = 1; i < WAVES.length; i++) {
      expect(total(WAVES[i])).toBeGreaterThan(total(WAVES[i - 1]));
      const fastest = (wave: WaveDefinition): number =>
        Math.min(...wave.groups.map((group) => group.intervalMs));
      expect(fastest(WAVES[i])).toBeLessThanOrEqual(fastest(WAVES[i - 1]));
    }
  });

  it('uses only several groups with delays and multipliers from wave 3 on (G55)', () => {
    for (const wave of WAVES.slice(2)) {
      expect(wave.groups.length).toBeGreaterThan(1);
      const later = wave.groups.slice(1);
      expect(later.every((group) => (group.delayMs ?? 0) > 0)).toBe(true);
      expect(
        later.some(
          (group) => (group.healthMultiplier ?? 1) !== 1 || (group.speedMultiplier ?? 1) !== 1,
        ),
      ).toBe(true);
    }
  });

  it('each new type first appears in its own introduction wave (G80)', () => {
    const firstAppearance = new Map<string, number>();
    for (const wave of WAVES) {
      for (const group of wave.groups) {
        if (!firstAppearance.has(group.type)) firstAppearance.set(group.type, wave.wave);
      }
    }
    expect(firstAppearance.get('basic')).toBe(1);
    expect(firstAppearance.get('runner')).toBe(2);
    expect(firstAppearance.get('brute')).toBe(3);
    expect(firstAppearance.get('swarm')).toBe(4);
  });

  it('waves 5–8 mix all four types (G80)', () => {
    for (const wave of WAVES.slice(4)) {
      expect([...new Set(wave.groups.map((group) => group.type))].sort()).toEqual([
        'basic',
        'brute',
        'runner',
        'swarm',
      ]);
    }
  });

  it('every group names an existing enemy type', () => {
    for (const wave of WAVES) {
      for (const group of wave.groups) {
        expect(ENEMY_TYPES.map((type) => type.id)).toContain(group.type);
      }
    }
  });
});

// G29, G31, G33, G54, G56–G58, G64: the wave lifecycle, driven with explicit
// deltas (T5) — per-definition spawn timing, the hand-off of each outcome,
// and the terminal gating.

const fakeEnemy = (id: number): Enemy =>
  ({ getId: () => id, getReward: () => 10, getEscapeDamage: () => 10 }) as unknown as Enemy;

// Resolve the current wave completely: start it, tick until every enemy has
// spawned, and defeat them all.
const resolveWave = (manager: GameStateManager, spawner: WaveManager): void => {
  manager.startWave();
  while (manager.state.enemiesToSpawn > 0) spawner.tick(10_000);
  for (const enemy of spawner.activeEnemies.slice()) spawner.enemyDefeated(enemy);
};

describe('WaveManager lifecycle (G29, G31, G33, G54, G56–G58, G64)', () => {
  it('spawns wave 1 on the former test wave timing: one per 1000 ms (G30, G29)', () => {
    const manager = new GameStateManager();
    const spawnedAt: number[] = [];
    let clock = 0;
    let id = 0;
    const spawner = new WaveManager(manager, () => {
      spawnedAt.push(clock);
      return fakeEnemy(++id);
    });
    manager.start();
    manager.startWave();

    while (manager.state.enemiesToSpawn > 0) {
      clock += 100;
      spawner.tick(100);
    }

    expect(spawnedAt).toEqual([100, 1100, 2100, 3100, 4100]);
    expect(manager.state.activeEnemies).toBe(5);
  });

  it('holds the first spawn for the starting delay, then one per interval (G54)', () => {
    const manager = new GameStateManager();
    const spawnedAt: number[] = [];
    let clock = 0;
    let id = 0;
    const spawner = new WaveManager(manager, () => {
      spawnedAt.push(clock);
      return fakeEnemy(++id);
    });
    manager.start();
    resolveWave(manager, spawner); // wave 1
    spawnedAt.length = 0;
    manager.startWave(); // wave 2: start delay 2000, 8 runner @ 800

    while (manager.state.enemiesToSpawn > 0) {
      clock += 1000;
      spawner.tick(1000);
    }

    expect(spawnedAt).toEqual([2000, 3000, 4000, 5000, 6000, 7000, 8000, 9000]);
  });

  it('spawns the groups in definition order, each after its own delay (G54)', () => {
    const manager = new GameStateManager();
    const spawnedAt: number[] = [];
    const groups: WaveGroup[] = [];
    let clock = 0;
    let id = 0;
    const spawner = new WaveManager(manager, (group) => {
      groups.push(group);
      spawnedAt.push(clock);
      return fakeEnemy(++id);
    });
    manager.start();
    resolveWave(manager, spawner); // wave 1
    resolveWave(manager, spawner); // wave 2
    spawnedAt.length = 0;
    groups.length = 0;
    manager.startWave(); // wave 3: delay 2000; basic 6 @ 700, then brute 4 @ 900 after 2000

    while (manager.state.enemiesToSpawn > 0) {
      clock += 100;
      spawner.tick(100);
    }

    const [first, second] = WAVES[2].groups;
    expect(spawnedAt).toEqual([2000, 2700, 3400, 4100, 4800, 5500, 7500, 8400, 9300, 10200]);
    expect(groups).toEqual([
      first,
      first,
      first,
      first,
      first,
      first,
      second,
      second,
      second,
      second,
    ]);
  });

  it('a large delta still spawns at most one enemy per tick (G29)', () => {
    const manager = new GameStateManager();
    let id = 0;
    const spawner = new WaveManager(manager, () => fakeEnemy(++id));
    manager.start();
    manager.startWave();

    spawner.tick(16);
    spawner.tick(100_000);

    expect(manager.state.activeEnemies).toBe(2);
    expect(manager.state.enemiesToSpawn).toBe(3);
  });

  it('does nothing while no wave is active or the game is not PLAYING (G58)', () => {
    const manager = new GameStateManager();
    let id = 0;
    const spawner = new WaveManager(manager, () => fakeEnemy(++id));

    manager.startWave(); // from MENU: the manager rejects it
    spawner.tick(100_000);

    expect(manager.state.waveActive).toBe(false);
    expect(spawner.activeEnemies).toHaveLength(0);
  });

  it('a duplicate startWave mid-wave changes nothing (G33)', () => {
    const manager = new GameStateManager();
    let id = 0;
    const spawner = new WaveManager(manager, () => fakeEnemy(++id));
    manager.start();
    manager.startWave();
    spawner.tick(100); // one enemy spawned
    manager.startWave(); // duplicate

    expect(manager.state.enemiesToSpawn).toBe(4);
    expect(manager.state.activeEnemies).toBe(1);
  });

  it('completes the wave only when every enemy is resolved — exactly once (G31, G57)', () => {
    const manager = new GameStateManager();
    const completed: GameEventMap[typeof WAVE_COMPLETED][] = [];
    manager.on(WAVE_COMPLETED, (payload) => completed.push(payload));
    let id = 0;
    const spawner = new WaveManager(manager, () => fakeEnemy(++id));
    manager.start();
    manager.startWave();
    while (manager.state.enemiesToSpawn > 0) spawner.tick(10_000);
    const enemies = spawner.activeEnemies.slice();

    for (let i = 0; i < 4; i += 1) spawner.enemyDefeated(enemies[i]);

    expect(manager.state.waveActive).toBe(true);
    expect(completed).toEqual([]);

    spawner.enemyDefeated(enemies[4]);

    expect(manager.state.waveActive).toBe(false);
    expect(manager.state.wave).toBe(2);
    expect(completed).toEqual([{ wave: 1 }]);
  });

  it('completing the final wave flips the status to VICTORY (G64)', () => {
    const manager = new GameStateManager();
    let id = 0;
    const spawner = new WaveManager(manager, () => fakeEnemy(++id));
    manager.start();
    for (let i = 0; i < WAVES.length - 1; i += 1) resolveWave(manager, spawner);
    manager.startWave(); // the last wave (36 enemies)
    while (manager.state.enemiesToSpawn > 0) spawner.tick(10_000);
    for (const enemy of spawner.activeEnemies.slice()) spawner.enemyDefeated(enemy);

    expect(manager.state.status).toBe('VICTORY');
    expect(manager.state.waveActive).toBe(false);
    expect(spawner.activeEnemies).toHaveLength(0);
  });

  it('no wave starts after a terminal state, and nothing more spawns (G58)', () => {
    const manager = new GameStateManager();
    let id = 0;
    const spawner = new WaveManager(manager, () => fakeEnemy(++id));
    manager.start();
    for (let i = 0; i < WAVES.length - 1; i += 1) resolveWave(manager, spawner);
    manager.startWave(); // the last wave (36 enemies)
    while (manager.state.enemiesToSpawn > 10) spawner.tick(10_000); // 26 spawned, 10 left
    for (const enemy of spawner.activeEnemies.slice()) spawner.enemyExited(enemy);

    expect(manager.state.status).toBe('GAME_OVER'); // 26 escapes × 10 ≥ 100 lives

    const started: GameEventMap[typeof WAVE_STARTED][] = [];
    manager.on(WAVE_STARTED, (payload) => started.push(payload));
    manager.startWave();
    spawner.tick(100_000);

    expect(started).toEqual([]); // the terminal state wins: no new wave
    expect(spawner.activeEnemies).toHaveLength(0);
    expect(manager.state.enemiesToSpawn).toBe(10); // frozen behind the end screen
  });
});

// G81: the first-spawn tracking — one ENEMY_TYPE_FIRST_SPAWNED per new type
// per run, never the basic, fresh for every run.

// Resolve the whole campaign on a fresh spawner — one per run, as the scene
// builds a new WaveManager in each create().
const runCampaign = (manager: GameStateManager): void => {
  let id = 0;
  const spawner = new WaveManager(manager, () => fakeEnemy(++id));
  manager.start();
  for (let i = 0; i < WAVES.length; i += 1) resolveWave(manager, spawner);
};

describe('first-spawn tracking (G81)', () => {
  it('announces each new type exactly once across a full eight-wave run, never the basic', () => {
    const manager = new GameStateManager();
    const announced: GameEventMap[typeof ENEMY_TYPE_FIRST_SPAWNED][] = [];
    manager.on(ENEMY_TYPE_FIRST_SPAWNED, (payload) => announced.push(payload));

    runCampaign(manager);

    expect(announced).toEqual([
      { type: 'runner' }, // wave 2
      { type: 'brute' }, // wave 3
      { type: 'swarm' }, // wave 4
    ]);
  });

  it('the tracking resets with the game: after a reset a fresh run announces again (G66)', () => {
    const manager = new GameStateManager();
    const announced: string[] = [];
    manager.on(ENEMY_TYPE_FIRST_SPAWNED, (payload) => announced.push(payload.type));

    runCampaign(manager);
    manager.reset(); // G66: back to the initial state, then a new run
    runCampaign(manager);

    expect(announced).toEqual(['runner', 'brute', 'swarm', 'runner', 'brute', 'swarm']);
  });
});
