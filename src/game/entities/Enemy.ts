import Phaser from 'phaser';
import type { EnemyConfig } from '../data/enemy.js';
import { hexColor } from '../utils/color.js';
import { ACCENT, INK, UI_BG, UI_TEXT } from '../utils/constants.js';
import { pointAt, totalLength, type PathPoint } from '../utils/path.js';

// G24–G28: the enemy. A 32×32 sprite from the asset catalog (A11) in its
// type's walk animation (G78), with a health bar 8px above it (G26),
// advancing along the path data (G22) with delta time (G27). The walk loop
// plays while the enemy advances: the sprite flips horizontally when moving
// left and keeps its last horizontal facing on vertical segments (G82), and
// the loop stops when the enemy is defeated or removed. At the exit it is
// marked finished, removed from the scene, and its onFinished callback hands
// it to the spawner (G28). The combat getters (C2) are the surface the pure
// combat systems read; health enters only through setHealth (G52).
export class Enemy {
  private readonly id: number;
  private progress = 0;
  private health: number;
  private readonly maxHealth: number;
  private readonly speed: number;
  private readonly radius: number;
  private readonly barWidth: number;
  private readonly barOffset: number; // bar centre above the sprite's (G26)
  private readonly points: readonly PathPoint[];
  private readonly length: number;
  private readonly onFinished: () => void;
  private readonly reward: number; // G59: the type's defeat bounty
  private readonly escapeDamage: number; // G59: the type's escape damage
  private readonly armor: number; // G77: the type's flat per-hit reduction
  private finished = false;
  private defeated = false;
  private destroyed = false;
  private flashing = false;

  private readonly body: Phaser.GameObjects.Sprite;
  private readonly barTrack: Phaser.GameObjects.Rectangle;
  private readonly barFill: Phaser.GameObjects.Rectangle;

  constructor(
    scene: Phaser.Scene,
    id: number, // spawn order, from the scene's counter (C2)
    points: readonly PathPoint[],
    config: EnemyConfig,
    onFinished: () => void,
  ) {
    this.id = id;
    this.points = points;
    this.health = config.health;
    this.maxHealth = config.health;
    this.speed = config.speed;
    this.radius = config.size / 2; // G51: the impact check's radius
    this.barWidth = config.size - 4; // the fill's inset inside the track (V6)
    this.barOffset = config.size / 2 + 8 + 4; // 8px clear, 4 = half the bar
    this.length = totalLength(points);
    this.onFinished = onFinished;
    this.reward = config.reward;
    this.escapeDamage = config.escapeDamage;
    this.armor = config.armor;

    const entrance = pointAt(points, 0);
    const barY = entrance.y - this.barOffset;
    // G78, G82: the walk loop starts at spawn — the art faces right by
    // default, and the flip in update() handles leftward travel.
    this.body = scene.add.sprite(entrance.x, entrance.y, config.sprite);
    this.body.play(config.sprite);
    this.barTrack = scene.add
      .rectangle(entrance.x, barY, config.size, 8, hexColor(UI_BG))
      .setStrokeStyle(2, hexColor(INK));
    this.barFill = scene.add
      .rectangle(entrance.x - this.barWidth / 2, barY, this.barWidth, 4, hexColor(ACCENT))
      .setOrigin(0, 0.5); // left-anchored: the bar empties from the right
  }

  // G27: progress advances by speed × delta ms — frame-rate independent.
  // G28: a defeated enemy never reaches the exit.
  update(deltaMs: number): void {
    if (this.finished || this.defeated) return;
    if (this.flashing) {
      // The hit flash (G53) lasts exactly one frame, restored here.
      this.flashing = false;
      this.body.clearTint();
    }
    this.progress = Math.min(this.progress + (this.speed * deltaMs) / 1000, this.length);
    const position = pointAt(this.points, this.progress);
    this.body.setPosition(position.x, position.y);
    // G82: flip on horizontal travel; a vertical segment (facing.x is 0)
    // keeps the last horizontal facing.
    if (position.facing.x < 0) {
      this.body.setFlipX(true);
    } else if (position.facing.x > 0) {
      this.body.setFlipX(false);
    }
    this.barTrack.setPosition(position.x, position.y - this.barOffset);
    this.barFill.setPosition(position.x - this.barWidth / 2, position.y - this.barOffset);
    if (this.progress >= this.length) {
      // G28: finished at the exit — removed from the scene, then handed over.
      this.finished = true;
      this.destroy();
      this.onFinished();
    }
  }

  // G26: the bar tracks health; setHealth is the only way health enters the
  // entity (G52: clamped at zero).
  setHealth(health: number): void {
    this.health = Math.max(health, 0);
    this.barFill.width = this.barWidth * (this.health / this.maxHealth);
  }

  // G53: the sprite is tinted ui-text for one frame, restored by the next
  // update().
  hitFlash(): void {
    this.flashing = true;
    this.body.setTint(hexColor(UI_TEXT));
  }

  // G52: idempotent mark — no visuals, no events (the scene does the cleanup
  // and the manager does the counting). G82: the walk loop stops here.
  setDefeated(): void {
    this.defeated = true;
    this.body.stop();
  }

  isAlive(): boolean {
    return !this.defeated && !this.finished && !this.destroyed;
  }

  getId(): number {
    return this.id;
  }

  getHealth(): number {
    return this.health;
  }

  // G24: path progress in design pixels — the targeting systems' source of
  // "furthest along", never screen coordinates (G50).
  getProgress(): number {
    return this.progress;
  }

  getPosition(): { x: number; y: number } {
    return { x: this.body.x, y: this.body.y };
  }

  getRadius(): number {
    return this.radius;
  }

  // G77: the type's flat per-hit damage reduction, read at impact (G52).
  getArmor(): number {
    return this.armor;
  }

  // G59: the type's outcome values, read when the outcome happens.
  getReward(): number {
    return this.reward;
  }

  getEscapeDamage(): number {
    return this.escapeDamage;
  }

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.body.destroy();
    this.barTrack.destroy();
    this.barFill.destroy();
  }
}
