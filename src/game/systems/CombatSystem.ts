// G49, G52: the combat tick — per-tower cooldowns, fire decisions, and the
// damage/defeat application at impact. Pure TypeScript on purpose — no Phaser
// import (T1) — so unit tests drive it with explicit deltas in Node (T5). It
// owns no rendering: the scene turns each Fire into a Projectile (G51) and
// the defeated list into the deferred removal step (G52).
import { damageDealt } from '../data/enemy.js';
import type { Enemy } from '../entities/Enemy.js';
import type { GameStateManager } from '../managers/GameStateManager.js';
import type { TowerView } from './TargetingSystem.js';
import { TargetingSystem } from './TargetingSystem.js';

// G51: what the scene needs to create the projectile for a fire.
export interface Fire {
  id: number; // the tower's id
  x: number;
  y: number;
  damage: number;
  projectileSpeed: number;
  target: Enemy;
}

// G50: the "kept until it is not" — a tower never re-scans while its kept
// target is still valid.
interface TowerState {
  cooldownMs: number;
  target: Enemy | null;
}

export class CombatSystem {
  private readonly perTower = new Map<number, TowerState>();
  private readonly defeated: Enemy[] = [];

  constructor(
    private readonly manager: GameStateManager,
    private readonly targeting: TargetingSystem,
  ) {}

  // G49: one fire per ready tower per tick. A tower with a running cooldown
  // subtracts the delta (floored at 0) and skips; a ready tower re-validates
  // its kept target (alive and in range, else re-selects, G50) and fires one
  // projectile if it has a target. A tower with no target keeps its cooldown
  // at 0, so it fires on the first tick a target appears (G49).
  tick(deltaMs: number, towers: readonly TowerView[], candidates: readonly Enemy[]): Fire[] {
    const fires: Fire[] = [];
    for (const tower of towers) {
      const state = this.stateOf(tower.id);
      if (state.cooldownMs > 0) {
        state.cooldownMs = Math.max(state.cooldownMs - deltaMs, 0);
        // A delta that runs the cooldown to zero means the interval has
        // elapsed: the tower may fire on this same tick, so at whole-delta
        // timing the interval is exactly 1000 / attackSpeed (G49).
        if (state.cooldownMs > 0) continue;
      }
      const kept =
        state.target !== null && this.isInRange(state.target, tower) ? state.target : null;
      state.target = kept ?? this.targeting.select(tower, candidates);
      if (state.target === null) continue; // no fire, cooldown stays 0
      fires.push({
        id: tower.id,
        x: tower.x,
        y: tower.y,
        damage: tower.config.damage,
        projectileSpeed: tower.config.projectileSpeed,
        target: state.target,
      });
      state.cooldownMs = 1000 / tower.config.attackSpeed; // G36, G49
    }
    return fires;
  }

  // G52, G77: the impact — the raw damage is reduced by the target's armor
  // and floored at zero (damageDealt), applied exactly once, clamped at zero.
  // A blocked hit (dealt 0) changes no health, emits no ENEMY_DAMAGED, and
  // cannot defeat — it returns true so the scene shows the blocked-hit
  // marker; every other outcome returns false. The isAlive() guard makes a
  // second impact on a defeated (or escaped, or destroyed) enemy a no-op, so
  // defeat is processed once even under concurrent impacts (G52). The defeat's
  // event and count happen at the deferred step (the scene drains
  // drainDefeated), not here.
  resolveImpact(fire: Fire, target: Enemy): boolean {
    if (!target.isAlive()) return false; // G51: no damage to an invalid target
    const dealt = damageDealt(fire.damage, target.getArmor());
    if (dealt === 0) return true; // G77: a blocked hit
    const health = Math.max(target.getHealth() - dealt, 0);
    target.setHealth(health);
    target.hitFlash();
    this.manager.enemyDamaged(target.getId(), health);
    if (health === 0) {
      target.setDefeated();
      this.defeated.push(target);
    }
    return false;
  }

  // G52: the deferred step's list — returned and cleared, in impact order.
  drainDefeated(): Enemy[] {
    return this.defeated.splice(0, this.defeated.length);
  }

  private stateOf(id: number): TowerState {
    let state = this.perTower.get(id);
    if (!state) {
      state = { cooldownMs: 0, target: null };
      this.perTower.set(id, state);
    }
    return state;
  }

  // G50: a kept target stays only while it is alive and within the tower's
  // range — death, leaving range, and reaching the exit all drop it.
  private isInRange(enemy: Enemy, tower: TowerView): boolean {
    if (!enemy.isAlive()) return false;
    const { x, y } = enemy.getPosition();
    return Math.hypot(x - tower.x, y - tower.y) <= tower.config.range;
  }
}
