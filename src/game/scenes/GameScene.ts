import Phaser from 'phaser';
import { BASIC_ENEMY } from '../data/enemy.js';
import { PATH_POINTS } from '../data/path.js';
import { Enemy } from '../entities/Enemy.js';
import { GameStateManager } from '../managers/GameStateManager.js';
import { WaveSpawner } from '../systems/WaveSpawner.js';
import { hexColor } from '../utils/color.js';
import {
  DESIGN_HEIGHT,
  DESIGN_WIDTH,
  GROUND,
  GROUND_SHADOW,
  INK,
  PATH,
  TOWER,
} from '../utils/constants.js';
import { bandOutline } from '../utils/path.js';
import { HUD } from '../ui/HUD.js';

// G7: the band is 48px wide (three 16px cells, V4) — ±24 from the centerline.
const BAND_HALF_WIDTH = 24;

// G6: the 13 terrain clusters from the chosen mockup — 16px pixel clusters in
// the single shadow tone (V6); none of them touch the path band.
const TERRAIN_CLUSTERS: Array<{ x: number; y: number; w: number }> = [
  { x: 32, y: 88, w: 32 },
  { x: 192, y: 80, w: 16 },
  { x: 480, y: 64, w: 32 },
  { x: 904, y: 72, w: 16 },
  { x: 352, y: 192, w: 16 },
  { x: 608, y: 200, w: 32 },
  { x: 920, y: 240, w: 16 },
  { x: 64, y: 304, w: 32 },
  { x: 304, y: 312, w: 16 },
  { x: 704, y: 304, w: 32 },
  { x: 192, y: 448, w: 32 },
  { x: 448, y: 456, w: 16 },
  { x: 720, y: 448, w: 32 },
];

// G4, G6–G10: the battlefield. Map rendering only (A2): movement lives in the
// spawner and the enemies, which this scene drives from update().
export default class GameScene extends Phaser.Scene {
  private spawner: WaveSpawner | null = null;

  constructor() {
    super('GameScene');
  }

  create(): void {
    this.buildBattlefield();
    const manager = this.registry.get('gameState') as GameStateManager;
    // G29: the spawner builds each enemy at the entrance; the enemy hands
    // itself back when it reaches the exit (G28).
    this.spawner = new WaveSpawner(manager, () => {
      const enemy = new Enemy(this, PATH_POINTS, BASIC_ENEMY, () => {
        this.spawner?.enemyExited(enemy);
      });
      return enemy;
    });
    new HUD(this, manager);
  }

  update(_time: number, delta: number): void {
    const spawner = this.spawner;
    const manager = this.registry.get('gameState') as GameStateManager;
    if (!spawner || manager.state.paused) return; // G15: no gameplay time while paused
    spawner.tick(delta);
    // slice(): enemyExited() splices the list while an update runs (G28).
    for (const enemy of spawner.activeEnemies.slice()) {
      enemy.update(delta);
    }
  }

  // A6: the spawner owns the live enemies; the scene drops both on shutdown.
  shutdown(): void {
    for (const enemy of this.spawner?.activeEnemies ?? []) {
      enemy.destroy();
    }
    this.spawner = null;
  }

  private buildBattlefield(): void {
    // G6: the ground covers the whole design resolution.
    this.add.rectangle(
      DESIGN_WIDTH / 2,
      DESIGN_HEIGHT / 2,
      DESIGN_WIDTH,
      DESIGN_HEIGHT,
      hexColor(GROUND),
    );

    // G6: the terrain clusters in the single shadow tone.
    const terrain = this.add.graphics();
    terrain.fillStyle(hexColor(GROUND_SHADOW));
    for (const cluster of TERRAIN_CLUSTERS) {
      terrain.fillRect(cluster.x, cluster.y, cluster.w, 16);
    }

    // G7: the path band from the waypoint data (G22) — one fill, one 2px ink
    // stroke (V6). A new map's waypoints update movement and rendering together.
    const outline = bandOutline(PATH_POINTS, BAND_HALF_WIDTH).map(
      (p) => new Phaser.Math.Vector2(p.x, p.y),
    );
    const path = this.add.graphics();
    path.fillStyle(hexColor(PATH));
    path.fillPoints(outline, true);
    path.lineStyle(2, hexColor(INK));
    path.strokePoints(outline, true);

    // G7: the entrance — a 10×48 ink notch at the left edge spanning the band
    // at the first waypoint.
    this.add.rectangle(5, PATH_POINTS[0].y, 10, 48, hexColor(INK));

    // G7: the exit — a 32×32 tower square at the end of the path, on the
    // centerline 40px inside from the right edge (the mockup).
    this.add.rectangle(920, 380, 32, 32, hexColor(TOWER)).setStrokeStyle(2, hexColor(INK));

    // G8: placeholder tower, off the path, 48×48 square silhouette (V4).
    this.add.rectangle(64, 64, 48, 48, hexColor(TOWER)).setStrokeStyle(2, hexColor(INK));
  }
}
