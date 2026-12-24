import Phaser from 'phaser';
import { effectiveStats, type TowerConfig } from '../data/tower.js';
import { hexColor } from '../utils/color.js';
import { ACCENT, INK, UI_BG } from '../utils/constants.js';

// G37: the placed tower's footprint — shared with the scene's canPlace call
// so one constant sizes both the visual and the G40 footprint rule. The
// level sprites (G84) are TOWER_SIZE × TOWER_SIZE (V4).
export const TOWER_SIZE = 48;

// G37, G42, G75: the placed tower — its level's 48×48 sprite from the asset
// catalog (A11, G84), its level as pips below it (G75), and on selection a 2px
// accent square outline 4px clear plus a range circle (2px accent stroke, no
// fill, world coordinates) at the tower's effective range (G72) — shown and
// hidden on selection change and resized on upgrade, never redrawn per frame.
// playAttack plays the one-shot attack animation and returns to the idle
// frame (G83). No combat rules (A1, A2) — the combat systems (G49–G52) read
// the id, position and configuration reference through the getters.
export class Tower {
  private destroyed = false;
  private readonly id: number;
  private readonly config: TowerConfig;
  private level: number;
  private selected = false;

  private readonly body: Phaser.GameObjects.Sprite;
  private readonly outline: Phaser.GameObjects.Rectangle;
  private readonly range: Phaser.GameObjects.Arc;
  private readonly pips: Phaser.GameObjects.Graphics;

  constructor(
    scene: Phaser.Scene,
    id: number,
    config: TowerConfig,
    x: number,
    y: number,
    level: number,
  ) {
    this.id = id;
    this.config = config;
    this.level = level;
    this.body = scene.add.sprite(x, y, config.spriteKeys[level - 1]);
    // G83: when the one-shot attack completes, back to the level's idle frame.
    this.body.on(
      Phaser.Animations.Events.ANIMATION_COMPLETE,
      (animation: Phaser.Animations.Animation) => {
        if (animation.key === `${this.config.id}-attack`) {
          this.body.setTexture(this.config.spriteKeys[this.level - 1]);
        }
      },
    );
    // 4px clear: the body's edge sits 24px from the center, the outline's
    // stroke inner edge at 28px (rect edge 29, 2px stroke centered).
    this.outline = scene.add
      .rectangle(x, y, TOWER_SIZE + 10, TOWER_SIZE + 10)
      .setStrokeStyle(2, hexColor(ACCENT));
    this.outline.setVisible(false);
    // Stroke-only circle: no fill (an explicit fillColor would fill it — the
    // add.circle 4th argument is the fill color in the installed Phaser 4.3.0),
    // 2px accent stroke at the tower's effective range (G72).
    this.range = scene.add
      .circle(x, y, effectiveStats(config, level).range)
      .setStrokeStyle(2, hexColor(ACCENT));
    this.range.setVisible(false);
    this.pips = scene.add.graphics();
    this.drawPips();
  }

  // G75: the level pips — a row of 8×8 squares 8px below the tower, 4px
  // apart, one per level (the max, G70): accent filled for the levels
  // reached, ui-bg for the rest, 2px ink outline. Part of the tower's
  // visual (G37), redrawn only on setLevel.
  private drawPips(): void {
    const g = this.pips;
    g.clear();
    const n = this.config.upgradePath.length + 1; // the max level, one past the last entry (G70)
    const left = this.body.x - (n * 8 + (n - 1) * 4) / 2;
    const top = this.body.y + TOWER_SIZE / 2 + 8;
    for (let i = 0; i < n; i += 1) {
      g.fillStyle(hexColor(i < this.level ? ACCENT : UI_BG));
      g.fillRect(left + i * 12, top, 8, 8);
      g.lineStyle(2, hexColor(INK));
      g.strokeRect(left + i * 12, top, 8, 8);
    }
  }

  getId(): number {
    return this.id;
  }

  getLevel(): number {
    return this.level;
  }

  // G72: the effective stats at the current level — the base configuration's
  // values at level 1. Combat (G49–G52), targeting's range filter (G50) and
  // the range circle (G42) all read them through this, so an upgrade takes
  // effect from the next tick with no change to those systems.
  getConfig(): TowerConfig {
    return effectiveStats(this.config, this.level);
  }

  getPosition(): { x: number; y: number } {
    return { x: this.body.x, y: this.body.y };
  }

  // G71: advance the level — the sprite switches to the level's frame (G84),
  // the pips update, and the range circle follows the new effective range
  // while selected (G42).
  setLevel(level: number): void {
    if (this.destroyed) return;
    this.level = level;
    if (this.body.anims.isPlaying) this.body.stop(); // an in-flight attack ends on the new frame
    this.body.setTexture(this.config.spriteKeys[level - 1]);
    this.drawPips();
    if (this.selected) {
      this.range.setRadius(effectiveStats(this.config, level).range);
    }
  }

  // G83: the fire feedback — the one-shot attack animation (fire/recoil);
  // the completion handler above restores the idle frame. Replaying while it
  // is already playing is a no-op in Phaser.
  playAttack(): void {
    this.body.play(`${this.config.id}-attack`);
  }

  setSelected(selected: boolean): void {
    if (this.destroyed) return;
    this.selected = selected;
    this.outline.setVisible(selected);
    // the circle always matches the current level when it is shown (G42)
    this.range.setRadius(effectiveStats(this.config, this.level).range);
    this.range.setVisible(selected);
  }

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.body.destroy();
    this.outline.destroy();
    this.range.destroy();
    this.pips.destroy();
  }
}
