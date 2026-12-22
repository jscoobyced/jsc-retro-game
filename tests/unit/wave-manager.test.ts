import { describe, expect, it } from 'vitest';
import { BASIC_ENEMY, ENEMY_TYPES } from '../../src/game/data/enemy.js';
import { WAVES, type WaveDefinition, type WaveGroup } from '../../src/game/data/waves.js';
import type { Enemy } from '../../src/game/entities/Enemy.js';
import {
  WAVE_COMPLETED,
  WAVE_STARTED,
  type GameEventMap,
} from '../../src/game/events/GameEvents.js';
import { GameStateManager } from '../../src/game/managers/GameStateManager.js';
import { WaveManager } from '../../src/game/systems/WaveManager.js';

// G54, G55: the wave definitions, pure data (A4) — the only place a wave's
// shape can come from, with placeholder values like the tower's combat values
// (G36).

const total = (wave: WaveDefinition): number =>
  wave.groups.reduce((sum, group) => sum + group.count, 0);

describe('wave definitions (G54, G55)', () => {
  it('defines exactly five waves, numbered in order', () => {
    expect(WAVES).toHaveLength(5);
    expect(WAVES.map((wave) => wave.wave)).toEqual([1, 2, 3, 4, 5]);
  });

  it('wave 1 is the former test wave: 5 basic at 1000 ms, no delay (G30)', () => {
    expect(WAVES[0]).toEqual({
      wave: 1,
      startDelayMs: 0,
      groups: [{ type: 'basic', count: 5, intervalMs: 1000 }],
    });
  });

  it('wave 2 shows the no-multiplier defaults (G54)', () => {
    expect(WAVES[1]).toEqual({
      wave: 2,
      startDelayMs: 2000,
      groups: [{ type: 'basic', count: 8, intervalMs: 800 }],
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

  it('every group names an existing enemy type', () => {
    for (const wave of WAVES) {
      for (const group of wave.groups) {
        expect(ENEMY_TYPES.map((type) => type.id)).toContain(group.type);
      }
    }
  });
});

// G25, G55: this phase defines the basic enemy type only.

describe('enemy types (G25, G55)', () => {
  it('is the basic enemy only', () => {
    expect(ENEMY_TYPES).toEqual([BASIC_ENEMY]);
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
    manager.startWave(); // wave 2: start delay 2000, 8 @ 800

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
    manager.startWave(); // wave 3: delay 2000; 6 @ 700, then 6 @ 700 after 2000

    while (manager.state.enemiesToSpawn > 0) {
      clock += 700;
      spawner.tick(700);
    }

    const [first, second] = WAVES[2].groups;
    expect(spawnedAt).toEqual([
      2100, 2800, 3500, 4200, 4900, 5600, 7700, 8400, 9100, 9800, 10500, 11200,
    ]);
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
    manager.startWave(); // the last wave (25 enemies)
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
    manager.startWave(); // the last wave (25 enemies)
    while (manager.state.enemiesToSpawn > 10) spawner.tick(10_000); // 15 spawned, 10 left
    for (const enemy of spawner.activeEnemies.slice()) spawner.enemyExited(enemy);

    expect(manager.state.status).toBe('GAME_OVER'); // 15 escapes × 10 ≥ 100 lives

    const started: GameEventMap[typeof WAVE_STARTED][] = [];
    manager.on(WAVE_STARTED, (payload) => started.push(payload));
    manager.startWave();
    spawner.tick(100_000);

    expect(started).toEqual([]); // the terminal state wins: no new wave
    expect(spawner.activeEnemies).toHaveLength(0);
    expect(manager.state.enemiesToSpawn).toBe(10); // frozen behind the end screen
  });
});
