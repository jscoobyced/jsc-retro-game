import Phaser from 'phaser';
import type { EnemyConfig } from '../data/enemy.js';
import { hexColor } from '../utils/color.js';
import { ACCENT, ENEMY, INK, UI_BG, UI_TEXT } from '../utils/constants.js';
import { pointAt, totalLength, type PathPoint } from '../utils/path.js';

// G24–G28: the basic enemy. A 32×32 circle placeholder (V3, V6) with a health
// bar 8px above it (G26), advancing along the path data (G22) with delta time
// (G27). At the exit it is marked finished, removed from the scene, and its
// onFinished callback hands it to the spawner (G28). The combat getters (C2)
// are the surface the pure combat systems read; health enters only through
// setHealth (G52).
export class Enemy {
  private readonly id: number;
  private progress = 0;
  private health: number;
  private readonly maxHealth: number;
  private readonly speed: number;
  private readonly radius: number;
  private readonly barWidth: number;
  private readonly points: readonly PathPoint[];
  private readonly length: number;
  private readonly onFinished: () => void;
  private readonly reward: number; // G59: the type's defeat bounty
  private readonly escapeDamage: number; // G59: the type's escape damage
  private finished = false;
  private defeated = false;
  private destroyed = false;
  private flashing = false;

  private readonly body: Phaser.GameObjects.Arc;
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
    this.length = totalLength(points);
    this.onFinished = onFinished;
    this.reward = config.reward;
    this.escapeDamage = config.escapeDamage;

    const entrance = pointAt(points, 0);
    const barY = entrance.y - config.size / 2 - 8 - 4; // 8px clear, 4 = half the bar
    this.body = scene.add
      .circle(entrance.x, entrance.y, config.size / 2, hexColor(ENEMY))
      .setStrokeStyle(2, hexColor(INK));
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
      this.body.setFillStyle(hexColor(ENEMY));
    }
    this.progress = Math.min(this.progress + (this.speed * deltaMs) / 1000, this.length);
    const position = pointAt(this.points, this.progress);
    this.body.setPosition(position.x, position.y);
    this.barTrack.setPosition(position.x, position.y - 28);
    this.barFill.setPosition(position.x - this.barWidth / 2, position.y - 28);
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

  // G53: the body fills ui-text for one frame, restored by the next update().
  hitFlash(): void {
    this.flashing = true;
    this.body.setFillStyle(hexColor(UI_TEXT));
  }

  // G52: idempotent mark — no visuals, no events (the scene does the cleanup
  // and the manager does the counting).
  setDefeated(): void {
    this.defeated = true;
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
