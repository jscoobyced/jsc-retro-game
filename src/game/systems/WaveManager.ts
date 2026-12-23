// G29, G54, G56: the wave lifecycle — the spawn timing of the current wave's
// definition, the active-enemy collection, and the hand-off of each outcome
// to the manager. Pure TypeScript on purpose — no Phaser import (T1) — so
// unit tests drive it with explicit deltas in Node (T5). It owns no Phaser
// objects: only the enemy list, the ms accumulators (starting delay, group
// delay, group interval) and the manager's state (G11). The timing comes
// from the definition in data/waves.ts — re-balance there, never here.
import type { Enemy } from '../entities/Enemy.js';
import { BASIC_ENEMY } from '../data/enemy.js';
import { WAVES, type WaveGroup } from '../data/waves.js';
import { ENEMY_TYPE_FIRST_SPAWNED } from '../events/GameEvents.js';
import { isTerminal, type GameStateManager } from '../managers/GameStateManager.js';

export class WaveManager {
  private readonly enemies: Enemy[] = [];
  // The wave whose accumulators are live; a different wave number with the
  // wave active re-arms them (G54).
  private wave = 0;
  private startDelayMs = 0;
  private groupIndex = 0;
  private spawnedInGroup = 0;
  private groupDelayMs = 0;
  private intervalMs = 0;
  // G81: the types announced in this run. Fresh per run — the scene builds a
  // new WaveManager in each create(), so the set never survives a reset.
  private readonly announced = new Set<string>();

  constructor(
    private readonly manager: GameStateManager,
    private readonly onSpawn: (group: WaveGroup) => Enemy,
  ) {}

  get activeEnemies(): readonly Enemy[] {
    return this.enemies;
  }

  // G29, G54: no-op while no wave is active, the game is terminal, or
  // nothing is left to spawn. Otherwise one tick advances the current
  // definition's timing at most far enough for one enemy — the starting
  // delay, then each group's delay and interval in order — so a large delta
  // never bursts (G29).
  tick(deltaMs: number): void {
    const state = this.manager.state;
    if (!state.waveActive || isTerminal(state.status)) return;
    if (state.wave !== this.wave) {
      this.wave = state.wave;
      this.startDelayMs = 0;
      this.groupIndex = 0;
      this.spawnedInGroup = 0;
      this.groupDelayMs = 0;
      this.intervalMs = 0;
    }
    if (state.enemiesToSpawn <= 0) return;
    const definition = WAVES[this.wave - 1];
    if (!definition) return;
    if (this.startDelayMs < definition.startDelayMs) {
      this.startDelayMs += deltaMs;
      if (this.startDelayMs < definition.startDelayMs) return;
    }
    if (this.groupIndex >= definition.groups.length) return;
    const group = definition.groups[this.groupIndex];
    if (this.spawnedInGroup === 0) {
      this.groupDelayMs += deltaMs;
      if (this.groupDelayMs < (group.delayMs ?? 0)) return;
    } else {
      this.intervalMs += deltaMs;
      if (this.intervalMs < group.intervalMs) return;
    }
    this.spawn(group);
  }

  // An enemy reached the exit (G28): drop it from the collection and let the
  // manager count it, take the type's escape damage, and close the wave when
  // it is done (G31, G61).
  enemyExited(enemy: Enemy): void {
    const i = this.enemies.indexOf(enemy);
    if (i >= 0) this.enemies.splice(i, 1);
    this.manager.enemyEscaped(enemy.getId(), enemy.getEscapeDamage());
  }

  // An enemy was defeated by combat (G52): the mirror of enemyExited. The
  // scene calls this only in the deferred step — never mid-iteration (G52) —
  // so the splice and the manager count land at a safe point.
  enemyDefeated(enemy: Enemy): void {
    const i = this.enemies.indexOf(enemy);
    if (i >= 0) this.enemies.splice(i, 1);
    this.manager.enemyDefeated(enemy.getId(), enemy.getReward());
  }

  private spawn(group: WaveGroup): void {
    this.enemies.push(this.onSpawn(group));
    this.spawnedInGroup += 1;
    this.intervalMs = 0;
    this.manager.enemySpawned();
    // G81: the first spawn of a type in this run announces it exactly once —
    // never the basic, the type the player starts with.
    if (group.type !== BASIC_ENEMY.id && !this.announced.has(group.type)) {
      this.announced.add(group.type);
      this.manager.emit(ENEMY_TYPE_FIRST_SPAWNED, { type: group.type });
    }
    if (this.spawnedInGroup >= group.count) {
      this.groupIndex += 1;
      this.spawnedInGroup = 0;
      this.groupDelayMs = 0;
    }
  }
}
