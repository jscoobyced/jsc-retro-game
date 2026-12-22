import { describe, expect, it } from 'vitest';
import { SPAWN_INTERVAL_MS, WAVE_SIZE } from '../../src/game/data/enemy.js';
import type { Enemy } from '../../src/game/entities/Enemy.js';
import { WAVE_CHANGED } from '../../src/game/events/GameEvents.js';
import { GameStateManager } from '../../src/game/managers/GameStateManager.js';
import { WaveSpawner } from '../../src/game/systems/WaveSpawner.js';

// T1, T5: the spawner driven with explicit deltas — no timers, no Phaser.

const fakeEnemy = (): Enemy => ({}) as unknown as Enemy;
const fakeEnemyWithId = (id: number): Enemy => ({ getId: () => id }) as unknown as Enemy;

// Run the spawner with 100 ms ticks until every enemy has spawned.
const spawnAll = (spawner: WaveSpawner, manager: GameStateManager): void => {
  while (manager.state.enemiesToSpawn > 0) {
    spawner.tick(100);
  }
};

describe('WaveSpawner (G29–G31, G33)', () => {
  it('does nothing while no wave is active (G29)', () => {
    const manager = new GameStateManager();
    let spawned = 0;
    const spawner = new WaveSpawner(manager, () => {
      spawned += 1;
      return fakeEnemy();
    });

    spawner.tick(100_000);

    expect(spawned).toBe(0);
    expect(spawner.activeEnemies).toHaveLength(0);
  });

  it('spawns the first enemy on the first tick of a fresh wave (G29)', () => {
    const manager = new GameStateManager();
    let spawned = 0;
    const spawner = new WaveSpawner(manager, () => {
      spawned += 1;
      return fakeEnemy();
    });
    manager.startWave();

    spawner.tick(16);

    expect(spawned).toBe(1);
    expect(manager.state.activeEnemies).toBe(1);
    expect(manager.state.enemiesToSpawn).toBe(WAVE_SIZE - 1);
    expect(spawner.activeEnemies).toHaveLength(1);
  });

  it('spawns one enemy per interval until the to-spawn count is 0 (G29, G30)', () => {
    const manager = new GameStateManager();
    const spawnTicks: number[] = [];
    let clock = 0;
    const spawner = new WaveSpawner(manager, () => {
      spawnTicks.push(clock);
      return fakeEnemy();
    });
    manager.startWave();

    while (manager.state.enemiesToSpawn > 0) {
      clock += 100;
      spawner.tick(100);
    }

    expect(spawnTicks).toEqual([100, 1100, 2100, 3100, 4100]);
    expect(manager.state.enemiesToSpawn).toBe(0);
    expect(manager.state.activeEnemies).toBe(WAVE_SIZE);
  });

  it('never bursts: a large delta still spawns at most one enemy (G29)', () => {
    const manager = new GameStateManager();
    let spawned = 0;
    const spawner = new WaveSpawner(manager, () => {
      spawned += 1;
      return fakeEnemy();
    });
    manager.startWave();

    spawner.tick(16); // first spawn
    spawner.tick(5000); // a hiccup: still exactly one more

    expect(spawned).toBe(2);
  });

  it('a second startWave mid-wave changes nothing (G33)', () => {
    const manager = new GameStateManager();
    let spawned = 0;
    const spawner = new WaveSpawner(manager, () => {
      spawned += 1;
      return fakeEnemy();
    });
    manager.startWave();
    spawner.tick(16);
    manager.startWave(); // duplicate: no-op

    expect(manager.state.enemiesToSpawn).toBe(WAVE_SIZE - 1);
    spawner.tick(SPAWN_INTERVAL_MS);

    expect(spawned).toBe(2);
  });

  it('completes the wave when the last enemy exits, and the next wave starts fresh (G31)', () => {
    const manager = new GameStateManager();
    const waveNumberEvents: number[] = [];
    manager.on(WAVE_CHANGED, (payload) => waveNumberEvents.push(payload.wave));
    const enemies: Enemy[] = [];
    const spawner = new WaveSpawner(manager, () => {
      const enemy = fakeEnemy();
      enemies.push(enemy);
      return enemy;
    });

    manager.startWave();
    spawnAll(spawner, manager);
    expect(enemies).toHaveLength(WAVE_SIZE);

    for (const enemy of enemies) spawner.enemyExited(enemy);

    expect(manager.state.waveActive).toBe(false);
    expect(manager.state.activeEnemies).toBe(0);
    expect(manager.state.escapedEnemies).toBe(WAVE_SIZE);
    expect(manager.state.wave).toBe(2);
    expect(waveNumberEvents).toEqual([2]);
    expect(spawner.activeEnemies).toHaveLength(0);

    spawner.tick(100_000); // after completion: no more spawning
    expect(manager.state.enemiesToSpawn).toBe(0);
    expect(enemies).toHaveLength(WAVE_SIZE);

    manager.startWave(); // the second wave
    spawner.tick(16);

    expect(enemies).toHaveLength(WAVE_SIZE + 1);
    expect(manager.state.waveActive).toBe(true);
  });

  it('enemyDefeated() drops the enemy from the active collection and the wave completes on defeats alone (G29, G31, G52)', () => {
    const manager = new GameStateManager();
    const waveNumberEvents: number[] = [];
    manager.on(WAVE_CHANGED, (payload) => waveNumberEvents.push(payload.wave));
    const enemies: Enemy[] = [];
    let nextId = 1;
    const spawner = new WaveSpawner(manager, () => {
      const enemy = fakeEnemyWithId(nextId);
      nextId += 1;
      enemies.push(enemy);
      return enemy;
    });

    manager.startWave();
    spawnAll(spawner, manager);
    expect(enemies).toHaveLength(WAVE_SIZE);

    for (const enemy of enemies) spawner.enemyDefeated(enemy);

    expect(manager.state.waveActive).toBe(false);
    expect(manager.state.activeEnemies).toBe(0);
    expect(manager.state.defeatedEnemies).toBe(WAVE_SIZE);
    expect(manager.state.escapedEnemies).toBe(0); // defeats are never counted as escapes
    expect(manager.state.wave).toBe(2);
    expect(waveNumberEvents).toEqual([2]);
    expect(spawner.activeEnemies).toHaveLength(0);

    spawner.tick(100_000); // after completion: no more spawning
    expect(enemies).toHaveLength(WAVE_SIZE);
  });
});
