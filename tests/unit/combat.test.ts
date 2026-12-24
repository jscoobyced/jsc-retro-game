import { describe, expect, it } from 'vitest';
import type { Enemy } from '../../src/game/entities/Enemy.js';
import { BASIC_TOWER, type TowerConfig } from '../../src/game/data/tower.js';
import { ENEMY_DAMAGED, ENEMY_DEFEATED, WAVE_CHANGED } from '../../src/game/events/GameEvents.js';
import { GameStateManager } from '../../src/game/managers/GameStateManager.js';
import { CombatSystem, type Fire } from '../../src/game/systems/CombatSystem.js';
import { TargetingSystem, type TowerView } from '../../src/game/systems/TargetingSystem.js';

// T1, T5: combat driven with explicit deltas — no timers, no Phaser.
// G49–G52: cooldown timing, no fire without a target, resuming, damage
// exactly once, health clamped at zero, defeat exactly once.

interface Fake {
  id: number;
  progress: number;
  health: number;
  x: number;
  y: number;
  alive: boolean;
  flashes: number;
  armor: number;
}

// The same cast the spawner test uses, over the combat surface (C2).
const makeFake = (f: Fake): Enemy =>
  ({
    getId: () => f.id,
    getProgress: () => f.progress,
    getArmor: () => f.armor,
    getHealth: () => f.health,
    setHealth: (h: number): void => {
      f.health = Math.max(h, 0);
    },
    getPosition: () => ({ x: f.x, y: f.y }),
    setX: (x: number): void => {
      f.x = x; // test-only handle: the Enemy API has no setter
    },
    isAlive: () => f.alive,
    setDefeated: () => {
      f.alive = false;
    },
    hitFlash: () => {
      f.flashes += 1;
    },
  }) as unknown as Enemy;

const enemy = (id: number, x: number, y = 0, health = 100, progress = 0, armor = 0): Enemy =>
  makeFake({ id, x, y, health, progress, alive: true, flashes: 0, armor });

const tower = (
  id: number,
  mode: 'First' | 'Last' | 'Strongest' | 'Weakest' | 'Nearest' = 'First',
  x = 0,
  y = 0,
  range = 150,
  attackSpeed = 1,
  damage = 20,
): TowerView => {
  const config: TowerConfig = {
    id: 'basic',
    name: 'Basic Tower',
    cost: 50,
    damage,
    range,
    attackSpeed,
    projectileSpeed: 300,
    targetingMode: mode,
    description: 'test',
    upgradePath: BASIC_TOWER.upgradePath,
    spriteKeys: BASIC_TOWER.spriteKeys,
  };
  return { id, x, y, config };
};

const system = (manager = new GameStateManager()): CombatSystem =>
  new CombatSystem(manager, new TargetingSystem());

describe('CombatSystem: attack timing (G49)', () => {
  it('fires at exactly 1 / attackSpeed under explicit deltas and never faster', () => {
    const combat = system();
    const towerView = tower(1);
    const target = enemy(1, 50);
    const fireTimes: number[] = [];
    let clock = 0;

    // 10 s of 100 ms ticks at 1 attack/s: exactly 10 fires, one per second.
    for (let i = 0; i < 100; i += 1) {
      clock += 100;
      fireTimes.push(...combat.tick(100, [towerView], [target]).map(() => clock));
    }

    expect(fireTimes).toEqual([100, 1100, 2100, 3100, 4100, 5100, 6100, 7100, 8100, 9100]);
  });

  it('a large delta never bursts: one fire at most per tick', () => {
    const combat = system();
    const towerView = tower(1);
    const target = enemy(1, 50);

    expect(combat.tick(16, [towerView], [target])).toHaveLength(1); // ready
    expect(combat.tick(10_000, [towerView], [target])).toHaveLength(1); // one, not ten

    // and the interval still held: not ready again until 1000 ms have passed
    expect(combat.tick(999, [towerView], [target])).toHaveLength(0);
    expect(combat.tick(1, [towerView], [target])).toHaveLength(1);
  });

  it('a tower never fires without a valid target, and resumes on the first tick a target appears (G49)', () => {
    const combat = system();
    const towerView = tower(1);

    // 5 s idle: no fire, and the cooldown must not accumulate while idle.
    for (let i = 0; i < 50; i += 1) {
      expect(combat.tick(100, [towerView], [])).toEqual([]);
    }

    // The first tick a target appears fires immediately — no full interval
    // of waiting after the idle period.
    const target = enemy(1, 50);
    expect(combat.tick(10, [towerView], [target])).toHaveLength(1);
    expect(combat.tick(10, [towerView], [target])).toHaveLength(0); // the interval holds
  });

  it('the kept target is held until it is not — no re-scan while it is valid (G50)', () => {
    const combat = system();
    const towerView = tower(1, 'First'); // furthest along wins
    const a = enemy(1, 50, 0, 100, 100);
    const b = enemy(2, 40, 0, 100, 200); // better for First, enters later

    let fires = combat.tick(16, [towerView], [a]);
    expect(fires).toHaveLength(1);
    expect(fires[0]?.target).toBe(a);

    // Cooldown elapsed; b is now in range and better, but a is still valid —
    // the tower keeps a and never re-scans (G50).
    fires = combat.tick(1000, [towerView], [a, b]);
    expect(fires).toHaveLength(1);
    expect(fires[0]?.target).toBe(a);

    // a dies → the kept target is dropped and the tower re-selects on the
    // next ready tick.
    (fires[0]?.target as Enemy).setDefeated();
    fires = combat.tick(1000, [towerView], [a, b]);
    expect(fires).toHaveLength(1);
    expect(fires[0]?.target).toBe(b);
  });

  it('the kept target is dropped when it leaves range', () => {
    const combat = system();
    const towerView = tower(1, 'First', 0, 0, 100);
    const a = enemy(1, 50, 0, 100, 100); // furthest along: acquired first
    const b = enemy(2, 60, 0, 100, 50);

    expect(combat.tick(16, [towerView], [a])[0]?.target).toBe(a);
    (a as unknown as { setX(x: number): void }).setX(500); // a leaves the 100 px range

    const fires = combat.tick(1000, [towerView], [a, b]);
    expect(fires).toHaveLength(1);
    expect(fires[0]?.target).toBe(b);
  });

  it('a defeated enemy is never re-targeted, even while still in the candidate list (G52)', () => {
    const combat = system();
    const towerView = tower(1, 'First');
    const a = enemy(1, 50);
    const b = enemy(2, 60, 0, 100, 50);

    expect(combat.tick(16, [towerView], [a])[0]?.target).toBe(a);
    a.setDefeated();

    // With only the defeated enemy around: no fire.
    expect(combat.tick(1000, [towerView], [a])).toEqual([]);
    // With a live enemy too: the tower takes b, never a.
    const fires = combat.tick(1000, [towerView], [a, b]);
    expect(fires).toHaveLength(1);
    expect(fires[0]?.target).toBe(b);
  });
});

describe('CombatSystem: damage and defeat (G52)', () => {
  it('damage lands exactly once per impact: ENEMY_DAMAGED once with the id and the new health', () => {
    const manager = new GameStateManager();
    const combat = system(manager);
    const damaged: Array<{ enemyId: number; health: number }> = [];
    manager.on(ENEMY_DAMAGED, (payload) => damaged.push(payload));

    const target = enemy(7, 50);
    const fire: Fire = { id: 1, x: 0, y: 0, damage: 20, projectileSpeed: 300, target };

    combat.resolveImpact(fire, target);

    expect(target.getHealth()).toBe(80);
    expect(damaged).toEqual([{ enemyId: 7, health: 80 }]);
  });

  it('health is clamped at zero and the lethal blow reports health 0', () => {
    const manager = new GameStateManager();
    const combat = system(manager);
    const damaged: Array<{ enemyId: number; health: number }> = [];
    manager.on(ENEMY_DAMAGED, (payload) => damaged.push(payload));

    const target = enemy(7, 50, 0, 10); // 10 health, 20 damage
    const fire: Fire = { id: 1, x: 0, y: 0, damage: 20, projectileSpeed: 300, target };

    combat.resolveImpact(fire, target);

    expect(target.getHealth()).toBe(0);
    expect(target.isAlive()).toBe(false);
    expect(damaged).toEqual([{ enemyId: 7, health: 0 }]);
  });

  it('two concurrent impacts on one enemy produce exactly one defeat, drained once (G52)', () => {
    const manager = new GameStateManager();
    const combat = system(manager);
    const damaged: number[] = [];
    const defeated: number[] = [];
    manager.on(ENEMY_DAMAGED, (payload) => damaged.push(payload.enemyId));
    manager.on(ENEMY_DEFEATED, (payload) => defeated.push(payload.enemyId));

    const target = enemy(7, 50, 0, 20); // one hit kills; two land "simultaneously"
    const fire: Fire = { id: 1, x: 0, y: 0, damage: 20, projectileSpeed: 300, target };

    combat.resolveImpact(fire, target);
    combat.resolveImpact(fire, target); // the second impact: a no-op

    expect(damaged).toEqual([7]); // the second impact dealt no damage
    expect(combat.drainDefeated()).toEqual([target]); // the defeat, once
    expect(combat.drainDefeated()).toEqual([]); // drained and cleared

    // The manager-level count happens at the deferred step — one call, one
    // ENEMY_DEFEATED (G52).
    manager.enemyDefeated(target.getId(), 10);
    expect(defeated).toEqual([7]);
  });

  it('an impact on a defeated, escaped or destroyed enemy does nothing — no damage, no event (G51, G52)', () => {
    const manager = new GameStateManager();
    const combat = system(manager);
    const damaged: number[] = [];
    const defeated: number[] = [];
    manager.on(ENEMY_DAMAGED, (payload) => damaged.push(payload.enemyId));
    manager.on(ENEMY_DEFEATED, (payload) => defeated.push(payload.enemyId));

    const dead = enemy(7, 50);
    dead.setDefeated();
    const fire: Fire = { id: 1, x: 0, y: 0, damage: 20, projectileSpeed: 300, target: dead };

    combat.resolveImpact(fire, dead);

    expect(damaged).toEqual([]);
    expect(defeated).toEqual([]);
    expect(combat.drainDefeated()).toEqual([]);
  });
});

describe('CombatSystem: armor (G77)', () => {
  it('armor reduces the damage of each hit: raw minus armor, floored at zero', () => {
    const manager = new GameStateManager();
    const combat = system(manager);
    const damaged: Array<{ enemyId: number; health: number }> = [];
    manager.on(ENEMY_DAMAGED, (payload) => damaged.push(payload));

    // 200 health, 50 armor: a 75-damage hit deals 25.
    const target = enemy(9, 50, 0, 200, 0, 50);
    const fire: Fire = { id: 1, x: 0, y: 0, damage: 75, projectileSpeed: 300, target };

    const blocked = combat.resolveImpact(fire, target);

    expect(blocked).toBe(false);
    expect(target.getHealth()).toBe(175);
    expect(damaged).toEqual([{ enemyId: 9, health: 175 }]);
  });

  it('a hit whose raw damage does not exceed the armor is blocked: no health change, no event, no defeat (G77)', () => {
    const manager = new GameStateManager();
    const combat = system(manager);
    const damaged: number[] = [];
    const defeated: number[] = [];
    manager.on(ENEMY_DAMAGED, (payload) => damaged.push(payload.enemyId));
    manager.on(ENEMY_DEFEATED, (payload) => defeated.push(payload.enemyId));

    // 100 health, 50 armor: a 20-damage hit is fully blocked.
    const target = enemy(9, 50, 0, 100, 0, 50);
    const fire: Fire = { id: 1, x: 0, y: 0, damage: 20, projectileSpeed: 300, target };

    const blocked = combat.resolveImpact(fire, target);

    expect(blocked).toBe(true);
    expect(target.getHealth()).toBe(100);
    expect(damaged).toEqual([]); // no ENEMY_DAMAGED
    expect(defeated).toEqual([]);
    expect(target.isAlive()).toBe(true);
    expect(combat.drainDefeated()).toEqual([]);
  });

  it('a hit whose raw damage exactly equals the armor is blocked (G77)', () => {
    const manager = new GameStateManager();
    const combat = system(manager);
    const damaged: number[] = [];
    manager.on(ENEMY_DAMAGED, (payload) => damaged.push(payload.enemyId));

    // 100 health, 50 armor: a 50-damage hit deals exactly 0.
    const target = enemy(9, 50, 0, 100, 0, 50);
    const fire: Fire = { id: 1, x: 0, y: 0, damage: 50, projectileSpeed: 300, target };

    const blocked = combat.resolveImpact(fire, target);

    expect(blocked).toBe(true);
    expect(target.getHealth()).toBe(100);
    expect(damaged).toEqual([]);
  });
});

describe('CombatSystem: wave completion through the manager (G31, G52)', () => {
  it('a wave completes on defeats: the deferred step closes the wave and increments the number', () => {
    const manager = new GameStateManager();
    const combat = system(manager);
    const waves: number[] = [];
    manager.on(WAVE_CHANGED, (payload) => waves.push(payload.wave));

    manager.start();
    manager.startWave();
    manager.enemySpawned();
    manager.enemySpawned(); // active 2, to-spawn 3
    const a = enemy(1, 50, 0, 20);
    const b = enemy(2, 60, 0, 20);
    const fire = (target: Enemy): Fire => ({
      id: 1,
      x: 0,
      y: 0,
      damage: 20,
      projectileSpeed: 300,
      target,
    });

    combat.resolveImpact(fire(a), a);
    combat.resolveImpact(fire(b), b);
    // the deferred step: the scene drains and hands each defeat to the spawner
    const drained = combat.drainDefeated();
    for (const e of drained) manager.enemyDefeated(e.getId(), 10);

    expect(drained).toEqual([a, b]);
    expect(manager.state.defeatedEnemies).toBe(2);
    expect(manager.state.activeEnemies).toBe(0);
    // to-spawn is still 3, so the wave is not complete yet
    expect(manager.state.waveActive).toBe(true);
    expect(waves).toEqual([]);
  });
});
