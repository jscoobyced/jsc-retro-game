// G50: target selection per targeting mode. Pure TypeScript on purpose — no
// Phaser import (T1) — so unit tests run in Node with fake enemies (T5).
// The enemy surface consumed here is the Enemy API (C2): the systems never
// reach into a live entity beyond it.
import type { TowerConfig } from '../data/tower.js';
import type { Enemy } from '../entities/Enemy.js';

// The five targeting modes (G36, G50).
export type TargetingMode = 'First' | 'Last' | 'Strongest' | 'Weakest' | 'Nearest';

// What a tower exposes to the combat systems (C10: the scene maps its live
// Tower entities into this).
export interface TowerView {
  id: number;
  x: number;
  y: number;
  config: TowerConfig;
}

const distance = (ax: number, ay: number, bx: number, by: number): number =>
  Math.hypot(bx - ax, by - ay);

// G50: the choice among in-range enemies per mode, as a value where greater
// wins. Path progress comes from the enemy's path progress, never from screen
// coordinates.
const priority = (mode: TargetingMode, enemy: Enemy, tower: TowerView): number => {
  switch (mode) {
    case 'First':
      return enemy.getProgress(); // furthest along the path
    case 'Last':
      return -enemy.getProgress(); // closest to the entrance
    case 'Strongest':
      return enemy.getHealth();
    case 'Weakest':
      return -enemy.getHealth();
    case 'Nearest':
      return -distance(tower.x, tower.y, enemy.getPosition().x, enemy.getPosition().y);
  }
};

export class TargetingSystem {
  // G50: only alive, in-range enemies are targeted; a valid target is kept
  // until it is not, so this runs only when a tower needs a target — never
  // per frame for a tower that still has one. Equal values resolve
  // deterministically to the lower id (spawn order).
  select(tower: TowerView, candidates: readonly Enemy[]): Enemy | null {
    let best: Enemy | null = null;
    let bestValue = Number.NEGATIVE_INFINITY;
    for (const enemy of candidates) {
      if (!enemy.isAlive()) continue;
      const { x, y } = enemy.getPosition();
      if (distance(tower.x, tower.y, x, y) > tower.config.range) continue;
      const value = priority(tower.config.targetingMode, enemy, tower);
      if (
        value > bestValue ||
        (value === bestValue && best !== null && enemy.getId() < best.getId())
      ) {
        best = enemy;
        bestValue = value;
      }
    }
    return best;
  }
}
