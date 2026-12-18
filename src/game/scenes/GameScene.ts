import Phaser from 'phaser';
import { GameStateManager } from '../managers/GameStateManager.js';
import { hexColor } from '../utils/color.js';
import {
  DESIGN_HEIGHT,
  DESIGN_WIDTH,
  ENEMY,
  GROUND,
  INK,
  PATH,
  TOWER,
} from '../utils/constants.js';
import { HUD } from '../ui/HUD.js';

// G7: the path band is 48px wide (three 16px cells, V4), running from the left
// edge to the right edge with two 90° turns. The points trace the outer
// boundary once, so one fill plus one 2px ink stroke (V6) gives the silhouette
// and its outline.
const PATH_OUTLINE: Phaser.Math.Vector2[] = [
  new Phaser.Math.Vector2(0, 300),
  new Phaser.Math.Vector2(360, 300),
  new Phaser.Math.Vector2(360, 156),
  new Phaser.Math.Vector2(DESIGN_WIDTH, 156),
  new Phaser.Math.Vector2(DESIGN_WIDTH, 204),
  new Phaser.Math.Vector2(408, 204),
  new Phaser.Math.Vector2(408, 348),
  new Phaser.Math.Vector2(0, 348),
];

// G4, G7–G10: the test battlefield. Everything is static (G10); the scene
// destroys all of its game objects on shutdown.
export default class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  create(): void {
    this.buildBattlefield();
    const manager = this.registry.get('gameState') as GameStateManager;
    new HUD(this, manager);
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

    const path = this.add.graphics();
    path.fillStyle(hexColor(PATH));
    path.fillPoints(PATH_OUTLINE, true);
    path.lineStyle(2, hexColor(INK));
    path.strokePoints(PATH_OUTLINE, true);

    // G8: placeholder tower, off the path, square silhouette, 48×48 (V4).
    this.add.rectangle(480, 260, 48, 48, hexColor(TOWER)).setStrokeStyle(2, hexColor(INK));

    // G9: placeholder enemy, on the path, circle silhouette — distinguishable
    // from the tower without color (V3).
    this.add.circle(160, 324, 16, hexColor(ENEMY)).setStrokeStyle(2, hexColor(INK));
  }
}
