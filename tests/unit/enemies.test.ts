import { describe, expect, it } from 'vitest';
import { ANIMATIONS } from '../../src/game/data/assets.js';
import {
  BASIC_ENEMY,
  BRUTE_ENEMY,
  ENEMY_TYPES,
  RUNNER_ENEMY,
  SWARM_ENEMY,
  damageDealt,
} from '../../src/game/data/enemy.js';

// G25, G76, G77: the roster's per-type values and the armor's damage
// function. T1: pure data, no Phaser.

describe('the roster (G25, G76)', () => {
  it('holds four types in introduction order: basic, runner, brute, swarm', () => {
    expect(ENEMY_TYPES).toEqual([BASIC_ENEMY, RUNNER_ENEMY, BRUTE_ENEMY, SWARM_ENEMY]);
    expect(ENEMY_TYPES.map((type) => type.id)).toEqual(['basic', 'runner', 'brute', 'swarm']);
  });

  it('the basic enemy keeps the MVP values, with zero armor and its walk sprite', () => {
    expect(BASIC_ENEMY).toEqual({
      id: 'basic',
      name: 'Basic Enemy',
      health: 100,
      speed: 80,
      size: 32,
      reward: 10,
      escapeDamage: 10,
      armor: 0,
      sprite: 'basic-walk',
    });
  });

  it('the runner: fast, low health, no armor, low reward', () => {
    expect(RUNNER_ENEMY).toEqual({
      id: 'runner',
      name: 'Runner',
      health: 40,
      speed: 160,
      size: 32,
      reward: 8,
      escapeDamage: 8,
      armor: 0,
      sprite: 'runner-walk',
    });
  });

  it('the brute: slow, high health, armored, the highest reward and escape damage', () => {
    expect(BRUTE_ENEMY).toEqual({
      id: 'brute',
      name: 'Brute',
      health: 400,
      speed: 40,
      size: 32,
      reward: 30,
      escapeDamage: 25,
      armor: 50,
      sprite: 'brute-walk',
    });
  });

  it('the swarm: low health, low reward and escape damage', () => {
    expect(SWARM_ENEMY).toEqual({
      id: 'swarm',
      name: 'Swarm',
      health: 20,
      speed: 100,
      size: 32,
      reward: 4,
      escapeDamage: 4,
      armor: 0,
      sprite: 'swarm-walk',
    });
  });

  it('every type is 32×32 on the shared sprite size (G26)', () => {
    for (const type of ENEMY_TYPES) {
      expect(type.size).toBe(32);
    }
  });

  it('every sprite resolves to a walk animation in the asset catalog (A11, G82)', () => {
    for (const type of ENEMY_TYPES) {
      expect(
        ANIMATIONS.some((animation) => animation.key === type.sprite),
        type.id,
      ).toBe(true);
    }
  });
});

describe('damageDealt (G77)', () => {
  it('raw damage minus armor', () => {
    expect(damageDealt(75, 50)).toBe(25);
  });

  it('no armor deals the raw damage', () => {
    expect(damageDealt(75, 0)).toBe(75);
  });

  it('raw equal to the armor deals nothing (a blocked hit)', () => {
    expect(damageDealt(50, 50)).toBe(0);
  });

  it('raw below the armor is floored at zero, never negative', () => {
    expect(damageDealt(20, 50)).toBe(0);
  });
});
