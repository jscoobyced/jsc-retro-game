// G29–G31: spawn timing, the active-enemy collection, and the hand-off to
// the manager at wave completion. Pure TypeScript on purpose — no Phaser
// import (T1) — so unit tests drive it with explicit deltas in Node (T5).
// It owns no Phaser objects: only the enemy list, a ms accumulator, and the
// manager's state (read via the single source of truth, G11).
import type { Enemy } from '../entities/Enemy.js';
import { SPAWN_INTERVAL_MS } from '../data/enemy.js';
import type { GameStateManager } from '../managers/GameStateManager.js';

export class WaveSpawner {
  private readonly enemies: Enemy[] = [];
  private elapsedMs = 0;
  private spawnedSinceStart = false;

  constructor(
    private readonly manager: GameStateManager,
    private readonly onSpawn: () => Enemy,
  ) {}

  get activeEnemies(): readonly Enemy[] {
    return this.enemies;
  }

  // G29: no-op while no wave is active or the to-spawn count is 0. While a
  // wave is active it spawns the first enemy on the first tick, then one per
  // interval; the accumulator is capped so a large delta never bursts.
  tick(deltaMs: number): void {
    const state = this.manager.state;
    if (!state.waveActive) {
      this.spawnedSinceStart = false;
      this.elapsedMs = 0;
      return;
    }
    if (state.enemiesToSpawn <= 0) return;
    if (!this.spawnedSinceStart) {
      this.spawnedSinceStart = true;
      this.spawn();
      this.elapsedMs = 0;
      return;
    }
    this.elapsedMs = Math.min(this.elapsedMs + deltaMs, SPAWN_INTERVAL_MS);
    if (this.elapsedMs >= SPAWN_INTERVAL_MS) {
      this.elapsedMs = 0;
      this.spawn();
    }
  }

  // An enemy reached the exit (G28): drop it from the collection and let the
  // manager count it and close the wave when it is done (G31).
  enemyExited(enemy: Enemy): void {
    const i = this.enemies.indexOf(enemy);
    if (i >= 0) this.enemies.splice(i, 1);
    this.manager.enemyEscaped();
  }

  // An enemy was defeated by combat (G52): the mirror of enemyExited. The
  // scene calls this only in the deferred step — never mid-iteration (G52) —
  // so the splice and the manager count land at a safe point.
  enemyDefeated(enemy: Enemy): void {
    const i = this.enemies.indexOf(enemy);
    if (i >= 0) this.enemies.splice(i, 1);
    this.manager.enemyDefeated(enemy.getId());
  }

  private spawn(): void {
    this.enemies.push(this.onSpawn());
    this.manager.enemySpawned();
  }
}
