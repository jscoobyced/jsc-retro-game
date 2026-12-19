import Phaser from 'phaser';
import type { TowerConfig } from '../data/tower.js';
import { hexColor } from '../utils/color.js';
import { ACCENT, INK, TOWER } from '../utils/constants.js';

// G37: the placed tower's footprint — shared with the scene's canPlace call
// so one constant sizes both the visual and the G40 footprint rule.
export const TOWER_SIZE = 48;

// G37, G42: the placed tower — a 48×48 tower square with a 2px ink outline
// (V4). Selection adds a 2px accent square outline 4px clear and a range
// circle (2px accent stroke, no fill, world coordinates) that is shown and
// hidden on selection change, never redrawn per frame. No combat and no
// placement rules (A1, A2).
export class Tower {
  private destroyed = false;

  private readonly body: Phaser.GameObjects.Rectangle;
  private readonly outline: Phaser.GameObjects.Rectangle;
  private readonly range: Phaser.GameObjects.Arc;

  constructor(scene: Phaser.Scene, config: TowerConfig, x: number, y: number) {
    this.body = scene.add
      .rectangle(x, y, TOWER_SIZE, TOWER_SIZE, hexColor(TOWER))
      .setStrokeStyle(2, hexColor(INK));
    // 4px clear: the body's edge sits 24px from the center, the outline's
    // stroke inner edge at 28px (rect edge 29, 2px stroke centered).
    this.outline = scene.add
      .rectangle(x, y, TOWER_SIZE + 10, TOWER_SIZE + 10)
      .setStrokeStyle(2, hexColor(ACCENT));
    this.outline.setVisible(false);
    // Stroke-only circle: no fill (an explicit fillColor would fill it — the
    // add.circle 4th argument is the fill color in the installed Phaser 4.3.0),
    // 2px accent stroke at the config's range.
    this.range = scene.add.circle(x, y, config.range).setStrokeStyle(2, hexColor(ACCENT));
    this.range.setVisible(false);
  }

  setSelected(selected: boolean): void {
    if (this.destroyed) return;
    this.outline.setVisible(selected);
    this.range.setVisible(selected);
  }

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.body.destroy();
    this.outline.destroy();
    this.range.destroy();
  }
}
